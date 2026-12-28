# Hướng dẫn cho AI

Quy trình bắt buộc nằm trong [MASTER-PROMPT.md](MASTER-PROMPT.md). Trước khi làm việc, đọc:

- [docs/README.md](docs/README.md): mục lục và phiên bản có hiệu lực
- [docs/APPROVALS.md](docs/APPROVALS.md): nhật ký duyệt
- [docs/HANDOFF.md](docs/HANDOFF.md): trạng thái và việc tiếp theo

Yêu cầu của chủ dự án từ 2026-12-28:

- Commit và push thẳng lên `main`. Không tách nhánh, không mở pull request.
- Từ G4, Claude Code triển khai và bàn giao. OpenAI Codex review độc lập, yêu cầu sửa hoặc duyệt thay chủ dự án, kể cả từng phần G7. Đọc quyết định mới nhất trong [nhật ký duyệt](docs/APPROVALS.md).
- Claude chỉ chuyển cổng sau khi có bản duyệt đúng phiên bản và phạm vi. Khi Codex đã duyệt thay, không cần xin duyệt lại. Nếu còn vấn đề chỉ chủ dự án quyết định được, dừng riêng phần phụ thuộc và tiếp tục các việc độc lập được phép.

## Phối hợp với OpenAI Codex

Chủ dự án là Product Owner và có quyền phê duyệt cuối cùng. Claude Code là Developer: thiết kế, viết mã, kiểm thử, sửa lỗi, cập nhật tài liệu. Codex là Independent Reviewer, làm việc ở môi trường riêng. Hai bên chỉ trao đổi qua repository này.

**Trước khi làm:** `git fetch origin main`, đọc commit mới của Codex rồi fast-forward. Không force push, không ghi đè thay đổi của Codex. Push bị từ chối thì fetch, merge, kiểm tra lại rồi push.

**Khi bàn giao:**

1. Tự kiểm thử, commit và push hết thay đổi liên quan.
2. Ghi vào [docs/HANDOFF.md](docs/HANDOFF.md): cổng, phiên bản, phạm vi thay đổi, commit SHA, kết quả kiểm thử, phần chưa kiểm chứng, vấn đề còn mở.
3. Đặt trạng thái `READY_FOR_REVIEW` theo quy ước do Codex thiết lập. Chưa có quy ước thì ghi rõ là chưa đặt.
4. Dừng ở phạm vi vừa bàn giao và chờ review.

**Khi nhận review trong `docs/reviews/`:**

- Kiểm tra báo cáo áp dụng đúng phiên bản và commit đang xử lý.
- Tự tái hiện từng finding. Đúng thì sửa trong phạm vi đã duyệt và thêm kiểm thử. Không đồng ý thì nêu lý do kèm bằng chứng.
- Không sửa yêu cầu để hợp thức hóa lỗi. Không sửa hoặc xóa báo cáo gốc của Codex.
- Ghi cách xử lý từng finding, commit sửa và kết quả kiểm thử vào HANDOFF, rồi bàn giao lại.
- Sau tối đa 3 vòng sửa và review mà chưa thống nhất thì báo chủ dự án quyết định.

**Không được:** tự duyệt việc của mình, dùng agent nội bộ thay kết luận của Codex, tự tạo skill hoặc hệ thống điều phối của Codex.
