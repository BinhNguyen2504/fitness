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
- Từ 2026-12-29, **agent review độc lập** thay Codex, yêu cầu sửa hoặc duyệt thay chủ dự án, kể cả từng phần G7. Agent làm không tự duyệt. Cách chạy ở [docs/COLLABORATION.md](docs/COLLABORATION.md#agent-review-độc-lập-từ-2026-12-29). Đọc quyết định mới nhất trong [nhật ký duyệt](docs/APPROVALS.md).
- Claude chỉ chuyển cổng sau khi có bản duyệt đúng phiên bản và phạm vi. Khi agent review đã duyệt thay, không cần xin duyệt lại. Nếu còn vấn đề chỉ chủ dự án quyết định được, dừng riêng phần phụ thuộc và tiếp tục các việc độc lập được phép.

## Codex tạm làm Developer

Từ 2026-12-29, chủ dự án chuyển việc cho Codex làm tiếp thay phiên Claude. Bắt đầu từ [bản bàn giao](docs/HANDOFF.md#bàn-giao-cho-codex-tiếp-tục-triển-khai) và làm theo mục “Claude thực hiện” trong [quy trình](docs/COLLABORATION.md): `actor` là `CLAUDE` nghĩa là đến lượt Developer. Codex không tự review phần mình làm, mỗi lượt giao cho một agent mới theo [cách tách agent review](docs/REVIEW-AGENT.md).

## Kỹ năng ngoài

Có hai kỹ năng tham khảo: [accessibility](.agents/skills/accessibility/NGUON.md) cho màn hình mới và [supabase](.agents/skills/supabase/NGUON.md) cho G7-5. Đọc NGUON.md trước SKILL.md. Đặc tả đã duyệt luôn thắng. Không dùng chúng để đổi thiết kế, chặn cổng hoặc đổi project Supabase thật.

## Review độc lập

Khi nhận lượt review Fitness, bắt đầu với [independent-review](.agents/skills/independent-review/SKILL.md). Mở các SKILL.md tương ứng trong [danh mục kỹ năng](.agents/skills/README.md) theo phạm vi thay đổi. Đọc tệp trực tiếp nếu môi trường chưa tự nhận skill. Đối chiếu [lựa chọn công nghệ](docs/TECH-STACK.md) với trạng thái duyệt thực tế ở G6.
