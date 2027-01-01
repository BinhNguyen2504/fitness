---
name: 3d-motion-review
description: "Kiểm tra vòng đời WebGL, chuyển động GLB, tương tác 3D, hiệu năng và giấy phép tài nguyên trong Fitness trên trình duyệt và iPhone."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Kiểm tra 3D từ tệp đến thiết bị

Đọc docs/04-prototype.md, docs/06-delivery-plan.md mục 4, design/ATTRIBUTION.md và checklist 10–12, 15. Dùng exercise-biomechanics cho kiểm tra giải phẫu.

1. Lập danh sách theo mã bài, tệp mô hình, chuyển động, ảnh dự phòng, nguồn, quyền sửa và phân phối, ghi công. Kiểm tra tệp thực tế được đóng gói. MoveAtlas chỉ tra cứu bản lưu được phép, tránh lệnh tự tải nếu thiếu. Tách 6 bài có 3D ở G4 khỏi đích 10 bài Upper 1 của bản đầu.
2. Dùng fitness-qa dựng bản thử. Thử xoay, phóng to, dừng, phát, đặt lại góc, giảm chuyển động và chế độ thang xám. So vùng cơ chính, cơ hỗ trợ và vùng cẩn thận cả khi xoay khuất. Kéo ngoài khung phải cuộn được.
3. Mở hướng dẫn từ hiệp đang chỉnh, đóng mở 10 lần và đổi bài. Kiểm tra số canvas, bộ nhớ nếu đo được, giữ hiệp, đồng hồ và vị trí. Thử tải chậm, lỗi WebGL, bài thiếu 3D và thử lại. Ghi hiệp vẫn phải dùng được.
4. Với G4 chạy gesture.mjs và frame.mjs trong prototype/tools bằng Node. Ghi cảnh báo về quyền trong iframe riêng. Ghi rõ GPU hoặc render phần mềm, kích thước màn hình và cache. Kết quả Chromium trên Linux chỉ xác nhận môi trường đó.
5. Đo ảnh đầu, 3D đã tải trước, FPS khi xoay, nhiệt và số lần tải lại khi có iPhone thật. Đối chiếu ngưỡng của phiên bản D06 đang xét, phân biệt đề xuất và ngưỡng đã duyệt. Không tự xác nhận P1, P5 hay cảm giác P6.

Báo từng lỗi với mã bài, trình duyệt, thao tác, số đo hoặc khung hình và cách xác nhận khi sửa. Nêu tài nguyên không đủ quyền phân phối tách khỏi lỗi dựng hình.
