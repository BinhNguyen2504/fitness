# D06A — Kiến trúc

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Nháp**, trình sau khi G5 được duyệt |
| Ngày | 2026-12-28 |
| Căn cứ | [D01 v1.2](01-product.md), [D05](screens/README.md), thử nghiệm [3D](../spikes/3d-body/README.md) và [đồng bộ](../spikes/offline-sync/README.md) |
| Đi cùng | [Kế hoạch triển khai](06-delivery-plan.md) |

## 1. Tóm tắt

- Ứng dụng là **trang tĩnh** trên Vercel, cài được lên màn hình chính. Không có máy chủ riêng.
- **Máy là nơi lưu chính khi dùng.** Mọi thao tác ghi vào máy trước. Supabase là nơi hai thiết bị gặp nhau và là bản dự phòng thứ hai.
- Thư viện bài, hướng dẫn gốc, ảnh và 3D nằm trong source code, đúng RB-02, RB-04, RB-05.
- Chi phí 0 đồng, RB-01.

```mermaid
flowchart LR
  subgraph Máy[iPhone hoặc máy tính]
    UI[Màn hình] --> L[Quy tắc QC, QT]
    L --> K[(Kho trên máy)]
    K <--> D[Đồng bộ]
    SW[Bộ tải trước: mã, 3D, ảnh]
  end
  V[Vercel: tệp tĩnh] --> SW
  D <-->|đăng nhập| S[(Supabase: tài liệu và ảnh)]
```

## 2. Các lựa chọn

### 2.1 Khung giao diện

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. React, TypeScript, Vite (chọn)** | Phổ biến, đổi AI hoặc người vẫn làm tiếp được. Trang tĩnh, chạy khi mất mạng tự nhiên. Kiểu dữ liệu chặn lỗi sớm | Thêm thư viện so với viết tay |
| B. Next.js | Hợp Vercel | Phần chạy trên máy chủ không dùng tới. Chạy khi mất mạng phức tạp hơn |
| C. Viết tay như bản thử | Nhẹ nhất | Bản thử đã gặp lỗi mất cú chạm do vẽ lại cả màn hình. Khó bảo trì |

3D dùng three.js như bản thử, tải riêng để màn hình đầu không phải chờ.

### 2.2 Lưu và đồng bộ

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. Kho IndexedDB, tự viết phần gửi và kéo (chọn)** | Đã thử 14/14 tình huống. Ít mã, không thêm dịch vụ | Tự chịu trách nhiệm kiểm thử |
| B. Chỉ dùng Supabase trực tiếp | Ít mã nhất | Mất mạng là không ghi được, trái YC-31 |
| C. Dịch vụ đồng bộ bên thứ ba | Có sẵn nhiều tính năng | Thêm một nơi giữ dữ liệu và thêm giới hạn miễn phí |

### 2.3 Cách tổ chức cơ sở dữ liệu

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. Một bảng tài liệu (chọn)** | Một đường đồng bộ và một bộ quy tắc quyền cho mọi loại dữ liệu. Buổi tập là bản chép nguyên vẹn nên QT-05, QT-11 tự đúng | Truy vấn thống kê trên máy chủ khó hơn. Bản đầu tính mọi thống kê trên máy |
| B. Bảng riêng cho plan, bài, hiệp | Truy vấn dễ | Một buổi tập thành khoảng 40 dòng, dễ gửi nửa chừng. Phải viết đồng bộ cho từng bảng |

Muốn đổi sang B sau này thì viết một lệnh tách dữ liệu, vì mỗi tài liệu đã có cấu trúc cố định và số hiệu cấu trúc.

### 2.4 Đăng nhập

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. Email và mật khẩu (chọn)** | Không cần gửi email. Tài khoản do chủ dự án tạo trong trang quản trị Supabase | Phải nhớ mật khẩu, trình quản lý mật khẩu của iPhone lo việc này |
| B. Liên kết gửi qua email | Không có mật khẩu | Dịch vụ email mặc định của Supabase chỉ gửi khoảng [2 thư mỗi giờ](https://supabase.com/docs/guides/auth/auth-smtp.md). Liên kết mở trong Safari, không mở trong ứng dụng đã cài |

Chọn A nên S11 giữ nguyên như đặc tả, đóng O-04.

## 3. Dữ liệu

### 3.1 Trong source code
`exercises/*.json` là bài và hướng dẫn gốc, mỗi bài một tệp, mã bài không bao giờ đổi. Chuyển động 3D, mô hình GLB, ảnh tĩnh kèm tệp ghi công. Kiểm tra tự động khi dựng: đủ trường, lưu ý không quá 32 ký tự, tệp ảnh tồn tại.

### 3.2 Bảng `docs` trong Supabase

| Cột | Ý nghĩa |
|---|---|
| `owner` | Tài khoản, mặc định là người đang đăng nhập |
| `kind` | `plan`, `session`, `exercise`, `override`, `settings` |
| `id` | Mã tạo sẵn trên máy |
| `data` | Nội dung theo cấu trúc ở [D05 mục 2](screens/README.md#2-dữ-liệu-dùng-chung), có số `v` cho biết cấu trúc |
| `version` | Tăng một mỗi lần ghi. Dùng để phát hiện hai nơi cùng sửa |
| `op` | Mã của lần ghi. Gửi lại cùng mã thì không ghi thêm |
| `deleted` | Đánh dấu xóa, để máy khác biết mà xóa theo |
| `seq` | Số tăng dần, máy khác kéo về từ số đã có |

Khóa chính là `owner, kind, id`. Lệnh SQL đã chạy thử ở [schema.sql](../spikes/offline-sync/schema.sql). Ảnh bài tự thêm ở kho tệp riêng của Supabase, thư mục theo tài khoản, không công khai.

**Kích thước:** một buổi 25 hiệp khoảng vài KB. Hàng nghìn buổi vẫn cách xa mức 500 MB.

### 3.3 Trên máy
IndexedDB giữ mọi tài liệu, bản nháp S06, buổi đang tập, vị trí kéo về, ảnh. Mỗi tài liệu có dữ liệu, phiên bản gốc, dấu chờ gửi, mã lần ghi và bản gốc chung để trộn. Màn hình chỉ báo đã ghi khi giao dịch đã xong.

Buổi đang tập chỉ ở trên máy, không gửi. Kết thúc thì thành tài liệu `session`.

## 4. Đồng bộ

1. **Khi nào:** mở ứng dụng, quay lại ứng dụng, có mạng lại, sau khi lưu, và chạm Gửi ngay. Lỗi thì thử lại thưa dần, tối đa mỗi 5 phút.
2. **Gửi** từng tài liệu có dấu chờ, kèm phiên bản gốc và mã lần ghi.
3. Máy chủ ghi khi phiên bản khớp. Trùng mã lần ghi thì trả kết quả cũ. Không khớp thì trả bản đang có, không ghi đè.
4. **Kéo** các tài liệu có `seq` lớn hơn số đã có. Không đè lên tài liệu đang có dấu chờ.

| Loại | Khi hai nơi cùng sửa |
|---|---|
| Plan | Hỏi H01. Giữ cả hai thì trộn theo bảng ở [S06](screens/S06-soan-buoi.md), so theo giá trị từng trường |
| Buổi đã tập | Tự trộn theo mã hiệp, lần sửa sau cùng được giữ. Hiệp bị xóa giữ dấu đã xóa để không sống lại |
| Hướng dẫn, bài tự thêm | Tự trộn theo từng trường, lần sửa sau cùng được giữ |
| Cài đặt | Lần sửa sau cùng được giữ |
| Một bên xóa, một bên sửa | Plan: hỏi H01. Buổi đã tập: xóa thắng, vì H05 đã hỏi. Khác: bản sửa thắng |

## 5. Cài đặt và cập nhật

- **Lần đầu:** tải trước mã, mô hình, chuyển động, ảnh tĩnh, phông chữ. Bản thử nặng 2,65 MB gồm cả ảnh.
- **Bản mới:** tải sẵn ở nền, chỉ thay khi đang ở S01 và không có buổi dở. S12 hiện phiên bản.
- **Đổi cấu trúc dữ liệu:** nâng số `v`, có hàm chuyển từ bản cũ và kiểm thử. Gặp dữ liệu mới hơn ứng dụng thì không ghi, báo “Cần cập nhật ứng dụng”.
- **Bộ nhớ Safari:** WebKit cho biết ứng dụng đã thêm vào màn hình chính [không bị quy tắc xóa sau 7 ngày](https://webkit.org/tracking-prevention/). Chủ dự án nên cài ứng dụng thay vì dùng trong Safari. Ứng dụng xin [chế độ lưu bền](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/).
- **Safari và ứng dụng đã cài có bộ nhớ riêng.** Phải đăng nhập lại một lần sau khi cài.

## 6. Âm báo, màn hình sáng, chuyển ứng dụng

| Việc | Cách làm | Giới hạn đã biết |
|---|---|---|
| Đồng hồ | Tính từ giờ bắt đầu đã lưu | Đúng sau khi khóa máy, đã thử giả lập |
| Báo khi đang khóa máy hoặc ở ứng dụng khác | Không hứa ở bản đầu | Trang web bị dừng ở nền. Thông báo đẩy cần máy chủ hẹn giờ, để sau nếu chủ dự án cần |
| Màn hình sáng | Screen Wake Lock | Chạy trong ứng dụng đã cài [từ iOS 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/). Có một báo cáo lỗi lại ở iOS 26.1, chưa xác nhận. Dự phòng: chủ dự án tăng thời gian tự khóa |
| Âm báo không ngắt nhạc | Phiên âm thanh loại [`ambient`](https://www.w3.org/TR/audio-session/) | Một số lập trình viên báo chỉ trộn đúng khi ứng dụng đã cài, và theo công tắc im lặng. Phải thử máy thật. Đổi màu luôn chạy kể cả khi không có âm |

Buổi tập diễn ra khi ứng dụng đang mở trên kệ, nên giới hạn báo ở nền không chặn luồng chính.

## 7. Bảo mật và riêng tư

- Repository công khai chỉ có mã, thư viện bài và dữ liệu ví dụ. Không có plan thật, lịch sử thật, email.
- Khóa công khai của Supabase nằm trong ứng dụng là bình thường. Quyền do cơ sở dữ liệu kiểm tra trên từng dòng. Đã thử: người chưa đăng nhập và tài khoản khác không đọc, không ghi được.
- **Khóa quản trị không bao giờ** nằm trong repository, trong Vercel hay trong ứng dụng.
- Tắt đăng ký mới trong Supabase. Không cấp quyền xóa hẳn cho ứng dụng.
- Chính sách nội dung chỉ cho phép gọi tới chính trang và địa chỉ Supabase. Không có công cụ theo dõi. Hướng dẫn tự soạn hiện dưới dạng chữ, không chạy mã.
- Ảnh tải lên bị bỏ vị trí chụp trên máy trước khi gửi.
- Đăng xuất xóa kho trên máy, sau khi mọi thứ đã gửi, hoặc đã tải bản sao lưu chứa đủ phần chưa gửi và ảnh.

## 8. Sao lưu và khôi phục

| Tình huống | Cách khôi phục |
|---|---|
| Mất hoặc đổi iPhone | Đăng nhập trên máy mới, kéo về đủ. Đã thử với máy trống |
| Supabase tạm dừng vì ít dùng | Vẫn tập được. Mở lại trong trang quản trị, hàng chờ tự gửi |
| Project Supabase mất hẳn | Tạo project mới, chạy lại SQL, máy gửi lại toàn bộ. S12 cần nút “Gửi lại tất cả”, chỉ hiện khi máy chủ trống mà máy có dữ liệu |
| Xóa nhầm buổi hoặc plan | Dòng đánh dấu xóa vẫn còn trong cơ sở dữ liệu, phục hồi bằng tay. Không có trong giao diện bản đầu |
| Mọi thứ hỏng | Nạp tệp sao lưu tải từ S12. Tệp gồm cả ảnh. Quá 30 ngày chưa tải thì S12 ghi “Nên tải bản mới” |

Gói miễn phí của Supabase [không có sao lưu tự động](https://supabase.com/pricing), nên hai lớp ở trên là bắt buộc.

## 9. Chi phí và giới hạn

Tra ngày 2026-12-28 **qua kết quả tìm kiếm**. Môi trường làm việc chặn `supabase.com` và `vercel.com` nên chưa đọc được trang gốc. Cần đọc lại trước khi tạo tài khoản.

| Dịch vụ | Giới hạn miễn phí | Dùng dự kiến |
|---|---|---|
| [Supabase](https://supabase.com/pricing) | 500 MB dữ liệu, 1 GB tệp, 5 GB truyền ra mỗi tháng, 2 project, tạm dừng sau một tuần không hoạt động | Vài MB mỗi năm, chưa kể ảnh tự thêm |
| Khôi phục project tạm dừng | [90 ngày](https://supabase.com/changelog?types=policy), theo thông báo năm 2024 | Xem mục 8 |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) | 100 GB truyền mỗi tháng, 100 lần triển khai mỗi ngày, [mục đích cá nhân](https://vercel.com/docs/limits/fair-use-guidelines) | Vài MB mỗi thiết bị mỗi bản mới |
| 3D, phông chữ, thư viện | Miễn phí | Mô hình CC BY-SA 4.0, phông Archivo OFL |

Vượt giới hạn thì dịch vụ dừng, không tự tính tiền khi chưa thêm thẻ.

## 10. Kiểm thử

| Lớp | Phạm vi |
|---|---|
| Quy tắc | QT-01 đến QT-17, QC-02, QC-05 đến QC-08, trộn dữ liệu |
| Cơ sở dữ liệu | Quyền, phiên bản, gửi lặp, trên Postgres thật |
| Toàn ứng dụng | 101 ca nghiệm thu ở D05, trên Chromium và WebKit của Playwright nếu môi trường cài được |
| Hình ảnh | So với mockup D03 ở 390×844, 375×667, 1440×900, chữ lớn |
| Máy thật | Danh sách ngắn mỗi phần, chủ dự án thực hiện |

## 11. Khả thi của yêu cầu bắt buộc

| Yêu cầu | Bằng chứng | Còn thiếu |
|---|---|---|
| 3D trong ứng dụng, YC-14 đến YC-16 | Sáu động tác chạy với mô hình 0,77 MB, mở đóng 10 lần | Độ mượt và nhiệt trên iPhone. Bốn động tác chưa dựng |
| Mất mạng, YC-31 | 14/14 tình huống | Safari trên iPhone |
| Đồng bộ, YC-25 | Như trên, Postgres thật | Supabase thật |
| Quyền riêng, YC-34 | Quy tắc quyền đã thử | Đăng nhập Supabase thật |
| Đọc được trên kệ, YC-13 | Chỉ có mockup | Thử P2 trên máy thật |
| Đồng hồ, YC-07, YC-08 | Giả lập khóa máy, mở lại | Âm báo cùng nhạc trên iPhone |

Nếu 3D không mượt trên iPhone: giảm độ phân giải khung và số hình mỗi giây trước, rồi giảm số đỉnh của mô hình. Ảnh tĩnh chỉ là dự phòng. Bỏ 3D tương tác phải hỏi lại chủ dự án.

## 12. Rủi ro còn lại

| Mã | Rủi ro | Xử lý |
|---|---|---|
| R3, R4, R5 | Âm báo, ngắt nhạc, màn hình tắt trên iPhone | Thử ở phần 1 của kế hoạch, trước khi làm phần sau |
| R6 | Supabase tạm dừng | Mục 8 |
| R10 | Nội dung kỹ thuật chưa thẩm định | Giữ dòng báo trong S04 tới khi có người thẩm định |
| R12 | Tài liệu dịch vụ đọc qua tìm kiếm | Đọc lại trang gốc trước khi tạo tài khoản |
