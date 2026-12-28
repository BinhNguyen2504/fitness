# S12 — Cài đặt

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.0, Nháp |
| Mục đích | Đặt cách báo giờ, bộ tạ, xem đồng bộ và sao lưu |
| Yêu cầu | YC-25, YC-27, YC-31, YC-34 |
| Mockup | [Cài đặt](../../design/g3/v1.1/S12-cai-dat.webp) |
| Trong bản thử | S01, Cài đặt |

## Điều hướng
Vào từ S01, hoặc thanh trái trên máy tính. Quay lại → màn hình trước. Không vào được từ S03.

## Bố cục
Một cột theo nhóm: Khi tập, Tạ và dây, Dữ liệu, Tài khoản, Giới thiệu. Tối đa 640 px trên máy tính.

## Thành phần
| Mục | Mặc định | Quy tắc |
|---|---|---|
| Đếm ngược chuẩn bị | 5 giây | QC-02. 0 là tính ngay |
| Âm báo | Bật | QC-14, có Nghe thử |
| Giữ màn hình sáng khi tập | Bật | QC-14 |
| Tạ đang có | 3, 8 kg | Thêm, bỏ. Tối đa 12 mức, xếp tăng dần. Dùng để chọn nhanh ở B02 và S06 |
| Dây đang có | 10, 20, 30 kg, **số ví dụ** | Như tạ. Lần đầu mở B02 của bài có dây thì nhắc sửa theo dây thật |
| Đồng bộ | | “Đã đồng bộ lúc 10:32”, “2 mục chờ gửi”, “Đang gửi”, “Cần đăng nhập lại để đồng bộ”. Có Gửi ngay |
| Tải bản sao lưu | | Một tệp gồm plan, lịch sử, bài tự thêm, bản sửa hướng dẫn, cài đặt. Không gồm mật khẩu. Ảnh thì chỉ ghi tên |
| Nạp bản sao lưu | | Xem trước số buổi sẽ thêm, chỉ thêm phần chưa có, không ghi đè |
| Tập khi mất mạng | | “Đã tải đủ 3 buổi” hoặc “Còn Upper 2”, có Tải ngay |
| Đăng xuất | | Xem dưới |
| Giới thiệu | | Phiên bản ứng dụng, ghi công mô hình và giấy phép |

Cài đặt theo từng máy: Đếm ngược, Âm báo, Giữ màn hình sáng. Đồng bộ giữa các máy: Tạ, Dây.

## Tương tác
Mọi thay đổi có hiệu lực ngay, không có nút Lưu.

**Đăng xuất**
- Không còn gì chờ gửi: “Đăng xuất khỏi máy này?”, “Plan và lịch sử vẫn còn trên tài khoản. Máy này sẽ xóa bản lưu của nó.” Ở lại, Đăng xuất.
- Còn mục chờ gửi: “Còn 2 buổi chưa gửi”. Gửi rồi đăng xuất. Tải bản sao lưu. Ở lại. **Không có** lựa chọn đăng xuất và bỏ dữ liệu. Sau khi đã tải bản sao lưu thì Đăng xuất mới bật.
- Đang có buổi dở: “Kết thúc buổi đang tập trước khi đăng xuất.”

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Mất mạng | “Không có mạng. Mọi thứ đang lưu trên máy.” |
| Nơi lưu dữ liệu tạm dừng | “Chưa gửi được lên nơi lưu dữ liệu. Bạn vẫn tập và soạn buổi được.” |
| Nạp tệp sai | “Tệp này không phải bản sao lưu của ứng dụng.” Không đổi gì |

## Khả năng sử dụng
QC-11. Công tắc đọc bật, tắt. Mức tạ có nút “Bỏ mức 8 kg”.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S12-1 | Đếm ngược 5 | Đổi thành 10, vào Passive Hang | Đếm từ 10 |
| S12-2 | Thêm mức 5 kg | Mở B02 của WPU | Có 3, 5, 8 |
| S12-3 | Một buổi chờ gửi, mất mạng | Đăng xuất | Không đăng xuất được khi chưa gửi hoặc tải bản sao lưu |
| S12-4 | Có bản sao lưu, tài khoản trống | Nạp | Plan, lịch sử, bài tự thêm như cũ |
| S12-5 | Nạp cùng một tệp hai lần | Xem lịch sử | Không có buổi trùng |
