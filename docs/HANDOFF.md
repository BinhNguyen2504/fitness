# Bàn giao

Cập nhật: 2026-12-28

## Trạng thái

- **Đã duyệt:** G1, [D01 v1.2](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), ngày 2026-12-28.
- **Đã duyệt thay:** G2, [D02 v1.1](02-ux.md), bởi agent review độc lập, xem [bản review](reviews/G2-v1.1.md).
- **Đã duyệt thay:** G3, [D03 v1.1](03-ui.md), xem [bản review](reviews/G3-v1.1.md).
- **Cổng hiện tại:** G4, [D04 v1.2](04-prototype.md), **cần Claude sửa** G4-01 và G4-02 theo [review Codex](reviews/G4-v1.2.md). Chưa đóng G4.
- **Đã soạn sẵn, chưa duyệt:** G5 [D05 v1.1](screens/README.md), G6 [D06 v1.0](06-architecture.md). G6 còn cần kết quả trên iPhone thật.
- **Cách duyệt:** từ G4, Codex review độc lập và duyệt thay theo [quyết định mới nhất](APPROVALS.md). Claude triển khai, sửa và bàn giao lại. Chỉ dừng phần cần chủ dự án quyết định.

## Điều phối hiện tại

Xem [trạng thái](WORKFLOW.json) và [quy trình](COLLABORATION.md). Claude nhận lượt sửa G4-01 và G4-02. Khi cùng một mã bài có nhiều mục trong một buổi, áp dụng QT-08 và QT-13 trên dãy hiệp đã ghi của tất cả các mục đó theo thứ tự trong buổi, giữ thứ tự hiệp từng mục. Đếm liên tục cả ở buổi đang tập khi điền sẵn và so tiến bộ. Tách hai biến thể khác mã. Claude kiểm tra thêm `lastOf`, bổ sung ca hồi quy và làm rõ QC-05, QC-07 trong bản nháp G5. Đây là cách xử lý của Codex cho câu hỏi bên dưới, chưa duyệt G5.

## Bàn giao trước khi thiết lập điều phối, 2026-12-28

**Tại thời điểm bàn giao:** chưa đặt `READY_FOR_REVIEW`. G4 còn lỗi phải sửa, và quy ước trạng thái chờ Codex thiết lập. Chủ dự án yêu cầu Claude dừng sau lần bàn giao này. Lượt này **chỉ sửa tài liệu**, `prototype/`, `spikes/` và `design/` không đổi so với `ec2fa26`.

| Cổng | Phiên bản | Loại | Commit chứa nội dung | Tình trạng |
|---|---|---|---|---|
| G4 | [D04 v1.2](04-prototype.md), [prototype/](../prototype/) | Đã trình, đã có review | `ec2fa26` | **Cần sửa**, xem bảng finding. Vòng review Codex: 1 trên tối đa 3 |
| G5 | [D05 v1.1](screens/README.md), [truy vết](05-traceability.md) | **Dự thảo** | `cad88e6` | Chưa trình. Đã sửa 8 điểm của [review nội bộ](reviews/G5-v1.0.md), chưa ai kiểm tra lại bản v1.1 |
| G6 | [D06 v1.0](06-architecture.md), [kế hoạch](06-delivery-plan.md) | **Dự thảo** | `cad88e6` | Chưa trình, chưa từng được review. Bị chặn bởi kết quả iPhone thật và [CR-02](changes/CR-02-thu-iphone-that.md) |

Sau `cad88e6`, G5 và G6 chỉ đổi dòng trạng thái và câu về người duyệt.

### Finding của [review Codex G4 v1.2](reviews/G4-v1.2.md)

Báo cáo áp dụng đúng phiên bản và commit hiện tại. Claude đã tái hiện trên Chromium, **chưa sửa**.

| Mã | Kết quả tái hiện | Hướng sửa |
|---|---|---|
| G4-01 | **Xác nhận.** Lưu đúng 7 rep 8 kg và 11 rep 3 kg, S04 hiện “28/12, 8 kg” kèm “7  11” | Ghi mức cạnh từng hiệp khi trong một lần có nhiều mức, đúng như đặc tả S04 |
| G4-02 | **Xác nhận.** Lưu đủ hai mục, S04 chỉ hiện 7 rep và “Nhiều rep nhất” là 7 rep, 8 kg | Lấy mọi mục cùng mã bài trong buổi |
| Liên quan, Claude tìm thêm | `lastOf` ở `prototype/src/app.js` dòng 27 cũng lấy mục đầu, nên số điền sẵn và so tiến bộ có thể bỏ sót mục sau. Mới đọc mã, chưa tái hiện | QC-05 chưa nói cách đánh số hiệp khi một bài có hai mục trong buổi. Cần chốt cùng lúc với G4-02 |

### Kết quả kiểm thử của Claude

| Lệnh | Kết quả |
|---|---|
| `node tools/test.mjs` trong `prototype` | 42/42, chạy lại lượt này. Codex ghi nhận 41/42 khi chạy song song, ca mở đóng hướng dẫn 10 lần quá hạn 4 giây, chạy riêng đạt. Claude chưa tìm nguyên nhân |
| `node tools/gesture.mjs`, `node tools/frame.mjs` | Đạt, chạy lại lượt này. Khung hạn chế có cảnh báo quyền giữ màn hình sáng, như Codex ghi nhận |
| `node test.mjs` trong `spikes/offline-sync` | 14/14, chạy lại lượt này |
| `python3 docs/tools/check_trace.py` | Đạt, 101 ca, chạy lại lượt này. Chỉ kiểm tra mã và liên kết, không kiểm tra nội dung ca |

Bộ kiểm thử không bắt được G4-01 và G4-02 vì chưa có ca nào có nhiều mức tạ trong một lần, hoặc một bài xuất hiện hai lần trong buổi.

### Vấn đề còn mở

- Chưa có kết quả nào trên iPhone thật (P1 đến P6 ở [D04](04-prototype.md#4-việc-cần-thử-trên-iphone-thật)).
- Nội dung kỹ thuật và vùng cẩn thận chưa được thẩm định chuyên môn. Có thể đối chiếu ở `prototype/src/data.js` và [D-DATA-01](data/exercise-sources.md).
- Các câu O-01 đến O-05 ở [bảng truy vết](05-traceability.md#6-còn-mở).
- Bản xem riêng trên claude.ai chỉ chủ dự án mở được. Codex dựng từ mã nguồn, xem phần Cách mở và kiểm tra.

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

1. Đọc `docs/WORKFLOW.json` trên main. Lần bàn giao trước đã kết thúc, Claude có thể nhận bản sửa theo quy trình mới.
2. Claude sửa phần lịch sử và thành tích S04 theo [G4-01 và G4-02](reviews/G4-v1.2.md), thêm kiểm thử và bàn giao lại. Codex kiểm tra bản sửa, ghi kết luận. Chỉ trình G5 sau khi G4 được duyệt.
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
