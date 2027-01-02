# CR-02 — Thời điểm thử âm báo và giữ màn hình sáng trên iPhone thật

| | |
|---|---|
| Phiên bản | v1.4 |
| Trạng thái | **Chủ dự án quyết định ngày 29/12/2026, lùi hạn ngày 02/01/2027**. R4, R5 chưa có kết quả trên iPhone |
| Phạm vi | Chỉ đổi thời điểm kiểm chứng R4 và R5 ở [D01 v1.2 mục 8](../01-product.md#L188) |
| Căn cứ | v1.4: [lời chủ dự án](../HANDOFF.md#chủ-dự-án-lùi-hạn-thử-r4-r5-và-chọn-giao-diện-a). v1.3: [nhật ký quyết định](../APPROVALS.md#cr-02-v13) |

## Quyết định

**Hoàn tất R4 và R5 trên iPhone trước buổi tập thật đầu tiên bằng ứng dụng.** Hạn này thay hạn “muộn nhất trong G7-7” của v1.3, nên hai ca chưa có kết quả không chặn duyệt G7-5 đến G7-7. Chưa tập thật bằng ứng dụng khi hai ca chưa đạt.

- Việc chờ kết quả trên iPhone không chặn duyệt G7-1 hoặc các phần tiếp theo trước hạn trên. G7-1 được xét theo mã và 36 ca nghiệm thu trong D06B. Vẫn kiểm tra hành vi của mã, gồm âm báo, tín hiệu đổi màu và yêu cầu giữ sáng.
- Chưa cần địa chỉ thử. Không tự đưa ứng dụng lên mạng. Vẫn phải xin phép riêng khi cần địa chỉ web, tài khoản, khóa hoặc chi phí.
- Mốc này thay mốc cuối G7-1 ở CR-02 v1.2 và các ghi chú cũ trong D06, TECH-STACK, QA phần 1 và bàn giao. Giữ nguyên bằng chứng P1, P3 của prototype. Hai ca đó không thay cho R4, R5.

## Kiểm chứng trước buổi tập thật đầu tiên

Trên iPhone cài PWA, ghi mẫu máy, phiên bản iOS, bản ứng dụng, điều kiện thử và kết quả từng ca vào báo cáo QA của phần thực hiện. Kết quả ghi vào [QA phần 7](../qa/phan-7.md). Đối chiếu [QC-14](../screens/README.md#qc-14-âm-báo-và-màn-hình-sáng) và [các bước thử](../qa/phan-1.md#52-thử-trên-iphone).

| Rủi ro | Thao tác | Bằng chứng cần ghi |
|---|---|---|
| R4 | Mở nhạc, bật âm báo ở S12 rồi chạy đồng hồ nghỉ qua các mốc. Thử lại khi tắt âm báo | Nhạc có bị ngắt hay tạm dừng, âm có phát đúng lúc bật và im khi tắt. Khi không phát được, kiểm tra tín hiệu đổi màu |
| R5 | Bật giữ sáng, ở S03 lâu hơn thời gian tự khóa, chuyển ứng dụng rồi quay lại. Thử khi hệ thống từ chối nếu có thể | Màn hình có giữ sáng, ứng dụng có xin lại khi quay về và vẫn cho tập khi không được cấp quyền. Tách rõ trường hợp chưa thử |

Ghi riêng lần thử ban đầu và kết quả sau sửa. Không dùng kết quả trên Chromium thay cho thiết bị thật.

## Lịch sử

- v1.4 ngày 02/01/2027. Chủ dự án lùi hạn để làm giao diện mới trước, sau [review G7-5 v1.0](../reviews/G7-5-v1.0-r1-371a4c5b9da8.md).
- v1.3 ngày 29/12/2026. Chủ dự án dời hạn trong khi xét G7-1 v1.0.
- [v1.2](https://github.com/BinhNguyen2504/fitness/blob/3bfd455a7a5b439395e4d3eaee805d2e51766466/docs/changes/CR-02-thu-iphone-that.md) ngày 29/12/2026. Codex đã chọn A theo ủy quyền, khi đó yêu cầu thử cuối G7-1.
- [v1.1](https://github.com/BinhNguyen2504/fitness/blob/210cd399ec184432a7d09c779d93222174466897/docs/changes/CR-02-thu-iphone-that.md) chờ quyết định theo [review ban đầu](../reviews/CR-02.md).
