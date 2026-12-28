# D06B — Kế hoạch triển khai

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Nháp**, trình sau khi G5 được duyệt |
| Ngày | 2026-12-28 |
| Căn cứ | [Kiến trúc](06-architecture.md), [truy vết](05-traceability.md) |

## 1. Nguyên tắc

- Mỗi phần dùng được từ đầu đến cuối, có kiểm thử và ghi kết quả ở `docs/qa/`.
- Sang phần sau khi phần trước được duyệt.
- Mã sản phẩm nằm ở `app/`, viết mới. Không đổi tên `prototype/` thành sản phẩm. Được chép lại quy tắc và chuyển động 3D đã thử, kèm kiểm thử.
- Dữ liệu trong repository chỉ là ví dụ.

## 2. Các phần

| Phần | Làm được gì khi xong | Màn hình | Yêu cầu | Cần chủ dự án |
|---|---|---|---|---|
| **1. Tập trọn một buổi** | Mở Upper 1, tập, nghỉ, bài tính giây, đổi bên, hoàn tác, kết thúc. Dữ liệu trên máy, mở lại không mất, chạy khi mất mạng | S01, S02, S03, S08 phần cơ bản | YC-02, YC-05 đến YC-13, YC-18, YC-26, YC-27, YC-30, phần chạy trên máy của YC-31 | Thử máy thật |
| **2. Hướng dẫn và 3D** | Xem 3D sáu bài, hướng dẫn đủ, thư viện, kết quả từng bài | S04, S05 | YC-04, YC-09, YC-14 đến YC-17 | Nhìn mô hình có dễ chịu không |
| **3. Soạn buổi và đổi bài** | Soạn trên máy tính và iPhone, đổi bài khi tập, lưu vào plan, thêm và sửa bài | S06, S07, B01b, B03, S08 đủ | YC-01, YC-03, YC-21 đến YC-24, YC-28, YC-29, YC-32, YC-33 | |
| **4. Lịch sử và tiến bộ** | Lịch, hay bỏ, xem lại, sửa, xóa, tiến bộ | S09, S10, S08 | YC-19, YC-20, LS-01 đến LS-05 | |
| **5. Đồng bộ và sao lưu** | Đăng nhập, hai thiết bị, xung đột, sao lưu, nạp lại | S11, S12, H01 | YC-25, YC-31, YC-34 | **Tạo project Supabase, tài khoản, tắt đăng ký** |
| **6. Đủ 3D Upper 1** | Skin The Cat, xoay vai, dang vai, đẩy vai có 3D | S03, S04 | YC-14 đến YC-16 | **Trả lời O-01, O-02** |
| **7. Lên Vercel** | Cài được lên iPhone từ địa chỉ riêng | | RB-03, G8 | **Cho phép công khai, nối Vercel** |

Phần 1 đến 4 không cần tài khoản nào, trừ địa chỉ web để thử máy ở cuối phần 1 nếu chọn A ở CR-02. Phần 5 viết và thử trước với Postgres trên máy, chỉ bước nối thật mới chờ. Phần 6 có thể chen vào bất cứ lúc nào khi có câu trả lời.

## 3. Cách nghiệm thu mỗi phần

1. Ghi danh sách mã yêu cầu và màn hình trước khi viết.
2. Kiểm thử quy tắc, toàn ứng dụng, ảnh so với mockup.
3. Ghi `docs/qa/phan-N.md`: đã chạy gì, kết quả, sai lệch, chưa thử gì.
4. Codex review độc lập và duyệt từng phần theo [phạm vi ủy quyền](APPROVALS.md). Kết quả máy thật luôn để riêng, chờ chủ dự án.
5. Không sửa đặc tả cho khớp với lỗi. Muốn đổi thì viết `docs/changes/`.

## 4. Tiêu chí 3D, chốt trước khi đo

| Đo trên iPhone thật | Đạt khi |
|---|---|
| Từ lúc mở S03 tới khi thấy hình tĩnh | Dưới 0,5 giây |
| Từ lúc mở S03 tới khi 3D chạy, đã tải trước | Dưới 2 giây |
| Độ mượt khi xoay | Từ 30 hình mỗi giây |
| Mở và đóng S04 mười lần | Không lỗi, không tự tải lại trang |
| Một buổi thật | Không nóng khó chịu, chủ dự án tự đánh giá |

## 5. Việc của chủ dự án

Làm được bất cứ lúc nào, càng sớm càng tốt vì có thể đổi hướng 3D:

1. Thử bản bấm được theo [danh sách P1 đến P6](04-prototype.md#4-việc-cần-thử-trên-iphone-thật), cho biết mẫu iPhone và phiên bản iOS.
2. Trả lời O-01 và O-02 ở [bảng truy vết](05-traceability.md#6-còn-mở).

Trước phần 5: tạo project Supabase miễn phí, tạo một tài khoản đăng nhập, tắt đăng ký mới. Hướng dẫn từng bước sẽ có khi tới phần đó. Trước phần 7: cho phép đưa ứng dụng lên địa chỉ công khai.

## 6. Quyết định chặn triển khai

| Mã | Cần gì từ chủ dự án | Chặn gì |
|---|---|---|
| R3, 3D | Kết quả P1 và P3 trên iPhone thật | Đóng G6, tức là toàn bộ phần 1 trở đi |
| [CR-02](changes/CR-02-thu-iphone-that.md) | Chọn A hoặc B cho âm báo và giữ màn hình sáng | Đóng G6. Chọn A thì cuối phần 1 cần thêm một địa chỉ web để thử |
| O-01, O-02 | Hình giải phẫu, tư thế và dụng cụ | Phần 6 |
