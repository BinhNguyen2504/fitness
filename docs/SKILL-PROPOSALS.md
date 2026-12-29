# Đề xuất kỹ năng ngoài cho Claude và Codex

Soạn ngày 2026-12-29 theo yêu cầu của chủ dự án. Cùng ngày, chủ dự án hỏi các kỹ năng có thật sự cần và hiệu quả không, nếu ổn thì cài. **Đã cài hai: accessibility và supabase.**

## Đã quyết

Không kỹ năng nào bắt buộc: đặc tả, mười kỹ năng review và bộ thử hiện có đã bắt được phần lớn. Chưa đo được mức cải thiện khi có và không có kỹ năng.

| Kỹ năng | Kết quả | Vì sao |
|---|---|---|
| accessibility | **Đã cài** ở [.agents/skills/accessibility](../.agents/skills/accessibility/NGUON.md) | Bổ sung tiêu chí WCAG 2.2 cho màn hình mới và S11 |
| supabase | **Đã cài** ở [.agents/skills/supabase](../.agents/skills/supabase/NGUON.md) | Danh sách bẫy phân quyền, phiên đăng nhập, kho ảnh, đúng việc của G7-5 |
| web-design-guidelines | Không cài | Phần lớn trùng D05, bộ thử và accessibility. Vài quy tắc trái đặc tả |
| supabase-postgres-best-practices | Không cài | Chủ yếu cho cơ sở dữ liệu lớn, nhiều người dùng. Phần phân quyền đã có trong supabase |

Đã đọc hết các tệp của hai kỹ năng được cài tại đúng commit, không thấy ký tự ẩn. Bản chép ở `.agents/skills`, Claude Code đọc qua liên kết ở `.claude/skills`. Mười kỹ năng review giữ nguyên.

## Đề xuất ban đầu

| Kỹ năng | Giúp gì cho ứng dụng này | Lúc nào | Giấy phép | Cần lưu ý |
|---|---|---|---|---|
| **accessibility**, [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Kiểm tra theo WCAG 2.2: tiêu điểm bị che, kéo thả phải có cách khác, vùng chạm, đăng nhập dễ tiếp cận | G7-4, và S11 ở G7-5 | MIT | Chỉ lấy một kỹ năng này. Bộ đó có cả SEO, không cần |
| **web-design-guidelines**, [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Danh sách soát nhanh giao diện web: biểu mẫu, chuyển động, vùng an toàn, cử chỉ, chữ dài | Mỗi phần có màn hình mới | MIT, ghi trong README của kho | Có quy tắc trái đặc tả, như đưa mọi trạng thái lên địa chỉ |
| **supabase** và **supabase-postgres-best-practices**, [supabase/agent-skills](https://github.com/supabase/agent-skills) | Lỗi phân quyền từng dòng, phiên đăng nhập, khóa, chỉ mục | Đúng G7-5 | MIT | Kỹ năng này bảo tải tài liệu mới và dùng CLI. Không cho nó đổi project thật khi chưa hỏi |

## Tùy chọn

- **emil-design-eng**, [emilkowalski/skills](https://github.com/emilkowalski/skills), MIT. Giúp chuyển động và cảm giác bấm tinh tế hơn, và biết khi nào không nên có chuyển động. Hợp một lượt trau chuốt trước G7-7. Chuyển động đã duyệt ở G3 vẫn là gốc.

## Không nên thêm

- **Kỹ năng huấn luyện viên thể hình** như [fitness-nutrition của Hermes](https://github.com/NousResearch/hermes-agent/tree/main/optional-skills/health/fitness-nutrition). Các bản đã xem thiên về tự lập giáo án, dinh dưỡng và chỉ số cơ thể, tức ngoài phạm vi D01. Không bản nào thấy được thẩm định chuyên môn.
- **Kỹ năng iOS HIG** như [platform-design-skills](https://github.com/ehmo/platform-design-skills). Phần lớn viết cho SwiftUI và UIKit, còn ứng dụng này là web. Vài quy tắc lệch bản G3 đã duyệt, như mặc định dùng chữ SF Pro và có đủ giao diện sáng, tối.

## Độ chính xác về tập luyện

Kỹ năng ngoài không giải quyết được phần này. Đề xuất hai việc:

1. **Thêm một trang nguồn chuyên môn trong repo** cho Claude và Codex cùng đối chiếu, gồm nguồn gốc, câu trích và phạm vi áp dụng. Bắt đầu từ [khuyến nghị tập kháng lực 2026 của ACSM](https://acsm.org/resistance-training-guidelines-update-2026/), bản thay cho [bản 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/). Mới đọc phần tóm tắt qua kết quả tìm, chưa đọc toàn văn. Đây là khuyến nghị chung cho người khỏe mạnh, không phải kỹ thuật từng động tác.
2. **Một buổi với huấn luyện viên hoặc chuyên viên vật lý trị liệu** xem 10 bài Upper 1: lời hướng dẫn, vùng cẩn thận, hình 3D. Đây là O-03, và là cách duy nhất chốt được phần kỹ thuật.

## Cách thêm khi đã chọn

- Chép kỹ năng vào `.agents/skills/<tên>/` tại một commit cố định, ghi nguồn, commit và giấy phép. Không dùng lệnh cài tự lấy bản mới nhất.
- [Codex đọc `.agents/skills`](https://learn.chatgpt.com/docs/build-skills). [Claude Code đọc `.claude/skills`](https://code.claude.com/docs/en/skills), nên đặt ở đó liên kết tới thư mục trên. Cả hai dùng một bản.
- Mười kỹ năng review của dự án giữ nguyên. Kỹ năng ngoài chỉ là tham khảo: đặc tả đã duyệt luôn thắng, không được dùng để đổi thiết kế hay chặn cổng khi đặc tả không yêu cầu.

| Kho | Commit đã xem |
|---|---|
| addyosmani/web-quality-skills | `afa8da942115f2961fdbfa80807ea0b232ff6c00` |
| vercel-labs/agent-skills | `18e8440f8e9eebe072fe1617bf19af957e942a97` |
| supabase/agent-skills | `c9be0e931b7930f7d02126d04774d904c381e7d7` |
| emilkowalski/skills | `3ee2f065beba5b627beba0217d79d17b9c2a8423` |
