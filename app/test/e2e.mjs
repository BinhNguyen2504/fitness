// Ca nghiệm thu của phần 1 (D06B mục 3) và ca bổ sung. Ca của phần 2, phần 3 ở phan-2.mjs, phan-3.mjs. Bấm trên bản dựng thật trong trình duyệt.
// node test/e2e.mjs [chuỗi lọc tên ca]. Đặt JOBS=4 thì dựng một lần rồi chia ca cho 4 tiến trình, đủ mọi ca như khi chạy một tiến trình. Đọc kho trên máy trực tiếp để đối chiếu, không chỉ nhìn màn hình.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { GL, HISTORY, OWN, PHONE, UPPER, chromium, day, device, plan, serve, session, upper } from './lib.mjs';
import phan2 from './phan-2.mjs';
import phan3 from './phan-3.mjs';
import phan4 from './phan-4.mjs';
import phan8 from './phan-8.mjs';
import phan9 from './phan-9.mjs';

const root = new URL('..', import.meta.url).pathname, only = process.argv[2] ?? '', cases = [], jobs = Number(process.env.JOBS ?? 1), [part, parts] = (process.env.PART ?? '1/1').split('/').map(Number);
const build = (out, env = {}, mode = 'production') => execFileSync('npx', ['vite', 'build', '--mode', mode, '--outDir', out, '--logLevel', 'error', '--emptyOutDir'], { cwd: root, env: { ...process.env, ...env }, stdio: 'inherit' });
const t = (name, f) => cases.push([name, f]), wanted = (n) => only.split('|').some((x) => n.includes(x)); // “A|B” chạy các ca có A hoặc B
const ALL = [...UPPER, ...HISTORY, ...OWN], first = (d) => d.data.items[0].id;
const s = await serve(`${root}dist-test`), b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
const b3 = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required', ...GL] });
/** gl3d: vẽ 3D thật bằng phần mềm. Không đặt thì máy như không có WebGL, ứng dụng dùng ảnh. */
const on = (o) => device(o?.gl3d ? b3 : b, s.url, o);
/** Bắt đầu một buổi từ S01. */
const begin = async (d, name) => { await d.tap(new RegExp(`^${name}`)); await d.tap('Bắt đầu tập'); await d.page.waitForSelector('.tap'); };
/** Ghi n hiệp rep liền nhau, đứng lại ngay sau hiệp cuối. */
const reps = async (d, n) => { for (let k = 0; k < n; k++) { await d.tap(/^Xong hiệp/); if (k < n - 1) await d.tap(/^Không nghỉ/); } };
const go = async (d, name) => { await d.tap('Danh sách'); await d.tap(new RegExp(`^${name}`)); };
/** Đợi nút chính là việc kế rồi mới xét bài tính rep hay giây. Máy chậm mà xét ngay thì còn thấy màn hình trước. */
const ready = (d) => d.page.waitForFunction(() => /^(Xong hiệp|Bắt đầu$)/.test(document.querySelector('.tap .go')?.innerText ?? ''));
/** Ghi mặc định cho tới khi buổi có n hiệp. */
const until = async (d, n) => { for (;;) { const c = +/(\d+)\/\d+ hiệp/.exec(await d.text('.prog'))[1]; if (c >= n) return; await ready(d); if (await d.b('Bắt đầu').count()) { await d.tap('Bắt đầu'); await d.pass(7000); await d.tap('Dừng'); } else await d.tap(/^Xong hiệp/); if (c + 1 < n) await d.tap(/^Không nghỉ/); } };
const doneOf = (x, ex) => x.items.filter((i) => i.ex === ex).flatMap((i) => i.done.filter((k) => k.x % 2 === 0));
const total = (x) => x.items.reduce((n, i) => n + i.done.filter((k) => k.x % 2 === 0).length, 0);
/** Làm hỏng mọi lệnh ghi xuống kho, như khi máy hết chỗ. */
const fill = (d, full) => d.page.evaluate((f) => { const P = IDBObjectStore.prototype; P.realPut ??= P.put; P.put = f ? function (...a) { const r = P.realPut.apply(this, a); this.transaction.abort(); return r; } : P.realPut; }, full);
const one = (ex, sets, o = {}) => plan('p', 'Buổi thử', [{ ex, sets, lo: 6, hi: 8, ...o }]);

// Đối chiếu cả hai màn hình lịch sử (D06B mục 3).
const latest = async (d, n, text) => {
  await d.tap('Lịch sử');
  if (!n) return d.has('main', 'Chưa có buổi tập nào.');
  await d.page.waitForSelector('.past');
  assert.equal(await d.page.locator('.past').count(), n);
  await d.tap(d.page.locator('.past').first()); await d.has('.record', text);
};
// ---------- S01
t('S01-1 Ba buổi, số bài, số hiệp, lần gần nhất', async () => {
  const d = await on({ docs: ALL }); const l = await d.page.locator('.plan').allInnerTexts();
  assert.deepEqual(l.map((x) => x.split('\n').filter(Boolean)), [['Upper 1', '10 bài, 25 hiệp', 'Lần gần nhất 23/12'], ['Upper 2', '9 bài, 25 hiệp', 'Lần gần nhất 25/12'], ['Upper 3', '9 bài, 26 hiệp', 'Lần gần nhất 27/12']]); return d;
});
t('S01-2 Ra ngoài ở 15/25 rồi Tập tiếp: đúng bài, hiệp, đồng hồ', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await until(d, 15); await d.tap('Bắt đầu nghỉ'); await d.pass(20_000);
  await d.tap('Ra ngoài'); await d.has('main', 'Đang tập dở Upper 1 15/25 hiệp, 60%'); await d.pass(10_000); await d.tap('Tập tiếp');
  await d.has('.pan', 'Hít xà đeo tạ'); await d.has('.big', 'Hiệp 3/4'); assert.match(await d.text('.rest'), /Nghỉ 0:3[1-4]/); return d;
});
t('S01-3 Buổi dở 13 giờ trước, hiệp cuối ở phút 40: lịch sử ghi 40 phút', async () => {
  let d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.pass(40 * 60_000 - 2000); await d.tap(/^Xong hiệp/); d = await d.reopen(12.4 * 3600_000);
  await d.has('.dlg', 'Buổi này bắt đầu đã lâu Upper 1 đã xong 1/25 hiệp.'); await d.tap('Kết thúc, lưu ở 4%'); await d.has('main', '40 phút');
  const x = (await d.sessions()).find((k) => k.data.day === day(28)).data; assert.equal(Math.round((x.end - x.start) / 6e4), 40); await d.tap('Xong'); await latest(d, 13, '4% 1/25 hiệp 40 phút'); return d;
});
t('S01-5 Mở khi có mạng, tắt mạng, mở lại: danh sách như cũ, không lỗi', async () => {
  const d = await on({ docs: ALL }); await d.page.evaluate(() => navigator.serviceWorker.ready); await d.page.waitForFunction(() => navigator.serviceWorker.controller); await d.page.waitForFunction(() => !document.body.innerText.includes('Chưa tải xong'));
  s.down = true; try { await d.reopen(); await d.has('main', 'Upper 3 9 bài, 26 hiệp'); assert.ok(!(await d.text()).includes('Chưa tải xong')); await d.tap(/^Upper 1/); await d.tap('Bắt đầu tập');
    for (const n of ['Hít xà đeo tạ', 'Treo xà thả lỏng']) { await go(d, n); await d.page.waitForFunction(() => { const i = document.querySelector('.slot img'); return i?.complete && i.naturalWidth > 0; }); } } finally { s.down = false; } return d;
});
// ---------- S02
t('S02-1 Upper 1: 10 bài, 4 nhóm, đúng thứ tự, Lộn vai trên xà đầu tiên', async () => {
  const d = await on({ docs: ALL }); await d.tap(/^Upper 1/); assert.deepEqual(await d.page.locator('.grp').allInnerTexts(), ['Khởi động', 'Đẩy', 'Kéo', 'Bụng']);
  assert.deepEqual(await d.page.locator('.exr b').allInnerTexts(), ['Lộn vai trên xà', 'Xoay ngoài khớp vai', 'Dang tay ngang vai', 'Đẩy tạ qua đầu', 'Chống đẩy chữ V ngược', 'Duỗi tay sau với vòng', 'Hít xà đeo tạ', 'Hít xà cung thủ', 'Nhúng xà kép chữ L', 'Treo xà thả lỏng']);
  await d.has('main', '4 hiệp, 6–8 rep, 8 kg'); await d.has('main', '3 hiệp, 3–5 rep mỗi bên'); await d.has('main', '1 hiệp, 12–15 rep, 3 kg mỗi tay'); await d.has('main', '2 hiệp, 30 giây'); return d;
});
t('S02-3 Dở Upper 1, bắt đầu Upper 2 và lưu Upper 1', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await until(d, 3); const id = (await d.db()).live.id; await d.tap('Ra ngoài'); await d.tap(/^Upper 2/); await d.tap('Bắt đầu tập');
  await d.has('.dlg', 'Bạn đang tập dở Upper 1 Đã xong 3/25 hiệp.'); await d.tap('Hủy'); await d.tap('Bắt đầu tập'); await d.pass(600_000); await d.tap('Lưu Upper 1 ở 12%, bắt đầu Upper 2');
  await d.has('.pan', 'Treo ngang ngửa, co gối'); const z = await d.db(), x = z.docs.find((k) => k.id === id).data; assert.equal(total(x), 3); assert.equal(z.live.s.name, 'Upper 2');
  assert.equal(x.end, Math.max(...x.items.flatMap((i) => i.done.map((k) => k.at)))); assert.equal((await d.sessions()).length, 13);
  await d.page.goBack(); await d.has('main', 'Hôm nay tập gì?'); await d.has('main', 'Upper 1 10 bài, 25 hiệp Lần gần nhất hôm nay'); await latest(d, 13, '12% 3/25 hiệp 1 phút'); return d;
});
t('S02-4 Cửa sổ 1440 px: không có Bắt đầu tập', async () => {
  const d = await on({ docs: ALL, opt: { viewport: { width: 1440, height: 900 } } }); await d.tap(/^Upper 1/); await d.has('main', 'Mở ứng dụng trên iPhone để tập buổi này.'); assert.equal(await d.b('Bắt đầu tập').count(), 0); return d;
});
t('S02-5 Dở chính Upper 1 ở 15/25: lưu và bắt đầu buổi riêng', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await until(d, 15); const id = (await d.db()).live.id; await d.tap('Ra ngoài'); await d.tap(/^Upper 1/); await d.tap('Bắt đầu tập'); await d.tap('Lưu Upper 1 ở 60%, bắt đầu Upper 1');
  await d.has('.prog', '0% 0/25 hiệp'); await d.has('.pan', 'Lộn vai trên xà'); const z = await d.db(); assert.notEqual(z.live.id, id); const l = (await d.sessions()).filter((x) => x.data.day === day(28)); assert.equal(l.length, 1); assert.equal(total(l[0].data), 15); await d.tap('Ra ngoài'); await latest(d, 13, '60% 15/25 hiệp'); return d;
});
// ---------- S03
t('S03-1 Upper 1 từ S01 tới khi đóng S08: đúng 55 chạm, 100%', async () => {
  const d = await on({ docs: ALL }); d.taps = 0; await begin(d, 'Upper 1');
  for (let k = 0; k < 25; k++) { await ready(d); if (await d.b('Bắt đầu').count()) { await d.tap('Bắt đầu'); await d.pass(36_000); await d.tap('Dừng'); } else await d.tap(/^Xong hiệp/); if (k < 24) { await d.tap('Bắt đầu nghỉ'); await d.pass(3000); } }
  await d.has('main', 'Đã xong tất cả các hiệp của hôm nay.'); await d.tap('Kết thúc buổi'); await d.has('main', '100% 25/25 hiệp'); await d.has('main', 'Đã lưu vào lịch sử.'); await d.tap('Xong'); await d.has('main', 'Hôm nay tập gì?'); assert.equal(d.taps, 55);
  const x = (await d.sessions()).find((k) => k.data.day === day(28)).data; assert.equal(total(x), 25); assert.deepEqual(doneOf(x, 'pike').map((k) => k.r), [9, 9, 9, 8]); assert.deepEqual(doneOf(x, 'apu').map((k) => [k.l, k.r]), [[4, 4], [4, 4], [4, 4]]); return d;
});
t('S03-2 WPU hiệp 2 điền sẵn 7 rep, 8 kg, ghi đúng, đồng hồ không tự chạy', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Hít xà đeo tạ'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.has('.ln', '7 rep, 8 kg Mục tiêu 6–8 Lần trước 7 Sửa'); await d.tap('Xong hiệp 2');
  await d.has('.pan', 'Đã ghi 7 rep, 8 kg'); await d.pass(5000); assert.equal(await d.page.locator('.rest').count(), 0); const k = doneOf((await d.db()).live.s, 'wpu')[1]; assert.deepEqual([k.r, k.kg], [7, 8]); return d;
});
t('S03-3 WPU 2/4, sang Nhúng xà kép chữ L rồi quay lại: Hiệp 3/4', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Hít xà đeo tạ'); await reps(d, 2); await go(d, 'Nhúng xà kép chữ L'); await d.has('.big', 'Hiệp 1/3'); await go(d, 'Hít xà đeo tạ'); await d.has('.big', 'Hiệp 3/4'); assert.deepEqual(await d.page.locator('button.tile').allInnerTexts(), ['7', '7']); return d;
});
t('S03-4 Chạm Xong hiệp hai lần trong 1 giây: chỉ một hiệp, không sang nghỉ', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.tap(/^Xong hiệp/); await d.tap('Bắt đầu nghỉ', 0); await d.pass(700); await d.tap('Bắt đầu nghỉ', 0); await d.has('.big', 'Xong hiệp 1/3'); assert.equal(total((await d.db()).live.s), 1); await d.tap('Bắt đầu nghỉ'); await d.has('.big', 'Hiệp 2/3');
  // chạm đúp thật vào cùng một điểm, không chờ ứng dụng ghi xong
  await d.pass(1100); await d.page.locator('.go').dblclick(); await d.has('.big', 'Xong hiệp 2/3'); assert.equal(total((await d.db()).live.s), 2); return d;
});
t('S03-5 Nghỉ 1:10, Xong hiệp, Hoàn tác: số và đồng hồ như trước', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.pass(69_000); await d.has('.rest', '1:0'); await d.tap(/^Xong hiệp/); await d.has('.prog', '8% 2/25'); await d.pass(5000); await d.tap('Hoàn tác');
  await d.has('.prog', '4% 1/25'); await d.has('.big', 'Hiệp 2/3'); assert.match(await d.text('.rest'), /Nghỉ 1:1[5-9]/); return d;
});
t('S03-6 Nghỉ 90–120: đổi màu, nhãn và âm ở cả hai mốc, không tự chuyển việc', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.page.evaluate(() => { window.heard.length = 0; }); await d.pass(89_000); assert.ok(!(await d.page.locator('.rest').getAttribute('class')).includes('due'));
  await d.pass(1500); await d.has('.rest', 'Đủ 1:30'); assert.ok((await d.page.locator('.rest').getAttribute('class')).includes('due')); await d.pass(30_000); await d.has('.rest', 'Đủ 2:00'); await d.pass(60_000); await d.has('.rest', 'Đủ 2:00 3:0');
  const h = await d.page.evaluate(() => window.heard); assert.equal(h.length, 2); assert.ok(Math.abs(h[1][1] - h[0][1] - 30_000) < 500); await d.has('.big', 'Hiệp 2/3'); return d;
});
t('S03-7 Nghỉ 0:30, khóa máy 60 giây: khoảng 1:30, đổi màu, không phát bù âm', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.pass(30_000); await d.page.evaluate(() => { window.heard.length = 0; }); await d.sleep(61_000); await d.pass(400);
  assert.match(await d.text('.rest'), /Đủ 1:30 1:3[0-3]/); assert.equal(await d.page.evaluate(() => window.heard.length), 0); await d.pass(30_000); assert.equal(await d.page.evaluate(() => window.heard.length), 1);
  await d.reopen(60_000); assert.match(await d.text('.rest'), /Đủ 2:00 3:0/); return d;
});
t('S03-8 Treo xà thả lỏng: đếm ngược 5, giữ 33, đảo màu ở giây 30, ghi 33', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Treo xà thả lỏng'); await d.has('.ln', 'Giữ 30 giây Lần trước 32'); await d.page.evaluate(() => { window.heard.length = 0; }); await d.tap('Bắt đầu'); await d.has('.giant', '5'); await d.pass(5200); await d.has('.giant', '0');
  await d.pass(29_000); assert.equal(await d.page.locator('.hit').count(), 0); await d.pass(1000); await d.has('.hit', 'Đã đủ mục tiêu 30 giây'); assert.equal(await d.page.evaluate(() => window.heard.filter((x) => x[0] === 880).length), 1); await d.pass(2100); await d.tap('Dừng');
  await d.has('.pan', 'Đã ghi 33 giây Sửa Hoàn tác'); assert.equal(doneOf((await d.db()).live.s, 'hang')[0].r, 33); assert.equal(await d.page.evaluate(() => window.heard.filter((x) => x[0] === 880).length), 1);
  await d.tap('Sửa'); await d.tap('Giảm giây', 0); await d.tap('Giảm giây', 0); await d.tap('Xong'); await d.has('.pan', 'Đã ghi 31 giây'); return d;
});
t('S03-9 Đang giữ thì đóng ứng dụng: hiệp chưa ghi, về trước khi giữ', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Treo xà thả lỏng'); await d.tap('Bắt đầu'); await d.pass(15_000); await d.has('.mid', 'Dừng'); await d.reopen(5000); await d.has('.big', 'Hiệp 1/2'); await d.b('Bắt đầu').waitFor(); assert.equal(total((await d.db()).live.s), 0); return d;
});
t('S03-11 Archer, lần trước trái 5 phải 4: ghi 5/4, một hiệp', async () => {
  const d = await on({ docs: [upper(1), session('h', 'u1', 'Upper 1', day(23), 50, [['apu', [{ r: 4, l: 5 }]]])] }); await begin(d, 'Upper 1'); await go(d, 'Hít xà cung thủ'); await d.has('.ln', 'Trái 5, phải 4 Mục tiêu 3–5 Lần trước 5/4'); await reps(d, 1);
  await d.has('.pan', 'Đã ghi Trái 5, phải 4'); assert.deepEqual(await d.page.locator('button.tile').allInnerTexts(), ['5/4']); const l = doneOf((await d.db()).live.s, 'apu'); assert.deepEqual(l.map((k) => [k.l, k.r]), [[5, 4]]); await d.has('.prog', '1/25'); return d;
});
t('S03-13 Bài tự thêm, giây, đổi bên: trái 20, phải 18 thành một hiệp', async () => {
  const d = await on({ docs: [...OWN, one('my-plank', 2, { lo: 20, hi: 30 })] }); await begin(d, 'Buổi thử'); await d.has('.slot', 'Bài tự thêm, không có 3D');
  const hold = async (n) => { await d.pass(5000 + n * 1000 - 950); await d.tap('Dừng'); }; await d.tap('Bắt đầu bên trái'); await hold(20); await d.has('.ln', 'Trái đã giữ 20'); await d.tap('Bắt đầu bên phải'); await hold(18); await d.has('.pan', 'Trái 20, phải 18 giây');
  assert.deepEqual(await d.page.locator('button.tile').allInnerTexts(), ['20/18']); assert.equal(total((await d.db()).live.s), 1); return d;
});
t('S03-15 Chưa ghi hiệp nào, Kết thúc buổi: về S01, không có trong lịch sử', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.has('main', 'Hôm nay tập gì?'); await d.see('Buổi chưa ghi hiệp nào nên không lưu.'); const z = await d.db(); assert.equal(z.live, null); assert.equal(z.docs.filter((x) => x.kind === 'session').length, 12); await latest(d, 12, '27/12'); return d;
});
t('S03-18 Hiệp 1 đã ghi 25/31, giữ trái 40, Bỏ bên trái: hiệp 1 còn nguyên', async () => {
  const d = await on({ docs: [...OWN, one('my-plank', 3, { lo: 20, hi: 30 })] }); await begin(d, 'Buổi thử'); const hold = async (n) => { await d.tap(/^Bắt đầu bên/); await d.pass(5000 + n * 1000 - 950); await d.tap('Dừng'); };
  await hold(25); await hold(31); await d.tap(/^Không nghỉ/); await hold(40); await d.has('.ln', 'Trái đã giữ 40'); await d.tap('Bỏ bên trái'); await d.b('Bắt đầu bên trái').waitFor(); assert.deepEqual(await d.page.locator('button.tile').allInnerTexts(), ['25/31']); assert.equal(total((await d.db()).live.s), 1); return d;
});
t('S03-19 Chạm Bắt đầu hai lần cách 150 ms: đếm ngược vẫn chạy', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Treo xà thả lỏng'); await d.tap('Bắt đầu'); await d.pass(150); await d.tap('Hủy', 0); await d.has('.mid', 'Vào tư thế'); await d.pass(1200); await d.tap('Hủy'); await d.b('Bắt đầu').waitFor(); return d;
});
t('S03-21 Xoay ngoài khớp vai xong, Không nghỉ, Hoàn tác: về Xoay ngoài khớp vai, hiệp chưa ghi', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Xoay'); await reps(d, 1); await d.tap('Không nghỉ, sang Dang tay ngang vai'); await d.has('.pan', 'Tiếp theo Dang tay ngang vai'); await d.has('.pan', 'Vừa xong 1/1 Xoay ngoài khớp vai Sửa Hoàn tác'); await d.tap('Hoàn tác'); await d.has('.pan', 'Xoay ngoài khớp vai'); await d.has('.big', 'Hiệp 1/1'); assert.equal(total((await d.db()).live.s), 0); return d;
});
t('S03-26 Nghỉ 0:47, đã chỉnh số, xoay ngang rồi dọc', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Hít xà đeo tạ'); await reps(d, 2); await d.tap('Bắt đầu nghỉ'); await d.tap(/Mục tiêu.*Sửa$/); await d.tap('Tăng rep', 0); await d.tap('Tăng rep', 0); await d.tap('Xong'); await d.pass(43_000);
  for (const [w, h] of [[844, 390], [667, 375], [390, 844]]) {
    await d.page.setViewportSize({ width: w, height: h }); await d.pass(300); await d.has('.ln', '8 rep, 8 kg'); assert.match(await d.text('.rest'), /Nghỉ 0:[45]/);
    const o = await d.page.evaluate(() => { const g = document.querySelector('.go').getBoundingClientRect(), W = innerWidth, H = innerHeight, at = document.elementFromPoint(g.x + g.width / 2, g.y + g.height / 2); return { hit: at?.className, in: g.bottom <= H && g.top >= 0, out: [...document.querySelectorAll('.tap *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.slot') && (r.right > W + 1 || r.bottom > H + 1 || r.left < -1 || r.top < -1); }).map((e) => e.className || e.tagName) }; });
    assert.deepEqual(o, { hit: 'go', in: true, out: [] }, `${w}×${h}`);
  }
  await d.tap('Xong hiệp 3'); assert.equal(doneOf((await d.db()).live.s, 'wpu')[2].r, 8); return d;
});
t('S03-27 Vừa Xong hiệp 2 thì đóng hẳn, mở lại: vào thẳng S03, còn Sửa và Hoàn tác', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Hít xà đeo tạ'); await reps(d, 2); await d.reopen(); await d.has('.big', 'Xong hiệp 2/4'); await d.has('.pan', 'Đã ghi 7 rep, 8 kg Sửa Hoàn tác'); assert.equal(doneOf((await d.db()).live.s, 'wpu').length, 2); await d.tap('Hoàn tác'); await d.has('.big', 'Hiệp 2/4'); return d;
});
t('S03-31 Hai mốc bằng nhau báo một lần, không đặt nghỉ thì không báo', async () => {
  const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'pike', sets: 1, lo: 8, hi: 12, r1: 90, r2: 90 }, { ex: 'xoay-vai', sets: 1, lo: 8, hi: 12 }, { ex: 'dang-vai', sets: 1, lo: 8, hi: 12 }])] }); await begin(d, 'Buổi thử');
  await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.page.evaluate(() => { window.heard.length = 0; }); await d.pass(130_000); await d.has('.rest', 'Đủ 1:30'); assert.equal(await d.page.evaluate(() => window.heard.length), 1);
  await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.page.evaluate(() => { window.heard.length = 0; }); await d.pass(130_000); await d.has('.rest', 'Nghỉ 2:1'); assert.equal(await d.page.evaluate(() => window.heard.length), 0); return d;
});
t('S03-32 Tuck Front Lever 5–10 giây, giữ 12: báo một lần ở giây 5, ghi 12', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 2'); await d.has('.ln', 'Không dây Giữ 5–10 giây'); await d.tap('Bắt đầu'); await d.pass(5200); await d.page.evaluate(() => { window.heard.length = 0; }); await d.pass(4400); assert.equal(await d.page.locator('.hit').count(), 0); await d.pass(1000); await d.has('.hit', 'Đã đủ mục tiêu 5–10 giây'); await d.pass(5600); await d.tap('Dừng');
  await d.has('.pan', 'Đã ghi 12 giây'); assert.equal(await d.page.evaluate(() => window.heard.filter((x) => x[0] === 880).length), 1); return d;
});
t('S03-33 Hết chỗ lưu: vẫn tập, Thử lại thì đủ hai hiệp', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await fill(d, true); await reps(d, 2); const say = 'Máy không còn chỗ lưu. Giải phóng bộ nhớ rồi thử lại. Đóng ứng dụng lúc này sẽ mất phần chưa lưu.'; await d.has('.full', say); await d.has('.big', 'Xong hiệp 2/3'); await d.pass(20_000); await d.has('.full', say); assert.equal(total((await d.db()).live.s), 0);
  await d.tap('Thử lại'); await d.has('.full', say); await fill(d, false); await d.tap('Thử lại'); await d.page.waitForSelector('.full', { state: 'detached' }); assert.equal(total((await d.db()).live.s), 2); await d.reopen(); await d.has('.big', 'Xong hiệp 2/3'); assert.deepEqual(await d.page.locator('button.tile').allInnerTexts(), ['4', '4']); return d;
});
t('S03-35 Đã giữ trái 25, đang giữ phải thì đóng: còn Trái đã giữ 25', async () => {
  const d = await on({ docs: [...OWN, one('my-plank', 2, { lo: 20, hi: 30 })] }); await begin(d, 'Buổi thử'); await d.tap('Bắt đầu bên trái'); await d.pass(29_050); await d.tap('Dừng'); await d.tap('Bắt đầu bên phải'); await d.pass(12_000); await d.has('.mid', 'bên phải'); await d.reopen(); await d.has('.ln', 'Trái đã giữ 25'); await d.b('Bắt đầu bên phải').waitFor(); assert.equal(total((await d.db()).live.s), 0); return d;
});
// ---------- S08
t('S08-1 Xong 7/14 hiệp: 50%, lịch sử ghi 50%', async () => {
  const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'pike', sets: 7, lo: 8, hi: 12 }, { ex: 'lsit', sets: 7, lo: 5, hi: 8 }])] }); await begin(d, 'Buổi thử'); await reps(d, 7); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.has('main', '50% 7/14 hiệp'); const x = (await d.sessions())[0].data; assert.equal(total(x), 7); assert.equal(x.items.reduce((n, i) => n + i.sets, 0), 14); await d.tap('Xong'); await latest(d, 1, '50% 7/14 hiệp'); return d;
});
t('S08-7 Chạm lần nữa trong 1 giây sau Kết thúc buổi: S08 vẫn mở', async () => {
  const d = await on({ docs: [one('pike', 1)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await d.pass(1100); await d.page.locator('.go').dblclick(); await d.has('main', '100% 1/1 hiệp'); await d.pass(500); await d.tap('Xong', 0); await d.has('main', '100% 1/1 hiệp'); await d.tap('Xong'); await d.has('main', 'Hôm nay tập gì?'); return d;
});
t('S08-8 Quay lại tập tiếp, ghi thêm một hiệp, kết thúc lại: một buổi', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); const x0 = (await d.sessions())[0]; await d.tap('Quay lại tập tiếp'); await d.has('.big', 'Xong hiệp 1/3'); await d.pass(60_000); await d.tap(/^Không nghỉ/); await reps(d, 1); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.has('main', '67% 2/3 hiệp');
  const l = await d.sessions(); assert.equal(l.length, 1); assert.equal(l[0].id, x0.id); assert.equal(l[0].data.fin, 2); assert.equal(l[0].data.start, x0.data.start); assert.equal(total(l[0].data), 2); await d.tap('Xong'); await latest(d, 1, '67% 2/3 hiệp'); return d;
});
t('S08-10 Quay lại, hoàn tác hiệp duy nhất, kết thúc lại: lịch sử không còn buổi đó', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); assert.equal((await d.sessions()).length, 1); await d.tap('Quay lại tập tiếp'); await d.tap('Hoàn tác'); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.see('Buổi chưa ghi hiệp nào nên không lưu.');
  const z = await d.db(); assert.equal(z.live, null); const x = z.docs.find((k) => k.kind === 'session'); assert.equal(x.deleted, true); assert.equal(x.data.items[0].done[0].x, 1); await d.has('main', 'Chưa tập lần nào'); await latest(d, 0); return d;
});
t('S08-16 Lịch sử trống, ghi một hiệp rồi kết thúc', async () => {
  const d = await on({ docs: [upper(1)] }); await begin(d, 'Upper 1'); await reps(d, 1); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.has('main', 'Lần đầu tập các bài này, chưa có gì để so.'); return d;
});
// ---------- S12
t('S12-1 Đếm ngược đổi thành 10: Treo xà thả lỏng đếm từ 10', async () => {
  const d = await on({ docs: ALL }); await d.tap('Cài đặt'); for (let k = 0; k < 5; k++) await d.tap('Tăng đếm ngược chuẩn bị, giây', 0); await d.reopen(); await begin(d, 'Upper 1'); await go(d, 'Treo xà thả lỏng'); await d.tap('Bắt đầu'); await d.has('.giant', '10'); await d.pass(9000); await d.has('.mid', 'Vào tư thế 1'); await d.pass(1200); await d.has('.mid', 'Dừng'); return d;
});
t('S12-10 Có bản mới khi đang tập: không tải lại giữa buổi, sau đó S12 ghi bản mới, đủ hiệp', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await d.page.waitForFunction(() => navigator.serviceWorker.controller); await begin(d, 'Buổi thử'); await reps(d, 1); await d.page.evaluate(() => { window.sameLife = true; });
  try {
    s.dir = `${root}dist-test2`; await d.page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); }); await d.wait(async () => !!(await navigator.serviceWorker.getRegistration()).waiting);
    await d.tap(/^Không nghỉ/); await reps(d, 2); assert.equal(await d.page.evaluate(() => window.sameLife), true); await d.tap('Kết thúc buổi'); await d.has('main', '100%'); assert.equal(await d.page.evaluate(() => window.sameLife), true);
    await d.tap('Xong'); await d.page.waitForFunction(() => !window.sameLife); await d.page.waitForSelector('.plan'); await d.reopen(); await d.tap('Cài đặt'); await d.has('main', 'Phiên bản 9.9.9'); assert.equal(total((await d.sessions())[0].data), 3);
    assert.equal(await d.page.evaluate(async () => (await caches.keys()).length), 1);
  } finally { s.dir = `${root}dist-test`; } return d;
});

// ---------- bổ sung ngoài 36 ca
t('Thêm: đóng ngay sau khi màn hình đổi, hiệp vẫn còn', async () => { const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); for (let k = 1; k <= 3; k++) { await d.pass(1100); await d.page.locator('.go').click(); await d.page.waitForFunction((n) => document.querySelector('.prog').innerText.includes(`${n}/25`), k); await d.reopen(); assert.equal(total((await d.db()).live.s), k); await d.tap(/^Không nghỉ/); } return d; });
t('Thêm: hết chỗ đúng lúc Kết thúc buổi, không ghi “Đã lưu”, thử lại thì vào lịch sử một lần', async () => {
  const d = await on({ docs: [one('pike', 1)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await fill(d, true); await d.tap('Kết thúc buổi'); await d.has('.full', 'Máy không còn chỗ lưu'); assert.ok(!(await d.text()).includes('Đã lưu')); const z = await d.db(); assert.equal(total(z.live.s), 1); assert.equal((await d.sessions()).length, 0);
  await fill(d, false); await d.tap('Thử lại'); await d.has('main', 'Đã lưu vào lịch sử.'); assert.equal((await d.sessions()).length, 1); assert.equal((await d.db()).live, null); return d;
});
t('Thêm: hết chỗ thì thanh báo không che nút nào ở S03, vẫn mở danh sách và kết thúc được', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await begin(d, 'Buổi thử'); await fill(d, true); await reps(d, 1); await d.page.waitForSelector('.full');
  for (const [w, h] of [[320, 568], [375, 667], [844, 390], [667, 375], [390, 844]]) { await d.page.setViewportSize({ width: w, height: h }); await d.pass(300); assert.deepEqual(await d.page.evaluate(() => [...document.querySelectorAll('.tap button, .full button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') !== e; }).map((e) => e.textContent)), [], `${w}×${h}`); }
  const free = async (n) => assert.deepEqual(await d.page.evaluate(() => { const f = document.querySelector('.full').getBoundingClientRect(); return [...document.querySelectorAll('main button, main input')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.top < f.bottom && r.bottom > f.top && r.left < f.right && r.right > f.left; }).map((e) => e.textContent || e.ariaLabel); }), [], n);
  await d.tap('Ra ngoài'); await d.has('main', 'Đang tập dở'); await free('S01'); await d.tap('Cài đặt'); await free('S12'); await d.tap('Quay lại'); await d.tap(/^Buổi thử/); await free('S02'); await d.tap('Buổi khác'); await d.tap('Tập tiếp');
  await end(d); await d.has('main', '33% 1/3 hiệp'); await free('S08'); await fill(d, false); await d.tap('Thử lại'); await d.has('main', 'Đã lưu vào lịch sử.'); assert.equal(total((await d.sessions())[0].data), 1); return d;
});
t('Thêm: B02 đổi tạ, mức Khác, gõ dấu phẩy, số sai thì trả lại, sửa hiệp cũ không đổi đồng hồ nghỉ', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Hít xà đeo tạ'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.pass(20_000); await d.tap(/^Sửa hiệp 1/); await d.has('.sheet', 'Sửa hiệp 1, Hít xà đeo tạ'); await d.has('.sheet', 'Lần trước: 7 rep, 8 kg'); await d.tap('Khác', 0);
  const kg = d.page.getByLabel('số kg', { exact: true }); await kg.fill('12,5'); await kg.press('Enter'); const r = d.page.getByRole('textbox', { name: 'rep', exact: true }); await r.fill('abc'); await r.press('Enter'); assert.equal(await r.inputValue(), '7'); await r.fill('1200'); await d.tap('Xong');
  const k = doneOf((await d.db()).live.s, 'wpu')[0]; assert.deepEqual([k.r, k.kg], [999, 12.5]); assert.ok(k.ed > k.at); assert.match(await d.text('.rest'), /0:2/); await d.tap(/^Sửa hiệp 1/); await d.tap('Tăng rep', 0); await d.tap('Hủy'); assert.equal(doneOf((await d.db()).live.s, 'wpu')[0].r, 999); return d;
});
t('Thêm: bài có dây, chọn dây thì ghi kèm, bài giây chỉ hỏi dây', async () => { const d = await on({ docs: ALL }); await begin(d, 'Upper 2'); await d.tap(/Giữ 5–10.*Sửa$/); assert.equal(await d.page.locator('.sheet .step').count(), 0); await d.tap('Dây 10 kg', 0); await d.tap('Xong'); await d.has('.ln', 'Dây 10 kg Giữ 5–10 giây'); await d.tap('Bắt đầu'); await d.pass(12_000); await d.tap('Dừng'); const k = doneOf((await d.db()).live.s, 'front-lever')[0]; assert.deepEqual([k.band, k.kg], [10, 0]); await d.has('.pan', 'giây, dây 10 kg'); return d; });
t('Thêm: Hủy đếm ngược thì đồng hồ nghỉ còn nguyên, hiệp giây thì đồng hồ dừng, Hoàn tác trả lại', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Treo xà thả lỏng'); await d.tap('Bắt đầu'); await d.pass(20_000); await d.tap('Dừng'); await d.tap('Bắt đầu nghỉ'); await d.pass(10_000); await d.tap('Bắt đầu'); await d.pass(2000); await d.tap('Hủy'); assert.match(await d.text('.rest'), /0:1[3-5]/);
  await d.tap('Bắt đầu'); await d.pass(20_000); await d.tap('Dừng'); await d.has('.big', 'Xong hiệp 2/2'); await d.tap('Hoàn tác'); assert.match(await d.text('.rest'), /0:3|0:4/); await d.has('.big', 'Hiệp 2/2'); return d;
});
t('Thêm: khóa máy lúc đếm ngược thì giờ giữ tính đúng từ lúc hết đếm ngược', async () => { const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Treo xà thả lỏng'); await d.tap('Bắt đầu'); await d.sleep(25_000); await d.pass(400); await d.has('.mid', 'Dừng'); assert.match(await d.text('.giant'), /^2[01]$/); return d; });
t('Thêm: H03 hiện khi quay lại từ nền, Tập tiếp thì 12 giờ sau mới hỏi lại, Esc là Tập tiếp', async () => {
  const d = await on({ docs: ALL }), wake = () => d.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await begin(d, 'Upper 1'); await reps(d, 1); await d.sleep(12.5 * 3600_000); await wake(); await d.has('.dlg', 'Kết thúc, lưu ở 4%'); await d.page.keyboard.press('Escape'); await d.page.waitForSelector('.dlg', { state: 'detached' });
  await d.reopen(11 * 3600_000); assert.equal(await d.page.locator('.dlg').count(), 0); await d.reopen(2 * 3600_000); await d.has('.dlg', 'Buổi này bắt đầu đã lâu'); await d.tap('Tập tiếp'); await d.tap('Hoàn tác'); await d.reopen(13 * 3600_000); await d.tap('Bỏ buổi'); await d.has('main', 'Hôm nay tập gì?'); assert.equal((await d.sessions()).length, 12); assert.equal((await d.db()).live, null); return d;
});
t('Thêm: nút lùi của trình duyệt. S03 về S01, S08 về S01, tiến tới màn hình đã hết dữ liệu thì về S01', async () => {
  const d = await on({ docs: [one('pike', 1)] }); await begin(d, 'Buổi thử'); await d.page.goBack(); await d.has('main', 'Đang tập dở'); await d.tap('Tập tiếp'); await reps(d, 1); await d.tap('Kết thúc buổi'); await d.has('main', '100%'); await d.page.goBack(); await d.has('main', 'Hôm nay tập gì?'); await d.page.goForward(); await d.has('main', 'Hôm nay tập gì?'); await d.tap(/^Buổi thử/); await d.has('main', 'Buổi khác'); await d.page.goBack(); await d.has('main', 'Hôm nay tập gì?'); return d;
});
t('Thêm: bảng trượt giữ tiêu điểm, đóng bằng Esc, nền tối, vuốt xuống, rồi trả tiêu điểm', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); const open = async () => { await d.pass(1100); await d.b('Danh sách').focus(); await d.page.keyboard.press('Enter'); await d.page.waitForSelector('.sheet'); }, shut = () => d.page.waitForSelector('.sheet', { state: 'detached' });
  await open(); for (let k = 0; k < 15; k++) { await d.page.keyboard.press('Tab'); assert.ok(await d.page.evaluate(() => !!document.activeElement.closest('.sheet'))); } await d.page.keyboard.press('Shift+Tab'); assert.ok(await d.page.evaluate(() => !!document.activeElement.closest('.sheet'))); await d.page.keyboard.press('Escape'); await shut(); assert.equal(await d.page.evaluate(() => document.activeElement.textContent), 'Danh sách');
  await open(); await d.page.mouse.click(200, 20); await shut(); await open(); const g = await d.page.locator('.grip').boundingBox(); await d.page.mouse.move(g.x + 60, g.y + 10); await d.page.mouse.down(); await d.page.mouse.move(g.x + 60, g.y + 200, { steps: 5 }); await d.page.mouse.up(); await shut(); return d;
});
t('Thêm: hơn 8 hiệp thì cuộn ngang, ô hiện tại trong tầm nhìn', async () => { const d = await on({ docs: [one('pike', 14)] }); await begin(d, 'Buổi thử'); await reps(d, 12); await d.tap('Không nghỉ, sang hiệp 13'); await d.pass(500); const v = await d.page.evaluate(() => { const n = document.querySelector('.now').getBoundingClientRect(), r = document.querySelector('.row').getBoundingClientRect(); return n.left >= r.left - 1 && n.right <= r.right + 1 && document.documentElement.scrollWidth <= innerWidth && n.width >= 44; }); assert.equal(v, true); return d; });
t('Thêm: giữ sáng chỉ ở S03 và khi bật, xin lại khi quay về, bị từ chối vẫn tập được. Tắt âm thì im', async () => {
  const d = await on({ docs: ALL }), lit = () => d.page.evaluate(() => window.lit); assert.equal(await lit(), 0); await begin(d, 'Upper 1'); await d.page.waitForFunction(() => window.lit === 1); await d.page.evaluate(async () => { await window.dark(); document.dispatchEvent(new Event('visibilitychange')); }); await d.page.waitForFunction(() => window.lit === 1 && window.asked === 2); await d.tap('Ra ngoài'); await d.page.waitForFunction(() => window.lit === 0);
  await d.tap('Cài đặt'); await d.page.getByRole('group', { name: 'Âm báo' }).getByRole('button', { name: 'Tắt' }).click(); await d.page.getByRole('group', { name: 'Giữ màn hình sáng khi tập' }).getByRole('button', { name: 'Tắt' }).click(); assert.deepEqual((await d.db()).device, { count: 5, sound: false, awake: false }); await d.tap('Quay lại'); await d.page.evaluate(() => { window.heard.length = 0; }); await d.tap('Tập tiếp'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.pass(125_000); await d.has('.rest', 'Đủ 2:00'); assert.equal(await lit(), 0); assert.equal(await d.page.evaluate(() => window.heard.length), 0);
  await d.tap('Ra ngoài'); await d.tap('Cài đặt'); await d.page.getByRole('group', { name: 'Giữ màn hình sáng khi tập' }).getByRole('button', { name: 'Bật' }).click(); await d.page.evaluate(() => { window.noLight = true; }); await d.tap('Quay lại'); await d.tap('Tập tiếp'); await reps(d, 1); assert.equal(await lit(), 0); return d;
});
t('Thêm: S12 Nghe thử phát một âm, kiểu phát chung với nhạc', async () => { const d = await on(); await d.page.evaluate(() => { Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }); }); await d.tap('Cài đặt'); await d.tap('Nghe thử'); await d.page.waitForFunction(() => window.heard.length === 1); assert.equal(await d.page.evaluate(() => navigator.audioSession.type), 'ambient'); return d; });
t('Thêm: buổi dở của bản ứng dụng mới hơn thì không đụng tới', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await d.tap('Ra ngoài'); await d.page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('tap', 1); r.onsuccess = () => { const x = r.result.transaction('local', 'readwrite'), o = x.objectStore('local'); o.get('live').onsuccess = (e) => { const v = e.target.result; v.data.v = 2; o.put(v, 'live'); }; x.oncomplete = () => { r.result.close(); ok(); }; }; }));
  await d.reopen(); await d.has('main', 'Cần cập nhật ứng dụng'); await d.tap(/^Upper 2/); await d.tap('Bắt đầu tập'); await d.see('Cần cập nhật ứng dụng.'); const z = await d.db(); assert.equal(z.live.v, 2); assert.equal(total(z.live.s), 1); return d;
});
t('Thêm: hai cửa sổ. Buổi vừa kết thúc ở cửa sổ kia thì cửa sổ này không ghi đè', async () => {
  const d = await on({ docs: [one('pike', 2)] }); await begin(d, 'Buổi thử'); await reps(d, 1); const p2 = d.page, d2 = await d.open(await d.page.evaluate(() => Date.now())); await d2.has('.big', 'Xong hiệp 1/2'); await d2.tap('Danh sách'); await d2.tap('Kết thúc buổi'); await p2.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p2.waitForSelector('.plan'); assert.equal((await d.sessions()).length, 1); assert.equal((await d.db()).live, null); return d;
});
t('Thêm: gõ số rồi chạm Xong khi ô vẫn giữ tiêu điểm (iOS không tự rời ô), và chạm + sau khi gõ', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.tap(/Mục tiêu.*Sửa$/); const r = d.page.getByRole('textbox', { name: 'rep', exact: true }), hit = (n) => d.page.evaluate((x) => [...document.querySelectorAll('.sheet button')].find((e) => (e.ariaLabel ?? e.textContent) === x).click(), n);
  await r.click(); await r.fill('12'); await hit('Tăng rep'); assert.equal(await r.inputValue(), '13'); await r.fill('15'); await d.pass(1100); await hit('Xong'); await d.has('.ln', '15 rep'); return d;
});
t('Thêm: chạm đúp Bỏ bên trái không bỏ luôn hiệp đã ghi', async () => {
  const d = await on({ docs: [...OWN, one('my-plank', 3, { lo: 20, hi: 30 })] }); await begin(d, 'Buổi thử'); const hold = async () => { await d.tap(/^Bắt đầu bên/); await d.pass(25_000); await d.tap('Dừng'); }; await hold(); await hold(); await d.tap(/^Không nghỉ/); await hold(); await d.pass(1100);
  await d.b('Bỏ bên trái').click(); await d.b('Hoàn tác').click(); await d.pass(100); assert.equal(total((await d.db()).live.s), 1); await d.tap('Hoàn tác'); await d.has('.prog', '0/3'); return d;
});
t('Thêm: mở bài đã đủ hiệp thì mời sang bài còn thiếu, bài cuối vòng lại bài đầu', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Xoay'); await reps(d, 1); await go(d, 'Xoay'); await d.has('.ln', 'Bài này đã đủ hiệp.'); await d.tap('Sang Dang tay ngang vai'); await d.has('.pan', 'Dang tay ngang vai'); await go(d, 'Treo xà thả lỏng'); for (let k = 0; k < 2; k++) { await d.tap('Bắt đầu'); await d.pass(8000); await d.tap('Dừng'); if (!k) await d.tap(/^Không nghỉ/); } await d.b('Không nghỉ, sang Lộn vai trên xà').waitFor(); return d;
});
t('Thêm: hệ thống đóng kết nối kho lúc ở nền thì tự mở lại', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.page.evaluate(() => { const P = IDBDatabase.prototype, r = P.transaction; P.transaction = function () { P.transaction = r; this.close(); return r.apply(this, arguments); }; }); await reps(d, 1); await d.has('.big', 'Xong hiệp 1/3'); assert.equal(await d.page.locator('.full').count(), 0); assert.equal(total((await d.db()).live.s), 1); return d;
});
t('Thêm: không mở được kho thì báo và cho thử lại, không hiện danh sách trống', async () => {
  const d = await on({ docs: ALL }); await d.ctx.addInitScript(() => { const r = indexedDB.open.bind(indexedDB); window.broken = true; IDBFactory.prototype.open = function (...a) { if (window.broken) throw new DOMException('hỏng', 'UnknownError'); return r(...a); }; }); await d.page.reload(); await d.has('main', 'Không mở được dữ liệu trên máy'); await d.page.evaluate(() => { window.broken = false; }); await d.b('Thử lại').click(); await d.has('main', 'Upper 1'); d.errors.length = 0; return d;
});
t('Thêm: bản thật trống khi mới cài, bản chạy thử có Upper 1 và nhãn dữ liệu mẫu, không nạp lại', async () => {
  const d = await on(); await d.has('main', 'Chưa có buổi tập nào.'); assert.equal((await d.db()).docs.length, 0);
  assert.equal(await d.page.evaluate(() => new Promise((ok) => { addEventListener('securitypolicyviolation', (e) => ok(e.effectiveDirective)); fetch('http://127.0.0.1:9/').catch(() => {}); })), 'connect-src');
  assert.ok(d.errors.every((e) => e.includes('Content Security Policy'))); d.errors.length = 0; /* chính ca này cố ý gọi ra ngoài */ await d.ctx.close(); const s2 = await serve(`${root}dist-test-thu`);
  try { const e = await device(b, s2.url); await e.has('main', 'Bản chạy thử. Upper 1 là dữ liệu mẫu'); await e.has('main', 'Upper 1 10 bài, 25 hiệp Chưa tập lần nào'); await e.reopen(); assert.equal((await e.db()).docs.length, 1); assert.deepEqual(e.errors, []); await e.ctx.close(); } finally { s2.stop(); } return d;
});
t('Thêm: không tràn ngang, vùng chạm từ 44 px ở mọi trạng thái, ba cỡ máy và chữ lớn', async () => {
  let d; for (const [w, h, f] of [[390, 844], [375, 667], [320, 568], [390, 844, 23]]) {
    d = await on({ docs: ALL, opt: { ...PHONE, viewport: { width: w, height: h } } }); if (f) await d.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', `${z}px`, 'important'); dispatchEvent(new Event('resize')); }, f);
    const look = async (n) => { await d.pass(400); const bad = await d.page.evaluate(() => [...document.querySelectorAll('button,input')].filter((e) => !e.closest('[inert]')).map((e) => [e.textContent || e.ariaLabel, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 43.5 || r.right > innerWidth + 1 || r.left < -1)).map(([x, r]) => `${x} ${Math.round(r.width)}×${Math.round(r.height)} ở ${Math.round(r.left)}`).concat(document.documentElement.scrollWidth > innerWidth ? ['tràn ngang'] : [], [...document.querySelectorAll('.tap .go')].some((g) => g.getBoundingClientRect().bottom > innerHeight) ? ['nút chính ra ngoài'] : [])); assert.deepEqual(bad, [], `${n} ${w}×${h} chữ ${f ?? 17}`); };
    await look('S01'); await d.tap(/^Upper 1/); await look('S02'); await d.tap('Bắt đầu tập'); await look('S03a'); await go(d, 'Hít xà đeo tạ'); await reps(d, 4); await look('S03b'); await d.tap('Bắt đầu nghỉ'); await d.pass(95_000); await look('S03d'); await d.tap(/Mục tiêu.*Sửa$/); await look('B02'); await d.tap('Hủy'); await d.tap('Danh sách'); await look('B01'); await d.tap(/^Treo xà thả lỏng/); await d.tap('Bắt đầu'); await look('S03e'); await d.pass(6000); await d.tap('Dừng'); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await look('S08'); await d.tap('Xong'); await d.tap('Cài đặt'); await look('S12'); if (h !== 568) await d.ctx.close().then(() => { d.closed = true; });
    else await d.ctx.close().then(() => { d.closed = true; });
  } return d;
});

// ---------- G7-1-01: hai cửa sổ trên cùng một máy. Cửa sổ cũ không được đè lên bản mới hơn trong kho
/** Mở thêm cửa sổ B cùng kho. a(), b() chọn cửa sổ đang bấm. Cửa sổ kia không nhận được sự kiện gì, như khi đặt cạnh nhau. */
const two = async (d) => { const A = d.page, B = (await d.open(await d.page.evaluate(() => Date.now()))).page; return { a: () => { d.page = A; }, b: () => { d.page = B; }, A, B }; };
const wake = (d) => d.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const shut = async (d, w) => { await w.A.close(); d.page = w.B; await d.reopen(); };
const CLASH = 'Buổi tập vừa đổi ở cửa sổ khác', end = async (d) => { await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); };
for (const back of [false, true]) t(`G7-1-01 B02 mở từ trước ở cửa sổ cũ, cửa sổ kia ghi hiệp 1${back ? ', có sự kiện quay lại' : ''}: Xong không xóa hiệp`, async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.tap(/Mục tiêu.*Sửa$/); await d.page.getByRole('textbox', { name: 'rep', exact: true }).fill('9'); await d.has('.sheet', 'Hiệp 1, chưa ghi');
  const w = await two(d); await reps(d, 1); const was = (await d.db()).live; assert.equal(total(was.s), 1); w.a(); if (back) await wake(d);
  await d.tap('Xong'); await d.has('.dlg', CLASH); assert.deepEqual((await d.db()).live, was); await d.tap('Tải bản mới nhất'); await d.has('.big', 'Xong hiệp 1/3'); await d.has('.prog', '1/25'); assert.deepEqual((await d.db()).live, was);
  await d.tap(/^Không nghỉ/); await reps(d, 1); assert.equal(total((await d.db()).live.s), 2); await shut(d, w); await d.has('.prog', '2/25'); return d;
});
t('G7-1-01 S08 ở cửa sổ cũ, cửa sổ kia đã bắt đầu buổi mới: Quay lại tập tiếp hỏi H04, không mất buổi nào', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await end(d); await d.has('main', 'Đã lưu vào lịch sử.'); const old = (await d.sessions()).find((x) => x.data.day === day(28)).id;
  const w = await two(d); await begin(d, 'Upper 2'); await d.tap('Bắt đầu'); await d.pass(12_000); await d.tap('Dừng'); const now = (await d.db()).live; assert.notEqual(now.id, old); assert.equal(total(now.s), 1);
  w.a(); await wake(d); await d.tap('Quay lại tập tiếp'); await d.has('.dlg', 'Bạn đang tập dở Upper 2 Đã xong 1/25 hiệp.'); await d.tap('Hủy'); await d.has('main', 'Đã lưu vào lịch sử.'); assert.deepEqual((await d.db()).live, now);
  await d.tap('Quay lại tập tiếp'); await d.tap('Lưu Upper 2 ở 4%, tập tiếp Upper 1'); await d.has('.big', 'Xong hiệp 1/3'); const z = await d.db(); assert.equal(z.live.id, old); assert.equal(total(z.docs.find((x) => x.id === now.id).data), 1);
  w.b(); await d.tap(/^Không nghỉ/); await d.has('.dlg', CLASH); assert.equal((await d.db()).live.id, old); await shut(d, w); await d.has('.pan', 'Lộn vai trên xà'); await d.has('.prog', '1/25'); assert.equal((await d.sessions()).length, 14); return d;
});
t('G7-1-01 S08 ở cửa sổ cũ, chọn Tiếp tục buổi mới ở H04', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await end(d); const w = await two(d); await begin(d, 'Upper 1'); await reps(d, 1); const now = (await d.db()).live; w.a(); await d.tap('Quay lại tập tiếp'); await d.tap('Tiếp tục Upper 1'); await d.has('.big', 'Xong hiệp 1/3'); assert.deepEqual((await d.db()).live, now); await d.tap(/^Không nghỉ/); await reps(d, 1); await shut(d, w); const z = await d.db(); assert.equal(z.live.id, now.id); assert.equal(total(z.live.s), 2); assert.equal((await d.sessions()).length, 13); return d;
});
t('G7-1-01 hai cửa sổ bấm Xong hiệp cùng lúc, tám lượt: mỗi lượt kho nhận đúng một hiệp', async () => {
  const d = await on({ docs: [one('pike', 14)] }); await begin(d, 'Buổi thử'); const w = await two(d); await w.A.bringToFront();
  for (let k = 1; k <= 8; k++) {
    await d.pass(1100); await Promise.all([w.A, w.B].map((p) => p.evaluate(() => document.querySelector('.go').click())));
    await Promise.all([w.A, w.B].map((p) => p.waitForFunction((n) => document.querySelector('.dlg') || document.querySelector('.big')?.innerText.replace(/\s+/g, ' ').includes(`Xong hiệp ${n}`), k)));
    const l = (await d.db()).live; assert.equal(total(l.s), k); const lost = (await w.A.locator('.dlg').count()) + (await w.B.locator('.dlg').count()); assert.equal(lost, 1, `lượt ${k}`);
    d.page = (await w.A.locator('.dlg').count()) ? w.A : w.B; await d.has('.dlg', 'Chưa lưu: Chống đẩy chữ V ngược 6 rep.'); await d.tap('Tải bản mới nhất'); await d.has('.big', `Xong hiệp ${k}/14`); assert.deepEqual((await d.db()).live, l);
    // một bên sang hiệp kế, bên kia đọc lại khi quay về
    await d.tap(/^Không nghỉ/); d.page = d.page === w.A ? w.B : w.A; await wake(d); await d.has('.big', `Hiệp ${k + 1}/14`);
  }
  w.b(); await shut(d, w); await d.has('.prog', '8/14'); return d;
});
t('G7-1-01 cửa sổ cũ Kết thúc buổi, hoặc ghi tiếp buổi đã kết thúc ở cửa sổ kia: không xóa, không dựng lại', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); const w = await two(d); await d.tap(/^Không nghỉ/); await reps(d, 1); w.a(); await end(d); await d.has('.dlg', CLASH); let z = await d.db(); assert.equal(total(z.live.s), 2); assert.equal((await d.sessions()).length, 12);
  await d.tap('Tải bản mới nhất'); await d.has('.prog', '2/25'); w.b(); await end(d); await d.has('main', 'Đã lưu vào lịch sử.'); w.a(); await d.tap(/^Không nghỉ/); await d.has('.dlg', CLASH); z = await d.db(); assert.equal(z.live, null); assert.equal(total(z.docs.find((x) => x.data.day === day(28)).data), 2);
  await d.tap('Tải bản mới nhất'); await d.has('main', 'Hôm nay tập gì?'); await d.has('main', 'Lần gần nhất hôm nay'); assert.equal(await d.b('Tập tiếp').count(), 0); w.b(); await shut(d, w); assert.equal((await d.sessions()).length, 13); return d;
});
t('G7-1-01 cửa sổ cũ còn hiệp chưa lưu vì hết chỗ, Thử lại sau khi cửa sổ kia đã ghi: báo hiệp nào chưa lưu, không đè', async () => {
  const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'pike', sets: 4, lo: 9, hi: 12 }])] }); await begin(d, 'Buổi thử'); await reps(d, 1); const w = await two(d); w.a(); await fill(d, true); await d.tap(/^Không nghỉ/); await reps(d, 2); await d.has('.full', 'Máy không còn chỗ lưu');
  w.b(); await d.tap(/^Không nghỉ/); await reps(d, 1); const was = (await d.db()).live; assert.equal(total(was.s), 2); w.a(); await fill(d, false); await d.tap('Thử lại'); await d.has('.dlg', 'Chưa lưu: Chống đẩy chữ V ngược 9 rep; Chống đẩy chữ V ngược 9 rep.'); assert.deepEqual((await d.db()).live, was);
  await d.tap('Tải bản mới nhất'); await d.has('.prog', '2/4'); await d.page.waitForSelector('.full', { state: 'detached' }); await d.tap('Hoàn tác'); await reps(d, 1); await shut(d, w); await d.has('.prog', '2/4'); return d;
});
t('G7-1-01 hết chỗ lúc Kết thúc buổi, cửa sổ kia ghi thêm rồi mới Thử lại: không báo đã lưu, giữ hiệp mới', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await begin(d, 'Buổi thử'); await reps(d, 1); const w = await two(d); w.a(); await fill(d, true); await end(d); await d.has('main', '33%'); w.b(); await d.tap(/^Không nghỉ/); await reps(d, 1); w.a(); await fill(d, false); await d.tap('Thử lại'); await d.has('.dlg', CLASH); await d.tap('Tải bản mới nhất');
  await d.has('main', 'Đang tập dở Buổi thử 2/3 hiệp'); const z = await d.db(); assert.equal(total(z.live.s), 2); assert.equal((await d.sessions()).length, 0); await shut(d, w); await d.has('.prog', '2/3'); return d;
});
t('G7-1-01 hết chỗ, còn cài đặt và hiệp chưa lưu: tải bản mới thì cài đặt vẫn được giữ và ghi', async () => {
  const d = await on({ docs: [one('pike', 4)] }); await begin(d, 'Buổi thử'); await reps(d, 1); const w = await two(d); w.a(); await fill(d, true); await d.tap('Ra ngoài'); await d.tap('Cài đặt'); await d.tap('Tăng đếm ngược chuẩn bị, giây'); await d.tap('Quay lại'); await d.tap('Tập tiếp'); await d.tap(/^Không nghỉ/); w.b(); await d.tap(/^Không nghỉ/); await reps(d, 1);
  w.a(); await fill(d, false); await d.tap('Thử lại'); await d.has('.dlg', CLASH); assert.equal((await d.db()).device, undefined); await d.tap('Tải bản mới nhất'); await d.has('.prog', '2/4'); await d.page.waitForSelector('.full', { state: 'detached' }); const z = await d.db(); assert.equal(z.device.count, 6); assert.equal(total(z.live.s), 2); await d.tap('Ra ngoài'); await d.tap('Cài đặt'); assert.equal(await d.page.locator('.nb').inputValue(), '6'); return d;
});
t('G7-1-01 S02 ở cửa sổ cũ, cửa sổ kia vừa bắt đầu buổi: Bắt đầu tập hỏi H04', async () => {
  const d = await on({ docs: ALL }); await d.tap(/^Upper 2/); const w = await two(d); await begin(d, 'Upper 1'); await reps(d, 1); const now = (await d.db()).live; w.a(); await d.tap('Bắt đầu tập'); await d.has('.dlg', 'Bạn đang tập dở Upper 1 Đã xong 1/25 hiệp.'); await d.tap('Tiếp tục Upper 1'); await d.has('.prog', '1/25'); assert.deepEqual((await d.db()).live, now); return d;
});
// Mỗi cửa sổ có đồng hồ riêng, nên tính giờ Dừng từ đúng lúc chạm Bắt đầu ở cửa sổ A, cách ranh giới giây nửa giây về hai phía của mốc 40.
for (const sec of [39, 40]) t(`G7-1-01 cửa sổ cũ đang giữ tư thế ${sec} giây: Dừng báo đúng số giây chưa lưu, đổi cài đặt lúc đó vẫn lưu`, async () => {
  const d = await on({ docs: [one('hang', 3, { lo: 30, hi: 30 })] }); await begin(d, 'Buổi thử'); const w = await two(d); w.a(); await d.page.evaluate(() => addEventListener('click', () => { window.began ??= Date.now(); }, true)); await d.tap('Bắt đầu'); await d.pass(20_000); w.b(); await d.tap('Bắt đầu'); await d.pass(12_000); await d.tap('Dừng'); const was = (await d.db()).live; w.a(); await wake(d); await d.has('.mid', 'Dừng');
  await d.page.clock.pauseAt(await d.page.evaluate((n) => window.began + 5000 + n * 1000 + 400, sec)); /* đồng hồ đứng yên trong lúc tìm và chạm nút */ await d.b('Dừng').click(); await d.page.clock.resume(); await d.has('.dlg', `Chưa lưu: Treo xà thả lỏng ${sec} giây.`); await d.tap('Tải bản mới nhất'); await d.has('.prog', '1/3'); assert.deepEqual((await d.db()).live, was); await d.tap('Ra ngoài'); await d.tap('Cài đặt'); await d.tap('Tăng đếm ngược chuẩn bị, giây'); const z = await d.db(); assert.equal(z.device.count, 6); assert.equal(total(z.live.s), 1); await d.reopen(); assert.equal((await d.db()).device.count, 6); return d;
});
t('G7-1-01 lần đọc kho quá hạn chờ rồi mới xong: cửa sổ cũ vẫn không được ghi đè', async () => {
  const d = await on({ docs: ALL }); await d.tap(/^Upper 2/); const w = await two(d); await begin(d, 'Upper 1'); await reps(d, 1); const now = (await d.db()).live; w.a();
  // giữ mọi trả lời đọc của lần kế tiếp quá 4 giây, như khi iOS vừa đưa ứng dụng về từ nền
  await d.page.evaluate(() => { const P = IDBDatabase.prototype, r = P.transaction; P.transaction = function (...a) { const x = r.apply(this, a); if (a[1] === 'readonly') { P.transaction = r; let f; Object.defineProperty(x, 'oncomplete', { set(g) { f = g; } }); x.addEventListener('complete', () => { window.lateDone = () => f?.(); }); } return x; }; });
  await d.tap('Bắt đầu tập'); await d.page.waitForFunction(() => window.lateDone); await d.pass(4100); await d.page.evaluate(() => window.lateDone()); await d.has('.dlg', CLASH); assert.deepEqual((await d.db()).live, now); await d.tap('Tải bản mới nhất'); await d.has('main', 'Upper 2'); await d.tap('Bắt đầu tập'); await d.has('.dlg', 'Bạn đang tập dở Upper 1'); return d;
});
// ---------- G7-1-02, 03, 04
const PAIR = () => plan('p', 'Buổi thử', [{ ex: 'xoay-vai', sets: 1, lo: 12, hi: 15, r1: 60, r2: 60 }, { ex: 'pike', sets: 4, lo: 8, hi: 12, r1: 90, r2: 90 }]);
for (const way of ['Không nghỉ, sang Chống đẩy chữ V ngược', 'Bắt đầu nghỉ']) t(`G7-1-02 tự sang bài đã tập dở bằng ${way.split(',')[0]}: vẫn thấy và Hoàn tác được hiệp vừa xong`, async () => {
  const d = await on({ docs: [PAIR()] }); await begin(d, 'Buổi thử'); await go(d, 'Chống đẩy chữ V ngược'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await go(d, 'Xoay'); await d.tap(/Mục tiêu.*Sửa$/); await d.tap('Tăng rep', 0); await d.tap('Xong'); await d.pass(20_000); await reps(d, 1); await d.pass(5000); await d.tap(way);
  await d.has('.pan', 'Tiếp theo Chống đẩy chữ V ngược'); await d.has('.big', 'Hiệp 2/4'); await d.has('.pan', 'Vừa xong 1/1 Xoay ngoài khớp vai Sửa Hoàn tác'); assert.deepEqual(await d.page.locator('button.tile').allInnerTexts(), ['8']); assert.equal(await d.b('Hoàn tác').count(), 1);
  await d.reopen(); await go(d, 'Chống đẩy chữ V ngược'); await d.has('.pan', 'Vừa xong 1/1 Xoay ngoài khớp vai Sửa Hoàn tác'); await d.tap('Hoàn tác'); await d.has('.pan', 'Xoay ngoài khớp vai'); await d.has('.big', 'Hiệp 1/1'); await d.has('.ln', '13 rep'); assert.match(await d.text('.rest'), /0:[2-4]\d/); const z = (await d.db()).live; assert.equal(total(z.s), 1); assert.equal(doneOf(z.s, 'pike').length, 1);
  await reps(d, 1); await d.tap(way); await reps(d, 1); await d.has('.big', 'Xong hiệp 2/4'); assert.equal(await d.b('Hoàn tác').count(), 1); await d.tap('Hoàn tác'); const y = (await d.db()).live; assert.equal(doneOf(y.s, 'xoay-vai').length, 1); assert.equal(doneOf(y.s, 'pike').length, 1); assert.equal(await d.b('Hoàn tác').count(), 0); return d;
});
t('G7-1-02 dòng Vừa xong cùng hàng ô: không tràn, đủ 44 px ở mọi cỡ và nằm ngang', async () => {
  const d = await on({ docs: [PAIR()] }); await begin(d, 'Buổi thử'); await go(d, 'Chống đẩy chữ V ngược'); await reps(d, 1); await go(d, 'Xoay'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.has('.pan', 'Vừa xong 1/1 Xoay ngoài khớp vai'); assert.equal(await d.page.locator('button.tile').count(), 1);
  for (const [w, h, f] of [[390, 844], [375, 667], [320, 568], [844, 390], [667, 375], [390, 844, 23]]) { await d.page.setViewportSize({ width: w, height: h }); if (f) await d.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', `${z}px`, 'important'); dispatchEvent(new Event('resize')); }, f); await d.pass(300);
    const bad = await d.page.evaluate(() => [...document.querySelectorAll('.tap button, .pan > *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1 || (e.tagName === 'BUTTON' && r.height < 43.5); }).map((e) => e.className || e.textContent)); assert.deepEqual(bad, [], `${w}×${h} ${f ?? ''}`); } return d;
});
t('G7-1-03 chọn lại đúng bài đang giữ dở: còn bên trái, ghi 20/18, Bỏ bên trái vẫn đúng', async () => {
  const d = await on({ docs: [...OWN, one('my-plank', 3, { lo: 20, hi: 30 })] }); await begin(d, 'Buổi thử'); const hold = async (n) => { await d.tap(/^Bắt đầu bên/); await d.pass(5000 + n * 1000 - 950); await d.tap('Dừng'); };
  await hold(20); await d.reopen(); await d.has('.ln', 'Trái đã giữ 20'); await go(d, 'Side plank'); await d.has('.ln', 'Trái đã giữ 20'); await d.reopen(); await d.has('.ln', 'Trái đã giữ 20'); await hold(18); await d.has('.pan', 'Trái 20, phải 18 giây'); assert.deepEqual(doneOf((await d.db()).live.s, 'my-plank').map((k) => [k.l, k.r]), [[20, 18]]);
  await go(d, 'Side plank'); await d.has('.big', 'Hiệp 2/3'); await hold(25); await go(d, 'Side plank'); await d.tap('Bỏ bên trái'); await d.b('Bắt đầu bên trái').waitFor(); const z = (await d.db()).live; assert.equal(z.half, null); assert.equal(total(z.s), 1); return d;
});
t('G7-1-04 gõ từng ký tự ra chuỗi sai: Enter, rời ô, hoặc Xong khi còn tiêu điểm đều trả về số trước khi sửa', async () => {
  const d = await on({ docs: [one('wpu', 4, { kg: 8 })] }); await begin(d, 'Buổi thử'); const r = d.page.getByRole('textbox', { name: 'rep', exact: true }), type = async (x) => { await r.click(); await d.pass(50); await r.fill(''); await r.pressSequentially(x); };
  const hit = (n) => d.page.evaluate((x) => [...document.querySelectorAll('.sheet button')].find((e) => (e.ariaLabel ?? e.textContent) === x).click(), n), open = () => d.tap(/Mục tiêu.*Sửa$/);
  await open(); await type('19z'); await r.press('Enter'); assert.equal(await r.inputValue(), '6'); await d.tap('Xong'); await d.has('.ln', '6 rep, 8 kg');
  await open(); await type('19z'); await r.blur(); assert.equal(await r.inputValue(), '6'); await type('1,2,3'); await d.pass(1100); await hit('Xong'); await d.has('.ln', '6 rep, 8 kg');
  await open(); await type(''); await hit('Tăng rep'); assert.equal(await r.inputValue(), '7'); await r.pressSequentially('z'); await hit('Tăng rep'); assert.equal(await r.inputValue(), '8'); await type('15'); await r.press('Enter'); await type('9z'); await r.press('Enter'); assert.equal(await r.inputValue(), '15'); await type('12'); await d.pass(1100); await hit('Xong'); await d.has('.ln', '12 rep, 8 kg');
  await open(); await d.tap('Khác', 0); const kg = d.page.getByLabel('số kg', { exact: true }); await kg.click(); await d.pass(50); await kg.fill(''); await kg.pressSequentially('12,5'); await d.pass(1100); await hit('Xong'); await d.has('.ln', '12 rep, 12,5 kg'); await reps(d, 1); const k = doneOf((await d.db()).live.s, 'wpu')[0]; assert.deepEqual([k.r, k.kg], [12, 12.5]); await d.reopen(); await d.has('.pan', 'Đã ghi 12 rep, 12,5 kg'); return d;
});
t('G7-1-04 ô ở Cài đặt cũng trả về số trước khi sửa', async () => {
  const d = await on(); await d.tap('Cài đặt'); const at = () => d.page.getByLabel('đếm ngược chuẩn bị, giây', { exact: true }), c = at(); await c.click(); await d.pass(50); await c.fill(''); await c.pressSequentially('12z'); await c.press('Enter'); await new Promise((ok) => setTimeout(ok, 500)); /* giờ thật: ba lần ghi cài đặt xếp hàng xong */ assert.equal(await c.inputValue(), '5'); await d.reopen(); await d.tap('Cài đặt'); assert.equal(await at().inputValue(), '5'); assert.equal((await d.db()).device.count, 5); return d;
});

// ---------- G7-1-05: câu hỏi H03, H04 chỉ có giá trị với đúng buổi đã hỏi. Mã buổi lấy từ kho, không dựa vào tên hay số hiệp
const H03 = 'Buổi này bắt đầu đã lâu', liveOf = async (d) => (await d.db()).live, days = (z) => z.docs.filter((x) => x.kind === 'session' && !x.deleted && x.data.day >= day(28));
/** Không còn hộp thoại thì nội dung phải nhận chạm ngay. */
const open = async (d) => { await d.page.waitForSelector('.dlg', { state: 'detached' }); assert.equal(await d.page.locator('[inert]').count(), 0, 'nội dung còn bị khóa'); };
for (const [other, note] of [['Upper 1', 'trùng tên và số hiệp'], ['Upper 2', 'khác tên']]) t(`G7-1-05 H03 ở cửa sổ cũ, cửa sổ kia kết thúc rồi bắt đầu buổi mới ${note}: không hỏi buổi mới, không kết thúc nhầm`, async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); const old = await liveOf(d); await d.reopen(13 * 3600_000); await d.has('.dlg', H03); const w = await two(d);
  await d.tap('Kết thúc, lưu ở 4%'); await d.tap('Xong'); await begin(d, other); await until(d, 1); const now = await liveOf(d); assert.notEqual(now.id, old.id);
  w.a(); await d.has('.dlg', H03); await wake(d); await open(d); await d.has('.prog', '1/25'); let z = await d.db(); assert.deepEqual(z.live, now); assert.deepEqual(days(z).map((x) => x.id), [old.id]);
  await d.tap(/^Không nghỉ/, 0); await d.has('.big', 'Hiệp 2/'); await until(d, 2); await shut(d, w); await d.has('.prog', '2/25'); assert.equal(await d.page.locator('.dlg').count(), 0); z = await d.db(); assert.equal(z.live.id, now.id); assert.equal(total(z.live.s), 2); assert.equal(total(days(z)[0].data), 1); return d;
});
for (const [ask, press] of [['H03', 'Kết thúc, lưu ở 4%'], ['H03', 'Tập tiếp'], ['H04', 'Lưu Upper 1 ở 4%, bắt đầu Upper 2']]) t(`G7-1-05 ${ask}, chạm “${press}” đúng lúc vừa quay lại, trước khi đọc xong kho: câu trả lời cho buổi cũ không áp vào buổi mới`, async () => {
  const d = await on({ docs: ALL }), old3 = ask === 'H03'; await begin(d, 'Upper 1'); await reps(d, 1); const old = await liveOf(d); if (old3) await d.reopen(13 * 3600_000); else { await d.tap('Ra ngoài'); await d.tap(/^Upper 2/); await d.tap('Bắt đầu tập'); } await d.has('.dlg', old3 ? H03 : 'Bạn đang tập dở'); const w = await two(d);
  if (old3) await d.tap('Kết thúc, lưu ở 4%'); else await end(d); await d.tap('Xong'); await begin(d, 'Upper 1'); await reps(d, 1); const was = await d.db(); assert.notEqual(was.live.id, old.id);
  w.a(); await d.pass(1100); await d.page.evaluate((n) => { document.dispatchEvent(new Event('visibilitychange')); [...document.querySelectorAll('.dlg button')].find((e) => e.textContent === n).click(); }, press); await open(d); await new Promise((ok) => setTimeout(ok, 300)); assert.deepEqual(await d.db(), was); return d;
});
t('G7-1-05 H03 ở cửa sổ cũ, không có sự kiện quay lại: Kết thúc báo cửa sổ khác, buổi mới còn nguyên và không bị hỏi', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await d.reopen(13 * 3600_000); const w = await two(d); await d.tap('Kết thúc, lưu ở 4%'); await d.tap('Xong'); await begin(d, 'Upper 1'); await reps(d, 1); const was = await d.db();
  w.a(); await d.tap('Kết thúc, lưu ở 4%'); await d.has('.dlg', CLASH); assert.deepEqual(await d.db(), was); await d.tap('Tải bản mới nhất'); await open(d); await d.has('.big', 'Xong hiệp 1/3'); assert.deepEqual(await d.db(), was); return d;
});
t('G7-1-05 H03 vẫn đúng cho buổi cũ: quay lại vẫn hỏi, cửa sổ kia chọn Tập tiếp thì thôi hỏi, buổi kế cũng quá 12 giờ thì hỏi đúng buổi đó', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); const a = await liveOf(d); await d.reopen(13 * 3600_000); const w = await two(d); w.a(); await wake(d); await d.pass(300); await d.has('.dlg', 'Upper 1 đã xong 1/25 hiệp.');
  w.b(); await d.tap('Tập tiếp'); await d.tap(/^Không nghỉ/); await reps(d, 1); w.a(); await wake(d); await open(d); await d.has('.prog', '2/25'); for (const f of [w.a, w.b]) { f(); await d.sleep(12.5 * 3600_000); } w.a(); await wake(d); await d.has('.dlg', 'Upper 1 đã xong 2/25 hiệp.');
  w.b(); await wake(d); await d.tap('Kết thúc, lưu ở 8%'); await d.tap('Xong'); await begin(d, 'Upper 2'); await until(d, 1); const b = await liveOf(d); for (const f of [w.b, w.a]) { f(); await d.sleep(13 * 3600_000); } await wake(d); await d.has('.dlg', 'Upper 2 đã xong 1/25 hiệp.');
  await d.tap('Kết thúc, lưu ở 4%'); await d.has('main', 'Đã lưu vào lịch sử.'); const z = await d.db(); assert.equal(z.live, null); assert.deepEqual(days(z).map((x) => [x.id, total(x.data)]).sort(), [[a.id, 2], [b.id, 1]].sort()); return d;
});
t('G7-1-05 H04 ở S02, cửa sổ kia kết thúc buổi dở: hộp thoại đóng, Bắt đầu tập dùng được ngay', async () => {
  const d = await on({ docs: ALL }); await d.tap(/^Upper 2/); const w = await two(d); await begin(d, 'Upper 1'); await reps(d, 1); const old = await liveOf(d); w.a(); await d.tap('Bắt đầu tập'); await d.has('.dlg', 'Bạn đang tập dở Upper 1'); w.b(); await end(d); await d.has('main', 'Đã lưu vào lịch sử.');
  w.a(); await wake(d); await open(d); await d.has('main', 'Upper 2'); await d.pass(1050); await d.tap('Bắt đầu tập', 0); await d.page.waitForSelector('.tap'); await d.has('.prog', '0/25'); const z = await d.db(); assert.equal(z.live.s.name, 'Upper 2'); assert.deepEqual(days(z).map((x) => [x.id, total(x.data)]), [[old.id, 1]]); await shut(d, w); await d.has('.prog', '0/25'); assert.equal((await liveOf(d)).id, z.live.id); return d;
});
t('G7-1-05 H04 ở S02, buổi dở đã là buổi khác trùng tên và số hiệp: hỏi lại từ đầu, lưu đúng buổi. Cùng buổi mà thêm hiệp thì còn đủ ba lựa chọn', async () => {
  const d = await on({ docs: ALL }); await d.tap(/^Upper 2/); const w = await two(d); await begin(d, 'Upper 1'); await reps(d, 1); const one = await liveOf(d); w.a(); await d.tap('Bắt đầu tập'); await d.has('.dlg', 'Đã xong 1/25 hiệp.'); w.b(); await end(d); await d.tap('Xong'); await begin(d, 'Upper 1'); await reps(d, 1); const two_ = await liveOf(d); assert.notEqual(two_.id, one.id);
  w.a(); await wake(d); await open(d); await d.tap('Bắt đầu tập'); await d.has('.dlg', 'Đã xong 1/25 hiệp.'); w.b(); await d.tap(/^Không nghỉ/); await reps(d, 1); w.a(); await wake(d); await d.has('.dlg', 'Đã xong 2/25 hiệp.'); assert.deepEqual(await d.page.locator('.dlg button').allInnerTexts(), ['Tiếp tục Upper 1', 'Lưu Upper 1 ở 8%, bắt đầu Upper 2', 'Hủy']);
  await d.tap('Lưu Upper 1 ở 8%, bắt đầu Upper 2'); await d.has('.prog', '0/25'); await shut(d, w); const z = await d.db(); assert.equal(z.live.s.name, 'Upper 2'); assert.deepEqual(days(z).map((x) => [x.id, total(x.data)]).sort(), [[one.id, 1], [two_.id, 2]].sort()); return d;
});
t('G7-1-05 H04 mở từ S08, cửa sổ kia kết thúc buổi dở: hộp thoại đóng, S08 còn nguyên, Quay lại tập tiếp dùng được', async () => {
  const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); const x = await liveOf(d); await end(d); const w = await two(d); await begin(d, 'Upper 2'); await until(d, 1); const y = await liveOf(d); w.a(); await d.tap('Quay lại tập tiếp'); await d.has('.dlg', 'Bạn đang tập dở Upper 2'); w.b(); await end(d); await d.has('main', 'Đã lưu vào lịch sử.');
  w.a(); await wake(d); await open(d); await d.has('main', 'Đã lưu vào lịch sử.'); await d.tap('Quay lại tập tiếp', 0); await d.has('.big', 'Xong hiệp 1/3'); const z = await d.db(); assert.equal(z.live.id, x.id); assert.equal(total(z.docs.find((k) => k.id === y.id).data), 1); return d;
});
// ---------- Claude tự tìm thấy khi sửa vòng 2: S08 cầm bản cũ của một buổi mà kho đã có bản mới hơn
t('G7-1-05 thêm: hết chỗ lúc Kết thúc, cửa sổ kia ghi thêm rồi cũng kết thúc, tải bản mới: không ở lại S08 với bản cũ, lịch sử giữ đủ hiệp', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await begin(d, 'Buổi thử'); await reps(d, 1); const w = await two(d); w.a(); await fill(d, true); await end(d); await d.has('main', '33%'); w.b(); await d.tap(/^Không nghỉ/); await reps(d, 2); await d.tap('Kết thúc buổi'); await d.has('main', 'Đã lưu vào lịch sử.'); const was = await d.db(); assert.equal(total(days(was)[0].data), 3);
  w.a(); await fill(d, false); await d.tap('Thử lại'); await d.has('.dlg', CLASH); await d.tap('Tải bản mới nhất'); await d.has('main', 'Hôm nay tập gì?'); await d.has('main', 'Lần gần nhất hôm nay'); assert.deepEqual(await d.db(), was); return d;
});
t('G7-1-05 thêm: chuyển ô thật nhanh ở B02 thì số gõ vào đúng ô đang chọn, lệnh bôi đen chậm của ô trước không giành lại', async () => {
  const d = await on({ docs: [one('wpu', 4, { kg: 8 })] }); await begin(d, 'Buổi thử'); await d.tap(/Mục tiêu.*Sửa$/); await d.tap('Khác', 0);
  assert.equal(await d.page.evaluate(() => { const f = (n) => document.querySelector(`.sheet input[aria-label="${n}"]`), raf = window.requestAnimationFrame, late = []; window.requestAnimationFrame = (g) => late.push(g); f('số kg').focus(); f('rep').focus(); window.requestAnimationFrame = raf; late[0](); return document.activeElement.ariaLabel; }), 'rep'); await d.page.keyboard.type('12'); await d.tap('Xong'); await d.has('.ln', '12 rep, 8 kg'); return d;
});
t('G7-1-05 thêm: buổi ở S08 đã có bản khác trong lịch sử thì Quay lại tập tiếp không mở bản cũ', async () => {
  const d = await on({ docs: [one('pike', 3)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await end(d); await d.has('main', 'Đã lưu vào lịch sử.'); const x = days(await d.db())[0], s2 = structuredClone(x.data); s2.fin++; s2.items[0].done.push({ ...s2.items[0].done[0], id: 'them', n: 1 }); await d.seed([{ ...x, data: s2 }]);
  await d.tap('Quay lại tập tiếp'); await d.has('main', 'Hôm nay tập gì?'); await d.has('.toast', 'vừa đổi ở cửa sổ khác'); const z = await d.db(); assert.equal(z.live, null); assert.equal(total(days(z)[0].data), 2); return d;
});
// ---------- G7-1-06: hết chỗ mà có hộp thoại hoặc bảng trượt thì không lớp nào che chữ hay nút
const SIZES = [[390, 844], [375, 667], [320, 568], [844, 390], [667, 375], [390, 844, 23], [320, 568, 23], [667, 375, 23]];
/** Chuyển động CSS chạy theo giờ thật, không theo đồng hồ giả: chờ xong rồi mới đo kích thước. */
const still = (d) => d.page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity).map((a) => a.finished)).then(() => {}));
const size = async (d, [w, h, f = 17]) => { await d.page.setViewportSize({ width: w, height: h }); await d.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', `${z}px`, 'important'); dispatchEvent(new Event('resize')); }, f); await d.pass(300); await still(d); };
/** Cuộn tới từng dòng chữ và từng nút trong sel rồi xem điểm nhìn thấy có đúng là nó không. Trả về phần không đọc hoặc không chạm được. */
const hidden = (d, sel) => d.page.evaluate((q) => {
  const box = document.querySelector(q), bad = [], over = (x, y, e) => { const t = document.elementFromPoint(x, y); return !t || !(e === t || e.contains(t) || t.contains(e)) || !box.contains(t); };
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { if (!n.data.trim()) continue; const e = n.parentElement, r = document.createRange(), step = Math.max(1, Math.floor(n.length / 40));
    for (let k = 0; k < n.length; k += step) { r.setStart(n, k); r.setEnd(n, k + 1); let b = r.getBoundingClientRect(); if (!b.width) continue; if (b.top < 0 || b.bottom > innerHeight || over(b.x + b.width / 2, b.y + b.height / 2, e)) { const sc = e.closest('.scr') ?? box, m = sc.getBoundingClientRect(); sc.scrollTop += b.top - m.top - m.height / 2; b = r.getBoundingClientRect(); } if (b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight || over(b.x + b.width / 2, b.y + b.height / 2, e)) { bad.push(`chữ: ${n.data.slice(0, 40)}`); break; } } }
  for (const e of [box, ...box.querySelectorAll('.scr')]) if (e.scrollHeight > e.clientHeight + 1 && !/auto|scroll/.test(getComputedStyle(e).overflowY)) bad.push(`không cuộn tay được: ${e.className}`);
  for (const e of box.querySelectorAll('button,input')) { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.height < 43.5 || over(r.x + r.width / 2, r.y + r.height / 2, e)) bad.push(`nút: ${e.ariaLabel ?? e.textContent}`); }
  return bad;
}, sel);
t('G7-1-06 xung đột khi hết chỗ: đọc được đủ cảnh báo và mọi hiệp chưa lưu ở mọi cỡ, tải lại giữ đúng hiệp của cửa sổ kia', async () => {
  for (const many of [2, 9]) { const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'pike', sets: 12, lo: 9, hi: 12 }])] }); await begin(d, 'Buổi thử'); await reps(d, 1); const w = await two(d); w.a(); await fill(d, true); await d.tap(/^Không nghỉ/); await reps(d, many); await d.has('.full', 'Máy không còn chỗ lưu'); w.b(); await d.tap(/^Không nghỉ/); await reps(d, 1); const was = await liveOf(d); w.a(); await fill(d, false); await d.tap('Thử lại');
    await d.has('.dlg', `Chưa lưu: ${Array(many).fill('Chống đẩy chữ V ngược 9 rep').join('; ')}.`); await d.has('.dlg', 'Máy không còn chỗ lưu'); await d.has('.dlg', 'Đóng ứng dụng lúc này sẽ mất phần chưa lưu.');
    for (const z of SIZES) { await size(d, z); assert.deepEqual(await hidden(d, '.dlg'), [], `${many} hiệp ${z}`); } assert.deepEqual(await liveOf(d), was);
    await size(d, [320, 568]); await d.tap('Tải bản mới nhất'); await open(d); await d.page.waitForSelector('.full', { state: 'detached' }); await d.has('.prog', '2/12'); assert.deepEqual(await liveOf(d), was); await shut(d, w); await d.has('.prog', '2/12'); assert.deepEqual(d.errors, []); if (many === 9) return d; await d.ctx.close(); }
});
t('G7-1-06 chỉ hết chỗ: H03, H04, B01, B02 vẫn có cảnh báo và Thử lại, không gì bị che ở mọi cỡ', async () => {
  const d = await on({ docs: ALL }), check = async (sel, n) => { for (const z of SIZES) { await size(d, z); assert.deepEqual(await hidden(d, sel), [], `${n} ${z}`); assert.equal(await d.page.locator('.full').count(), 1, n); assert.equal(await d.b('Thử lại').count(), 1, n); } await size(d, SIZES[0]); };
  await begin(d, 'Upper 1'); await fill(d, true); await reps(d, 1); await d.has('.full', 'Máy không còn chỗ lưu'); await d.tap('Danh sách'); await check('.sheet', 'B01'); await d.tap('Đóng'); await d.tap(/^Sửa hiệp 1/); await d.tap('Tăng rep', 0); const r = d.page.getByRole('textbox', { name: 'rep', exact: true }), v = await r.inputValue(); await check('.sheet', 'B02'); assert.equal(await r.inputValue(), v); await d.tap('Thử lại'); await d.has('.sheet', 'Máy không còn chỗ lưu'); assert.equal(await r.inputValue(), v); await d.tap('Hủy');
  await d.tap('Ra ngoài'); await d.tap(/^Upper 2/); await d.tap('Bắt đầu tập'); await check('.dlg', 'H04'); await d.tap('Hủy'); await d.tap('Buổi khác'); await d.tap('Tập tiếp'); await d.sleep(13 * 3600_000); await wake(d); await d.has('.dlg', H03); await check('.dlg', 'H03');
  await fill(d, false); await d.tap('Thử lại'); await d.page.waitForSelector('.full', { state: 'detached' }); await d.has('.dlg', H03); assert.equal(total(await liveOf(d).then((l) => l.s)), 1); await d.tap('Tập tiếp'); await open(d); return d;
});

phan2({ t, on, begin, reps, go, s, ALL, doneOf, total, one, two, wake });
phan3({ t, on, begin, reps, go, until, s, ALL, doneOf, total, one, two, fill });
phan4({ t, on, begin, reps, one, ALL, fill, two, wake });
phan8({ t, on });

for (const [out, env, mode] of [['dist-test', {}], ['dist-test2', { TAP_VERSION: '9.9.9' }], ['dist-test-thu', {}, 'thu']]) if (parts === 1) build(out, env, mode);
const clean = () => { for (const x of ['dist-test', 'dist-test2', 'dist-test-thu']) fs.rmSync(`${root}${x}`, { recursive: true, force: true }); };
if (jobs > 1) {
  await b.close(); await b3.close(); s.stop(); let done = 0, want = 0;
  const codes = await Promise.all(Array.from({ length: jobs }, (_, k) => new Promise((end) => { const c = spawn(process.execPath, [import.meta.filename, only], { env: { ...process.env, JOBS: '1', PART: `${k + 1}/${jobs}` } }); let out = ''; c.stdout.on('data', (x) => { out += x; }); c.stderr.pipe(process.stderr); c.on('close', (code) => { const n = /^(\d+)\/(\d+) đạt/m.exec(out); if (n) { done += +n[1]; want += +n[2]; } process.stdout.write(out); end(n ? code : 1); }); })));
  clean(); const all = cases.filter(([n]) => wanted(n)).length; console.log(`Cộng: ${done}/${all} đạt`); process.exit(codes.every((c) => c === 0) && done === all && want === all ? 0 : 1);
}
let ok = 0, all = 0, seen = 0; const start = Date.now();
for (const [name, f] of cases) {
  if (!wanted(name) || seen++ % parts !== part - 1) continue; all++;
  try { const d = await f(); if (d?.errors.length) throw new Error('lỗi trong trang: ' + d.errors.join(' | ')); if (!d?.closed) await d?.ctx.close(); ok++; console.log('ĐẠT ', name); } catch (e) { console.log('HỎNG', name, '\n     ', String(e.stack ?? e).split("\n").slice(0, 30).join('\n      ')); for (const c of [...b.contexts(), ...b3.contexts()]) await c.close(); }
}
await b.close(); await b3.close(); s.stop(); if (parts === 1) clean();
console.log(`${ok}/${all} đạt, ${Math.round((Date.now() - start) / 1000)} giây`); process.exit(ok === all ? 0 : 1);
