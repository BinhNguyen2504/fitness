# S09 — Lịch sử

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.2, Nháp |
| Mục đích | Thấy mình đã tập đều chưa, bài nào hay bỏ, và mở lại một buổi |
| Yêu cầu | YC-19, LS-02, LS-03 |
| Mockup | [iPhone](../../design/g3/v1.1/S09-lich-su.webp), [máy tính](../../design/g3/v1.1/D-S09.webp) |
| Trong bản thử | Thẻ Lịch sử |

## Điều hướng
Vào từ thẻ Lịch sử. Chạm ngày có buổi hoặc một dòng → S10. Quay lại giữ đúng tháng và vị trí cuộn.

## Bố cục
Tháng đang xem với nút tháng trước, tháng sau. Lịch bắt đầu từ thứ Hai. Hai số: Tuần này, Tháng này. Các buổi đã tập trong tháng, mới nhất trước. Hay bỏ. Máy tính: lịch bên trái, danh sách bên phải.

## Thành phần
| Thành phần | Quy tắc |
|---|---|
| Ngày có buổi | Ô trắng. Hôm nay có viền. Ngày có hai buổi có số 2 nhỏ |
| Tuần này | Số buổi từ thứ Hai tới hôm nay. Luôn là tuần hiện tại |
| Tháng này | Số buổi của tháng đang xem |
| Dòng buổi | “Thứ Tư, 23/12”, tên buổi, phần trăm, số phút |
| Hay bỏ | Xét 10 buổi gần nhất. Tối đa 3 bài có số lần không ghi hiệp nào từ 2 trở lên: “Passive Hang, bỏ 3 trong 6 buổi”. Mẫu số là số buổi có bài đó. Bài có nhiều mục trong buổi thì chỉ tính là bỏ khi không mục nào có hiệp |

“Bỏ” là bài có trong danh sách buổi, không ghi hiệp nào và không được thay bằng bài khác.

## Tương tác
| Hành động | Điều kiện | Phản hồi |
|---|---|---|
| Tháng trước | Còn buổi ở trước tháng đang xem | Đổi tháng. Hết thì nút mờ, đọc “Không có buổi nào trước đó” |
| Tháng sau | Chưa phải tháng hiện tại | Đổi tháng |
| Chạm ngày có hai buổi | | Cuộn tới các dòng của ngày đó |

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Chưa có buổi nào | “Chưa có buổi tập nào. Buổi đầu tiên sẽ hiện ở đây.” |
| Tháng không có buổi | Lịch trống và “Tháng này không có buổi nào.” |
| Có buổi chờ gửi | Dòng buổi thêm “Chờ gửi” |
| Không có bài hay bỏ | Ẩn cả mục |

## Khả năng sử dụng
QC-11. Ngày có buổi đọc “23 tháng 12, Upper 1, 100 phần trăm”. Ngày trống không nhận tiêu điểm. Ô ngày cao từ 44 px.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S09-1 | 12 buổi mẫu | Mở Lịch sử | Đúng ngày, đúng số tuần này và tháng này |
| S09-2 | Tập xong khi mất mạng | Mở Lịch sử trên iPhone, rồi có mạng, mở trên máy tính | iPhone thấy ngay, máy tính thấy sau khi gửi |
| S09-3 | Bài bị thay bằng bài khác | Xem Hay bỏ | Bài bị thay không tính là bỏ |
| S09-4 | Hai buổi trong một ngày | Chạm ngày đó | Thấy cả hai để chọn |
| S09-5 | Bắt đầu 23:50, kết thúc 0:40 | Xem lịch | Ở ngày bắt đầu |
| S09-6 | WPU có hai mục trong buổi, chỉ tập một mục | Xem Hay bỏ | Buổi đó không tính là bỏ WPU |
