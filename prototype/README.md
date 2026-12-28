# Bản thử bấm được

Độc lập với sản phẩm. Dữ liệu là ví dụ. Tài liệu: [docs/04-prototype.md](../docs/04-prototype.md).

| Lệnh | Việc |
|---|---|
| `node build.mjs` | Gộp thành `dist/index.html` |
| `node tools/test.mjs` | Bấm thử các kịch bản |
| `node tools/gesture.mjs` | Thử xoay 3D và cuộn trang |
| `node tools/frame.mjs` | Thử trong khung bị hạn chế |
| `node tools/shots.mjs <thư mục> [lọc]` | Chụp mockup |

Cần `npm ci` trong `spikes/3d-body` và Playwright. Tham số trên địa chỉ: `?moi` dữ liệu mới, `?khoa0` bỏ khóa chạm 1 giây, `?loi3d` giả lỗi 3D, `?iphone` ép bố cục điện thoại.

Mô hình cơ thể: xem [ghi công](../design/ATTRIBUTION.md).
