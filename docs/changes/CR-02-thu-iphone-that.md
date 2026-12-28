# CR-02 — Thời điểm thử R3, R4, R5, R7 trên iPhone thật

| | |
|---|---|
| Trạng thái | **Chờ duyệt** |
| Thay đổi | Cột Kiểm chứng của R3, R4, R5, R7 trong [D01 v1.2](../01-product.md) mục 8 |
| Ngày | 2026-12-28 |

- **Hiện tại:** R3 (đồng hồ khi khóa máy), R4 (âm báo ngắt nhạc), R5 (màn hình tự tắt) “thử trên iPhone thật, trước G6”. R7 (mất mạng, sửa hai nơi) “thử trước G6”.
- **Đề xuất:** R7 coi là đã thử trước G6 bằng [thử nghiệm đồng bộ](../../spikes/offline-sync/README.md) trên Chromium và Postgres. Phần Safari của R7 cùng R3, R4, R5 thử trên iPhone thật ở **cuối phần 1 của G7**, trước khi làm phần 2.

## Vì sao

- R4, R5 phụ thuộc ứng dụng **đã cài lên màn hình chính**. Trang xem thử riêng tư hiện tại không cài được và chặn giữ màn hình sáng. Muốn cài phải có một địa chỉ web, tức là chủ dự án cho phép đưa lên mạng.
- Chủ dự án đang chưa có thời gian thử.
- Phần 1 của G7 là bản đầu tiên có đủ đồng hồ, âm báo và giữ màn hình sáng thật.

## Rủi ro nếu chấp nhận

- Viết mã sản phẩm phần 1 khi chưa biết ba việc này chạy ra sao trên iPhone. Nếu hỏng thì phải sửa phần đồng hồ và âm báo. Kiến trúc lưu, đồng bộ, 3D không phụ thuộc vào kết quả này.
- Thiết kế đã có đường lui cho cả ba: đồng hồ tính từ giờ bắt đầu, mốc báo bằng đổi màu, chủ dự án có thể tăng thời gian tự khóa.
- 3D chưa đo trên iPhone. Nếu không mượt thì ảnh hưởng lớn hơn ba việc trên.

## Rủi ro nếu không chấp nhận

Dừng ở G6 tới khi chủ dự án cho phép một địa chỉ web và thử máy.

## Không đổi

Kết quả trên iPhone thật vẫn chỉ chủ dự án xác nhận được. Không phần nào ghi là đạt trên iPhone khi chưa thử. G8 vẫn cần chủ dự án.

## Nguồn

Mốc “trước G6” do AI đề xuất trong D01, không phải lời chủ dự án, nhưng nằm trong bản chủ dự án đã duyệt.
