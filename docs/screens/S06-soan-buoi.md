# S06 — Soạn buổi

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Lập và sửa danh sách bài với thông số, nhanh nhất trên máy tính |
| Yêu cầu | YC-01, YC-03, YC-21 đến YC-25 |
| Mockup | [Máy tính](../../design/g3/v1.1/D-S06.webp), [cửa sổ hẹp](../../design/g3/v1.1/D-S06-hep.webp), [iPhone](../../design/g3/v1.1/S06-soan-iphone.webp), [buổi mới](../../design/g3/v1.1/S06-buoi-moi.webp), [H01](../../design/g3/v1.1/H01-hai-noi-sua.webp) |
| Trong bản thử | S01, Tạo buổi mới, hoặc S02, Sửa |

## Điều hướng
- **Vào:** Tạo buổi mới, Sửa ở S01 hoặc S02.
- **Hủy:** về màn hình trước. Có thay đổi thì hỏi “Bỏ các thay đổi?” với Sửa tiếp và Bỏ thay đổi.
- **Lưu:** về màn hình trước, “Đã lưu Upper 1.”

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** đầu trang mang màu của buổi, mỗi bài là một khung. Xem [ảnh](../../design/cr-04/5-soan-lich-su.webp).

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
| Mục tiêu | Mặc định của bài ([README mục 2](README.md#2-dữ-liệu-dùng-chung)) | Rep hoặc giây theo bài, từ và đến |
| Tạ hoặc dây | Tạ: mức nhỏ nhất ở S12, S12 trống thì Không tạ. Dây: Không dây | Theo loại bài, QC-04. Bài không dùng thì để trống |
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

**Bản nháp** giữ trên máy sau mỗi thay đổi, tới khi Lưu hoặc Bỏ thay đổi. Mở lại đúng buổi đó: “Có bản đang soạn dở” với Soạn tiếp và Bỏ bản dở. Nháp của buổi chưa từng lưu mở lại từ thẻ ở [S01](S01-tap.md). Nháp không sang máy khác.

**H01 — sửa ở hai nơi** hiện khi có thay đổi **người dùng đã chọn lưu vào plan** mà plan đã có phiên bản mới hơn, từ máy khác hoặc do vừa sửa ngay trên máy này trong lúc tập. Chỉ có ba nguồn:
1. Lưu ở S06.
2. Lưu vào plan ở S08, hoặc ở thẻ hỏi của S01.
3. Một lần lưu trước đó còn trong hàng gửi, lúc gửi lên mới gặp phiên bản mới hơn.

Kết thúc buổi mà không có thay đổi hoặc chọn Chỉ hôm nay thì không tạo H01. Nguồn 3 đang chờ thì vẫn hỏi, và chỉ nêu thay đổi của lần lưu đó, không nêu thay đổi của buổi đã chọn Chỉ hôm nay.

Hộp thoại nêu tên buổi, thay đổi ở mỗi bên, viết như danh sách ở S08.

| Nơi sửa kia | Tiêu đề và nội dung | Lựa chọn 2 | Lựa chọn 3 |
|---|---|---|---|
| Máy tính, đang ở iPhone | “Upper 1 vừa được sửa trên máy tính”. “Trên máy tính: …”, “Hôm nay trên iPhone: …” | Chỉ giữ bản máy tính | Chỉ giữ bản iPhone |
| iPhone, đang ở máy tính | “Upper 1 vừa được sửa trên iPhone”. “Trên iPhone: …”, “Trên máy tính: …” | Chỉ giữ bản iPhone | Chỉ giữ bản máy tính |
| Cùng máy này, trong lúc tập | “Upper 1 đã được sửa trong lúc bạn tập”. “Plan vừa sửa: …”, “Hôm nay khi tập: …” | Chỉ giữ plan vừa sửa | Chỉ giữ thay đổi hôm nay |
| Máy khác cùng loại | “Upper 1 vừa được sửa trên máy khác”. “Trên máy khác: …”, “Trên máy này: …” | Chỉ giữ bản máy khác | Chỉ giữ bản máy này |

Lựa chọn 1, an toàn, luôn là **Giữ cả hai thay đổi**: lấy bản mới hơn, áp thêm thay đổi của máy này theo bảng dưới.

| Hai bên đã làm | Kết quả của Giữ cả hai |
|---|---|
| Đổi hai thông số khác nhau của một bài | Có cả hai |
| Đổi cùng một thông số | Lấy của máy này |
| Một bên bỏ bài, bên kia không đụng tới | **Bài bị bỏ** |
| Một bên bỏ bài, bên kia sửa | Giữ bài đã sửa |
| Một bên thay bài | Lấy trọn thông số của bài mới, không trộn mục tiêu hay tạ của bài cũ. Hai bên cùng thay thì lấy máy này |
| Một bên đổi thứ tự | Theo bên đã đổi. Cả hai cùng đổi thì theo máy này |
| Mỗi bên thêm một bài | Có cả hai, đứng sau đúng bài phía trước nó |

So sánh theo giá trị từng trường, không theo thứ tự lưu.

**Chưa trả lời mà đóng ứng dụng:** không mất gì. Thay đổi từ buổi tập trở lại thành thẻ hỏi ở S01, thay đổi từ S06 còn trong bản nháp hoặc hàng gửi và H01 hiện lại khi về S01.

**Plan đã bị xóa** trong lúc tập, hoặc xóa từ máy khác: S08 và S01 không hỏi lưu plan, lịch sử vẫn giữ. Đang soạn ở S06 mà plan bị xóa ở máy khác thì H01 còn hai lựa chọn: “Giữ buổi này với phần tôi sửa” và “Xóa buổi”.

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
| S06-9 | Đang tập đã thay L-Sit Dips, plan vừa bỏ Passive Hang | Lưu vào plan, Giữ cả hai | Plan không còn Passive Hang, có Ring Dips 3 hiệp |
| S06-10 | H01 đang mở | Đóng ứng dụng, mở lại | Còn thẻ hỏi, chọn lại được, không mất thay đổi |
| S06-11 | Plan đổi L-Sit Dips thành 5–20, hôm nay thay bằng Ring Dips | Giữ cả hai | Ring Dips với mục tiêu của Ring Dips |
| S06-13 | iPhone, buổi mới | Tạo hai nhóm, 4 hiệp, 8–12 rep, nghỉ 90–120, tạ 8 kg, đổi thứ tự bằng Lên, Xuống, Lưu, đóng rồi mở lại | Đúng nhóm, thứ tự, thông số, như khi soạn trên máy tính |
| S06-14 | Dòng WPU, 8 kg, nghỉ 90–120 | Gõ tạ “12.5”, rồi “400”, rồi “abc”. Gõ hiệp 0. Gõ nghỉ từ 0 | Tạ 12,5, rồi 300, rồi vẫn 300. Hiệp 1. Nghỉ thành không đặt cả khoảng |
| S06-12 | Đang soạn buổi mới, đóng trình duyệt | Mở lại | S01 có thẻ bản nháp, Soạn tiếp còn đủ |
| S06-7 | Passive Hang có ở ba buổi | Đổi giây ở Upper 1 | Hai buổi kia không đổi |
| S06-8 | Đang soạn trên máy tính | Thu cửa sổ xuống 390 px | Dữ liệu đang nhập còn nguyên |
