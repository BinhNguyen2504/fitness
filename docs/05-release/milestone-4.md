# Milestone 4: Lịch sử và tiến bộ (G7-4)

- **Ngày:** 2027-01-01 · **Mã sản phẩm:** `c5f1083` · **CI giai đoạn 6:** [xanh](https://github.com/BinhNguyen2504/fitness/actions/runs/53097575612) tại `78312d0`
- **Duyệt thay:** [agent review độc lập, v1.7, vòng 2 chu kỳ 3](../reviews/G7-4-v1.7-r2-c5f1083f2560.md). Chi tiết kiểm thử: [QA phần 4](../qa/phan-4.md)

## Dùng được gì

- Kết thúc buổi thì thấy tiến bộ so với lần trước của từng bài.
- Lịch sử có lịch tháng, số buổi trong tuần và tháng, các bài hay bỏ.
- Mở lại một buổi đã tập, sửa số ghi nhầm, xóa hiệp có Hoàn tác, xóa cả buổi sau khi được hỏi.
- Hết chỗ lưu hoặc mở hai cửa sổ: nếu không trộn được an toàn thì ứng dụng chặn lại, kho giữ nguyên.

Cách thử: xem [QA phần 4](../qa/phan-4.md#dùng-thử-trên-máy).

## Màn hình thật

Chromium, dữ liệu mẫu, không phải ảnh máy thật.

| Kết thúc buổi | Lịch sử | Buổi đã tập |
|---|---|---|
| ![Kết thúc buổi](screens/m4-S08-390.png) | ![Lịch sử](screens/m4-S09-390.png) | ![Buổi đã tập](screens/m4-S10-390.png) |

| Sửa hiệp | Hỏi trước khi xóa |
|---|---|
| ![Sửa hiệp](screens/m4-B02-390.png) | ![Hỏi xóa buổi](screens/m4-H05-390.png) |

![Lịch sử trên máy tính](screens/m4-S09-1440.png)

## Agent đã tự thử

1. 19 ca nghiệm thu của phần 4 và mọi ca của phần 1 đến 3, bấm qua giao diện: 305/305 trên mã sản phẩm `c5f1083`. Agent review chạy lại độc lập, cũng 305/305.
2. Sau khi đổi cách chờ trong bộ thử (F-002), chạy lại 81/81 ca lỗi G7-4. Mã sản phẩm không đổi.
3. Chuỗi thao tác ngẫu nhiên trên ứng dụng thật, nay có trong repo: `node test/fuzz.mjs`. 60 chuỗi một cửa sổ và 40 chuỗi hai cửa sổ, không lỗi. Với `rules.ts` của v1.6, cùng lệnh bắt được lỗi ở 4/250 chuỗi.

## So với bản mẫu đã duyệt

So S08, S09, S10, H05, B02 ở 390×844 và S09 ở 1440×900 với [mockup G3 v1.1](../../design/g3/v1.1/). Ứng dụng chỉ có giao diện tối.

| Màn hình | Khác ở đâu | Đã sửa, hoặc vì sao giữ |
|---|---|---|
| S09 | Có nút đổi tháng, dòng “Chờ gửi”, không hiện “Hay bỏ” với bộ 12 buổi mẫu | Giữ, theo [D05 S09](../screens/S09-lich-su.md) |
| Tất cả | Nội dung bắt đầu cao hơn khoảng 54 px | Giữ. Mockup chừa chỗ cho thanh trạng thái iPhone |
| B02 từ S10 | “Xóa hiệp này” dính sát “Xong”, khoảng cách 0 px | **Chưa sửa.** Có Hoàn tác nên không mất dữ liệu. Việc F-008 |

## Kiểm tra

| Mục | Kết quả | Mục tiêu |
|---|---|---|
| Unit test | 54/54 quy tắc, 30/30 trộn | tất cả qua |
| Coverage domain | 96,6 % | 80 % |
| E2E ngắn (web) | 2/2: S03-1, S10-1. Đạt trên CI và khi [chạy bằng tay](https://github.com/BinhNguyen2504/fitness/actions/runs/53097926818) | tất cả qua |
| E2E đã viết, chờ Phase 7 | Toàn bộ 305 ca trong `app/test/` | hành trình quan trọng |
| Bản build iOS / Android | Không có, ứng dụng web | |

## Chưa xong và đã biết

- **G7-4-16, P2.** Hai cửa sổ, Hoàn tác ở S10 đến muộn thì tổng thành 2/7. Phải sửa trước khi bật đồng bộ. Việc F-007.
- **G7-4-17, P2.** Kho treo hai lần liền nhau, mỗi lần quá 4 giây, thì báo nhầm và mất hiệp vừa ghi. Việc F-007.
- **P3.** Đang xem S10 mà cửa sổ kia mở lại buổi thì báo nhầm là buổi đã bị xóa. D05 chưa có câu cho trường hợp này.
- Khi bị chặn, các hiệp chưa lưu của cửa sổ đó chỉ còn đến lúc bấm “Tải bản mới nhất”. Hộp thoại liệt kê chúng trước.
- Chưa thử Safari, VoiceOver, iPhone thật, đồng bộ hai máy. R4, R5, NT-23, O-03 chờ chủ dự án.

## Bài học, milestone tiếp theo

- Sửa từng ca lỗi trộn làm G7-4 tốn tám lượt review. Điều kiện chung và chuỗi ngẫu nhiên mới chặn được cả nhóm lỗi. Ghi ở `.ai/local/knowledge/lessons-learned.md`.
- Milestone 5 là G7-5, đồng bộ và sao lưu. Bắt đầu từ F-007 trong `.ai/state/backlog.md`. Chủ dự án chuyển sang Codex từ đây.
