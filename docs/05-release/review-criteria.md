# Tiêu chí review tổng

Mỗi tính năng thêm tiêu chí trong cùng commit với mã. Đổi tính năng thì sửa, bỏ tính năng thì bỏ. Chưa chạy trong lúc đang xây dựng ([CR-06](../changes/CR-06-trai-nghiem-truoc.md)). Người review dùng danh sách này làm mức tối thiểu và tự thêm ca riêng.

**Đã có sẵn, cũng phải đạt:** mọi ca nghiệm thu trong [bảng truy vết](../05-traceability.md) và [đặc tả màn hình](../screens/README.md), [checklist review](../REVIEW-CHECKLIST.md), mục “Phải đạt” của [CR-03](../changes/CR-03-hinh-co-the.md), [CR-04](../changes/CR-04-giao-dien-a.md), [CR-05](../changes/CR-05-hai-ngon-ngu.md). Bảng dưới chỉ ghi điều các nơi đó chưa nói đủ.

Cột E2E là tên ca trong `app/test/`. “-” là chưa có ca tự động, người review thử tay.

## Tập và kết thúc

| Mã | Phải đúng điều gì | Cách kiểm tra | Căn cứ | E2E |
|---|---|---|---|---|
| RC-001 | Nút chính ở S03 luôn thấy và chạm được khi chữ lớn | 320 × 568 và 667 × 375, cỡ chữ gốc 17, 24, 28, 34 px, hai ngôn ngữ, lúc ghi hiệp, lúc nghỉ và bài tính giây | G7-5-03, QC-11 | G7-5-03, S03-36 (`phan-9.mjs`) |
| RC-002 | S08 đếm buổi theo tuần của chính buổi đó | Tập dở Chủ nhật, kết thúc thứ Hai. So S01, S08, S09 | G7-5-06 | G7-5-06, S08-22 (`phan-9.mjs`) |
| RC-003 | Không mất hiệp khi hai cửa sổ hoặc hai máy cùng sửa | `node test/fuzz.mjs một 250` và `hai 250`, hạt giống mới | QC-10 | `fuzz.mjs` |
| RC-004 | Câu báo ở S08, S10 nói đúng khi máy khác đã xóa hoặc đang tập tiếp buổi | Hai máy, xóa buổi khi máy kia còn mở | G7-5-01, G7-5-02 | G7-5-01 |

## Trang chính, lịch sử, biểu đồ

| Mã | Phải đúng điều gì | Cách kiểm tra | Căn cứ | E2E |
|---|---|---|---|---|
| RC-010 | Biểu đồ S04 cùng một thang từ 0, nhãn ngày không đè nhau | Các giá trị 0, 1, 22, 999 và cả dãy bằng 0. 320 px, tiếng Anh, tám ngày liền nhau | G7-5-05, LS-06 | G7-5-05, S04-13 (`phan-9.mjs`) |
| RC-011 | Có buổi để tập thì S01 hiện đủ bảy ngày, kể cả khi chưa tập lần nào | Một plan, lịch sử trống | G7-5-07 | G7-5-07, S01-10 (`phan-9.mjs`) |

## Hai ngôn ngữ

| Mã | Phải đúng điều gì | Cách kiểm tra | Căn cứ | E2E |
|---|---|---|---|---|
| RC-020 | Chữ người dùng tự gõ không bị dịch, tên nhóm mẫu vẫn dịch | Nhóm tên “Lưng” và “Warm up”, xem tiếng Anh ở S02, S03, S06. Giới hạn đã biết: người dùng tự gõ đúng tên nhóm mẫu (như “Core”) thì vẫn bị dịch, vì dữ liệu không phân biệt được | G7-5-04, CR-05 | G7-5-04 (`phan-9.mjs`) |
| RC-021 | Không còn chữ chưa dịch trên màn hình nào | Đi hết các màn ở 390 và 320 px | CR-05 | S12-13 |

## 3D, tài khoản và cài đặt

| Mã | Phải đúng điều gì | Cách kiểm tra | Căn cứ | E2E |
|---|---|---|---|---|
| RC-030 | Động tác không xuyên người, xuyên dụng cụ giữa các mốc | `node tools/pose/check.mjs`, rồi nhìn. Giới hạn đã biết: G7-6-01, G7-6-02 | CR-03 | - |
| RC-031 | Đăng nhập, đồng bộ hai máy và gửi ảnh qua Supabase thật | Tài khoản thử, hai trình duyệt | YC-31 đến YC-34 | `sync.mjs` dùng máy chủ giả lập |
| RC-032 | Địa chỉ thật chỉ đổi sang bản mới khi CI đạt | Một lần CI đỏ | G7-7-02 | - |

## Chỉ làm được trên máy thật

| Mã | Phải đúng điều gì | Căn cứ |
|---|---|---|
| RC-040 | Nghe tiếng báo hết giờ nghỉ khi đang mở nhạc (R4). Màn hình không tự tắt khi tập (R5) | CR-02 v1.4 |
| RC-041 | Đọc rõ từ kệ (NT-23), S03-24, S12-10, Safari, VoiceOver | D05 |
