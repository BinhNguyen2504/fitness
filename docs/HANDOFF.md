# Bàn giao

Cập nhật: 2026-12-28

## Trạng thái

- **Đã duyệt:** G1, [D01 v1.2](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), ngày 2026-12-28.
- **Đã duyệt thay:** G2, [D02 v1.1](02-ux.md), bởi agent review độc lập, xem [bản review](reviews/G2-v1.1.md).
- **Cổng hiện tại:** G3, đang làm hai phương án trực quan trong `design/g3-options/`.
- **Cách duyệt:** chủ dự án ủy quyền cho agent review độc lập từ 2026-12-28, xem [APPROVALS](APPROVALS.md). Agent làm không tự duyệt.

## Việc vừa làm

- Ghi nhận duyệt G1.
- Dựng thử [3D Weighted Pull-ups](../spikes/3d-weighted-pull-up/README.md) bằng mã. Bản xem riêng của chủ dự án: https://claude.ai/artifact/ThuiVHjWbX6k1h9ffJuwBk
- Dựng thử [3D với mô hình cơ thể giải phẫu](../spikes/3d-body/README.md): 0,77 MB, ba động tác tự soạn. Đề xuất dùng thay hình người dựng bằng mã.
- Viết D02 và wireframe. Bản xem riêng: https://claude.ai/artifact/HThqrBv7SC9FtVbkpgMhbY
- Khảo sát MoveAtlas, lập [D-DATA-01 v0.3](data/exercise-sources.md). Upper 1 có 1 bài khớp, 5 gần giống, 4 chưa tìm thấy.
- Lưu toàn bộ 329 bài của MoveAtlas thành JSON. **Từ nay tra cứu bằng [bản lưu](../spikes/moveatlas-snapshot/README.md), không tải lại trang**. `find.py` tự hỏi trang gốc khi không tìm thấy bài. Đây là yêu cầu của chủ dự án: ưu tiên kéo về nhiều nhất có thể.
- Dữ liệu tải về không nằm trong Git vì repository công khai và phần lời, chuyển động chưa rõ giấy phép. Chủ dự án giữ tệp `moveatlas-snapshot-2026-12-28-v2.zip` (thay cho bản không có đuôi v2). Phiên mới: giải nén tệp đó hoặc chạy ba lệnh trong README của bản lưu.
- Môi trường cloud được thêm quyền truy cập `moveatlas-3d.pages.dev`, chủ dự án đã đồng ý.
- Từ 2026-12-28 mọi thứ commit và push thẳng lên `main`. Nhánh `claude/vibrant-rubin-ojjnxw` đã merge, chỉ giữ để link cũ còn mở được.

## Chờ chủ dự án, không chặn việc hiện tại

1. Xem lại các bước đã duyệt thay, đổi được bất cứ lúc nào. Cách ghi kg với bài hai tạ (UX-09), cần trước G5.
2. Xem bản thử 3D trên iPhone: hình có đủ dùng không, và ba số ở mục “Đo trên máy này”. Không chặn.
3. M-07: mẫu iPhone và phiên bản iOS, cần trước G4.
4. Tư thế xoay vai và đẩy vai, dụng cụ cho Skin The Cat, cần trước khi dựng ba bài này.
5. M-12: chủ dự án duyệt G1 mà không chọn đổi thứ tự, nên giữ thứ tự gốc của Upper 1.

## Việc tiếp theo

1. G3: viết `docs/03-ui.md`, để agent review chọn một phương án, rồi làm mockup đủ màn hình.
2. G4: prototype trong `prototype/`. Phần chạy trên iPhone thật vẫn phải chờ chủ dự án.
3. G5 phải chốt A1, A2, A3 trong [review G2 v1.1](reviews/G2-v1.1.md).
4. Chưa tạo mã sản phẩm. Chưa kết nối Supabase hay Vercel.

## Cách mở và kiểm tra

- Wireframe và bản thử 3D: mở trực tiếp `index.html` trong thư mục tương ứng, không cần cài đặt.
- Dựng lại bản thử 3D: `npm install` rồi `npm run build` trong `spikes/3d-weighted-pull-up/`.

## Chưa xác minh

- Chưa có gì chạy trên iPhone thật: độ mượt 3D, âm báo, khóa màn hình, chuyển ứng dụng.
- Nội dung kỹ thuật và vùng cần cẩn thận chưa được người có chuyên môn thẩm định.
- Chưa đọc trực tiếp kho nguồn Z-Anatomy và BodyParts3D.
- Giới hạn gói miễn phí của Supabase và Vercel mới tra qua kết quả tìm kiếm ngày 2026-12-28, cần đọc lại trang chính thức ở G6.

## Lưu ý

- **Repository đang công khai.** Không ghi tuổi, chiều cao, cân nặng, tình trạng sức khỏe hoặc thể lực của chủ dự án vào repository.
- Chủ dự án có gửi ảnh chụp một prompt lập lịch tập cũ và yêu cầu chỉ lấy thông tin cần thiết. Theo MASTER-PROMPT, lịch tuần, cách chia buổi, mục tiêu và chu kỳ kiểm tra trong ảnh **không** được nhập thành yêu cầu.
