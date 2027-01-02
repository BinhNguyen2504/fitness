// Ca hai máy của phần 5 (D06B mục 3), đi qua màn hình của bản kết nối. Chạy từ sync.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { UPPER, OWN } from './lib.mjs';

export default function ({ test, device, person, both, shut, db, url }) {
  const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, LSIT = 'Nhúng xà kép chữ L', RING = 'Nhúng vòng treo', AB = 'Lăn bụng với vòng', WPU = 'Hít xà đeo tạ';
  const U1 = UPPER[0].id, exs = async (d, id = U1) => (await d.row('plan', id)).data.items.map((i) => i.ex);
  /** iPhone và máy tính của cùng một người, đã có Upper 1 đến 3 và bài tự thêm. */
  const duo = async (docs = [...UPPER, ...OWN]) => { const who = person(), i = await device(who, { opt: PHONE }), p = await device(who); for (const d of docs) await p.put(d.kind, d.id, d.data); await both(p, i); return [i, p, who]; };
  const home = async (d) => { await d.back(); await d.page.getByRole('heading', { name: 'Hôm nay tập gì?' }).waitFor(); };
  const begin = async (d, name = 'Upper 1') => { await d.tap(new RegExp(`^${name}`)); await d.tap('Bắt đầu tập'); await d.page.waitForSelector('.tap'); };
  const reps = async (d, n) => { for (let k = 0; k < n; k++) { await d.tap(/^Xong hiệp/); if (k < n - 1) await d.tap(/^Không nghỉ/); } };
  /** Gửi xong từ màn hình đang mở, khi màn hình đó không có thanh điều hướng. */
  const sent = async (d) => { await d.nudge(); await d.wait(async () => await d.pending() === 0); };
  const line = (d, n) => d.page.locator('.ei').filter({ has: d.page.locator('.er1 b', { hasText: new RegExp(`^${n}$`) }) });
  const swap = async (d, from, to) => { await d.tap('Danh sách'); await d.tap('Đổi bài'); if (from) { await line(d, from).locator('.er1').click(); await d.tap('Thay bài'); } else await d.tap('Thêm bài'); await d.tap(new RegExp(`^${to}`)); await d.tap('Xong'); };
  const stop = async (d) => { await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.b('Quay lại tập tiếp').waitFor(); };
  const dlg = async (d) => { const x = d.page.getByRole('alertdialog'); await x.waitFor(); return (await x.innerText()).replace(/\s+/g, ' '); };
  const none = async (d) => { await d.page.waitForTimeout(500); assert.equal(await d.page.getByRole('alertdialog').count(), 0); };
  /** Sửa plan ở S06 trên máy tính, đi từ màn hình nào cũng được. */
  const compose = async (p, f, name = 'Upper 1') => { await p.tap('Tập'); await p.tap(`Sửa ${name}`); await f(); await p.tap('Lưu'); await p.see(`Đã lưu ${name}.`); };
  const addAb = (p) => p.tap(`Thêm ${AB}`);

  test('S06-2: buổi hai nhóm lưu trên máy tính, iPhone thấy đúng nhóm, thứ tự, thông số', async () => {
    const [i, p] = await duo([]); await p.tap('Tập'); await p.tap('Tạo buổi mới'); await p.page.getByLabel('Tên buổi').fill('Hai nhóm'); for (const n of ['Chống đẩy chữ V ngược', LSIT]) await p.tap(`Thêm ${n}`); await p.tap('Lưu'); await p.see('Đã lưu Hai nhóm.');
    const row = (await p.rows()).find((d) => d.kind === 'plan'); await p.edit('plan', row.id, (x) => { Object.assign(x.items[0], { sec: 'Đẩy', sets: 4, lo: 8, hi: 12, r1: 90, r2: 120 }); Object.assign(x.items[1], { sec: 'Xô', kg: 8 }); }); await both(p, i);
    assert.deepEqual((await i.row('plan', row.id)).data, (await p.row('plan', row.id)).data); await home(i); await i.tap(/^Hai nhóm/); const t = (await i.page.locator('main').innerText()).replace(/\s+/g, ' '); for (const w of ['Đẩy', 'Xô', '4 hiệp, 8–12 rep']) assert.ok(t.includes(w), `${w} trong: ${t}`); assert.ok(t.indexOf('Chống đẩy chữ V ngược') < t.indexOf('Nhúng xà kép chữ L')); await shut(i, p);
  });
  test('S02-2, S08-17: máy tính thêm bài khi iPhone đang tập: danh sách đang tập không đổi, kết thúc không hỏi, plan 11 bài', async () => {
    const [i, p] = await duo(); await home(i); await begin(i); await reps(i, 1); await compose(p, () => addAb(p)); await p.sync(); await i.pull('plan', U1, (x) => x.items.length === 11);
    assert.match(await i.page.locator('.prog').innerText(), /1\/25/); await stop(i); assert.doesNotMatch(await i.page.locator('main').innerText(), /đã đổi/); await i.tap('Xong'); await none(i); assert.equal(await i.page.locator('.card').count(), 0); await both(i, p); for (const d of [i, p]) { const l = await exs(d); assert.deepEqual([l.length, l.includes('lsit'), l.includes('ab-rollout')], [11, true, true]); } await shut(i, p);
  });
  test('S06-6: máy tính thêm Lăn bụng với vòng, iPhone thay Nhúng xà kép chữ L: H01 nêu đúng tên máy, Giữ cả hai có đủ', async () => {
    const [i, p] = await duo(); await home(i); await begin(i); await reps(i, 1); await swap(i, LSIT, RING); await compose(p, () => addAb(p)); await p.sync(); await i.pull('plan', U1, (x) => x.items.length === 11); await stop(i); await i.tap('Lưu vào plan'); await i.tap('Xong, lưu vào plan');
    assert.match(await dlg(i), /Upper 1 vừa được sửa trên máy tính Trên máy tính: thêm Lăn bụng với vòng, \d+ hiệp\. Hôm nay trên iPhone: thay Nhúng xà kép chữ L bằng Nhúng vòng treo/); await i.tap('Giữ cả hai thay đổi'); await i.see('Đã lưu thay đổi'); await both(i, p); for (const d of [i, p]) { const l = await exs(d); assert.deepEqual([l.length, l.includes('ring-dips'), l.includes('ab-rollout'), l.includes('lsit')], [11, true, true, false]); } await shut(i, p);
  });
  test('S08-11: thêm bài khi tập, lưu vào plan: lần sau có trên cả hai máy', async () => {
    const [i, p] = await duo(); await home(i); await begin(i); await reps(i, 1); await swap(i, null, AB); await stop(i); await i.tap('Lưu vào plan'); await i.tap('Xong, lưu vào plan'); await i.see('Đã lưu thay đổi'); await both(i, p); for (const d of [i, p]) assert.ok((await exs(d)).includes('ab-rollout')); await p.tap('Tập'); await p.see('11 bài'); await shut(i, p);
  });
  test('S08-13: đã đổi bài mà plan bị xóa ở máy khác: không hỏi lưu plan, buổi vẫn vào lịch sử cả hai máy', async () => {
    const [i, p] = await duo(); await home(i); await begin(i); await reps(i, 1); await swap(i, LSIT, RING); await p.tap('Tập'); await p.tap('Xóa Upper 1'); await p.tap('Xóa'); await p.see('Đã xóa Upper 1.'); await p.sync(); await i.pull('plan', U1, null, true); await stop(i); assert.doesNotMatch(await i.page.locator('main').innerText(), /Lưu vào plan/); await i.tap('Xong'); await none(i);
    await both(i, p); for (const d of [i, p]) assert.equal((await d.rows()).filter((x) => x.kind === 'session' && !x.deleted).length, 1); await shut(i, p);
  });
  test('S08-19: lần lưu ở S06 còn trong hàng gửi gặp bản mới hơn: H01 ở S01 chỉ nêu lần lưu đó, không nêu thay đổi Chỉ hôm nay', async () => {
    const [i, p] = await duo(); i.net = false; await home(i); await i.tap(/^Upper 1/); await i.tap('Sửa'); await line(i, WPU).locator('.er1').click(); await i.tap(`Tăng Số hiệp, ${WPU}`); await i.tap('Lưu'); await i.see('Đã lưu Upper 1.'); await i.page.waitForTimeout(1100);
    await compose(p, () => addAb(p)); await p.sync(); await i.back(); await begin(i); await reps(i, 1); await swap(i, LSIT, RING); await i.nudge(); await i.page.waitForTimeout(300); i.net = true; await i.nudge(); await i.wait(async () => (await i.row('plan', U1)).theirs); await none(i); // đang tập thì chưa hỏi
    await stop(i); await i.tap('Xong, chỉ hôm nay'); const t = await dlg(i); assert.match(t, /Upper 1 vừa được sửa trên máy tính/); assert.match(t, /Trên máy tính: thêm Lăn bụng với vòng/); assert.match(t, /Trên iPhone: Hít xà đeo tạ: 4 thành 5 hiệp/); assert.doesNotMatch(t, /Nhúng vòng treo/);
    await i.tap('Giữ cả hai thay đổi'); await i.see('Đã lưu Upper 1.'); await both(i, p); for (const d of [i, p]) { const l = (await d.row('plan', U1)).data.items; assert.deepEqual([l.length, l.some((x) => x.ex === 'lsit'), l.find((x) => x.ex === 'wpu').sets], [11, true, 5]); assert.ok(!(await d.row('plan', U1)).theirs); } await none(i); await shut(i, p);
  });
  /** Hai bên cùng sửa Upper 1 khi chưa thấy nhau, iPhone gửi sau. */
  const clash = async (mine, theirs, del = [false, false]) => { const [i, p, who] = await duo(); await home(i); i.net = false; await p.put('plan', U1, Object.assign(structuredClone(UPPER[0].data), { by: 'máy tính', dev: 'pc' }, theirs), del[1]); await p.sync(); await i.put('plan', U1, { ...structuredClone(UPPER[0].data), ...mine }, del[0]); i.net = true; await i.nudge(); return [i, p, who]; };
  test('H01 từ hàng gửi: đóng rồi mở lại vẫn hỏi, chỉ giữ bản máy tính, chỉ giữ bản iPhone', async () => {
    for (const [pick, name] of [['Chỉ giữ bản máy tính', 'Tên PC'], ['Chỉ giữ bản iPhone', 'Tên iPhone']]) { const [i, p] = await clash({ name: 'Tên iPhone' }, { name: 'Tên PC' }); assert.match(await dlg(i), /Tên PC vừa được sửa trên máy tính/); await i.page.reload(); await dlg(i); await i.tap(pick); await i.page.getByRole('alertdialog').waitFor({ state: 'detached' }); await i.wait(async () => !(await i.row('plan', U1)).dirty); await both(i, p); for (const d of [i, p]) assert.equal((await d.row('plan', U1)).data.name, name); await none(i); await shut(i, p); }
  });
  test('H01 từ hàng gửi, một bên xóa một bên sửa: hai lựa chọn, làm đúng lựa chọn', async () => {
    for (const [del, pick, gone] of [[[false, true], 'Giữ buổi này với phần tôi sửa', false], [[false, true], 'Xóa buổi', true], [[true, false], 'Giữ bản máy tính', false], [[true, false], 'Xóa buổi', true]]) { const [i, p] = await clash({ name: 'Tên iPhone' }, { name: 'Tên PC' }, del); await dlg(i); assert.equal(await i.page.getByRole('alertdialog').getByRole('button').count(), 2); await i.tap(pick); await i.wait(async () => !(await i.row('plan', U1)).dirty); await both(i, p); for (const d of [i, p]) { const r = await d.row('plan', U1); assert.equal(r.deleted, gone); if (!gone) assert.equal(r.data.name, del[0] ? 'Tên PC' : 'Tên iPhone'); } await shut(i, p); }
  });
  test('H01 đang mở mà máy kia sửa tiếp: trả lời theo bản đã thấy thì hỏi lại, không đè bản chưa thấy', async () => {
    const [i, p, who] = await clash({ name: 'Tên iPhone' }, { name: 'Tên PC' }); await dlg(i); i.net = false; await p.edit('plan', U1, (x) => { x.name = 'Tên PC 2'; }); await p.sync(); await i.tap('Chỉ giữ bản iPhone'); await i.page.waitForTimeout(300); i.net = true; await i.nudge(); await i.wait(async () => (await i.row('plan', U1)).theirs?.data.name === 'Tên PC 2'); assert.match(await dlg(i), /Tên PC 2 vừa được sửa/); assert.equal((await db.rows(who.id)).find((r) => r.id === U1).data.name, 'Tên PC 2'); await i.tap('Chỉ giữ bản iPhone'); await i.wait(async () => !(await i.row('plan', U1)).dirty); await both(i, p); assert.equal((await p.row('plan', U1)).data.name, 'Tên iPhone'); await shut(i, p);
  });
  const pc = (o, n = 0) => ({ ...structuredClone(UPPER[n].data), by: 'máy tính', dev: 'pc', ...o }), ip = (o, n = 0) => ({ ...structuredClone(UPPER[n].data), by: 'iPhone', dev: 'ip', ...o }), U2 = UPPER[1].id;
  const served = async (who, id = U1) => (await db.rows(who.id)).find((x) => x.id === id), same1 = (d) => d.wait(async () => !(await d.row('plan', U1)).dirty);
  test('H01 từ hàng gửi: hai máy cùng xóa, hoặc cùng sửa thành giống nhau, thì không hỏi', async () => {
    const [i, p] = await duo(); await home(i); i.net = false; await p.tap('Tập'); await p.tap('Xóa Upper 1'); await p.tap('Xóa'); await p.see('Đã xóa Upper 1.'); await p.put('plan', U2, pc({ name: 'X' }, 1)); await p.sync();
    await i.put('plan', U1, ip({}), true); await i.put('plan', U2, ip({ name: 'X' }, 1)); i.net = true; await i.nudge(); await same1(i); await i.wait(async () => !(await i.row('plan', U2)).dirty); await i.page.waitForTimeout(500); await none(i); assert.ok((await i.row('plan', U1)).deleted); await shut(i, p);
  });
  test('H01 từ hàng gửi: cửa sổ kia đã trả lời rồi sửa tiếp thì câu trả lời ở cửa sổ này không đè, không mất gì', async () => {
    const [i, p, who] = await duo(); await p.page.addInitScript(() => { const B = BroadcastChannel; window.chs = []; window.BroadcastChannel = class extends B { constructor(n) { super(n); window.chs.push(this); } }; }); await p.page.reload(); await p.tap('Tập'); p.net = false; await i.put('plan', U1, ip({ name: 'Tên iPhone' })); await i.sync(); await p.put('plan', U1, pc({ name: 'Tên PC' })); p.net = true; await p.nudge(); await dlg(p);
    const w = await p.ctx.newPage(); await w.goto(url); await w.getByRole('alertdialog').waitFor(); p.net = false; await p.page.evaluate(() => window.chs.forEach((c) => { c.onmessage = null; })); /* cửa sổ này không hay biết gì */ await w.getByRole('button', { name: 'Chỉ giữ bản máy tính' }).click(); await w.getByRole('button', { name: 'Sửa Tên PC' }).click(); await w.getByLabel('Tên buổi').fill('Sửa thêm'); await w.getByRole('button', { name: 'Lưu', exact: true }).click(); await w.getByText('Đã lưu Sửa thêm.').waitFor();
    await p.b('Giữ cả hai thay đổi').click(); await p.page.waitForTimeout(500); assert.equal((await p.row('plan', U1)).data.name, 'Sửa thêm'); await none(p); p.net = true; await p.nudge(); await p.wait(async () => (await served(who)).data.name === 'Sửa thêm'); await shut(i, p);
  });
  test('H01 từ hàng gửi: bản mới về trong lúc đang nhấn nút thì không nhận, hỏi lại và nói là vừa đổi', async () => {
    const [i, p, who] = await duo(), sets = (n, v) => UPPER[0].data.items.map((x, k) => (k === n ? { ...x, sets: v } : x)); await home(p); p.net = false; await i.put('plan', U1, ip({ items: sets(0, 7) })); await i.sync(); await p.put('plan', U1, pc({ items: sets(1, 9) })); p.net = true; await p.nudge(); await dlg(p);
    const b = await p.b('Chỉ giữ bản iPhone').boundingBox(); await p.page.waitForTimeout(700); await p.page.mouse.move(b.x + 20, b.y + b.height / 2); await p.page.mouse.down(); await i.edit('plan', U1, (x) => { x.items[0].sets = 2; }); await i.sync(); await p.nudge(); await p.see('Buổi này vừa thay đổi.'); await p.page.mouse.up(); await p.page.waitForTimeout(300);
    assert.match(await dlg(p), /thành 2 hiệp/); assert.equal((await p.row('plan', U1)).data.items[1].sets, 9); await p.tap('Chỉ giữ bản iPhone'); await same1(p); assert.equal((await p.row('plan', U1)).data.items[0].sets, 2); assert.equal((await served(who)).version, 3); await shut(i, p);
  });
  test('H01 từ hàng gửi: chọn bản của máy kia thì không tạo bản mới, máy kia sửa tiếp không bị hỏi', async () => {
    const [i, p, who] = await clash({ name: 'Tên iPhone', by: 'iPhone', dev: 'ip' }, { name: 'Tên PC' }); await p.tap('Tập'); await dlg(i); const was = (await served(who)).version; p.net = false; await i.tap('Chỉ giữ bản máy tính'); await same1(i); await i.sync(); assert.equal((await served(who)).version, was); await p.edit('plan', U1, (x) => { x.name = 'Tên PC 2'; }); p.net = true; await p.nudge(); await same1(p); await none(p); assert.equal((await served(who)).data.name, 'Tên PC 2'); await shut(i, p);
  });
  test('H01 từ hàng gửi: hai plan cùng chờ, mất mạng vẫn hỏi lần lượt; đang mở hộp khác thì hỏi ngay khi hộp đó đóng', async () => {
    const [i, p] = await duo(); await p.tap('Tập'); p.net = false; await i.put('plan', U1, ip({ name: 'IP1' })); await i.put('plan', U2, ip({ name: 'IP2' }, 1)); await i.sync(); await p.b('Xóa Upper 1').click(); await p.b('Giữ lại').waitFor(); await p.put('plan', U1, pc({ name: 'PC1' })); await p.put('plan', U2, pc({ name: 'PC2' }, 1)); p.net = true; await p.nudge(); await p.wait(async () => (await p.row('plan', U1)).theirs && (await p.row('plan', U2)).theirs); await p.page.waitForTimeout(400); p.net = false;
    await p.b('Giữ lại').click(); const a = await dlg(p); await p.tap('Chỉ giữ bản máy tính'); await p.wait(async () => { const t = await p.page.getByRole('alertdialog').innerText().catch(() => ''); return /IP\d vừa/.test(t) && !a.startsWith(t.slice(0, 3)); }); await p.tap('Chỉ giữ bản máy tính'); await p.page.waitForTimeout(400); await none(p); await shut(i, p);
  });
  test('H01 từ hàng gửi: câu đang hỏi được giải quyết ở nơi khác thì hộp đóng, câu của plan khác hiện ra', async () => {
    const [i, p] = await clash({ name: 'IP1' }, { name: 'PC1' }); await dlg(i); await p.put('plan', U1, ip({ name: 'IP1' })); await p.put('plan', U2, pc({ name: 'PC2' }, 1)); await p.sync(); i.net = false; await i.put('plan', U2, ip({ name: 'IP2' }, 1)); i.net = true; await i.nudge(); await i.wait(async () => (await i.row('plan', U2)).theirs); await i.see('PC2 vừa được sửa trên máy tính'); assert.ok(!(await i.row('plan', U1)).dirty); await shut(i, p);
  });
  test('H01 tự mở: chạm trúng nút hay nhấn Esc ngay lúc hộp vừa hiện thì chưa nhận trả lời', async () => {
    const [i, p] = await duo(); await home(i); i.net = false; await p.put('plan', U1, pc({ name: 'PC1' })); await p.sync(); await i.put('plan', U1, ip({ name: 'IP1' }));
    await i.page.evaluate(() => { const o = new MutationObserver(() => { const b = [...document.querySelectorAll('.dlg button')][1]; if (b) { o.disconnect(); setTimeout(() => { b.click(); b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.hit = 1; }, 50); } }); o.observe(document.body, { childList: true, subtree: true }); }); i.net = true; await i.nudge(); await i.page.waitForFunction(() => window.hit); await i.page.waitForTimeout(400); await dlg(i); assert.equal((await i.row('plan', U1)).data.name, 'IP1'); await i.tap('Chỉ giữ bản máy tính'); await same1(i); assert.equal((await i.row('plan', U1)).data.name, 'PC1'); await shut(i, p);
  });
  test('H01 từ hàng gửi: bộ nhớ máy treo lúc trả lời, sửa tiếp rồi mới hết treo: bản sửa sau không mất, không hỏi lại', async () => {
    const [i, p, who] = await duo(); await p.tap('Tập'); p.net = false; await i.put('plan', U1, ip({ name: 'Tên iPhone' })); await i.sync(); await p.put('plan', U1, pc({ name: 'Tên PC' })); p.net = true; await p.nudge(); await dlg(p); p.net = false;
    await p.page.evaluate(async () => { const n = (await indexedDB.databases()).map((x) => x.name).find((x) => x.startsWith('tap:')); await new Promise((ok) => { const r = indexedDB.open(n); r.onsuccess = () => { const t = r.result.transaction(['docs', 'meta', 'local', 'img'], 'readwrite'), o = t.objectStore('meta'), loop = () => { if (!window.free) o.get('x').onsuccess = loop; }; loop(); t.oncomplete = () => r.result.close(); ok(); }; }); });
    await p.b('Chỉ giữ bản máy tính').click(); await p.page.getByRole('alertdialog').waitFor({ state: 'detached', timeout: 15_000 }); await p.b('Sửa Tên PC').click(); await p.page.getByLabel('Tên buổi').fill('Sửa sau'); await p.b('Lưu').click(); await p.page.getByRole('heading', { name: 'Hôm nay tập gì?' }).waitFor({ timeout: 25_000 }); await p.page.evaluate(() => { window.free = true; });
    await p.wait(async () => (await p.row('plan', U1)).data.name === 'Sửa sau'); p.net = true; await p.nudge(); await p.wait(async () => (await served(who)).data.name === 'Sửa sau'); await none(p); await shut(i, p);
  });
  test('H01 từ hàng gửi: sau bản đang hỏi còn bản do ứng dụng mới hơn ghi thì trả lời xong vẫn báo cần cập nhật', async () => {
    const [i, p, who] = await clash({ name: 'IP1' }, { name: 'PC1' }); await dlg(i); await db.pool.query(`update docs set data = jsonb_set(data, '{v}', '99'), version = version + 1, seq = nextval('docs_seq') where owner = $1 and id = $2`, [who.id, U1]); await i.nudge(); await i.page.waitForTimeout(1000); await i.tap('Chỉ giữ bản máy tính'); await i.settings(); await i.see('Cần cập nhật ứng dụng'); await i.wait(async () => (await i.row('plan', U1)).data.v === 99); await shut(i, p);
  });
  test('H01 khi lưu ở S06: bản mới về trong lúc đang nhấn nút thì không đè, hỏi lại theo bản mới', async () => {
    const [i, p, who] = await duo(), sets = (v) => UPPER[0].data.items.map((x, k) => (k ? x : { ...x, sets: v })); await p.tap('Tập'); await p.tap('Sửa Upper 1'); await p.page.getByLabel('Tên buổi').fill('Tên PC'); await i.put('plan', U1, ip({ items: sets(7) })); await i.sync(); await p.pull('plan', U1, (x) => x.items[0].sets === 7); await p.b('Lưu').click(); assert.match(await dlg(p), /thành 7 hiệp/); await p.page.waitForTimeout(700);
    const b = await p.b('Chỉ giữ bản máy tính').boundingBox(); await p.page.mouse.move(b.x + 20, b.y + b.height / 2); await p.page.mouse.down(); await i.edit('plan', U1, (x) => { x.items[0].sets = 2; }); await i.sync(); await p.pull('plan', U1, (x) => x.items[0].sets === 2); await p.page.mouse.up(); await p.see('Buổi này vừa thay đổi.'); assert.match(await dlg(p), /thành 2 hiệp/); assert.equal((await served(who)).data.items[0].sets, 2);
    await p.tap('Giữ cả hai thay đổi'); await p.wait(async () => (await served(who)).version === 4); const r = (await served(who)).data; assert.deepEqual([r.name, r.items[0].sets], ['Tên PC', 2]); await shut(i, p);
  });
  test('H01 sau khi nơi lưu dựng lại, không còn bản gốc chung: Giữ cả hai không làm mất bài nào của hai bên', async () => {
    const [i, p, who] = await duo(); await home(i); const extra = (id, ex) => ({ ...UPPER[0].data.items[9], id, ex }); i.net = false; await i.put('plan', U1, { ...UPPER[0].data, items: [...UPPER[0].data.items, extra('m1', 'ring-dips')] }); await p.put('plan', U1, { ...UPPER[0].data, by: 'máy tính', dev: 'pc', items: [...UPPER[0].data.items, extra('t1', 'ab-rollout')] }); await p.sync();
    await db.pool.query('update server_info set epoch = gen_random_uuid()'); i.net = true; await i.nudge(); const t = await dlg(i); assert.match(t, /thêm Lăn bụng với vòng/); assert.match(t, /thêm Nhúng vòng treo/); await i.tap('Giữ cả hai thay đổi'); await i.see('Đã lưu Upper 1.'); await sent(i);
    await p.sync(); await p.tap('Tập'); assert.match(await dlg(p), /thêm Nhúng vòng treo/); await p.tap('Giữ cả hai thay đổi'); await p.see('Đã lưu Upper 1.'); await both(p, i); for (const d of [i, p]) assert.equal((await exs(d)).length, 12); await shut(i, p);
  });
  test('S11-1, S11-3: chưa đăng nhập chỉ thấy S11 và không hỏi dữ liệu; đã đăng nhập thì hôm sau vào thẳng S01', async () => {
    const who = person(), d = await device(who, { opt: PHONE, signIn: false }), asked = []; d.ctx.on('request', (r) => { if (r.url().includes('/rest/')) asked.push(r.url()); });
    await d.page.reload(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); await d.page.waitForTimeout(800); assert.deepEqual(asked, []); for (const n of ['Tập', 'Thư viện', 'Lịch sử', 'Cài đặt']) assert.equal(await d.b(n).count(), 0);
    await d.login(who.email); await d.b('Cài đặt').waitFor(); await d.page.close(); const next = await d.ctx.newPage(); await next.clock.install({ time: Date.now() + 26 * 3600_000 }); await next.goto(url); await next.getByRole('heading', { name: 'Hôm nay tập gì?' }).waitFor(); await next.clock.runFor(3000); assert.equal(await next.getByRole('textbox', { name: 'Email' }).count(), 0); await shut(d);
  });
  test('S03-24: tắt mạng, tập hết 25 hiệp có 3D, có mạng lại: máy tính thấy đúng một buổi 25/25', async () => {
    const who = person(), i = await device(who, { opt: PHONE, full: true }), p = await device(who); for (const d of UPPER) await p.put(d.kind, d.id, d.data); await both(p, i); await home(i);
    await i.page.waitForFunction(() => navigator.serviceWorker.controller); await i.page.waitForFunction(() => /^Upper 1/m.test(document.body.innerText) && !document.body.innerText.includes('Chưa tải xong'), null, { timeout: 30_000 });
    i.net = false; await i.ctx.setOffline(true); await i.page.reload(); await begin(i); await i.tap('Danh sách'); await i.tap(/^Hít xà đeo tạ/); await i.page.waitForFunction(() => document.querySelector('.slot canvas') && !document.querySelector('.slot img'), null, { timeout: 20_000 });
    for (let n = 0; n < 25; n++) { const go = i.page.locator('.tap .go'); await i.page.waitForFunction(() => /^(Xong hiệp|Bắt đầu$|Sang )/.test(document.querySelector('.tap .go')?.innerText ?? '')); if (/^Sang/.test(await go.innerText())) await i.tap(/^Sang /); if (await go.innerText() === 'Bắt đầu') { await i.tap('Bắt đầu'); await i.page.waitForTimeout(6200); await i.tap('Dừng'); } else await i.tap(/^Xong hiệp/); if (n < 24) await i.tap(/^Không nghỉ/); } await i.tap('Kết thúc buổi'); await i.see('25/25 hiệp'); await i.tap('Xong'); await i.tap('Lịch sử'); await i.page.locator('.past').waitFor();
    i.net = true; await i.ctx.setOffline(false); await sent(i); await p.sync(); const all = (await p.rows()).filter((r) => r.kind === 'session'); assert.equal(all.length, 1); assert.equal(all[0].data.items.flatMap((x) => x.done).length, 25); await p.tap('Lịch sử'); assert.match(await p.page.locator('.past').innerText(), /25\/25/); await shut(i, p);
  });
  // ---------- S12: sao lưu, nạp lại, đăng xuất
  const OUT = 'Đăng xuất', SAVE = 'Tải bản sao lưu', box = (d) => d.page.getByRole('alertdialog'), pick = (d, name) => box(d).getByRole('button', { name, exact: true });
  const past = (n, name = 'Upper 1') => ({ v: 1, plan: U1, name, start: 1e12 + n, day: new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10), end: 1e12 + n + 6e5, fin: 1, items: [{ id: `s${n}-0`, n: 0, ex: 'pike', sec: 'A', sets: 1, orig: 1, lo: 1, hi: 10, kg: 0, band: 0, r1: 0, r2: 0, name: 'Chống đẩy chữ V ngược', calc: ['rep', false, 'không'], fin: 1, done: [{ id: `s${n}-0-0`, n: 0, r: 8, kg: 0, band: 0, at: 1e12 + n, ed: 1e12 + n, x: 0 }] }] });
  const download = async (d, where = d.page) => { const w = d.page.waitForEvent('download'); await where.getByRole('button', { name: SAVE, exact: true }).click(); const f = await w; assert.match(f.suggestedFilename(), /^tap-sao-luu-\d{4}-\d\d-\d\d\.json$/); return fs.readFileSync(await f.path(), 'utf8'); };
  const feed = async (d, text) => { await d.settings(); await d.page.getByLabel('Chọn bản sao lưu').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) }); };
  const sheet = (d) => d.page.getByRole('dialog', { name: 'Nạp bản sao lưu' }), load = async (d) => { await sheet(d).getByRole('button', { name: 'Nạp', exact: true }).click(); await d.see('Đã nạp bản sao lưu.'); };
  const leave = async (d) => { await d.b(OUT).click(); await pick(d, OUT).click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); };
  const enter = async (d, who) => { await d.login(who.email); await d.b('Cài đặt').waitFor(); await d.settings(); await d.idle(); };
  const solo = async () => { const who = person(), d = await device(who); return [d, who]; };
  const body = async (d) => (await d.rows()).map((r) => [r.kind, r.id, r.deleted, r.data]).sort((a, b) => (a[0] + a[1] < b[0] + b[1] ? -1 : 1));
  const offline = async (d, on) => { d.net = !on; await d.ctx.setOffline(on); };
  /** Đăng xuất thì trang tải lại. Ở đây không có bộ tải trước, nên cho tải trang, còn nơi lưu dữ liệu vẫn không gọi được. */
  const shell = (d) => d.ctx.setOffline(false);

  test('S12-3, S12-7: một buổi chờ gửi, mất mạng: chặn đăng xuất, tải bản sao lưu thì mở, ghi thêm buổi thì chặn lại', async () => {
    const [d] = await solo(); await offline(d, true); await d.put('session', 'a', past(1)); await d.b(OUT).click(); await d.see('Còn 1 buổi chưa gửi'); assert.equal(await pick(d, OUT).count(), 0);
    await pick(d, 'Gửi rồi đăng xuất').click(); await box(d).getByText('Không có mạng.').waitFor(); assert.equal(await pick(d, OUT).count(), 0); assert.equal((await d.rows()).length, 1);
    await download(d, box(d)); await box(d).getByText('1 mục chỉ còn trong bản sao lưu đã tải.').waitFor(); await pick(d, 'Ở lại').click();
    await d.put('session', 'b', past(2)); await d.b(OUT).click(); await d.see('Còn 1 buổi chưa gửi'); assert.equal(await pick(d, OUT).count(), 0); await download(d, box(d)); await shell(d); await pick(d, OUT).click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); assert.equal((await d.rows()).length, 0); await shut(d);
  });
  test('S12-3: có mạng thì Gửi rồi đăng xuất gửi trước, xong mới xóa máy', async () => {
    const [d, who] = await solo(); await d.put('session', 'a', past(1)); await d.b(OUT).click(); await pick(d, 'Gửi rồi đăng xuất').click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); assert.equal((await db.rows(who.id)).length, 1); await shut(d);
  });
  test('S12-4, S12-5: nạp vào tài khoản trống thì như cũ, nạp lần hai không thêm gì', async () => {
    const [d] = await solo(); for (const x of [...UPPER, ...OWN]) await d.put(x.kind, x.id, x.data); await d.put('session', 'a', past(1)); await d.put('plan', 'gone', UPPER[1].data, true); await d.sync(); const was = await body(d), file = await download(d);
    const [e, other] = await solo(); await feed(e, file); await sheet(e).getByText(`${was.length - 1} mục sẽ thêm.`).waitFor(); await load(e); assert.deepEqual(await body(e), was); await e.sync(); assert.equal((await db.rows(other.id)).length, was.length); await e.see('Đã đồng bộ lúc');
    await feed(e, file); await sheet(e).getByText('Mọi mục trong tệp đã có trên máy này.').waitFor(); assert.ok(await sheet(e).getByRole('button', { name: 'Nạp', exact: true }).isDisabled()); await sheet(e).getByRole('button', { name: 'Hủy' }).click(); assert.deepEqual(await body(e), was); await e.b('Lịch sử').click(); await e.page.locator('.past').first().waitFor(); assert.equal(await e.page.locator('.past').count(), 1); await shut(d, e);
  });
  test('S12-6: sửa plan và thêm ảnh khi mất mạng, sao lưu, đăng xuất, đăng nhập, nạp lấy bản trong tệp: plan đã sửa, ảnh nguyên', async () => {
    const [d, who] = await solo(); await d.put('plan', U1, UPPER[0].data); await d.sync(); await offline(d, true); await d.edit('plan', U1, (p) => { p.name = 'Đã sửa'; }); const bytes = [...Array(70_000).keys()].map((n) => n % 251);
    await d.put('exercise', 'mine', { v: 1, calc: ['rep', false, 'không'], f: { name: { v: 'Có ảnh', ed: 1 }, pics: { v: ['pic1', 'pic2'], ed: 1 } } }); await d.photo('pic1', bytes);
    await d.b(OUT).click(); const file = await download(d, box(d)); await shell(d); await pick(d, OUT).click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); await offline(d, false); await enter(d, who); assert.equal((await d.row('plan', U1)).data.name, 'Upper 1');
    await feed(d, file); await sheet(d).getByText('Thiếu 1 ảnh.').waitFor(); await sheet(d).getByText('1 mục khác với bản đang có.').waitFor(); await sheet(d).getByRole('button', { name: 'Lấy bản trong tệp' }).click(); await load(d); assert.equal((await d.row('plan', U1)).data.name, 'Đã sửa'); assert.deepEqual(await d.photo('pic1'), bytes);
    await d.wait(async () => (await db.rows(who.id)).find((r) => r.id === U1).data.name === 'Đã sửa'); await shut(d);
  });
  test('S12: đang tập dở thì nói rõ buổi đó không nằm trong tệp, và chưa cho đăng xuất', async () => {
    const [i, p] = await duo(); await home(i); await begin(i); await reps(i, 1); await i.back(); await i.settings(); await i.see('Buổi đang tập chưa nằm trong tệp này.'); assert.ok(!JSON.parse(await download(i)).local.some((x) => x.id === 'live')); await i.b(OUT).click(); await i.see('Kết thúc buổi đang tập trước khi đăng xuất.'); assert.deepEqual(await box(i).getByRole('button').allInnerTexts(), ['Ở lại']); await shut(i, p);
  });
  test('S12-3: chạm Ở lại trong lúc đang gửi thì không đăng xuất nữa, việc đang làm dở còn nguyên', async () => {
    const [d, who] = await solo(); await d.put('plan', U1, UPPER[0].data); const rpc = db.rpc; db.rpc = async (...a) => { await new Promise((ok) => setTimeout(ok, 500)); return rpc(...a); };
    try {
      await d.settings(); await d.b(OUT).click(); await pick(d, 'Gửi rồi đăng xuất').click(); await box(d).getByText('Đang gửi.').waitFor(); await pick(d, 'Ở lại').click(); await d.b('Thư viện').click(); await d.page.getByRole('button', { name: /Thêm bài/ }).first().click(); await d.page.getByLabel('Tên bài').fill('Đang gõ');
      for (let k = 0; k < 40 && await d.pending(); k++) await d.page.waitForTimeout(250); await d.page.waitForTimeout(2500); assert.equal(await d.page.getByLabel('Tên bài').inputValue(), 'Đang gõ'); assert.equal(await box(d).count(), 0); assert.equal((await d.rows()).length, 1);
    } finally { db.rpc = rpc; } await shut(d);
  });
  for (const healed of [false, true]) test(`Sao lưu: cửa sổ kia vừa lưu một thay đổi mà tệp không có thì chưa cho đăng xuất${healed ? ', kể cả khi phần chờ ghi xuống kho sau lúc tải' : ''}`, async () => {
    const [d, who] = await solo(); await d.put('settings', 'me', { v: 1, f: { kgs: { v: [3, 8], ed: 1 }, bands: { v: [10, 30], ed: 1 } } }); await d.sync(); await d.page.reload(); await d.settings(); const q = await d.ctx.newPage(); await q.goto(url); await q.getByRole('button', { name: 'Cài đặt', exact: true }).click(); await q.getByLabel('Mức mới, kg, dây đang có').waitFor(); await q.waitForTimeout(800); d.net = false; await d.ctx.setOffline(true);
    await d.page.evaluate(() => { const p = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (this.name === 'docs' && !window.healed) throw new DOMException('đầy', 'QuotaExceededError'); return p.call(this, v, k); }; });
    await d.page.getByLabel('Mức mới, kg, tạ đang có').fill('5'); await d.b('Thêm mức vào tạ đang có').click(); await d.see('5 kg, bỏ'); await q.getByLabel('Mức mới, kg, dây đang có').fill('20'); await q.getByRole('button', { name: 'Thêm mức vào dây đang có' }).click(); await q.getByText('20 kg, bỏ').waitFor(); await q.waitForTimeout(500); await q.close();
    assert.deepEqual(JSON.parse(await download(d)).docs.find((x) => x.kind === 'settings').data.f.bands.v, [10, 30]); if (healed) { await d.page.evaluate(() => { window.healed = true; document.dispatchEvent(new Event('visibilitychange')); }); await d.page.waitForTimeout(800); assert.deepEqual((await d.row('settings', 'me')).data.f.bands.v, [10, 20, 30]); }
    await d.b(OUT).click(); await box(d).waitFor(); assert.ok(!(await box(d).getByRole('button').allInnerTexts()).includes(OUT)); await shut(d);
  });
  test('Sao lưu: nháp hoặc câu hỏi thiếu ruột thì không nhận tệp, máy không đổi; câu hỏi của plan đã xóa không chặn đăng xuất', async () => {
    const [d, who] = await solo(); await d.put('plan', U1, UPPER[0].data); await d.sync(); const f = JSON.parse(await download(d)), p = UPPER[0].data;
    for (const x of [{ id: 'draft:' + U1, data: { v: 1 } }, { id: 'ask:z', data: { v: 1, plan: U1 } }, { id: 'ask:z', data: { v: 1, plan: U1, at: 1, base: p, mine: { ...p, items: [{}] } } }]) { await feed(d, JSON.stringify({ ...f, local: [x] })); await d.see('Tệp này không phải bản sao lưu của ứng dụng.'); assert.deepEqual(await d.locals(), []); }
    await feed(d, JSON.stringify({ ...f, local: [{ id: 'draft', data: { v: 1, id: 'moi', base: null, p: { ...p, name: '' } } }] })); await sheet(d).getByText('1 bản nháp').waitFor(); await sheet(d).getByRole('button', { name: 'Hủy', exact: true }).click();
    await d.put('plan', U1, p, true); await d.keep('ask:s1', { v: 1, plan: U1, at: 1, base: p, mine: p }); await d.page.reload(); await d.sync(); await d.b(OUT).click(); await pick(d, OUT).waitFor(); await shut(d);
  });
  test('Sao lưu: tạo tệp lâu quá nên bảng chia sẻ đòi chạm lại thì chưa tính là đã lưu, chạm lần nữa mới tính', async () => {
    const d = await device(person(), { opt: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } }); await d.settings(); await d.page.evaluate(() => { let n = 0; navigator.canShare = () => true; navigator.share = async () => { if (!n++) throw new DOMException('x', 'NotAllowedError'); }; });
    await d.b('Tải bản sao lưu').click(); await d.see('Tệp đã sẵn sàng. Chạm Tải bản sao lưu lần nữa để lưu.'); assert.equal(await d.meta('backup'), undefined); await d.b('Tải bản sao lưu').click(); await d.see('Đã tải bản sao lưu.'); assert.ok(await d.meta('backup')); await shut(d);
  });
  test('Sao lưu: trong hộp thoại đăng xuất cũng thấy câu đòi chạm lại; nháp quá dài thì không tạo tệp và vẫn chặn đăng xuất', async () => {
    const d = await device(person(), { opt: PHONE }); d.net = false; await d.put('session', 'a', past(1)); await d.settings(); await d.page.evaluate(() => { let n = 0; navigator.canShare = () => true; navigator.share = async () => { if (!n++) throw new DOMException('x', 'NotAllowedError'); }; });
    await d.b(OUT).click(); await pick(d, SAVE).click(); await box(d).getByText('Chạm Tải bản sao lưu lần nữa').waitFor(); assert.equal(await pick(d, OUT).count(), 0); await pick(d, SAVE).click(); await pick(d, OUT).waitFor(); await pick(d, 'Ở lại').click();
    const row = UPPER[0].data.items[0]; await d.keep('draft', { v: 1, id: 'dai', base: null, p: { ...UPPER[0].data, name: 'Nháp dài', items: Array.from({ length: 3000 }, (_, n) => ({ ...row, id: `r${n}` })) } });
    await d.b(OUT).click(); await pick(d, SAVE).click(); await box(d).getByText('Bản nháp “Nháp dài” quá dài').waitFor(); assert.equal(await pick(d, OUT).count(), 0); await shut(d);
  });
  test('S12-8: tệp hỏng, tệp từ bản mới hơn, tệp trái cách tính với thư viện: báo đúng câu, không đổi gì', async () => {
    const [d] = await solo(); await d.put('session', 'a', past(1)); await d.sync(); const file = JSON.parse(await download(d)), was = await body(d), bad = 'Tệp này không phải bản sao lưu của ứng dụng.'; const no = async (f, t) => { await feed(d, typeof f === 'string' ? f : JSON.stringify(f)); await d.see(t); assert.equal(await sheet(d).count(), 0); assert.deepEqual(await body(d), was); };
    await no('{hỏng', bad); await no({ ...file, v: 9 }, 'Bản sao lưu này tạo từ phiên bản mới hơn.'); await no({ ...file, docs: [{ ...file.docs[0], data: { ...file.docs[0].data, fin: 0 } }] }, bad);
    const odd = structuredClone(file.docs[0]); Object.assign(odd, { id: 'z' }); Object.assign(odd.data.items[0], { ex: 'lsit', calc: ['giây', false, 'không'] }); await no({ ...file, docs: [odd] }, bad); await shut(d);
  });
  test('S12-9: bản nháp và câu hỏi chặn đăng xuất, tải bản sao lưu thì mở, nạp lại có cả hai', async () => {
    const [d, who] = await solo(); await d.put('plan', U1, UPPER[0].data); await d.sync(); const a = { v: 1, id: 'new', p: { v: 1, name: 'Nháp', items: [] }, base: null }, q = { v: 1, plan: U1, at: 1, base: UPPER[0].data, mine: { ...UPPER[0].data, name: 'Upper 1' } }; await d.keep('draft', a); await d.keep('ask:s1', q);
    await d.b(OUT).click(); const t = (await box(d).innerText()).replace(/\s+/g, ' '); assert.match(t, /Còn 1 bản nháp chưa lưu/); assert.match(t, /Còn 1 thay đổi chưa trả lời/); assert.equal(await pick(d, OUT).count(), 0); assert.equal(await pick(d, 'Gửi rồi đăng xuất').count(), 0);
    const file = await download(d, box(d)); await pick(d, OUT).click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); await enter(d, who); assert.equal((await d.locals()).length, 0); await feed(d, file); await sheet(d).getByText('Thêm lại 1 bản nháp, 1 thay đổi chưa trả lời.').waitFor(); await load(d); assert.deepEqual((await d.locals()).map((x) => [x.id, x.data]).sort(), [['ask:s1', q], ['draft', a]]); await shut(d);
  });
  test('S12-11: phiên hết hạn, hai buổi chờ gửi: Đồng bộ và hộp thoại đăng xuất nêu Đăng nhập lại', async () => {
    const [d, who] = await solo(); await d.put('session', 'a', past(1)); await d.put('session', 'b', past(2)); db.stale.add(who.id); db.revoked.add(who.id); await d.page.reload(); await d.settings(); await d.see('Cần đăng nhập lại để đồng bộ, 2 mục chờ gửi'); assert.equal(await d.b('Gửi ngay').count(), 0); await d.b(OUT).click(); await d.see('Còn 2 buổi chưa gửi');
    assert.deepEqual(await box(d).getByRole('button').allInnerTexts(), ['Ở lại', 'Đăng nhập lại để gửi', SAVE]); db.stale.delete(who.id); db.revoked.delete(who.id); await pick(d, 'Đăng nhập lại để gửi').click(); await d.page.getByRole('textbox', { name: 'Email' }).waitFor(); assert.equal(await d.pending(), 2); await shut(d);
  });
  test('Sao lưu: nơi lưu trống thì máy này giữ bản cuối cùng, nên chặn đăng xuất dù không còn gì chờ gửi', async () => {
    const [d, who] = await solo(); await d.put('plan', U1, UPPER[0].data); await d.sync(); await db.pool.query('update docs set owner = gen_random_uuid() where owner = $1', [who.id]); await d.b('Gửi ngay').click(); await d.b('Gửi lại tất cả').waitFor(); await d.b(OUT).click(); await d.see('Còn 1 mục chưa gửi'); assert.equal(await pick(d, OUT).count(), 0); await pick(d, 'Ở lại').click();
    await d.b('Gửi lại tất cả').click(); await d.see('Đã đồng bộ lúc'); await leave(d); await shut(d);
  });
  test('Sao lưu: dữ liệu trên máy đổi sau lúc xem trước thì không ghi gì, hiện lại bản mới', async () => {
    const [d] = await solo(); await d.put('plan', U1, UPPER[0].data); await d.sync(); const file = await download(d); await d.edit('plan', U1, (p) => { p.name = 'Sửa 1'; }); await d.sync(); await feed(d, file); await sheet(d).getByRole('button', { name: 'Lấy bản trong tệp' }).click(); await d.edit('plan', U1, (p) => { p.name = 'Sửa 2'; });
    await sheet(d).getByRole('button', { name: 'Nạp', exact: true }).click(); await sheet(d).getByText('Dữ liệu trên máy vừa thay đổi.').waitFor(); assert.equal((await d.row('plan', U1)).data.name, 'Sửa 2'); await sheet(d).getByRole('button', { name: 'Lấy bản trong tệp' }).click(); await load(d); assert.equal((await d.row('plan', U1)).data.name, 'Upper 1'); await shut(d);
  });
  test('Sao lưu: lấy bản trong tệp của một buổi thì thắng ở cả hai máy, hiệp thừa không quay lại', async () => {
    const [i, p] = await duo([]); await p.put('session', 'a', past(1)); await both(p, i); const file = await download(p); await p.edit('session', 'a', (s) => { s.items[0].done[0] = { ...s.items[0].done[0], r: 3, ed: Date.now() }; }); await both(p, i); await feed(p, file); await sheet(p).getByRole('button', { name: 'Lấy bản trong tệp' }).click(); await load(p); await both(p, i); for (const d of [i, p]) assert.equal((await d.row('session', 'a')).data.items[0].done[0].r, 8); await shut(i, p);
  });
  // ---------- ảnh của bài tự thêm
  const PIC = [...Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')];
  const own = (pics, name = 'Bài có ảnh') => ({ v: 1, calc: ['rep', false, 'không'], f: { name: { v: name, ed: 1 }, pics: { v: pics, ed: 1 } } }), withOwn = () => ({ ...structuredClone(UPPER[0].data), items: [{ ...UPPER[0].data.items[0], id: 'own-1', ex: 'mine' }] }), LATE = 'Chưa tải xong để tập khi mất mạng';
  const stored = async (who) => (await db.pool.query(`select name from storage.objects where name like $1 order by name`, [`${who.id}/%`])).rows.map((r) => r.name.split('/')[1]);
  test('Ảnh, S01-6: gửi trước bài dẫn tới nó; máy kia chưa có ảnh thì buổi ghi chưa tải xong, tải được thì dòng đó mất và ảnh hiện', async () => {
    const who = person(), p = await device(who), i = await device(who, { opt: PHONE, full: true }); await i.page.waitForFunction(() => navigator.serviceWorker.controller); await p.photo('a1', PIC); await p.put('exercise', 'mine', own(['a1'])); await p.put('plan', U1, withOwn());
    db.calls.length = 0; await p.sync(); const order = db.calls.filter((c) => c === 'photo' || c === 'push_doc'); assert.equal(order[0], 'photo'); assert.deepEqual(await stored(who), ['a1']); db.calls.length = 0; await p.sync(); assert.ok(!db.calls.includes('photo')); // không gửi lại
    db.photosDown = true; try { await i.sync(); await i.back(); await i.see('Upper 1'); await i.page.waitForFunction((t) => document.body.innerText.includes(t), LATE); i.net = false; await i.ctx.setOffline(true); await i.page.reload(); await i.see(LATE); await i.b('Cài đặt').click(); await i.see('Còn Upper 1.'); await i.b('Tải ngay').waitFor(); await i.back(); await i.see(LATE); } finally { db.photosDown = false; }
    await i.ctx.setOffline(false); i.net = true; await i.nudge(); await i.page.waitForFunction((t) => !document.body.innerText.includes(t), LATE, { timeout: 30_000 }); await i.page.locator('.plan img.th').waitFor(); assert.deepEqual(await i.photo('a1'), PIC); await shut(p, i);
  });
  test('Ảnh: mất trả lời lúc gửi thì lần sau vẫn xong; ảnh đã gửi không chặn đăng xuất, ảnh chưa gửi thì chặn', async () => {
    const [d, who] = await solo(); await d.photo('b1', PIC); await d.put('exercise', 'mine', own(['b1'])); db.dropPhoto = 1; await d.b('Gửi ngay').click(); await d.wait(async () => !db.dropPhoto); assert.equal((await db.rows(who.id)).length, 0); await d.sync(); await d.wait(async () => (await db.rows(who.id)).length === 1); await d.see('Đã đồng bộ lúc'); assert.deepEqual(await stored(who), ['b1']);
    await offline(d, true); await d.photo('b2', PIC); await d.put('exercise', 'mine', own(['b1', 'b2'])); await d.b(OUT).click(); await d.see('Còn 1 mục chưa gửi'); await d.see('Còn 1 ảnh chưa gửi.'); await pick(d, 'Ở lại').click(); await offline(d, false); await d.sync(); await leave(d); await enter(d, who); await d.wait(async () => (await d.rows()).length === 1); assert.deepEqual([await d.photo('b1'), await d.photo('b2')], [PIC, PIC]); await shut(d);
  });
  test('Ảnh: nơi lưu không nhận ảnh thì bài chưa gửi và S12 nói rõ, mục khác vẫn gửi', async () => {
    const [d, who] = await solo(); await d.photo('big', Array(5_300_000).fill(7)); await d.put('exercise', 'mine', own(['big'], 'Bài ảnh to')); await d.put('session', 'a', past(1)); await d.sync(); await d.see('Bài ảnh to chưa gửi được: nơi lưu không nhận một ảnh của bài.'); assert.deepEqual((await db.rows(who.id)).map((r) => r.id), ['a']); await shut(d);
  });
  test('Ảnh: nơi lưu dựng lại và mất ảnh thì máy còn ảnh gửi lại', async () => {
    const [d, who] = await solo(); await d.photo('c1', PIC); await d.put('exercise', 'mine', own(['c1'])); await d.sync(); await db.pool.query('delete from storage.objects where name like $1', [`${who.id}/%`]); await db.pool.query('update server_info set epoch = gen_random_uuid()'); await d.sync(); assert.deepEqual(await stored(who), ['c1']); await shut(d);
  });
  test('Ảnh: nơi lưu mất cả dòng lẫn ảnh mà chưa đổi đợt, Gửi lại tất cả thì gửi lại cả ảnh', async () => {
    const [d, who] = await solo(); await d.photo('c1', PIC); await d.put('exercise', 'mine', own(['c1'])); await d.sync(); assert.equal((await stored(who)).length, 1);
    await db.pool.query('delete from storage.objects where name like $1', [`${who.id}/%`]); await db.pool.query('update docs set owner = gen_random_uuid() where owner = $1', [who.id]); await d.settings(); await d.b('Gửi ngay').click(); await d.b('Gửi lại tất cả').waitFor();
    // Chưa đánh dấu được mục nào chờ gửi thì dấu nơi lưu trống phải còn.
    await d.page.evaluate(() => { const p = window.realPut = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (k === 'epoch') throw new DOMException('đầy', 'QuotaExceededError'); return p.call(this, v, k); }; }); await d.b('Gửi lại tất cả').click(); await d.page.waitForTimeout(600); assert.equal(await d.meta('empty'), true);
    await d.page.evaluate(() => { IDBObjectStore.prototype.put = window.realPut; }); await d.sync(); await d.b('Gửi lại tất cả').click(); await d.see('Đã đồng bộ lúc'); assert.equal((await db.rows(who.id)).length, 1); assert.equal((await stored(who)).length, 1); await shut(d);
  });
  test('Ảnh: kho ảnh chưa dựng thì chỉ bài có ảnh nằm lại, buổi và plan vẫn gửi', async () => {
    const [d, who] = await solo(); await db.pool.query('alter table storage.buckets rename to b2; create table storage.buckets (like storage.b2 including all)');
    try { await d.photo('c1', PIC); await d.put('exercise', 'mine', own(['c1'])); await d.put('plan', U1, UPPER[0].data); await d.sync(); await d.see('kho ảnh chưa nhận ảnh của bài này'); assert.deepEqual((await db.rows(who.id)).map((r) => r.id), [U1]); } finally { await db.pool.query('drop table storage.buckets; alter table storage.b2 rename to buckets'); }
    await d.sync(); await d.see('Đã đồng bộ lúc'); assert.equal((await db.rows(who.id)).length, 2); await shut(d);
  });
  test('Ảnh: tài khoản khác và người chưa đăng nhập không đọc, không ghi, không sửa, không xóa được', async () => {
    const a = person(), b = person(), name = `${a.id}/x`, add = (c) => c.query(`insert into storage.objects (bucket_id, name) values ('photos', $1)`, [name]); await assert.rejects(db.as(b.id, add)); await assert.rejects(db.as(null, add)); await db.as(a.id, add); const n = (uid, q) => db.as(uid, async (c) => (await c.query(q, [name])).rowCount);
    assert.equal(await n(a.id, 'select 1 from storage.objects where name = $1'), 1); for (const uid of [b.id, null]) assert.equal(await n(uid, 'select 1 from storage.objects where name = $1'), 0); for (const uid of [a.id, b.id, null]) { assert.equal(await n(uid, 'delete from storage.objects where name = $1'), 0); assert.equal(await n(uid, `update storage.objects set name = name || '2' where name = $1`), 0); } assert.equal((await db.pool.query(`select public from storage.buckets where id = 'photos'`)).rows[0].public, false);
  });
  test('S07-7: sửa lưu ý Pike trên máy tính, vào tập trên iPhone thấy câu mới', async () => {
    const [i, p] = await duo(); await p.tap('Thư viện'); await p.tap(/^Chống đẩy chữ V ngược/); await p.tap('Sửa'); await p.page.getByLabel('Lưu ý khi tập, dòng 1').fill('Câu từ máy tính'); await p.tap('Lưu'); await p.see('Đã lưu hướng dẫn.'); await sent(p); await i.sync(); await home(i); await begin(i); await i.tap('Danh sách'); await i.tap(/^Chống đẩy chữ V ngược/); await i.see('Câu từ máy tính'); await shut(i, p);
  });
  test('S07-11: sửa bài tự thêm trên máy tính khi iPhone mất mạng đang tập dở: số đã ghi và dây giữ nguyên, lưu ý mới có', async () => {
    const ex = { v: 1, calc: ['rep', true, 'dây'], f: { name: { v: 'Kéo dây', ed: 1 }, cue1: { v: 'Cũ', ed: 1 } } }, pl = { kind: 'plan', id: 'pb', data: { v: 1, name: 'Buổi dây', by: 'thử', made: 9, items: [{ id: 'pb0', ex: 'kd', sec: 'A', sets: 2, lo: 3, hi: 8, kg: 0, band: 10, r1: 0, r2: 0 }] } };
    const [i, p] = await duo([pl, { kind: 'exercise', id: 'kd', data: ex }]); await home(i); await begin(i, 'Buổi dây'); i.net = false; await i.tap(/Mục tiêu/); const s = i.page.locator('.sheet'); await s.waitFor(); const box = s.locator('input'); await box.nth(0).fill('5'); await box.nth(1).fill('4'); await i.tap('Xong'); await i.tap(/^Xong hiệp/);
    await p.tap('Thư viện'); await p.tap(/^Kéo dây/); await p.tap('Sửa'); await p.page.getByLabel('Lưu ý khi tập, dòng 1').fill('Mới'); await p.tap('Lưu'); await p.see('Đã lưu hướng dẫn.'); await sent(p); await stop(i); await i.tap('Xong'); i.net = true; await sent(i); await p.nudge(); await p.wait(async () => (await p.rows()).some((x) => x.kind === 'session')); await p.back(); await p.back();
    for (const d of [i, p]) { const r = (await d.rows()).find((x) => x.kind === 'session').data.items[0].done[0]; assert.deepEqual([r.l, r.r, r.band], [5, 4, 10]); assert.equal((await d.row('exercise', 'kd')).data.f.cue1.v, 'Mới'); } await p.tap('Lịch sử'); await p.page.locator('.past').first().click(); await p.see('5/4'); await shut(i, p);
  });
  test('S09-2: tập xong khi mất mạng: iPhone thấy ngay, máy tính thấy sau khi gửi', async () => {
    const [i, p] = await duo(); await home(i); i.net = false; await begin(i); await reps(i, 2); await stop(i); await i.tap('Xong'); await i.tap('Lịch sử'); await i.page.locator('.past').waitFor(); await p.tap('Lịch sử'); await p.see('Chưa có buổi tập nào.'); i.net = true; await i.nudge(); await i.wait(async () => await i.pending() === 0); await p.nudge(); await p.page.locator('.past').waitFor(); assert.match(await p.page.locator('.past').innerText(), /Upper 1/); await shut(i, p);
  });

  // Không phải ca thử: ANH=<thư mục> node test/sync.mjs "Chụp" để lấy ảnh so với mockup.
  if (process.env.ANH) test('Chụp S11, S12, H01 ở điện thoại và máy tính', async () => {
    fs.mkdirSync(process.env.ANH, { recursive: true }); const shot = async (d, n) => { await d.page.waitForTimeout(500); await d.page.evaluate(() => document.fonts.ready); await d.page.screenshot({ animations: 'disabled', path: `${process.env.ANH}/${n}.png` }); };
    for (const [w, opt] of [[390, { ...PHONE, deviceScaleFactor: 2 }], [1440, { viewport: { width: 1440, height: 900 } }]]) {
      const who = person(), out = await device(who, { opt, signIn: false }); await out.page.getByRole('textbox', { name: 'Email' }).waitFor(); await shot(out, `S11-${w}`); await out.ctx.close();
      const d = await device(who, { opt }), p = await device(who); for (const x of [...UPPER, ...OWN]) await p.put(x.kind, x.id, x.data); await both(p, d); await d.settings(); await d.page.evaluate(() => scrollTo(0, 0)); await shot(d, `S12-${w}`); await d.page.evaluate(() => scrollTo(0, 9e3)); await shot(d, `S12-cuoi-${w}`);
      const f = JSON.parse(await download(d)); f.docs.find((x) => x.id === U1).data.name = 'Upper 1 cũ'; f.docs.push({ kind: 'session', id: 'x', data: past(3), deleted: false }); await feed(d, JSON.stringify(f)); await sheet(d).waitFor(); await shot(d, `S12-nap-${w}`); await sheet(d).getByRole('button', { name: 'Hủy', exact: true }).click();
      d.net = false; await d.put('session', 'a', past(1)); await d.page.reload(); await d.page.waitForTimeout(1500); await d.settings(); await shot(d, `S12-cho-${w}`); await d.b(OUT).click(); await box(d).waitFor(); await shot(d, `S12-dang-xuat-${w}`); await pick(d, 'Ở lại').click();
      await d.edit('plan', U1, (x) => { x.items[0].sets = 2; x.by = 'iPhone'; x.dev = 'ip'; }); await p.edit('plan', U1, (x) => { x.items[1].sets = 5; x.by = 'máy tính'; x.dev = 'pc'; }); await p.sync(); d.net = true; await d.sync(); await d.back(); await box(d).waitFor(); await shot(d, `H01-${w}`); await d.ctx.close(); await p.ctx.close();
    }
  });
}
