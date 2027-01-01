# Milestone 6: Đủ 3D cho Upper 1 (G7-6)

- **Ngày:** 2027-01-01 · **CI giai đoạn 6:** [đạt ở `0dda5b2`](https://github.com/BinhNguyen2504/fitness/actions/runs/53147087158)
- **Chưa review độc lập.** G7-5, G7-6 và G7-7 được bàn giao cùng một lượt. Chi tiết kiểm thử: [QA phần 6](../qa/phan-6.md)

## Dùng được gì

- Cả mười bài của Upper 1 có hình 3D. Mới: Xoay vai, Dang vai, Đẩy vai, Skin The Cat trên xà và trên vòng.
- Cơ thể có da, không lộ xương, đúng kiểu chủ dự án đã chọn ở [CR-03](../changes/CR-03-hinh-co-the.md). Ảnh trong danh sách, ảnh lúc tập và 3D cùng một kiểu.
- Archer Pull-ups và Weighted Pull-ups: cổ tay không bẻ gập, đầu không xuyên qua xà.
- Thêm bài mới có 3D thì làm theo skill `build-exercise-3d`, có công cụ đo và xem đi kèm.

**Động tác chưa được người có chuyên môn xem (O-03).** Hình chỉ được kiểm là khớp với lời hướng dẫn.

## Màn hình thật

Chromium, dữ liệu mẫu, không phải ảnh máy thật.

| Xem buổi | Đang tập | Archer Pull-ups |
|---|---|---|
| ![Upper 1 với ảnh động tác](screens/m6-S02-390.png) | ![Skin The Cat lúc đang tập](screens/m6-S03-390.png) | ![Hướng dẫn Archer Pull-ups](screens/m6-S04-archer-390.png) |

| Xoay vai | Đẩy vai |
|---|---|
| ![Hướng dẫn Xoay vai](screens/m6-S04-xoay-vai-390.png) | ![Hướng dẫn Đẩy vai](screens/m6-S04-day-vai-390.png) |

![Hướng dẫn Skin The Cat trên máy tính](screens/m6-S04-1440.png)

## Agent đã tự thử

1. Xem từng động tác từ bốn phía, ở nhiều thời điểm trong vòng.
2. Đo cả vòng của 11 động tác trên khung xương và lớp da thật, cả giữa các tư thế mốc: xuyên người, xuyên xà, tay rời dụng cụ, cổ tay, nhịp.
3. Một agent khác dựng thử một bài mới chỉ theo skill, rồi cấy lỗi vào để thử công cụ đo.
4. Toàn bộ ca của phần 1 đến 5, chạy lại trên mã của milestone này.

## So với bản mẫu đã duyệt

So ở 390×844 với `design/g3/v1.1`. Ứng dụng chỉ có giao diện tối.

| Màn hình | Khác ở đâu | Đã sửa, hoặc vì sao giữ |
|---|---|---|
| S02, S03, S04, S05 | Cơ thể có da, không thấy xương và sọ | Giữ, theo [CR-03](../changes/CR-03-hinh-co-the.md) |
| S02, S05 | Bốn bài khởi động có ảnh động tác thay cho ảnh nhóm cơ | Giữ, vì nay đã có 3D |
| S04 | Passive Hang nhìn từ phía trước | Giữ. Nhìn từ sau hầu như không thấy cẳng tay là cơ chính |
| Tất cả | Nội dung bắt đầu cao hơn khoảng 54 px | Giữ. Mockup chừa chỗ cho thanh trạng thái iPhone |

## Kiểm tra

| Mục | Kết quả | Mục tiêu |
|---|---|---|
| Unit test | 78/78 quy tắc và công cụ, 30/30 trộn | tất cả qua |
| Coverage domain | 96,7 % | 80 % |
| E2E ngắn (web) | Đạt trên Chromium. Luồng tập S03-1, sửa lịch sử S10-1, đăng nhập và kiểm tra WebGL của G7-6 | tất cả qua |
| E2E đã viết, chờ Phase 7 | 310/310 của phần 1 đến 6, 90/90 đồng bộ | hành trình quan trọng |
| Bản build iOS / Android | Không có, ứng dụng web | |

## Chưa xong và đã biết

- Chưa xem trên iPhone thật: tốc độ, nhiệt, độ dễ nhìn trên kệ.
- Skin The Cat: lúc chân luồn dưới xà, khoảng 25% da đùi lọt vào thân trong chốc lát.
- Front Lever và Back Lever chưa có 3D. Hai bài này không thuộc Upper 1.
- Chưa thử Safari, VoiceOver. R4, R5, NT-23, O-03 chờ chủ dự án.

## Bài học, milestone tiếp theo

- Mốc nào cũng đúng mà giữa hai mốc vẫn sai. Ghi ở `.ai/local/knowledge/lessons-learned.md`.
- Milestone 7 là G7-7, cài từ địa chỉ thật. Việc F-006 trong `.ai/state/backlog.md`.
