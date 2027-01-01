---
name: data-integrity-review
description: "Kiểm tra tính toàn vẹn lịch sử Fitness khi mất mạng, dùng hai thiết bị, đồng bộ Supabase, xung đột, sao lưu và khôi phục."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Đối chiếu bản ghi qua nhiều trạng thái

Đọc D01 QT-05, QT-11, QT-16, YC-25, YC-31, YC-34, QC-10, docs/06-architecture.md và checklist 16–19. Ghi mô hình lưu trữ thực tế của phiên bản. Tách localStorage ở prototype khỏi IndexedDB và Postgres dự kiến.

- Dùng dữ liệu giả và kho tạm. Lập bảng trước/sau gồm owner giả, id, loại tài liệu, phiên bản, mã thao tác, số hiệp, ảnh, trạng thái chờ gửi và dấu xóa. Không chạy trên dịch vụ thật hoặc ghi giá trị khóa vào log.
- Ghi hiệp, đóng ứng dụng ngay và mở lại. Kiểm tra ranh giới xác nhận ghi bền, mất mạng, hết dung lượng và lỗi giao dịch. Không báo đồng bộ xong khi chỉ lưu máy. Buổi đang tập phải giữ bản chụp ban đầu.
- Dùng hai hồ sơ trình duyệt. Sửa kế hoạch trên máy tính khi điện thoại đang tập. Thử H01 giữ cả hai, từng phía, hai bên cùng sửa và một bên xóa. Đổi thứ tự trường rồi kiểm tra bài đã bỏ không xuất hiện lại. Bài thay nhận đúng thông số.
- Mô phỏng mất phản hồi sau ghi, gửi lặp, mở lại buổi đã kết thúc và xóa khi đang ngoại tuyến. Đối chiếu theo mã hiệp và buổi. Thử kéo thay đổi khi thứ tự cấp số và thứ tự commit khác nhau. Nêu rõ nếu chưa chứng minh được hội tụ.
- Xuất rồi nạp vào kho **trống dùng một lần**. Đếm lại ảnh, lịch sử, bản sửa riêng, bản nháp và hàng đợi. Kiểm tra tệp hỏng, phiên bản lạ, hủy thao tác và chặn đăng xuất khi có nguy cơ mất dữ liệu.
- Dùng kiểm thử phân quyền với tài khoản giả trong môi trường cô lập. Kiểm tra cả dữ liệu và ảnh theo chủ sở hữu, bộ nhớ cục bộ sau đăng xuất. Tách kết quả spike khỏi tích hợp Supabase thật.

Báo trình tự A/B, mốc mất mạng, bản ghi kỳ vọng và thực tế, khả năng phục hồi, bằng chứng đọc lại. Ưu tiên sai lệch mất dữ liệu và lộ dữ liệu hơn lỗi trình bày.
