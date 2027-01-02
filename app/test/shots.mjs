// Chụp màn hình để so với mockup, 3D vẽ thật: node test/shots.mjs <thư mục>. Thêm số 3 ở cuối thì chỉ chụp màn hình của phần 3.
import fs from 'node:fs';
import { GL, HISTORY, OWN, PHONE, UPPER, chromium, device, serve } from './lib.mjs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const s = await serve(new URL('../dist', import.meta.url).pathname), b = await chromium.launch({ args: GL }), docs = [...UPPER, ...HISTORY, ...OWN];
if (process.argv[3] === '4') {
  for (const [width, height, big] of [[390,844], [320,568], [844,390], [960,700], [1440,900], [390,844,26]]) {
    const d = await device(b, s.url, { docs, opt: { viewport: { width, height } } });
    const shot = async name => {
      await d.pass(300);
      await d.page.evaluate(() => document.fonts.ready);
      await d.page.screenshot({ path: `${out}/${name}-${width}${big ? '-lon' : ''}.png` });
    };
    if (big) await d.page.evaluate(v => { document.documentElement.style.fontSize = v + 'px'; dispatchEvent(new Event('resize')); }, big);
    await d.tap('Lịch sử'); await shot('S09');
    await d.tap(/^23 tháng/); await shot('S10');
    await d.tap('Xóa buổi'); await shot('H05');
    if (width === 390 && !big) {
      await d.page.keyboard.press('Escape'); await d.tap('Lịch sử'); await d.tap('Tập');
      await d.tap(/^Upper 1/); await d.tap('Bắt đầu tập'); await d.tap('Danh sách'); await d.tap(/^Weighted/);
      await d.tap(d.page.locator('.line')); await d.tap('Tăng rep'); await d.tap('Xong'); await d.tap(/^Xong hiệp/);
      await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await shot('S08');
    }
    await d.ctx.close();
  }
  await b.close(); s.stop(); process.exit(0);
}
const run = async (tag, opt, big) => {
  const d = await device(b, s.url, { docs, opt, gl3d: true }), shot = async (n) => { await d.pass(400); await d.page.screenshot({ animations: 'disabled', path: `${out}/${tag}${n}.png` }); };
  if (big) { await d.page.addStyleTag({ content: `html{font-size:${big}px!important}` }).catch(() => {}); await d.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', `${z}px`, 'important'); dispatchEvent(new Event('resize')); }, big); }
  await shot('S01'); if (opt.viewport.width >= 960) { await d.tap(/^Upper 1/); await shot('S02'); await d.tap('Buổi khác'); await d.tap('Thư viện'); await shot('S05'); await d.tap(/^Hít xà đeo tạ/); await d.see3d(); await shot('S04'); await d.tap('Kết quả'); await shot('S04-ket-qua'); await d.tap('Quay lại'); await d.tap('Cài đặt'); await shot('S12'); return d.ctx.close(); }
  await d.tap(/^Upper 1/); await shot('S02'); await d.tap('Bắt đầu tập'); await shot('S03-chua-3d');
  const set = async (n) => { for (let k = 0; k < n; k++) { await d.tap(/^Xong hiệp/); if (k < n - 1) await d.tap('Bắt đầu nghỉ'); } };
  await set(3); await d.tap(/^Không nghỉ/); await set(1); await d.tap(/^Không nghỉ/); await set(1); await d.tap(/^Không nghỉ/); await set(1); await d.tap(/^Không nghỉ/); await set(4); await d.tap(/^Không nghỉ/); await set(3); await d.tap(/^Không nghỉ/);
  await d.see3d(); await set(1); await d.tap(/^Không nghỉ/); await shot('S03a'); await d.tap(/^Xong hiệp/); await shot('S03b'); await d.tap('Bắt đầu nghỉ'); await d.sleep(47_000); await shot('S03c'); await d.sleep(48_000); await shot('S03c-toi-moc'); await d.tap('Hướng dẫn'); await d.see3d(); await shot('S04-dang-tap'); await d.tap(/^Về hiệp/);
  await d.tap(/Mục tiêu.*Sửa$/); await shot('B02'); await d.tap('Hủy'); await d.tap('Danh sách'); await shot('B01'); await d.tap('Đóng');
  await d.tap('Ra ngoài'); await shot('S01-do'); await d.tap(/^Upper 2/); await d.tap('Bắt đầu tập'); await shot('H04'); await d.tap(/^Tiếp tục/);
  await set(2); await d.tap('Bắt đầu nghỉ'); await d.sleep(33_000); await shot('S03d'); await d.tap(/Mục tiêu.*Sửa$/); await shot('B02-doi-ben'); await d.tap('Hủy'); await set(3); await d.tap(/^Không nghỉ/); await set(3); await d.tap('Bắt đầu nghỉ'); await d.sleep(20_000); await shot('S03d-bai-giay');
  await d.tap('Bắt đầu'); await d.sleep(2500); await shot('S03e2'); await d.sleep(10_000); await shot('S03e3'); await d.sleep(25_000); await shot('S03e3-du'); await d.tap('Dừng'); await d.tap('Bắt đầu nghỉ'); await d.tap('Bắt đầu'); await d.sleep(20_000); await d.tap('Dừng'); await shot('S03-het'); await d.tap('Kết thúc buổi'); await shot('S08'); await d.tap('Xong'); await d.tap('Cài đặt'); await shot('S12'); await d.tap('Quay lại');
  await d.tap('Thư viện'); await shot('S05'); for (const [n, x] of [['Hít xà đeo tạ', ''], ['Hít xà cung thủ', '-archer'], ['Treo xà thả lỏng', '-hang'], ['Nhúng xà kép chữ L', '-dips'], ['Chống đẩy chữ V ngược', '-pike'], ['Duỗi tay sau', '-tricep'], ['Back|Tuck Back', '-chua-3d']]) { await d.tap(new RegExp(`^(${n})`)); if (x !== '-chua-3d') await d.see3d(); await shot(`S04${x}`); if (!x) { await d.tap('Kết quả'); await shot('S04-ket-qua'); } await d.tap('Quay lại'); }
  await d.ctx.close();
};
/** Phần 3: soạn buổi, đổi bài, bài tự thêm. Tràn ngang thì báo. */
const run3 = async (tag, opt, big) => {
  const d = await device(b, s.url, { docs, opt }), size = () => (big ? d.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', `${z}px`, 'important'); dispatchEvent(new Event('resize')); }, big) : null);
  const shot = async (n) => { await size(); await d.pass(400); await d.page.screenshot({ animations: 'disabled', path: `${out}/${tag}${n}.png` }); const w = await d.page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.sheet, .dlg, .scr')].map((e) => e.scrollWidth - e.clientWidth)]); if (w.some((x) => x > 0)) console.log('TRÀN NGANG', tag, n, w); };
  const row = (n) => d.page.locator('.er1', { hasText: n }).first(), quit = async () => { await d.tap('Hủy'); await d.tap('Bỏ thay đổi'); };
  if (opt.viewport.width >= 960 && opt.viewport.height > 500) { await shot('S01'); await d.tap('Sửa Upper 1'); await shot('S06'); await row('Hít xà đeo tạ').click(); await shot('S06-mo'); await d.tap('Hủy'); await d.tap('Thư viện'); await d.tap('Thêm bài'); await shot('S07-them'); return d.ctx.close(); }
  await d.tap('Tạo buổi mới'); await d.tap('Lưu'); await shot('S06-moi'); await d.tap('Hủy'); await d.tap(/^Upper 1/); await d.tap('Sửa'); await shot('S06'); await row('Hít xà đeo tạ').click(); await shot('S06-mo'); await d.tap('Thêm bài'); await shot('B03-soan'); await d.tap(d.page.locator('.pick .grip button')); await d.tap(/^Tăng Số hiệp/); await d.tap('Hủy'); await shot('S06-huy'); await d.tap('Bỏ thay đổi'); await d.tap('Buổi khác');
  await d.tap('Thư viện'); await d.tap('Thêm bài'); await d.page.getByLabel('Tên bài', { exact: true }).fill('Ring Dips'); await shot('S07-them'); await quit(); await d.tap(/^Chống đẩy chữ V/); await d.tap('Sửa'); await d.page.getByLabel('Lưu ý khi tập, dòng 1').fill('Đầu xuống trước'); await d.tap('Lưu'); await d.tap('Sửa'); await d.pass(4500); await shot('S07-sua'); await d.tap('Hủy'); await d.tap('Quay lại'); await d.tap('Tập'); await d.tap('Cài đặt'); await d.page.evaluate(() => scrollTo(0, 260)); await shot('S12'); await d.tap('Quay lại');
  await d.tap(/^Upper 1/); await d.tap('Bắt đầu tập'); await d.tap(/^Xong hiệp/); await d.tap('Danh sách'); await d.tap(/^Nhúng xà kép chữ L/); await d.tap(/^Xong hiệp/); await d.tap('Danh sách'); await shot('B01'); await d.tap('Đổi bài'); await shot('B01b'); await row('Nhúng xà kép chữ L').click(); await shot('B01b-mo'); await d.tap('Thay bài'); await shot('B03'); await d.tap(/^Ring Dips/); await d.tap('Xong'); await d.tap('Danh sách'); await shot('B01-da-thay'); await d.tap('Đóng');
  await d.tap('Ra ngoài'); await d.tap(/^Upper 1 [0-9]/); await d.tap('Sửa'); await row('Treo xà thả lỏng').click(); await d.tap('Bỏ khỏi buổi'); await d.tap('Lưu'); await d.tap('Buổi khác'); await d.tap('Tập tiếp'); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await shot('S08'); await d.tap('Lưu vào plan'); await d.tap('Xong, lưu vào plan'); await shot('H01'); await d.page.reload(); await d.page.waitForSelector('.card'); await shot('S01-hoi'); await d.ctx.close();
};
if (process.argv[3] === '3') { await Promise.all([run3('', PHONE), run3('nho-', { ...PHONE, viewport: { width: 320, height: 568 } }), run3('lon-', PHONE, 26), run3('ngang-', { ...PHONE, viewport: { width: 844, height: 390 } }), run3('may-tinh-', { viewport: { width: 1440, height: 900 } }), run3('hep-', { viewport: { width: 960, height: 700 } })]); await b.close(); s.stop(); process.exit(0); }
await run('', PHONE); await run('nho-', { ...PHONE, viewport: { width: 375, height: 667 } }); await run('ngang-', { ...PHONE, viewport: { width: 844, height: 390 } }); await run('ngang-nho-', { ...PHONE, viewport: { width: 667, height: 375 } }); await run('may-tinh-', { viewport: { width: 1440, height: 900 } }); await run('chu-lon-', PHONE, 23);
await b.close(); s.stop();
