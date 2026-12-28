# Thử nghiệm 3D: Weighted Pull-ups

| | |
|---|---|
| Mục đích | RB-07 trong [D01](../../docs/01-product.md): xem 3D do AI dựng bằng mã có đủ dùng không, trước khi làm 10 bài |
| Trạng thái | Chờ chủ dự án xem và đo trên iPhone. Chưa phải mã sản phẩm |
| Ngày | 2026-12-28 |

## Mở bản thử

`index.html` là một tệp tự chứa 576 KB, mở được bằng trình duyệt, không cần mạng. Dựng lại sau khi sửa: `npm install` rồi `npm run build` trong thư mục này.

## Nguồn và giấy phép

- Hình người, dụng cụ, vùng cơ và chuyển động viết bằng mã trong `src/`. Không dùng mô hình, ảnh hay chuyển động của bên thứ ba.
- Thư viện three.js 0.188.0, giấy phép MIT. Công cụ đóng gói esbuild 0.28.2, chỉ dùng khi dựng.

## Kết quả

Môi trường: Chromium giả lập kích thước iPhone 14, vẽ bằng phần mềm, **không phải iPhone thật**.

| Kiểm tra | Kết quả |
|---|---|
| Xoay bằng một ngón, trang không cuộn theo | Đạt |
| Phát, tạm dừng, xem lại, kéo thời gian | Đạt |
| Về góc mặc định sau khi xoay | Đạt, sau khi sửa lỗi quán tính |
| Bật tắt nhóm cơ và vùng cần cẩn thận | Đạt |
| Mở và đóng 10 lần, chỉ còn một khung vẽ | Đạt |
| Không có WebGL thì hiện hướng dẫn chữ | Đạt |
| Phóng to bằng hai ngón | Chưa thử |
| Độ mượt, nhiệt độ, thời gian tải thật | Chưa có. Máy thử không có GPU nên số khung hình không có ý nghĩa |

## Tiêu chí đề xuất trước khi đo trên iPhone

Chờ chủ dự án đồng ý, theo mục 5.4 của MASTER-PROMPT.

| Chỉ số | Đạt khi |
|---|---|
| Từ lúc chạy mã tới khung hình đầu | Dưới 1 giây |
| Độ mượt khi phát và xoay | Từ 50 khung hình mỗi giây |
| Mở và đóng 10 lần | Không lỗi, lần lâu nhất dưới 0,5 giây |
| Safari và PWA | Đều đạt. Bản này mới đo được trên Safari, PWA đo ở G4 |

## Giới hạn

- Hình người đơn giản, vùng cơ khái quát, tay và chân chưa có chi tiết.
- Động tác, danh sách nhóm cơ và vùng cần cẩn thận là bản nháp, cần đối chiếu nguồn.
- Nhịp động tác chỉ để minh họa, không phải hướng dẫn tốc độ tập.
