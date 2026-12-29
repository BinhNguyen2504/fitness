# Thử lưu trên máy, mất mạng và đồng bộ

Trả lời rủi ro R6, R7 của [D01](../../docs/01-product.md) và kiểm chứng các quy tắc đồng bộ của [D05 v1.4](../../docs/screens/README.md#qc-10-lưu-và-đồng-bộ) trước khi chốt [kiến trúc](../../docs/06-architecture.md). Đây là mã thử, không phải mã sản phẩm.

## Chạy lại

```bash
npm ci
node merge.test.mjs                                   # quy tắc trộn và kiểm tra tệp sao lưu, không cần gì thêm
PLAYWRIGHT=$(npm root -g)/playwright node test.mjs    # hai máy, Chromium và PostgreSQL
```

Cần PostgreSQL 16. Lệnh tự dựng một cơ sở dữ liệu tạm rồi xóa, không đụng cơ sở dữ liệu có sẵn.

## Kết quả ngày 2026-12-29, bản v1.5: 30/30 và 75/75 đạt, Chromium

| Tình huống | Kết quả |
|---|---|
| Tắt máy chủ rồi mở lại ứng dụng | Chạy, có đủ mô hình 3D |
| Ghi 5 hiệp khi mất mạng, trình duyệt bị tắt đột ngột | Còn đủ 5 hiệp |
| Máy chủ ghi xong nhưng mất trả lời, gửi lại | Không tạo bản trùng. Chromium có lúc tự gửi lại mà ứng dụng không biết, nên mã lần ghi là bắt buộc |
| Mất trả lời, rồi máy kia sửa tiếp cùng plan | Không hỏi H01 nhầm, bản mới của máy kia còn nguyên |
| Nơi lưu dữ liệu tạm dừng (503) | Vẫn ghi được, gửi sau |
| Hai máy sửa cùng plan | Báo xung đột, không tự ghi đè. Giữ cả hai thì hai máy giống nhau |
| Hai máy sửa hai hiệp của cùng buổi (S10-7) | Tự trộn, không hỏi |
| Xóa hiệp, bản cũ gửi trễ (S10-9), hoàn tác khi mất trả lời (S10-8) | Đúng quy tắc, không thừa hiệp |
| Khôi phục hiệp, máy kia sửa số với giờ muộn hơn | Còn hiệp, giữ số mới |
| Hai máy sửa hai ô của cùng bài (S07-8) | Có cả hai |
| Đổi cách tính của bài, ghi thẳng vào bảng | Cơ sở dữ liệu từ chối |
| Phiên hết hạn, sai mật khẩu, khác chủ, đứt giữa chừng (S11-4, S11-6 đến S11-9) | Không mất mục chờ, tài khoản khác không nhận dòng nào, gửi đủ, nháp và buổi dở còn |
| Nơi lưu mất hết dòng, thử cả khi giữ và khi đổi `epoch` chung (G6-03) | Dừng gửi lẻ. Gửi lại tất cả thì đủ, máy thứ hai tự khớp, thấy cả lần sửa ngay sau đó, dấu xóa còn |
| Như trên, máy kia có sửa ngoại tuyến và plan khác | Hiệp và dấu xóa tự trộn. Plan hỏi H01, không tự đè |
| Như trên, máy mới ghi vào chỗ trống trước | Máy cũ vẫn nhận ra và gửi lại đủ |
| Như trên, H01 đang chờ trả lời | Câu hỏi cũ bị bỏ, hỏi lại theo bản đang có |
| Mất dữ liệu giữa lúc đang đồng bộ, trước khi gửi hoặc trước khi kéo | Làm lại từ đầu, không ghi đè, không nhận nhầm |
| Mất một phần, rồi sửa mục đã mất | Mọi máy so lại, không kẹt |
| Khôi phục từ bản chép cũ rồi đổi mã ở `server_info` | Hai máy hội tụ |
| Sao lưu rồi nạp vào tài khoản mới, nạp hai lần, tệp hỏng, tệp mới hơn | Đủ dữ liệu, ảnh, nháp. Không trùng. Tệp sai thì không đổi gì |
| Mục hỏng ở cuối tệp, mục mới hơn, có buổi đang tập trong tệp (G6-01) | Từ chối ngay lúc xem trước. Mọi kho và máy chủ y như trước, kể cả sau khi tải lại và đồng bộ |
| Lỗi ở từng lệnh ghi khi đang nạp (G6-01) | Hủy trọn. Hết lỗi thì nạp được |
| Lấy bản trong tệp khi máy có bài mà tệp không có (G6-04) | Bài đó không hiện ở cả hai máy, dấu xóa còn trong dữ liệu |
| Xuất tệp từ bản vừa khôi phục, sửa, lấy lại tệp đó, ba vòng (G6-04) | Hai máy vẫn chỉ có bài trong khung, kể cả bài chưa tập. Dấu xóa còn |
| Tệp đổi đơn vị, từng bên hoặc loại tải, ở buổi đang có hay buổi mới (G6-06) | Từ chối trọn. Hai máy vẫn 8 rep. Chỉ đổi tên thì nạp được |
| Như trên, so với buổi đang tập, phần chưa ghi, bài vừa tới sau lúc xem trước | Từ chối trọn |
| Như trên, máy chưa đồng bộ nên chưa biết | Bản trên máy chủ không đổi, mục khác vẫn gửi |
| Máy có 8 rep, tệp có mục cùng mã nhưng trống và thuộc bài khác, tính theo giây hoặc rep. Và chiều ngược lại (G6-09) | Từ chối trọn lúc xem trước và lúc nạp. Hai máy, máy chủ y như trước, kể cả sau khi tải lại và đồng bộ. Tệp gốc vẫn nạp được ở hai máy, hồ sơ mới và tài khoản trống |
| Như trên, dữ liệu trái nhau tới sau lúc xem trước (G6-09) | Giao dịch so lại và hủy trọn, mục khác trong tệp cũng không vào |
| Mục trống cùng bài, cùng cách tính: lấy bản trống rồi lấy lại bản 8 rep | Hai máy và máy chủ về 8 rep |
| Thay bài chưa có hiệp, bài mới có mã mục mới. Lấy bản sao lưu cũ rồi mới, hai vòng | Nạp được cả hai, hai máy thấy đúng như tệp |
| Nạp tệp sai khi mất mạng rồi có mạng lại: buổi mới cùng mã bài, hoặc cùng buổi khác mã mục, trùng hay không trùng mã hiệp, có dấu xóa. Sáu dạng tệp, hai thứ tự đồng bộ, tải lại (G6-06) | Máy chủ và máy kia còn đúng một hiệp 8 rep. Máy nạp tệp nêu đúng mục phải xử lý, buổi độc lập vẫn gửi. Xuất từ máy kia rồi nạp vào tài khoản trống vẫn đúng một hiệp |
| Như trên, đăng nhập lại với kho trống | Có bản đúng và buổi độc lập |
| Hai máy cùng sửa một buổi, bản trộn trái với bài đang có trên một máy | Mục đó nằm lại, không đè sửa của ai, bản sao lưu vẫn nạp được |
| Bản sai tới máy chủ trước khi máy đúng gửi lần nào | Không máy nào bị trộn, máy đúng giữ 8 rep và báo lỗi. **Phải sửa bằng tay** ở cơ sở dữ liệu, rồi hội tụ |
| Kéo hơn 500 dòng, có dòng mâu thuẫn | Các dòng khác vẫn nhận đủ, dòng đó được xét lại mỗi lượt |
| Ghi thẳng vào bảng buổi khác cách tính, trùng mã mục hoặc mã hiệp | Cơ sở dữ liệu từ chối. Tài khoản khác không bị ảnh hưởng |
| H01, Giữ cả hai với hai bản 980 mục (G6-08) | Từ chối trước khi ghi, hai bản gốc và câu hỏi còn nguyên, kể cả sau khi tải lại. Rút ngắn thì gộp được |
| Tệp quanh ngưỡng 200.000 byte, chữ Việt và 3.000 trường (G6-07) | 199.999 byte thì nhận và gửi được. Từ 200.000 thì từ chối trọn, buổi ghi sau đó gửi được |
| Tệp vừa mức nhưng gộp với bản đang có thì vượt | Xem trước nêu mục đó. Chọn lấy thì không ghi gì, giữ bản đang có thì nạp được phần còn lại |
| Hai máy cùng sửa, trộn xong thì vượt mức | Mục đó nằm lại, mục khác vẫn gửi và kéo. Rút ngắn thì hết |
| Máy và Postgres cùng đo kích thước, 400 tài liệu ngẫu nhiên | Cùng một số |
| Giao dịch ghi bị hủy, **giả lập** (S03-33) | Giữ trong bộ nhớ tạm, ghi lại được thì đủ |
| Như trên với **buổi đang tập**, thử lại hoặc ghi hiệp kế tiếp (G6-02) | Đủ hai hiệp, đúng thứ tự sau khi tải lại. Không vào đồng bộ hay bản sao lưu |
| Kết thúc buổi khi không ghi được (G6-02) | Buổi dở còn nguyên. Ghi được lại thì vào lịch sử đúng một lần |
| Dữ liệu từ bản ứng dụng mới hơn (QC-17) | Máy cũ không ghi đè, máy cũ vẫn ghi tại chỗ |
| Hai lần ghi cùng lúc | Lần sau chờ lần trước, lần kéo về không sót |
| Người khác, người chưa đăng nhập | Không đọc, không ghi được. Quyền do Postgres chặn |
| Bản ứng dụng mới | Chờ cho phép, không đổi giữa buổi |
| Máy mới | Lấy lại đủ dữ liệu |
| Trộn ba bản, 3.000 bộ ngẫu nhiên | Mọi thứ tự cho cùng kết quả |

Một buổi 25 hiệp chiếm 6,8 KB trong Postgres.

Máy chủ thử trước v1.3 ghép thân yêu cầu theo từng mảnh mà không đặt bảng mã, nên chữ Việt nằm đúng ranh giới mảnh bị vỡ khi nội dung dài. Lỗi chỉ ở phần giả lập, đã sửa.

## Phá thử

Bỏ từng lớp bảo vệ rồi chạy lại, để chắc rằng ca thử bắt được lỗi. Bảng đầu làm tay ở v1.1.

| Bỏ | Ca hỏng |
|---|---|
| Phân xử khi trùng giờ sửa | Trùng giờ, bộ ngẫu nhiên |
| Số lần xóa và khôi phục, thay bằng giờ sửa | S10-9, bộ ngẫu nhiên |
| Danh sách mã lần ghi gần nhất | Mất trả lời rồi máy kia sửa tiếp |
| Kiểm tra nơi lưu trống | Nơi lưu bị làm trống |
| Chặn đổi cách tính ở bảng | S07-8, S07-10 |
| So chủ khi đăng nhập lại | S11-6 đến S11-9 |
| Khóa thứ tự khi ghi | Hai lần ghi cùng lúc |

Mười sáu lớp thêm ở v1.2, chạy trên bản sao. Bỏ lớp nào cũng có ca hỏng:

| Bỏ | Ca hỏng |
|---|---|
| Hủy giao dịch khi hàm ném lỗi | G6-01, ngoại lệ sau khi đã xếp lệnh ghi |
| Chỉ xóa bộ nhớ tạm sau khi ghi xong | Bốn ca G6-02, S03-33 |
| Buổi đang tập đi qua bộ nhớ tạm | Hai ca G6-02 |
| Kết thúc buổi trong một giao dịch | G6-02, kết thúc khi hết chỗ |
| Bản sao lưu gồm phần chưa ghi | G6-02, lần ghi kế tiếp |
| Ghi hết phần còn thiếu trước khi đồng bộ | G6-02, đồng bộ khi còn thiếu |
| Tự mở đợt mới khi ghi vào chỗ trống | Năm ca G6-03 giữ `epoch`, hai ca mất dữ liệu giữa lúc đồng bộ |
| So đợt khi gửi | Hai ca G6-03, mất dữ liệu giữa lúc đồng bộ |
| So đợt khi kéo | Mất dữ liệu ngay trước lúc kéo, trước lúc gửi |
| Bỏ câu hỏi H01 của đợt cũ | Hai ca G6-03, H01 đang chờ |
| Chỉ nhận đợt mới khi không còn số của đợt cũ | Mất dữ liệu ngay trước lúc gửi mục mới |
| Mở đợt mới khi mất một phần | Nơi lưu mất một phần |
| Giữ mã lần ghi khi sang đợt mới | Mất trả lời rồi sang đợt mới |
| Không gửi lại mục chưa từng đồng bộ như mục mới | Ba ca mất trả lời |
| Ẩn bài ngoài khung khi không còn hiệp | Ba ca G6-04 |
| Bản cũ gửi trễ không làm bài đã xóa sống lại | Ca trộn, hai ca G6-03 |

Lần phá đầu có bốn lớp không ca nào bắt được, đã thêm bốn ca. Phần kiểm tra tệp thử bằng 38 kiểu hỏng trong `merge.test.mjs`, không nằm trong bảng này.

Hai mươi tám lớp ở v1.3, cũng trên bản sao. Bỏ lớp nào cũng có ca hỏng:

| Nhóm | Các lớp đã bỏ thử |
|---|---|
| Khung của buổi khi lấy bản trong tệp | Không tăng mục ngoài khung như mục trong khung. Mục ngoài khung vẫn thắng số cũ. Ô chỉ có ở bản đang có về `null` |
| Cách tính | So trong tệp, với máy, với buổi đang tập, với phần chưa ghi. So lại trong giao dịch. So theo mã mục, theo mã hiệp. Bỏ qua mục của bản mới hơn. Trộn từ chối khi mâu thuẫn |
| Phép đo | Byte UTF-8, số dạng mũ, dấu cách, ký tự hỏng, lồng sâu, phép đo ở bảng, mức ở bảng |
| Nơi chặn kích thước | Đọc tệp, sau gộp, nạp lại bản y hệt, ứng dụng lưu, sau trộn khi đồng bộ |
| Hàng gửi | Mục bị từ chối không chặn mục khác. Không báo xong khi còn mục nằm lại. Lỗi trộn không làm hỏng cả lượt |
| Máy chủ thử | Bảng mã của thân yêu cầu |

Hai mươi ba lớp ở v1.4, cũng trên bản sao. Bỏ lớp nào cũng có ca hỏng. Lượt đầu ba lớp không ca nào bắt được, đã thêm ca rồi thử lại:

| Nhóm | Các lớp đã bỏ thử |
|---|---|
| Bước trộn | Cùng bài khác cách tính, hiệp ở hai mục, bản mâu thuẫn có dấu xóa, hiệp gắn với mã mục khi nạp tệp, kích thước ở H01 |
| So với máy | Bản trộn, bản mới kèm trong trả lời trễ, dòng kéo về, buổi đang tập, trừ chính nó, bỏ qua bản mới hơn ứng dụng ở hai chiều |
| Vị trí kéo và báo lỗi | Dừng trước dòng chưa nhận, dừng trước mục bị từ chối, đọc tiếp trang sau, báo dòng chưa nhận, bỏ danh sách cũ mỗi lượt |
| Bảng `docs` | So với mọi tài liệu, so trong chính buổi, chỉ cùng tài khoản, chỉ cùng số cấu trúc, mã hiệp trùng, mã mục trùng |

Tám cách phá ở v1.5 cho G6-09, trên bản sao, cách nào cũng có ca hỏng:

| Phá | Ca hỏng |
|---|---|
| Không so mục trống, như mã cũ | Một ca quy tắc, năm ca trình duyệt |
| Chỉ cần một bên trống là cho qua | Như trên |
| Chỉ so khi tệp có hiệp | Một ca quy tắc, ba ca trình duyệt |
| Chỉ so khi máy có hiệp | Một ca quy tắc, ba ca trình duyệt |
| Chặn cả khi hai bên đều trống | Hai ca quy tắc |
| So cách tính mà không so mã bài | Một ca quy tắc, ba ca trình duyệt |
| Bước gộp không tự chặn | Một ca quy tắc |
| Không so lại trong giao dịch ghi | Hai ca trình duyệt |

Bộ ngẫu nhiên cũng tìm ra một lỗi thật trong bản viết đầu: bỏ bài chưa có hiệp ngay lúc trộn làm ba máy có thể ra kết quả khác nhau. Nay chỉ ẩn lúc hiển thị (`shown`).

## Chưa chứng minh

- Safari trên iPhone. Cách lưu và dọn bộ nhớ của Safari khác Chromium.
- Supabase thật. Đăng nhập được giả lập bằng một tiêu đề và danh sách tài khoản ví dụ, quy tắc phân quyền thì chạy thật trên Postgres.
- Gửi ảnh lên kho tệp. Mới thử giữ ảnh trên máy và trong tệp sao lưu.
- Máy hết chỗ thật. Lệnh giới hạn dung lượng của Chromium không có tác dụng ở môi trường thử, nên lỗi ghi được tạo bằng cách làm hỏng lệnh ghi.
- Chuyển kho trên máy từ cấu trúc cũ sang mới, và nạp tệp từ bản ứng dụng cũ hơn.
- Màn hình đang mở giữ bản cũ trong lúc bản mới được kéo về, rồi lưu. Quy tắc cho G7 ở [D06A mục 12](../../docs/06-architecture.md#12-rủi-ro-còn-lại), R14.
- Mất một phần dữ liệu mà không ai sửa mục đã mất thì chưa tự nhận ra. Xem [D06A mục 8](../../docs/06-architecture.md#8-sao-lưu-và-khôi-phục).
- Đếm ảnh thiếu trong tệp sao lưu.
- So cách tính trong tệp với thư viện có sẵn của ứng dụng. Hàm đã nhận danh sách bài, mã thử không có thư viện.
