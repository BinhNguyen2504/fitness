# Cách tách một agent review độc lập

**Từ 2027-01-02 chỉ dùng một lần, ở G8,** sau khi `gates.product_done` có ngày và toàn bộ bộ thử đã chạy ([CR-06](changes/CR-06-trai-nghiem-truoc.md)).

Dùng cho bên đang làm Developer, dù là Claude hay Codex. Quy tắc gốc ở [COLLABORATION.md](COLLABORATION.md#agent-review-độc-lập-từ-2026-12-29). Trang này là các bước cụ thể đã dùng từ G7-2 v1.2 vòng 3.

## Năm điều giữ cho review độc lập

1. **Agent mới cho mỗi lượt.** Không dùng lại agent của vòng trước, không phân nhánh từ hội thoại đang làm. Agent chỉ biết những gì trong lời giao và trong repo.
2. **Lời giao trung tính.** Chỉ có cổng, phiên bản, SHA, vị trí và cách chạy. Không kể đã sửa gì, chỗ nào tự tin, chỗ nào nghi ngờ, không mong đợi kết quả nào.
3. **Bản sao riêng của repo.** Hai bên không ghi vào cùng một thư mục.
4. **Agent tự kết luận.** Tự viết báo cáo, tự chạy `decide`, tự commit. Developer không sửa chữ nào, chỉ push nguyên commit đó.
5. **Bằng chứng tự chạy.** Số liệu trong QA và HANDOFF là lời cần kiểm chứng. Agent phải tự chạy bộ thử và tự nghĩ thêm ca.

## Các bước

Bàn giao xong, `main` đã có commit nội dung và commit bàn giao, `WORKFLOW.json` là `READY_FOR_REVIEW`.

**1. Tạo bản sao.** Thay `<thư mục>` bằng một thư mục ngoài repo đang làm.

```bash
git clone "$(git remote get-url origin)" <thư mục>/review && cd <thư mục>/review && git config user.name "Agent review" && git config user.email noreply@anthropic.com && cd app && npm ci
```

Codex đặt email không cá nhân của mình. Cài gói trước khi giao, vì môi trường của agent có thể không có mạng.

**2. Giao việc** theo mẫu ở dưới.

- **Claude Code:** công cụ Agent, loại `general-purpose`, chạy nền. Không dùng `fork`, vì fork mang theo cả hội thoại.
- **Codex CLI, nên dùng:** một lượt `codex exec` mới. Đây là phiên riêng nên chắc chắn không có hội thoại của Developer. Mặc định chỉ được đọc và không có mạng, nên phải cho ghi trong thư mục.

```bash
codex exec --sandbox workspace-write -C <thư mục>/review "$(cat <thư mục>/loi-giao.md)"
```

- **Codex trong app hoặc IDE:** mở cuộc trò chuyện mới tại bản sao rồi dán lời giao. Có thể dùng [subagent](https://learn.chatgpt.com/docs/agent-configuration/subagents), nhưng tài liệu đọc ngày 2026-12-29 không nói subagent có nhận hội thoại của phiên cha hay không. Chưa chắc thì dùng phiên mới.

**3. Chờ.** Không gửi thêm gợi ý. Chỉ trả lời khi agent hỏi về môi trường. Không sửa `main` trong lúc chờ, vì `decide` cần HEAD đúng là commit bàn giao.

**4. Kiểm tra commit của agent,** chỉ về hình thức:

```bash
git -C <thư mục>/review log --stat -1
```

- Đúng một commit, cha là commit bàn giao.
- Chỉ có báo cáo mới, WORKFLOW, HANDOFF, mục lục và nhật ký duyệt nếu duyệt.
- Không có thông tin cá nhân, khóa, địa chỉ riêng.

Sai hình thức thì trả lại cho agent sửa, không tự sửa.

**5. Push nguyên commit.** `git fetch origin main` trước, chắc rằng `origin/main` vẫn là commit bàn giao.

```bash
git -C <thư mục>/review push origin HEAD:main
```

**6. Làm theo kết luận.**

| Kết luận | Việc tiếp theo |
|---|---|
| `APPROVED` | Sang cổng kế tiếp |
| `CHANGES_REQUESTED` | Tự tái hiện từng lỗi, sửa, thêm kiểm thử, bàn giao lại. Vòng sau là agent mới |
| `NEED_OWNER`, `NEED_EXPERT` | Dừng cổng đó, đưa chủ dự án câu hỏi và các lựa chọn trong báo cáo |

Hết ba vòng còn lỗi chặn thì hỏi chủ dự án.

## Mẫu lời giao

```text
Bạn là Independent Reviewer của dự án Fitness. Bạn làm độc lập với phiên triển khai và tự đi đến kết luận.

Lượt cần review: cổng <CỔNG>, phiên bản <PHIÊN BẢN>, vòng <SỐ>.
- Commit nội dung (target): <SHA ĐẦY ĐỦ>
- Commit bàn giao (HEAD của main): <SHA>
- Bản sao riêng của bạn: <ĐƯỜNG DẪN>. Chỉ làm trong bản sao này.

Việc cần làm:
1. Đọc AGENTS.md, docs/COLLABORATION.md, docs/REVIEW-CHECKLIST.md, docs/APPROVALS.md, docs/WORKFLOW.json, docs/HANDOFF.md, rồi .agents/skills/independent-review/SKILL.md và các skill liên quan theo phạm vi thay đổi.
2. Ở G8: xét cả sản phẩm, không chỉ phần thay đổi. Kiểm mọi mục trong docs/05-release/review-criteria.md và bảng mốc trong docs/changes/CR-06-trai-nghiem-truoc.md. Đối chiếu bản bàn giao với đặc tả có hiệu lực. Lời của người triển khai là thông tin cần kiểm chứng, không phải bằng chứng.
3. Tự chạy kiểm thử và tự tạo ca riêng ngoài bộ thử có sẵn. Không sửa mã sản phẩm, đặc tả, bộ kỹ năng review hay báo cáo cũ. Tệp thử của bạn để ngoài repo.
4. Viết báo cáo trong docs/reviews/ theo quy tắc của quy trình, bằng tiếng Việt, chạy python3 docs/tools/workflow.py decide với quyết định của bạn, cập nhật các tệp mà quy trình giao cho người review, rồi tạo đúng MỘT commit. Không push.
Mọi quyết định mà quy trình cho phép đều được chấp nhận như nhau. Quyết định theo bằng chứng.

Môi trường: <CÁCH CHẠY KIỂM THỬ, GIỚI HẠN MÁY>. Không gọi dịch vụ thật. Repo công khai: không ghi thông tin cá nhân.

Khi xong, trả về: quyết định, SHA commit, danh sách phát hiện kèm mức độ, những gì đã tự chạy và những gì chưa kiểm chứng được.
```

## Giới hạn

- Agent review và Developer dùng cùng một mô hình thì dễ sót cùng một kiểu lỗi. Nếu có cả hai bên, để bên kia review là tốt nhất: Codex làm thì Claude review, và ngược lại.
- Agent không thay được iPhone thật (R4, R5, O-01) và người có chuyên môn (O-03).
