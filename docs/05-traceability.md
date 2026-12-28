# D05 — Bảng truy vết

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Chờ duyệt**, trình cùng [đặc tả màn hình](screens/README.md) |
| Kiểm tra | `python3 docs/tools/check_trace.py`: mọi mã YC, QT, NT, LS có mặt, mọi mã nghiệm thu dẫn tới đều tồn tại, mọi liên kết mở được |

## 1. Yêu cầu

| Yêu cầu | Màn hình | Nghiệm thu |
|---|---|---|
| YC-01 | S01, S06 | S06-2, S06-3 |
| YC-02 | S01, S02 | S01-1, S02-1 |
| YC-03 | S06 | S06-1, S06-2 |
| YC-04 | S04, S05 | S05-1, S04-4 |
| YC-05 | S03, S08 | S03-3, S08-1 |
| YC-06 | S03 | S03-3 |
| YC-07 | S03 | S03-2, S03-7 |
| YC-08 | S03 | S03-8, S03-9 |
| YC-09 | S03 | S03-14, S07-2 |
| YC-10 | S03, S04 | S04-1 |
| YC-11 | S03, S10 | S03-5, S03-16, S03-18, S03-21, S10-1 |
| YC-12 | S01, S03 | S01-2, S01-3, S03-9 |
| YC-13 | S03 | S03-14, và thử trên máy thật P2 ở [D04](04-prototype.md) |
| YC-14 | S04, S03 | S04-1, S04-2, S04-5 |
| YC-15 | S04, S03 | S04-3 |
| YC-16 | S04, S03 | S04-3 |
| YC-17 | S05, S04 | S04-4 |
| YC-18 | S03, S04 | S03-12 |
| YC-19 | S09, S10, S08 | S09-1, S08-1 |
| YC-20 | S08, S04 | S08-2, S08-3, S08-4 |
| YC-21 | S06 | S06-1, S06-2 |
| YC-22 | S06 | S06-1, S06-2 |
| YC-23 | S02, S06 | S02-1, S06-2 |
| YC-24 | S06 | S06-1, S06-2, S06-8 |
| YC-25 | S06, S12 | S06-2, S06-6, S09-2 |
| YC-26 | S03 | S03-2 |
| YC-27 | S03, S12 | S03-8, S12-1 |
| YC-28 | S03 | S03-10, S03-16, S03-20, S03-22 |
| YC-29 | S08, S01 | S08-5, S08-6, S01-4 |
| YC-30 | S03 | S03-11, S03-13 |
| YC-31 | S01, S03, S12 | S01-5, S01-6, S09-2 |
| YC-32 | S07, S05 | S07-1, S05-5 |
| YC-33 | S07 | S07-2 |
| YC-34 | S11, S12 | S11-1, S11-2, S11-5 |

## 2. Quy tắc

| Quy tắc | Nơi đặc tả | Nghiệm thu |
|---|---|---|
| QT-01, QT-14 | QC-06, S03, S08 | S03-10, S08-1 |
| QT-02 | QC-06, S03 (B01) | S03-3 |
| QT-03 | S03 | S03-3 |
| QT-04, QT-09 | QC-08 | S03-6 |
| QT-05 | S06, S10 | S10-3 |
| QT-06 | S08, S03. Ngoại lệ 0 hiệp theo [CR-01](changes/CR-01-buoi-0-hiep.md) | S08-1, S03-15 |
| QT-07 | S06 | S06-7 |
| QT-08 | QC-05 | S03-2, S10-1 |
| QT-10 | S03 | S03-8 |
| QT-11 | S02, S06 | S02-2 |
| QT-12 | S03 | S03-11, S03-13 |
| QT-13 | QC-07 | S08-2, S08-3, S08-4 |
| QT-15 | S08 | S08-6, S03-20 |
| QT-16 | S06 (H01), S08 | S06-6, S08-9 |
| QT-17 | S07 | S07-2 |

## 3. Nghiệm thu của D01

| D01 | Kiểm tra bằng | D01 | Kiểm tra bằng | D01 | Kiểm tra bằng |
|---|---|---|---|---|---|
| NT-01 | S01-1, S02-1 | NT-10 | S06-2 | NT-19 | S11-1, S11-2 |
| NT-02 | S03-3 | NT-11 | S03-2 | NT-20 | S06-2 |
| NT-03 | S03-2 | NT-12 | S03-8 | NT-21 | S04-4, S05-1 |
| NT-04 | S03-8 | NT-13 | S01-4, S08-5 | NT-22 | S03-14 |
| NT-05 | S04-1 | NT-14 | S08-5, S06-2 | NT-23 | Máy thật, P2 |
| NT-06 | S03-12 | NT-15 | S08-6 | NT-24 | S04-3 |
| NT-07 | S01-2, S03-9 | NT-16 | S09-2 | NT-25 | S04-4 |
| NT-08 | S08-1 | NT-17 | S07-1, S05-5 | NT-26 | S08-2 |
| NT-09 | S03-5 | NT-18 | S07-2 | NT-27 | S03-11 |

Lịch sử suy ra: LS-01 ở S01 (S01-1). LS-02, LS-03 ở S09 (S09-1, S09-3). LS-04 ở S03, S04 (S03-2, S04-4). LS-05 ở S04 (S10-1). LS-06, LS-07, LS-08 để sau, theo D01.

Các ca nghiệm thu không có trong ba bảng trên kiểm tra trạng thái và chi tiết của riêng màn hình. Lệnh kiểm tra liệt kê chúng.

## 4. Khoảng trống của các lần review đã chốt

| Mã | Nguồn | Quyết định | Ở |
|---|---|---|---|
| A1 | G2 v1.1 | Khóa chạm 1 giây áp dụng cả khi đổi màn hình | QC-01, S08-7 |
| A2 | G2 v1.1 | Plan nhận số hiệp gốc. Mục đã đóng không đếm trong số bài | QC-06, S08-5 |
| A3 | G2 v1.1 | Buổi lưu ngay, câu hỏi plan hiện ở S01 | S01-4 |
| QT-13, nhánh hai | G3 v1.1 | Xét kết quả tốt nhất ở cùng mức tạ khi không hơn lần trước | QC-07, S08-4 |
| Dòng Vừa xong | G3 v1.1 | Thay hàng ô hiệp ở S03d | S03 |
| Hoàn tác khi bài đã bị thay, bài giây có dây hoặc đổi bên, chạm đúp Bắt đầu, thay về bài gốc, sửa plan khi đang tập | G4 v1.0 | Xem các ca nghiệm thu | S03-16 đến S03-22, S08-9, S08-10 |
| Buổi chưa tải đủ | G3 v1.1 | Báo ở S01 và S12 | S01-6 |

## 5. Chỗ tài liệu khác bản thử

Sản phẩm làm theo tài liệu.

| Màn hình | Tài liệu | Bản thử |
|---|---|---|
| S01 | Báo buổi chưa tải đủ | Chưa có |
| S03 (B03) | Báo bài đã có trong buổi | Chưa kiểm tra riêng |
| S04 | Mũi tên xoay mô hình | Chưa có |
| S06 | Giữ bản nháp, xem trước khác biệt thật ở H01 | Mất nháp khi đóng, H01 giữa hai máy chỉ có giao diện |
| S07 | Khóa cách tính sau khi đã tập, xóa bài, nhiều ảnh | Chưa có |
| S09 | Ngày có hai buổi, chờ gửi | Chưa có |
| S10 | Xóa một hiệp | Chưa có |
| S11 | Đăng nhập thật, các lỗi | Chỉ giao diện |
| S12 | Nạp sao lưu, chặn đăng xuất khi còn mục chờ gửi | Chưa có |

## 6. Còn mở

| Mã | Việc | Chặn gì |
|---|---|---|
| M-07 | Mẫu iPhone, phiên bản iOS | Kết quả thử máy thật |
| O-01 | Hình giải phẫu có dễ chịu khi nhìn hằng ngày không | Dựng 3D bốn bài còn lại |
| O-02 | Tư thế xoay vai, đẩy vai. Dụng cụ cho Skin The Cat | 3D ba bài đó |
| O-03 | Người thẩm định nội dung kỹ thuật và vùng cẩn thận | Bỏ dòng “chưa được thẩm định” |
| O-04 | Cách đăng nhập | D06 đề xuất |
