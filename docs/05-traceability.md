# D05 — Bảng truy vết

| | |
|---|---|
| Phiên bản | v1.5 |
| Trạng thái | **Đã duyệt thay** bởi Codex, [vòng 2](reviews/G5-v1.4-r2-12849b99e304.md), cùng [đặc tả màn hình](screens/README.md). v1.5 thêm YC-35 và LS-06 theo [CR-04](changes/CR-04-giao-dien-a.md), [CR-05](changes/CR-05-hai-ngon-ngu.md) |
| Kiểm tra | `python3 docs/tools/check_trace.py`: mọi mã YC, QT, NT, LS có mặt, mọi mã nghiệm thu, luồng và bản thiết kế dẫn tới đều tồn tại, mọi liên kết mở được |

## 1. Yêu cầu

Luồng là mục của D02:

| Mã | Luồng | Mã | Luồng |
|---|---|---|---|
| L1 | [Chọn buổi, tập, nghỉ, kết thúc](02-ux.md#5-luồng-chính-với-upper-1) | L7 | [Bài tính giây](02-ux.md#bài-tính-giây) |
| L2 | [Xem hướng dẫn rồi quay lại](02-ux.md#xem-hướng-dẫn-rồi-quay-lại-đúng-chỗ) | L8 | [Sửa thao tác nhầm](02-ux.md#sửa-thao-tác-nhầm) |
| L3 | [Làm bài khác rồi quay lại](02-ux.md#làm-bài-khác-rồi-quay-lại) | L9 | [Gián đoạn](02-ux.md#gián-đoạn) |
| L4 | [Đổi bài khi đang tập](02-ux.md#đổi-bài-khi-đang-tập) | L10 | [Soạn buổi trên máy tính](02-ux.md#soạn-buổi-trên-máy-tính) |
| L5 | [Bắt đầu, kết thúc và buổi nhầm](02-ux.md#bắt-đầu-kết-thúc-và-buổi-nhầm) | L11 | [Đồng bộ](02-ux.md#đồng-bộ) |
| L6 | [Thời gian nghỉ](02-ux.md#thời-gian-nghỉ) | L12 | [Lần đầu dùng](02-ux.md#lần-đầu-dùng) |

Bản thiết kế là tên tệp trong [design/g3/v1.1](../design/g3/v1.1/). Riêng `S11-dang-nhap` và `S03-nam-ngang` ở [design/g5/v1.1](../design/g5/v1.1/).

| Yêu cầu | Luồng | Màn hình | Bản thiết kế | Nghiệm thu |
|---|---|---|---|---|
| YC-01 | L10 | S01, S06 | S01-nhieu-buoi, D-S06, H02-xoa-buoi | S06-2, S06-3, S01-8, S01-9 |
| YC-02 | L1 | S01, S02 | S01-chon-buoi, S02-xem-buoi | S01-1, S02-1 |
| YC-03 | L10 | S06 | D-S06, S06-soan-iphone | S06-1, S06-2, S06-13 |
| YC-04 | L2 | S04, S05 | D-S05, S04-huong-dan-duoi | S04-7, S05-1 |
| YC-05 | L1 | S03, S08 | S03a-dang-tap, S08-ket-thuc | S03-3, S08-1, S10-6 |
| YC-06 | L3 | S03 | B01-danh-sach | S03-3 |
| YC-07 | L6 | S03 | S03c-dang-nghi, S03c-toi-moc | S03-2, S03-7, S03-31 |
| YC-08 | L7 | S03 | S03e1-truoc-khi-giu, S03e3-dang-giu | S03-8, S03-9, S03-32, S03-35 |
| YC-09 | L1 | S03 | S03a-dang-tap, S03d-sang-bai-moi | S03-23, S03-14, S07-2 |
| YC-10 | L2 | S03, S04 | S04-huong-dan | S04-1 |
| YC-11 | L8 | S03, S10 | S03b-vua-xong, S10-buoi-da-tap | S03-5, S03-16, S03-18, S03-21, S10-1, S10-6, S10-8 |
| YC-12 | L9 | S01, S03 | S01-buoi-do, H03-buoi-cu | S03-27, S01-2, S01-3, S03-9, S03-33 |
| YC-13 | L1 | S03 | S03c-dang-nghi, S03d-chu-lon, S03-nam-ngang | S03-14, S03-26, và thử trên máy thật P2 ở [D04](04-prototype.md) |
| YC-14 | L2 | S04, S03 | S04-huong-dan, D-S04 | S04-1, S04-2, S04-5, S04-10 |
| YC-15 | L2 | S04, S03 | S04-huong-dan | S04-3 |
| YC-16 | L2 | S04, S03 | S04-huong-dan | S04-3 |
| YC-17 | L2 | S05, S04 | S05-thu-vien | S04-4, S04-9 |
| YC-18 | L1 | S03, S04 | S03-loi-3d, S03-chua-co-3d | S03-12 |
| YC-19 | L5 | S09, S10, S08 | S09-lich-su, S10-buoi-da-tap | S09-1, S08-1, S07-9 |
| YC-20 | L5 | S08, S04 | S08-ket-thuc, S04-ket-qua | S08-2, S08-3, S08-4, S08-15 |
| YC-21 | L10 | S06 | D-S06 | S06-1, S06-2 |
| YC-22 | L10 | S06 | D-S06 | S06-1, S06-2, S06-14 |
| YC-23 | L1 | S02, S06 | S02-xem-buoi | S02-1, S06-2 |
| YC-24 | L10 | S06 | D-S06, S06-soan-iphone | S06-1, S06-2, S06-8, S06-13 |
| YC-25 | L11 | S06, S12 | S12-cai-dat, H01-hai-noi-sua | S06-2, S06-6, S06-9, S07-7, S07-8, S07-10, S09-2, S10-7, S10-8, S10-9, S11-6 |
| YC-26 | L1 | S03 | S03a-dang-tap, B02-sua-so | S03-2 |
| YC-27 | L7 | S03, S12 | S03e2-dem-nguoc, S12-cai-dat | S03-8, S12-1 |
| YC-28 | L4 | S03 | B01b-mo-bai, B03-thay-bai | S03-10, S03-16, S03-20, S03-22, S03-25, S03-28, S03-29, S03-30 |
| YC-29 | L4 | S08, S01 | S08-co-thay-doi | S03-28, S08-5, S08-6, S08-11, S08-12, S08-17, S08-18, S01-4, S01-7 |
| YC-30 | L1 | S03 | S03-doi-ben, B02-doi-ben | S03-11, S03-13 |
| YC-31 | L11 | S01, S03, S11, S12 | S01-chon-buoi, S12-cai-dat, S11-dang-nhap | S03-24, S01-5, S01-6, S09-2, S11-4, S11-6, S11-9 |
| YC-32 | L12 | S07, S05 | S07-them-bai | S07-1, S05-5, S07-3, S07-9, S07-10, S07-11 |
| YC-33 | L2 | S07 | S07-sua-bai | S07-2, S07-7 |
| YC-34 | L12 | S11, S12 | S11-dang-nhap | S11-1, S11-2, S11-5, S11-6, S11-7, S11-8, S12-9, S12-11 |
| YC-35 | L12 | S04, S05, S11, S12 | S12-cai-dat, S11-dang-nhap | S04-12, S05-7, S11-10, S12-12, S12-13 |

## 2. Quy tắc

| Quy tắc | Nơi đặc tả | Nghiệm thu |
|---|---|---|
| QT-01, QT-14 | QC-06, S03, S08 | S03-10, S03-25, S03-29, S03-30, S08-1 |
| QT-02 | QC-06, S03 (B01) | S03-3 |
| QT-03 | S03 | S03-3 |
| QT-04, QT-09 | QC-08 | S03-6, S03-31 |
| QT-05 | S06, S10 | S10-3 |
| QT-06 | S08, S03. Ngoại lệ 0 hiệp theo [CR-01](changes/CR-01-buoi-0-hiep.md) | S08-1, S03-15 |
| QT-07 | S06 | S06-7 |
| QT-08 | QC-05, README mục 2 (cách tính theo mã bài) | S03-2, S03-34, S08-14, S10-1, S07-10 |
| QT-10 | QC-08, S03 | S03-8, S03-32 |
| QT-11 | S02, S06 | S02-2 |
| QT-12 | S03, S07 | S03-11, S03-13, S07-11 |
| QT-13 | QC-07 | S08-2, S08-3, S08-4, S08-14, S08-15, S07-10 |
| QT-15 | S08 | S08-6, S03-20, S03-28, S08-17, S08-18 |
| QT-16 | S06 (H01), S08 | S06-6, S06-9, S06-10, S06-11, S08-9, S08-18, S08-19 |
| QT-17 | S07 | S07-2 |

## 3. Nghiệm thu của D01

| D01 | Kiểm tra bằng | D01 | Kiểm tra bằng | D01 | Kiểm tra bằng |
|---|---|---|---|---|---|
| NT-01 | S01-1, S02-1 | NT-10 | S06-2 | NT-19 | S11-1, S11-2 |
| NT-02 | S03-3 | NT-11 | S03-2 | NT-20 | S06-2, S06-13 |
| NT-03 | S03-2 | NT-12 | S03-8 | NT-21 | S04-7 |
| NT-04 | S03-8 | NT-13 | S08-12, S01-4 | NT-22 | S03-23 |
| NT-05 | S04-1 | NT-14 | S08-11 | NT-23 | Máy thật, P2 |
| NT-06 | S03-12 | NT-15 | S08-6 | NT-24 | S04-3 |
| NT-07 | S03-27, S03-9 | NT-16 | S03-24, S09-2 | NT-25 | S04-4 |
| NT-08 | S08-1 | NT-17 | S07-1, S05-5 | NT-26 | S08-2 |
| NT-09 | S03-5 | NT-18 | S07-7 | NT-27 | S03-11 |

Lịch sử suy ra: LS-01 ở S01 (S01-1). LS-02, LS-03 ở S09 (S09-1, S09-3, S09-6, S09-7). LS-04 ở S03, S04, S10 (S03-2, S04-4, S04-8, S10-5). LS-05 ở S04 (S04-9, S10-1). LS-06 ở S04 (S04-11), theo [CR-04](changes/CR-04-giao-dien-a.md). LS-07, LS-08 để sau, theo D01.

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
| Trộn H01, thẻ hỏi, máy nằm ngang, sao lưu | G4 v1.1, G5 v1.0 | Xem [review G5 v1.0](reviews/G5-v1.0.md) | S06, S01, S03, S12 |
| Buổi chưa tải đủ | G3 v1.1 | Báo ở S01 và S12 | S01-6 |
| G4-01 | G4 v1.2, Codex | Các hiệp khác mức thì mỗi hiệp ghi mức của nó | S04-8, S10-5 |
| G4-02 và cách đếm khi một bài có nhiều mục | G4 v1.2, v1.3, Codex | Nối hiệp theo thứ tự mục để so lịch sử, nhãn hiệp ở S03 vẫn đếm riêng từng mục. Có bảng ví dụ | QC-05, QC-07, S03-34, S04-9, S08-14, S09-6 |
| UX-09 | G2 v1.1 | Codex giữ: bài hai tạ ghi kg mỗi tay, bài đeo tạ ghi tổng. Chủ dự án có thể đổi | QC-04 |

## 5. Chỗ tài liệu khác bản thử

Sản phẩm làm theo tài liệu.

| Màn hình | Tài liệu | Bản thử |
|---|---|---|
| Bảng trượt, hộp thoại (QC-12), nút lùi (QC-16) | Vuốt xuống hoặc Esc để đóng, tiêu điểm giữ trong bảng. Nút lùi của trình duyệt như nút trên màn hình | Chưa có |
| QC-02 | “Nghỉ từ” về 0 thì bỏ đặt cả khoảng | Còn giữ “nghỉ đến”. Xóa trống thì đúng |
| QC-10 | Hết chỗ lưu: có Thử lại, “Giải phóng bộ nhớ rồi thử lại.” | Chỉ báo, câu chữ khác |
| QC-17 | Bản ứng dụng mới không thay giữa buổi | Chưa có |
| Mọi màn hình | Đồng bộ, đăng nhập thật, chờ gửi, báo ở máy khác | Chỉ một máy, không có mạng |
| S01 | Báo buổi chưa tải đủ, thẻ bản nháp của buổi mới, trạng thái đang tải lần đầu | Chưa có |
| S01, H03 | Tập tiếp thì không hỏi lại trong 12 giờ. Hỏi cả khi quay lại từ nền | Hỏi lại mỗi lần mở, không hỏi khi quay lại từ nền |
| S03 | Đồng hồ nghỉ dừng khi bắt đầu tính giây | Vẫn chạy ngầm |
| S03 | Hàng ô cuộn ngang khi trên 8 hiệp | Ô co lại |
| S03 (B01b) | Bài mới lấy mục tiêu của lần gần nhất | Lấy mặc định của bài |
| B03 | Báo “Đã có trong buổi”, nhóm “Cùng nhóm lưng” rồi “Bài khác” | Không báo |
| S04 | Mũi tên xoay mô hình | Chưa có |
| S05 | Nút Xóa bộ lọc, đọc số bài sau khi lọc | Chưa có |
| S06 | Giữ bản nháp | Mất khi đóng ứng dụng |
| S07 | Chọn nhóm, ô Lỗi cần tránh, giới hạn và đếm ký tự, hỏi trước khi khôi phục hoặc hủy, khóa cách tính sau lần lưu đầu tiên, xóa bài, nhiều ảnh | Chưa có, một ảnh |
| S08 | Đóng ở đây rồi mở lại thì vào S01. Có câu khi chưa có gì để so và khi không có tiến bộ | Vẫn ở S08. Để trống phần tiến bộ |
| S03, S04, S08, S10 | Đơn vị, trái phải, loại tải theo bản chép trong buổi. Sửa bài tự thêm không đổi hiệp đã ghi | Lấy theo bài đang có trong thư viện: ghi 8 rep, sửa bài thành Giây thì thành 8 giây (G5-09) |
| S09 | Đổi tháng, chạm được ngày trên lịch, ngày có hai buổi, chờ gửi. Hay bỏ theo 10 buổi gần nhất, từ hai lần, “bỏ 2 trong 4 buổi” | Chỉ tháng 12, lịch không chạm được. Hay bỏ theo tháng, từ một lần, “2 buổi” |
| S10 | Xóa một hiệp và Hoàn tác, chạm tên bài sang S04. Bài đã thay ghi “1/3, sau đó thay bằng Ring Dips” | Chưa có. Bài đã thay ghi “1/1” |
| S11 | Đăng nhập thật, nút Hiện, các lỗi, đăng nhập lại từ S12 | Chỉ giao diện, không có đăng nhập lại |
| S12 | Nghe thử, Gửi ngay, Đăng nhập lại, Tập khi mất mạng, Giới thiệu, nạp sao lưu, chặn đăng xuất khi còn mục chờ gửi, sao lưu có cài đặt, phần chưa gửi, bản nháp và câu hỏi chờ | Chưa có |

Khác **mockup** đã duyệt: S11 có thêm ô mật khẩu (mockup mới ở design/g5). Đăng nhập lại dùng mockup đó, thêm Hủy, câu mô tả, số mục chờ và email điền sẵn, chưa vẽ riêng. S03 có thêm bố cục nằm ngang. S07 có thêm Nhóm và Lỗi cần tránh, dòng báo không đổi được cách tính sau khi lưu, tối đa 4 ảnh. S09 đổi cách tính và câu chữ của Hay bỏ như bảng trên. S01 có thêm thẻ bản nháp. S12 có thêm các mục trong bảng trên. Các khác biệt của B01, S06, S08 đã ghi ở [D04 mục 5](04-prototype.md). Bố cục và câu chữ S09, S10, H05 từ v1.3 theo đúng mockup.

## 6. Còn mở

| Mã | Việc | Chặn gì |
|---|---|---|
| M-07 | Mẫu iPhone, phiên bản iOS | Kết quả thử máy thật |
| O-01 | Hình giải phẫu có dễ chịu khi nhìn hằng ngày không | Dựng 3D bốn bài còn lại |
| O-02 | Tư thế xoay vai, đẩy vai. Dụng cụ cho Skin The Cat | 3D ba bài đó |
| O-03 | Người thẩm định nội dung kỹ thuật và vùng cẩn thận | Bỏ dòng “chưa được thẩm định” |
| O-04 | Cách đăng nhập: đặc tả theo email và mật khẩu | D06 chốt |
| O-05 | Đổi tạ trong plan thì lần tới điền theo plan hay theo lần trước. Hiện theo lần trước (QT-08) | Không chặn, chờ chủ dự án |

## 7. Thay đổi ở v1.3

Bản nháp v1.2 chưa từng được duyệt. Rà lại bằng cách đối chiếu từng NT của D01, mockup G3 v1.1 và hành vi của bản thử.

| Vấn đề thấy ở v1.2 | Xử lý |
|---|---|
| Ca dẫn cho NT-07, NT-18, NT-20 không kiểm tra đúng điều D01 yêu cầu: đóng hẳn ứng dụng, xem trên thiết bị khác, soạn lại trên iPhone | S03-27, S07-7, S06-13 |
| S03-11 dùng trái 4, phải 4 nên không phát hiện được lỗi đảo bên. S03-12 thiếu trang hướng dẫn. S09-1 không có số mong đợi | Sửa ba ca |
| Nhiều ca nhắc dữ liệu mẫu nhưng đặc tả không có bộ dữ liệu | [Mục 4 của README](screens/README.md#4-dữ-liệu-thử) |
| Cách đếm khi một bài có nhiều mục dễ hiểu sai | Bảng ví dụ ở QC-05, S03-34 |
| Thay về bài gốc khi bài thay đã có hiệp: chưa rõ tổng số hiệp | Bảng ở QC-06, S03-29, S03-30 |
| Bài tính giây có mục tiêu là khoảng: chưa rõ báo ở mốc nào | QC-08, S03-32. Báo ở cận dưới, như bản thử đã duyệt |
| Đăng xuất làm mất bản nháp và câu hỏi lưu plan, vì hai thứ này chỉ có trên một máy | S12, S12-9 |
| Hai máy cùng sửa hướng dẫn, bài tự thêm, cài đặt: chưa có quy tắc | Bảng ở QC-10, S07-8, S10-7 |
| Hết chỗ lưu, bản ứng dụng mới giữa buổi, tệp sao lưu từ phiên bản khác: chưa đủ hành vi hoặc chưa có ca | QC-10, QC-17, S03-33, S12-8, S12-10 |
| S09, S10, H05 khác mockup đã duyệt mà không ghi. S07 thiếu Nhóm cơ chính. H01 thiếu nhãn thật | Sửa theo mockup |
| Chưa có ca cho xóa và nhân bản buổi, đổi thứ tự và số hiệp hôm nay, điều khiển 3D, giới hạn số, Hay bỏ | S01-8, S01-9, S03-28, S04-10, S06-14, S09-7 |

## 8. Thay đổi ở v1.4

Theo [review vòng 1 của Codex](reviews/G5-v1.3-r1-e6b537ff9190.md) tại `e6b537f`. Không đổi G1 đến G4, bản thử hay thiết kế.

| Phát hiện | Xử lý | Ở | Nghiệm thu |
|---|---|---|---|
| G5-09, hiệp đã ghi đổi đơn vị khi sửa bài tự thêm | Cách tính cố định theo mã bài từ lần lưu đầu, không khóa theo lịch sử. Buổi chép tên và cách tính. Cách tính mới là bài mới | [README mục 2](screens/README.md#2-dữ-liệu-dùng-chung), QC-10, S07 | S07-3, S07-9, S07-10, S07-11 |
| G5-10, thiếu đường đăng nhập lại | S12 có Đăng nhập lại, mở S11 rồi về S12. So mã tài khoản trước khi gửi. Dữ liệu và hàng chờ giữ nguyên ở mọi bước. S08 và hộp thoại đăng xuất nói đúng việc cần làm | QC-10, S11, S12, S08 | S11-4, S11-6 đến S11-9, S12-11 |
| G5-11, điều kiện mở H01 | H01 chỉ có ba nguồn, đều là thay đổi người dùng đã chọn lưu. S08 có bảng ba kết quả. Hàng chờ của lần lưu trước giữ quy tắc riêng | S08, S06, S01 | S08-9, S08-17, S08-18, S08-19 |
| Góp ý P2, hoàn tác sau khi máy kia đã nhận xóa | Hiệp có số lần xóa và khôi phục, bản có số lớn hơn quyết định còn hay mất. Hoàn tác chủ ý thắng dấu xóa cũ, bản cũ gửi trễ thì không | QC-10, S10 | S10-6, S10-8, S10-9 |
