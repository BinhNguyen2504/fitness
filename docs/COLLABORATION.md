# Cách bàn giao và review trên main

## Trải nghiệm trước, review tổng sau cùng, từ 2027-01-02

Theo [CR-06](changes/CR-06-trai-nghiem-truoc.md), mục này thắng mọi mục bên dưới khi khác nhau.

- **Đang xây dựng:** không `submit`, không review từng phần, không chạy bộ thử dài. Claude hoặc Codex làm việc theo `.ai/state/backlog.md`, mỗi lúc chỉ một bên.
- **Khi chủ dự án xác nhận trải nghiệm đã tốt:** chạy toàn bộ bộ thử, sửa lỗi, rồi bàn giao G8 v1.0. Đó là lượt review độc lập duy nhất, xét cả sản phẩm, tối đa 3 vòng.
- **`WORKFLOW.json`** đứng ở G7-5 v1.1 cho tới lúc đó. `next_gate` là G8 và `submit` từ chối mọi phần của G7.
- **G8 được duyệt** nghĩa là chất lượng đạt. Phát hành vẫn do chủ dự án quyết định.

## Agent review độc lập, từ 2026-12-29

Theo [quyết định của chủ dự án](APPROVALS.md#agent-review-thay-codex), agent review độc lập thay Codex. Ở các mục dưới, chữ “Codex” trong phần việc của người review nay là agent review. Hai lịch tự động đã tắt, việc chạy trong phiên do chủ dự án yêu cầu.

- **Độc lập:** mỗi lượt là một agent mới, không nhận hội thoại hay nhận xét của phiên triển khai. Agent chỉ được giao cổng, phiên bản, SHA và vị trí quy trình, rồi tự đọc repo. Không được gợi ý kết luận.
- **Nơi làm:** một bản sao riêng của repo. Agent bắt đầu từ [independent-review](../.agents/skills/independent-review/SKILL.md), tự chạy kiểm thử và tự tạo ca ngoài bộ thử có sẵn. Không sửa mã sản phẩm.
- **Ghi kết quả:** agent tự viết báo cáo, tự chạy `decide` và tự commit dưới tên `Agent review`. Phiên triển khai chỉ được push nguyên commit đó.
- **Giới hạn cần nhớ:** agent review và agent làm có thể dùng cùng một mô hình, nên dễ sót cùng một kiểu lỗi hơn so với hai bên khác nhau. Báo cáo phải dựa vào bằng chứng tự chạy. Kết quả trên iPhone thật và thẩm định chuyên môn vẫn chờ người thật.
- **Dừng chờ chủ dự án** khi gặp ngoại lệ ở nhật ký duyệt, hoặc sau vòng 3 vẫn còn lỗi chặn.

## Codex tạm làm Developer, từ 2026-12-29

Theo lời chủ dự án: “khi done G7-3 thì sync lại toàn bộ trạng thái và tiến độ để tôi có thể forward cho codex tạm thời handle tiếp”.

- **Đổi vai, không đổi quy trình.** Ở mục “Claude thực hiện” và trong `workflow.py`, chữ `CLAUDE` là vai Developer. Hiện Codex giữ vai này.
- **Review vẫn do agent độc lập,** quyền duyệt không đổi. Các bước cho cả hai công cụ ở [REVIEW-AGENT.md](REVIEW-AGENT.md).
- **Mỗi lúc chỉ một bên làm Developer.** Phiên Claude dừng sau G7-3 và chỉ làm tiếp khi chủ dự án yêu cầu. Bên nhận lại đọc HANDOFF và lượt mới nhất trước.
- **Phiên do chủ dự án mở** không phụ thuộc hạn `check-trial`.

## Quy trình chung

[WORKFLOW.json](WORKFLOW.json) cho biết ai cần làm tiếp. [APPROVALS.md](APPROVALS.md) lưu quyền duyệt và các bản đã duyệt. Mỗi bên kiểm tra theo lịch riêng. Một commit lẻ chưa có tín hiệu bàn giao không phải yêu cầu duyệt. Mọi lần gửi đều dùng một lần push thường, không force, không tạo PR.

## Hạn thử nghiệm

Hai lịch dùng giờ Việt Nam. Phiên theo lịch chạy `python3 docs/tools/workflow.py check-trial` khi bắt đầu, trước khi quyết định và trước khi push. Từ 17:00 ngày 29/12/2026, lệnh kết thúc với mã khác 0 và phiên phải dừng. Không tự gia hạn. Đây là kiểm tra giờ ở cấp quy trình, không tắt công tắc của dịch vụ. Kiểm tra riêng công tắc Active và History trên Claude, đặc biệt nếu tác vụ dừng cần kết nối máy cá nhân.

## Thiết lập Claude Code Cloud một lần

Trong [Scheduled Tasks](https://claude.ai/code/routines), tạo một tác vụ mới cho `BinhNguyen2504/fitness`, nhánh `main`, dùng môi trường phát triển hiện tại. Chọn **Schedule → Hourly** và xác nhận tác vụ có thể push lên main. Dán đoạn sau vào prompt, lưu rồi chọn **Run now** cho lần đầu. Chỉ chạy một tác vụ Claude cho repo này.

```text
Bạn là Claude Code, developer của BinhNguyen2504/fitness. Làm việc trực tiếp trên main. Fetch origin main, dùng đúng bản mới nhất, đọc CLAUDE.md và docs/COLLABORATION.md. Kiểm tra python3 docs/tools/workflow.py check-trial ngay khi nhận bản mới, trước submit và trước push. Nếu lệnh thất bại thì dừng ngay. Chạy python3 docs/tools/workflow.py status. Nếu actor khác CLAUDE thì thoát, không ghi gì. Nếu đến lượt, xử lý đúng một lượt theo mục “Claude thực hiện”. Tự kiểm thử, bàn giao bằng submit, push cả hai commit cùng lúc lên main, rồi dừng. Không tự duyệt, không force push, không sửa quy tắc điều phối hoặc báo cáo Codex. Không triển khai công khai, tạo tài khoản, dùng dịch vụ trả phí, cấp khóa hoặc thao tác có nguy cơ mất dữ liệu. Khi vướng việc chỉ chủ dự án quyết định được, ghi bằng chứng để Codex xem xét và chuyển đúng người. Tất cả dữ liệu công khai chỉ dùng ví dụ.
```

Giới hạn sử dụng áp dụng cho cả hai dịch vụ. Nếu tài khoản bật mua thêm lượt tự động, tắt tùy chọn đó nếu chỉ muốn dùng hạn mức sẵn có. Không cần lưu khóa API trong GitHub.

## Trước mỗi lượt

- Dùng bản làm việc sạch, đồng bộ `git fetch origin main`, kiểm tra đúng repo và `HEAD` bằng `origin/main`. Nếu cần thì fast-forward. Với clone nông, tải đủ lịch sử cho các commit liên quan. Đọc [bàn giao](HANDOFF.md) và các bản duyệt có hiệu lực.
- Lưu SHA xuất phát bằng `BASE=$(git rev-parse HEAD)`. Chạy `python3 docs/tools/workflow.py status`. Chỉ nhận việc đúng vai trò. Không sửa tệp để đánh dấu bắt đầu. Nếu phiên bị ngắt trước khi push, lượt sau có thể làm lại.
- Trước khi push, chạy `git fetch origin main` và kiểm tra `git rev-parse origin/main` vẫn bằng BASE. Nếu khác, không push, không rebase kết luận cũ. Kiểm tra lượt hiện hành ở bản mới. Nếu giống, dùng `git push origin HEAD:main`. Git từ chối ghi đè khi hai bên cùng xuất phát từ một commit rồi push kết quả khác nhau.
- Kiểm tra lại trạng thái trên GitHub sau khi push. Nếu lỗi kết nối, xác minh kết quả trước khi thử lại. Không coi báo cáo trong phiên chat là bằng chứng đã ghi lên main.

## Claude thực hiện

1. Khi `CHANGES_REQUESTED`, đọc `report`, đối chiếu `target_commit`, tái hiện lỗi và sửa trong phạm vi đã giao. Bổ sung kiểm thử. Có thể phản biện bằng chứng cụ thể. Khi `APPROVED`, kiểm tra bản duyệt trong nhật ký và chỉ tiếp tục `next_gate`. Nếu là bản nháp đã sẵn có, rà lại và trình đúng phiên bản. Không vượt các điều kiện của G6 hoặc tự phát hành.
2. Commit nội dung và bằng chứng kiểm thử trước, chưa push. Nếu chỉ có vấn đề cần chủ dự án, ghi giới hạn và phương án trong tài liệu của cổng, bàn giao cho Codex quyết định. Không tự đổi yêu cầu hay thẩm định thay chuyên gia.
3. Cập nhật HANDOFF với SHA đầy đủ của commit nội dung, từng phát hiện, kết quả và giới hạn. Ví dụ cho lượt sửa đầu tiên, chạy `python3 docs/tools/workflow.py submit G4 v1.3`. Thay bằng cổng và phiên bản thực tế. Lệnh đặt `READY_FOR_REVIEW`, tham chiếu HEAD hiện tại.
4. Chỉ đưa `docs/HANDOFF.md` và `docs/WORKFLOW.json` vào commit bàn giao thứ hai. Kiểm tra rồi push hai commit cùng lúc theo mục trên. Không sửa thêm bản đã bàn giao. Nếu quên tín hiệu và đã push mã riêng, kiểm tra mã vẫn đúng rồi hoàn tất bàn giao, không làm lại bản sửa.

## Codex thực hiện

1. Chỉ review khi `READY_FOR_REVIEW`. Kiểm tra `target_commit` là cha trực tiếp của commit bàn giao và phần chênh lệch chỉ gồm WORKFLOW và HANDOFF. Đọc báo cáo trước từ lịch sử, so sánh toàn bộ phạm vi thay đổi. Đọc [skill điều phối](../.agents/skills/independent-review/SKILL.md) cùng các skill được chỉ định. Dùng [checklist](REVIEW-CHECKLIST.md), tự chạy các kiểm thử phù hợp và kiểm tra lại từng lỗi. Phân biệt dữ liệu thật, giả lập, phần chưa thử và giả định chuyên môn.
2. Viết báo cáo mới tại `new_report` do lệnh status trả về. Dòng đầu theo mẫu `# G4 v1.3 · CHANGES_REQUESTED` với đúng cổng, phiên bản, kết luận. Ghi SHA đầy đủ, phạm vi, bằng chứng, lỗi theo mức độ, bước tái hiện, điều kiện đạt và việc tiếp theo. Không chỉnh sửa mã sản phẩm. Cập nhật HANDOFF và mục lục. Nếu duyệt, đồng bộ các dòng trạng thái tài liệu ở một lần cập nhật sau nếu cần, giữ nguyên nội dung đã duyệt tại SHA được ghi.
3. Chạy `python3 docs/tools/workflow.py decide KET_LUAN SHA_DAY_DU` trước khi commit, thay hai tham số bằng giá trị thực tế. Khi duyệt, lệnh thêm một dòng vào nhật ký. Kiểm tra diff và `python3 docs/tools/check_trace.py`. Ghi báo cáo, trạng thái, bàn giao, mục lục và nhật ký nếu có trong cùng một commit, push theo mục trên. Nếu dùng kết nối GitHub, tạo một commit có cha BASE và chỉ cập nhật main khi SHA hiện hành vẫn bằng BASE.
4. Nếu gặp lỗi hạ tầng tạm thời, không tiêu hao vòng review, không ghi duyệt. Lượt sau kiểm tra lại. Khi không có thay đổi, không thêm commit hay gửi thông báo.

| Kết luận | Hành động |
|---|---|
| CHANGES_REQUESTED | Claude xử lý cùng cổng. Từ vòng 3 nếu còn bất đồng hoặc lỗi chặn, dùng NEED_OWNER và ghi rõ lý do. Đổi phiên bản không đặt lại số vòng. |
| APPROVED | Codex đã kiểm tra đủ và ghi duyệt thay. Claude nhận cổng kế tiếp, bắt đầu vòng 1. Thứ tự G4, G5, G6, G7-1 đến G7-7, G8. Sau G8 dừng. |
| NEED_OWNER / NEED_EXPERT | Tạm dừng vòng tự động. Nêu đúng bằng chứng hoặc quyết định còn thiếu. Chỉ chủ dự án hoặc Codex theo xác nhận mới được mở lại, ghi căn cứ vào HANDOFF và chuyển về CHANGES_REQUESTED. Nếu hết ba vòng, chỉ mở chu kỳ mới khi chủ dự án đồng ý và ghi rõ số vòng được đặt lại. |

Sau khi chủ dự án xác nhận mở lại từ vòng 1, ghi căn cứ trong HANDOFF, giữ nguyên cổng, phiên bản, SHA và báo cáo NEED_OWNER vòng 3. Đặt `status` thành `CHANGES_REQUESTED` và `round` thành 0 để chờ Claude sửa. Lệnh `submit` kế tiếp bắt đầu vòng 1. Vòng 0 không tính vào số lượt review. Không tự mở lại hoặc gia hạn lịch.

Lịch này không cấp quyền phát hành, phát sinh chi phí hoặc tự bỏ qua kiểm chứng trên iPhone. Tạm dừng cả hai tác vụ trên trang quản lý tương ứng nếu muốn dừng phối hợp.
