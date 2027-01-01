---
name: fitness-product-review
description: "Kiểm tra phạm vi, giá trị thực tế của Upper 1, tính nhất quán giữa yêu cầu, luồng, thiết kế và tiêu chí nghiệm thu ở từng cổng Fitness."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Truy vết từ nhu cầu đến kết quả

Đọc docs/README.md, docs/APPROVALS.md và đúng phiên bản đã duyệt của D01–D03. Dùng docs/05-traceability.md như bản đồ. Xem mục 01, 02 và 22 của checklist.

- Chọn điểm vào thực tế. Người dùng tự chọn Upper 1, xem bài cần làm, xem kỹ thuật, ghi hiệp, đổi bài rồi quay lại. Ghi bước thừa hoặc thông tin thiếu tại thời điểm cần dùng.
- Với mỗi thay đổi, lần theo YC → QT/LS → luồng D02 → màn hình và mockup D03 → ca nghiệm thu D05 → bằng chứng. Mở mục được dẫn, kiểm tra nội dung. Một liên kết tồn tại chưa chứng minh được hành vi.
- Tách kế hoạch, bản chụp của buổi đang tập và lịch sử. Chỉ đổi số rep thực tế không được làm đổi kế hoạch. Đổi bài rồi chọn Chỉ hôm nay phải giữ lịch sử nhưng giữ nguyên kế hoạch gốc. Kiểm tra ngoại lệ buổi 0 hiệp trong CR-01.
- Kiểm tra việc thêm tính năng như tự tăng tải, tự chọn buổi, quay video chấm điểm hoặc chia sẻ có căn cứ duyệt không. Nếu chưa có, ghi sai lệch phạm vi, không tự thêm.
- G5 đối chiếu từng khác biệt giữa D04 và đặc tả. G6 đối chiếu R1–R11, điều kiện P1/P3, CR-02 và quyền triển khai. G7 kiểm tra phạm vi từng phần, G8 kiểm tra đầy đủ NT và kế hoạch khôi phục.

Đầu ra là bảng mã yêu cầu, hành vi mong đợi, quan sát, mức độ, nguồn và việc cần làm. Ghi riêng các quyết định còn mở, chỉ rõ chúng chặn cổng hay chỉ chặn một phần sau.
