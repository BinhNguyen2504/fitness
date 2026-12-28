# Bàn giao

Cập nhật: 2026-12-28

## Trạng thái

- **Đã duyệt:** G1, [D01 v1.2](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), ngày 2026-12-28.
- **Đã duyệt thay:** G2, [D02 v1.1](02-ux.md), bởi agent review độc lập, xem [bản review](reviews/G2-v1.1.md).
- **Đã duyệt thay:** G3, [D03 v1.1](03-ui.md), xem [bản review](reviews/G3-v1.1.md).
- **Cổng hiện tại:** G4, [D04 v1.2](04-prototype.md), **cần Claude sửa** G4-01 và G4-02 theo [review Codex](reviews/G4-v1.2.md). Chưa đóng G4.
- **Đã soạn sẵn, chưa duyệt:** G5 [D05 v1.1](screens/README.md), G6 [D06 v1.0](06-architecture.md). G6 còn cần kết quả trên iPhone thật.
- **Cách duyệt:** từ G4, Codex review độc lập và duyệt thay theo [quyết định mới nhất](APPROVALS.md). Claude triển khai, sửa và bàn giao lại. Chỉ dừng phần cần chủ dự án quyết định.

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

1. Claude sửa phần lịch sử và thành tích S04 theo [G4-01 và G4-02](reviews/G4-v1.2.md), thêm kiểm thử và bàn giao lại. Codex kiểm tra bản sửa, ghi kết luận. Chỉ trình G5 sau khi G4 được duyệt.
2. Sau G5 mới trình G6: [kiến trúc](06-architecture.md) và [kế hoạch](06-delivery-plan.md). Đã thử [mất mạng và đồng bộ](../spikes/offline-sync/README.md), 14/14.
3. Chờ chủ dự án: kết quả P1 đến P6 và chọn A hoặc B ở [CR-02](changes/CR-02-thu-iphone-that.md). Sau đó mới đóng G6 và tạo mã trong `app/`.
4. Chưa tạo mã sản phẩm. Chưa kết nối Supabase hay Vercel.

## Cách mở và kiểm tra

- Bản thử bấm được: `node build.mjs` trong `prototype/`, mở `dist/index.html`. Kiểm thử: `node tools/test.mjs`.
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
