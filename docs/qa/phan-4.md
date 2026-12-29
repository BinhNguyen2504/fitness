# G7-4 · Lịch sử và tiến bộ

v1.0 · Chờ duyệt · 2026-12-30 · [Kế hoạch D06B](../06-delivery-plan.md) · [D05 v1.4](../screens/README.md)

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

## Kết quả chạy trước khi bàn giao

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
