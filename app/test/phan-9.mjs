// Năm lỗi của review G7-5 v1.1 (F-022 đến F-026). Viết cùng bản sửa, chạy ở giai đoạn chất lượng (CR-06).
import assert from 'node:assert/strict';
import { PHONE, UPPER, plan, session } from './lib.mjs';

const at = (width, height) => ({ ...PHONE, viewport: { width, height } });
const size = (d, v) => d.page.evaluate((v) => { document.documentElement.style.fontSize = `${v}px`; dispatchEvent(new Event('resize')); }, v);
/** Nút chính nằm trọn trong màn, không bị gì che, không chữ nào tràn ngang hay đè lên nhau. */
const reach = (d) => d.page.evaluate(() => {
  const t = document.querySelector('.tap'), g = t.querySelector('.go'), r = g.getBoundingClientRect(), box = (e) => e.getBoundingClientRect();
  const open = [.1, .5, .9].every((k) => g.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height * k))) && r.top >= 0 && r.bottom <= innerHeight + 1;
  const wide = [...t.querySelectorAll('*')].filter((e) => box(e).width && (box(e).right > innerWidth + 1 || box(e).left < -1) && !e.closest('.slot, .row, .steps')).map((e) => e.className || e.tagName);
  const kids = [...t.querySelectorAll('.pan > :not(.act, .how)')].map((e) => [e.className, box(e)]), over = kids.flatMap(([a, p], n) => kids.slice(n + 1).filter(([, q]) => p.top < q.bottom - 2 && q.top < p.bottom - 2 && p.left < q.right && q.left < p.right).map(([b]) => `${a} × ${b}`));
  return { open, wide, over };
});

export default function ({ t, on }) {
  for (const [w, h] of [[320, 568], [667, 375], [390, 844]]) for (const en of [false, true]) t(`G7-5-03 Chữ lớn ở ${w}×${h}, ${en ? 'tiếng Anh' : 'tiếng Việt'}: nút chính của S03 luôn chạm được`, async () => {
    const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'skin-the-cat', sets: 10, lo: 6, hi: 8, r1: 90, r2: 120 }]), plan('g', 'Buổi giây', [{ ex: 'front-lever', sets: 3, lo: 10, hi: 20 }])], opt: at(w, h) });
    const go = () => d.tap(d.page.locator('.tap .go, .dock .go').first()), check = async (n) => { for (const v of [17, 24, 28, 34]) { await size(d, v); await d.pass(200); assert.deepEqual(await reach(d), { open: true, wide: [], over: [] }, `${n}, ${v} px`); } await size(d, 17); await d.pass(100); };
    if (en) { await d.tap(/^Cài đặt/); await d.tap('English'); await d.tap('Back'); }
    await d.tap(/^Buổi thử/); await go(); await d.page.waitForSelector('.tap'); await check('ghi hiệp'); await go(); await d.pass(1200); await check('vừa xong'); await go(); await d.pass(1200); await check('đang nghỉ');
    await d.tap(en ? 'Leave' : 'Ra ngoài'); return d;
  });
  t('G7-5-03 Chữ lớn, bài tính giây ở 320×568: nút Bắt đầu luôn chạm được', async () => {
    const d = await on({ docs: [plan('g', 'Buổi giây', [{ ex: 'front-lever', sets: 3, lo: 10, hi: 20 }])], opt: at(320, 568) }); await d.tap(/^Buổi giây/); await d.tap('Bắt đầu tập'); await d.page.waitForSelector('.tap');
    for (const v of [17, 24, 28, 34]) { await size(d, v); await d.pass(200); assert.deepEqual(await reach(d), { open: true, wide: [], over: [] }, `${v} px`); } return d;
  });
  t('G7-5-04 Nhóm tự đặt tên “Lưng” vẫn là “Lưng” ở tiếng Anh, trong S02 và S06', async () => {
    const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'pull-up', sec: 'Lưng', sets: 2, lo: 6, hi: 8 }, { ex: 'push-up', sec: 'Push up', sets: 2, lo: 6, hi: 8 }])] }); await d.tap(/^Cài đặt/); await d.tap('English'); await d.tap('Back'); await d.tap(/^Buổi thử/);
    assert.deepEqual(await d.page.locator('h2.grp').allInnerTexts(), ['Lưng', 'Push']); await d.tap('Edit'); assert.deepEqual(await d.page.locator('.grpin').evaluateAll((l) => l.map((e) => e.value)), ['Lưng', 'Push']); return d;
  });
  t('G7-5-05 Biểu đồ: 1, 50, 100 rep đúng tỉ lệ, tám ngày ở 320 px tiếng Anh không đè nhau', async () => {
    const x = (n, r) => session(`s${n}`, 'u1', 'Upper 1', `2026-12-${n}`, 30, [['push-up', [{ r }]]]), d = await on({ docs: [1, 50, 100, 20, 30, 40, 60, 100].map((r, n) => x(11 + n, r)), opt: at(320, 568) });
    await d.tap(/^Cài đặt/); await d.tap('English'); await d.tap('Back'); await d.tap('Library'); await d.tap(/^Push-ups/); await d.tap('Results');
    const h = await d.page.locator('.trend i').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height)); assert.ok(Math.abs(h[0] / h[2] - 0.01) < 0.01 && Math.abs(h[1] / h[2] - 0.5) < 0.02, h.join());
    const s = await d.page.locator('.trend small').evaluateAll((l) => l.filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right]; })); assert.ok(s.length >= 4 && s.every(([l], n) => !n || l >= s[n - 1][1]), JSON.stringify(s)); return d;
  });
  t('G7-5-06 Tập dở Chủ nhật, thứ Hai kết thúc: S08 ghi tuần trước', async () => {
    const d = await on({ docs: [UPPER[0], session('a', UPPER[0].id, 'Upper 1', '2026-12-22', 30, [['push-up', [{ r: 9 }]]])], now: '2026-12-27T22:00:00+07:00' });
    await d.tap(/^Upper 1/); await d.tap('Bắt đầu tập'); await d.page.waitForSelector('.tap'); await d.tap(/^Xong hiệp/); await d.sleep(3 * 36e5); await d.pass(300); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.has('main', 'Buổi thứ 2 trong tuần trước'); return d;
  });
  t('G7-5-07 Có buổi để tập mà chưa tập lần nào: S01 vẫn có dải bảy ngày. Chưa có buổi nào thì không', async () => {
    const d = await on({ docs: UPPER }); assert.equal(await d.page.locator('.week > span').count(), 7); await d.ctx.close(); const e = await on({ docs: [] }); assert.equal(await e.page.locator('.week').count(), 0); return e;
  });
}
