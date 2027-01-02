# S10 — Buổi đã tập

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Xem lại từng hiệp, sửa số ghi nhầm, xóa buổi ghi nhầm |
| Yêu cầu | YC-11, YC-19, LS-03, LS-04 |
| Mockup | [Buổi đã tập](../../design/g3/v1.1/S10-buoi-da-tap.webp), [H05](../../design/g3/v1.1/H05-xoa-da-tap.webp) |
| Trong bản thử | Lịch sử, chạm một buổi |

## Điều hướng
Vào từ S09. Quay lại → S09 đúng tháng. Chạm tên bài → S04, thẻ Kết quả. Sau khi xóa → S09.

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** đầu trang mang màu của buổi. Xem [ảnh](../../design/cr-04/5-soan-lich-su.webp).

Lịch sử và Xóa buổi ở đầu trang. Tên buổi, “23/12”. Hai số cỡ lớn như S08: “100%” với “25/25 hiệp”, “63” với “phút”. “Chạm một hiệp để sửa số ghi nhầm.” Bài theo thứ tự đã tập, mỗi bài có số hiệp, mức tạ hoặc dây, và các ô hiệp. Máy tính: cùng nội dung, một cột tối đa 720 px.

## Thành phần
| Thành phần | Quy tắc |
|---|---|
| Ô hiệp | Chỉ có số: “7”, đổi bên “5/4” trái trước. Mức tạ hoặc dây ghi một lần cạnh số hiệp, ví dụ “4/4, 8 kg”. Các hiệp khác mức thì mỗi ô ghi mức của nó, kể cả “không tạ”, “không dây”. Bài có nhiều mục thì giữ từng mục như lúc tập |
| Bài không ghi hiệp nào | “0/2” và “Đã bỏ qua” |
| Bài thiếu hiệp | “2/4” |
| Bài đã thay | “1/3, sau đó thay bằng Ring Dips”. Mẫu số là số hiệp gốc |

## Tương tác
| Hành động | Phản hồi | Dữ liệu | Hoàn tác |
|---|---|---|---|
| Chạm một ô hiệp | B02, thêm nút Xóa hiệp này | Bấm Xong ở B02 thì ghi ngay, xếp hàng gửi | Sửa lại |
| Xóa hiệp này | Hiệp mất, phần trăm tính lại | Ghi ngay, xếp hàng gửi, để lại dấu xóa. Hiệp cuối cùng của buổi thì mở H05 thay vì xóa | Thông báo ngắn có Hoàn tác. Khôi phục **đúng hiệp cũ**, cùng mã, cùng chỗ, cùng số, và xếp hàng gửi. Có hiệu lực cả khi lệnh xóa đã sang máy khác (QC-10) |
| Xóa buổi | H05 | Chọn Xóa: buổi biến mất ở mọi thiết bị | Không |

**H05:** “Xóa buổi tập này?”, “Các hiệp của Upper 1 ngày 23/12 sẽ mất khỏi lịch sử và kết quả từng bài. Plan không đổi.” Giữ lại, Xóa buổi.

Sửa lịch sử làm đổi “lần trước”, kết quả tốt nhất và Hay bỏ ngay. Buổi đang tập giữ số điền sẵn đã hiện.

## Trạng thái
Buổi vừa bị xóa ở máy khác: về S09, “Buổi này đã được xóa trên thiết bị khác.” Cửa sổ khác tập tiếp buổi đó: về S09, “Buổi này đang được tập tiếp ở cửa sổ khác.” Sửa cùng một buổi ở hai máy khi mất mạng: lần sửa sau cùng theo giờ sửa được giữ, theo từng hiệp. Hiệp đã xóa không sống lại vì bản cũ gửi trễ, chỉ có lại khi chạm Hoàn tác. Cả buổi đã bị xóa ở máy khác thì Hoàn tác một hiệp không làm buổi có lại.

## Khả năng sử dụng
QC-11. Mỗi ô đọc “Sửa hiệp 2, đang là 7 rep, 8 kg”.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S10-1 | Hiệp 2 ghi nhầm 17 rep | Sửa thành 7 | Lần tập sau điền sẵn 7, Kết quả không còn 17 |
| S10-2 | Buổi ghi nhầm | Xóa buổi, Giữ lại, rồi Xóa buổi lần nữa và xác nhận | Lần đầu còn nguyên, lần sau mất khỏi lịch và “lần trước” |
| S10-3 | Plan đã bỏ một bài | Mở buổi cũ | Bài đó vẫn còn (QT-05) |
| S10-4 | Buổi chỉ có một hiệp | Xóa hiệp đó | Hỏi H05 |
| S10-6 | Upper 1 ngày 23/12, 25/25 hiệp | Xóa hiệp 4 của Pike Push-ups, rồi Hoàn tác | 24/25 và 96%, Pike 3/4. Sau đó về 25/25 và 100% |
| S10-8 | Hai máy có mạng, Pike Push-ups 9, 9, 9, 8. Máy A xóa hiệp 4, máy B đã nhận và ghi 24/25 | A chạm Hoàn tác. Lần gửi đầu mất trả lời, gửi lại | Hai máy 25/25, Pike 9, 9, 9, 8 đúng thứ tự, đúng bốn ô, không có hiệp thừa |
| S10-9 | Máy B mất mạng, còn đủ bốn hiệp Pike. Máy A xóa hiệp 4 và đã gửi. Sau đó B sửa hiệp 4 thành 10 | B có mạng lại | Hai máy 24/25, hiệp 4 vẫn mất. Không có hỏi thêm |
| S10-7 | iPhone sửa hiệp 1, máy tính sửa hiệp 2 của cùng buổi khi mất mạng | Cả hai có mạng lại | Hai máy đều có cả hai chỗ sửa |
| S10-5 | L-Sit Dips: 5 rep dây 30 kg, 6 rep dây 10 kg, 4 rep không dây | Mở buổi | Mỗi ô ghi đúng mức, cạnh số hiệp không ghi mức chung |
