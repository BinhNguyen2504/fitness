# D04 — Prototype bấm thử

| | |
|---|---|
| Phiên bản | v1.3 |
| Trạng thái | **Đã duyệt thay** bởi Codex, [vòng 2 trên Chromium](reviews/G4-v1.3-r2-2e6f281f252a.md). Trên iPhone thật mới có P1 và P3, xem [mục 4](#4-việc-cần-thử-trên-iphone-thật) |
| Căn cứ | [D01 v1.2](01-product.md), [D02 v1.1](02-ux.md), [D03 v1.1](03-ui.md) |
| Mã nguồn | [prototype/](../prototype/), độc lập với sản phẩm |
| Bản mở được | [Tập, bản thử](https://claude.ai/artifact/GB93kzLFtEANssMgFsdXoR), chỉ tài khoản chủ dự án mở được |

## 1. Mở trên iPhone

1. Mở đường dẫn ở trên trong Safari hoặc ứng dụng Claude, đăng nhập đúng tài khoản.
2. Đợi hình 3D hiện. Trang nặng khoảng 2,7 MB và chỉ tải một lần khi mở.
3. Để thử từ đầu: Cài đặt → Đặt lại dữ liệu mẫu.

Muốn tự dựng lại từ mã: chạy `npm ci` trong `spikes/3d-body`, rồi `node build.mjs` trong `prototype`. Kết quả là một tệp `prototype/dist/index.html` mở được trực tiếp.

## 2. Phần nào thật, phần nào mô phỏng

| Phần | Mức độ |
|---|---|
| Ghi hiệp, sửa, hoàn tác, đồng hồ nghỉ, đồng hồ giữ, đổi bài, kết thúc, lịch sử, soạn buổi, sửa hướng dẫn | Chạy thật với dữ liệu mẫu, lưu trên máy đang mở |
| 3D của 6 bài: Pike Push-ups, Tricep extension, Weighted Pull-ups, Archer Pull-ups, L-Sit Dips, Passive Hang | Chạy thật, xoay và phóng to được |
| 3D của Skin The Cat, xoay vai, dang vai, đẩy vai | Chưa có, dùng hình nhóm cơ có ghi chú |
| Hướng dẫn | Bản tự soạn, chưa được thẩm định chuyên môn. Bài ngoài Upper 1 chưa có |
| Ngày hôm nay và 12 buổi trong lịch sử | Cố định, là số ví dụ |
| Đăng nhập, đồng bộ, hộp thoại H01 | Chỉ có giao diện |
| Dùng khi mất mạng, cài lên màn hình chính | Chưa có, kiểm chứng ở G6 |
| Giữ màn hình sáng, tải bản sao lưu | Có trong mã, nhưng trang xem thử chặn hai việc này |

## 3. Bảng tác vụ thử

Môi trường quan sát: Chromium giả lập khung 390×844, ngày 2026-12-28. **Chưa có kết quả trên iPhone thật.** Lệnh chạy lại: `node tools/test.mjs` trong `prototype`, 46 kịch bản. Kịch bản 3D chạy sau cùng, một mình. Cột Phản hồi ghi ý kiến của các lần review, phần còn lại chưa có phản hồi.

| Mã | Tác vụ | Mong đợi | Quan sát | Phản hồi |
|---|---|---|---|---|
| T01 | Tập trọn Upper 1, không sửa số | 25 hiệp, 100%, đúng 55 chạm như D02 | Đạt, 55 chạm | Chờ chủ dự án |
| T02 | Ngoại lệ D02 mục 7: WPU 2/4, thay L-Sit Dips bằng Ring Dips, quay lại, xem hướng dẫn khi nghỉ, kết thúc, Chỉ hôm nay | Giữ đúng hiệp, đồng hồ, plan không đổi | Đạt | Chờ chủ dự án |
| T03 | Thay bài đang dở rồi lưu vào plan | Tổng 25 hiệp không đổi, plan nhận 3 hiệp gốc (A2) | Đạt | Chờ chủ dự án |
| T04 | Hoàn tác | Trả lại hiệp, số và đồng hồ nghỉ trước đó | Đạt | Review: hỏng khi bài đã bị thay. Đã sửa |
| T05 | Chạm đúp ở Xong hiệp và Bắt đầu nghỉ | Không ghi thừa, không nhảy bước | Đạt với khóa 1 giây | Review: chạm đúp Bắt đầu tự hủy. Đã sửa |
| T06 | Chạm đúp ở Kết thúc buổi | Không đóng luôn trang kết thúc (A1) | Đạt | Chờ chủ dự án |
| T07 | Đóng rồi mở lại giữa buổi | Đúng bài, đúng hiệp, đồng hồ vẫn đúng. Hiệp giây đang chạy thì chưa ghi | Đạt | Review: ảnh lớn làm ngừng lưu mà không báo. Đã sửa |
| T08 | Buổi dở quá 12 giờ | Hỏi lại H03 | Đạt | Chờ chủ dự án |
| T09 | Kết thúc khi chưa ghi hiệp nào | Không lưu | Đạt sau khi sửa lỗi | Review: còn sót sau khi quay lại tập rồi hoàn tác. Đã sửa |
| T10 | Bắt đầu buổi khác khi còn buổi dở | Hỏi H04, rồi hỏi lưu plan ở S01 (A3) | Đạt | Review: xóa plan để lại thẻ trống. Đã sửa |
| T11 | Sửa số điền sẵn, sửa hiệp đã ghi, gõ số trực tiếp | Lưu đúng, dấu phẩy và dấu chấm đều nhận | Đạt | Chờ chủ dự án |
| T12 | Bài tính giây: hủy, giữ, đủ mục tiêu, dừng, sửa | Hủy không ghi, đảo màu ở mốc, ghi khi dừng | Đạt | Review: mất mức dây, hiện thiếu một bên. Đã sửa |
| T13 | Đồng hồ nghỉ ở mốc 1:30 và 2:00 | Đổi màu, đổi nhãn | Đạt | Chờ chủ dự án |
| T14 | Bỏ qua, đổi số hiệp, thêm bài, đổi thứ tự | Tổng cập nhật đúng QT-14 | Đạt | Review: thay lại bài gốc vẫn bị coi là đổi, bỏ qua bài cuối không có nút kết thúc. Đã sửa |
| T15 | Soạn buổi mới trên điện thoại, hủy khi chưa lưu | Hỏi lại, lưu đúng | Đạt sau khi sửa lỗi | Chờ chủ dự án |
| T16 | Soạn trên máy tính, gõ số, chọn dây, kéo đổi thứ tự | Lưu đúng | Đạt | Chờ chủ dự án |
| T17 | Sửa hướng dẫn, khôi phục bản gốc, thêm bài của tôi | Đúng | Đạt | Chờ chủ dự án |
| T18 | Sửa và xóa buổi đã tập | Hỏi trước khi xóa | Đạt | Chờ chủ dự án |
| T19 | Kết thúc nhầm rồi tập tiếp | Không lưu trùng buổi | Đạt | Chờ chủ dự án |
| T20 | Tiến bộ | Nói rõ hơn bao nhiêu rep, kg, giây hoặc dây (NT-26, QT-13), gồm cả hơn kết quả tốt nhất ở cùng mức tạ | Đạt | Review: báo nhầm dây nhẹ hơn. Đã sửa cùng T12 |
| T21 | Mở và đóng hướng dẫn 3D 10 lần, đổi bài 3D | Chỉ còn một khung 3D, không lỗi | Đạt, chưa đo bộ nhớ và nhiệt | Chờ chủ dự án |
| T22 | Kéo trong khung 3D và ngoài khung | Trong khung chỉ xoay, ngoài khung chỉ cuộn | Đạt, cảm ứng giả lập | Chờ chủ dự án |
| T23 | Mở trong khung bị hạn chế, có và không có bộ nhớ trình duyệt | 3D vẫn chạy | Đạt | Chờ chủ dự án |
| T24 | Sửa plan trong lúc đang tập, cuối buổi chọn Lưu vào plan | Hỏi H01, không mất phần vừa sửa, bài đã bỏ không sống lại (QT-16) | Đạt sau khi sửa lỗi ở v1.2 | Review nêu hai lần |
| T25 | Xoay ngang máy ở mọi trạng thái của S03, 844×390, 667×375, 932×430 | Nút chính luôn trong màn hình | Đạt | Review nêu |
| T26 | Hai buổi cùng chờ hỏi lưu plan, đóng ứng dụng khi H01 đang mở | Đủ thẻ, không mất thay đổi | Đạt | Review nêu |
| T27 | Một lần tập có nhiều mức: 8 kg, 3 kg, không tạ, và dây 30 kg, 10 kg, không dây. Xem S04, S10 sau khi tải lại | Mỗi hiệp ghi mức của nó, đúng thứ tự. Cùng mức thì ghi gọn một lần | Đạt sau khi sửa lỗi ở v1.3 | Codex, G4-01 |
| T28 | Thêm lại Weighted Pull-ups trong cùng buổi, hiệp nhiều rep nhất và nặng nhất đều ở mục sau, có tập cả Archer Pull-ups | S04 đủ hiệp, mỗi hiệp tính một lần, đúng hai kết quả tốt nhất, không lẫn Archer | Đạt sau khi sửa lỗi ở v1.3 | Codex, G4-02 |
| T29 | Tập lại sau buổi có hai mục cùng bài | Số điền sẵn và tiến bộ đếm hiệp nối tiếp qua các mục. Bài đã tập ở một mục thì không tính là bỏ | Đạt sau khi sửa lỗi ở v1.3 | Codex nêu cách đếm |

### Lỗi tìm thấy khi thử và đã sửa

- Hai lỗi ở [review Codex v1.2](reviews/G4-v1.2.md): S04 ghi chung một mức tạ cho các hiệp khác mức, và bỏ sót lần thứ hai của cùng một bài trong buổi. Cùng nguyên nhân còn ở S10, số điền sẵn, phần tiến bộ của S08 và mục Hay bỏ, đã sửa luôn.
- Kết thúc buổi chưa ghi hiệp nào làm ứng dụng ngừng phản hồi.
- Vừa gõ tên buổi xong thì lần chạm Hủy hoặc Lưu đầu tiên bị mất.
- Sửa “Nghỉ từ” rồi nhấn Tab, ô “Nghỉ đến” còn số cũ và ghi đè lại.
- Sáu lỗi và bảy góp ý ở [review G4 v1.0](reviews/G4-v1.0.md), mỗi lỗi có kịch bản kiểm thử riêng.
- Một lỗi và bốn góp ý ở [review G4 v1.1](reviews/G4-v1.1.md): “Giữ cả hai” làm bài vừa bỏ sống lại, máy nằm ngang, thẻ hỏi plan.

## 4. Việc cần thử trên iPhone thật

Chỉ chủ dự án làm được. Khoảng mười chạm, ghi lại điều thấy khó chịu.

| Mã | Thao tác | Cần biết |
|---|---|---|
| P1 | Mở bản thử, vào Upper 1, sang Weighted Pull-ups | 3D có hiện và chạy mượt không |
| P2 | Đặt máy lên kệ đúng chỗ thường để | Số hiệp, đồng hồ và hình có đọc được không |
| P3 | Xong hiệp, bắt đầu nghỉ, khóa màn hình khoảng một phút rồi mở lại | Đồng hồ có đúng không |
| P4 | Bấm Bắt đầu ở Passive Hang rồi lên xà | 5 giây chuẩn bị có đủ không |
| P5 | Xoay mô hình, cuộn trang hướng dẫn | Có bị xoay hay cuộn nhầm không |
| P6 | Nhìn mô hình giải phẫu trong cả buổi | Có dễ chịu không, hay muốn hình ít lộ xương hơn |

Cần kèm mẫu iPhone và phiên bản iOS.

**Kết quả đã có**, bổ sung sau khi D04 v1.3 được duyệt, không đổi nội dung bản thử:

| Mã | Kết quả | Máy | Nguồn |
|---|---|---|---|
| P1 | Đạt | iPhone 14 Pro, iOS 27 | Chủ dự án xác nhận ngày 2026-12-29, Codex ghi lại ở [bàn giao](HANDOFF.md#xác-nhận-thử-trên-iphone-thật-2026-12-29) |
| P3 | Đạt | iPhone 14 Pro, iOS 27 | Như trên |

Đây là nhận xét của người dùng, không có số đo. P2, P4, P5, P6 chưa có kết quả riêng.

## 5. Chỗ prototype khác tài liệu

| Khác | Hướng xử lý |
|---|---|
| Bản đang soạn không được giữ khi đóng ứng dụng, D02 yêu cầu giữ nháp | Theo D02, đặc tả ở G5 |
| Trên máy tính, thêm bài bằng nút Thêm, không kéo từ thư viện. Sắp xếp bằng kéo hoặc nút Lên, Xuống thay cho menu ⋯ | Đề xuất giữ cách của prototype |
| S01 chưa báo buổi nào chưa tải đủ 3D | Đặc tả ở G5 |
| Đăng xuất chưa chặn khi còn buổi chờ gửi | Theo D02, đặc tả ở G5 |
| So với mockup G3 v1.1: B01 thêm dòng “15/25 hiệp, 6/10 bài, 60%”, ô giờ nghỉ để trống ghi “Không”, đơn vị tạ hiện cả ở cửa sổ hẹp, S08 báo thêm “Tốt nhất với 8 kg: 7 rep” theo nhánh hai của QT-13 | Theo [review G3 v1.1](reviews/G3-v1.1.md). Giữ theo prototype |
| Chạm Upper 1 trên máy tính mở trang xem riêng | Đã ghi ở D03 mục 5 |

Danh sách đầy đủ so với đặc tả ở [bảng truy vết mục 5](05-traceability.md#5-chỗ-tài-liệu-khác-bản-thử).

## Lịch sử

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v1.0 | 2026-12-28 | Bản đầu, 23 tác vụ thử tự động |
| v1.1 | 2026-12-28 | Sửa theo [review v1.0](reviews/G4-v1.0.md), thêm cột phản hồi và T24. B01 hiện bài đã bị thay để sửa được hiệp cũ |
| v1.2 | 2026-12-28 | Sửa theo [review v1.1](reviews/G4-v1.1.md): trộn H01, máy nằm ngang, thẻ hỏi. S11 có ô mật khẩu. Thêm T25, T26 |
| v1.3 | 2026-12-28 | Sửa theo [review Codex v1.2](reviews/G4-v1.2.md): mức tạ và dây của từng hiệp, bài có nhiều mục trong một buổi. Thêm T27 đến T29 |
