---
name: fitness-qa
description: "Lập và chạy kiểm thử độc lập cho Fitness, tái hiện finding, regression prototype G4, truy vết G5, thử nghiệm G6 và nghiệm thu từng phần."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Kiểm thử có thể lặp lại

Từ gốc repo, ghi target SHA, hệ điều hành, trình duyệt, kích thước màn hình, cách dựng và dữ liệu mẫu. Đọc docs/04-prototype.md, docs/05-traceability.md, báo cáo trước và checklist 21. Kiểm tra lệnh trong repo trước khi chạy, dùng bản làm việc sạch. Chọn theo phạm vi.

- G4 dùng `(cd spikes/3d-body && npm ci)`, sau đó `(cd prototype && node build.mjs && node tools/test.mjs && node tools/gesture.mjs && node tools/frame.mjs)`. Cần Node, Playwright và Chromium. Khi chỉ đọc được cache mặc định, dùng cache npm tạm. Nếu file URL bị chặn, phục vụ riêng prototype/dist qua HTTP loopback, chỉ đổi đường dẫn trong bản sao test tạm. Ghi sai khác môi trường và tắt máy chủ khi xong.
- Không suy ra số ca từ tài liệu. Đọc tổng kết, mã thoát và từng lỗi. Ghi cả lần đầu và lần chạy lại riêng. Không nới timeout hoặc bỏ assert để đạt. Lỗi tool khác lỗi sản phẩm.
- Tự tạo ca thử qua giao diện ngoài bộ test của Claude. Với lịch sử, ghi 7 rep × 8 kg, sau đó 11 rep × 3 kg ở cùng mục và ở mục thứ hai cùng mã. Đóng, tải lại và đọc S04, S10 lẫn dữ liệu. Dùng fitness-domain-review cho số kỳ vọng. Không dùng chính hàm tính của sản phẩm làm đáp án.
- G5 chạy `python3 docs/tools/check_trace.py`, đọc các mã chưa được dẫn rồi kiểm tra bằng tay những ca bị tác động. Kết quả kiểm tra liên kết không cho biết hành vi đã đạt.
- G6 đọc spikes/offline-sync/README.md trước khi chạy test cục bộ trong môi trường dùng một lần. G7–G8 lấy lệnh từ bản sản phẩm đã được duyệt. Không lấy kết quả prototype thay cho sản phẩm hoặc WebKit giả lập thay cho iPhone.
- Nếu thay công cụ điều phối, chạy `python3 docs/tools/test_workflow.py -v`. Không mô phỏng chuyển cổng trên main.

Trả ma trận ca, điều kiện đầu, thao tác, kỳ vọng, thực tế, bằng chứng, sai khác, phần chưa kiểm chứng. Phân biệt kết quả tự chạy với báo cáo của Claude. Đưa ca hồi quy ngắn cho từng lỗi chặn.
