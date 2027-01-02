# S02 — Xem buổi

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Thấy cả buổi trước khi tập, xem trước từng bài, bắt đầu |
| Yêu cầu | YC-02, YC-04, YC-23 |
| Mockup | [iPhone](../../design/g3/v1.1/S02-xem-buoi.webp), [máy tính](../../design/g3/v1.1/D-S02.webp), [H04](../../design/g3/v1.1/H04-dang-do.webp) |
| Trong bản thử | S01, chạm một buổi |

## Điều hướng
- **Vào:** S01. **Quay lại:** “Buổi khác” về S01.
- **Đi:** chạm bài → S04. Sửa → S06. Bắt đầu tập → S03, và nút lùi từ S03 về S01.

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** nền mang màu của buổi, có hình cơ thể tô mọi cơ chính của buổi. Xem [ảnh](../../design/cr-04/1-tap.webp).

Đầu trang: Buổi khác, Sửa. Rồi tên buổi, “10 bài, 25 hiệp”, danh sách bài theo nhóm. Nút Bắt đầu tập cố định ở đáy, danh sách cuộn phía sau. Máy tính: thay nút bằng “Mở ứng dụng trên iPhone để tập buổi này.”

## Thành phần
| Thành phần | Giá trị |
|---|---|
| Tiêu đề nhóm | Tên nhóm, hiện khi khác nhóm của bài phía trên |
| Dòng bài | Hình nhỏ, tên, “4 hiệp, 6–8 rep, 8 kg”. Bài đổi bên thêm “mỗi bên”, theo QC-03, QC-04 |
| Bắt đầu tập | Bật khi buổi có ít nhất một bài |

## Tương tác
| Hành động | Điều kiện | Phản hồi | Dữ liệu | Hoàn tác, lặp |
|---|---|---|---|---|
| Bắt đầu tập | Không có buổi dở | S03 ở bài đầu, hiệp 1 | Tạo buổi, **chép** nguyên danh sách từ plan (QT-11), lưu giờ bắt đầu | QC-01. Bắt đầu nhầm: kết thúc khi chưa ghi hiệp thì không lưu |
| Bắt đầu tập | Đang dở buổi khác | Mở H04 | Chưa đổi | |
| Bắt đầu tập | Đang dở chính buổi này | Mở H04 | Chưa đổi | |

**H04:** “Bạn đang tập dở Upper 1”, “Đã xong 15/25 hiệp.”
1. Tiếp tục Upper 1 (an toàn) → S03 của buổi cũ.
2. “Lưu Upper 1 ở 60%, bắt đầu Upper 2”. Buổi cũ vào lịch sử với giờ kết thúc là giờ của hiệp cuối, như H03, có thay đổi thì câu hỏi lưu plan hiện ở S01 (A3). Buổi cũ chưa ghi hiệp nào thì nút là “Bỏ Upper 1, bắt đầu Upper 2”. Đang dở chính Upper 1 thì nhãn là “Lưu Upper 1 ở 60%, bắt đầu Upper 1”, và buổi mới là một buổi riêng, bắt đầu từ hiệp 1.
3. Hủy.

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Buổi rỗng, do bài cuối bị bỏ ở máy khác | “Buổi này chưa có bài.” và Sửa. Ẩn Bắt đầu tập |
| Buổi vừa bị xóa ở máy khác | Về S01, “Upper 2 đã được xóa trên thiết bị khác.” |
| Mất mạng | Như bình thường |

## Khả năng sử dụng
QC-11. Chữ lớn: dòng bài cao lên, nút ở đáy không che bài cuối.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S02-1 | Upper 1 theo phụ lục A | Mở S02 | 10 bài, 4 nhóm, đúng thứ tự gốc, Skin The Cat đứng đầu |
| S02-2 | Plan sửa trên máy tính sau khi đã bắt đầu tập | Tiếp tục tập | Danh sách đang tập không đổi |
| S02-3 | Đang dở Upper 1 có hiệp đã ghi | Bắt đầu Upper 2, chọn lưu Upper 1 | Lịch sử có Upper 1 với phần trăm thật, S03 mở Upper 2 |
| S02-5 | Đang dở Upper 1, 15/25 hiệp | Mở Upper 1, Bắt đầu tập, chọn lưu và bắt đầu | Lịch sử có một buổi 60%, S03 ở bài đầu, 0/25 hiệp |
| S02-4 | Cửa sổ 1440 px | Mở S02 | Không có Bắt đầu tập |
