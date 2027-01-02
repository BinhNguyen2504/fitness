# S11 — Đăng nhập

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Chỉ chủ dự án xem được dữ liệu của mình, đăng nhập một lần trên mỗi máy |
| Yêu cầu | YC-31, YC-34 |
| Mockup | [Đăng nhập](../../design/g5/v1.1/S11-dang-nhap.webp). Thay mockup G3, vì G3 vẽ trước khi chọn cách đăng nhập |
| Trong bản thử | Cài đặt, Đăng xuất. Chỉ có giao diện |

## Điều hướng
Không có đăng ký. Có hai cách vào:

| | Đăng nhập lần đầu | Đăng nhập lại |
|---|---|---|
| **Vào** | Máy chưa từng đăng nhập hoặc đã đăng xuất. Tự hiện khi mở ứng dụng | Phiên đã hết hạn, máy còn dữ liệu. Chỉ mở khi chạm Đăng nhập lại ở [S12](S12-cai-dat.md) |
| **Thành công** | S01 | S12, “Đã đăng nhập lại.”, hàng chờ tự gửi |
| **Hủy, nút lùi** | Không có đường sang màn hình khác | S12, như trước khi mở |
| **Đóng ứng dụng khi đang ở đây** | Mở lại vẫn là S11 | Mở lại vào S01 hoặc buổi dở như thường. S12 vẫn có Đăng nhập lại |

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** có hình phía trên chữ. **Từ [CR-05](../changes/CR-05-hai-ngon-ngu.md):** có chọn Tiếng Việt hoặc English. Xem [ảnh Đăng nhập hiện nay](../../design/cr-04/7-tai-khoan.webp). Ba màn tài khoản còn lại trong ảnh chưa thuộc bản này.

Tên ứng dụng, “Đăng nhập một lần trên máy này để thấy plan và lịch sử của bạn.”, email, mật khẩu, nút Đăng nhập, một câu “Ứng dụng này chỉ có một tài khoản.” Một cột, tối đa 420 px trên máy tính.

**Đăng nhập lại** dùng cùng bố cục, thêm Hủy ở góc trên. Câu mô tả thay bằng “Đăng nhập lại để đồng bộ. Dữ liệu trên máy này vẫn còn nguyên.” và số mục chờ, ví dụ “1 mục đang chờ gửi”. Email điền sẵn theo lần đăng nhập trước, sửa được.

## Thành phần và tương tác
| Thành phần | Quy tắc |
|---|---|
| Email | Bàn phím email, cho trình quản lý mật khẩu tự điền |
| Mật khẩu | Ẩn, có nút Hiện. Cho phép dán và tự điền |
| Đăng nhập | Bật khi cả hai ô có chữ. Khi chờ ghi “Đang đăng nhập”, không nhận chạm thêm |

Phiên đăng nhập tự gia hạn. **Hết hạn lúc mất mạng hoặc đang tập không đẩy ra S11:** ứng dụng vẫn dùng dữ liệu trên máy, S12 ghi “Cần đăng nhập lại để đồng bộ” và có nút Đăng nhập lại. Đổi mật khẩu ở trang quản trị làm phiên cũ hết hiệu lực thì cũng đi đường này.

**Khi đăng nhập lại**
1. Lịch sử, buổi đang tập, bản nháp, câu hỏi lưu plan, ảnh và hàng chờ không bị đụng tới, ở mọi bước, kể cả khi sai mật khẩu, hủy hay mất mạng.
2. Xác thực xong thì so **mã tài khoản** với chủ của dữ liệu trên máy, trước khi gửi hoặc kéo về bất cứ thứ gì. Không so bằng email.
3. Đúng chủ: về S12, hàng chờ gửi tiếp theo QC-10. Mục chỉ rời hàng chờ khi nơi lưu dữ liệu đã xác nhận. Đứt giữa chừng thì phần còn lại vẫn chờ. Plan gặp phiên bản mới hơn thì H01 hiện khi về S01.
4. Khác chủ: bỏ phiên vừa tạo, ở lại S11 và báo như bảng Trạng thái. Không gửi, không kéo, không xóa gì.

**Quên mật khẩu:** không có nút trong ứng dụng. Chủ dự án đặt lại ở trang quản trị của nơi lưu dữ liệu. Dữ liệu trên máy và trên tài khoản không mất.

Dùng email và mật khẩu, lý do ở [D06](../06-architecture.md). Nếu G6 đổi cách thì cập nhật tệp này và mockup.

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Sai thông tin | “Email hoặc mật khẩu chưa đúng.” Không nói sai ô nào. Email giữ lại |
| Thử quá nhiều lần | “Thử lại sau ít phút.” |
| Đăng nhập lại bằng tài khoản khác | “Dữ liệu trên máy này thuộc tài khoản khác. Đăng nhập đúng tài khoản cũ để gửi.” |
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
| S11-4 | Phiên hết hạn, đang tập, mất mạng | Ghi hiệp, kết thúc buổi | Bình thường, không bị đẩy ra S11. Buổi vào lịch sử trên máy, S12 có 1 mục chờ gửi |
| S11-6 | Tiếp S11-4: Upper 1 đủ 25 hiệp chờ gửi, có một bản nháp ở S06. Có mạng lại, phiên không gia hạn được | S12, Đăng nhập lại, nhập sai mật khẩu, rồi nhập đúng | Lần sai: “Email hoặc mật khẩu chưa đúng.”, email còn, vẫn 1 mục chờ. Lần đúng: về S12, tự gửi, “Đã đồng bộ lúc …”. Máy tính thấy đúng một buổi 25/25. Bản nháp còn trên iPhone. Không phải đăng xuất hay nạp tệp |
| S11-7 | Phiên hết hạn, 1 mục chờ gửi, Upper 2 đang dở ở hiệp 3 | Đăng nhập lại, Hủy. Mở lại lần nữa rồi đóng hẳn ứng dụng, mở lại | Hủy về S12, vẫn 1 mục chờ và nút Đăng nhập lại. Mở lại vào đúng hiệp 3 của Upper 2, không thấy S11 |
| S11-8 | Như S11-6. Nơi thử có thêm một tài khoản thứ hai | Đăng nhập lại bằng tài khoản thứ hai, rồi bằng đúng tài khoản | Lần đầu báo thuộc tài khoản khác, tài khoản thứ hai không nhận dòng nào, máy còn đủ. Lần sau gửi như S11-6 |
| S11-9 | Phiên hết hạn, hai buổi chờ gửi | Đăng nhập lại đúng, mất mạng khi mới xong một buổi, đóng ứng dụng, có mạng, mở lại | Tự gửi buổi còn lại, không hỏi đăng nhập nữa. Máy tính thấy đúng hai buổi, không trùng |
| S11-10 | Máy chưa đăng nhập | Chọn English | Màn đăng nhập đổi ngay. Đăng nhập xong ứng dụng vẫn là tiếng Anh |
| S11-5 | Trang đăng nhập | Tìm cách tạo tài khoản mới | Không có, và nơi lưu dữ liệu cũng từ chối |
