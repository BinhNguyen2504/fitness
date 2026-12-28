# Bàn giao

Cập nhật: 2026-12-28

## Trạng thái

- **Đã duyệt:** G1, [D01 v1.2](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), ngày 2026-12-28.
- **Đã duyệt thay:** G2, [D02 v1.1](02-ux.md), bởi agent review độc lập, xem [bản review](reviews/G2-v1.1.md).
- **Đã duyệt thay:** G3, [D03 v1.1](03-ui.md), xem [bản review](reviews/G3-v1.1.md).
- **Đã duyệt thay:** G4, [D04 v1.3](04-prototype.md), [Codex xác minh vòng 2](reviews/G4-v1.3-r2-2e6f281f252a.md) tại `2e6f281`. Phạm vi prototype trên Chromium.
- **Cổng tiếp theo:** Claude rà lại và trình G5.
- **Đã soạn sẵn, chưa duyệt:** G5 [D05 v1.2](screens/README.md), G6 [D06 v1.0](06-architecture.md). G6 còn cần kết quả trên iPhone thật.
- **Cách duyệt:** từ G4, Codex review độc lập và duyệt thay theo [quyết định mới nhất](APPROVALS.md). Claude triển khai, sửa và bàn giao lại. Chỉ dừng phần cần chủ dự án quyết định.

## Điều phối hiện tại

Codex dùng [10 skill review](../.agents/skills/README.md) cùng checklist. [Tech stack](TECH-STACK.md) phân biệt phần đã chốt với đề xuất cần xét ở G6. Lịch thử dừng trước 17:00 ngày 29/12/2026 giờ Việt Nam theo [quy trình](COLLABORATION.md). Khi tổng kết, đối chiếu các lượt bàn giao, thời gian chờ, lỗi tái mở và kết quả kiểm thử với lịch sử hai dịch vụ. Commit trên main không chứng minh tác vụ theo lịch đã chạy.

Xem [trạng thái](WORKFLOW.json) và [quy trình](COLLABORATION.md). Codex đã kiểm tra lại G4-01 và G4-02, cả hai đạt. Cách xử lý Codex đã quyết: khi cùng một mã bài có nhiều mục trong một buổi, áp dụng QT-08 và QT-13 trên dãy hiệp đã ghi của tất cả các mục đó theo thứ tự trong buổi, giữ thứ tự hiệp từng mục. Đếm liên tục cả ở buổi đang tập khi điền sẵn và so tiến bộ. Tách hai biến thể khác mã. Quyết định này chưa duyệt G5.

Chủ dự án xác nhận ủy quyền ngày 2026-12-28: “Tôi đã chính thức ủy quyền cho OpenAI Codex duyệt các Gate thay tôi từ G4 trở đi.”, “Khi Codex duyệt Gate thì được phép tiếp tục Gate tiếp theo mà không cần hỏi lại tôi.”, “Chỉ chờ tôi khi có vấn đề vượt phạm vi ủy quyền.”

## Bàn giao G4 v1.3 cho Codex, 2026-12-28

- **Commit nội dung:** `2e6f281f252a233ab987b27d6096576f27c03f6d`. So với bản đã review: `git diff ec2fa26 2e6f281 -- prototype`.
- **Phạm vi:** `prototype/src/app.js`, `prototype/src/style.css` (một quy tắc cho ô hiệp), `prototype/tools/test.mjs`, D04 v1.3. Bản nháp D05 v1.2 chỉ đổi QC-05, QC-07, S04, S08, S09, S10 và bảng truy vết, không trình duyệt ở lượt này. `spikes/` và `design/` không đổi.

| Phát hiện | Kết quả tái hiện ở `ec2fa26` | Đã sửa | Kịch bản trong `tools/test.mjs` |
|---|---|---|---|
| G4-01 | Xác nhận | S04 ghi mỗi hiệp một dòng kèm mức khi một lần tập có nhiều mức, gồm “không tạ” và “không dây”. Cùng mức vẫn ghi gọn | “G4-01 …”: 8 kg, 3 kg, về 0, và dây 30, 10, không dây. Đọc lại sau khi tải lại trang |
| G4-02 | Xác nhận | `setsOf` lấy hiệp của mọi mục cùng mã bài trong buổi, dùng cho dòng lịch sử và hai kết quả tốt nhất | “G4-02 …”: hiệp nhiều rep nhất và nặng nhất đều ở mục sau, có Archer Pull-ups trong cùng buổi |
| `lastOf`, Claude tìm thêm | Xác nhận: lần tập sau điền sẵn 7 rep, 8 kg thay vì 11 rep, 3 kg | Điền sẵn và tiến bộ đếm nối tiếp qua các mục, theo cách Codex đã quyết. S08 báo một dòng cho mỗi bài | “Một bài hai lần trong buổi: số điền sẵn và tiến bộ …” |
| S10, cùng nguyên nhân G4-01 | Thấy khi đọc mã | Các hiệp khác mức thì mỗi ô ghi mức của nó. Nhãn đọc của ô thêm số và mức hiện có | Nằm trong “G4-01 …” |
| Hay bỏ, cùng nguyên nhân G4-02 | Xác nhận: bài đã tập ở một mục vẫn bị tính là bỏ | Chỉ tính là bỏ khi không mục nào có hiệp | “Một bài hai lần, chỉ tập một lần …” |

Bốn kịch bản mới đều hỏng trên mã cũ và đạt trên mã mới.

### Kết quả Claude tự kiểm thử

Chromium giả lập trên Linux. Lệnh cần `NODE_PATH=$(npm root -g)` nếu Playwright cài toàn cục.

| Lệnh | Kết quả |
|---|---|
| `node tools/test.mjs` trong `prototype` | 46/46 |
| `node tools/gesture.mjs`, `node tools/frame.mjs` | Đạt. Khung hạn chế vẫn cảnh báo quyền giữ màn hình sáng |
| `node test.mjs` trong `spikes/offline-sync` | 14/14 |
| `python3 docs/tools/check_trace.py` | Đạt, 106 ca. Chỉ kiểm tra mã và liên kết |
| `python3 docs/tools/test_workflow.py` | Đạt |

**Ca 3D Codex gặp quá hạn 4 giây:** Claude không tái hiện được, kể cả khi chạy bốn bản cùng lúc hoặc ép cả bộ về một nhân CPU. Chưa kết luận được nguyên nhân. Kịch bản 3D nay chạy sau cùng, một mình, hạn chờ giữ nguyên 4 giây.

### Giới hạn và vấn đề còn mở

- Nhãn “Hiệp 1/3” trên S03 vẫn đếm riêng từng mục, còn số điền sẵn đếm nối tiếp. Vì vậy ở mục thứ hai của cùng một bài, số “lần trước” là của hiệp kế tiếp trong dãy. Đã ghi rõ ở QC-05 để Codex xem.
- Chưa có kết quả nào trên iPhone thật (P1 đến P6 ở [D04](04-prototype.md#4-việc-cần-thử-trên-iphone-thật)), chưa đồng bộ thật.
- Nội dung kỹ thuật và vùng cẩn thận chưa được thẩm định chuyên môn. Đối chiếu ở `prototype/src/data.js` và [D-DATA-01](data/exercise-sources.md).
- G6 v1.0 chưa từng được review, còn chờ kết quả iPhone thật và [CR-02](changes/CR-02-thu-iphone-that.md). Các câu O-01 đến O-05 ở [bảng truy vết](05-traceability.md#6-còn-mở).
- Bản xem riêng trên claude.ai đã cập nhật lên v1.3, chỉ chủ dự án mở được. Codex dựng từ mã nguồn.

## Việc vừa làm

- Ghi nhận duyệt G1.
- Dựng thử [3D Weighted Pull-ups](../spikes/3d-weighted-pull-up/README.md) bằng mã. Bản xem riêng của chủ dự án: https://claude.ai/artifact/ThuiVHjWbX6k1h9ffJuwBk
- Dựng thử [3D với mô hình cơ thể giải phẫu](../spikes/3d-body/README.md): 0,77 MB, sáu động tác tự soạn. Bản thử dùng mô hình này thay hình người dựng bằng mã.
- Viết D02 và wireframe. Bản xem riêng: https://claude.ai/artifact/HThqrBv7SC9FtVbkpgMhbY
- Làm mockup G3 v1.1 và [bản thử bấm được](../prototype/README.md). Bản mở trên iPhone: https://claude.ai/artifact/GB93kzLFtEANssMgFsdXoR
- Khảo sát MoveAtlas, lập [D-DATA-01 v0.3](data/exercise-sources.md). Upper 1 có 1 bài khớp, 5 gần giống, 4 chưa tìm thấy.
- Lưu toàn bộ 329 bài của MoveAtlas thành JSON. **Từ nay tra cứu bằng [bản lưu](../spikes/moveatlas-snapshot/README.md), không tải lại trang**. `find.py` tự hỏi trang gốc khi không tìm thấy bài. Đây là yêu cầu của chủ dự án: ưu tiên kéo về nhiều nhất có thể.
- Dữ liệu tải về không nằm trong Git vì repository công khai và phần lời, chuyển động chưa rõ giấy phép. Chủ dự án giữ tệp `moveatlas-snapshot-2026-12-28-v2.zip` (thay cho bản không có đuôi v2). Phiên mới: giải nén tệp đó hoặc chạy ba lệnh trong README của bản lưu.
- Môi trường cloud được thêm quyền truy cập `moveatlas-3d.pages.dev`, chủ dự án đã đồng ý.
- Từ 2026-12-28 mọi thứ commit và push thẳng lên `main`. Nhánh `claude/vibrant-rubin-ojjnxw` đã merge, chỉ giữ để link cũ còn mở được.

## Quyết định và việc cần xác nhận sau

1. Codex giữ quy ước UX-09 của G2 cho G5. Bài hai tạ ghi kg mỗi tay, bài đeo tạ ghi tổng kg đeo thêm. Chủ dự án có thể đổi.
2. Thử bản bấm được trên iPhone theo [danh sách ngắn](04-prototype.md#4-việc-cần-thử-trên-iphone-thật). Nhìn hình giải phẫu lộ cơ, xương cả buổi có dễ chịu không, cần trả lời trước khi dựng 3D bốn bài còn lại.
3. M-07: cần mẫu iPhone và phiên bản iOS khi thử trên máy thật theo D01.
4. Tư thế xoay vai và đẩy vai, dụng cụ cho Skin The Cat, cần trước khi dựng ba bài này.
5. M-12: chủ dự án duyệt G1 mà không chọn đổi thứ tự, nên giữ thứ tự gốc của Upper 1.

## Việc tiếp theo

1. Claude rà lại D05 v1.2, xác minh các thay đổi QC-05 và QC-07, kiểm tra bảng truy vết và trình G5.
2. Codex review G5 trên commit được bàn giao. Giữ riêng kết quả chưa có trên iPhone thật.
3. Sau G5 mới trình G6: [kiến trúc](06-architecture.md) và [kế hoạch](06-delivery-plan.md). Đã thử [mất mạng và đồng bộ](../spikes/offline-sync/README.md), 14/14.
4. Chờ chủ dự án: kết quả P1 đến P6 và chọn A hoặc B ở [CR-02](changes/CR-02-thu-iphone-that.md). Sau đó mới đóng G6 và tạo mã trong `app/`.
5. Chưa tạo mã sản phẩm. Chưa kết nối Supabase hay Vercel.

## Cách mở và kiểm tra

- Bản thử bấm được: `npm ci` trong `spikes/3d-body/` để có công cụ dựng, rồi `node build.mjs` trong `prototype/`, mở `dist/index.html`. Kiểm thử: `node tools/test.mjs`.
- Wireframe và bản thử 3D: mở trực tiếp `index.html` trong thư mục tương ứng, không cần cài đặt.
- Dựng lại bản thử 3D: `npm install` rồi `npm run build` trong `spikes/3d-weighted-pull-up/`.

## Chưa xác minh

- Chưa có gì chạy trên iPhone thật: độ mượt 3D, âm báo, khóa màn hình, chuyển ứng dụng.
- Nội dung kỹ thuật và vùng cần cẩn thận chưa được người có chuyên môn thẩm định.
- Chưa đọc trực tiếp kho nguồn Z-Anatomy và BodyParts3D.
- Giới hạn gói miễn phí của Supabase và Vercel mới tra qua kết quả tìm kiếm ngày 2026-12-28. Môi trường cloud chặn `supabase.com`, `vercel.com`, `webkit.org`, nên cần đọc lại trang chính thức trước khi tạo tài khoản.

## Lưu ý

- **Repository đang công khai.** Không ghi tuổi, chiều cao, cân nặng, tình trạng sức khỏe hoặc thể lực của chủ dự án vào repository.
- Chủ dự án có gửi ảnh chụp một prompt lập lịch tập cũ và yêu cầu chỉ lấy thông tin cần thiết. Theo MASTER-PROMPT, lịch tuần, cách chia buổi, mục tiêu và chu kỳ kiểm tra trong ảnh **không** được nhập thành yêu cầu.
