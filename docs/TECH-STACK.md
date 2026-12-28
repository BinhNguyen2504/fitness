# Tech stack của Fitness

**Trạng thái ngày 29/12/2026.** Đây là bản tóm tắt để đối chiếu. Căn cứ là [D01 đã duyệt](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), [nền tảng trong quy trình](../MASTER-PROMPT.md), [D06A v1.3](06-architecture.md) và [kế hoạch D06B](06-delivery-plan.md). Kiểm tra [nhật ký duyệt](APPROVALS.md) trước khi dùng lựa chọn của G6 để triển khai.

| Thành phần | Phương án | Mức xác nhận |
|---|---|---|
| Nền tảng | Web responsive, PWA cài trên iPhone. Máy tính soạn buổi và xem lịch sử | Đã chốt |
| Chi phí, lưu trữ và triển khai | Khởi đầu 0 đồng. Vercel miễn phí, Supabase cho phần cần cơ sở dữ liệu. Tài nguyên được phép phân phối lưu trong repo | G1, RB-01 đến RB-07 |
| Giao diện sản phẩm | React, TypeScript, Vite, build tĩnh trên Vercel | G6 đề xuất. Phù hợp giao diện tương tác phía máy và không cần máy chủ ứng dụng riêng |
| 3D | Three.js, mô hình GLB, chuyển động và ảnh dự phòng. Tải bộ dựng riêng | Đã thử trong prototype. G6 đề xuất giữ lại sau khi xác minh trên thiết bị |
| Lưu khi tập | IndexedDB trên thiết bị, service worker lưu đệm tài nguyên PWA, hàng đợi đồng bộ | G6 đề xuất. Cần ghi bền trước khi báo đã lưu, thử mất mạng và cập nhật giữa buổi |
| Máy chủ dữ liệu | Supabase PostgreSQL, bảng tài liệu có phiên bản, quyền theo chủ sở hữu, Supabase Auth bằng email và mật khẩu, Storage riêng cho ảnh | Dịch vụ đã chốt ở G1. Thiết kế chi tiết, cách đăng nhập và xử lý xung đột đang chờ G6 |
| Kiểm thử | Playwright với Chromium và WebKit khi có, kiểm thử Postgres tạm và iPhone thật | Đề xuất ở G6. Ghi riêng từng môi trường |

## Điều cần làm rõ khi xét G6

- G4 dùng JavaScript, CSS, esbuild và localStorage với dữ liệu mẫu. Các lựa chọn này phục vụ bản thử. G7 mới triển khai mã sản phẩm trong app/ sau khi đủ duyệt.
- Chứng minh đồng hồ và 3D trên iPhone thật theo P3 và P1. Giải quyết [CR-02](changes/CR-02-thu-iphone-that.md) về thời điểm thử âm báo cùng nhạc và giữ sáng màn hình. D06A v1.3 đã theo đúng thời điểm của D01, điều kiện còn thiếu ở [mục 13](06-architecture.md#13-điều-kiện-đóng-g6).
- Phân biệt thử nghiệm đồng bộ trên Postgres cục bộ với dịch vụ thật. Kiểm tra cách bảo vệ ảnh, khôi phục và hạn mức gói miễn phí tại thời điểm kết nối. Không mở tài khoản, phát hành hoặc phát sinh phí chỉ dựa vào bản tóm tắt này.
