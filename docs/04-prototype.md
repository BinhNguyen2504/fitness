# D04 — Prototype bấm thử

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Chờ duyệt** |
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

Môi trường quan sát: Chromium giả lập khung 390×844, ngày 2026-12-28. **Chưa có kết quả trên iPhone thật.** Lệnh chạy lại: `node tools/test.mjs` trong `prototype`.

| Mã | Tác vụ | Mong đợi | Quan sát |
|---|---|---|---|
| T01 | Tập trọn Upper 1, không sửa số | 25 hiệp, 100%, đúng 55 chạm như D02 | Đạt, 55 chạm |
| T02 | Ngoại lệ D02 mục 7: WPU 2/4, thay L-Sit Dips bằng Ring Dips, quay lại, xem hướng dẫn khi nghỉ, kết thúc, Chỉ hôm nay | Giữ đúng hiệp, đồng hồ, plan không đổi | Đạt |
| T03 | Thay bài đang dở rồi lưu vào plan | Tổng 25 hiệp không đổi, plan nhận 3 hiệp gốc (A2) | Đạt |
| T04 | Hoàn tác | Trả lại hiệp, số và đồng hồ nghỉ trước đó | Đạt |
| T05 | Chạm đúp ở Xong hiệp và Bắt đầu nghỉ | Không ghi thừa, không nhảy bước | Đạt với khóa 1 giây |
| T06 | Chạm đúp ở Kết thúc buổi | Không đóng luôn trang kết thúc (A1) | Đạt |
| T07 | Đóng rồi mở lại giữa buổi | Đúng bài, đúng hiệp, đồng hồ vẫn đúng. Hiệp giây đang chạy thì chưa ghi | Đạt |
| T08 | Buổi dở quá 12 giờ | Hỏi lại H03 | Đạt |
| T09 | Kết thúc khi chưa ghi hiệp nào | Không lưu | Đạt sau khi sửa lỗi |
| T10 | Bắt đầu buổi khác khi còn buổi dở | Hỏi H04, rồi hỏi lưu plan ở S01 (A3) | Đạt |
| T11 | Sửa số điền sẵn, sửa hiệp đã ghi, gõ số trực tiếp | Lưu đúng, dấu phẩy và dấu chấm đều nhận | Đạt |
| T12 | Bài tính giây: hủy, giữ, đủ mục tiêu, dừng, sửa | Hủy không ghi, đảo màu ở mốc, ghi khi dừng | Đạt |
| T13 | Đồng hồ nghỉ ở mốc 1:30 và 2:00 | Đổi màu, đổi nhãn | Đạt |
| T14 | Bỏ qua, đổi số hiệp, thêm bài, đổi thứ tự | Tổng cập nhật đúng QT-14 | Đạt |
| T15 | Soạn buổi mới trên điện thoại, hủy khi chưa lưu | Hỏi lại, lưu đúng | Đạt sau khi sửa lỗi |
| T16 | Soạn trên máy tính, gõ số, chọn dây, kéo đổi thứ tự | Lưu đúng | Đạt |
| T17 | Sửa hướng dẫn, khôi phục bản gốc, thêm bài của tôi | Đúng | Đạt |
| T18 | Sửa và xóa buổi đã tập | Hỏi trước khi xóa | Đạt |
| T19 | Kết thúc nhầm rồi tập tiếp | Không lưu trùng buổi | Đạt |
| T20 | Tiến bộ | Nói rõ hơn bao nhiêu rep, kg, giây hoặc dây (NT-26, QT-13), gồm cả hơn kết quả tốt nhất ở cùng mức tạ | Đạt |
| T21 | Mở và đóng hướng dẫn 3D 10 lần, đổi bài 3D | Chỉ còn một khung 3D, không lỗi | Đạt, chưa đo bộ nhớ và nhiệt |
| T22 | Kéo trong khung 3D và ngoài khung | Trong khung chỉ xoay, ngoài khung chỉ cuộn | Đạt, cảm ứng giả lập |
| T23 | Mở trong khung bị hạn chế, có và không có bộ nhớ trình duyệt | 3D vẫn chạy | Đạt |

### Lỗi tìm thấy khi thử và đã sửa

- Kết thúc buổi chưa ghi hiệp nào làm ứng dụng ngừng phản hồi.
- Vừa gõ tên buổi xong thì lần chạm Hủy hoặc Lưu đầu tiên bị mất.
- Sửa “Nghỉ từ” rồi nhấn Tab, ô “Nghỉ đến” còn số cũ và ghi đè lại.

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

## 5. Chỗ prototype khác tài liệu

| Khác | Hướng xử lý |
|---|---|
| Bản đang soạn không được giữ khi đóng ứng dụng, D02 yêu cầu giữ nháp | Theo D02, đặc tả ở G5 |
| Trên máy tính, thêm bài bằng nút Thêm, không kéo từ thư viện. Sắp xếp bằng kéo hoặc nút Lên, Xuống thay cho menu ⋯ | Đề xuất giữ cách của prototype |
| S01 chưa báo buổi nào chưa tải đủ 3D | Đặc tả ở G5 |
| Đăng xuất chưa chặn khi còn buổi chờ gửi | Theo D02, đặc tả ở G5 |
| So với mockup G3 v1.1: B01 thêm dòng “15/25 hiệp, 6/10 bài, 60%”, ô giờ nghỉ để trống ghi “Không”, đơn vị tạ hiện cả ở cửa sổ hẹp, S08 báo thêm “Tốt nhất với 8 kg: 7 rep” theo nhánh hai của QT-13 | Theo [review G3 v1.1](reviews/G3-v1.1.md). Giữ theo prototype |
| Chạm Upper 1 trên máy tính mở trang xem riêng | Đã ghi ở D03 mục 5 |

## Lịch sử

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v1.0 | 2026-12-28 | Bản đầu, 23 tác vụ thử tự động |
