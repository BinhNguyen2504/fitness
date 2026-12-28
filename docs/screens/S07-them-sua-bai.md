# S07 — Thêm hoặc sửa bài

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.1, Chờ duyệt |
| Mục đích | Thêm bài thư viện chưa có, và sửa hướng dẫn theo cách hiểu của mình |
| Yêu cầu | YC-32, YC-33, QT-17 |
| Mockup | [Thêm bài](../../design/g3/v1.1/S07-them-bai.webp), [sửa bài có sẵn](../../design/g3/v1.1/S07-sua-bai.webp) |
| Trong bản thử | Thư viện, Thêm bài. Hướng dẫn, Sửa |

## Điều hướng
- **Vào:** Thêm bài ở S05, Sửa hoặc Thêm hướng dẫn ở S04. Không vào được khi đang mở S04 từ S03.
- **Hủy:** về màn hình trước, có thay đổi thì hỏi “Bỏ các thay đổi?” như S06.
- **Lưu:** bài mới → S04 của bài đó. Sửa → S04, “Đã lưu hướng dẫn.”

## Bố cục
Một cột, rộng tối đa 640 px trên máy tính. Hủy và Lưu cố định ở đầu. Bài có sẵn chỉ có phần chữ, vì tên, cách tính, cơ và 3D là cố định.

## Thành phần
| Trường | Áp dụng | Quy tắc |
|---|---|---|
| Tên bài | Bài tự thêm | Bắt buộc, tối đa 60 ký tự. Trùng tên bài khác thì nhắc “Đã có bài tên này.” nhưng vẫn lưu được |
| Tính theo | Bài tự thêm | Số rep (mặc định) hoặc Giây |
| Tập từng bên | Bài tự thêm | Không (mặc định), Có |
| Tạ hoặc dây | Bài tự thêm | Không (mặc định), Mỗi tay, Đeo, Dây trợ lực |
| Nhóm | Bài tự thêm | Một trong năm nhóm của S05, mặc định Lưng |
| Hai lưu ý khi tập | Mọi bài | Hai ô, mỗi ô tối đa 32 ký tự, hiện số ký tự còn lại |
| Lỗi cần tránh, Vùng cẩn thận, Chuẩn bị, Chuyển động, Cảm nhận | Mọi bài | Chữ thường, mỗi mục tối đa 1.000 ký tự. Lỗi cần tránh: mỗi dòng một lỗi, cách sửa viết sau dấu hai chấm |
| Ảnh | Bài tự thêm | Tối đa 4 ảnh. Máy thu nhỏ về cạnh dài 1.600 px và bỏ vị trí chụp trước khi lưu |

**Khóa sau khi đã tập:** Tính theo, Tập từng bên và Tạ hoặc dây không đổi được khi bài đã có trong lịch sử, vì số cũ sẽ sai nghĩa. Ghi “Bài đã có lịch sử nên không đổi được cách tính. Cần cách tính khác thì thêm bài mới.”

## Tương tác
| Hành động | Phản hồi | Dữ liệu | Hoàn tác |
|---|---|---|---|
| Lưu bài mới | S04 của bài | Tạo bài với mã mới | Xóa bài |
| Lưu bản sửa bài có sẵn | S04 | Lưu riêng thành bản sửa, bản gốc giữ nguyên | Khôi phục bản gốc |
| Khôi phục bản gốc | Hỏi “Bỏ phần bạn đã sửa?” Giữ phần đã sửa, Khôi phục | Xóa bản sửa | Không |
| Xóa bài, chỉ bài tự thêm | Đang có trong plan: “Bài này đang có trong Upper 1. Bỏ khỏi buổi trước khi xóa.” Không có: hỏi lại | Bài ẩn khỏi thư viện, lịch sử vẫn giữ tên và số | Không |
| Thêm ảnh | Hiện ngay từ máy | Ảnh xếp hàng gửi | Bỏ ảnh |

Bài có sẵn được cập nhật từ source code: phần chưa sửa theo bản mới, phần đã sửa giữ nguyên.

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Thiếu tên | “Đặt tên cho bài trước khi lưu.” |
| Ảnh hỏng hoặc không phải ảnh | “Không đọc được ảnh này. Chọn ảnh khác.” |
| Mất mạng | Lưu được trên máy, gửi sau |

## Khả năng sử dụng
QC-11. Mọi ô có nhãn hiện sẵn, không chỉ chữ gợi ý. Lỗi hiện cạnh ô và được đọc lên.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S07-1 | Thư viện chưa có bài | Thêm bài tính giây, có ảnh | Chọn được khi soạn, ghi hiệp theo giây, có lịch sử riêng |
| S07-2 | Pike Push-ups bản gốc | Sửa một lưu ý, vào tập | S03 hiện câu đã sửa. Khôi phục thì về câu cũ |
| S07-3 | Bài tự thêm đã tập một lần | Mở sửa | Tính theo bị khóa, có lý do |
| S07-4 | Bài tự thêm đang có trong Upper 1 | Xóa | Không xóa, nêu tên buổi |
| S07-6 | Ảnh 4,5 MB | Thêm vào bài, tập 2 hiệp, mở lại | Bài, ảnh và 2 hiệp còn đủ |
| S07-5 | Ảnh chụp có vị trí | Thêm ảnh | Ảnh đã lưu không còn thông tin vị trí |
