# S05 — Thư viện

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Tìm nhanh một bài để tra cứu |
| Yêu cầu | YC-04, YC-17, YC-32 |
| Mockup | [iPhone](../../design/g3/v1.1/S05-thu-vien.webp), [máy tính](../../design/g3/v1.1/D-S05.webp) |
| Trong bản thử | Thẻ Thư viện |

## Điều hướng
- **Vào:** thẻ Thư viện. **Đi:** chạm bài → S04, Thêm bài → S07.
- **Giữ:** từ khóa, bộ lọc, vị trí cuộn khi quay lại từ S04.

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** hàng lọc nhóm cơ là năm hình cơ thể tròn có tên. Chưa lọc và chưa gõ tìm thì bài xếp thành từng hàng theo nhóm, vuốt ngang, mỗi hàng ghi số bài, Bài của tôi ở cuối. Có lọc hoặc đang tìm thì thành lưới hai cột. Thẻ bài có hình, tên và nhãn 3D. Xem [ảnh](../../design/cr-04/4-thu-vien.webp).

Tiêu đề và Thêm bài, ô tìm, hàng lọc, danh sách. Máy tính: danh sách nhiều cột từ 300 px. Ô tìm và hàng lọc cuộn cùng trang.

## Thành phần
| Thành phần | Quy tắc |
|---|---|
| Ô tìm | Tìm trong tên. Không phân biệt hoa thường và **dấu tiếng Việt**: “day vai” tìm ra “Đẩy tạ qua đầu” nhờ tên cũ “Đẩy vai”. Bỏ gạch nối: “pull up” tìm ra “Pull-ups”. Lọc ngay khi gõ |
| Lọc nhóm | Lưng, Vai, Ngực, Tay, Bụng. Chọn một, chạm lại để bỏ |
| Có 3D | Bật hoặc tắt |
| Dụng cụ | Mọi dụng cụ, Xà đơn, Xà kép, Vòng treo, Tạ đơn, Đai tạ, Không dụng cụ |
| Dòng bài | Hình nhỏ, tên, “Lưng, xà đơn, có 3D”. Bài tự thêm: “Bài của tôi” |

Các bộ lọc và ô tìm kết hợp với nhau. Trong mỗi hàng và trong lưới, bài xếp theo tên của ngôn ngữ đang chọn. Ô tìm nhận cả tên tiếng Việt và tên tiếng Anh ([CR-05](../changes/CR-05-hai-ngon-ngu.md)). Mỗi biến thể là một dòng riêng.

## Tương tác
Chạm bài mở S04. Không có thao tác đổi dữ liệu.

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Không có kết quả | “Không có bài nào khớp.” và Xóa bộ lọc |
| Mất mạng | Như thường. Ảnh bài tự thêm chưa tải thì để khung trống |

## Khả năng sử dụng
QC-11. Bộ lọc đọc trạng thái đã chọn. Sau khi lọc đọc “6 bài”.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S05-1 | Thư viện mẫu | Gõ “dips” | Nhúng vòng treo, Nhúng xà kép chữ L, Nhúng xà kép đeo tạ |
| S05-2 | Thư viện mẫu | Gõ “day vai” | Có Đẩy tạ qua đầu |
| S05-3 | Bật Có 3D | Xem danh sách | Chỉ bài có 3D |
| S05-4 | Chọn Vai và Tạ đơn | Mở một bài rồi quay lại | Bộ lọc còn nguyên |
| S05-5 | Vừa thêm bài của tôi | Mở thư viện | Có bài đó, chọn được khi soạn buổi |
| S05-6 | Chưa lọc, chưa gõ tìm | Mở thư viện, rồi chạm Vai, rồi chạm Vai lần nữa | Các hàng theo nhóm. Lưới chỉ có bài tập vai. Trở lại các hàng |
| S05-7 | Đang dùng tiếng Việt | Gõ “pull up”, rồi “hit xa” | Cả hai lần đều có Hít xà |
