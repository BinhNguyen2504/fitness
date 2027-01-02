# S12 — Cài đặt

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Đặt cách báo giờ, bộ tạ, xem đồng bộ và sao lưu |
| Yêu cầu | YC-25, YC-27, YC-31, YC-34 |
| Mockup | [Cài đặt](../../design/g3/v1.1/S12-cai-dat.webp) |
| Trong bản thử | S01, Cài đặt |

## Điều hướng
Vào từ S01, hoặc thanh trái trên máy tính. Quay lại → màn hình trước. Không vào được từ S03. Đăng nhập lại → [S11](S11-dang-nhap.md), xong hoặc hủy đều về đây.

## Bố cục
**Từ [CR-05](../changes/CR-05-hai-ngon-ngu.md):** Ngôn ngữ ở trên cùng, trước Khi tập. **Từ [CR-04](../changes/CR-04-giao-dien-a.md):** mỗi nhóm là một khung, các mục Khi tập có biểu tượng. Xem [ảnh](../../design/cr-04/6-cai-dat.webp).

Một cột theo nhóm: Khi tập, Tạ và dây, Dữ liệu, Tài khoản, Giới thiệu. Tối đa 640 px trên máy tính.

## Thành phần
| Mục | Mặc định | Quy tắc |
|---|---|---|
| Ngôn ngữ | Tiếng Việt | Tiếng Việt hoặc English. Có hiệu lực ngay, kể cả khi đang tập dở |
| Đếm ngược chuẩn bị | 5 giây | QC-02. 0 là tính ngay |
| Âm báo | Bật | QC-14, có Nghe thử |
| Giữ màn hình sáng khi tập | Bật | QC-14 |
| Tạ đang có | 3, 8 kg | Thêm, bỏ. Tối đa 12 mức, xếp tăng dần. Dùng để chọn nhanh ở B02 và S06 |
| Dây đang có | 10, 30 kg | Như tạ. Hai mức này theo dụng cụ chủ dự án đã nêu ở D01 |
| Đồng bộ | | “Đã đồng bộ lúc 10:32”, “2 mục chờ gửi”, “Đang gửi”, “Cần đăng nhập lại để đồng bộ”, “Cần cập nhật ứng dụng”. Có Gửi ngay. Khi cần đăng nhập lại thì ghi thêm số mục chờ, ví dụ “Cần đăng nhập lại để đồng bộ, 2 mục chờ gửi”, và nút **Đăng nhập lại** thay chỗ Gửi ngay, vì lúc đó gửi không được. **Gửi lại tất cả** chỉ hiện khi nơi lưu dữ liệu trống mà máy có dữ liệu |
| Tải bản sao lưu | | Một tệp gồm plan, lịch sử, bài tự thêm, bản sửa hướng dẫn, cài đặt, **cả ảnh, phần chưa gửi, bản nháp và câu hỏi lưu plan còn chờ**. Không gồm mật khẩu và buổi đang tập dở. Đang có buổi dở thì ghi “Buổi đang tập chưa nằm trong tệp này.” Ghi “Lần gần nhất 23/12”. Quá 30 ngày chưa tải thì dòng này thêm “Nên tải bản mới”, không hiện hộp thoại |
| Nạp bản sao lưu | | Xem trước: số mục sẽ thêm, số mục **khác** với bản đang có. Mục chưa có thì thêm. Mục khác thì liệt kê từng mục, chọn sẵn “Giữ bản đang có”, đổi được sang “Lấy bản trong tệp”. Bản nháp và câu hỏi lưu plan được thêm lại, trừ khi máy đang có bản nháp của cùng buổi. Bấm Nạp mới ghi, ghi trọn hoặc không ghi gì |
| Tập khi mất mạng | | “Đã tải đủ 3 buổi” hoặc “Còn Upper 2”, có Tải ngay |
| Đăng xuất | | Xem dưới |
| Giới thiệu | | Phiên bản ứng dụng, ghi công mô hình và giấy phép |

Cài đặt theo từng máy: Ngôn ngữ (còn nguyên sau khi đăng xuất), Đếm ngược, Âm báo, Giữ màn hình sáng. Đồng bộ giữa các máy: Tạ, Dây.

## Tương tác
Mọi thay đổi có hiệu lực ngay, không có nút Lưu.

**Đăng xuất**
- Không còn gì chờ gửi: “Đăng xuất khỏi máy này?”, “Plan và lịch sử vẫn còn trên tài khoản. Máy này sẽ xóa bản lưu của nó.” Ở lại, Đăng xuất.
- Còn mục chờ gửi: “Còn 2 buổi chưa gửi”. Gửi rồi đăng xuất. Tải bản sao lưu. Ở lại. **Không có** lựa chọn đăng xuất và bỏ dữ liệu. Sau khi đã tải bản sao lưu **chứa đúng các mục đang chờ** thì Đăng xuất mới bật. Có thay đổi mới sau lúc tải thì phải tải lại.
- Còn mục chờ gửi mà phiên đã hết hạn: “Gửi rồi đăng xuất” thay bằng “Đăng nhập lại để gửi”, mở S11. Các lựa chọn khác như trên.
- Còn bản nháp hoặc câu hỏi lưu plan: hai thứ này chỉ có trên máy này, nên cũng chặn như mục chờ gửi. “Còn 1 bản nháp chưa lưu”, “Còn 1 thay đổi chưa trả lời”. Lưu, bỏ hoặc trả lời xong, hoặc đã tải bản sao lưu chứa đúng các mục đó, thì mới đăng xuất được.
- Đang có buổi dở: “Kết thúc buổi đang tập trước khi đăng xuất.”

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Mất mạng | “Không có mạng. Mọi thứ đang lưu trên máy.” |
| Nơi lưu dữ liệu tạm dừng | “Chưa gửi được lên nơi lưu dữ liệu. Bạn vẫn tập và soạn buổi được.” |
| Nạp tệp sai hoặc hỏng | “Tệp này không phải bản sao lưu của ứng dụng.” Không đổi gì |
| Tệp từ bản ứng dụng mới hơn | “Bản sao lưu này tạo từ phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.” Không đổi gì |
| Tệp từ bản ứng dụng cũ hơn | Chuyển theo cấu trúc mới rồi xem trước như thường |
| Tệp thiếu một ảnh | Xem trước ghi “Thiếu 1 ảnh”. Vẫn nạp được phần còn lại |
| Bản ứng dụng mới | QC-17 |

## Khả năng sử dụng
QC-11. Công tắc đọc bật, tắt. Mức tạ có nút “Bỏ mức 8 kg”.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S12-1 | Đếm ngược 5 | Đổi thành 10, vào Passive Hang | Đếm từ 10 |
| S12-2 | Thêm mức 5 kg | Mở B02 của WPU | Có 3, 5, 8 |
| S12-3 | Một buổi chờ gửi, mất mạng | Đăng xuất | Không đăng xuất được khi chưa gửi hoặc tải bản sao lưu |
| S12-4 | Có bản sao lưu, tài khoản trống | Nạp | Plan, lịch sử, bài tự thêm như cũ |
| S12-6 | Sửa một plan và thêm ảnh khi mất mạng, tải bản sao lưu, đăng xuất, đăng nhập lại | Nạp, chọn Lấy bản trong tệp | Plan đúng bản đã sửa, ảnh còn nguyên |
| S12-7 | Đã tải bản sao lưu, rồi ghi thêm một buổi, vẫn mất mạng | Đăng xuất | Bị chặn tới khi tải lại |
| S12-8 | Đang có dữ liệu | Nạp tệp hỏng, rồi tệp từ bản mới hơn | Mỗi lần báo đúng câu, dữ liệu đang có không đổi |
| S12-9 | Có bản nháp buổi mới và một thẻ hỏi plan, không còn mục chờ gửi | Đăng xuất. Rồi tải bản sao lưu, đăng xuất, đăng nhập, nạp | Lần đầu bị chặn, nêu đúng hai mục. Sau khi nạp có lại cả hai |
| S12-10 | Đang tập, có bản ứng dụng mới | Tập hết buổi, về S01, đóng rồi mở lại | Suốt buổi không tự tải lại. Sau đó S12 ghi phiên bản mới, đủ hiệp |
| S12-11 | Phiên hết hạn, có mạng, 2 buổi chờ gửi | Mở S12, rồi chạm Đăng xuất | Dòng Đồng bộ có “2 mục chờ gửi” và Đăng nhập lại, không có Gửi ngay. Hộp thoại đăng xuất có “Đăng nhập lại để gửi”, Tải bản sao lưu, Ở lại. Chưa đăng xuất, hai buổi còn nguyên |
| S12-12 | Đang tập dở, đồng hồ nghỉ đang chạy | Đổi sang English ở S12, mở lại buổi | Chữ và tên bài bằng tiếng Anh, đúng hiệp, đồng hồ nghỉ chạy tiếp. Đóng rồi mở lại ứng dụng vẫn là tiếng Anh |
| S12-13 | Dữ liệu đã ghi bằng tiếng Việt | Đổi sang English, đi qua mọi màn hình | Không còn chữ tiếng Việt, trừ chữ người dùng tự viết và tên bài bằng ngôn ngữ kia |
| S12-5 | Nạp cùng một tệp hai lần | Xem lịch sử | Không có buổi trùng |
