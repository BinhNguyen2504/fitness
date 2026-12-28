# S11 — Đăng nhập

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.3, Chờ duyệt |
| Mục đích | Chỉ chủ dự án xem được dữ liệu của mình, đăng nhập một lần trên mỗi máy |
| Yêu cầu | YC-34 |
| Mockup | [Đăng nhập](../../design/g5/v1.1/S11-dang-nhap.webp). Thay mockup G3, vì G3 vẽ trước khi chọn cách đăng nhập |
| Trong bản thử | Cài đặt, Đăng xuất. Chỉ có giao diện |

## Điều hướng
Hiện khi máy chưa từng đăng nhập hoặc đã đăng xuất. Thành công → S01. Không có đường sang màn hình khác, không có đăng ký.

## Bố cục
Tên ứng dụng, “Đăng nhập một lần trên máy này để thấy plan và lịch sử của bạn.”, email, mật khẩu, nút Đăng nhập, một câu “Ứng dụng này chỉ có một tài khoản.” Một cột, tối đa 420 px trên máy tính.

## Thành phần và tương tác
| Thành phần | Quy tắc |
|---|---|
| Email | Bàn phím email, cho trình quản lý mật khẩu tự điền |
| Mật khẩu | Ẩn, có nút Hiện. Cho phép dán và tự điền |
| Đăng nhập | Bật khi cả hai ô có chữ. Khi chờ ghi “Đang đăng nhập”, không nhận chạm thêm |

Phiên đăng nhập tự gia hạn. **Hết hạn lúc mất mạng hoặc đang tập không đẩy ra S11:** ứng dụng vẫn dùng dữ liệu trên máy, S12 ghi “Cần đăng nhập lại để đồng bộ”.

**Quên mật khẩu:** không có nút trong ứng dụng. Chủ dự án đặt lại ở trang quản trị của nơi lưu dữ liệu. Dữ liệu trên máy và trên tài khoản không mất.

Dùng email và mật khẩu, lý do ở [D06](../06-architecture.md). Nếu G6 đổi cách thì cập nhật tệp này và mockup.

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Sai thông tin | “Email hoặc mật khẩu chưa đúng.” Không nói sai ô nào. Email giữ lại |
| Thử quá nhiều lần | “Thử lại sau ít phút.” |
| Mất mạng | “Cần có mạng để đăng nhập.” và Thử lại |
| Dịch vụ đang tạm dừng | “Chưa kết nối được nơi lưu dữ liệu. Dữ liệu của bạn chưa mất.” |

## Khả năng sử dụng
QC-11. Lỗi được đọc lên và tiêu điểm về ô mật khẩu. Enter để gửi.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S11-1 | Trình duyệt chưa đăng nhập | Mở địa chỉ ứng dụng | Chỉ thấy S11, không tải plan hay lịch sử |
| S11-2 | Không có khóa đăng nhập | Gọi thẳng nơi lưu dữ liệu | Không đọc được dòng nào |
| S11-3 | Đã đăng nhập | Đóng, mở lại hôm sau | Vào thẳng S01 |
| S11-4 | Phiên hết hạn, đang tập, mất mạng | Ghi hiệp | Bình thường, gửi sau khi đăng nhập lại |
| S11-5 | Trang đăng nhập | Tìm cách tạo tài khoản mới | Không có, và nơi lưu dữ liệu cũng từ chối |
