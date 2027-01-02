// Hai ngôn ngữ (CR-05): S04-12, S05-7, S12-12, S12-13. S11-10 nằm ở auth.mjs vì cần màn đăng nhập. Từ điển kiểm ở i18n.test.ts.
import assert from 'node:assert/strict';
import { PHONE, UPPER, HISTORY } from './lib.mjs';
import { EN } from '../src/en.ts';

const VI = /[À-ÖØ-öø-ɏḀ-ỿ]/;
/** Nhãn tiếng Anh của một câu trong mã. */
const E = (k, ...v) => { const w = EN[k]; if (!w) throw new Error(`không có bản tiếng Anh: ${k}`); return typeof w === 'function' ? w(...v) : w.replace(/\{(\d)\}/g, (_, n) => String(v[+n])); };
const re = (k) => new RegExp(`^${E(k, '@').split('@')[0].trim()}`);
/** Chữ tiếng Việt còn lại trên màn, kể cả nhãn đọc, gợi ý trong ô và chữ thay ảnh. Bỏ qua chữ người dùng tự viết và tên ở ngôn ngữ kia. */
const left = (d) => d.page.evaluate((src) => {
  const VI = new RegExp(src), out = [], mine = (e) => e?.closest('.langs, .lang, .gdr .alt');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (VI.test(n.data) && !mine(n.parentElement) && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) out.push(n.data.trim()); }
  for (const e of document.querySelectorAll('[aria-label], [placeholder], [alt], [title], [aria-valuetext]')) for (const a of ['aria-label', 'placeholder', 'alt', 'title', 'aria-valuetext']) { const t = e.getAttribute(a); if (t && VI.test(t) && !mine(e)) out.push(`${a}: ${t}`); }
  for (const e of document.querySelectorAll('input')) if (VI.test(e.value)) out.push(`ô: ${e.value}`);
  return out;
}, VI.source);
const wide = (d) => d.page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.sheet, .dlg, .scr')].map((e) => e.scrollWidth - e.clientWidth)].filter((x) => x > 0));
const english = async (d) => { await d.tap(/^Cài đặt/); await d.tap('English'); await d.page.waitForFunction(() => document.documentElement.lang === 'en'); };

export default function ({ t, on }) {
  const walk = async (d, name) => {
    const clean = async (n) => { await d.pass(100); assert.deepEqual(await left(d), [], `${name} ${n}`); assert.deepEqual(await wide(d), [], `${name} ${n} tràn ngang`); };
    const row = (n) => d.page.locator('.er1', { hasText: n }).first(), home = () => d.tap(E('Tập'));
    await english(d); assert.equal(await d.page.title(), 'Train'); await clean('S12'); await d.tap(E('Quay lại')); await clean('S01');
    await d.tap(E('Thư viện')); await clean('S05'); await d.tap(/^Weighted Pull-ups/); await clean('S04'); await d.tap(E('Kết quả')); await clean('S04 Kết quả'); await d.tap(E('Quay lại'));
    await d.tap(E('Thêm bài')); await clean('S07'); await d.tap(E('Hủy')); await home();
    await d.tap(E('Tạo buổi mới')); await d.tap(E('Lưu')); await clean('S06 buổi mới'); await d.tap(E('Hủy')); await d.tap(/^Upper 1/); await clean('S02'); await d.tap(E('Sửa')); await clean('S06'); await row('Weighted Pull-ups').click(); await clean('S06 mở một bài'); await d.tap(E('Thêm bài')); await clean('thêm bài ở S06'); await d.tap(d.page.locator('.pick .grip button')); await d.tap(E('Hủy'));
    await d.tap(E('Bắt đầu tập')); await d.page.waitForSelector('.tap'); await clean('S03a'); await d.tap(re('Xong hiệp {0}')); await clean('S03b'); await d.tap(E('Bắt đầu nghỉ')); await d.sleep(20_000); await clean('S03c');
    await d.tap(E('Danh sách')); await clean('B01'); await d.tap(E('Đổi bài')); await clean('B01b'); await row('L-Sit Dips').click(); await d.tap(E('Thay bài')); await clean('B03 thay bài'); await d.tap(/^Ring Dips/); await d.tap(E('Xong')); await d.tap(E('Danh sách')); await clean('B01 đã thay'); await d.tap(/^Passive Hang/); await clean('S03e');
    await d.tap(E('Ra ngoài')); await clean('S01 đang tập dở'); await d.tap(/^Upper 2/); await d.tap(E('Bắt đầu tập')); await clean('H04'); await d.tap(re('Tiếp tục {0}'));
    await d.tap(E('Danh sách')); await d.tap(E('Kết thúc buổi')); await d.page.waitForSelector('.fin'); await clean('S08'); await d.tap(d.page.locator('button.go'));
    await d.tap(E('Lịch sử')); await clean('S09'); await d.page.locator('.past').first().click(); await clean('S10'); await d.tap(E('Xóa buổi')); await clean('H xóa buổi'); await d.tap(E('Giữ lại')); return d;
  };
  t('S12-13 Tiếng Anh: đi qua mọi màn hình, không còn chữ Việt, không tràn ngang', async () => walk(await on({ docs: [...UPPER, ...HISTORY] }), '390'));
  t('S12-13 Tiếng Anh ở màn 320 px: không còn chữ Việt, không tràn ngang', async () => walk(await on({ docs: [...UPPER, ...HISTORY], opt: { ...PHONE, viewport: { width: 320, height: 568 } } }), '320'));

  t('S12-12 Đổi sang English giữa buổi: đúng hiệp, đồng hồ nghỉ chạy tiếp, mở lại vẫn tiếng Anh', async () => {
    const d = await on({ docs: UPPER }); await d.tap(/^Upper 1/); await d.tap('Bắt đầu tập'); await d.page.waitForSelector('.tap'); await d.tap(/^Xong hiệp/); await d.tap('Bắt đầu nghỉ'); const before = (await d.db()).live;
    await d.tap('Ra ngoài'); await english(d); await d.tap(E('Quay lại')); await d.tap(E('Tập tiếp')); await d.sleep(10_000); await d.pass(300);
    const clock = async () => Number((await d.page.locator('.rest').first().innerText()).match(/(\d+):(\d\d)/).slice(1).reduce((a, x) => a * 60 + +x, 0)), a = await clock(); await d.sleep(5000); await d.pass(300); const b = await clock(); assert.ok(Math.abs(Math.abs(b - a) - 5) <= 2, `${a} ${b}`);
    const after = (await d.db()).live; assert.deepEqual(after.s.items.map((i) => i.done), before.s.items.map((i) => i.done)); assert.deepEqual(await left(d), []);
    await d.reopen(); assert.equal(await d.page.evaluate(() => document.documentElement.lang), 'en'); assert.deepEqual(await left(d), []); await d.tap(E('Ra ngoài')); await d.tap(/^Settings/); await d.tap('Tiếng Việt'); await d.has('main', 'Cài đặt'); return d;
  });
  t('S04-12 Hướng dẫn theo ngôn ngữ đang chọn, tên kia nhỏ bên dưới', async () => {
    const d = await on({ docs: UPPER }), head = () => d.page.locator('.gdr h1').innerText(), alt = () => d.page.locator('.gdr .alt').innerText(); await d.tap('Thư viện'); await d.tap(/^Hít xà đeo tạ/); await d.has('.gdr', 'Chuẩn bị'); assert.equal(await head(), 'Hít xà đeo tạ'); assert.equal(await alt(), 'Weighted Pull-ups');
    await d.tap('Quay lại'); await d.tap('Tập'); await english(d); await d.tap(E('Quay lại')); await d.tap(E('Thư viện')); await d.tap(/^Weighted Pull-ups/); await d.has('.gdr', E('Chuẩn bị')); assert.equal(await head(), 'Weighted Pull-ups'); assert.equal(await alt(), 'Hít xà đeo tạ'); assert.deepEqual(await left(d), []); return d;
  });
  t('S05-7 Tìm bằng tên ở ngôn ngữ nào cũng ra, không cần dấu', async () => {
    const d = await on({ docs: UPPER }); await d.tap('Thư viện'); for (const q of ['pull up', 'hit xa']) { await d.page.getByRole('searchbox').fill(q); await d.pass(300); assert.ok(await d.b(/^Hít xà Xà đơn/).count() || await d.b(/^Hít xà(?! đeo| cung)/).count(), q); } return d;
  });
  t('CR-05 Chữ người dùng tự gõ giữ nguyên, tên nhóm có sẵn hiện theo ngôn ngữ mà không ghi lại vào plan', async () => {
    const d = await on({ docs: UPPER }), before = await d.plan(UPPER[0].id); await english(d); await d.tap(E('Quay lại')); await d.tap(/^Upper 1/); await d.has('main', 'Warm-up'); await d.tap(E('Sửa')); await d.page.getByLabel(E('Tên buổi'), { exact: true }).fill('Ngày đẩy'); await d.tap(E('Lưu')); await d.has('main', 'Ngày đẩy');
    const after = await d.plan(UPPER[0].id); assert.equal(after.name, 'Ngày đẩy'); assert.deepEqual(after.items.map((i) => i.sec), before.items.map((i) => i.sec)); return d;
  });
}
