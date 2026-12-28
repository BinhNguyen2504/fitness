// node test.mjs. Tự dựng Postgres tạm ở thư mục riêng, không đụng cơ sở dữ liệu nào có sẵn.
import { execFileSync as run } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import pg from 'pg'; import { start } from './server.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const bin = '/usr/lib/postgresql/16/bin/', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-')), PGP = 54329, asPg = (c) => process.getuid() ? run('sh', ['-c', c]) : run('su', ['postgres', '-s', '/bin/sh', '-c', c]);
fs.chmodSync(dir, 0o777); asPg(`${bin}initdb -D ${dir}/pg -A trust -U postgres >/dev/null && ${bin}pg_ctl -D ${dir}/pg -o "-p ${PGP} -k ${dir} -c listen_addresses=127.0.0.1" -l ${dir}/log -w start >/dev/null`);
const db = { host: '127.0.0.1', port: PGP, user: 'postgres', database: 'postgres' }, su = new pg.Client(db); await su.connect(); await su.query(fs.readFileSync('schema.sql', 'utf8'));
const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222', fault = { glb: 'body-lite.glb', ver: 'v1' };
let srv = await start({ db, fault }); const port = srv.port, url = (u) => `http://127.0.0.1:${port}/?u=${u}`;
const off = () => srv.stop(), on = async () => { srv = await start({ db, fault, port }); };
const live = new Set(), device = async (name, u = A) => {
  const c = await chromium.launchPersistentContext(path.join(dir, name)), p = c.pages()[0] || await c.newPage(); live.add(c);
  await p.goto(url(u)); await p.waitForSelector('body[data-ready]', { timeout: 15000 });
  return { c, p, e: (f, a) => p.evaluate(f, a), sync: () => p.evaluate(() => T.sync().then(() => 'ok', (e) => 'lỗi: ' + e.message)), close: async () => { live.delete(c); await c.close(); },
    kill: async () => { live.delete(c); const gone = new Promise((r) => c.once('close', r)); try { run('pkill', ['-9', '-f', path.join(dir, name)]); } catch {} await gone; } };
};
const sess = (n) => ({ plan: 'u1', items: [{ ex: 'wpu', done: Array.from({ length: n }, (_, i) => ({ r: 7, kg: 8, at: i })) }] });
const plan = { name: 'Upper 1', items: [{ id: 'a', ex: 'wpu', sets: 4, kg: 8 }, { id: 'b', ex: 'dips', sets: 3 }, { id: 'c', ex: 'hang', sets: 2 }] };
const rows = async (q = 'select * from docs order by seq') => (await su.query(q)).rows;
const t = []; const test = (n, f) => t.push([n, f]); let d, m;

test('Tải trước: tắt máy chủ, mở lại vẫn chạy và có mô hình 3D', async () => { d = await device('iphone'); await off(); await d.p.reload(); await d.p.waitForSelector('body[data-ready]'); assert.equal(await d.e(async () => (await (await fetch('/body.glb')).arrayBuffer()).byteLength), fs.statSync('../3d-body/body-lite.glb').size); });
test('Mất mạng, ghi 5 hiệp, trình duyệt bị tắt đột ngột ngay sau hiệp 5', async () => { for (let n = 1; n <= 5; n++) await d.e(([x]) => T.put('session', 's1', x), [sess(n)]); await d.kill(); d = await device('iphone'); assert.equal((await d.e(() => T.get('session', 's1'))).data.items[0].done.length, 5); });
test('Gửi khi chưa có mạng: báo lỗi, không mất dữ liệu', async () => { assert.match(await d.sync(), /lỗi/); assert.equal((await d.e(() => T.get('session', 's1'))).dirty, true); });
test('Có mạng, máy chủ ghi xong nhưng rớt trả lời, gửi lại không tạo bản trùng', async () => { await on(); fault.dropAfterCommit = 1; const a = await d.sync(), b = await d.sync(); assert.match(a, /lỗi/); assert.equal(b, 'ok'); const r = await rows(); assert.equal(r.length, 1); assert.equal(r[0].version, 1); });
test('Nơi lưu dữ liệu tạm dừng (503): vẫn ghi được, gửi sau', async () => { fault.down = true; await d.e(([x]) => T.put('session', 's2', x), [sess(2)]); assert.match(await d.sync(), /503/); fault.down = false; assert.equal(await d.sync(), 'ok'); assert.equal((await rows()).length, 2); });
test('Máy thứ hai thấy lịch sử và plan', async () => { await d.e((x) => T.put('plan', 'u1', x), plan); await d.sync(); m = await device('may-tinh'); await m.sync(); assert.equal((await m.e(() => T.all())).length, 3); });
test('Hai máy sửa cùng plan: báo xung đột, giữ cả hai, hai máy giống nhau', async () => {
  await m.e(async () => { const x = (await T.get('plan', 'u1')).data; x.items.push({ id: 'd', ex: 'rollout', sets: 3 }); x.items[0].kg = 11; await T.put('plan', 'u1', x); }); await m.sync();
  await d.e(async () => { const x = (await T.get('plan', 'u1')).data; x.items[1] = { id: 'b', ex: 'ringdips', sets: 3 }; x.items[0].sets = 5; await T.put('plan', 'u1', x); }); await d.sync();
  assert.equal(await d.e(() => T.conflicts.size), 1); assert.equal((await rows(`select data from docs where kind='plan'`))[0].data.items.length, 4, 'chưa chọn thì không ghi đè');
  await d.e(() => T.resolve('plan', 'u1', 'both')); await d.sync(); await m.sync();
  const x = (await d.e(() => T.get('plan', 'u1'))).data, y = (await m.e(() => T.get('plan', 'u1'))).data; assert.deepEqual(x, y);
  assert.deepEqual(x.items.map((i) => [i.ex, i.sets, i.kg ?? 0]), [['wpu', 5, 11], ['ringdips', 3, 0], ['hang', 2, 0], ['rollout', 3, 0]]); });
test('Trộn: xóa một bên và sửa bên kia thì giữ lại, xóa một bên thì xóa, đổi thứ tự được giữ', async () => {
  const r = await d.e((o) => { const c = (f) => { const x = structuredClone(o); f(x); return x; }, ids = (p) => p.items.map((i) => i.id + (i.sets || '')).join();
    return [ids(T.mergePlan(o, c((x) => x.items.splice(1, 1)), c((x) => { x.items[1].sets = 9; }))), ids(T.mergePlan(o, c((x) => x.items.splice(1, 1)), o)), ids(T.mergePlan(o, c((x) => x.items.reverse()), c((x) => x.items.push({ id: 'z', sets: 1 }))))]; }, plan);
  assert.deepEqual(r, ['a4,b9,c2', 'a4,c2', 'c2,z1,b3,a4']); });
test('Trộn: không phụ thuộc thứ tự trường, thay bài lấy trọn thông số bài mới', async () => {
  const r = await d.e(() => { const o = { items: [{ id: 'a', ex: 'x', sets: 3 }, { id: 'b', ex: 'y', sets: 2, lo: 8 }] }, flip = { items: o.items.map((i) => Object.fromEntries(Object.entries(i).reverse())) }; return [T.mergePlan(o, flip, { items: [o.items[0]] }).items.length, T.mergePlan(o, { items: [o.items[0], { id: 'b', ex: 'z', sets: 2, lo: 10 }] }, { items: [o.items[0], { ...o.items[1], lo: 5 }] }).items[1]]; });
  assert.deepEqual(r, [1, { id: 'b', ex: 'z', sets: 2, lo: 10 }]); });
test('Xóa lan sang máy kia, máy chưa đồng bộ không làm sống lại', async () => { await m.e(async () => { const x = await T.get('session', 's2'); await T.put('session', 's2', x.data, true); }); await m.sync(); await d.sync(); assert.equal((await d.e(() => T.get('session', 's2'))).deleted, true); });
test('Sửa tiếp trong lúc đang gửi không bị mất', async () => { await d.e(async (x) => { await T.put('settings', 'me', { kg: [3] }); const s = T.sync(); await T.put('settings', 'me', { kg: [3, 8] }); await s; await T.sync(); }); assert.deepEqual((await rows(`select data from docs where kind='settings'`))[0].data, { kg: [3, 8] }); });
test('Người khác và người chưa đăng nhập không đọc, không ghi được', async () => {
  const call = async (u, p, b) => { const r = await fetch(`http://127.0.0.1:${port}/api/${p}`, { method: b ? 'POST' : 'GET', headers: u ? { 'x-user': u } : {}, body: b && JSON.stringify(b) }); return [r.status, await r.json()]; }, body = { kind: 'plan', id: 'u1', base: 3, op: crypto.randomUUID(), data: { hack: 1 } };
  assert.equal((await call('', 'pull?after=0'))[0], 403); assert.equal((await call('', 'push', body))[0], 403); assert.deepEqual(await call(B, 'pull?after=0'), [200, []]);
  await call(B, 'push', body); assert.equal((await rows(`select data from docs where kind='plan' and owner='${A}'`))[0].data.hack, undefined);
  await su.query('begin'); await su.query('set local role authenticated'); await su.query(`select set_config('request.jwt.claims','{"sub":"${B}"}',true)`); await assert.rejects(su.query(`insert into docs(owner,kind,id,data,op) values ('${A}','plan','x','{}',gen_random_uuid())`), /row-level security/); await su.query('rollback');
  await su.query('begin'); await su.query('set local role authenticated'); await assert.rejects(su.query('delete from docs'), /permission denied/); await su.query('rollback'); });
test('Bản ứng dụng mới chờ, không đổi giữa buổi', async () => { fault.ver = 'v2'; await d.e(() => T.reg.update()); await d.p.waitForFunction(() => T.reg.waiting, null, { timeout: 8000 }); await d.p.reload(); assert.equal(await d.p.textContent('#ver'), 'v1'); await d.e(() => new Promise((r) => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); T.reg.waiting.postMessage('swap'); })); await d.p.reload(); assert.equal(await d.p.textContent('#ver'), 'v2'); });
test('Máy mới trống hoàn toàn: lấy lại đủ', async () => { await d.sync(); const n = await device('moi'); await n.sync(); const f = (x) => x.map((y) => [y.kind, y.id, y.data, y.deleted]); assert.deepEqual(f(await n.e(() => T.all())), f(await d.e(() => T.all()))); });

let ok = 0; try { for (const [n, f] of t) try { await f(); ok++; console.log('ĐẠT ', n); } catch (e) { console.log('HỎNG', n, '|', e.message.split('\n').slice(0, 4).join(' ')); } }
finally { for (const c of live) await c.close().catch(() => {}); await srv.stop().catch(() => {}); await su.end(); asPg(`${bin}pg_ctl -D ${dir}/pg -m immediate stop >/dev/null`); fs.rmSync(dir, { recursive: true, force: true }); }
console.log(`${ok}/${t.length} đạt`); process.exit(ok === t.length ? 0 : 1);
