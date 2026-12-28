# CR-02 — Thời điểm thử âm báo và giữ màn hình sáng trên iPhone thật

| | |
|---|---|
| Phiên bản | v1.1 |
| Trạng thái | **Chờ chủ dự án**. Agent review kết luận [ngoài phạm vi ủy quyền](../reviews/CR-02.md) |
| Thay đổi | Cột Kiểm chứng của R4, R5 trong [D01 v1.2](../01-product.md) mục 8 |
| Ngày | 2026-12-28 |

## Hiện tại

D01 yêu cầu thử R3 (đồng hồ khi khóa máy), R4 (âm báo cùng nhạc), R5 (màn hình tự tắt) trên iPhone thật **trước G6**.

| Việc | Thử được ngay không | Xử lý |
|---|---|---|
| R3, và 3D có mượt không | Được, bằng P1 và P3 ở [D04](../04-prototype.md#4-việc-cần-thử-trên-iphone-thật) | **Giữ nguyên trước G6** |
| R4, R5 | Không. Cần ứng dụng cài lên màn hình chính, tức là cần một địa chỉ web | Chủ dự án chọn A hoặc B |
| R7 | Đã thử trên Chromium và Postgres, [14/14](../../spikes/offline-sync/README.md). Safari chưa chứng minh | Không thuộc CR này |

## Hai lựa chọn cho R4, R5

- **A.** Cho bắt đầu viết phần 1, thử hai việc này ở cuối phần 1. Lúc đó cần cho phép một địa chỉ web để thử.
- **B.** Cho phép một địa chỉ web thử ngay bây giờ. Thử xong mới viết mã.

AI nghiêng về A nếu R3 và 3D cho kết quả tốt. Hai việc này đã có đường lui: mốc nghỉ báo bằng đổi màu, và có thể tăng thời gian tự khóa của iPhone.

**Rủi ro của A:** nếu hỏng thì phải sửa phần âm báo và giữ sáng màn hình đã viết. Lưu, đồng bộ và 3D không phụ thuộc vào hai việc này.

## Nếu chưa chọn

G6 chưa đóng, chưa tạo mã sản phẩm.
