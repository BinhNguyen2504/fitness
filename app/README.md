# Ứng dụng Tập

Mã sản phẩm, viết mới từ G7-1. Kiến trúc: [D06A](../docs/06-architecture.md). Kết quả kiểm thử từng phần: [phần 1](../docs/qa/phan-1.md), [phần 2](../docs/qa/phan-2.md), [phần 3](../docs/qa/phan-3.md), [phần 4](../docs/qa/phan-4.md), [phần 5](../docs/qa/phan-5.md), [phần 6](../docs/qa/phan-6.md).

| Lệnh | Việc |
|---|---|
| `npm ci` | Cài. Cần Node từ 22.18 |
| `npm run dev` | Chạy khi viết mã |
| `npm run build` | Bản cục bộ vào `dist/`, không có sẵn buổi nào |
| `npm run build:thu` | Bản chạy thử vào `dist-thu/`, có sẵn Upper 1 là dữ liệu mẫu |
| `npm run build:connected` | Bản kết nối Supabase vào `dist/`, mở S11 khi máy chưa đăng nhập |
| `node test/auth.mjs` | Kiểm tra đăng nhập và đăng xuất trên Chromium với dịch vụ giả |
| `npm test` | Quy tắc của buổi tập, trộn dữ liệu và kiểm tra tệp sao lưu |
| `node test/sync.mjs` | Đồng bộ trên Chromium với Postgres thật chạy `supabase/schema.sql`, đăng nhập và Data API giả lập. Gồm cả các ca hai máy ở `test/phan-5.mjs`. Cần PostgreSQL 16 trở lên ở `/usr/lib/postgresql`. Thêm chuỗi để lọc, `JOBS=4` để chạy song song |
| `npm run test:e2e` | Dựng rồi bấm thử trên Chromium. Thêm chuỗi để lọc: `node test/e2e.mjs S03-5`. Đặt `JOBS=4` để chạy song song |
| `node test/fuzz.mjs một 250` | Chuỗi thao tác ngẫu nhiên trên ứng dụng và kho thật, khoảng hai phút. `hai` là hai cửa sổ, số thứ ba là hạt giống. Chạy khi đổi cách trộn hoặc ghi buổi tập |
| `node test/shots.mjs <thư mục>` | Chụp màn hình từ `dist/` để so với mockup, 3D vẽ thật bằng phần mềm nên mất vài phút. Thêm `3` hoặc `4` ở cuối để chỉ chụp phần tương ứng |

Ca của phần 2 đến 4 ở `test/phan-2.mjs`, `test/phan-3.mjs`, `test/phan-4.mjs`. S07-9 đi hết tới S10 trong `test/phan-3.mjs`. Ca có `gl3d` vẽ 3D thật, ca khác tắt WebGL nên cũng là thử đường dự phòng dùng ảnh.

Kiểm thử trình duyệt dùng Playwright ở phiên bản cố định trong `package.json`. Lần đầu chạy `npx playwright install chromium` để tải Chromium đúng bản. Muốn dùng gói Playwright khác thì đặt `PLAYWRIGHT` là đường dẫn gói.

Bản kết nối lấy `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` từ môi trường dựng hoặc `.env.connected.local`. Dùng URL HTTPS của project Supabase và khóa công khai bắt đầu bằng `sb_publishable_`. Bản này tách kho với bản cục bộ. Ca thử đăng nhập tự đặt URL và khóa giả.

| Tệp | Trách nhiệm |
|---|---|
| `src/rules.ts` | Quy tắc của buổi tập. Hàm thuần, không đọc giờ hay kho |
| `src/app.ts` | Trạng thái, hành động, khóa chạm, điều hướng. Mọi thay đổi ghi xuống máy xong mới đổi màn hình |
| `src/plan.ts`, `src/today.ts` | Hàm thuần: soạn plan, so hai bản plan, đổi bài trong buổi đang tập |
| `src/plans.ts` | Hành động của phần 3: S06, S07, đổi bài, lưu vào plan, H01 |
| `src/history.ts`, `src/records.ts` | Tiến bộ, Hay bỏ, sửa và xóa trong lịch sử, khôi phục đúng mã hiệp |
| `src/photo.ts` | Thu nhỏ ảnh, bỏ vị trí chụp, đọc ảnh từ kho |
| `src/store.ts` | IndexedDB, bộ nhớ tạm khi không ghi được, chặn cửa sổ cũ ghi đè buổi đang tập |
| `src/data/merge.js`, `check.js` | Chép nguyên từ [spikes/offline-sync](../spikes/offline-sync/), đã duyệt ở G6. Không sửa riêng |
| `src/update.ts`, `src/sw.js` | Tải trước, chạy khi mất mạng, thay bản mới |
| `src/device.ts` | Âm báo, giữ màn hình sáng |
| `src/model.ts` | Khung 3D duy nhất: màn hình nào cần thì mượn, tải chậm, lỗi, Thử lại, dựng lại khi hệ thống thu hồi bộ nhớ đồ họa |
| `src/three/` | Mã 3D, tải riêng. `rig.js` chép nguyên từ [spikes/3d-body](../spikes/3d-body/). `moves.js` cũng từ đó, đã sửa nhiều tư thế và thêm năm động tác, xem [QA phần 2](../docs/qa/phan-2.md) và [phần 6](../docs/qa/phan-6.md) |
| `supabase/schema.sql` | Cơ sở dữ liệu, chạy một lần trên project Supabase mới. Chép từ bản thử, thu lại quyền cấp sẵn. `src/remote.ts` gọi ba hàm của nó |
| `src/sync.ts`, `src/remote.ts`, `src/sync-words.ts` | Gửi và kéo dữ liệu, gọi Data API, chữ của mục Đồng bộ ở S12 |
| `src/backup.ts`, `src/backup-words.ts`, `src/ui/DataPanel.tsx` | Tạo, kiểm tra, nạp bản sao lưu. Ghi tệp đã giữ hộ những gì để cho đăng xuất |
| `supabase/photos.sql` | Kho ảnh riêng của từng tài khoản. Chạy một lần sau `schema.sql` |
| `vercel.json` | Vercel dựng bản chạy thử. Root Directory của project phải là `app` |
| `src/ui/` | Màn hình |
| `src/exercises/` | Thư viện bài, mỗi bài một tệp, chữ tiếng Việt và khối `en`. Lúc dựng có kiểm tra đủ hướng dẫn ở hai ngôn ngữ, ảnh, chuyển động |
| `src/i18n.ts`, `en.ts` | Hai ngôn ngữ (CR-05). Mọi chữ trên màn hình viết bằng tiếng Việt trong `tr()`, bản tiếng Anh ở `en.ts`. `test/i18n.test.ts` báo hỏng khi quên bọc hoặc thiếu bản dịch |

Mọi ảnh trong `src/assets/img` và `body-muscles.json` dựng từ chính mô hình và động tác của ứng dụng bằng `node tools/images.mjs`. Chạy lại sau khi đổi `moves.js`, mô hình hoặc màu. Mô hình dựng bằng [tools/skin](tools/skin/README.md). Thêm hoặc sửa chuyển động của một bài: skill `build-exercise-3d`, đo bằng `node tools/pose/check.mjs <động tác>`.

Mô hình `src/assets/body-skin.glb` và hình cơ thể trong `src/assets/img` theo CC BY-SA 4.0, xem [ghi công](../spikes/3d-body/ATTRIBUTION.md). Chữ Archivo theo [SIL OFL 1.1](public/OFL.txt). React, three.js, meshoptimizer: MIT, xem [licenses.txt](public/licenses.txt).
