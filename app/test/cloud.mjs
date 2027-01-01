// Supabase giả cho kiểm thử: Postgres thật chạy supabase/schema.sql, còn đăng nhập và Data API thì giả lập ngay trong trình duyệt.
// Cần PostgreSQL 16 trở lên đã cài. Dùng một cụm riêng trong thư mục tạm của hệ thống, mỗi lần chạy một cơ sở dữ liệu mới.
// Cụm đó được giữ lại để lần sau dùng tiếp, còn cơ sở dữ liệu của lần chạy thì bỏ khi xong. Không đụng cơ sở dữ liệu có sẵn.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';

export const ORIGIN = 'https://fitness-test.supabase.co';
/** Những gì Supabase tạo sẵn mà schema.sql dựa vào, kể cả việc cấp sẵn mọi quyền trong public. */
const BASE = `
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
create schema auth; grant usage on schema auth, public to anon, authenticated;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;`;
const ARGS = { sync_info: [], pull_docs: ['p_after'], push_doc: ['p_kind', 'p_id', 'p_base', 'p_op', 'p_data', 'p_deleted', 'p_epoch'] };

/** Dựng hoặc mở lại cụm Postgres của kiểm thử. Trả về cách kết nối và cách dừng. */
function server() {
  const root = '/usr/lib/postgresql', version = fs.readdirSync(root).sort((a, b) => b - a)[0], bin = path.join(root, version, 'bin');
  const home = path.join(os.tmpdir(), `tap-pg-${version}`), data = path.join(home, 'data'), port = 54331;
  // initdb không chạy bằng root.
  const shell = (c) => (process.getuid() ? execFileSync('sh', ['-c', c]) : execFileSync('su', ['postgres', '-s', '/bin/sh', '-c', c]));
  if (!fs.existsSync(home)) { fs.mkdirSync(home); fs.chmodSync(home, 0o777); }
  if (!fs.existsSync(path.join(data, 'PG_VERSION'))) shell(`${bin}/initdb -D ${data} -A trust -U postgres >/dev/null`);
  let running = true; try { shell(`${bin}/pg_ctl -D ${data} status >/dev/null`); } catch { running = false; }
  const start = () => shell(`${bin}/pg_ctl -D ${data} -o "-p ${port} -k ${home} -c listen_addresses=127.0.0.1 -c fsync=off" -l ${home}/log -w start >/dev/null 2>&1`);
  // Hai lần chạy mở cùng lúc thì một bên không mở được, nhưng cụm đã có bên kia mở.
  if (!running) try { start(); } catch { execFileSync('sleep', ['1']); try { shell(`${bin}/pg_ctl -D ${data} status >/dev/null`); } catch { start(); } }
  return { db: { host: '127.0.0.1', port, user: 'postgres' }, stop: () => shell(`${bin}/pg_ctl -D ${data} -m fast stop >/dev/null`) };
}

export async function cloud() {
  const name = `tap_${Date.now()}_${process.pid}`; let db, stop, admin;
  // Lần chạy khác có thể vừa dừng cụm này sau khi xong việc của nó.
  for (let n = 1; !admin; n++) try { ({ db, stop } = server()); const c = new pg.Client({ ...db, database: 'postgres' }); c.on('error', () => {}); await c.connect(); admin = c; } catch (e) { if (n === 5) throw e; await new Promise((ok) => setTimeout(ok, 1000)); }
  await admin.query(`create database ${name}`); // giữ kết nối này tới lúc dừng, để lần chạy khác biết cụm còn được dùng
  const pool = new pg.Pool({ ...db, database: name, max: 6 }); pool.on('error', () => {});
  await pool.query(BASE); await pool.query(fs.readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));
  /** users: email thành mã tài khoản. down: 503. drop: số lần ghi xong mà mất trả lời. stale: khóa truy cập hoặc tài khoản bị từ chối. revoked: tài khoản không gia hạn được phiên. */
  const me = { pool, users: {}, down: false, drop: 0, stale: new Set(), revoked: new Set(), pushed: 0, downAfter: 0, afterInfo: null, beforePull: null, beforeLogout: null, calls: [] };
  const tokens = new Map(); let n = 0;
  const session = (id) => {
    const token = `access-${++n}`; tokens.set(token, id);
    return { access_token: token, refresh_token: `refresh-${n}-${id}`, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id, email: Object.keys(me.users).find((e) => me.users[e] === id), aud: 'authenticated', role: 'authenticated', created_at: '2026-01-01T00:00:00Z', app_metadata: {}, user_metadata: {} } };
  };
  /** Chạy một việc với quyền của tài khoản, đúng như Data API. */
  me.as = async (uid, f) => {
    const c = await pool.connect();
    try {
      await c.query('begin'); await c.query(`set local role ${uid ? 'authenticated' : 'anon'}`);
      await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: uid ?? '' })]);
      const r = await f(c); await c.query('commit'); return r;
    } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
  };
  me.rpc = (uid, fn, body) => me.as(uid, async (c) => (await c.query(`select ${fn}(${ARGS[fn].map((a, k) => `${a} => $${k + 1}`)}) r`, ARGS[fn].map((a) => (a === 'p_data' ? JSON.stringify(body[a]) : body[a])))).rows[0].r);
  me.rows = async (uid) => (await pool.query('select * from docs where owner = $1 order by seq', [uid])).rows;
  /** offline là hàm cho biết máy này đang mất mạng. */
  me.attach = (ctx, offline) => ctx.route(`${ORIGIN}/**`, async (route) => {
    const q = route.request(), url = new URL(q.url());
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'x-supabase-api-version', 'x-supabase-api-version': '2024-01-01' };
    const answer = (status, json) => route.fulfill({ status, headers, json });
    if (offline()) return route.abort('internetdisconnected');
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (me.down) return answer(503, { message: 'paused' });
    if (url.pathname === '/auth/v1/logout') { await me.beforeLogout?.(); return route.fulfill({ status: 204, headers }); }
    if (url.pathname === '/auth/v1/token') {
      const d = q.postDataJSON();
      if (url.searchParams.get('grant_type') === 'refresh_token') { const id = d.refresh_token.split('-').slice(2).join('-'); return me.revoked.has(id) ? answer(400, { code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' }) : answer(200, session(id)); }
      const id = me.users[d.email]; return id && d.password === 'dung' ? answer(200, session(id)) : answer(400, { code: 'invalid_credentials', msg: 'Invalid login credentials' });
    }
    const fn = url.pathname.replace('/rest/v1/rpc/', ''), token = q.headers().authorization?.slice(7), uid = tokens.get(token); me.calls.push(fn);
    if (!ARGS[fn]) return answer(404, { code: 'PGRST202', message: url.pathname });
    if (!uid || me.stale.has(token) || me.stale.has(uid)) return answer(401, { code: 'PGRST303', message: 'JWT expired' });
    if (fn === 'pull_docs') await me.beforePull?.();
    try {
      const r = await me.rpc(uid, fn, q.postDataJSON());
      if (fn === 'sync_info') await me.afterInfo?.();
      if (fn === 'push_doc') {
        me.pushed++; if (me.downAfter && me.pushed >= me.downAfter) { me.down = true; me.downAfter = 0; }
        if (me.drop) { me.drop--; return route.abort('connectionreset'); }
      }
      return answer(200, r);
    } catch (e) { return answer(e.code === '42501' ? 403 : /^2[23]/.test(e.code) ? 400 : 500, { code: e.code, message: e.message }); }
  });
  /** Bỏ cơ sở dữ liệu của lần chạy này. Lần chạy cuối cùng còn kết nối thì mới dừng cụm, để các lần chạy song song không cắt nhau. */
  me.stop = async () => {
    await pool.end(); await admin.query(`drop database if exists ${name} with (force)`);
    const others = (await admin.query(`select count(*)::int n from pg_stat_activity where backend_type = 'client backend' and pid <> pg_backend_pid()`)).rows[0].n; await admin.end(); if (!others) stop();
  };
  return me;
}
