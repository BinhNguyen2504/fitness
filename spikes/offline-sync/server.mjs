// Máy chủ thử: tệp tĩnh và hai lệnh gọi, đóng vai Supabase. Quyền do Postgres quyết định.
import http from 'node:http'; import fs from 'node:fs'; import pg from 'pg';
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', glb: 'model/gltf-binary' };
export async function start({ port = 0, db, fault = {}, ver = 'v1' }) {
  const pool = new pg.Pool({ ...db, max: 4 }); let logins = 0;
  const as = async (uid, f) => {
    const c = await pool.connect();
    try {
      await c.query('begin'); await c.query(`set local role ${uid ? 'authenticated' : 'anon'}`);
      await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: uid || '' })]);
      const r = await f(c); await c.query('commit'); return r;
    } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
  };
  const srv = http.createServer(async (q, s) => {
    const u = new URL(q.url, 'http://x'), send = (code, b, t = 'application/json') => { s.writeHead(code, { 'content-type': t, 'cache-control': 'no-store' }); s.end(typeof b === 'string' || Buffer.isBuffer(b) ? b : JSON.stringify(b)); };
    try {
      if (u.pathname.startsWith('/api/')) {
        if (fault.down) return send(503, { e: 'tạm dừng' });
        // Giả lập đăng nhập: khóa phiên là "mã tài khoản~số". Phiên trong fault.expired bị từ chối như phiên hết hạn.
        const token = q.headers['x-user'] || '', uid = token.split('~')[0]; let body = ''; q.setEncoding('utf8'); /* không đặt thì chữ Việt nằm giữa hai mảnh bị vỡ */ for await (const x of q) body += x;
        if (u.pathname === '/api/login') { const d = JSON.parse(body), id = fault.users?.[`${d.email}:${d.pass}`]; return id ? send(200, { uid: id, token: `${id}~${++logins}` }) : send(400, { e: 'sai thông tin' }); }
        if (fault.expired?.has(token)) return send(401, { e: 'phiên hết hạn' });
        if (u.pathname === '/api/info') { const r = await as(uid, async (c) => (await c.query('select sync_info() r')).rows[0].r); await fault.afterInfo?.(); return send(200, r); }
        if (u.pathname === '/api/pull') return send(200, await as(uid, async (c) => (await c.query('select pull_docs($1) r', [+u.searchParams.get('after')])).rows[0].r));
        const d = JSON.parse(body), r = await as(uid, async (c) => (await c.query('select push_doc($1,$2,$3,$4,$5,$6,$7) r', [d.kind, d.id, d.base, d.op, d.data, !!d.deleted, d.epoch ?? null])).rows[0].r);
        fault.pushed = (fault.pushed || 0) + 1; if (fault.downAfter && fault.pushed >= fault.downAfter) { fault.down = true; fault.downAfter = 0; }
        if (fault.dropAfterCommit) { fault.dropAfterCommit--; return q.socket.destroy(); }
        return send(200, r);
      }
      const p = u.pathname === '/' ? '/index.html' : u.pathname, f = p === '/body.glb' ? new URL('../3d-body/' + fault.glb, import.meta.url) : new URL('./public' + p, import.meta.url);
      let b = fs.readFileSync(f); if (/index\.html|sw\.js/.test(p)) b = b.toString().replaceAll('__VER__', fault.ver || ver);
      send(200, b, types[p.split('.').pop()] || 'application/octet-stream');
    } catch (e) { send(e.code === '42501' ? 403 : e.code === 'ENOENT' ? 404 : e.code === '23514' ? 422 : 500, { e: e.message }); }
  });
  await new Promise((r) => srv.listen(port, '127.0.0.1', r));
  return { port: srv.address().port, fault, stop: async () => { srv.closeAllConnections(); await new Promise((r) => srv.close(r)); await pool.end(); } };
}
