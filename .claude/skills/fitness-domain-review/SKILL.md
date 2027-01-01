---
name: fitness-domain-review
description: "Review quy tắc bài tập, set, rep, hai bên, giây, tải, dây, điền sẵn và tiến bộ trong log tập Fitness."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Kiểm tra số liệu và quy tắc tập luyện

Đối chiếu D01 mục 6, D02, CR-01, QC-04 đến QC-08 trong docs/screens/README.md và checklist 03–07. Ghi rõ QC nào mới là dự thảo. Tính kết quả mẫu độc lập trước khi đọc kết quả chương trình.

| Tình huống | Điều cần chứng minh |
|---|---|
| Archer Pull-ups trái 5 phải 4 | Lưu hai giá trị trong một hiệp. Với bài giữ đổi bên, chỉ ghi khi xong cả hai bên. |
| Tạ đôi, tạ đeo, dây trợ lực | Phân biệt kg mỗi tay, tổng kg đeo và lực đỡ. Dây nhẹ hơn là ít hỗ trợ hơn. Không cộng ba loại thành một tải. |
| 7/14 hiệp, thêm 3 hiệp | Từ 50% thành 7/17, làm tròn theo đặc tả. Bỏ qua vẫn ở mẫu số. Hoàn tác phải đảo đúng phép tính. |
| Thay sau 1/3 hiệp | Giữ hiệp cũ, giao 2 hiệp còn lại cho bài mới. Khi lưu kế hoạch kiểm tra số hiệp gốc và thay đổi thủ công. |
| WPU 7 rep × 8 kg rồi 11 rep × 3 kg | Đọc lại tải từng hiệp sau reload, lặp cả dưới hai mục cùng mã. Không lẫn Archer. Hiệp thứ hai điền đúng 11 và 3 khi có lần trước tương ứng. |
| Tăng tạ hoặc giảm trợ lực | Kiểm tra cận dưới mỗi bên. Ở cùng tải so rep hoặc giây. Xét nhánh tốt nhất cùng tải khi cần. Không tự tăng mục tiêu. |
| Nghỉ 90–120 giây | Chỉ chạy khi bấm, báo từng mốc một lần, không tự ghi hiệp. Phân biệt đếm chuẩn bị và đếm giữ. |

Kiểm tra cả hiệp dư, lần đầu, mục lặp trong buổi cũ và mới, thứ tự khác nhau, thay về bài gốc, buổi đã mở lại, sửa và xóa số cũ. So kết quả trên S03, S04, S08, S09 và S10 với dữ liệu lưu. Báo riêng sai lưu, sai suy ra và sai hiển thị, kèm bộ dữ liệu tối thiểu, phép tính và ca hồi quy cho Claude.
