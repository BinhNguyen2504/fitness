# CR-07 — Giao diện lần 2, sau khi chủ dự án dùng thử

| | |
|---|---|
| Phiên bản | v0.1 |
| Trạng thái | **Bản đề xuất, chờ chủ dự án duyệt.** Ứng dụng chưa đổi |
| Phạm vi | Cách trình bày S01 đến S12 và các bảng B01 đến B03. Không đổi dữ liệu, quy tắc tính và cách đồng bộ |

## Lời chủ dự án (02/01/2027)

> “gộp thành hai dòng kèm giải thích cho người dùng”

> “trang login: ứng dụng chỉ để chữ “Tập” quá đơn giản, hình ảnh cũng chỉ là một hình capture bài tập trong ứng dụng. toggle ngôn ngữ đang quá thô. dòng chữ “đăng nhập một lần….” cũng không cần thiết lắm. button ẩn hiện mật khẩu đang làm nhảy layout, độ dài button không cố định”

> “trang chính: button không có animation. trên iphone 14 pro, phần làm mờ cạnh trên cùng đang làm mờ luôn cả 1 phần chữ. khi tôi chọn “Cơ chính” thì “Hỗ trợ” cũng bị chọn và ngược lại. những đoạn note trong hướng dẫn đang luông tuồn khá khó nhìn, cần phân mục ra rõ ràng, UI từng phần khác nhau thế nào, sắp xếp theo độ quan trọng.”

> “hiện tại các bài tập đều đang tính theo số rep, không có bài tính theo dây nên tôi không rõ giao diện sẽ như thể nào”

> “review và đánh giá lại UI/UX của ứng dụng, tham khảo các lỗi trên và truy ra các lỗi tương tự, đề xuất UI mới cho tôi duyệt trước khi đi tìm fix bug quá sâu”

“Dây” có thể là “giây”. Bản đề xuất có cả hai.

## Đề xuất

Ảnh: [design/cr-07](../../design/cr-07/). Mã của bản dựng: `.ai/state/drafts/cr-07-ui.patch`.

1. **S11:** hình riêng có ánh sáng viền, chữ “Tập” lớn, một câu giới thiệu. Chọn ngôn ngữ là một nút nhỏ ghi tên ngôn ngữ kia. Bỏ câu “đăng nhập một lần”. Nút hiện mật khẩu là hình con mắt, cỡ cố định.
2. **Chạm nút:** nút lún rồi nảy lại trọn 0,32 giây kể cả khi chạm nhanh. Tắt khi máy bật Giảm chuyển động.
3. **Mép trên:** dải màu đặc dưới thanh trạng thái, chữ lùi xuống thêm 12 đến 16 px.
4. **S04:** Cơ chính, Hỗ trợ và Cẩn thận bật tắt riêng. Phần chữ theo thứ tự quan trọng: Nhớ khi tập, Cẩn thận, Cách làm (đánh số), Lỗi cần tránh (sai và cách sửa), Cơ làm việc, Về nội dung này (thu gọn). Mỗi phần một kiểu trình bày.
5. **S06:** “Mục tiêu mỗi hiệp” và “Nghỉ giữa hiệp”, mỗi dòng có Ít nhất, Nhiều nhất và một câu giải thích. Cách hoạt động không đổi.
6. **S03 tính giây:** vòng tròn đếm ngược rồi đếm lên, có vạch ở mốc mục tiêu. Đủ mục tiêu thì nền xanh, thay cho nền trắng.
7. **S03 có dây, tập từng bên:** ghi “dây 15 kg”, và “Trái 4, phải 5” thay cho “4/5”.

## Lỗi cùng loại đã tìm ra

| Loại | Chỗ gặp | Đề xuất |
|---|---|---|
| Nút đổi bề rộng, đẩy thứ bên cạnh | S04 “Tạm dừng/Phát”, 123 còn 84 px | Nút tròn cố định, chữ ở dưới |
| Chữ nhảy chỗ giữa các trạng thái | S03, tên bài lệch tới khoảng 40 px | Giảm độ lệch, **chưa hết hẳn** |
| Trang rộng hơn màn hình khi chuyển màn | Mọi màn có nút dưới cùng. Nút lệch 79 px trong lúc trượt, cú chạm sớm có thể trượt | Chặn phần tràn ngang |
| Hình đè lên nút | S02, S10 | Hạ hình xuống dưới nút |
| Nhiều dòng số rời rạc | S06 | Gộp, xem mục 5 |
| Điều khiển thô | Ô chọn của trình duyệt ở S06 và S07, “3 kg, bỏ” và nút bật tắt hai phần ở S12 | Thẻ chọn, dấu ✕, công tắc |
| Thao tác chỉ là chữ trơn | Hoàn tác ở S03, các việc ở B01 và S06 | Thành nút có nền |
| Khung trống | Bài không có ảnh | Hình cơ thể tô đúng nhóm cơ |
| Chữ khó hiểu | “Chờ gửi”, số 2 nhỏ trong lịch | “Chưa gửi lên máy chủ”, hai chấm |
| Nội dung bị che | S08 “Đã lưu vào lịch sử” nằm sau nút | Đưa lên trên nút |

## Chưa xác nhận

- Mép trên bị mờ trên iPhone 14 Pro: mã của ứng dụng không làm mờ chỗ đó, nguyên nhân có lẽ là hiệu ứng của iOS. Chỉ máy thật xác nhận được.
- Chưa xem bản đề xuất trên máy nhỏ, màn hình ngang, máy tính và chữ lớn. Bản tiếng Anh còn thiếu chữ mới.
- Năm màn tài khoản chỉ là hình xem trước, không thuộc CR này. YC-34 giữ nguyên.

## Khi được duyệt

Cập nhật D03 và đặc tả màn hình, đưa vào `app/`, thêm chữ tiếng Anh, unit test, ca trình duyệt và tiêu chí review. Thiết kế đã duyệt ở CR-04 giữ nguyên cho tới lúc đó.
