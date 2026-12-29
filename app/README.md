# Ứng dụng Tập

Mã sản phẩm, viết mới từ G7-1. Kiến trúc: [D06A](../docs/06-architecture.md). Kết quả kiểm thử từng phần: [docs/qa](../docs/qa/phan-1.md).

| Lệnh | Việc |
|---|---|
| `npm ci` | Cài. Cần Node từ 22.18 |
| `npm run dev` | Chạy khi viết mã |
| `npm run build` | Bản thật vào `dist/`, không có sẵn buổi nào |
| `npm run build:thu` | Bản chạy thử vào `dist-thu/`, có sẵn Upper 1 là dữ liệu mẫu |
| `npm test` | Quy tắc của buổi tập, trộn dữ liệu và kiểm tra tệp sao lưu |
| `npm run test:e2e` | Dựng rồi bấm thử trên Chromium. Thêm chuỗi để lọc: `node test/e2e.mjs S03-5` |
| `node test/shots.mjs <thư mục>` | Chụp màn hình từ `dist/` để so với mockup |

Kiểm thử trình duyệt cần Playwright và Chromium. Không cài chung thì đặt `PLAYWRIGHT` là đường dẫn gói.

| Tệp | Trách nhiệm |
|---|---|
| `src/rules.ts` | Quy tắc của buổi tập. Hàm thuần, không đọc giờ hay kho |
| `src/app.ts` | Trạng thái, hành động, khóa chạm, điều hướng. Mọi thay đổi ghi xuống máy xong mới đổi màn hình |
| `src/store.ts` | IndexedDB, bộ nhớ tạm khi không ghi được, chặn cửa sổ cũ ghi đè buổi đang tập |
| `src/data/merge.js`, `check.js` | Chép nguyên từ [spikes/offline-sync](../spikes/offline-sync/), đã duyệt ở G6. Không sửa riêng |
| `src/update.ts`, `src/sw.js` | Tải trước, chạy khi mất mạng, thay bản mới |
| `src/device.ts` | Âm báo, giữ màn hình sáng |
| `src/ui/` | Màn hình |
| `src/exercises/` | Thư viện bài, mỗi bài một tệp. `draft` là chưa soạn hướng dẫn |

Hình cơ thể trong `src/assets/img` theo CC BY-SA 4.0, xem [ghi công](../spikes/3d-body/ATTRIBUTION.md). Chữ Archivo theo [SIL OFL 1.1](public/OFL.txt).
