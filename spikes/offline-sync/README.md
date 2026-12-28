# Thử lưu trên máy, mất mạng và đồng bộ

Trả lời rủi ro R6, R7 của [D01](../../docs/01-product.md) và kiểm chứng các quy tắc đồng bộ của [D05 v1.4](../../docs/screens/README.md#qc-10-lưu-và-đồng-bộ) trước khi chốt [kiến trúc](../../docs/06-architecture.md). Đây là mã thử, không phải mã sản phẩm.

## Chạy lại

```bash
npm ci
node merge.test.mjs                                   # quy tắc trộn, không cần gì thêm
PLAYWRIGHT=$(npm root -g)/playwright node test.mjs    # hai máy, Chromium và PostgreSQL
```

Cần PostgreSQL 16. Lệnh tự dựng một cơ sở dữ liệu tạm rồi xóa, không đụng cơ sở dữ liệu có sẵn.

## Kết quả ngày 2026-12-29: 11/11 và 24/24 đạt, Chromium

| Tình huống | Kết quả |
|---|---|
| Tắt máy chủ rồi mở lại ứng dụng | Chạy, có đủ mô hình 3D |
| Ghi 5 hiệp khi mất mạng, trình duyệt bị tắt đột ngột | Còn đủ 5 hiệp |
| Máy chủ ghi xong nhưng mất trả lời, gửi lại | Không tạo bản trùng. Chromium có lúc tự gửi lại mà ứng dụng không biết, nên mã lần ghi là bắt buộc |
| Mất trả lời, rồi máy kia sửa tiếp cùng plan | Không hỏi H01 nhầm, bản mới của máy kia còn nguyên |
| Nơi lưu dữ liệu tạm dừng (503) | Vẫn ghi được, gửi sau |
| Hai máy sửa cùng plan | Báo xung đột, không tự ghi đè. Giữ cả hai thì hai máy giống nhau |
| Hai máy sửa hai hiệp của cùng buổi (S10-7) | Tự trộn, không hỏi |
| Xóa hiệp, bản cũ gửi trễ (S10-9), hoàn tác khi mất trả lời (S10-8) | Đúng quy tắc, không thừa hiệp |
| Khôi phục hiệp, máy kia sửa số với giờ muộn hơn | Còn hiệp, giữ số mới |
| Hai máy sửa hai ô của cùng bài (S07-8) | Có cả hai |
| Đổi cách tính của bài, ghi thẳng vào bảng | Cơ sở dữ liệu từ chối |
| Phiên hết hạn, sai mật khẩu, khác chủ, đứt giữa chừng (S11-4, S11-6 đến S11-9) | Không mất mục chờ, tài khoản khác không nhận dòng nào, gửi đủ, nháp và buổi dở còn |
| Nơi lưu bị làm trống | Dừng gửi lẻ. Gửi lại tất cả thì đủ, máy thứ hai tự khớp |
| Sao lưu rồi nạp vào tài khoản mới, nạp hai lần, tệp hỏng, tệp mới hơn | Đủ dữ liệu, ảnh, nháp. Không trùng. Tệp sai thì không đổi gì |
| Giao dịch ghi bị hủy, **giả lập** (S03-33) | Giữ trong bộ nhớ tạm, ghi lại được thì đủ |
| Dữ liệu từ bản ứng dụng mới hơn (QC-17) | Máy cũ không ghi đè, máy cũ vẫn ghi tại chỗ |
| Hai lần ghi cùng lúc | Lần sau chờ lần trước, lần kéo về không sót |
| Người khác, người chưa đăng nhập | Không đọc, không ghi được. Quyền do Postgres chặn |
| Bản ứng dụng mới | Chờ cho phép, không đổi giữa buổi |
| Máy mới | Lấy lại đủ dữ liệu |
| Trộn ba bản, 3.000 bộ ngẫu nhiên | Mọi thứ tự cho cùng kết quả |

Một buổi 25 hiệp chiếm 6,8 KB trong Postgres.

## Phá thử

Bỏ từng lớp bảo vệ rồi chạy lại, để chắc rằng ca thử bắt được lỗi. Làm tay ngày 2026-12-29, mã đã trả về như cũ.

| Bỏ | Ca hỏng |
|---|---|
| Phân xử khi trùng giờ sửa | Trùng giờ, bộ ngẫu nhiên |
| Số lần xóa và khôi phục, thay bằng giờ sửa | S10-9, bộ ngẫu nhiên |
| Danh sách mã lần ghi gần nhất | Mất trả lời rồi máy kia sửa tiếp |
| Kiểm tra nơi lưu trống | Nơi lưu bị làm trống |
| Chặn đổi cách tính ở bảng | S07-8, S07-10 |
| So chủ khi đăng nhập lại | S11-6 đến S11-9 |
| Khóa thứ tự khi ghi | Hai lần ghi cùng lúc |

Bộ ngẫu nhiên cũng tìm ra một lỗi thật trong bản viết đầu: bỏ bài chưa có hiệp ngay lúc trộn làm ba máy có thể ra kết quả khác nhau. Nay chỉ ẩn lúc hiển thị (`shown`).

## Chưa chứng minh

- Safari trên iPhone. Cách lưu và dọn bộ nhớ của Safari khác Chromium.
- Supabase thật. Đăng nhập được giả lập bằng một tiêu đề và danh sách tài khoản ví dụ, quy tắc phân quyền thì chạy thật trên Postgres.
- Gửi ảnh lên kho tệp. Mới thử giữ ảnh trên máy và trong tệp sao lưu.
- Máy hết chỗ thật. Lệnh giới hạn dung lượng của Chromium không có tác dụng ở môi trường thử, nên lỗi ghi được tạo bằng cách làm hỏng lệnh ghi.
- Chuyển kho trên máy từ cấu trúc cũ sang mới.
