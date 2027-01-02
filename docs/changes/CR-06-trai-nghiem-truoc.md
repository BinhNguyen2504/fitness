# CR-06 — Trải nghiệm trước, kiểm thử và review tổng sau cùng

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Chủ dự án yêu cầu ngày 02/01/2027** |
| Phạm vi | Cách làm việc từ đây đến khi phát hành. Không đổi tính năng, màn hình hay dữ liệu |

## Lời chủ dự án

> “Do hiện tại giao diện, luồng sử dụng vẫn có khả năng thay đổi cho đến khi app done nên tôi không muốn round review ở mỗi gate nữa, round review độc lập sẽ thực hiện sau cùng khi sản phẩm đã done. Đương nhiên trong quá trình tạo app thì vẫn note lại đầy đủ tài liệu để làm cơ sở cho round review tổng.”

> “trong suốt quá trình xây dựng sản phẩn vẫn sẽ có phát sinh CR hay thay đổi có thể là giao diện hay cả luồng sử dụng, nên những việc như review hay run test xuyên suốt quá trình là không cần thiết, tập trung xây dựng app cho tôi đánh giá trải nghiệm tốt rồi mới đảm bảo chất lượng tuyệt đối của sản phẩm”

> “viết test như e2e hay tiêu chí review thì vẫn viết vẫn bổ sung song song quá trình create nhưng không run ngay trong quá trình đang còn xây dựng app, trong lúc dựng chỉ cần chạy unit test đơn giản theo từng feature”

## Hai chặng

| | Chặng 1: xây dựng và dùng thử | Chặng 2: bảo đảm chất lượng |
|---|---|---|
| **Bắt đầu** | Từ 02/01/2027 | Khi chủ dự án xác nhận trải nghiệm đã tốt, ghi ngày vào `gates.product_done` |
| **Làm** | Tính năng, góp ý, CR. Viết song song unit test đơn giản, ca E2E, [tiêu chí review](../05-release/review-criteria.md) | Bổ sung test còn thiếu, chạy hết, sửa lỗi |
| **Chạy** | Lint, kiểu dữ liệu, unit test của tính năng đang làm | Toàn bộ unit test, độ phủ, trình duyệt, đồng bộ, đăng nhập, chuỗi ngẫu nhiên, đo 3D |
| **Review độc lập** | Không | Một đợt cho cả sản phẩm ở G8, tối đa 3 vòng |
| **Dữ liệu** | Chỉ dữ liệu thử | Chỉ dữ liệu thử, tới khi phát hành |

Chặng 1 có bao nhiêu lượt dùng thử và góp ý cũng được. Muốn đổi luồng hay giao diện sau khi chặng 2 đã bắt đầu thì quay lại chặng 1.

## Khác với trước

- **G7-5, G7-6, G7-7 không có vòng 3 riêng.** Năm phát hiện của [vòng 2](../reviews/G7-5-v1.1-r2-3c23e3901d8a.md) thành việc F-022 đến F-026. Lần bàn giao kế tiếp là G8 v1.0.
- **Nguyên tắc “sang phần sau khi phần trước được duyệt”** ở mục 1 của [D06](../06-delivery-plan.md) và điểm dừng từng phần của G7 trong [MASTER-PROMPT](../../MASTER-PROMPT.md) không còn áp dụng. Phần còn lại giữ nguyên.
- **Giữ nguyên:** quyền chỉ của chủ dự án, [CR-02 v1.4](CR-02-thu-iphone-that.md) về R4 và R5 trước buổi tập thật đầu tiên, thẩm định O-03.

## Mốc cho review tổng

Người review cần biết phần nào đã được duyệt và duyệt ở đâu. Từ mốc này trở đi chưa có gì được duyệt.

| Phần | Trạng thái |
|---|---|
| G7-1 v1.2, G7-2 v1.3, G7-3 v1.1, G7-4 v1.7 | Đã duyệt, xem [nhật ký](../APPROVALS.md). Giao diện và chữ đã đổi sau đó theo CR-04, CR-05 nên cần thử lại |
| G7-5, G7-6, G7-7, CR-04, CR-05 | **Chưa duyệt.** Lần review gần nhất ở commit `3c23e3901d8af56b3c43b2e094c48978fb11f346` |
| Mọi thay đổi sau commit đó | **Chưa review** |

Người review tổng xét cả sản phẩm, không chỉ phần chưa duyệt.

## Hồ sơ phải giữ trong chặng 1

- Mỗi thay đổi khác bản đã duyệt có CR và đặc tả ghi đúng điều đang có.
- Mỗi tính năng có ca E2E và tiêu chí review mới nhất. Tính năng bị bỏ thì bỏ cả hai.
- Quyết định tự chọn ghi ở `.ai/state/decisions/`.
- Lỗi đã biết, ca chưa thử, lần chạy thật gần nhất ghi ở [QA](../qa/phan-7.md). Không ghi “đạt” cho ca chưa chạy.
