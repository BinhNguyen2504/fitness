# CR-02 — Thời điểm thử âm báo và giữ màn hình sáng trên iPhone thật

| | |
|---|---|
| Phiên bản | v1.2 |
| Trạng thái | **Đã chọn A** ngày 29/12/2026. Codex quyết định theo ủy quyền riêng của chủ dự án |
| Phạm vi | Chỉ đổi thời điểm kiểm chứng R4 và R5 ở [D01 v1.2 mục 8](../01-product.md#L188) |
| Căn cứ | Sau [review G6 v1.3 vòng 3](../reviews/G6-v1.3-r3-7216e7c49225.md), chủ dự án giao Codex quyết định mục 3 về CR-02 |

## Quyết định

**Thử R4 và R5 trên iPhone thật ở cuối G7-1, trước khi duyệt phần 1.** Mốc cũ là trước khi đóng G6. G7-1 chỉ bắt đầu khi G6 được duyệt. P1 (3D) và P3 (đồng hồ nghỉ sau khi khóa máy) vẫn cần kết quả trước khi đóng G6.

Phần 1 có màn hình tập, đồng hồ nghỉ và cài đặt âm báo, giữ sáng. Thử trên chính bản này cho phép kiểm tra cả hành vi khi quay lại ứng dụng. Nếu có lỗi, phải xử lý ngay trong phần 1. Phương án B cần một địa chỉ thử sớm hơn để thử trước G6.

Cần xin phép riêng trước khi đưa bản thử lên địa chỉ web để cài PWA. Quyết định này chỉ đổi mốc thử, chưa cho phép công khai, tạo tài khoản hay phát sinh chi phí.

## Nghiệm thu cuối G7-1

Trên iPhone cài PWA, ghi mẫu máy, phiên bản iOS, điều kiện thử và kết quả từng ca vào báo cáo QA phần 1. Đối chiếu [QC-14](../screens/README.md#qc-14-âm-báo-và-màn-hình-sáng).

| Rủi ro | Thao tác | Bằng chứng cần ghi |
|---|---|---|
| R4 | Mở nhạc, bật âm báo ở S12 rồi chạy đồng hồ nghỉ qua các mốc. Thử lại khi tắt âm báo | Nhạc có bị ngắt hay tạm dừng, âm có phát đúng lúc bật và im khi tắt. Khi không phát được, kiểm tra tín hiệu đổi màu |
| R5 | Bật giữ sáng, ở S03 lâu hơn thời gian tự khóa, chuyển ứng dụng rồi quay lại. Thử khi hệ thống từ chối nếu có thể | Màn hình có giữ sáng, ứng dụng có xin lại khi quay về và vẫn cho tập khi không được cấp quyền. Tách rõ trường hợp chưa thử |

Ghi riêng lần thử ban đầu và kết quả sau sửa. Không dùng kết quả trên Chromium thay cho thiết bị thật.

## Lịch sử

[Bản v1.1](https://github.com/BinhNguyen2504/fitness/blob/210cd399ec184432a7d09c779d93222174466897/docs/changes/CR-02-thu-iphone-that.md) chờ chủ dự án theo [review ban đầu](../reviews/CR-02.md). Ủy quyền mới chỉ áp dụng cho lựa chọn A hoặc B của CR-02.
