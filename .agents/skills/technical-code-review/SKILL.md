---
name: technical-code-review
description: "Review kiến trúc, mã, phụ thuộc, chi phí, PWA, bảo mật và kế hoạch phát hành của Fitness, đặc biệt khi xét tech stack ở G6."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Review kỹ thuật theo cổng

Đối chiếu MASTER-PROMPT.md, D01 RB-01–07, docs/06-architecture.md, docs/06-delivery-plan.md, docs/changes/CR-02-thu-iphone-that.md và checklist 12, 15, 19–22. Ghi rõ quyết định đã duyệt, đề xuất và phần mới thử nghiệm.

1. G4 đọc prototype và các spike theo đúng giới hạn mô phỏng. G6 đối chiếu chọn lựa giao diện, mô hình dữ liệu, đồng bộ, xác thực, PWA và triển khai với nhu cầu. Xác minh giả định gói miễn phí bằng tài liệu nhà cung cấp trước khi dựa vào chúng. Chưa duyệt G6 thì không khởi tạo app hoặc tạo tài khoản.
2. Theo một hiệp từ thao tác nhập đến giao diện sau reload, lịch sử và phép tính tiến bộ. Tìm chỗ quy tắc bị viết lặp, định danh thay đổi, trạng thái cũ ghi đè trạng thái mới, dữ liệu sai đơn vị và công việc nền chạy nhiều lần. Kiểm tra test bắt được lỗi trước bản sửa.
3. Xem cách tách logic tập, lưu máy, đồng bộ, UI và 3D. Đánh giá tải tài nguyên, giải phóng WebGL, vòng đời trang, cập nhật service worker khi còn buổi dở, thay đổi phiên bản lược đồ và cách quay lui.
4. Kiểm tra quyền tối thiểu, chính sách truy cập theo tài khoản, ảnh riêng, log, dữ liệu mẫu, khóa quản trị, nguồn tải phụ thuộc và giấy phép. Dùng kiểm thử phòng vệ có sẵn, không kết nối dữ liệu thật. Dùng data-integrity-review cho lưu và khôi phục.
5. Kiểm tra điều kiện trước G6 gồm P1/P3, lựa chọn CR-02 và các thử nghiệm tương ứng. Nếu D06, D01 và CR khác nhau về thời điểm thử, nêu điều khoản có hiệu lực. G8 cần chứng cứ cài, cập nhật và khôi phục. Không tự phát hành.

Mỗi nhận xét có tệp và dòng ở SHA đã xét, điều kiện kích hoạt, hậu quả, cách kiểm chứng và hướng sửa tối thiểu. Nếu chưa đủ bằng chứng, ghi chính xác phần thiếu. Không đổi kiến trúc đã chốt chỉ theo sở thích.
