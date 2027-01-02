# S04 — Hướng dẫn bài

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Biết tập bài này thế nào, lỗi nào cần tránh, vùng nào cần giữ, và đã làm được bao nhiêu |
| Yêu cầu | YC-04, YC-10, YC-14 đến YC-18, LS-04, LS-05 |
| Mockup | [Khi đang tập](../../design/g3/v1.1/S04-huong-dan.webp), [cả trang](../../design/g3/v1.1/S04-huong-dan-duoi.webp), [Kết quả](../../design/g3/v1.1/S04-ket-qua.webp), [máy tính](../../design/g3/v1.1/D-S04.webp) |
| Trong bản thử | Thư viện, chạm Weighted Pull-ups |

## Điều hướng
- **Vào:** S02, S05, S10, hoặc nút Hướng dẫn ở S03.
- **Quay lại:** “Quay lại”, từ S03 thì là “Về hiệp 3”. S03 giữ nguyên bài, hiệp, số đang chỉnh, đồng hồ.
- **Đi:** Sửa → S07. Nút Sửa ẩn khi mở từ S03.

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** đầu thẻ Kết quả có biểu đồ, xem bảng dưới. **Từ [CR-05](../changes/CR-05-hai-ngon-ngu.md):** dưới tên bài có tên của ngôn ngữ kia. Xem [ảnh](../../design/cr-04/3-chuc-mung.webp).

1. Đầu trang. Mở từ S03 mà đang nghỉ thì góc phải có đồng hồ, đổi màu ở mốc như S03.
2. Khung 3D cao 46% màn hình, tối đa 420 px.
3. Tạm dừng hoặc Phát, Chậm, Góc đầu. Tên giai đoạn đang diễn ra, ví dụ “Kéo lên”.
4. Chú giải: Cơ chính, Hỗ trợ, Cẩn thận. Chạm để tắt hoặc bật.
5. Tên bài, hai thẻ Hướng dẫn và Kết quả.

Máy tính: 3D bên trái, chữ bên phải, 3D đứng yên khi cuộn chữ.

## Thành phần
| Thẻ Hướng dẫn, theo thứ tự | Nguồn |
|---|---|
| Lỗi cần tránh, mỗi lỗi một dòng lỗi và một dòng cách sửa | Bài |
| Vùng cần cẩn thận, tên vùng in đậm và lý do | Bài |
| Nhóm cơ, chính và hỗ trợ | Bài |
| Chuẩn bị. Chuyển động và nhịp thở. Cảm nhận cơ | Bài |
| Ghi công mô hình. “Nội dung chưa được người có chuyên môn thẩm định.” tới khi có người thẩm định | Cố định |

Phần trống thì ẩn cả tiêu đề. Bản đã sửa ở S07 thay bản gốc từng phần, có dòng “Bạn đã sửa hướng dẫn này”.

| Thẻ Kết quả | Quy tắc |
|---|---|
| Biểu đồ, LS-06 | Hiện khi đã tập bài này từ hai lần. Tối đa tám lần gần nhất, cũ bên trái. Mỗi cột là hiệp có số rep hoặc giây lớn nhất của lần đó, ghi số trên cột và ngày dưới cột, cột mới nhất màu xanh. Chiều cao tính từ 0, mọi cột cùng một thước, số nhỏ không bị kéo cao. Trên bốn cột thì ghi ngày cách một cột, chữ lớn thì chỉ ghi ngày đầu và ngày cuối. Không nhân với tạ |
| Nhiều rep nhất, hoặc Giữ lâu nhất | Hiệp có số lớn nhất. Bài đổi bên so bằng tổng hai bên, hiện “Trái 5, phải 4”. Bằng nhau thì lấy hiệp nặng hơn, rồi gần hơn |
| Nặng nhất | Chỉ với bài có tạ. Hiệp nặng nhất, bằng nhau thì nhiều rep hơn |
| Các lần tập | Mới nhất trước: “23/12, 8 kg” và số từng hiệp. Có mức khác nhau trong một lần thì mỗi hiệp một dòng kèm mức: “7 rep, 8 kg”, “9 rep, không tạ”, “4 rep, không dây”. Bài có nhiều mục trong buổi thì gộp vào một lần tập, theo QC-05 |

## Tương tác
| Hành động | Phản hồi | Dữ liệu |
|---|---|---|
| Kéo một ngón trong khung | Xoay. Trang không cuộn | Không |
| Hai ngón | Phóng to, trong giới hạn | Không |
| Góc đầu | Về góc nhìn đầu | Không |
| Tạm dừng, Phát, Chậm | Dừng, chạy, chạy ở 40% tốc độ | Nhớ tới khi đóng ứng dụng |
| Tắt Cơ chính và Hỗ trợ, hoặc Cẩn thận | Ẩn màu hoặc vòng, chú giải gạch ngang | Nhớ tới khi đóng ứng dụng |
| Đổi thẻ | Đổi nội dung dưới | Không |

## Trạng thái
QC-09 cho 3D. Chưa có hướng dẫn: “Chưa có hướng dẫn cho bài này.” và Thêm hướng dẫn, mở S07. Chưa tập lần nào: “Chưa tập bài này lần nào.” Mất mạng: như thường với bài đã tải.

## Khả năng sử dụng
QC-11. Khung 3D đọc “Mô hình Weighted Pull-ups. Cơ chính: xô, cơ cánh tay. Cẩn thận: vai, khuỷu.” Bàn phím: mũi tên xoay 15 độ khi khung có tiêu điểm. Tên giai đoạn không đọc liên tục.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S04-1 | WPU hiệp 3, đang nghỉ 0:40, đã chỉnh số điền sẵn thành 9 | Mở Hướng dẫn, xoay mô hình, chạm Về hiệp 3 | Đúng hiệp 3, số 9 còn, đồng hồ chạy tiếp |
| S04-2 | Trang dài hơn màn hình | Kéo trong khung, rồi kéo ngoài khung | Lần đầu chỉ xoay, lần sau chỉ cuộn |
| S04-3 | Xem ở thang xám | Nhìn mô hình | Phân biệt được cơ chính, cơ hỗ trợ có sọc và vòng cẩn thận |
| S04-4 | Đã tập WPU và Archer | Mở Kết quả từng bài | Lịch sử không trộn vào nhau |
| S04-7 | Không có buổi nào đang tập | Mở Weighted Pull-ups từ Thư viện | Có 3D, Lỗi cần tránh, Vùng cẩn thận, Nhóm cơ, Chuẩn bị, Chuyển động, Cảm nhận |
| S04-5 | Mở và đóng 10 lần | Đếm khung 3D | Luôn chỉ một, không lỗi |
| S04-6 | Bật Giảm chuyển động | Mở bài có 3D | Đứng yên, có nút Phát |
| S04-8 | Một lần tập WPU: 7 rep 8 kg, 11 rep 3 kg, 9 rep không tạ | Mở Kết quả | Ba dòng đúng mức, đúng thứ tự. Nhiều rep nhất là “11 rep, 3 kg” |
| S04-10 | WPU có 3D, đang chạy | Chạm Tạm dừng, Phát, Chậm, xoay rồi Góc đầu, tắt rồi bật Cẩn thận | Lần lượt: đứng yên, chạy tiếp, còn 40% tốc độ, về góc đầu, vòng khoanh ẩn rồi hiện. Chú giải gạch ngang khi tắt |
| S04-11 | Đã tập Chống đẩy ba lần, hiệp cao nhất 8, 10, 12 rep | Mở Kết quả | Biểu đồ ba cột 8, 10, 12, cũ bên trái, cột sau cao hơn cột trước. Bài mới tập một lần thì không có biểu đồ |
| S04-12 | Tiếng Anh, rồi tiếng Việt | Mở hướng dẫn một bài có sẵn | Tên và mọi phần hướng dẫn theo ngôn ngữ đang chọn, tên kia hiện nhỏ bên dưới |
| S04-13 | Chống đẩy tám lần, trong đó có 1, 50 và 100 rep. Máy 320 px, tiếng Anh | Mở Kết quả | Cột 50 cao bằng nửa cột 100, cột 1 gần sát đáy. Các ngày được ghi không đè nhau |
| S04-9 | Trong một buổi, WPU có hai mục: 7 rep 8 kg, rồi 11 rep 3 kg và 5 rep 12 kg | Mở Kết quả | Một lần tập có đủ ba hiệp. Nhiều rep nhất “11 rep, 3 kg”, Nặng nhất “5 rep, 12 kg” |
