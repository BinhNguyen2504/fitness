# S06 — Soạn buổi

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.0, Nháp |
| Mục đích | Lập và sửa danh sách bài với thông số, nhanh nhất trên máy tính |
| Yêu cầu | YC-01, YC-03, YC-21 đến YC-25 |
| Mockup | [Máy tính](../../design/g3/v1.1/D-S06.webp), [cửa sổ hẹp](../../design/g3/v1.1/D-S06-hep.webp), [iPhone](../../design/g3/v1.1/S06-soan-iphone.webp), [buổi mới](../../design/g3/v1.1/S06-buoi-moi.webp), [H01](../../design/g3/v1.1/H01-hai-noi-sua.webp) |
| Trong bản thử | S01, Tạo buổi mới, hoặc S02, Sửa |

## Điều hướng
- **Vào:** Tạo buổi mới, Sửa ở S01 hoặc S02.
- **Hủy:** về màn hình trước. Có thay đổi thì hỏi “Bỏ các thay đổi?” với Sửa tiếp và Bỏ thay đổi.
- **Lưu:** về màn hình trước, “Đã lưu Upper 1.”

## Bố cục
**Máy tính:** cột trái là thư viện có ô tìm. Cột phải là tên buổi và bảng: Bài tập, Hiệp, Mục tiêu, Tạ hoặc dây, Nghỉ. Mỗi dòng gõ được ngay. Dưới 1240 px thì ẩn hình nhỏ và đơn vị rep, giây, vẫn giữ đơn vị tạ.

**iPhone:** tên buổi, danh sách bài. Chạm một bài thì mở các ô của bài đó. Cuối trang có Thêm bài (B03), và khi sửa buổi cũ có Nhân bản, Xóa buổi.

Đầu trang cố định: Hủy, trạng thái, Lưu.

## Thành phần
| Thành phần | Mặc định | Quy tắc |
|---|---|---|
| Tên buổi | Trống | Bắt buộc, tối đa 40 ký tự. Trùng tên được phép |
| Trạng thái | “Buổi mới”, “Sửa buổi” | “Chưa lưu” ngay khi có thay đổi |
| Tên nhóm | Nhóm của bài phía trên, bài đầu là “Bài tập” | Sửa ngay trên dòng nhóm, đổi cho mọi bài liền nhau trong nhóm. Tối đa 30 ký tự |
| Số hiệp | 3 | QC-02 |
| Mục tiêu | Mặc định của bài | Rep hoặc giây theo bài, từ và đến |
| Tạ hoặc dây | Tạ: mức nhỏ nhất ở S12. Dây: Không dây | Theo loại bài, QC-04. Bài không dùng thì để trống |
| Nghỉ | 90 giây | Từ và đến. Trống là không đặt, ô ghi “Không” |

## Tương tác
| Hành động | Phản hồi | Dữ liệu | Hoàn tác |
|---|---|---|---|
| Thêm từ thư viện | Bài vào cuối, dòng mới mở ra và trong tầm nhìn | Bản nháp | Bỏ khỏi buổi |
| Kéo tay kéo, hoặc Lên, Xuống | Đổi chỗ, nhận nhóm của chỗ mới | Bản nháp | Kéo lại |
| Tách nhóm từ đây | Từ bài này trở đi thành “Nhóm mới” | Bản nháp | Đổi tên lại cho trùng |
| Bỏ khỏi buổi | Dòng mất | Bản nháp. Lịch sử giữ nguyên (QT-05) | Thêm lại |
| Lưu | Kiểm tra: có tên, có ít nhất một bài | Ghi xuống máy, tăng phiên bản, xếp hàng gửi | Sửa lại |
| Phím Tab, Enter | Sang ô kế, ghi số | Bản nháp | |

**Bản nháp** giữ trên máy sau mỗi thay đổi, tới khi Lưu hoặc Bỏ thay đổi. Mở lại đúng buổi đó: “Có bản đang soạn dở” với Soạn tiếp và Bỏ bản dở. Nháp không sang máy khác.

**H01 — sửa ở hai nơi** hiện khi lưu hoặc gửi lên mà plan đã có phiên bản mới hơn, từ máy khác hoặc do vừa sửa ngay trên máy này trong lúc tập. Nêu tên buổi, thay đổi ở mỗi bên.
1. **Giữ cả hai thay đổi** (an toàn): lấy bản mới hơn, áp thêm thay đổi của máy này. Cùng một thông số bị đổi ở cả hai bên thì lấy của máy này. Bài bị xóa ở một bên và sửa ở bên kia thì giữ lại.
2. Chỉ giữ bản kia. 3. Chỉ giữ bản này.

Không hiện khi đang ở S03, chờ tới S01 hoặc S06 (D02).

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Chưa có bài | “Buổi này chưa có bài. Thêm bài đầu tiên từ thư viện.” |
| Lưu thiếu tên | “Đặt tên cho buổi trước khi lưu.”, tiêu điểm vào ô tên |
| Lưu khi chưa có bài | “Thêm ít nhất một bài trước khi lưu.” |
| Mất mạng | Lưu được, S12 đếm số mục chờ gửi |
| Đang tập đúng buổi này | Lưu được, buổi đang tập không đổi (QT-11) |

## Khả năng sử dụng
QC-11. Mỗi ô có nhãn đầy đủ, ví dụ “Nghỉ từ, Weighted Pull-ups”. Mọi thao tác làm được bằng bàn phím.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S06-1 | Máy tính | Gõ 5 hiệp, 12,5 kg, nghỉ 150 vào một dòng, Lưu | Mở lại đúng 5, 12,5, 150–150 |
| S06-2 | Buổi có hai nhóm, 4 hiệp, 8–12 rep, nghỉ 90–120, 8 kg | Lưu trên máy tính, mở trên iPhone | Đúng nhóm, thứ tự, thông số |
| S06-3 | Vừa gõ xong tên buổi | Chạm Lưu một lần | Lưu ngay, không cần chạm lại |
| S06-4 | Đã sửa một số | Hủy | Hỏi lại, Sửa tiếp thì còn nguyên |
| S06-5 | Đang soạn, đóng trình duyệt | Mở lại buổi đó | Có bản dở để soạn tiếp |
| S06-6 | Máy tính thêm Ring Ab Rollout, iPhone thay L-Sit Dips | Lưu từ iPhone, Giữ cả hai | Plan có cả hai thay đổi |
| S06-7 | Passive Hang có ở ba buổi | Đổi giây ở Upper 1 | Hai buổi kia không đổi |
| S06-8 | Đang soạn trên máy tính | Thu cửa sổ xuống 390 px | Dữ liệu đang nhập còn nguyên |
