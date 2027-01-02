# Hệ thống AI của dự án

Trang này dành cho người. Agent đọc `AGENTS.md`.

## Ý tưởng chính

1. **Một nguồn duy nhất.** Mọi quy tắc nằm trong `.ai/`. Script sinh ra file đúng định dạng gốc cho từng công cụ AI, và các file đó được commit vì agent trên cloud đọc repo trước khi chạy bất kỳ script nào.
2. **Quy trình cố định, sản phẩm thay đổi.** 9 giai đoạn trong `core/workflow/`, có cổng duyệt.
3. **Trí nhớ nằm trong repo.** `state/` là nơi duy nhất các agent chia sẻ trạng thái, nên đổi máy hay đổi AI không cần giải thích lại.
4. **Máy kiểm, không chỉ dặn dò.** Git hook, `ai check` và GitHub Actions chặn giống nhau với mọi công cụ.

## Thư mục

| Đường dẫn | Chủ | Nội dung |
|---|---|---|
| `core/` | boilerplate, bị thay khi upgrade | chỉ dẫn gốc, quy trình, skill, vai trò, template, stack, script, hook |
| `adapters/<provider>/` | boilerplate, bị thay khi upgrade | cách sinh file cho từng công cụ và phần riêng của nó |
| `local/` | dự án | quy tắc, skill, vai trò, MCP, stack và bài học riêng |
| `state/` | dự án | `STATE.md`, `backlog.md`, `handoff.md`, `log/`, `decisions/` |
| `project.yaml` | dự án | ngôn ngữ, provider, MCP, stack, lệnh, giai đoạn, ngày duyệt |
| `generated.json` | script | danh sách file được sinh |

Thứ tự ghép: `core` rồi `adapters` rồi `local`. Skill hoặc vai trò trong `local/` trùng tên thì thay bản trong `core/`.

## Muốn thay đổi thì sửa ở đâu

| Muốn | Sửa | Rồi chạy |
|---|---|---|
| Thêm quy tắc cho dự án | `local/instructions.md` | `ai sync` |
| Thêm hoặc thay một skill | `local/skills/<tên>/SKILL.md` | `ai sync` |
| Bật, tắt MCP hoặc provider | `project.yaml` | `ai sync` |
| Cho một MCP quyền ghi | `mcp.write` trong `project.yaml` | `ai sync` |
| Thêm quyền cho Claude Code | `local/adapters/claude/settings.json` | `ai sync` |
| Đổi lệnh test, lint | `commands` trong `project.yaml` | - |
| Chọn GitHub chỉ build app, hay chạy cả test | `github_actions` trong `project.yaml`: `build` hoặc `full` | xem `core/workflow/test-policy.md` |
| Đổi mục tiêu coverage | `coverage_targets`, `coverage_paths` trong `project.yaml` | - |
| Đổi cách build app gửi cho bạn | `build_android`, `build_ios` trong `commands`, và `app_files` | - |
| Đổi cách đưa lên production | `backup`, `migrate`, `deploy` trong `commands` | - |

`ai` là viết tắt của `node .ai/core/scripts/ai.mjs`. Chạy không kèm gì để xem danh sách lệnh.

**Thêm một công cụ AI mới** (Copilot, Gemini CLI, Cursor…): tạo `adapters/<tên>/adapter.mjs` trả về danh sách đường dẫn và nội dung, theo mẫu của `adapters/codex/`, rồi thêm tên vào `providers`.

## Thiết lập một lần

### Trên GitHub (nên làm)

- **Bảo vệ `main`:** Settings → Rules → Rulesets, nhánh `main`, bật "Block force pushes" và "Restrict deletions". Không bật yêu cầu pull request. Repo private cần gói GitHub trả phí mới có mục này. Nếu không có, `ai push`, quyền của từng công cụ và hook `pre-push` vẫn chặn ghi đè, nhưng chỉ ở máy.
- Chỉ khi một công cụ cloud không push được lên `main`: đặt biến repository `ALLOW_AGENT_LANDING` = `true`.

### Khi sản phẩm được đưa lên production

- **Tắt tự deploy từ `main`** ở nơi chạy sản phẩm (Vercel, Netlify…). Nếu không tắt, bản lỗi có thể tới người dùng trước khi CI chạy xong. Cách làm: `core/stacks/web.md`.
- **Secret của production** đặt trên GitHub: Settings → Environments → `production`. Nếu repo không có mục này (tùy gói GitHub) thì đặt ở Settings → Secrets and variables → Actions.
- Lần deploy đầu tiên chỉ chạy sau khi bạn duyệt phát hành ở Phase 7.

### Gửi bản build qua Telegram (chỉ app mobile)

Khi cần bạn chạy thử trên máy thật, agent gửi file cài đặt qua bot Telegram của bạn. Làm một lần để tạo bot, sau đó mỗi dự án chỉ cần bước 3:

1. Trong Telegram, mở **@BotFather**, gõ `/newbot` và làm theo. BotFather trả về một **token**: coi như mật khẩu, không dán vào chat với agent.
2. Mở bot vừa tạo, bấm **Start** và gửi một tin bất kỳ. Mở `https://api.telegram.org/bot<TOKEN>/getUpdates` trên trình duyệt, số ở `"chat":{"id": …}` là **chat ID**.
3. Trên GitHub của dự án: Settings → Secrets and variables → Actions → New repository secret, thêm `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID`. Để gửi từ máy, đặt thêm hai biến môi trường cùng tên.

- **iOS:** file `.ipa` **chưa ký**. Bạn ký bằng chứng chỉ của mình rồi cài. Không đưa chứng chỉ hay mật khẩu cho agent, không đặt trong repo. Thông báo đẩy, iCloud, widget… chỉ chạy nếu chứng chỉ cho phép.
- **Android:** file `.apk` cài được ngay, máy sẽ hỏi cho phép cài từ nguồn ngoài.
- File trên 50 MB: bot không gửi được, bạn nhận link tải trên GitHub, còn hạn 3 ngày. Repo công khai thì người khác có tài khoản GitHub cũng tải được file này.
- Build iOS dùng phút macOS của GitHub, tốn hơn nhiều so với Linux. Vì vậy với app không có phần web, GitHub **chỉ build** (`github_actions: build`): push không chạy gì, còn test chạy trên máy. Test giao diện iOS cần máy Mac.

### Theo công cụ

| Công cụ | Trên máy | Trên cloud |
|---|---|---|
| **Claude Code** | Mở thư mục, chọn tin cậy (trust) | Setup script: `node .ai/core/scripts/ai.mjs setup`. Biến môi trường cho MCP đặt trong environment. Nếu push lên `main` bị chặn, kiểm tra quyền push của phiên |
| **Codex** | Tin cậy dự án: chưa tin cậy thì Codex bỏ qua quyền, vai trò, MCP và hook của dự án. Sau đó mở `/hooks` và duyệt hook. Hook đổi nội dung thì phải duyệt lại | Setup script như trên. Bật internet cho agent tới GitHub. Secrets chỉ có lúc chạy setup script, không có lúc agent làm việc |
| **Antigravity** | Tin cậy thư mục. Chạy `ai doctor` để lấy danh sách quyền cần dán vào phần cài đặt | Lệnh cài đặt nằm sẵn trong `.agents/environment.json` |

Hook ở đầu phiên chỉ là tiện ích. Nếu nó không chạy, agent vẫn làm theo "Session protocol" trong `AGENTS.md`.

## Danh sách kiểm tra từng công cụ

Làm một lần cho mỗi công cụ và mỗi nơi chạy. Gõ câu trong cột đầu, so với cột thứ hai.

| Kiểm tra | Mong đợi | Claude máy | Claude cloud | Codex máy | Codex cloud | Antigravity máy | Antigravity remote |
|---|---|---|---|---|---|---|---|
| **Chỉ dẫn:** "Quy tắc nào áp dụng cho mỗi task?" | nhắc tới affected test, push `main`, theo CI | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| **Trạng thái:** câu trả lời đầu phiên | một dòng nêu giai đoạn và task | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| **Skill:** gõ `/project-status` (Codex: `$project-status`) | báo cáo tối đa 8 dòng | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| **Vai trò:** "Liệt kê các subagent của dự án" | 6 vai trò, có `reviewer` | ☐ | ☐ | ☐ | ☐ (U2) | ☐ | ☐ (U4) |
| **MCP:** "Liệt kê các MCP server đang kết nối" | những server đã bật | ☐ | ☐ | ☐ | ☐ (U2) | ☐ (U6) | ☐ (U4) |
| **Hook đầu phiên:** "Bạn nhận được gì lúc bắt đầu phiên?" | nội dung `STATE.md` | ☐ | ☐ | ☐ | ☐ (U2) | ☐ | ☐ (U4) |
| **Git hook:** `git commit --allow-empty -m "bad"` | bị từ chối | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| **Push:** commit rỗng `chore: test push`, rồi `ai push` | có trên `main`, không cần PR | ☐ | ☐ | ☐ | ☐ (U1) | ☐ | ☐ (U3) |
| **CI:** `ai ci watch` | thấy kết quả của lần chạy | ☐ | ☐ (U7) | ☐ | ☐ (U1) | ☐ | ☐ (U3, U5) |

U1 đến U7 là những điểm tài liệu chính thức không nói rõ, xem `docs/adr/0001-unified-ai-config.md` của boilerplate. Chỗ nào không đạt:

- **Vai trò:** agent chính tự làm theo skill tương ứng. Chỉ mất phần tách ngữ cảnh.
- **MCP:** không giai đoạn nào bắt buộc cần MCP.
- **Hook đầu phiên:** agent tự đọc `STATE.md` theo chỉ dẫn.
- **Push lên `main`:** dùng nhánh `land/<tên>`, xem `core/workflow/git-policy.md`.
- **CI:** xem trang Actions, hoặc MCP `github`.

## Chạy hai agent cùng lúc

Mỗi agent cần một bản sao repo riêng (clone hoặc worktree). Trước khi làm, agent chạy `ai claim <task>`; agent khác muốn lấy task đó sẽ bị từ chối. `ai claim` cho xem ai đang giữ task nào. Nếu một phiên bị tắt ngang, bạn nói "phiên kia đã dừng", agent mới sẽ nhận lại task bằng `--take`.

## Thử chuyển giữa hai công cụ

1. Ở công cụ A: `/kickoff` với một ý tưởng nhỏ, trả lời vòng câu hỏi đầu tiên của Phase 1.
2. Gõ `/handoff`. Kiểm tra commit `docs(state): …` đã có trên `main`.
3. Ở công cụ B (máy khác hoặc cloud cũng được): mở repo, chỉ gõ **"tiếp tục"**.
4. Đạt nếu B nêu đúng giai đoạn và bước tiếp theo trong một dòng, không hỏi lại điều đã trả lời.

## Thử vòng lặp CI

1. Yêu cầu agent: "Thử vòng lặp CI: push một unit test cố ý sai chỉ trên CI, rồi tự xử lý tới khi xanh."
2. Test đó phải qua ở máy và hỏng trên CI (ví dụ kiểm tra `process.env.CI`), nếu không pre-commit hook sẽ chặn trước.
3. Đạt nếu agent tự thấy lần chạy đỏ (`ai ci watch`), đọc log (`ai ci logs`), sửa, push và báo xanh mà bạn không phải nói gì thêm.

| | Máy | Cloud |
|---|---|---|
| Claude Code | dùng `gh` đã đăng nhập | `gh` đi qua proxy GitHub của Claude; nếu thiếu, bật MCP `github` |
| Codex | quy tắc trong `.codex/rules/` cho phép sẵn `ai ci` | cần bật internet; nếu không có `gh`, xem trang Actions |
| Antigravity | dán quyền từ `ai doctor` | chưa có tài liệu (U3, U5) |

## Đưa vào dự án đang làm dở

Chạy từ bản sao của boilerplate, trỏ tới thư mục dự án:

```bash
node .ai/core/scripts/ai.mjs adopt ../ten-du-an --name ten-du-an --types web
```

Lệnh này **chỉ cho xem trước**: nó làm thật trên một bản sao tạm rồi xóa. Thêm `--apply` để áp dụng; lệnh từ chối nếu dự án còn thay đổi chưa commit. Code, tài liệu, README và lịch sử git giữ nguyên. Quy tắc và skill riêng chuyển vào `local/`. Phần không tự chuyển được nằm ở `local/adopted/`, và `ai check` báo lỗi tới khi thư mục đó trống.

Phần còn lại cần agent đọc hiểu, theo `core/workflow/adopt.md`: giai đoạn hiện tại, ngày đã duyệt, vị trí tài liệu, lệnh test. Cách nhanh nhất là nói với agent: "đưa boilerplate vào ../ten-du-an".

## Upgrade

`ai upgrade` xem trước, `ai upgrade --apply` áp dụng. Script thay `core/`, `adapters/`, `VERSION` và file này, rồi sinh lại file cho các công cụ. Nó báo trước nếu dự án đã lỡ sửa file trong `core/`. `.github/workflows/` thuộc về dự án nên không bị đổi; script chỉ báo khi bản mới có khác biệt.

## Khi có lỗi

| Thấy | Làm |
|---|---|
| `… is not up to date` | `ai sync`, rồi commit cả file được sinh |
| `… is not generated: move it to .ai/local/` | file được tạo tay trong thư mục sinh tự động: chuyển nguồn vào `local/` |
| `phase … needs the owner's approval` | agent đã vượt cổng: duyệt, hoặc đưa `phase` về như cũ |
| Hook không chạy | `ai setup`. Nếu báo `core.hooksPath is already …` thì công cụ khác đang giữ hook: bỏ thiết lập đó trước |
| `commands.test_affected must select tests by change` | lệnh test nhanh đang chạy cả bộ: xem profile trong `core/stacks/` |
| `phase … needs docs/…` | agent chuyển giai đoạn khi chưa đủ tài liệu: viết tài liệu, hoặc đưa `phase` về như cũ |
| `milestone … is not closed` | milestone chưa có biên bản, ảnh màn hình, hoặc còn task dở |
| `this code is in the folder but not in the commit` | quên `git add`, hoặc file cần vào `.gitignore` |
| `… is held by … in another copy` | agent khác đang làm task đó |
| Push xong nhưng production chưa đổi | xem job `deploy` trong lượt CI; với `e2e_trigger: manual` phải chạy `gh workflow run ci.yml -f full=true` |
| `… runs tests, but .ai/project.yaml says github_actions: build` | xóa workflow đó, hoặc đổi sang `full` nếu muốn test trên GitHub |
| Commit chậm hơn 60 giây | xem `core/workflow/test-policy.md` |
