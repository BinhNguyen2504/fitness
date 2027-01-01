# Milestone 5: Đồng bộ và sao lưu (G7-5)

- **Ngày:** 2027-01-01 · **CI giai đoạn 6:** [xanh](https://github.com/BinhNguyen2504/fitness/actions/runs/53125181909) tại `b421cd0`
- **Chưa review độc lập.** G7-5, G7-6 và G7-7 được bàn giao cùng một lượt. Chi tiết kiểm thử: [QA phần 5](../qa/phan-5.md)

## Dùng được gì

- Đăng nhập một lần trên mỗi máy, rồi plan, buổi tập, bài tự thêm và ảnh có ở cả hai máy.
- Mất mạng vẫn tập, soạn và sửa như thường. Có mạng thì ứng dụng tự gửi phần còn chờ.
- Hai máy cùng sửa một buổi trong plan thì ứng dụng hỏi, nêu đúng máy nào đổi gì. Số liệu đã tập thì tự trộn, không hỏi.
- Tải và nạp bản sao lưu ở Cài đặt. Ứng dụng không cho đăng xuất khi còn phần chỉ máy này có, trừ khi đã có bản sao lưu giữ hộ.

**Chưa dùng được với tài khoản thật.** Project Supabase thật đã có bảng, trùng `schema.sql`, còn trống. Kho ảnh của `photos.sql` chưa dựng, việc này cần chủ dự án. Địa chỉ thử vẫn là bản không có đăng nhập.

Cách thử trên máy tính: xem [QA phần 5](../qa/phan-5.md#cách-thử).

## Màn hình thật

Chromium, dữ liệu mẫu, không phải ảnh máy thật.

| Đăng nhập | Cài đặt | Nạp bản sao lưu |
|---|---|---|
| ![Đăng nhập](screens/m5-S11-390.png) | ![Dữ liệu và tài khoản ở Cài đặt](screens/m5-S12-390.png) | ![Nạp bản sao lưu](screens/m5-S12-nap-390.png) |

| Chặn đăng xuất | Hai máy cùng sửa |
|---|---|
| ![Còn buổi chưa gửi](screens/m5-dang-xuat-390.png) | ![Chọn bản để giữ](screens/m5-H01-390.png) |

![Cài đặt trên máy tính](screens/m5-S12-1440.png)

## Agent đã tự thử

1. 34 ca nghiệm thu của phần 5, bấm qua giao diện trên hai hồ sơ trình duyệt, với Postgres thật chạy trên máy.
2. Toàn bộ ca của phần 1 đến 4, chạy lại trên mã của milestone này.
3. Chuỗi thao tác ngẫu nhiên, mỗi loại 250 chuỗi: không sai tổng, không mất hiệp.

## So với bản mẫu đã duyệt

So ở 390×844 và 1440×900. Ứng dụng chỉ có giao diện tối.

| Màn hình | Khác ở đâu | Đã sửa, hoặc vì sao giữ |
|---|---|---|
| S11 | Tiêu đề nhỏ, nội dung dính lên đỉnh | **Đã sửa** |
| S11 | Có nút Hiện ở ô mật khẩu | Giữ, theo [D05 S11](../screens/S11-dang-nhap.md) |
| S12 | Chữ dưới nút Tải bản sao lưu dính sát nút | **Đã sửa** |
| S12 | Có thêm Nghe thử, Nạp bản sao lưu, Tập khi mất mạng, Giới thiệu. Không có “Đặt lại dữ liệu mẫu” | Giữ, theo [D05 S12](../screens/S12-cai-dat.md) |
| H01 | Câu mô tả dùng dữ liệu mẫu khác | Giữ |
| Tất cả | Nội dung bắt đầu cao hơn khoảng 54 px | Giữ. Mockup chừa chỗ cho thanh trạng thái iPhone |

## Kiểm tra

| Mục | Kết quả | Mục tiêu |
|---|---|---|
| Unit test | 66/66 quy tắc, 30/30 trộn | tất cả qua |
| Coverage domain | 96,7 % | 80 % |
| E2E ngắn (web) | 3/3: S03-1, S10-1, đăng nhập. Đạt trên máy và trên CI | tất cả qua |
| E2E đã viết, chờ Phase 7 | 309/309 của phần 1 đến 4, 90/90 đồng bộ | hành trình quan trọng |
| Bản build iOS / Android | Không có, ứng dụng web | |

## Chưa xong và đã biết

- Chưa nối Supabase thật. Đăng nhập, Data API và kho ảnh trong bộ thử là giả lập.
- Chưa thử Safari, VoiceOver, iPhone thật. R4, R5, NT-23, O-03 chờ chủ dự án.
- **P3.** Đang xem S10 mà cửa sổ kia mở lại buổi thì báo nhầm là buổi đã bị xóa. D05 chưa có câu cho trường hợp này.
- Nếu riêng kho ảnh mất tệp còn cơ sở dữ liệu vẫn đủ dòng thì không máy nào tự nhận ra.

## Bài học, milestone tiếp theo

- Lỗi nặng của phần này đều có chung một dạng: câu trả lời về muộn, lúc dữ liệu đã đổi. Ghi ở `.ai/local/knowledge/lessons-learned.md`.
- Milestone 6 là G7-6, hình 3D của mọi bài Upper 1. Việc F-005 trong `.ai/state/backlog.md`.
