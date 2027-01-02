# D06B — Kế hoạch triển khai

| | |
|---|---|
| Phiên bản | v1.5, đi cùng D06A v1.5. So với v1.4 chỉ cập nhật kết quả P1, P3 |
| Trạng thái | **Chờ duyệt**, cùng [kiến trúc](06-architecture.md) |
| Ngày | 2026-12-29 |
| Căn cứ | [Kiến trúc](06-architecture.md), [D05 v1.4](screens/README.md), [truy vết](05-traceability.md) |

## 1. Nguyên tắc

- Mỗi phần dùng được từ đầu đến cuối, có kiểm thử và ghi kết quả ở `docs/qa/`.
- Sang phần sau khi phần trước được duyệt.
- Mã sản phẩm nằm ở `app/`, viết mới. Không đổi tên `prototype/` thành sản phẩm. Được chép lại quy tắc và chuyển động 3D đã thử, kèm kiểm thử.
- Dữ liệu trong repository chỉ là ví dụ. Bản chạy thử của phần 1 và 2 nạp sẵn Upper 1 có nhãn dữ liệu mẫu, vì tới phần 3 mới soạn được buổi. Bản thật không có sẵn buổi nào.

## 2. Các phần

| Phần | Làm được gì khi xong | Màn hình | Cần chủ dự án |
|---|---|---|---|
| **1. Tập trọn một buổi** (G7-1) | Mở Upper 1, tập, nghỉ, bài tính giây, đổi bên, hoàn tác, kết thúc. Dữ liệu trên máy, mở lại không mất, chạy khi mất mạng, bản mới không thay giữa buổi | S01, S02, S03 với ảnh tĩnh, S08 chưa có tiến bộ, nhóm Khi tập của S12 | Xin phép dùng địa chỉ thử, cài PWA trên iPhone và thử R4, R5 trước khi duyệt G7-1 theo [CR-02](changes/CR-02-thu-iphone-that.md) |
| **2. Hướng dẫn và 3D** (G7-2) | Xem 3D sáu bài ở S03 và S04, hướng dẫn đủ, thư viện, kết quả từng bài | S03, S04, S05 | Nhìn mô hình có dễ chịu không |
| **3. Soạn buổi và đổi bài** (G7-3) | Soạn trên máy tính và iPhone, đổi bài khi tập, lưu vào plan, H01 trên cùng một máy, thêm và sửa bài | S06, S07, B01b, B03, S08, mức tạ và dây ở S12 | |
| **4. Lịch sử và tiến bộ** (G7-4) | Lịch, hay bỏ, xem lại, sửa, xóa, tiến bộ | S09, S10, S08 | |
| **5. Đồng bộ và sao lưu** (G7-5) | Đăng nhập, đăng nhập lại, hai thiết bị, xung đột, sao lưu, nạp lại | S11, S12, H01 giữa hai máy | **Tạo project Supabase, tài khoản, tắt đăng ký** |
| **6. Đủ 3D Upper 1** (G7-6) | Skin The Cat, xoay vai, dang vai, đẩy vai có 3D | S03, S04 | **Trả lời O-01, O-02** |
| **7. Lên Vercel** (G7-7) | Cài được lên iPhone từ địa chỉ riêng | | **Cho phép công khai, nối Vercel** |

Phần 1 đến 4 không cần tài khoản dịch vụ dữ liệu. Cuối phần 1 cần địa chỉ web được chủ dự án cho phép để thử trên iPhone. Phần 5 viết và thử trước với Postgres trên máy, chỉ bước nối thật mới chờ. Các phần làm và duyệt lần lượt từ 1 đến 7, theo mục 1 và [quy trình](COLLABORATION.md). Phần 6 chỉ bắt đầu khi phần 5 đã được duyệt, dù câu trả lời cho O-01, O-02 có sớm hơn. Trả lời sớm chỉ giúp phần 6 không phải chờ. Tới lượt mà chưa có câu trả lời thì phần 7 cũng phải chờ, vì D01 yêu cầu bản đầu có đủ 3D của Upper 1.

Cấu trúc dữ liệu ở [D06A mục 3](06-architecture.md#3-dữ-liệu) dùng đủ **ngay từ phần 1**: mã hiệp, giờ sửa, số lần xóa, bản chép cách tính. Thêm sau thì phải chuyển đổi buổi đã tập thật.

## 3. Ca nghiệm thu theo phần

Mỗi ca của D05 nằm ở phần đầu tiên có đủ mọi thứ ca đó cần. `check_trace.py` kiểm tra đủ, không trùng, đúng số ca, không ca nào nêu màn hình mà tới phần sau mới có, và mỗi yêu cầu chỉ được ghi đủ ở phần có ca cuối cùng của nó.

| Phần | Số ca | Ca nghiệm thu | Yêu cầu có đủ ca khi xong phần |
|---|---|---|---|
| 1 | 36 | S01: 1, 2, 3, 5; S02: 1, 3, 4, 5; S03: 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 15, 18, 19, 21, 26, 27, 31, 32, 33, 35; S08: 1, 7, 8, 10, 16; S12: 1, 10 | YC-02, YC-06, YC-07, YC-08, YC-12, YC-26, YC-27, YC-30 |
| 2 | 17 | S03: 12, 14, 23; S04: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10; S05: 1, 2, 3, 4 | YC-04, YC-10, YC-13, YC-14, YC-15, YC-16, YC-17, YC-18 |
| 3 | 38 | S01: 4, 7, 8, 9; S03: 10, 16, 20, 22, 25, 28, 29, 30, 34; S05: 5; S06: 1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14; S07: 1, 2, 3, 4, 5, 6; S08: 5, 6, 9, 12, 18; S12: 2 | YC-09, YC-28 |
| 4 | 19 | S03: 17; S07: 9; S08: 2, 3, 4, 14, 15; S09: 1, 3, 4, 5, 6, 7; S10: 1, 2, 3, 4, 5, 6 | YC-05, YC-19, YC-20 |
| 5 | 34 | S01: 6; S02: 2; S03: 24; S06: 2, 6; S07: 7, 8, 10, 11; S08: 11, 13, 17, 19; S09: 2; S10: 7, 8, 9; S11: 1, 2, 3, 4, 5, 6, 7, 8, 9; S12: 3, 4, 5, 6, 7, 8, 9, 11 | YC-01, YC-03, YC-11, YC-21, YC-22, YC-23, YC-24, YC-25, YC-29, YC-31, YC-32, YC-33, YC-34 |
| 6 | 0 mới | Chạy lại S03-12, S03-23, S04-1 đến S04-7, S05-3 với bốn bài mới | YC-14 đến YC-16 cho đủ 10 bài |
| 7 | 13 | S01: 10; S03: 36; S04: 11, 12, 13; S05: 6, 7; S08: 20, 21, 22; S11: 10; S12: 12, 13 | YC-35 |

- Chín ca mới của phần 7 đến từ [CR-04](changes/CR-04-giao-dien-a.md) và [CR-05](changes/CR-05-hai-ngon-ngu.md). Phần 7 còn chạy lại S03-24, S11-1, S11-2, S11-5, S12-10 trên địa chỉ thật và iPhone, và YC-13 với NT-23.
- Ca dùng hai máy nằm ở phần 5. Nửa chạy được trên một máy của S02-2, S06-6, S07-8, S08-17 thì thử trước ở phần 3.
- **S07-9** cần S10 nên nghiệm thu trọn ở phần 4. Phần 3 thử trước đoạn đã có đủ màn hình: ba ô cách tính bị khóa, đổi tên rồi mở lại ứng dụng, S03 ghi “Đã ghi 8 rep”, S04 ghi “Nhiều rep nhất” 8 rep và không có “Giữ lâu nhất”. Ghi là thử trước, không tính là đạt S07-9.
- Ở phần 1 đến 3, ca có chữ “lịch sử” nhưng không nêu S09 hay S10 thì kiểm tra trong kho trên máy: đúng số buổi, phần trăm, giờ, hiệp. Các ca đó là S01-3, S01-8, S02-3, S02-5, S03-15, S07-1, S08-1, S08-8, S08-10, S08-12, S08-18. Phần 4 chạy lại và nhìn trên S09, S10.
- Mỗi phần chạy lại toàn bộ ca của các phần trước.
- YC-13 chỉ thật sự đạt khi chủ dự án đọc được trên kệ (P2).

## 4. Cách nghiệm thu mỗi phần

1. Ghi danh sách mã yêu cầu, màn hình và ca nghiệm thu của phần trước khi viết.
2. Kiểm thử quy tắc, toàn ứng dụng, ảnh so với mockup.
3. Ghi `docs/qa/phan-N.md`: đã chạy gì, kết quả, sai lệch, chưa thử gì.
4. Codex review độc lập và duyệt từng phần theo [phạm vi ủy quyền](APPROVALS.md). Kết quả máy thật luôn để riêng, chờ chủ dự án.
5. Không sửa đặc tả cho khớp với lỗi. Muốn đổi thì viết `docs/changes/`.

## 5. Tiêu chí 3D, chốt trước khi đo

| Đo trên iPhone thật | Đạt khi |
|---|---|
| Từ lúc mở S03 tới khi thấy hình tĩnh | Dưới 0,5 giây |
| Từ lúc mở S03 tới khi 3D chạy, đã tải trước | Dưới 2 giây |
| Độ mượt khi xoay | Từ 30 hình mỗi giây |
| Mở và đóng S04 mười lần | Không lỗi, không tự tải lại trang |
| Một buổi thật | Không nóng khó chịu, chủ dự án tự đánh giá |

## 6. Việc của chủ dự án

Làm được bất cứ lúc nào, càng sớm càng tốt vì có thể đổi hướng 3D:

1. Thử tiếp P2, P4, P5, P6 trong [danh sách](04-prototype.md#4-việc-cần-thử-trên-iphone-thật). P1, P3 và mẫu máy đã có, không chặn G6.
2. Trả lời O-01 và O-02 ở [bảng truy vết](05-traceability.md#6-còn-mở).

Trước phần 5: tạo project Supabase miễn phí, tạo một tài khoản đăng nhập, tắt đăng ký mới. Hướng dẫn từng bước sẽ có khi tới phần đó. Trước phần 7: cho phép đưa ứng dụng lên địa chỉ công khai.

## 7. Quyết định chặn triển khai

| Mã | Cần gì từ chủ dự án | Chặn gì |
|---|---|---|
| R3, 3D | Không còn. P1 và P3 đạt trên iPhone 14 Pro, iOS 27, chủ dự án xác nhận ngày 2026-12-29 | Đã gỡ. G6 còn chờ Codex duyệt |
| [CR-02](changes/CR-02-thu-iphone-that.md) | Cho phép địa chỉ thử và cung cấp kết quả R4, R5 trên iPhone đã cài PWA | Duyệt G7-1 theo phương án A |
| O-01, O-02 | Hình giải phẫu, tư thế và dụng cụ | Phần 6 |

Bảng này khớp [D06A mục 13](06-architecture.md#13-điều-kiện-đóng-g6), ở đó có cách xử lý khi kết quả không tốt.
