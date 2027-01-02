---
name: independent-review
description: "Điều phối review độc lập repo fitness khi Claude bàn giao, kiểm tra đúng commit, chọn skill theo rủi ro và ghi quyết định G4–G8."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Review cổng của Fitness

**Chỉ chạy ở G8** (`docs/changes/CR-06-trai-nghiem-truoc.md`): khi `gates.product_done` trong `.ai/project.yaml` có ngày và chủ dự án đã xác nhận trải nghiệm. Trước đó không review. Phạm vi là cả sản phẩm, gồm các phần đã duyệt trước CR-04 và CR-05. Kiểm mọi mục trong `docs/05-release/review-criteria.md`.

Đọc từ gốc Git. Với lịch tự động, kiểm tra giờ dừng thử nghiệm trong AGENTS.md trước cả khi nhận việc và trước khi công bố. Đọc docs/COLLABORATION.md, docs/HANDOFF.md, docs/APPROVALS.md, docs/README.md và phần cổng tương ứng trong MASTER-PROMPT.md. Xác nhận phạm vi ủy quyền mới nhất.

1. Lấy main mới nhất, ghi BASE và chạy `python3 docs/tools/workflow.py status`. Chỉ ghi quyết định khi actor là REVIEWER, READY_FOR_REVIEW, HEAD = state_commit = BASE và HEAD^ = target_commit. Diff bàn giao chỉ được có HANDOFF và WORKFLOW. Khi được hỏi tư vấn riêng, chỉ trả nhận xét.
2. Xem bản review trước và toàn bộ diff từ SHA đã review tới target. Lần đầu đối chiếu toàn bộ cổng. Ghép từng mã lỗi cũ với ca xác minh và kết quả mới. Phân biệt bản duyệt và nháp. Giữ nguyên mã Claude để bảo đảm độc lập.
3. Mở SKILL.md của từng kỹ năng liên quan trong thư mục cùng cấp. Dùng bảng dưới cùng docs/REVIEW-CHECKLIST.md. Đọc các tệp trực tiếp, không cần tạo agent con.

| Phạm vi | Skill cần đọc |
|---|---|
| Mọi cổng | fitness-product-review, fitness-qa |
| Set, tiến bộ, lịch sử, thời gian nghỉ | fitness-domain-review |
| Hướng dẫn, an toàn, biến thể | exercise-safety, exercise-biomechanics |
| Mô hình, nguồn, chuyển động | 3d-motion-review, exercise-biomechanics |
| Màn hình, điều hướng, cảm ứng | workout-ux-review |
| Lưu, khôi phục, đồng bộ, quyền | data-integrity-review |
| Mã, kiến trúc, chi phí, phát hành | technical-code-review |

4. G4 đánh giá prototype và ghi riêng thiết bị chưa thử. G5 đối chiếu tất cả đặc tả và khác biệt. G6 kiểm tra các điều kiện thật trước khi tạo app. G7 duyệt đúng phần. G8 xét cả sản phẩm, phân biệt quyết định nghiệm thu và quyền phát hành. Báo cáo G8 có thêm dòng `<!-- result: approved -->` hoặc `<!-- result: changes requested -->` để `ai check` đọc.
5. Tổng hợp các phát hiện trùng nguyên nhân. P0 là rủi ro nghiêm trọng về an toàn, dữ liệu hay riêng tư. P1 làm sai luồng chính. P2 có cách đi tiếp. P3 là tinh chỉnh. Nêu rõ mục chặn, căn cứ và cách tái hiện. Không biến đề xuất thành điều kiện duyệt.
6. Tạo duy nhất tệp new_report. Dòng đầu `# <gate> <version> · <decision>`, tiếp theo SHA đầy đủ, phạm vi, kết quả đã chạy, giới hạn và hành động. Dùng APPROVED khi đủ bằng chứng, CHANGES_REQUESTED khi Claude có thể sửa, NEED_EXPERT khi cần thẩm định hoặc NEED_OWNER khi cần quyết định riêng hoặc hết ba vòng vẫn còn lỗi chặn. Lỗi hạ tầng tạm thời giữ nguyên lượt.
7. Thực hiện đúng các bước decide, kiểm tra, push và đọc lại theo docs/COLLABORATION.md. Bỏ kết luận nếu BASE đã thay đổi. Chỉ cập nhật tài liệu điều phối và báo cáo, không công khai dữ liệu riêng hoặc bí mật.
