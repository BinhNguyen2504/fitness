// Đồng bộ trên bản kết nối: hai hồ sơ trình duyệt, Postgres thật. Chạy: node test/sync.mjs [chuỗi để lọc]
// Các ca lấy từ spikes/offline-sync/test.mjs (G6) và D05, chạy trên ứng dụng thật thay cho mã thử.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { cloud, ORIGIN } from './cloud.mjs';
import * as R from '../src/rules.ts';
import { chromium, GL, serve, upper } from './lib.mjs';
import phan5 from './phan-5.mjs';

process.env.VITE_SUPABASE_URL = ORIGIN; process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_sync_test';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
// Đặt JOBS=4 để chạy song song: tiến trình đầu dựng một lần, mỗi tiến trình con có cơ sở dữ liệu riêng.
const [part, parts] = (process.env.PART ?? '0/1').split('/').map(Number), jobs = Number(process.env.JOBS ?? 1);
const out = process.env.BUILT ?? mkdtempSync(join(tmpdir(), 'tap-sync-')); if (!process.env.BUILT) await build({ mode: 'connected', logLevel: 'error', build: { outDir: out } });
if (jobs > 1) {
  const main = await cloud(); // giữ cụm Postgres chạy tới khi mọi tiến trình con xong
  const codes = await Promise.all(Array.from({ length: jobs }, (_, k) => new Promise((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, JOBS: '1', BUILT: out, PART: `${k}/${jobs}` } }).on('exit', ok))));
  await main.stop(); process.exit(codes.some(Boolean) ? 1 : 0);
}
const db = await cloud(), web = await serve(out), browser = await chromium.launch({ args: GL });

let people = 0;
const person = () => { const n = ++people, id = `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`; db.users[`p${n}@example.test`] = id; return { id, email: `p${n}@example.test` }; };
/** Một máy của tài khoản who, đã đăng nhập và đang ở S12. */
async function device(who, { opt = { viewport: { width: 1100, height: 760 } }, signIn = true, full = false } = {}) {
  const ctx = await browser.newContext({ ...opt, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', serviceWorkers: full ? 'allow' : 'block' }), d = { ctx, net: true, errors: [] };
  await db.attach(ctx, () => !d.net);
  // full: có 3D và bộ tải trước như máy thật. Các ca khác không vẽ 3D, vì máy thử vẽ bằng phần mềm rất chậm.
  if (!full) await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : g.call(this, k, ...a); }; });
  const page = d.page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => d.errors.push(String(e)));
  d.b = (name) => page.getByRole('button', { name, exact: true });
  d.see = (t) => page.getByText(t, { exact: false }).first().waitFor();
  /** Chạm như người dùng, sau 1 giây khóa chạm của QC-01. */
  d.tap = async (name) => { const x = (name instanceof RegExp ? page.getByRole('button', { name }) : d.b(name)).first(); await x.waitFor(); await page.waitForTimeout(1050); await x.click(); }; // khóa tính từ lúc nút hiện ra, không phải từ lúc ca thử gọi
  d.back = async () => { await page.waitForTimeout(100); await page.goBack(); };
  /** Có mạng lại hoặc quay lại ứng dụng: đồng bộ mà không rời màn hình đang mở. */
  d.nudge = () => page.evaluate(() => dispatchEvent(new Event('online')));
  /** Nhận một tài liệu từ máy khác mà không rời màn hình đang mở. */
  d.pull = async (kind, id, ok, deleted = false) => { await d.nudge(); await d.wait(async () => { const r = await d.row(kind, id); return r && !!r.deleted === deleted && (!ok || ok(r.data)); }); await page.waitForTimeout(300); };
  d.login = async (email, pass = 'dung') => { await page.getByRole('textbox', { name: 'Email' }).fill(email); await page.locator('#password').fill(pass); await page.locator('#password').press('Enter'); };
  d.settings = async () => { if (!await page.getByRole('heading', { name: 'Đồng bộ', exact: true }).isVisible()) await d.b('Cài đặt').click(); };
  d.panel = async () => (await page.locator('section[aria-label="Đồng bộ"]').innerText()).replace(/\s+/g, ' ');
  d.idle = async () => { await page.waitForFunction(() => { const s = document.querySelector('section[aria-label="Đồng bộ"]'); return s && !s.innerText.includes('Đang gửi'); }); return d.panel(); };
  /** Đồng bộ một lượt trọn vẹn sau khi mọi lượt đang chạy đã xong, trả về chữ của mục Đồng bộ. */
  d.sync = async () => { await d.settings(); await d.idle(); await d.b('Gửi ngay').click(); await page.waitForTimeout(30); const t = await d.idle(); if (!/mục chờ gửi/.test(t)) return t; await page.waitForTimeout(80); return d.idle(); }; // chạm đúng lúc một lượt đang chạy thì lượt của lần chạm này nối ngay sau
  d.wait = async (f, ...a) => { for (const end = Date.now() + 6000; ; ) { const v = await f(...a); if (v) return v; if (Date.now() > end) throw new Error(`đợi quá lâu: ${f}`); await page.waitForTimeout(40); } };
  // Chuỗi mã, không dùng new Function: chính sách nội dung của trang chặn nó, và phải giữ chính sách đó khi thử.
  const idb = (f, arg = null) => page.evaluate(`new Promise((ok, no) => { const a = ${JSON.stringify(arg)}, r = indexedDB.open(${JSON.stringify(`tap:${ORIGIN}`)}); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction(['docs', 'meta', 'local', 'img'], 'readwrite'), box = {}, s = (n) => t.objectStore(n); t.oncomplete = () => { db.close(); ok(box.v); }; t.onabort = () => { db.close(); no(t.error ?? new Error('hủy')); }; ${f} }; })`);
  d.rows = () => idb(`s('docs').getAll().onsuccess = (e) => { box.v = e.target.result; };`);
  d.row = async (kind, id) => (await d.rows()).find((r) => r.kind === kind && r.id === id);
  d.meta = (k) => idb(`s('meta').get(a).onsuccess = (e) => { box.v = e.target.result; };`, k);
  d.locals = () => idb(`s('local').getAll().onsuccess = (e) => { box.v = e.target.result; };`);
  /** Đọc ảnh trong kho, hoặc ghi khi có bytes. */
  d.photo = (id, bytes) => (bytes ? idb(`s('img').put({ id: a.id, type: 'image/jpeg', bytes: Uint8Array.from(a.bytes).buffer }, a.id);`, { id, bytes }) : idb(`s('img').get(a).onsuccess = (e) => { box.v = [...new Uint8Array(e.target.result.bytes)]; };`, id));
  d.keep = (id, data) => idb(`s('local').put({ id: a.id, data: a.data }, a.id);`, { id, data });
  /** Ghi như store.ts ghi: giữ phiên bản gốc và bản gốc chung, đặt dấu chờ. */
  d.put = (kind, id, data, deleted = false) => idb(`const k = a.kind + '/' + a.id; s('docs').get(k).onsuccess = (e) => { const c = e.target.result; s('docs').put({ ...a, op: crypto.randomUUID(), base: c?.base ?? 0, dirty: true, old: c?.dirty ? c.old : c?.data, sent: c?.dirty ? c.sent : undefined }, k); };`, { kind, id, data, deleted });
  d.raw = (row) => idb(`s('docs').put(a, a.kind + '/' + a.id);`, row);
  d.edit = async (kind, id, f) => { const r = await d.row(kind, id), data = structuredClone(r.data); f(data); await d.put(kind, id, data, r.deleted); };
  d.pending = async () => (await d.rows()).filter((r) => r.dirty).length;
  await page.goto(web.url); if (signIn) { await d.login(who.email); await d.b('Cài đặt').waitFor(); await d.settings(); await d.idle(); }
  return d;
}
const pair = async () => { const who = person(), x = await device(who), y = await device(who); return [x, y, who]; };
const both = async (x, y) => { for (const d of [x, y, x, y]) assert.match(await d.sync(), /Đã đồng bộ lúc/); };
const shut = async (...l) => { for (const d of l) { assert.deepEqual(d.errors, []); await d.ctx.close(); } };
const view = (r) => r.map(({ kind, id, data, deleted }) => ({ kind, id, data, deleted })).sort((a, b) => (a.kind + a.id < b.kind + b.id ? -1 : 1));
/** Mất mọi dòng của tài khoản: chuyển sang một chủ khác, nên tài khoản thấy trống. rebuilt là dựng lại cả cơ sở dữ liệu, đợt chung cũng đổi. */
const lose = async (who, rebuilt) => { const gone = crypto.randomUUID(); await db.pool.query('update docs set owner = $2 where owner = $1', [who.id, gone]); if (rebuilt) { await db.pool.query('update rounds set owner = $2 where owner = $1', [who.id, gone]); await db.pool.query('update server_info set epoch = gen_random_uuid()'); } };

const CALC = ['rep', false, 'không'], set = (n, r, o = {}) => ({ id: `h${n}`, n, r, kg: 0, band: 0, at: 1, ed: 1, x: 0, ...o });
const past = (reps, o = {}) => ({ v: 1, fin: 1, plan: 'u1', name: 'Upper 1', start: Date.parse('2026-12-28T18:00:00+07:00'), day: '2026-12-28', end: Date.parse('2026-12-28T19:00:00+07:00'), items: [{ id: 'p', n: 0, ex: 'pike', name: 'Chống đẩy chữ V ngược', calc: CALC, sec: 'A', sets: 4, orig: 4, lo: 1, hi: 10, kg: 0, band: 0, r1: 0, r2: 0, fin: 1, done: reps.map((r, n) => set(n, r)) }], ...o });
const reps = async (d, id) => (await d.row('session', id)).data.items[0].done.map((s) => (s.x % 2 ? '-' : s.r)).join();
const edit = (d, id, n, r) => d.edit('session', id, (s) => { const h = s.items[0].done[n]; if (r === 'flip') h.x++; else { h.r = r; h.ed = Math.max(Date.now(), h.ed + 1); } });
const plan = upper(1);

const T = []; const test = (name, f) => T.push([name, f]);

test('Mất trả lời sau khi nơi lưu đã ghi: gửi lại không tạo bản trùng', async () => {
  const who = person(), d = await device(who); await d.put('session', 's1', past([9, 9])); db.drop = 1e9; assert.match(await d.sync(), /Chưa gửi được lên nơi lưu dữ liệu.*1 mục chờ gửi|Chưa gửi được/); db.drop = 0; assert.equal(await d.pending(), 1);
  assert.match(await d.sync(), /Đã đồng bộ lúc/); const r = await db.rows(who.id); assert.deepEqual([r.length, r[0].version], [1, 1]); assert.equal(await d.pending(), 0); await shut(d);
});
test('Nơi lưu tạm dừng, rồi mất mạng: báo đúng câu, không mất gì, gửi được sau', async () => {
  const who = person(), d = await device(who); await d.put('plan', plan.id, plan.data); db.down = true; try { assert.match(await d.sync(), /Chưa gửi được lên nơi lưu dữ liệu\. Bạn vẫn tập và soạn buổi được\./); } finally { db.down = false; }
  await d.ctx.setOffline(true); await d.see('Không có mạng. Mọi thứ đang lưu trên máy.'); assert.equal(await d.pending(), 1);
  await d.ctx.setOffline(false); await d.wait(async () => await d.pending() === 0); assert.equal((await db.rows(who.id)).length, 1); await shut(d);
});
test('Nơi lưu tạm dừng: tự thử lại mà không cần chạm', async () => {
  const who = person(), d = await device(who); await d.put('plan', plan.id, plan.data); db.down = true; await d.sync(); db.down = false;
  await d.page.waitForTimeout(5600); assert.equal(await d.pending(), 0); await shut(d);
});
test('Lưu trên màn hình thì tự gửi, máy mới thấy đủ', async () => {
  const [x, y, who] = await pair(); await x.page.getByLabel('Mức mới, kg, tạ đang có').fill('5'); await x.b('Thêm mức vào tạ đang có').click(); await x.see('5 kg, bỏ');
  await x.wait(async () => (await db.rows(who.id)).length === 1); await y.sync(); await y.see('5 kg, bỏ');
  const z = await device(who); assert.deepEqual(view(await z.rows()), view(await x.rows())); await shut(x, y, z);
});
test('Hai máy sửa cùng plan: không tự ghi đè, câu hỏi chờ ở máy gửi sau, còn sau khi tải lại', async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y);
  await y.edit('plan', plan.id, (p) => { p.items[0].kg = 11; }); await y.sync(); await x.edit('plan', plan.id, (p) => { p.items[0].sets = 5; }); await x.sync();
  const mine = await x.row('plan', plan.id); assert.equal(mine.theirs.data.items[0].kg, 11); assert.equal(mine.data.items[0].sets, 5); assert.equal(mine.old.items[0].sets, plan.data.items[0].sets);
  assert.equal((await db.rows(who.id))[0].data.items[0].sets, plan.data.items[0].sets, 'chưa trả lời thì không ghi lên nơi lưu'); await x.page.reload(); await x.b('Cài đặt').waitFor(); assert.ok((await x.row('plan', plan.id)).theirs);
  // Máy kia sửa tiếp trong lúc câu hỏi chờ: câu hỏi phải theo bản mới nhất.
  await y.edit('plan', plan.id, (p) => { p.items[0].kg = 12; }); await y.sync(); await x.sync(); assert.equal((await x.row('plan', plan.id)).theirs.data.items[0].kg, 12); await shut(x, y);
});
test('S10-7, S10-8, S10-9: hai máy sửa cùng buổi, xóa, khôi phục khi mất trả lời', async () => {
  const [x, y] = await pair(); await x.put('session', 's', past([9, 9, 9, 8])); await both(x, y);
  await edit(x, 's', 0, 5); await edit(y, 's', 1, 6); await both(x, y); assert.deepEqual([await reps(x, 's'), await reps(y, 's')], ['5,6,9,8', '5,6,9,8']);
  await edit(x, 's', 3, 'flip'); await x.sync(); await edit(y, 's', 3, 10); await both(x, y); assert.deepEqual([await reps(x, 's'), await reps(y, 's')], ['5,6,9,-', '5,6,9,-']);
  await edit(x, 's', 3, 'flip'); db.drop = 1e9; await x.sync(); db.drop = 0; await both(x, y); assert.deepEqual([await reps(x, 's'), await reps(y, 's')], ['5,6,9,10', '5,6,9,10']); await shut(x, y);
});
test('Mất trả lời rồi máy kia sửa tiếp: không hỏi H01 nhầm, không ghi đè', async () => {
  const [x, y] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y);
  await x.edit('plan', plan.id, (p) => { p.items[0].sets = 5; }); db.drop = 1e9; await x.sync(); db.drop = 0; await y.sync(); await y.edit('plan', plan.id, (p) => { p.items[0].sets = 6; }); await y.sync(); await both(x, y);
  for (const d of [x, y]) { const r = await d.row('plan', plan.id); assert.equal(r.data.items[0].sets, 6); assert.ok(!r.theirs); } await shut(x, y);
});
test('S07-8, S07-10: bài tự thêm trộn theo ô, cách tính bị chặn ở bảng, mục khác vẫn đi', async () => {
  const [x, y, who] = await pair(), ex = { v: 1, calc: CALC, f: { name: { v: 'Test Rep', ed: 1 }, cue1: { v: '', ed: 1 }, cue2: { v: '', ed: 1 } } }; await x.put('exercise', 'e1', ex); await both(x, y);
  await x.edit('exercise', 'e1', (e) => { e.f.cue1 = { v: 'A', ed: Date.now() }; }); await y.edit('exercise', 'e1', (e) => { e.f.cue2 = { v: 'B', ed: Date.now() }; }); await both(x, y);
  for (const d of [x, y]) { const { f } = (await d.row('exercise', 'e1')).data; assert.deepEqual([f.cue1.v, f.cue2.v], ['A', 'B']); }
  await x.edit('exercise', 'e1', (e) => { e.calc = ['giây', false, 'không']; }); await x.put('plan', plan.id, plan.data); const t = await x.sync(); assert.match(t, /Test Rep chưa gửi được: cách tính khác/); assert.doesNotMatch(t, /Đã đồng bộ/); await x.see('1 mục chờ gửi'); // ca này ghi thẳng vào kho, màn hình biết sau khi đọc lại
  const r = await db.rows(who.id); assert.deepEqual(r.find((d) => d.kind === 'exercise').data.calc, CALC); assert.ok(r.some((d) => d.kind === 'plan')); await shut(x, y);
});
test('Dòng của nơi lưu trái cách tính với máy: chưa nhận, báo rõ, mục khác vẫn nhận, hết trái thì tự nhận', async () => {
  const [x, y] = await pair(); y.net = false; await y.put('session', 'mine', past([8])); const wrong = past([30], { name: 'Sai' }); wrong.items[0].calc = ['giây', false, 'không']; wrong.items[0].id = 'q'; wrong.items[0].done[0].id = 'z';
  await x.put('session', 'bad', wrong); await x.put('plan', plan.id, plan.data); await x.sync(); y.net = true; const t = await y.sync();
  assert.match(t, /Upper 1 ngày 28\/12 chưa gửi được/); assert.match(t, /Buổi Sai ngày 28\/12 từ máy khác chưa nhận được/); assert.doesNotMatch(t, /Đã đồng bộ/); assert.equal(await y.row('session', 'bad'), undefined); assert.ok(await y.row('plan', plan.id)); assert.equal(await reps(y, 'mine'), '8');
  await y.edit('session', 'mine', (s) => { s.items[0].ex = 'other'; }); await y.sync(); assert.match(await y.sync(), /Đã đồng bộ lúc/); assert.ok(await y.row('session', 'bad')); await shut(x, y);
});
test('Xóa lan sang máy kia, bản cũ gửi trễ không làm sống lại', async () => {
  const [x, y] = await pair(); await x.put('session', 's', past([9])); await both(x, y); const r = await x.row('session', 's'); await x.put('session', 's', r.data, true); await edit(y, 's', 0, 4); await both(x, y);
  for (const d of [x, y]) assert.equal((await d.row('session', 's')).deleted, true); await shut(x, y);
});
for (const rebuilt of [false, true]) test(`Nơi lưu mất hết dòng, ${rebuilt ? 'dựng lại' : 'giữ đợt chung'}: dừng gửi lẻ, Gửi lại tất cả thì đủ, máy kia tự khớp`, async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await x.put('session', 's1', past([9, 9])); await x.put('session', 's2', past([7])); await both(x, y); const s2 = await x.row('session', 's2'); await x.put('session', 's2', s2.data, true); await both(x, y);
  await lose(who, rebuilt); await edit(y, 's1', 1, 3); await edit(x, 's1', 0, 5); await x.settings(); await x.b('Gửi ngay').click(); await x.b('Gửi lại tất cả').waitFor(); assert.match(await x.panel(), /Nơi lưu dữ liệu đang trống/); assert.equal((await db.rows(who.id)).length, 0);
  await x.b('Gửi lại tất cả').click(); await x.see('Đã đồng bộ lúc'); await both(x, y); assert.equal((await db.rows(who.id)).length, 3);
  for (const d of [x, y]) { assert.equal(await reps(d, 's1'), '5,3'); assert.equal((await d.row('session', 's2')).deleted, true); assert.equal(await d.pending(), 0); } await shut(x, y);
});
test('Nơi lưu trống mà máy không có gì chờ gửi: vẫn báo, không ghi là đã đồng bộ', async () => {
  const who = person(), d = await device(who); await d.put('plan', plan.id, plan.data); await d.sync(); await lose(who, false); const t = await d.sync(); assert.match(t, /Nơi lưu dữ liệu đang trống/); assert.doesNotMatch(t, /Đã đồng bộ/);
  await d.b('Gửi lại tất cả').click(); await d.see('Đã đồng bộ lúc'); assert.equal((await db.rows(who.id)).length, 1); await shut(d);
});
test('Mất dữ liệu ngay giữa lượt đồng bộ, trước khi gửi và trước khi kéo: làm lại, không nhận nhầm', async () => {
  for (const [hook, rebuilt] of [['afterInfo', false], ['beforePull', false], ['afterInfo', true]]) {
    const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await x.put('session', 's', past([9])); await both(x, y); await edit(x, 's', 0, 5);
    db[hook] = async () => { db[hook] = null; await lose(who, rebuilt); if (hook === 'beforePull' || rebuilt) await db.rpc(who.id, 'push_doc', { p_kind: 'settings', p_id: 'me', p_base: 0, p_op: crypto.randomUUID(), p_data: { v: 1, f: { kgs: { v: [4], ed: 1 } } }, p_deleted: false, p_epoch: (await db.rpc(who.id, 'sync_info', {})).epoch }); };
    assert.doesNotMatch(await x.sync(), /Chưa gửi được/, 'đợt đổi không phải lỗi dịch vụ'); if (await x.b('Gửi lại tất cả').isVisible()) { await x.b('Gửi lại tất cả').click(); await x.see('Đã đồng bộ lúc'); }
    assert.deepEqual(view(await x.rows()), view(await db.rows(who.id)), `${hook}: báo xong thì nơi lưu phải đủ`); await both(x, y);
    assert.equal(await reps(y, 's'), '5'); assert.deepEqual(view(await x.rows()), view(await y.rows())); assert.deepEqual(view(await x.rows()), view(await db.rows(who.id))); await shut(x, y);
  }
});
test('Nơi lưu mất một phần, rồi sửa mục đã mất: mọi máy so lại, không kẹt', async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await x.put('session', 's', past([9])); await both(x, y); await db.pool.query(`update docs set owner = $2 where owner = $1 and kind = 'session'`, [who.id, crypto.randomUUID()]);
  await edit(x, 's', 0, 5); await both(x, y); assert.equal((await db.rows(who.id)).length, 2); assert.equal(await reps(y, 's'), '5'); await shut(x, y);
});
test('Sửa tiếp trong lúc đang gửi không bị mất', async () => {
  const who = person(), d = await device(who); await d.put('settings', 'me', { v: 1, f: { kgs: { v: [3], ed: 1 } } }); await d.b('Gửi ngay').waitFor();
  const hit = d.page.waitForRequest((r) => r.url().endsWith('push_doc')); db.beforePull = null; await d.b('Gửi ngay').click(); await hit; await d.edit('settings', 'me', (s) => { s.f.kgs = { v: [3, 8], ed: 2 }; }); await d.idle(); await d.sync();
  assert.deepEqual((await db.rows(who.id))[0].data.f.kgs.v, [3, 8]); assert.equal(await d.pending(), 0); await shut(d);
});
test('Kéo hơn 500 dòng, và dữ liệu của bản mới hơn: nhận đủ, không đè, báo cập nhật', async () => {
  const who = person(); await db.as(who.id, (c) => c.query(`insert into docs (kind, id, data, op) select 'settings', 'x' || n, '{"v":1,"f":{}}', gen_random_uuid() from generate_series(1, 620) n`));
  const d = await device(who); assert.equal((await d.rows()).length, 620); await db.as(who.id, (c) => c.query(`insert into docs (kind, id, data, op) values ('plan', 'new', '{"v":9,"name":"Mới"}', gen_random_uuid())`)); assert.match(await d.sync(), /Cần cập nhật ứng dụng/); assert.equal((await d.row('plan', 'new')).data.v, 9);
  assert.match(await d.sync(), /Cần cập nhật ứng dụng/, 'lượt sau vẫn phải nói'); await d.page.reload(); await d.settings(); assert.match(await d.idle(), /Cần cập nhật ứng dụng/); await shut(d);
});
test('S11-4, S11-6: phiên hết hạn vẫn tập được, sai rồi đúng mật khẩu, tự gửi, nháp còn', async () => {
  const [x, y, who] = await pair(); await x.keep('draft', { v: 1, id: 'd', base: null, p: { ...plan.data, name: 'Nháp' } }); await x.put('session', 's', past([9])); db.revoked.add(who.id); db.stale.add(who.id);
  await x.b('Gửi ngay').click(); await x.b('Đăng nhập lại').waitFor(); await x.see('Cần đăng nhập lại để đồng bộ'); assert.equal(await x.b('Gửi ngay').count(), 0); assert.equal((await db.rows(who.id)).length, 0);
  await x.page.reload(); await x.settings(); await x.see('Cần đăng nhập lại để đồng bộ, 1 mục chờ gửi'); await x.b('Đăng nhập lại').click(); await x.see('1 mục đang chờ gửi'); await x.login(who.email, 'sai'); await x.see('Email hoặc mật khẩu chưa đúng.'); assert.equal(await x.pending(), 1);
  db.revoked.delete(who.id); db.stale.delete(who.id); await x.login(who.email); await x.see('Đã đăng nhập lại.'); await x.see('Đã đồng bộ lúc'); await y.sync(); assert.equal(await reps(y, 's'), '9'); assert.deepEqual((await x.locals()).map((l) => l.id), ['draft']); assert.equal((await y.locals()).length, 0); await shut(x, y);
});
test('S11-7: phiên hết hạn khi đang tập dở: Hủy về S12 vẫn còn mục chờ, đóng hẳn khi S11 đang mở rồi mở lại thì vào đúng hiệp đang tập', async () => {
  const who = person(), x = await device(who, { opt: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } }); await x.put('plan', plan.id, { ...plan.data, name: 'Upper 2', items: plan.data.items.map((i, n) => (n ? i : { ...i, sets: 4 })) }); await x.sync(); await x.put('session', 's', past([9])); db.revoked.add(who.id); db.stale.add(who.id); await x.b('Gửi ngay').click(); await x.b('Đăng nhập lại').waitFor();
  await x.back(); await x.tap(/^Upper 2/); await x.tap('Bắt đầu tập'); await x.page.waitForSelector('.tap');
  for (const n of [1, 2]) { await x.tap(new RegExp(`^Xong hiệp ${n}`)); await x.tap(/^Không nghỉ/); } await x.page.getByRole('button', { name: /^Xong hiệp 3/ }).waitFor();
  await x.page.reload(); await x.page.getByRole('button', { name: /^Xong hiệp 3/ }).waitFor();
  await x.page.goBack(); await x.b('Cài đặt').click(); await x.see('Cần đăng nhập lại để đồng bộ, 1 mục chờ gửi'); await x.b('Đăng nhập lại').click(); await x.page.getByRole('textbox', { name: 'Email' }).waitFor(); await x.b('Hủy').click(); await x.see('Cần đăng nhập lại để đồng bộ, 1 mục chờ gửi');
  await x.b('Đăng nhập lại').click(); await x.page.getByRole('textbox', { name: 'Email' }).waitFor(); await x.page.close(); const page = await x.ctx.newPage(); await page.goto(web.url); await page.getByRole('button', { name: /^Xong hiệp 3/ }).waitFor(); assert.equal(await page.getByRole('textbox', { name: 'Email' }).count(), 0); await x.ctx.close();
});
test('S11-8: đăng nhập lại bằng tài khoản khác thì không gửi dòng nào, đúng tài khoản thì gửi', async () => {
  const who = person(), other = person(), x = await device(who); await x.put('session', 's', past([9])); db.revoked.add(who.id); db.stale.add(who.id); await x.b('Gửi ngay').click(); await x.b('Đăng nhập lại').click(); await x.login(other.email); await x.see('Dữ liệu trên máy này thuộc tài khoản khác.');
  assert.equal((await db.rows(other.id)).length + (await db.rows(who.id)).length, 0); assert.equal(await x.pending(), 1); db.revoked.delete(who.id); db.stale.delete(who.id); await x.login(who.email); await x.see('Đã đồng bộ lúc'); assert.equal((await db.rows(who.id)).length, 1); assert.equal((await db.rows(other.id)).length, 0); await shut(x);
});
test('S11-9: đứt giữa chừng sau một buổi, đóng, mở lại thì tự gửi buổi còn lại', async () => {
  const [x, y, who] = await pair(); await x.put('session', 's1', past([9])); await x.put('session', 's2', past([8])); db.pushed = 0; db.downAfter = 1; await x.sync(); assert.equal(await x.pending(), 1); db.down = false;
  await x.page.reload(); await x.b('Cài đặt').waitFor(); await x.wait(async () => await x.pending() === 0); await y.sync(); assert.equal((await y.rows()).length, 2); assert.equal((await db.rows(who.id)).length, 2); await shut(x, y);
});
test('Khóa truy cập cũ mà phiên còn: tự gia hạn một lần, không hỏi mật khẩu', async () => {
  const who = person(), d = await device(who); const key = `tap-auth:${ORIGIN}`, token = JSON.parse(await d.meta(key)).access_token; db.stale.add(token); await d.put('plan', plan.id, plan.data); assert.match(await d.sync(), /Đã đồng bộ lúc/); assert.notEqual(JSON.parse(await d.meta(key)).access_token, token); await shut(d);
});
test('Mất mạng khi khóa truy cập đã cũ: không đòi đăng nhập lại', async () => {
  const who = person(), d = await device(who), key = `tap-auth:${ORIGIN}`; d.net = false; const s = JSON.parse(await d.meta(key)); await d.page.evaluate(([n, k, v]) => new Promise((ok) => { const r = indexedDB.open(n); r.onsuccess = () => { const t = r.result.transaction('meta', 'readwrite'); t.objectStore('meta').put(v, k); t.oncomplete = () => { r.result.close(); ok(); }; }; }), [`tap:${ORIGIN}`, key, JSON.stringify({ ...s, expires_at: 1 })]);
  await d.page.clock.install(); await d.page.reload(); await d.settings();
  for (let k = 0; k < 45; k++) { await d.page.clock.runFor(1000); await new Promise((ok) => setTimeout(ok, 15)); } // thư viện đăng nhập tự thử lại khoảng 30 giây rồi mới báo là không có phiên
  await d.see('Chưa gửi được lên nơi lưu dữ liệu.'); assert.equal(await d.b('Đăng nhập lại').count(), 0); d.net = true;
  await d.wait(async () => { await d.page.clock.runFor(1000); return /Đã đồng bộ lúc/.test(await d.panel()); }); await shut(d); // có mạng lại thì tự gửi, không cần chạm
});
test('S11-2, S11-5: tài khoản khác và người chưa đăng nhập không đọc, không ghi được; không có quyền xóa', async () => {
  const a = person(), b = person(), body = { p_kind: 'plan', p_id: 'u1', p_base: 0, p_op: crypto.randomUUID(), p_data: { v: 1 }, p_deleted: false, p_epoch: (await db.rpc(a.id, 'sync_info', {})).epoch }; await db.rpc(a.id, 'push_doc', body);
  assert.deepEqual((await db.rpc(b.id, 'pull_docs', { p_after: 0 })).rows, []); for (const f of ['sync_info', 'pull_docs', 'push_doc']) await assert.rejects(db.rpc(null, f, { ...body, p_after: 0 }), /permission denied/);
  for (const q of ['select * from docs', 'select * from rounds', 'select * from server_info', `select nextval('docs_seq')`]) await assert.rejects(db.as(null, (c) => c.query(q)), /permission denied/);
  await assert.rejects(db.as(b.id, (c) => c.query(`insert into docs (owner, kind, id, data, op) values ($1, 'plan', 'x', '{}', gen_random_uuid())`, [a.id])), /row-level security/); await assert.rejects(db.as(b.id, (c) => c.query(`select new_round($1)`, [a.id])), /row-level security/);
  assert.equal((await db.as(b.id, (c) => c.query('update docs set data = \'{}\' where owner = $1', [a.id]))).rowCount, 0); await assert.rejects(db.as(a.id, (c) => c.query('truncate docs')), /permission denied/); assert.equal((await db.pool.query(`select has_table_privilege('authenticated', 'docs', 'delete') d, has_table_privilege('authenticated', 'server_info', 'update') u`)).rows[0].d, false);
});
/** Đặt bản của máy khác vào kho như bước kéo đã làm, nhưng không báo cho màn hình: đúng khoảng trống của R14. */
const arrive = async (d, y, kind, id) => { const r = await y.row(kind, id); await d.raw({ kind, id, data: r.data, deleted: r.deleted, base: r.base, dirty: false, op: r.op }); };
test('R14: bản của máy khác vừa về mà màn hình chưa đọc, rồi lưu đè: tạ và dây trộn theo ô', async () => {
  const [x, y] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y); await y.put('settings', 'me', { v: 1, f: { bands: { v: [20], ed: 5 } } }); await y.sync(); await arrive(x, y, 'settings', 'me');
  await x.page.getByLabel('Mức mới, kg, tạ đang có').fill('5'); await x.b('Thêm mức vào tạ đang có').click(); await x.see('5 kg, bỏ'); await x.see('20 kg, bỏ'); await both(x, y);
  for (const d of [x, y]) { const { f } = (await d.row('settings', 'me')).data; assert.deepEqual([f.kgs.v, f.bands.v], [[3, 5, 8], [20]]); } await shut(x, y);
});
test('R14: xóa plan trên màn hình đang giữ bản cũ thì thành câu hỏi, không xóa bản mới của máy khác', async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y); await x.b('Tập').click(); await x.b('Xóa Upper 1').waitFor();
  await y.edit('plan', plan.id, (p) => { p.items[0].kg = 11; }); await y.sync(); await arrive(x, y, 'plan', plan.id); await x.b('Xóa Upper 1').click(); await x.b('Xóa').click();
  await x.wait(async () => (await x.row('plan', plan.id)).theirs); const r = await x.row('plan', plan.id); assert.equal(r.deleted, true); assert.equal(r.theirs.data.items[0].kg, 11); assert.equal((await db.rows(who.id))[0].deleted, false); await shut(x, y);
});
test('G7-4-16 trên hai máy: khôi phục muộn làm sai tổng thì nằm lại và nêu cách xử lý, không máy nào mất hiệp, xóa lại thì hết', async () => {
  const [x, y, who] = await pair(), item = (id, ex, sets, fin, done, o = {}) => ({ ...past([]).items[0], id, ex, name: ex, sets, orig: sets, fin, done, ...o }), h = (x) => ({ ...set(0, 7, { id: 'old' }), x });
  await x.put('session', 's', past([], { items: [item('c', 'a1', 1, 1, [h(0)], { closed: true }), item('t', 'b1', 5, 1, [set(1, 8)], { n: 1, from: 'c' })] })); await both(x, y);
  await x.put('session', 's', past([], { fin: 2, items: [item('c', 'a1', 1, 1, [h(1)], { closed: true }), item('t', 'b1', 6, 2, [set(1, 8)], { n: 1, from: 'c' })] })); await x.sync();
  await y.edit('session', 's', (s) => { s.items[0].done[0].x = 2; }); const t = await y.sync(); assert.match(t, /Buổi Upper 1 ngày 28\/12 chưa gửi được: một hiệp được khôi phục/); assert.doesNotMatch(t, /Đã đồng bộ/);
  assert.equal((await y.row('session', 's')).data.items[0].done[0].x, 2); assert.equal((await db.rows(who.id))[0].data.items[0].done[0].x, 1);
  await y.edit('session', 's', (s) => { s.items[0].done[0].x = 3; }); await both(x, y); for (const d of [x, y]) { const s = (await d.row('session', 's')).data; assert.deepEqual([s.fin, s.items[0].done[0].x, s.items[1].sets], [2, 3, 6]); } await shut(x, y);
});
for (const own of [false, true]) test(`Buổi đang được tập tiếp${own ? ', máy này cũng còn phần chưa gửi' : ''}: bản máy khác chờ tới khi kết thúc, rồi trộn đủ hai bên`, async () => {
  const [x, y] = await pair(), now = Date.now(), info = (id) => ({ id, name: 'Chống đẩy chữ V ngược', calc: CALC, lo: 1, hi: 10 }), one = { ...plan.data, items: [{ ...plan.data.items[0], ex: 'pike', sets: 3, kg: 0 }] };
  let a = R.startSession(plan.id, one, info, [], now - 6e5); a = R.goOn(R.record(a, { r: 9, kg: 0, band: 0 }, now - 5e5), [], null); a = R.goOn(R.record(a, { r: 8, kg: 0, band: 0 }, now - 4e5), [], null); let done = R.finish(a, now - 3e5);
  await x.put('plan', plan.id, one); await x.put('session', a.id, done); await both(x, y);
  if (own) { x.net = false; await x.edit('session', a.id, (s) => { const d = s.items[0].done[1]; d.r = 7; d.ed = Date.now(); }); done = (await x.row('session', a.id)).data; }
  await x.keep('live', R.reopen(a, done)); await x.page.reload(); await x.b('Xong hiệp 3').or(x.b('Tập tiếp')).first().waitFor(); if (await x.b('Xong hiệp 3').isVisible()) { await x.b('Ra ngoài').click(); } await x.b('Cài đặt').waitFor();
  await y.edit('session', a.id, (s) => { const d = s.items[0].done[0]; d.r = 4; d.ed = Date.now(); }); await y.sync(); x.net = true; assert.match(await x.sync(), /^Đồng bộ Phần sửa từ máy khác sẽ nhận sau khi kết thúc buổi đang tập/); assert.equal((await x.row('session', a.id)).data.items[0].done[0].r, 9, 'đang tập thì bản trong máy chưa đổi');
  await x.b('Tập').click(); await x.b('Tập tiếp').click(); await x.page.waitForTimeout(1100); await x.b('Xong hiệp 3').click(); await x.page.waitForTimeout(1100); await x.b('Kết thúc buổi').click(); // ứng dụng chặn chạm đúp trong 1 giây
 
  await x.wait(async () => (await x.row('session', a.id)).data.fin === 2 && !(await x.row('session', a.id)).dirty); await y.sync();
  for (const d of [x, y]) { const s = (await d.row('session', a.id)).data; assert.deepEqual([s.fin, s.items[0].done.length, s.items[0].done[0].r, s.items[0].done[1].r], [2, 3, 4, own ? 7 : 8]); } await shut(x, y);
});

test('Hai cửa sổ cùng máy: chỉ một bên gửi, cả hai thấy dữ liệu mới và cùng trạng thái', async () => {
  const [x, y, who] = await pair(), two = await x.ctx.newPage(); await two.goto(web.url); await two.getByRole('button', { name: 'Cài đặt', exact: true }).click();
  await y.put('settings', 'me', { v: 1, f: { bands: { v: [20], ed: 5 } } }); await y.sync(); await x.sync(); await x.see('20 kg, bỏ'); await two.getByText('20 kg, bỏ').waitFor();
  await x.page.getByLabel('Mức mới, kg, tạ đang có').fill('5'); await x.b('Thêm mức vào tạ đang có').click(); await two.getByText('5 kg, bỏ', { exact: true }).waitFor(); await x.wait(async () => await x.pending() === 0); await two.waitForTimeout(300);
  assert.match(await two.locator('section[aria-label="Đồng bộ"]').innerText(), /Đã đồng bộ lúc/); const r = await db.rows(who.id); assert.deepEqual([r.length, r[0].version], [1, 2]);
  await x.put('plan', plan.id, plan.data); db.calls.length = 0; await Promise.all([x.b('Gửi ngay').click(), two.getByRole('button', { name: 'Gửi ngay' }).click()]); await x.wait(async () => await x.pending() === 0); await two.waitForTimeout(400); assert.equal(db.calls.filter((c) => c === 'push_doc').length, 1, 'hai cửa sổ không gửi trùng'); await shut(x, y);
});
test('Chưa từng đăng nhập mà mất mạng thì không vào được; đăng xuất giữa lúc đồng bộ không ghi lại dữ liệu cũ', async () => {
  const who = person(), other = person(), d = await device(who, { signIn: false }); d.net = false; await d.login(who.email); await d.page.getByRole('alert').first().waitFor(); d.net = true; await d.page.reload(); await d.login(who.email); await d.b('Cài đặt').waitFor(); await d.settings(); await d.idle();
  await db.as(who.id, (c) => c.query(`insert into docs (kind, id, data, op) values ('plan', 'late', '{"v":1,"name":"Trễ","items":[]}', gen_random_uuid())`)); let go; db.beforePull = () => new Promise((ok) => { go = ok; }); await d.b('Gửi ngay').click(); await d.wait(() => go);
  db.beforeLogout = async () => { db.beforeLogout = null; go(); await new Promise((ok) => setTimeout(ok, 400)); }; // kho đã xóa, trang chưa tải lại, trả lời cũ mới về
  await d.b('Đăng xuất').click(); await d.page.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất', exact: true }).click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); db.beforePull = null; await d.login(other.email); await d.b('Cài đặt').waitFor(); await d.settings(); await d.idle(); assert.deepEqual(await d.rows(), []); await shut(d);
});

// ---------- lỗi do agent review tìm ra ở F-009, đi qua màn hình thật
/** Kéo về trong lúc một biểu mẫu hoặc hộp thoại đang mở, không chạm gì trên màn hình đó. */
const pulled = async (d, kind, id, ok) => { await d.page.evaluate(() => dispatchEvent(new Event('online'))); await d.wait(async () => ok((await d.row(kind, id))?.data)); await d.page.waitForTimeout(400); };
test('QC-17: bản ứng dụng cũ không ghi đè tạ và dây do bản mới hơn ghi, báo cập nhật, lệnh ghi sau vẫn đi', async () => {
  const who = person(), d = await device(who), data = { v: 9, f: { kgs: { v: { list: [4, 6], unit: 'kg' }, ed: 5 } } }; await db.as(who.id, (c) => c.query(`insert into docs (kind, id, data, op) values ('settings', 'me', $1, gen_random_uuid())`, [data])); await d.sync();
  await d.page.getByLabel('Mức mới, kg, tạ đang có').fill('5'); await d.b('Thêm mức vào tạ đang có').click(); await d.see('Phần này đã được sửa bằng bản ứng dụng mới hơn.'); await d.sync(); const r = (await db.rows(who.id))[0]; assert.deepEqual([r.version, r.data], [1, data]); assert.deepEqual((await d.row('settings', 'me')).data, data);
  await d.b('Tập').click(); await d.b('Tạo buổi mới').click(); await d.page.getByLabel('Tên buổi').fill('Nháp'); await d.wait(async () => (await d.locals()).some((l) => l.data.p?.name === 'Nháp')); await shut(d);
});
test('QC-17: đang soạn plan mà plan lên bản mới hơn: không nói là đã xóa, không ghi đè, bản nháp còn', async () => {
  const who = person(), d = await device(who); await d.put('plan', plan.id, plan.data); await d.sync(); await d.keep('draft:' + plan.id, { v: 1, id: plan.id, base: plan.data, asked: true, p: { ...plan.data, name: 'Nháp' } });
  await db.as(who.id, (c) => c.query(`update docs set data = data || '{"v":9,"extra":"mới"}', version = version + 1, seq = nextval('docs_seq')`)); await d.sync(); await d.page.reload(); await d.b('Tập').click(); await d.page.waitForTimeout(500);
  assert.equal(await d.page.getByRole('alertdialog').count(), 0); assert.match((await d.page.locator('main').innerText()), /Chưa có buổi tập nào/); const r = (await db.rows(who.id))[0]; assert.deepEqual([r.data.v, r.data.extra, r.data.name], [9, 'mới', 'Upper 1']); assert.equal((await d.locals())[0].data.p.name, 'Nháp'); await shut(d);
});
test('S07-8 trên màn hình: biểu mẫu đang mở, máy khác vừa sửa ô khác: lưu không xóa chữ của máy kia', async () => {
  const [x, y, who] = await pair(); await x.b('Thư viện').click(); await x.page.getByRole('button', { name: /^Chống đẩy chữ V ngược/ }).first().click(); await x.b('Sửa').click(); await x.page.getByLabel('Lưu ý khi tập, dòng 1').fill('Của X');
  await y.put('override', 'pike', { v: 1, f: { cue2: { v: 'Của Y', ed: Date.now() } } }); await y.sync(); await pulled(x, 'override', 'pike', (r) => r); await x.b('Lưu').click(); await x.see('Đã lưu hướng dẫn.'); await x.wait(async () => (await db.rows(who.id))[0].version > 1); await y.sync();
  const { f } = (await y.row('override', 'pike')).data; assert.deepEqual([f.cue1.v, f.cue2.v], ['Của X', 'Của Y']); await shut(x, y);
});
test('Hộp thoại xóa plan đang mở mà bản của máy khác về: hỏi lại và nói là đã đổi, không xóa ngay', async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y); await x.b('Tập').click(); await x.b('Xóa Upper 1').click(); await x.page.getByRole('alertdialog').waitFor();
  await y.edit('plan', plan.id, (p) => { p.items[0].kg = 11; }); await y.sync(); await pulled(x, 'plan', plan.id, (p) => p.items[0].kg === 11); await x.b('Xóa').click(); await x.see('Buổi này vừa thay đổi.'); await x.page.waitForTimeout(1200); assert.equal((await db.rows(who.id))[0].deleted, false);
  await x.b('Xóa').click(); await x.wait(async () => (await db.rows(who.id))[0].deleted); await shut(x, y);
});
test('Mất trả lời rồi chính máy này sửa tiếp plan, hai lần: không hỏi H01 với chính mình', async () => {
  const who = person(), d = await device(who); await d.put('plan', plan.id, plan.data); await d.sync(); const sets = (n) => d.edit('plan', plan.id, (p) => { p.items[0].sets = n; });
  await sets(5); db.drop = 1e9; await d.sync(); await sets(6); await d.sync(); db.drop = 0; await sets(7); assert.match(await d.sync(), /Đã đồng bộ lúc/); assert.ok(!(await d.row('plan', plan.id)).theirs); assert.equal((await db.rows(who.id))[0].data.items[0].sets, 7); await shut(d);
});
test('Dịch vụ từ chối cả phiên vừa gia hạn: coi là lỗi dịch vụ, tự thử lại, không kẹt', async () => {
  const who = person(), d = await device(who); await d.put('plan', plan.id, plan.data); db.stale.add(who.id); assert.match(await d.sync(), /Chưa gửi được lên nơi lưu dữ liệu/); assert.equal(await d.b('Đăng nhập lại').count(), 0); db.stale.delete(who.id); await d.page.waitForTimeout(5600); assert.equal(await d.pending(), 0); await shut(d);
});
test('Hai cửa sổ: một bên gửi lại xong thì bên kia thôi báo trống', async () => {
  const who = person(), x = await device(who), two = await x.ctx.newPage(), b = (name) => two.getByRole('button', { name, exact: true }); await two.goto(web.url); await b('Cài đặt').click(); await x.put('plan', plan.id, plan.data); await x.sync(); await lose(who, false); await x.sync();
  await b('Gửi lại tất cả').waitFor(); await x.b('Gửi lại tất cả').click(); await x.see('Đã đồng bộ lúc'); await two.getByText('Đã đồng bộ lúc').waitFor(); assert.equal(await b('Gửi lại tất cả').count(), 0); await shut(x);
});
test('Chạm đúp Xóa khi bản của máy khác vừa về: câu hỏi mới vẫn còn, plan chưa bị xóa', async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y); await x.b('Tập').click(); await x.b('Xóa Upper 1').click(); await x.page.getByRole('alertdialog').waitFor();
  await y.edit('plan', plan.id, (p) => { p.items[0].kg = 11; }); await y.sync(); await pulled(x, 'plan', plan.id, (p) => p.items[0].kg === 11); await x.b('Xóa').dblclick({ delay: 20 }); await x.see('Buổi này vừa thay đổi.'); await x.page.waitForTimeout(1200);
  assert.equal(await x.page.getByRole('alertdialog').count(), 1); assert.equal((await db.rows(who.id))[0].deleted, false); await shut(x, y);
});
test('QC-17: lệnh ghi treo trên dòng của bản mới hơn bị bỏ, thao tác kế tiếp vẫn được lưu', async () => {
  const who = person(), d = await device(who), data = { v: 9, f: { kgs: { v: [4], ed: 5 } } }; await db.as(who.id, (c) => c.query(`insert into docs (kind, id, data, op) values ('settings', 'me', $1, gen_random_uuid())`, [data])); await d.sync();
  await d.page.evaluate((n) => new Promise((ok) => { const r = indexedDB.open(n); r.onsuccess = () => { const t = r.result.transaction(['docs', 'meta', 'local', 'img'], 'readwrite'), end = Date.now() + 4600; const spin = () => { if (Date.now() < end) t.objectStore('meta').get('x').onsuccess = spin; else r.result.close(); }; spin(); ok(); }; }), `tap:${ORIGIN}`);
  await d.page.getByLabel('Mức mới, kg, tạ đang có').fill('5'); await d.b('Thêm mức vào tạ đang có').click(); await d.page.waitForTimeout(4300); const was = JSON.stringify(await d.meta('device')); await d.page.getByRole('button', { name: 'Tắt' }).first().click();
  await d.wait(async () => JSON.stringify(await d.meta('device')) !== was); await d.see('Phần này đã được sửa bằng bản ứng dụng mới hơn.'); assert.deepEqual((await d.row('settings', 'me')).data, data); await shut(d);
});
test('Xóa plan trên màn hình cũ trong lúc đang gửi: vẫn hỏi, không nối vào bản vừa gửi', async () => {
  const [x, y, who] = await pair(); await x.put('plan', plan.id, plan.data); await both(x, y); await x.b('Tập').click(); await x.b('Xóa Upper 1').click(); await x.page.getByRole('alertdialog').waitFor();
  // Bản của máy kia đã vào kho nhưng màn hình chưa đọc lại, rồi cửa sổ khác sửa tiếp và đang gửi.
  await y.edit('plan', plan.id, (p) => { p.items[0].kg = 11; }); await y.sync(); const r0 = await y.row('plan', plan.id); await x.raw({ kind: 'plan', id: plan.id, data: r0.data, deleted: false, base: r0.base, dirty: false, op: r0.op }); await x.edit('plan', plan.id, (p) => { p.items[0].sets = 7; });
  const rpc = db.rpc; db.rpc = async (u, f, b) => { const r = await rpc(u, f, b); if (f === 'push_doc' && u === who.id) await new Promise((ok) => setTimeout(ok, 1500)); return r; };
  try { const hit = x.page.waitForRequest((r) => r.url().endsWith('push_doc')); await x.page.evaluate(() => dispatchEvent(new Event('online'))); await hit; await x.b('Xóa').click(); await x.wait(async () => (await x.row('plan', plan.id)).deleted); assert.equal((await x.row('plan', plan.id)).apart, true); await x.wait(async () => (await x.row('plan', plan.id)).theirs); } finally { db.rpc = rpc; }
  const r = (await db.rows(who.id))[0]; assert.deepEqual([r.deleted, r.data.items[0].kg, r.data.items[0].sets], [false, 11, 7]); await shut(x, y);
});

phan5({ test, device, person, both, shut, db, url: web.url });

const only = process.argv[2]; let bad = 0, n = 0;
for (const [name, f] of T.filter(([x]) => !only || x.includes(only)).filter((_, k) => k % parts === part)) { n++; Object.assign(db, { down: false, drop: 0, downAfter: 0, afterInfo: null, beforePull: null, beforeLogout: null }); try { await f(); console.log('ĐẠT', name); } catch (e) { bad++; console.log('HỎNG', name, '\n', String(e?.stack ?? e).slice(0, 1200)); } }
console.log(`${n - bad}/${n} đạt`); await browser.close(); web.stop(); await db.stop(); process.exit(bad ? 1 : 0);
