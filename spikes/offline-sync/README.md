# Thử lưu trên máy, mất mạng và đồng bộ

Trả lời rủi ro R6, R7 của [D01](../../docs/01-product.md) trước khi chốt [kiến trúc](../../docs/06-architecture.md). Đây là mã thử, không phải mã sản phẩm.

## Chạy lại

```bash
npm install && PLAYWRIGHT=$(npm root -g)/playwright node test.mjs
```

Cần PostgreSQL 16. Lệnh tự dựng một cơ sở dữ liệu tạm rồi xóa, không đụng cơ sở dữ liệu có sẵn.

## Kết quả ngày 2026-12-28: 14/14 đạt, Chromium

| Tình huống | Kết quả |
|---|---|
| Tắt máy chủ rồi mở lại ứng dụng | Chạy, có đủ mô hình 3D |
| Ghi 5 hiệp khi mất mạng, trình duyệt bị tắt đột ngột | Còn đủ 5 hiệp |
| Máy chủ ghi xong nhưng mất trả lời, gửi lại | Không tạo bản trùng |
| Nơi lưu dữ liệu tạm dừng (503) | Vẫn ghi được, gửi sau |
| Hai máy sửa cùng plan | Báo xung đột, không tự ghi đè. Giữ cả hai thì hai máy giống nhau |
| Xóa ở một máy | Lan sang máy kia, không sống lại |
| Sửa tiếp trong lúc đang gửi | Không mất |
| Người khác, người chưa đăng nhập | Không đọc, không ghi được. Quyền do Postgres chặn |
| Bản ứng dụng mới | Chờ cho phép, không đổi giữa buổi |
| Máy mới | Lấy lại đủ dữ liệu |

## Chưa chứng minh

- Safari trên iPhone. Cách lưu và dọn bộ nhớ của Safari khác Chromium.
- Supabase thật. Phần đăng nhập được giả lập bằng một tiêu đề, quy tắc phân quyền thì chạy thật trên Postgres.
