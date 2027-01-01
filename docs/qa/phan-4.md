# G7-4 · Lịch sử và tiến bộ

v1.7 · Chờ duyệt · 2027-01-01 · [Kế hoạch D06B](../06-delivery-plan.md) · [D05 v1.4](../screens/README.md)

- YC-05, YC-19, YC-20 và phần trên máy của YC-11. S08, S09, S10, B02 và H05.
- 19 ca gồm S03-17, S07-9, S08-2/3/4/14/15, S09-1/3/4/5/6/7 và S10-1 đến 6.
- Đối chiếu lại qua giao diện S01-3/8, S02-3/5, S03-15, S07-1, S08-1/8/10/12/18. Chạy lại các phần 1–3.

## Dùng thử trên máy

Trong `app/`, chạy `npm ci`, `npm run dev`. Đặt chiều rộng dưới 960 px để tập, tạo một buổi có Weighted Pull-ups. Ghi 8 rep với 8 kg rồi kết thúc. Tập lại cùng buổi, ghi 9 rep cùng mức tạ. S08 ghi “Hiệp 1 hơn 1 rep”. Chọn Xong, vào Lịch sử, chạm ngày hôm nay rồi chọn một trong hai buổi. Chạm tên bài để xem Kết quả. Chạm một hiệp để sửa. Xóa hiệp cuối sẽ hỏi trước khi xóa cả buổi. Chỉ thử xóa trên dữ liệu mẫu.

## Đối chiếu đặc tả

| Ca | Kiểm tra |
|---|---|
| S03-17 | Giữ 8 giây với dây 10 kg, chỉ báo lâu hơn |
| S07-9 | Thêm Test Rep, đổi tên giữa buổi, đóng và mở lại. S03, S04 và S10 đều giữ 8 rep, tên mới Test A |
| S08-2, 3, 4 | 9 thay 8 rep, tạ nặng hơn nhưng chưa đạt cận dưới, kỷ lục cùng mức 8 kg qua nhiều buổi |
| S08-14, 15 | Hai mục nối tiếp, thứ tự tăng tạ rồi tăng rep. Ca quy tắc thử thêm hai bên, dây, giây, hiệp dư, hiệp đã xóa và cận dưới từng mục |
| S09-1, 3, 4, 5, 6, 7 | 12 ngày mẫu, bài thay, hai buổi cùng ngày, qua đêm, một bài hai mục, bỏ 2/4. Thử thêm tháng trống và qua năm |
| S10-1, 2, 3 | Sửa 17 thành 7 rồi kiểm tra Kết quả và lần tập sau. Giữ hoặc xóa buổi. Bài còn trong lịch sử khi plan đã bỏ bài |
| S10-4, 5, 6 | H05 khi còn một hiệp, dây 30/10/0, xóa hiệp 4 Pike xuống 96% rồi Hoàn tác về 100%, kiểm tra mã, thứ tự và bộ đếm xóa |
| Chạy lại | Kiểm tra ngay trong ca gốc ở `e2e.mjs` và `phan-3.mjs`, gồm thời lượng khi qua H03, H04, số buổi, phần trăm, bài thêm và bài thay |

S09 dùng ngày bắt đầu đã lưu. Lịch bắt đầu thứ Hai. Chỉ số tuần luôn tính tới hôm nay. “Hay bỏ” xét mười buổi gần nhất trên toàn bộ lịch sử. S10 đọc tên hiện hành và cách tính chép lúc tập. Xóa hiệp giữ dấu xóa, Hoàn tác tăng bộ đếm lần nữa trên đúng mã. Xóa cả buổi cũng bỏ câu hỏi lưu plan còn chờ cho riêng buổi đó.

## Lỗi cũ và giới hạn

- G7-3-05 tái hiện bằng ca quy tắc trước khi sửa. Chỉ trả cả dãy về nhóm gốc khi thứ tự plan đã khôi phục. Kiểm tra ba bài đi cùng nhau và 3.000 lần đổi chỗ với hạt giống cố định.
- Theo D05, lịch có nút đổi tháng, không hiện “Hay bỏ” cho bộ 12 buổi mẫu. Dòng chờ gửi dùng trạng thái trong kho. Chưa có gửi thật trong phần này, bản thử chỉ lưu trên máy.
- Chưa thử iPhone thật hay thẩm định kỹ thuật. S09-2 và S10-7/8/9 cần hai máy ở G7-5. Giữ nguyên hạn xử lý 3D ở G7-6.

## Ảnh và trợ năng

Dựng `npm run build`, chạy `node test/shots.mjs ../anh-thu 4`. So với [mockup v1.1](../../design/g3/v1.1/), giữ chữ số đậm, ô hiệp, thứ tự nội dung, thanh dưới ở điện thoại và hai cột ở máy tính. Khác biệt theo S09 gồm bộ chuyển tháng, điều kiện hiện “Hay bỏ” và “Chờ gửi”. Ảnh từ Chromium, dữ liệu mẫu, không phải ảnh máy thật.

| [S08](phan-4/S08-390.webp) | [S09](phan-4/S09-390.webp) | [S10](phan-4/S10-390.webp) | [H05](phan-4/H05-390.webp) |
|---|---|---|---|
| ![Kết thúc](phan-4/S08-390.webp) | ![Lịch sử](phan-4/S09-390.webp) | ![Buổi đã tập](phan-4/S10-390.webp) | ![Hỏi xóa](phan-4/H05-390.webp) |

[Ảnh máy tính 1440×900](phan-4/S09-1440.webp). Chụp thêm 960×700, 320×568, 844×390, 390×844 với chữ 26 px. Kiểm tra S09, S10 không tràn ngang. Ở 320 px lịch dùng bớt lề để giữ ô 44 px.

Axe trên Chromium 390×844, dữ liệu mẫu. Đã bỏ nhãn trùng nội dung nút buổi ở S01, thêm tiêu đề S06, đưa cả số trái/phải nhìn thấy vào tên đọc của ô S10, tăng vùng chạm nút Hủy. Quét lại S01, S06, S09, S10, H05, B02 không có cảnh báo. Kiểm tra cây trợ năng, dùng Esc ở H05, B02. Chưa thử VoiceOver.

## Kết quả v1.0 trước khi bàn giao

Linux, Node 24.22.3, Chromium headless 161 qua Playwright. HTTP cục bộ, không gọi dịch vụ dữ liệu thật.

| Kiểm tra | Quan sát |
|---|---|
| `npm test` | 48/48 quy tắc, 30/30 trộn và sao lưu |
| `npm run build`, `npm run build:thu` | Cả hai dựng được, kiểm tra 23 bài và TypeScript |
| `python3 docs/tools/check_trace.py`, `python3 docs/tools/test_workflow.py` | 144 ca, 17 quy tắc, 8 kiểm thử quy trình. Công cụ vẫn liệt kê một số ca chưa được dẫn trong bảng |
| Phần 4 | Quan sát đúng kỳ vọng cả 19 ca, gồm S07-9 đã mở rộng trong bộ cũ. 11 ca chạy lại qua giao diện đều qua |
| Bộ thử trình duyệt | Chạy thành hai đợt bên dưới. Chưa có kết quả xanh trọn bộ 224 ca |

1. `JOBS=4 node test/e2e.mjs` cho 204 ca trước khi nối tệp phần 4 vào bộ chạy. 180/204 qua trong cùng lượt. Sau lượt này có chỉnh nhãn ô hiệp và kích thước vùng chạm ở S09, S10, B02 và thanh dưới.
2. Chạy riêng `phan-4.mjs` bằng cùng bộ chạy, gồm 18 ca nghiệm thu và 2 ca thêm. Lần đầu 18/20, hai thao tác tìm thấy cả nút nền và nút trong lớp phủ. Giới hạn bộ chọn vào bảng và hộp thoại. Chạy lại trên `dist` cuối, 20/20 qua. Nay lệnh chung chạy cả hai đợt.
3. Chạy lại riêng các ca lỗi của đợt đầu. Tại thời điểm ghi báo cáo, 5 ca đồng hồ (S03-4, 8, 19, Hủy đếm ngược và G7-1-03), S04-6, trang mở lại để tải trước và G7-2-07 khi có mạng lại đã qua. S07-6 qua khi tăng thời gian chờ Playwright từ 5 lên 120 giây trong bản thử riêng. Tệp ảnh và điều kiện đạt giữ nguyên.
4. Còn 15 ca liên quan WebGL chưa xác minh trọn vẹn. Gồm S03-14, S04-1/3/5/10 và các ca bổ sung về 3D ngoại tuyến, thu hồi bộ nhớ, tạm dừng, khung nhìn, vòng đánh dấu, góc xoay, bố cục S04/S05, máy tính và L-Sit Dips. Phần lớn hết 5 giây khi đợi nút ổn định hoặc chụp ảnh. Với S03-14, dựng riêng mã trước phần 4 (`89b5a26`) rồi chạy `node test/e2e.mjs 'S03-14 '` cũng hết thời gian ở Xong hiệp 1. Tăng chờ và tạm dừng đồng hồ giả trong bản thử riêng giúp S04-3 qua, S03-14 và S04-1 vẫn chưa qua. Không sửa bộ dựng 3D hoặc nới điều kiện trong repo. Cần chạy lại trên máy có thể dựng 3D ổn định. Không suy kết quả các ca này từ ca đối chứng.

## Vòng 2 · G7-4 v1.1

Theo [review vòng 1](../reviews/G7-4-v1.0-r1-f72850bec07e.md), chạy cùng 11 ca bổ sung của `test/phan-4.mjs` bằng `JOBS=2 node test/e2e.mjs G7-4-`. Trước khi sửa, chỉ ca hai lần Xong sát nhau qua. Sau sửa, 11/11 qua. Dữ liệu giả lập trên Chromium, hai trang chung hồ sơ, đọc IndexedDB trước và sau thao tác.

### G7-4-01 · P0

Ở cửa sổ B, gây lỗi giao dịch khi sửa hiệp đầu thành 9 rep. Trong lúc B báo chưa lưu, A thay đổi buổi. Mỗi dòng chạy hai lần, một lần cho B bấm Thử lại, một lần phát sự kiện quay lại ứng dụng. Kiểm tra cả kho, màn hình hiện hành và khi mở lại.

| A đã lưu | B ghi lại trên v1.0 | Sau sửa |
|---|---|---|
| Tập tiếp và kết thúc với 2 hiệp | Mất mã hiệp 2, lùi về lần kết thúc 1 | Đúng hai mã, 9 và 6 rep, lần kết thúc 2 |
| Đổi hiệp 2 từ 11 lên 15 | 9 và 11 | 9 và 15 |
| Xóa buổi | Buổi xuất hiện lại | Vẫn xóa, về S09 |
| Xóa hiệp 1 | 9 và 11 | Chỉ hiệp 2 còn hiệu lực, 1/2 |

`store.ts` đọc bản hiện hành và gọi quy tắc trộn đã duyệt của `merge.js` ngay trong giao dịch ghi. Nếu bản ghi tạm đã bị thay bằng bản khác trong lúc chờ thì kết quả cũ không xóa bản mới khỏi hàng đợi. `app.ts` cập nhật màn hình từ bản trộn đã ghi, kể cả khi giao dịch hoàn tất muộn. Thêm một ca hai trang cùng bấm Xong trên hai hiệp khác nhau, kho giữ cả hai số.

### G7-4-02 · P1

Thay L-Sit Dips sau 1 hoặc 2 hiệp, tập nốt Ring Dips rồi xóa 1 hiệp L-Sit Dips. Cả hai đường trước sửa đều hiện 100%, 2/2. Sau sửa, S10 hiện 67%, 2/3. Hoàn tác trả đúng mã hiệp và 3/3. Xóa lại rồi đóng và mở ứng dụng, S09, nhãn ngày và S10 giữ 67%. `rules.ts` chốt số hiệp của mục đóng vào trường số hiệp đã có khi kết thúc. Mục cũ chỉ còn dấu xóa sau Hoàn tác ở S03 không tăng tổng. Có ca quy tắc riêng cho mở lại và kết thúc lần hai.

### Kiểm tra lại

- `npm test` qua 49/49 quy tắc và 30/30 ca trộn. `npm run build` và `npm run build:thu` đều thành công.
- `python3 docs/tools/test_workflow.py` qua 8/8. `python3 docs/tools/check_trace.py` kiểm tra 144 ca và 17 quy tắc, vẫn liệt kê các ca chưa được dẫn trong bảng.
- Phạm vi chạy lại của vòng sửa là lưu lịch sử và các luồng dùng chung kho. Chưa đo trên iPhone thật, chưa thử hai thiết bị qua máy chủ. Không thay phần dựng hình, giữ giới hạn hồi quy WebGL đã ghi ở v1.0.
- Hồi quy bổ sung qua 67/67 trên `dist`, hai tiến trình chạy 34 và 33 ca. Dùng tệp chạy tạm bên ngoài repo lọc tên ca, giữ nguyên các bước và điều kiện của bộ thử. Chọn S01-3/8, S02-3/5, S03-15/16/17/20/29/30, S07-1/9, các ca S08, S09, S10, G7-1-01 và G7-1-05. Tính cả 11 ca mới là 78/78 trên trình duyệt ở vòng này.

## Vòng 3 · G7-4 v1.2

Phạm vi trước khi sửa theo [review vòng 2](../reviews/G7-4-v1.1-r2-447bbee0043b.md). YC-05, YC-19, YC-20 và phần trên máy của YC-11. S03, S08, S09, S10, H05, QC-10 và CR-01. Thử hai thứ tự ghi của G7-4-03, mở lại sau thay bài chưa ghi hiệp và đối chứng thay đổi thật G7-4-04, xóa đồng thời ở S10-4 với cả hai lựa chọn H05 và hai cách thử lại G7-4-05.

### Tái hiện và kết quả

Dùng Chromium với hai cửa sổ chung IndexedDB, hủy giao dịch ở một cửa sổ bằng `fill`. Ở v1.1, `JOBS=3 node test/e2e.mjs 'vòng 3'` chỉ đạt 1/8 ca đầu tiên. Ca qua là đối chứng khi cửa sổ kia đã thực sự sửa hiệp. Bổ sung hai đối chứng H05. Sau sửa, `JOBS=3 node test/e2e.mjs G7-4-` đạt 21/21, gồm 10 ca vòng này và 11 ca vòng trước.

| Lỗi | Trước sửa | Sau sửa |
|---|---|---|
| G7-4-03, P0 | B xác nhận xóa trong khi máy báo hết chỗ. Thử lại cả trước và sau khi A kết thúc lại đều xóa cả hiệp mới | Đọc buổi dở và so bản đã xác nhận trong giao dịch. Nếu đang tập tiếp, báo cho B là chưa xóa. Nếu đã kết thúc lại, yêu cầu xác nhận lại bản mới. Chọn Giữ lại thì kho còn đúng hai mã hiệp, S08 và lịch sử sau khi mở lại đều 2/2. Nếu đã ghi xóa thành công trước khi mở lại, A không thể làm buổi hiện lại. Thử thêm H05 khi cửa sổ kia sửa thành 13 rep, xác nhận lần nữa xóa được |
| G7-4-04, P1 | S08 chặn lần mở lại thứ hai sau thay mục trống | S08 giữ bản đã trộn để đối chiếu. Chỉ hiện khung hiện hành ở S08 và khi quay lại S03. Kiểm tra đúng mã buổi, giờ bắt đầu, hiệp đầu, hai bài và 1/5. Tập thêm, lịch sử còn đúng một buổi 2/5. Đổi thành 13 rep ở cửa sổ khác vẫn bị chặn mở lại |
| G7-4-05, P1 | Hai cửa sổ xóa hai hiệp, số lần xóa thành [1,1] và còn buổi 0/2 | Khi trộn làm mất hiệp cuối, giữ [0,1] trong kho và hỏi H05. Cả Thử lại và quay về ứng dụng đều thử Giữ lại và Xóa buổi. Mở lại còn đúng hiệp 7 rep hoặc lịch sử trống theo lựa chọn |

### Kiểm tra lại

- `npm test` qua 49/49 quy tắc, 30/30 ca trộn. Hai bản dựng `npm run build`, `npm run build:thu` thành công. Thư viện 23 bài.
- `python3 docs/tools/test_workflow.py` qua 8/8. `python3 docs/tools/check_trace.py` qua 144 ca và 17 quy tắc, vẫn liệt kê các ca chưa được dẫn trong bảng.
- Chạy lại đúng nhóm 67 ca của vòng 2 trên bản dựng `dist`, hai tiến trình qua 34/34 và 33/33. Tổng 88/88 ca trình duyệt đã chọn. Chưa chạy lại toàn bộ 3D, chưa thử Safari, iPhone, VoiceOver hoặc đồng bộ giữa hai thiết bị. Giới hạn WebGL ở v1.0 giữ nguyên.

## Chu kỳ 2 vòng 1 · G7-4 v1.3

Phạm vi trước khi sửa theo G7-4-06/07/08. YC-05, YC-11, YC-19, YC-20. S03, S08, S09, S10, H04, H05, QC-10 và NT-09. Kiểm tra buổi vừa thay đổi khi đang hỏi H04 và giữ số sửa độc lập khi thao tác xóa bị từ chối, cả tự ghi lẫn Thử lại.

- Trước sửa, `JOBS=3 node test/e2e.mjs G7-4-0` trên v1.2 đạt 23/31. Xóa hiệp ở S10 trong lúc H04 mở rồi Hoàn tác làm bộ đếm tăng lên 2. Bản đang chờ 14 rep trở lại 6 khi bị từ chối xóa hiệp khác. Trường hợp H05 một cửa sổ mất cảnh báo và mất số sửa.
- G7-4-06. Sau sửa cả 6 trường hợp H04 giữ nguyên kho kể cả khi mở lại. Thử xóa hiệp, sửa số và xóa cả buổi, mỗi trường hợp có hoặc không ghi hiệp ở buổi xen. Không chuyển sang bản cũ. Quy tắc riêng kiểm tra không thể Hoàn tác bằng con trỏ tới hiệp đã xóa.
- G7-4-07. Hai cách Thử lại và quay về trang đều giữ 14 và 6 khi buổi đang tập tiếp, 14 và 11 khi Giữ lại tại H05. Kiểm tra sau khi đóng và mở lại. G7-4-08 đã đổi nhãn phiên bản.
- Chạy bằng bộ lọc tạm như vòng trước, thêm 10 ca, không đổi bước thử hay hạn chờ. Ba tiến trình Chromium trên dist đạt 33/33, 33/33, 31/32. S02-5 vượt 5 giây khi chờ nút rồi đạt 1/1 khi chạy riêng. Tổng sau thử lại 98/98 ca đã chọn, trong đó nhóm G7-4 qua 31/31 ngay lần đầu.
- `npm test` đạt 49/49 quy tắc và 30/30 ca trộn. Ca quy tắc G7-4-06 thêm sau chạy riêng qua 1/1. Kiểm tra kiểu, hai bản dựng, quy trình 8/8 và truy vết 144 ca, 17 quy tắc qua, vẫn còn danh sách ca chưa dẫn trong bảng. Chưa chạy toàn bộ WebGL, Safari, iPhone, VoiceOver hoặc hai thiết bị.

## Chu kỳ 2 vòng 2 · G7-4 v1.4

Phạm vi trước khi sửa G7-4-09/10. YC-05, YC-11, YC-19, YC-20. S03, S08, S10, H04, H05, QC-10. Thử lặp xác nhận khi kho chậm, tập tiếp trong bộ nhớ tạm và xung đột giữa hai cửa sổ.

- Trước sửa, 0/8 ca mới qua trên dist v1.3. Hai lần xác nhận cũ có thể xóa cả hiệp mới hoặc số vừa sửa. Giữ lỗi ghi, bấm Quay lại tập tiếp không vào được S03.
- Sau sửa, lượt đầu 38/39. Một ca mong xung đột lúc Thử lại trong khi cửa sổ kia đã ghi từ trước khi mở lại nên bị chặn đúng ngay tại S08. Tách hai thứ tự ghi để kiểm tra cả hai. Chạy lại 9/9 ca mới đạt, cộng 31/31 ca cũ là 40/40 ca lỗi G7-4.
- G7-4-09. Bấm đúp và hai lần bấm cách nhau 225 ms trên đồng hồ mô phỏng khi giữ giao dịch, thử cả thêm và sửa hiệp. Cả bốn trường hợp hiện câu hỏi mới. Giữ lại và mở lại vẫn đủ dữ liệu. Đối chứng bấm xác nhận trên câu mới ở G7-4-03.
- G7-4-10. Ba cách ghi lại khi hết chỗ gồm Thử lại, quay về trang và Thử lại sau khi kết thúc. Kho và S10 còn đúng một buổi 2/3, 7 rep × 8 kg và 11 rep × 3 kg. Cửa sổ khác ghi trước hoặc sau khi mở lại đều giữ bản 7 và 9 rep, báo xung đột kèm số 11 nếu đã nhập.
- `npm test` qua 50/50 quy tắc và 30/30 ca trộn. Hai bản dựng qua. Quy trình 8/8, truy vết 144 ca và 17 quy tắc, còn danh sách ca chưa dẫn trong bảng. Chưa thử Safari, iPhone, đồng bộ thật hay toàn bộ WebGL vòng này.
- Bộ lọc tạm bên ngoài repo chạy trên dist với cùng bước thử và hạn chờ. Hồi quy S03-33, S08, S10, G7-1-01/05/06 qua 51/51. Tổng 91/91 ca trình duyệt đã chọn sau khi tách hai thời điểm xung đột.

## Chu kỳ 2 vòng 3 · G7-4 v1.5

Trước sửa G7-4-11/12. YC-05, YC-11, YC-19, YC-20. S03, S08, S10, H05, QC-10/11/12, CR-01. Thử Enter tự lặp và giữ chuột giữa hai câu hỏi. Dùng hai cửa sổ sửa hoặc xóa trong khi mở lại, kết thúc và mở tiếp khi đang hết chỗ.

- Cả 8 ca mới đều thất bại trên v1.4. Cả 8 đạt trên v1.5. Chạy bằng Chromium với hai trang cùng hồ sơ, đồng hồ mô phỏng và hai tiến trình. Bộ lọc tạm bên ngoài repo, giữ bước thử của bộ gốc và hạn chờ.
- G7-4-11. Thử Enter tự lặp và hai lần nhấn xuống ở câu cũ, lần nhả chuột cuối ở câu mới. Mỗi ca đều thay đổi buổi hai lần, thêm rồi sửa hiệp. Kiểm tra tiêu điểm không còn trên Xóa buổi, chọn Esc hoặc Giữ lại và mở lại, đủ 7, 16, 8 rep.
- G7-4-12. Mở lại rồi kết thúc khi đang lỗi ghi. Thử cả lần mở tiếp có chỗ và lần mở tiếp vẫn đầy rồi Thử lại. Cửa sổ khác xóa hiệp đầu, xóa hiệp cuối hoặc sửa 7 thành 16. Hiệp trong local/live và docs/session trùng nhau cả trước và sau khi tải lại. Hoàn tác hiệp duy nhất còn lại rồi kết thúc không giữ buổi rỗng. Không có Hoàn tác khi hiệp cuối đã bị xóa.
- 53/53 ca trình duyệt đạt trên v1.5, gồm 48 ca G7-4 và S08-8/10, S10-2/4/6. Quy tắc 50/50, trộn 30/30, quy trình 8/8. Kiểm tra kiểu, dựng Vite ra thư mục tạm và build:thu qua. Truy vết 144 ca và 17 quy tắc, còn danh sách ca chưa dẫn. Chưa thử Safari, iPhone, hai thiết bị hay toàn bộ WebGL.

## Chu kỳ 3 vòng 1 · G7-4 v1.6

Sửa G7-4-13 và G7-4-14 theo [review vòng 3 chu kỳ 2](../reviews/G7-4-v1.5-r3-b624e4a49a3d.md). YC-05, YC-11, YC-19, YC-20. S03, S08, S09, S10, B02, H05, QC-06, QC-10, QC-12.

### Nguyên nhân gốc của G7-4-13

Tổng của buổi đang tập suy ra từ hiệp còn hiệu lực: mục đã đóng góp đúng số hiệp của nó, phần còn lại nằm ở bài thay. Bản cũ chép từng hiệp theo mã vào buổi đang tập rồi coi là đã trộn xong. Xóa hay khôi phục hiệp của mục đã đóng hoặc đã ẩn ở cửa sổ khác làm tổng sai, và không có chỗ nào kiểm tra lại.

### Cách sửa

- Một điều kiện chung `holds` trong `rules.ts`: sau khi nhận hiệp từ nơi khác, mỗi mục vẫn góp đúng suất cũ và không mục nào thừa hiệp. Mọi đường trộn đều qua điều kiện này, không xét riêng từng ca.
- **Đạt** thì trộn như QC-10, giữ hiệp mới và số mới ở S03.
- **Không đạt** thì hủy trọn giao dịch, kho giữ nguyên, hiện hộp thoại “Buổi tập vừa đổi ở cửa sổ khác” đã có từ G7-1. Phần “Chưa lưu” nay nêu cả số vừa sửa của hiệp cũ, trước đây chỉ nêu hiệp mới.
- Lệnh khôi phục chờ ghi ở S10 mà không còn hợp khung thì chỉ bỏ phần đổi trạng thái hiệp, giữ các số đã sửa và báo ngắn.
- G7-4-14: H05 mở từ B02 nhận lại nút đã mở B02, nên Esc và Giữ lại trả tiêu điểm về đúng ô hiệp.

| Đường trộn | v1.5 | v1.6 |
|---|---|---|
| Xóa hiệp của bài đã thay. A Thử lại ở S03, hoặc có chỗ ngay trước khi mở lại | 1/2 | Chặn. Kho không đổi, S09 và S10 giữ 1/3 |
| Như trên, A Thử lại ở S08 rồi Quay lại tập tiếp. Review chưa nêu | 1/2 | S08 1/3. Không mở lại, “Buổi này vừa đổi ở cửa sổ khác.” |
| Khôi phục hiệp của mục đã ẩn. A ở S03, hoặc có chỗ trước khi mở lại, hoặc sau khi kết thúc lần nữa | 1/6 rồi 2/7 | Chặn. Kho không đổi, S10 giữ 2/6 |
| Như trên, A Thử lại ngay ở S08. Review chưa nêu | 2/7 | Chặn, 2/6 |
| S10 chờ ghi lệnh xóa rồi Hoàn tác, A đã hoàn tác hiệp đó khi tập tiếp. Review chưa nêu | 2/7 | 1/6, số 12 rep sửa ở Pike vẫn vào kho |
| Sửa số của bài đã thay, hoặc xóa hiệp của bài đang mở, khi A có hiệp mới. Đối chứng | Trộn đúng | Vẫn trộn đúng, không hỏi |

### Kiểm tra

Linux x86_64, 4 lõi, Node 22.24.0, Chromium headless qua Playwright. Hai trang chung hồ sơ, IndexedDB thật, lỗi ghi và đồng hồ mô phỏng.

- 23 ca trình duyệt mới. Trước sửa 4/23, đúng bốn ca đối chứng. Sau sửa 23/23. Mỗi ca bị chặn so nguyên nội dung kho trước, trong lúc hỏi, sau khi tải lại và sau khi mở lại ứng dụng.
- `JOBS=4 node test/e2e.mjs`, toàn bộ bộ thử gồm các ca WebGL, 295/295 ngay lượt đầu, không chạy lại ca nào.
- `npm test` 52/52 quy tắc, 30/30 trộn. Hai ca quy tắc mới, một ca chạy 4.000 cặp cửa sổ sửa ngẫu nhiên với hạt giống cố định và đếm số hiệp độc lập với mã sản phẩm. Một cửa sổ thì không bị chặn, nhưng ca này chỉ kết thúc lại một lần trước khi trộn nên chưa thấy G7-4-15, xem vòng 2. Chỉ sửa số, hoặc chỉ xóa hiệp ở mục đang mở, thì không bị chặn.
- Cố ý bỏ hoặc nới từng điều kiện của `holds` và `adopt`, năm chỗ, chỗ nào cũng có ca hỏng.
- `npm run types`, hai bản dựng thường và thử, dữ liệu 23 bài, `check_trace.py` 144 ca và 17 quy tắc, `test_workflow.py` 8/8 đều qua. Danh sách ca chưa dẫn trong bảng vẫn còn.

### Câu chữ mới, D05 chưa có

“Buổi này vừa được tập tiếp ở cửa sổ khác. Chưa khôi phục.” Câu báo khi đang tập tiếp có thể kết thúc bằng “Chưa khôi phục.” thay cho “Chưa xóa.”

### Giới hạn

- Khi bị chặn, hiệp chưa lưu của cửa sổ này còn trong bộ nhớ và được liệt kê cho tới khi bấm Tải bản mới nhất. Bấm xong thì phần đó mất, như G7-1-06 và G7-4-10. Nếu buổi đã nằm trong lịch sử thì không thêm lại được các hiệp đó vào buổi.
- Chưa thử Safari, VoiceOver, iPhone thật, hai thiết bị qua máy chủ. R4, R5, NT-23 và O-03 vẫn chờ.

## Chu kỳ 3 vòng 2 · G7-4 v1.7

Sửa G7-4-15 theo [review vòng 1 chu kỳ 3](../reviews/G7-4-v1.6-r1-c908fa6259ad.md). YC-05, YC-19, QC-06, QC-10. S03, S08, S09, S10.

### Nguyên nhân gốc của G7-4-15

Hoàn tác hiệp của bài đã thay để lại mục đóng chỉ còn dấu xóa trong buổi đang tập. Kết thúc thì mục đó vào lịch sử, nhưng mở lại thì bỏ nó ra. Kho bình thường đã có dấu nên không sao. Khi hết chỗ, dấu chỉ nằm trong bản đang chờ ghi, và lần kết thúc sau thay hẳn bản đó. Dấu mất, hiệp đã Hoàn tác sống lại lúc trộn.

### Cách sửa

- `reopen` là phép ngược của `finish`: giữ mọi mục đã đóng, kể cả mục chỉ còn dấu xóa. Mỗi lần kết thúc vì thế luôn chứa đủ dấu của các lần trước, dù bao nhiêu lần chưa ghi được. S03, B01 và B01b đã không hiện loại mục này từ trước.
- Mục chưa đóng mà đã rời khung thì vẫn bỏ ra. Loại này chỉ tới từ nơi khác, kho đã có.
- Không trộn bản mới với bản đang chờ ở hàng ghi. Trộn trước `holds` có thể đưa thay đổi của cửa sổ khác vào khung mà không qua điều kiện chặn của G7-4-13. `store.ts` và `holds` không đổi.

### Kiểm tra

Cùng máy và cách chạy như vòng 1.

- 10 ca trình duyệt mới, chỉ mở một cửa sổ. Trước sửa 0/10, sau sửa 10/10. Kết thúc hai và ba lần khi hết chỗ, có và không có hiệp mới, ghi bằng Thử lại, về lại trang, và mở tiếp khi có chỗ. Thêm ca một bài. So S08, kho, S09 và S10 trước và sau khi mở lại. Các ca này cũng là đối chứng không có cửa sổ kia cho ca G7-4-13 “sau khi kết thúc lần nữa”, ca đó vẫn chặn.
- `JOBS=4 node test/e2e.mjs`, toàn bộ bộ thử gồm các ca WebGL, 305/305 ngay lượt đầu.
- `npm test` 54/54 quy tắc, 30/30 trộn. Hai ca quy tắc mới, một ca chạy 4.000 buổi một cửa sổ, kết thúc hai đến bốn lần trước khi ghi được. Bỏ từng nửa của điều kiện mới trong `reopen` thì có ca hỏng.
- Chuỗi ngẫu nhiên gọi thẳng hàm của ứng dụng trong trang thật, IndexedDB thật, không bấm qua giao diện, tệp thử ngoài repo:

| | Bản v1.6 | Bản v1.7 |
|---|---|---|
| Một cửa sổ | 500 chuỗi, 6 lần tự chặn, 1 lần mất dấu xóa khỏi kho | 750 chuỗi gồm đúng 500 chuỗi đó, 0 |
| Hai cửa sổ | 250 chuỗi, 2 lần mất dấu xóa khỏi kho | 1.750 chuỗi, 0 sai tổng, 0 hiệp mất hay sống lại, 0 kẹt sau khi tải lại |

- Ở nhóm hai cửa sổ, phép đếm không phân biệt được chặn đúng với chặn nhầm. Trong các lượt đầu có ba lần trang thử bị tải lại ngay lúc mở nên lượt đó dừng. Hai lần chưa chặn service worker, một lần đã chặn. Chạy lại đúng các hạt giống đó thì qua, chưa rõ nguyên nhân của lần thứ ba.
- `npm run types`, hai bản dựng, dữ liệu 23 bài, `check_trace.py` 144 ca và 17 quy tắc, `test_workflow.py` đều qua. Danh sách ca chưa dẫn trong bảng vẫn còn.

### Giới hạn

Như vòng 1. Chưa thử Safari, VoiceOver, iPhone thật, hai thiết bị qua máy chủ. R4, R5, NT-23 và O-03 vẫn chờ.
