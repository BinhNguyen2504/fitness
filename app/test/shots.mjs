// Chụp màn hình để so với mockup, 3D vẽ thật: node test/shots.mjs <thư mục>
import fs from 'node:fs';
import { GL, HISTORY, OWN, PHONE, UPPER, chromium, device, serve } from './lib.mjs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const s = await serve(new URL('../dist', import.meta.url).pathname), b = await chromium.launch({ args: GL }), docs = [...UPPER, ...HISTORY, ...OWN];
const run = async (tag, opt, big) => {
  const d = await device(b, s.url, { docs, opt, gl3d: true }), shot = async (n) => { await d.pass(400); await d.page.screenshot({ animations: 'disabled', path: `${out}/${tag}${n}.png` }); };
  if (big) { await d.page.addStyleTag({ content: `html{font-size:${big}px!important}` }).catch(() => {}); await d.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', `${z}px`, 'important'); dispatchEvent(new Event('resize')); }, big); }
  await shot('S01'); if (opt.viewport.width >= 960) { await d.tap(/^Upper 1/); await shot('S02'); await d.tap('Buổi khác'); await d.tap('Thư viện'); await shot('S05'); await d.tap(/^Weighted Pull/); await d.see3d(); await shot('S04'); await d.tap('Kết quả'); await shot('S04-ket-qua'); await d.tap('Quay lại'); await d.tap('Cài đặt'); await shot('S12'); return d.ctx.close(); }
  await d.tap(/^Upper 1/); await shot('S02'); await d.tap('Bắt đầu tập'); await shot('S03-chua-3d');
  const set = async (n) => { for (let k = 0; k < n; k++) { await d.tap(/^Xong hiệp/); if (k < n - 1) await d.tap('Bắt đầu nghỉ'); } };
  await set(3); await d.tap(/^Không nghỉ/); await set(1); await d.tap(/^Không nghỉ/); await set(1); await d.tap(/^Không nghỉ/); await set(1); await d.tap(/^Không nghỉ/); await set(4); await d.tap(/^Không nghỉ/); await set(3); await d.tap(/^Không nghỉ/);
  await d.see3d(); await set(1); await d.tap(/^Không nghỉ/); await shot('S03a'); await d.tap(/^Xong hiệp/); await shot('S03b'); await d.tap('Bắt đầu nghỉ'); await d.sleep(47_000); await shot('S03c'); await d.sleep(48_000); await shot('S03c-toi-moc'); await d.tap('Hướng dẫn'); await d.see3d(); await shot('S04-dang-tap'); await d.tap(/^Về hiệp/);
  await d.tap(/Mục tiêu.*Sửa$/); await shot('B02'); await d.tap('Hủy'); await d.tap('Danh sách'); await shot('B01'); await d.tap('Đóng');
  await d.tap('Ra ngoài'); await shot('S01-do'); await d.tap(/^Upper 2/); await d.tap('Bắt đầu tập'); await shot('H04'); await d.tap(/^Tiếp tục/);
  await set(2); await d.tap('Bắt đầu nghỉ'); await d.sleep(33_000); await shot('S03d'); await d.tap(/Mục tiêu.*Sửa$/); await shot('B02-doi-ben'); await d.tap('Hủy'); await set(3); await d.tap(/^Không nghỉ/); await set(3); await d.tap('Bắt đầu nghỉ'); await d.sleep(20_000); await shot('S03d-bai-giay');
  await d.tap('Bắt đầu'); await d.sleep(2500); await shot('S03e2'); await d.sleep(10_000); await shot('S03e3'); await d.sleep(25_000); await shot('S03e3-du'); await d.tap('Dừng'); await d.tap('Bắt đầu nghỉ'); await d.tap('Bắt đầu'); await d.sleep(20_000); await d.tap('Dừng'); await shot('S03-het'); await d.tap('Kết thúc buổi'); await shot('S08'); await d.tap('Xong'); await d.tap('Cài đặt'); await shot('S12'); await d.tap('Quay lại');
  await d.tap('Thư viện'); await shot('S05'); for (const [n, x] of [['Weighted Pull', ''], ['Archer', '-archer'], ['Passive', '-hang'], ['L-Sit', '-dips'], ['Pike', '-pike'], ['Tricep', '-tricep'], ['Back|Tuck Back', '-chua-3d']]) { await d.tap(new RegExp(`^(${n})`)); if (x !== '-chua-3d') await d.see3d(); await shot(`S04${x}`); if (!x) { await d.tap('Kết quả'); await shot('S04-ket-qua'); } await d.tap('Quay lại'); }
  await d.ctx.close();
};
await run('', PHONE); await run('nho-', { ...PHONE, viewport: { width: 375, height: 667 } }); await run('ngang-', { ...PHONE, viewport: { width: 844, height: 390 } }); await run('ngang-nho-', { ...PHONE, viewport: { width: 667, height: 375 } }); await run('may-tinh-', { viewport: { width: 1440, height: 900 } }); await run('chu-lon-', PHONE, 23);
await b.close(); s.stop();
