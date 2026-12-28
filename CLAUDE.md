# Hướng dẫn cho AI

## Hạn chạy thử của tác vụ tự động

Chỉ áp dụng cho phiên do lịch kích hoạt. Dừng trước **17:00 ngày 29/12/2026 giờ Việt Nam** (10:00 UTC). Khi bắt đầu, trước khi chốt lượt và ngay trước mỗi push, kiểm tra bằng `python3 docs/tools/workflow.py check-trial`. Nếu lệnh thất bại hoặc đã đến hạn, kết thúc lượt ngay, không nhận việc, không ghi lên GitHub và không tự gia hạn. Phiên thủ công theo yêu cầu của chủ dự án không phụ thuộc lịch này.

## Khởi động phiên

Quy trình bắt buộc nằm trong [MASTER-PROMPT.md](MASTER-PROMPT.md). Trước khi làm việc, đọc:

- [docs/README.md](docs/README.md): mục lục và phiên bản có hiệu lực
- [docs/APPROVALS.md](docs/APPROVALS.md): nhật ký duyệt
- [docs/HANDOFF.md](docs/HANDOFF.md): trạng thái và việc tiếp theo
- [Quy trình Claude và Codex](docs/COLLABORATION.md) và [lượt đang mở](docs/WORKFLOW.json). Sau khi đồng bộ main, chạy `python3 docs/tools/workflow.py status`. Chỉ xử lý đúng vai trò và cổng được giao.

Yêu cầu của chủ dự án từ 2026-12-28:

- Commit và push thẳng lên `main`. Không tách nhánh, không mở pull request.
- Từ G4, Claude Code triển khai và bàn giao. OpenAI Codex review độc lập, yêu cầu sửa hoặc duyệt thay chủ dự án, kể cả từng phần G7. Đọc quyết định mới nhất trong [nhật ký duyệt](docs/APPROVALS.md).
- Claude chỉ chuyển cổng sau khi có bản duyệt đúng phiên bản và phạm vi. Khi Codex đã duyệt thay, không cần xin duyệt lại. Nếu còn vấn đề chỉ chủ dự án quyết định được, dừng riêng phần phụ thuộc và tiếp tục các việc độc lập được phép.

## Phối hợp với OpenAI Codex

Chủ dự án là Product Owner và có quyền phê duyệt cuối cùng. Claude Code là Developer: thiết kế, viết mã, kiểm thử, sửa lỗi, cập nhật tài liệu. Codex là Independent Reviewer, làm việc ở môi trường riêng. Hai bên chỉ trao đổi qua repository này.

**Trước khi làm:** `git fetch origin main`, đọc commit mới của Codex rồi fast-forward. Không force push, không ghi đè thay đổi của Codex. Nếu main đã đổi, dừng gửi kết quả cũ, đọc lại lượt mới nhất. Không ghép kết luận cũ vào phiên bản mới.

**Khi bàn giao:**

1. Tự kiểm thử và commit nội dung tại máy. Chưa push giữa chừng.
2. Ghi vào [docs/HANDOFF.md](docs/HANDOFF.md): cổng, phiên bản, phạm vi thay đổi, commit SHA, kết quả kiểm thử, phần chưa kiểm chứng, vấn đề còn mở.
3. Chạy `python3 docs/tools/workflow.py submit G4 v1.3` với cổng và phiên bản thực tế. Commit riêng WORKFLOW và HANDOFF rồi push cả hai commit cùng lúc lên main theo quy trình.
4. Dừng ở phạm vi vừa bàn giao và chờ review.

**Khi nhận review trong `docs/reviews/`:**

- Kiểm tra báo cáo áp dụng đúng phiên bản và commit đang xử lý.
- Tự tái hiện từng finding. Đúng thì sửa trong phạm vi đã duyệt và thêm kiểm thử. Không đồng ý thì nêu lý do kèm bằng chứng.
- Không sửa yêu cầu để hợp thức hóa lỗi. Không sửa hoặc xóa báo cáo gốc của Codex.
- Ghi cách xử lý từng finding, commit sửa và kết quả kiểm thử vào HANDOFF, rồi bàn giao lại.
- Sau tối đa 3 vòng sửa và review mà chưa thống nhất thì báo chủ dự án quyết định.

**Không được:** tự duyệt việc của mình, dùng agent nội bộ thay kết luận của Codex, tự tạo skill hoặc hệ thống điều phối của Codex.
