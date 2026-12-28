# Hướng dẫn cho AI

Quy trình bắt buộc nằm trong [MASTER-PROMPT.md](MASTER-PROMPT.md). Trước khi làm việc, đọc:

- [docs/README.md](docs/README.md): mục lục và phiên bản có hiệu lực
- [docs/APPROVALS.md](docs/APPROVALS.md): nhật ký duyệt
- [docs/HANDOFF.md](docs/HANDOFF.md): trạng thái và việc tiếp theo
- [Quy trình Claude và Codex](docs/COLLABORATION.md) và [lượt đang mở](docs/WORKFLOW.json). Sau khi đồng bộ main, chạy `python3 docs/tools/workflow.py status`. Chỉ xử lý đúng vai trò và cổng được giao.

Yêu cầu của chủ dự án từ 2026-12-28:

- Commit và push thẳng lên `main`. Không tách nhánh, không mở pull request.
- Từ G4, Claude Code triển khai và bàn giao. OpenAI Codex review độc lập, yêu cầu sửa hoặc duyệt thay chủ dự án, kể cả từng phần G7. Đọc quyết định mới nhất trong [nhật ký duyệt](docs/APPROVALS.md).
- Claude chỉ chuyển cổng sau khi có bản duyệt đúng phiên bản và phạm vi. Khi Codex đã duyệt thay, không cần xin duyệt lại. Nếu còn vấn đề chỉ chủ dự án quyết định được, dừng riêng phần phụ thuộc và tiếp tục các việc độc lập được phép.
