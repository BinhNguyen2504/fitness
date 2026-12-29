# D06A — Kiến trúc

| | |
|---|---|
| Phiên bản | v1.5, sửa theo [review v1.4 vòng 1](reviews/G6-v1.4-r1-17a22ad0a628.md), chu kỳ thứ hai |
| Trạng thái | **Chờ duyệt**. Điều kiện đóng cổng ở [mục 13](#13-điều-kiện-đóng-g6) |
| Ngày | 2026-12-29 |
| Căn cứ | [D01 v1.2](01-product.md), [D05 v1.4](screens/README.md), thử nghiệm [3D](../spikes/3d-body/README.md) và [đồng bộ](../spikes/offline-sync/README.md) |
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
| **A. Kho IndexedDB, tự viết phần gửi và kéo (chọn)** | Đã thử [75 tình huống](../spikes/offline-sync/README.md) và 30 ca quy tắc trộn, kiểm tra tệp. Ít mã, không thêm dịch vụ | Tự chịu trách nhiệm kiểm thử |
| B. Chỉ dùng Supabase trực tiếp | Ít mã nhất | Mất mạng là không ghi được, trái YC-31 |
| C. Dịch vụ đồng bộ bên thứ ba | Có sẵn nhiều tính năng | Thêm một nơi giữ dữ liệu và thêm giới hạn miễn phí |

### 2.3 Cách tổ chức cơ sở dữ liệu

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. Một bảng tài liệu (chọn)** | Một đường đồng bộ và một bộ quy tắc quyền cho mọi loại dữ liệu. Buổi tập chép sẵn tên và cách tính của bài nên QT-05, QT-11 và D05 mục 2 tự đúng | Truy vấn thống kê trên máy chủ khó hơn. Bản đầu tính mọi thống kê trên máy |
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
| `op`, `ops` | Mã của lần ghi, và 20 mã gần nhất kèm phiên bản mỗi lần tạo ra. Gửi lại cùng mã thì không ghi thêm, kể cả khi máy khác đã ghi tiếp sau đó |
| `deleted` | Đánh dấu xóa, để máy khác biết mà xóa theo |
| `seq` | Số tăng dần, máy khác kéo về từ số đã có |

Khóa chính là `owner, kind, id`. Lệnh SQL đã chạy thử ở [schema.sql](../spikes/offline-sync/schema.sql). Bốn điểm cần giữ khi viết lại:

- **Cách tính cố định theo mã bài** được chặn ngay ở bảng. Ứng dụng khóa ô ở S07, còn bảng từ chối mọi lần ghi làm đổi cách tính của mã đã có, kể cả ghi thẳng không qua ứng dụng.
- **Buổi cũng được so khi ghi**, vì buổi chép cách tính của bài. Mỗi lần thêm hay sửa một buổi hoặc bài, bảng so với mọi bản chép của cùng tài khoản, kể cả mục đã xóa. Cùng mã bài mà khác cách tính thì từ chối. Trong một buổi, mỗi mã mục và mỗi mã hiệp chỉ được có một lần. Chỉ so các tài liệu cùng số cấu trúc `v`, nên lần đổi cấu trúc phải sửa cả hàm này.
- **Đợt của nơi lưu** (`epoch`). Số phiên bản và `seq` chỉ so được trong cùng một đợt. Xem [mục 4.2](#42-đợt-của-nơi-lưu).
- **Mức kích thước** đo bằng `octet_length(data::text)`. Xem [mục 3.4](#34-kích-thước-mỗi-tài-liệu).

**Nội dung `data` của từng loại:**

| Loại | Cấu trúc | Lý do |
|---|---|---|
| `session` | Khung buổi và danh sách mục. Mỗi mục có mã, vị trí, mã bài, **tên và cách tính chép lúc vào buổi**, số hiệp gốc và hôm nay, cờ, các hiệp. Mỗi hiệp có mã, vị trí, rep hoặc giây, bên trái, tạ, dây, giờ ghi, giờ sửa cuối, số lần xóa và khôi phục. Buổi có `fin`, tăng mỗi lần kết thúc hoặc lấy bản trong tệp. Mỗi mục có `fin` riêng: bằng của buổi là thuộc khung hiện tại, nhỏ hơn là đã rời khung | Hiệp là đơn vị trộn. Trạng thái còn hay đã xóa tách khỏi số đã ghi |
| `exercise` | Cách tính, và mỗi ô chữ kèm giờ sửa của ô đó | Trộn theo từng ô. Ô có giá trị `null` là chưa đặt, giống như thiếu ô |
| `override` | Như trên. Khôi phục bản gốc là đặt mọi ô về trống, không xóa tài liệu | Khôi phục cũng là một lần sửa có giờ |
| `settings` | Tạ và dây đang có, mỗi ô kèm giờ sửa | Đếm ngược, âm báo, giữ sáng là của từng máy, không gửi |
| `plan` | Tên, máy sửa cuối, danh sách mục có mã | So theo giá trị từng trường |

**Mã mục không đổi bài.** Thay bài khi chưa có hiệp nào vẫn là thay tại chỗ trên màn hình (S03), nhưng trong dữ liệu bài mới phải nhận **mã mục mới**, có mục gốc trỏ về mục cũ theo D05 mục 2. Thay về bài gốc thì dùng lại mã gốc. Bản thử `prototype/` đang giữ nguyên mã khi thay tại chỗ, nên G7 không chép phần này. Nếu giữ mã cũ, bản sao lưu tải trước lúc thay sẽ trái với buổi đã tập và bị từ chối cả tệp ở [mục 8.1](#81-kiểm-tra-tệp-trước-khi-nạp), dù người dùng không làm gì sai.

**Ảnh** của bài tự thêm ở kho tệp riêng của Supabase, đường dẫn `mã tài khoản/mã ảnh`, không công khai. Mặc định kho [từ chối mọi thao tác](https://supabase.com/docs/guides/storage/security/access-control) cho tới khi có quy tắc, nên cần hai quy tắc: thêm và đọc, chỉ trong thư mục của mình. Một mã ảnh không bao giờ đổi nội dung, sửa ảnh là mã mới, nên ảnh không có xung đột. Ảnh được gửi **trước** tài liệu bài dẫn tới nó. Phần này chưa thử, vì cần Supabase thật.

**Kích thước:** một buổi 25 hiệp đo được 6,8 KB trong Postgres, 150 buổi khoảng 1 MB. Mức tối đa ở [mục 3.4](#34-kích-thước-mỗi-tài-liệu).

### 3.3 Trên máy
IndexedDB giữ mọi tài liệu, ảnh, vị trí kéo về, mã tài khoản của chủ dữ liệu. Mỗi tài liệu có dữ liệu, phiên bản gốc, dấu chờ gửi, mã lần ghi và bản gốc chung để trộn. Màn hình chỉ báo đã ghi khi giao dịch đã xong.

**Không bao giờ gửi:** buổi đang tập, bản nháp S06, câu hỏi lưu plan. Bản plan lúc bắt đầu tập đi cùng buổi đang tập rồi cùng câu hỏi, trả lời xong thì bỏ, nên không nằm trong `session`. Kết thúc thì buổi thành tài liệu `session`.

**Hết chỗ lưu (QC-10):** mọi lệnh ghi do người dùng tạo ra đi qua **một** bộ nhớ tạm, gồm cả buổi đang tập, bản nháp, câu hỏi lưu plan và ảnh. Không có đường ghi riêng nào bỏ qua nó.

- Mỗi khóa giữ bản mới nhất, vì bản sau đã chứa mọi hiệp trước đó. Mỗi lần ghi sau và nút Thử lại ghi toàn bộ phần còn thiếu trong một giao dịch.
- Một mục chỉ rời bộ nhớ tạm khi giao dịch chứa nó đã xong. Số mục còn lại quyết định thanh báo của S03.
- **Kết thúc buổi** thêm `session` và bỏ buổi đang tập trong cùng một giao dịch, nên không có lúc nào mất cả hai hoặc còn cả hai.
- Còn phần chưa ghi được thì chưa đồng bộ. Bản sao lưu tải lúc đó vẫn gồm phần chưa ghi, trừ buổi đang tập.

**Giao dịch hỏng:** lỗi ở bất cứ bước nào, kể cả lỗi trong mã, đều phải hủy cả giao dịch. Trình duyệt không tự hủy các lệnh đã xếp hàng khi hàm gọi ném lỗi.

### 3.4 Kích thước mỗi tài liệu

Mức là **dưới 200.000 byte**, đo bằng số byte UTF-8 của `data` khi Postgres viết ra chữ. Đổi từ `pg_column_size` vì đó là kích thước nhị phân nội bộ, máy không tính lại được. Đếm chữ trong JavaScript thì sai với chữ Việt: 66.650 chữ “ậ” là gần 200.000 byte.

Hàm `size` ở `check.js` tính ra **đúng cùng một số** với Postgres, kể cả dấu cách và số viết dạng mũ. Đã đối chiếu 400 tài liệu ngẫu nhiên. Nó cũng loại thứ Postgres không nhận: ký tự rỗng, nửa ký tự, lồng quá 32 lớp. Đổi mức thì đổi ở cả hai nơi.

| Lúc | Khi vượt mức |
|---|---|
| Đọc tệp sao lưu | Từ chối cả tệp, không ghi gì |
| Lấy bản trong tệp, sau khi gộp với bản đang có | Xem trước nêu mục đó, chỉ giữ được bản đang có. Cố lấy thì không ghi gì. Nạp phần còn lại vẫn được |
| Ứng dụng lưu | Báo lỗi trước khi ghi, bản đang có còn nguyên |
| H01, Giữ cả hai thay đổi | Báo lỗi trước khi ghi. Hai bản gốc và câu hỏi còn nguyên, chọn lại được. Rút ngắn plan rồi chọn lại Giữ cả hai cũng được. Hai lựa chọn kia luôn dùng được |
| Đồng bộ, sau khi trộn hai máy | Mục đó nằm lại với dấu chờ, không đè bản nào. Rút ngắn rồi thì gửi được |
| Bảng `docs` | Từ chối. Là lớp cuối, bình thường không tới đây |

Dữ liệu thật cách mức này rất xa, một buổi 25 hiệp chỉ vài KB. Quy tắc này để một mục bất thường không làm kẹt phần còn lại.

## 4. Đồng bộ

1. **Khi nào:** mở ứng dụng, quay lại ứng dụng, có mạng lại, sau khi lưu, và chạm Gửi ngay. Lỗi thì thử lại thưa dần, tối đa mỗi 5 phút.
2. **Kiểm tra trước:** mọi thứ trên máy đã ghi xong, phiên đăng nhập đúng chủ dữ liệu trên máy, nơi lưu không bị làm trống, cùng đợt với lần trước.
3. **Gửi** từng tài liệu có dấu chờ, kèm phiên bản gốc, mã lần ghi và đợt máy đang biết.
4. Máy chủ ghi khi phiên bản khớp. Trùng mã lần ghi thì trả kết quả cũ và phiên bản lần đó đã tạo. Không khớp thì trả bản đang có, không ghi đè.
5. **Kéo** các tài liệu có `seq` lớn hơn số đã có. Không đè lên tài liệu đang có dấu chờ. Dòng tính khác với thứ đang có trên máy thì chưa nhận, xem [mục 4.3](#43-khi-hai-nơi-không-cùng-cách-tính). Máy chủ khóa theo tài khoản khi ghi, nên số `seq` nhỏ luôn được ghi xong trước số lớn và lần kéo không sót.
6. **Một mục bị từ chối không chặn mục khác.** Máy chủ từ chối chính nội dung của mục, hoặc bước trộn thấy cách tính mâu thuẫn hay vượt mức, thì mục đó giữ dấu chờ, các mục khác vẫn gửi và kéo. Lượt đồng bộ kết thúc bằng lỗi có số mục nằm lại, gồm cả dòng trên máy chủ chưa nhận, không báo xong. Lỗi mạng, hết phiên và máy chủ dừng thì vẫn dừng cả hàng như trước.

Khi máy chủ trả bản khác, máy trộn rồi gửi lại. Chỉ plan mới có thể phải hỏi:

| Loại | Khi hai nơi cùng sửa |
|---|---|
| Plan | Hai bên giống nhau theo giá trị thì nhận luôn. Khác thì hỏi H01. Giữ cả hai thì trộn theo bảng ở [S06](screens/S06-soan-buoi.md) |
| Hiệp đã tập, số đã ghi | Giờ sửa sau cùng thắng. **Trùng giờ thì so nội dung** theo một thứ tự cố định, để mọi máy ra cùng kết quả |
| Hiệp đã tập, còn hay đã xóa | Số lần xóa và khôi phục lớn hơn thắng, không dùng giờ |
| Khung của buổi | Lần kết thúc sau cùng. Chỉ máy đã tập buổi mới mở lại được, nên bình thường không có hai nơi cùng sửa. Nạp sao lưu ở hai máy có thể tạo hai khung cùng số lần, khi đó so nội dung như trên. Hai bản của cùng một mục đã có hiệp mà khác bài hoặc khác cách tính thì không trộn. Trộn xong cũng phải xét **cả buổi**: một mã bài có hai cách tính, hoặc một mã hiệp nằm ở hai mục, thì từ chối, kể cả khi một bên có dấu xóa. Xem bước 6. Mục không thuộc lần kết thúc đó chỉ hiện, và chỉ được cộng số hiệp, khi **còn hiệp chưa xóa**. Dấu xóa vẫn giữ trong dữ liệu để trộn |
| Hướng dẫn, bài tự thêm, tạ, dây | Theo từng ô, giờ sửa sau cùng thắng, trùng giờ như trên |
| Một bên xóa, một bên sửa | Plan: hỏi H01. Buổi đã tập: xóa thắng, vì H05 đã hỏi. Khác: bản sửa thắng. Bản còn lại không có ô nào mới hơn lúc xóa thì không phải là sửa, chỉ là bản cũ gửi trễ, nên vẫn xóa |

**Ca kết hợp Codex nêu ở [review G5](reviews/G5-v1.4-r2-12849b99e304.md):** A xóa rồi khôi phục hiệp 8 rep, B sửa thành 10 với giờ muộn hơn. Kết quả là còn hiệp, 10 rep, vì hai phần được xét riêng. Đã có ca thử trên hai máy.

**Đồng hồ máy bị lệch:** giờ sửa mới = giờ của máy, hoặc giờ của bản đang thấy cộng một, lấy số lớn hơn. Nhờ vậy sửa một số **đã thấy** thì luôn thắng, kể cả khi máy chạy chậm. Còn lại một giới hạn: hai máy cùng sửa một số khi chưa thấy nhau và đồng hồ lệch thì có thể giữ bản thật ra sửa trước. Hậu quả là một ô sai, thấy được và sửa lại được ở S10.

### 4.1 Đăng nhập và đăng nhập lại

- Mã tài khoản ghi trên máy ở lần đăng nhập đầu và chỉ mất khi đăng xuất.
- Phiên hết hạn: máy chủ từ chối, hàng chờ dừng, mọi thứ trên máy giữ nguyên.
- Đăng nhập lại ở S11: xác thực bằng một phiên tạm chưa dùng để đồng bộ, so mã tài khoản, đúng chủ mới thay phiên cũ. Khác chủ thì bỏ phiên tạm, không gửi, không kéo.
- Đăng xuất và bỏ phiên tạm phải dùng phạm vi `local`. Mặc định của thư viện JavaScript là [`global`](https://supabase.com/docs/guides/auth/signout.md), tức là đăng xuất luôn máy kia. Xóa phiên và kho trên máy phải làm được cả khi không gọi được máy chủ, vì mất project thì vẫn cần đăng xuất.

### 4.2 Đợt của nơi lưu

Sau khi nơi lưu mất dữ liệu rồi được gửi lại, số phiên bản đếm lại từ 1. Máy khác còn nhớ số lớn hơn sẽ bỏ qua bản mới và vẫn báo xong. Vì vậy mỗi máy phải biết đang ở đợt nào **trước khi** tin số phiên bản.

`epoch` ghép từ hai mã:

| Mã | Đổi khi | Ai đổi |
|---|---|---|
| Theo tài khoản, bảng `rounds` | Có dòng đầu tiên ghi vào chỗ trống, hoặc phát hiện mất một phần | Cơ sở dữ liệu tự đổi, trong cùng giao dịch với lần ghi. Không phụ thuộc máy nào gửi trước |
| Chung, bảng `server_info` | Dựng lại cơ sở dữ liệu, hoặc khôi phục từ bản chép cũ | Tự có khi dựng lại. Khôi phục từ bản chép thì chạy một lệnh đổi mã, là bước bắt buộc |

- **Khác đợt thì máy so lại toàn bộ:** đưa phiên bản gốc về 0 và vị trí kéo về 0, gửi mọi tài liệu từng đồng bộ, trộn theo bảng ở mục 4. Dấu xóa cũng được gửi. Câu hỏi H01 đang chờ của đợt cũ bị bỏ và hỏi lại theo bản đang có.
- **Đợt được kiểm tra ở cả ba lệnh:** hỏi thông tin, gửi, kéo. Máy chủ từ chối ghi nếu khác đợt, trừ khi đúng lần ghi đó đã được nhận. Nếu mất dữ liệu xảy ra giữa lúc đồng bộ thì máy làm lại từ đầu, không ghi đè và không nhận nhầm.
- **Máy vừa mở đợt mới** chỉ nhận mã mới khi không còn tài liệu nào mang số của đợt cũ. Còn thì lần sau nó tự so lại, để một mục mới không che mất việc các mục cũ phải gửi lại.
- **Plan** khác nhau sau khi khôi phục thì vẫn hỏi H01, kể cả khi máy đó không sửa gì mà chỉ giữ bản cũ. Lúc này không có căn cứ để biết bản nào mới hơn, nên hỏi an toàn hơn tự chọn.

### 4.3 Khi hai nơi không cùng cách tính

Máy chưa kéo dữ liệu về thì không biết tệp nạp vào có sai đơn vị hay không. Vì vậy mâu thuẫn phải được chặn ở lúc hai nơi gặp nhau, theo ba lớp độc lập:

| Lớp | Chặn |
|---|---|
| Bảng `docs` | Mọi lần ghi trái với cách tính đã biết của tài khoản, hoặc có mã trùng trong buổi. Gồm cả **buổi mới**, thứ mà bước trộn không bao giờ thấy |
| Bước trộn trên máy | Kết quả trộn tự mâu thuẫn, hoặc trái với phần còn lại trên máy |
| Bước kéo | Dòng của máy chủ trái với bài, buổi hay buổi đang tập trên máy. Dòng đó chưa nhận, vị trí kéo dừng ngay trước nó, nên lượt sau xét lại. Các dòng khác vẫn nhận |

Nhờ vậy **kho trên mỗi máy và dữ liệu trên máy chủ lúc nào cũng tự khớp**, và bản sao lưu của máy nào cũng nạp lại được. Không bên nào tự bỏ hay tự sửa bản của người dùng.

Máy phải nêu được hai danh sách: mục của mình không gửi được, và mục trên máy chủ chưa nhận. Buổi không liên quan vẫn gửi và nhận bình thường.

| Bên giữ bản sai | Cách xử lý |
|---|---|
| Máy vừa nạp tệp, máy chủ đúng | Mọi thứ hợp lệ của máy này đã gửi xong, chỉ còn phần sai nằm lại. Theo đường của S12: tải bản sao lưu, đăng xuất, đăng nhập lại thì có bản đúng. Đã thử với kho trống |
| Máy chủ, vì bản sai tới **trước** khi máy có bản đúng gửi lần đầu | Máy chủ không có gì để biết bên nào đúng. Máy có bản đúng vẫn giữ nguyên, báo lỗi và không nhận bản sai. Sửa bằng tay: bỏ các dòng sai trong trang quản trị, đổi mã ở `server_info`, cho máy đúng đồng bộ trước. Đã thử. Hiếm, vì cần tệp hỏng, bài chưa từng gửi, và máy kia gửi trước |

**Chi phí:** với 1.000 buổi, mỗi buổi 10 bài, một lần ghi buổi mất thêm khoảng 0,1 giây trên Postgres cục bộ. Không cần bảng phụ, nên không có bản chép nào phải giữ cho khớp.

## 5. Cài đặt và cập nhật

- **Lần đầu:** tải trước mã, mô hình, chuyển động, ảnh tĩnh, phông chữ. Bản thử nặng 2,65 MB gồm cả ảnh.
- **Bản mới:** tải sẵn ở nền, chỉ thay khi đang ở S01 và không có buổi dở. S12 hiện phiên bản.
- **Đổi cấu trúc dữ liệu:** nâng số `v`, có hàm chuyển từ bản cũ và kiểm thử. Gặp dữ liệu mới hơn ứng dụng thì không ghi đè, báo “Cần cập nhật ứng dụng” (QC-17).
- **Quay lui khi bản mới lỗi:** triển khai lại bản trước trên Vercel. Để bản trước vẫn đọc được dữ liệu, đổi cấu trúc theo hai bản: bản thứ nhất đọc được cả hai cấu trúc nhưng còn ghi cấu trúc cũ, bản sau mới ghi cấu trúc mới.
- **Bộ nhớ Safari:** WebKit cho biết ứng dụng đã thêm vào màn hình chính [không bị quy tắc xóa sau 7 ngày không dùng](https://webkit.org/tracking-prevention/). Dùng trong tab Safari thì **có** bị: nghỉ tập hơn một tuần có thể mất buổi chưa gửi. Vì vậy phải cài ứng dụng trước khi tập thật. Ứng dụng xin [chế độ lưu bền](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/).
- **Safari và ứng dụng đã cài có bộ nhớ riêng.** Phải đăng nhập lại một lần sau khi cài.

## 6. Âm báo, màn hình sáng, chuyển ứng dụng

| Việc | Cách làm | Giới hạn đã biết |
|---|---|---|
| Đồng hồ | Tính từ giờ bắt đầu đã lưu | Đúng sau khi khóa máy, đã thử giả lập |
| Báo khi đang khóa máy hoặc ở ứng dụng khác | Không hứa ở bản đầu | Trang web bị dừng ở nền. Thông báo đẩy cần máy chủ hẹn giờ, để sau nếu chủ dự án cần |
| Màn hình sáng | Screen Wake Lock | Chạy trong ứng dụng đã cài [từ iOS 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/). Báo cáo lỗi lại ở iOS 26.1 đã được [chính người báo rút lại](https://bugs.webkit.org/show_bug.cgi?id=254545). Vẫn phải thử máy thật. Dự phòng: chủ dự án tăng thời gian tự khóa |
| Âm báo không ngắt nhạc | Phiên âm thanh loại [`ambient`](https://www.w3.org/TR/audio-session/) | Một số lập trình viên báo chỉ trộn đúng khi ứng dụng đã cài, và theo công tắc im lặng. Phải thử máy thật. Đổi màu luôn chạy kể cả khi không có âm |

Buổi tập diễn ra khi ứng dụng đang mở trên kệ, nên giới hạn báo ở nền không chặn luồng chính.

## 7. Bảo mật và riêng tư

- Repository công khai chỉ có mã, thư viện bài và dữ liệu ví dụ. Không có plan thật, lịch sử thật, email.
- Khóa công khai của Supabase nằm trong ứng dụng là bình thường. Quyền do cơ sở dữ liệu kiểm tra trên từng dòng. Đã thử trên Postgres: người chưa đăng nhập và tài khoản khác không đọc, không ghi được.
- **Khóa quản trị không bao giờ** nằm trong repository, trong Vercel hay trong ứng dụng.
- Tắt [“Allow new users to sign up”](https://supabase.com/docs/guides/auth/general-configuration) trong Supabase, khi đó chỉ tài khoản đã có mới đăng nhập được. Không cấp quyền xóa hẳn cho ứng dụng.
- Chính sách nội dung chỉ cho phép gọi tới chính trang và địa chỉ Supabase. Không có công cụ theo dõi. Hướng dẫn tự soạn hiện dưới dạng chữ, không chạy mã.
- Ảnh tải lên bị bỏ vị trí chụp trên máy trước khi gửi.
- Đăng xuất xóa kho trên máy, sau khi mọi thứ đã gửi, hoặc đã tải bản sao lưu chứa đủ phần chưa gửi và ảnh. Bản nháp và câu hỏi lưu plan cũng chặn như mục chờ gửi (S12).

## 8. Sao lưu và khôi phục

| Tình huống | Cách khôi phục |
|---|---|
| Mất hoặc đổi iPhone | Đăng nhập trên máy mới, kéo về đủ. Đã thử với máy trống |
| Supabase tạm dừng vì ít dùng | Vẫn tập được. Mở lại trong trang quản trị, hàng chờ tự gửi |
| Dữ liệu trong project bị làm trống, tài khoản còn nguyên | Máy nhận ra nơi lưu trống, **dừng gửi lẻ** và S12 hiện Gửi lại tất cả. Mọi máy khác nhận ra đợt mới, tự so lại toàn bộ và trộn. Đã thử với hai máy, cả khi `epoch` chung giữ nguyên và khi đổi, cả khi máy kia có sửa ngoại tuyến, và khi một máy mới ghi vào chỗ trống trước |
| Chỉ mất một phần các dòng | Máy sửa một mục đã mất thì cơ sở dữ liệu mở đợt mới, mọi máy tự gửi lại đủ. **Chưa nhận ra được** nếu không ai sửa mục đã mất: máy đang giữ vẫn còn, máy mới sẽ thiếu. Khi đó đổi mã ở `server_info` để buộc so lại |
| Khôi phục cơ sở dữ liệu từ bản chép cũ | Đổi mã ở `server_info` ngay sau khi khôi phục, trước khi mở lại ứng dụng. Đã thử |
| Project Supabase mất hẳn, phải tạo project mới | Tài khoản mới có mã khác nên S11 sẽ từ chối, đúng quy tắc khác chủ. Cách làm: tải bản sao lưu ở S12, đăng xuất, trỏ ứng dụng sang project mới, đăng nhập, nạp tệp. Đã thử phần sao lưu rồi nạp vào tài khoản khác |
| Xóa nhầm buổi hoặc plan | Dòng đánh dấu xóa vẫn còn trong cơ sở dữ liệu, phục hồi bằng tay. Không có trong giao diện bản đầu |
| Mọi thứ hỏng | Nạp tệp sao lưu tải từ S12. Tệp gồm cả ảnh, phần chưa gửi, bản nháp và câu hỏi lưu plan. Kiểm tra theo [mục 8.1](#81-kiểm-tra-tệp-trước-khi-nạp), rồi ghi trong một giao dịch. Quá 30 ngày chưa tải thì S12 ghi “Nên tải bản mới” |

“Lấy bản trong tệp” là một lần sửa mới, phải thắng bản cũ ở mọi máy và cho ra **đúng những gì tệp hiện**:

- Giờ sửa mới. Hiệp nào đổi giữa còn và đã xóa thì tăng số lần.
- Mục thuộc khung cuối của tệp nhận số kết thúc mới. Mục đã rời khung, chỉ còn để giữ dấu xóa, nhận số nhỏ hơn một đơn vị, nên không hiện lại dù xuất rồi nạp nhiều vòng.
- Hiệp chỉ có ở bản đang có thì thành đã xóa, và dấu xóa **ở lại đúng bài của nó**. Mục cùng mã trong tệp thuộc bài khác thì bước gộp báo lỗi, không gắn dấu xóa sang.
- Ô chữ chỉ có ở bản đang có thì về `null` kèm giờ mới. Bỏ trống ô thì bản cũ ở máy kia sẽ đưa nó trở lại.

### 8.1 Kiểm tra tệp trước khi nạp

Mọi bước dưới đây xong **trước** lệnh ghi đầu tiên, và chạy ngay lúc xem trước. Sai một chỗ thì cả tệp bị từ chối, trên máy không đổi gì.

1. Vỏ tệp, rồi số cấu trúc của tệp **và của từng mục**. Có mục mới hơn ứng dụng thì báo “từ phiên bản mới hơn”, vì bản cũ vẫn có thể đang giữ mục của bản mới (QC-17).
2. Từng tài liệu: loại, mã, dấu xóa, `data` đúng cấu trúc của loại đó ở mục 3.2, số trong giới hạn QC-02, mã mục và mã hiệp không trùng. Kích thước theo [mục 3.4](#34-kích-thước-mỗi-tài-liệu).
3. Từng mục chỉ có trên máy: chỉ nhận bản nháp và câu hỏi lưu plan. Tệp có buổi đang tập thì bị từ chối.
4. Từng ảnh: mã, loại, và giải mã được.
5. **Cách tính trong tệp phải khớp nhau.** Mỗi mã bài chỉ có một cách tính, tính trên bài tự thêm và mọi bản chép trong buổi, kể cả mục đã xóa. Khác tên thì được.
6. **So với máy**, kể cả mục chỉ có trong tệp: cùng mã bài phải cùng cách tính với bài, buổi đã tập, phần chưa ghi và buổi đang tập trên máy. Mục cùng mã trong cùng buổi phải thuộc cùng bài, cùng cách tính, khi **ít nhất một bên có hiệp**, kể cả hiệp đã xóa. Hai chiều như nhau, và áp dụng cả khi hai bài cùng tính bằng rep. Hai bên đều chưa có hiệp thì không có gì để gắn nhầm nên cho qua. Hiệp cùng mã còn phải nằm ở **cùng mục**.

Bước 6 chạy lại ngay trong giao dịch ghi, theo dữ liệu lúc đó. Hai điều phải làm ở G7 vì mã thử chưa có:

- **So với thư viện có sẵn.** `clash` nhận thêm danh sách bài, ứng dụng truyền bài trong source code vào. Mã thử không có thư viện.
- **Có mạng thì đồng bộ trước khi xem trước.** Máy chưa kéo về đủ thì chưa biết hết cách tính. Mất mạng vẫn cho nạp. Tệp hỏng lọt qua lúc đó thì bị chặn lúc có mạng lại, ở cả buổi mới lẫn buổi đã có, theo [mục 4.3](#43-khi-hai-nơi-không-cùng-cách-tính).

Tệp hỏng một cách tự khớp, ở bài mà cả máy lẫn thư viện chưa từng biết, thì không có gì để so nên không nhận ra được.

Khi ghi, giao dịch đọc lại bản đang có rồi mới thêm, nên không đè lên thứ vừa ghi sau lúc xem trước. Mã đọc tệp nằm riêng ở `check.js`, dùng lại được cho G7. “Thiếu 1 ảnh” ở S12 không phải lỗi cấu trúc và vẫn nạp được. Phần đếm ảnh thiếu chưa có trong mã thử, làm ở phần 5.

Gói miễn phí của Supabase [không có sao lưu tự động](https://supabase.com/pricing), nên hai lớp ở trên là bắt buộc.

## 9. Chi phí và giới hạn

Đọc trang gốc ngày 2026-12-29 qua công cụ đọc web, bản lưu của trang từ ngày 27 đến 28/12. Trang giá có thể đổi, nên xem lại ngay trước khi tạo tài khoản.

| Dịch vụ | Giới hạn miễn phí | Dùng dự kiến |
|---|---|---|
| [Supabase](https://supabase.com/pricing) | 500 MB dữ liệu, 1 GB tệp, 5 GB truyền ra mỗi tháng, 2 project đang chạy, tạm dừng sau một tuần không hoạt động | Khoảng 1 MB cho 150 buổi, chưa kể ảnh tự thêm |
| Khôi phục project tạm dừng | [Trong 1 năm](https://supabase.com/docs/guides/platform/free-project-pausing.md), dữ liệu và cấu hình như cũ. Bản nháp trước ghi 90 ngày theo thông báo năm 2024, nay đã khác | Xem mục 8 |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) | 100 GB truyền mỗi tháng, 100 lần triển khai mỗi ngày, [mục đích cá nhân](https://vercel.com/docs/limits/fair-use-guidelines) | Vài MB mỗi thiết bị mỗi bản mới |
| 3D, phông chữ, thư viện | Miễn phí | Mô hình CC BY-SA 4.0, phông Archivo OFL |

Với Vercel Hobby, vượt giới hạn thì phần lớn trường hợp [phải chờ 30 ngày](https://vercel.com/docs/plans/hobby) mới dùng lại được. Không thêm thẻ thanh toán ở cả hai dịch vụ, nên không có khoản tự tính. Trong lúc bị dừng, ứng dụng đã cài vẫn tập được vì mã và dữ liệu nằm trên máy.

## 10. Kiểm thử

| Lớp | Phạm vi |
|---|---|
| Quy tắc | QT-01 đến QT-17, QC-02, QC-05 đến QC-08, trộn dữ liệu. Phần trộn thử thêm bằng bộ ngẫu nhiên, mọi thứ tự phải cho cùng kết quả |
| Cơ sở dữ liệu | Quyền, phiên bản, gửi lặp, chặn đổi cách tính, thứ tự `seq`, trên Postgres thật |
| Toàn ứng dụng | 144 ca nghiệm thu ở D05, chia theo phần ở [kế hoạch mục 3](06-delivery-plan.md#3-ca-nghiệm-thu-theo-phần). Chromium là chính. WebKit của Playwright nếu môi trường cài được, chỉ để bắt lỗi sớm, không thay iPhone |
| Hình ảnh | So với mockup D03 ở 390×844, 375×667, 1440×900, chữ lớn |
| Máy thật | Danh sách ngắn mỗi phần, chủ dự án thực hiện |

Mỗi lớp bảo vệ dữ liệu phải có ca hỏng khi bỏ lớp đó đi. Ở mã thử đã làm vậy với 7 lớp ở v1.1, 16 lớp ở v1.2, 28 lớp ở v1.3, 23 lớp ở v1.4 và 8 cách phá ở v1.5, xem [README](../spikes/offline-sync/README.md#phá-thử).

## 11. Khả thi của yêu cầu bắt buộc

| Yêu cầu | Bằng chứng | Còn thiếu |
|---|---|---|
| 3D trong ứng dụng, YC-14 đến YC-16 | Sáu động tác chạy với mô hình 0,77 MB, mở đóng 10 lần | P1 đạt trên iPhone, chủ dự án xác nhận. Nhiệt khi tập cả buổi chưa đo. Bốn động tác chưa dựng |
| Mất mạng, YC-31 | Tắt máy chủ, tắt đột ngột, mất trả lời, dịch vụ dừng, phiên hết hạn, ghi hỏng khi đang tập đều giữ đủ hiệp | Safari trên iPhone. Hết chỗ lưu mới giả lập |
| Đồng bộ, YC-25 | Hai máy sửa cùng plan, buổi, bài, và hội tụ sau khi nơi lưu mất dữ liệu. Postgres thật, Chromium | Supabase thật, ảnh |
| Quyền riêng, YC-34 | Quy tắc quyền, so chủ khi đăng nhập lại | Đăng nhập Supabase thật, mới giả lập |
| Bài tự thêm, YC-32 | Cách tính không đổi được ở bảng, khi nạp tệp, khi trộn và khi kéo về, ở cả bài và buổi | So với thư viện có sẵn khi nạp, làm ở G7 |
| Đọc được trên kệ, YC-13 | Chỉ có mockup | Thử P2 trên máy thật |
| Đồng hồ, YC-07, YC-08 | Giả lập khóa máy, mở lại | P3 đạt trên iPhone, chủ dự án xác nhận. Còn âm báo cùng nhạc, thử cuối G7-1 |

Các yêu cầu còn lại chạy được trong [bản thử](04-prototype.md) trên Chromium, trừ những chỗ bản thử chưa có ở [D05 mục 5](05-traceability.md#5-chỗ-tài-liệu-khác-bản-thử). Những chỗ đó là giao diện và ghi trên máy, không cần công nghệ mới.

Nếu 3D không mượt trên iPhone: giảm độ phân giải khung và số hình mỗi giây trước, rồi giảm số đỉnh của mô hình. Ảnh tĩnh chỉ là dự phòng. Bỏ 3D tương tác phải hỏi lại chủ dự án.

## 12. Rủi ro còn lại

| Mã | Rủi ro | Xử lý |
|---|---|---|
| R3 | Đồng hồ khi khóa máy hoặc sang ứng dụng khác | Đã thử bằng P3 trên iPhone thật, đạt theo xác nhận của chủ dự án. Chưa thử riêng việc sang ứng dụng khác |
| R4, R5 | Âm báo làm ngắt nhạc, màn hình tự tắt | Thử trên iPhone thật cuối G7-1 trước khi duyệt phần 1 theo [CR-02, phương án A](changes/CR-02-thu-iphone-that.md). Cần phép riêng cho địa chỉ thử |
| R6 | Supabase tạm dừng | Mục 8 |
| R7 | Mất mạng, hai thiết bị | Đã thử trên Chromium và Postgres. Thử lại trên iPhone ở phần 5 |
| R10 | Nội dung kỹ thuật chưa thẩm định | Giữ dòng báo trong S04 tới khi có người thẩm định |
| R13 | Tự viết phần đồng bộ | Chép nguyên bộ quy tắc trộn, kiểm tra tệp và kiểm thử của chúng, không viết lại từ đầu |
| R14 | Màn hình đang mở giữ bản cũ trong lúc bản mới được kéo về, rồi lưu đè | Mã thử chưa xử lý. Ở phần 5, lệnh lưu phải kèm số phiên bản mà màn hình đã đọc. Khác số thì đi qua bước trộn hoặc H01 như hai máy cùng sửa, và phải có ca kiểm thử riêng |

## 13. Điều kiện đóng G6

Cần Codex kiểm tra lại G6-09 trong [review v1.4 vòng 1](reviews/G6-v1.4-r1-17a22ad0a628.md). Phần thiết bị thật đã có kết quả. [CR-02](changes/CR-02-thu-iphone-that.md) đã chốt A, chuyển riêng R4 và R5 sang cuối G7-1.

| Ca | Vì sao bắt buộc | Kết quả ngày 2026-12-29 |
|---|---|---|
| **P1**, 3D Weighted Pull-ups trong Upper 1 | 3D là phần chính của S03 | Đạt |
| **P3**, đồng hồ nghỉ sau khi khóa màn hình rồi mở lại | D01 ghi R3 thử trước G6 | Đạt |

Máy thử là **iPhone 14 Pro, iOS 27** (M-07). Đây là kết quả định tính do **chủ dự án** cung cấp, Codex ghi lại trong [bàn giao](HANDOFF.md#xác-nhận-thử-trên-iphone-thật-2026-12-29). Claude và Codex không trực tiếp thử, và không có số đo. Kết quả thuộc về [bản thử](04-prototype.md#4-việc-cần-thử-trên-iphone-thật), nên sản phẩm phải thử lại ở phần 1 và 2.

Trước khi G6 được duyệt, không tạo mã trong `app/`. O-01 và O-02 chỉ chặn phần 6 của kế hoạch, không chặn G6.

## 14. Thay đổi ở v1.5

Theo [review v1.4 vòng 1](reviews/G6-v1.4-r1-17a22ad0a628.md).

| Phát hiện | Xử lý | Bằng chứng |
|---|---|---|
| G6-09, lấy mục trống của bài khác thì dấu xóa bị gắn sang bài đó, rồi mọi máy từ chối tệp gốc | Mục 8.1 bước 6, so cả mục trống, lúc xem trước và trong giao dịch ghi | `clash` ở `check.js`. Một ca quy tắc, năm ca trên trình duyệt |
| Như trên, lớp thứ hai | Mục 8, dấu xóa ở lại đúng bài | `takeFile` ở `merge.js`, một ca quy tắc |
| Tìm thêm: thay bài tại chỗ mà giữ mã mục thì bản sao lưu cũ hợp lệ cũng bị từ chối | Mục 3.2, bài mới nhận mã mục mới | Một ca quy tắc, một ca hai máy qua lại hai vòng |
| Kết quả P1, P3 | Mục 11, 12, 13 | Chủ dự án xác nhận |

## 15. Thay đổi ở v1.4

Theo [review v1.3 vòng 3](reviews/G6-v1.3-r3-7216e7c49225.md).

| Phát hiện | Xử lý | Bằng chứng |
|---|---|---|
| G6-06, buổi mới sai đơn vị vẫn lên máy chủ | Mục 3.2 và 4.3. Bảng so mỗi buổi với mọi bản chép của tài khoản, máy so từng dòng kéo về | `one_calc` ở `schema.sql`, `ledger` ở `check.js`. Hai ca hai máy, mỗi ca hai thứ tự đồng bộ. Một ca ghi thẳng vào bảng |
| G6-06, một mã hiệp nằm ở hai mục | Mục 4, xét cả buổi sau khi trộn. Mục 8.1 bước 6 | `mergeSession`. Ba ca trên trình duyệt, hai ca quy tắc |
| Tìm thêm, cùng họ: tệp sai có dấu xóa thì xóa được buổi đúng ở máy kia | Mục 4, từ chối kể cả khi một bên có dấu xóa | Một ca quy tắc, một ca trên trình duyệt |
| Tìm thêm, cùng họ: máy nhận dòng trái với kho của mình thì bản sao lưu của chính nó không nạp lại được | Mục 4.3, lớp bước kéo và bước trộn | Bốn ca trên trình duyệt |
| G6-08, H01 lưu plan vượt mức | Mục 3.4 | `resolve` ở `store.js`, một ca hai máy |

**Cần câu chữ ở D05 khi làm phần 5**, D06 không sửa D05: S12 khi có mục không gửi được hoặc chưa nhận được, và H01 khi Giữ cả hai bị vượt mức.

## 16. Thay đổi ở v1.3

Theo [review vòng 2](reviews/G6-v1.2-r2-566daa0fa989.md).

| Phát hiện | Xử lý | Bằng chứng |
|---|---|---|
| G6-06, nạp tệp đổi 8 rep thành 8 giây | Mục 8.1 bước 5 và 6, mục 4 bước 6 | `clash` ở `check.js`. Ba ca quy tắc, ba ca trên trình duyệt |
| G6-04, bài đã bỏ hiện lại sau hai lần khôi phục | Mục 8, số kết thúc của từng mục | Ba ca quy tắc, một ca có 3.000 bộ ngẫu nhiên. Một ca hai máy, ba vòng |
| G6-07, tệp quá lớn chặn hàng gửi | Mục 3.4, mục 4 bước 6 | `size` ở `check.js`. Một ca quy tắc, bốn ca trên trình duyệt |
| Tìm thêm, cùng họ G6-04: ô chữ không có trong tệp trở lại khi trộn | Mục 8 | Một ca quy tắc |

Một mục bị từ chối nằm lại thì S12 vẫn đếm nó trong “mục chờ gửi”. D05 chưa có câu riêng cho trường hợp này và cho mục quá lớn lúc xem trước. D06 không sửa D05. Đề nghị quyết câu chữ khi làm phần 5.

## 17. Thay đổi ở v1.2

| Phát hiện | Xử lý | Bằng chứng |
|---|---|---|
| G6-01, nạp tệp lỗi vẫn ghi | Mục 3.3, 8.1. Kiểm tra từng mục trước khi ghi, hủy trọn khi có lỗi | `check.js`, ba ca G6-01 trên trình duyệt, một ca kiểm tra từng kiểu hỏng |
| G6-02, mất hiệp đang tập khi thử ghi lại | Mục 3.3. Một bộ nhớ tạm cho mọi kho, kết thúc buổi trong một giao dịch | Bốn ca G6-02 |
| G6-03, hai máy báo xong nhưng lệch số | Mục 4.2, 8. Đợt theo tài khoản do cơ sở dữ liệu tự đổi, kiểm tra ở cả ba lệnh | Mười ca G6-03, sáu ca liền sau |
| Tìm thấy khi sửa G6-03: bài đã xóa sống lại khi máy kia gửi lại bản cũ | Mục 4, bảng xóa và sửa | Ca trộn, ca máy B sửa ngoại tuyến |
| G6-04, bài đã bỏ vẫn hiện | Mục 4, bảng khung của buổi | Hai ca trộn, một ca hai máy |
| G6-05, S07-9 xếp trước khi có S10 | [Kế hoạch mục 3](06-delivery-plan.md#3-ca-nghiệm-thu-theo-phần) | `check_trace.py` nay báo lỗi với cách xếp cũ |
| Thứ tự phần 6 | [Kế hoạch mục 2](06-delivery-plan.md#2-các-phần) | |

## 18. Thay đổi ở v1.1

| Vấn đề ở bản nháp v1.0 | Xử lý | Bằng chứng |
|---|---|---|
| Viết trước D05 v1.4: chưa có cách tính cố định, bản chép trong buổi, số lần xóa và khôi phục, đăng nhập lại | Mục 3.2, 4, 4.1 | Mã thử, tên ca dẫn mã S07, S10, S11 |
| Mất project thì “máy gửi lại toàn bộ”: trái quy tắc khác chủ ở S11, làm theo sẽ bị kẹt | Mục 8, tách hai tình huống | Ca nơi lưu trống, ca sao lưu |
| Nơi lưu trống mà máy gửi một mục lẻ thì nơi lưu hết trống, nút Gửi lại tất cả biến mất, phần còn lại không bao giờ được gửi | Dừng gửi tới khi người dùng chọn | Ca nơi lưu trống |
| Mất trả lời rồi máy kia sửa tiếp thì H01 hỏi nhầm về thay đổi đã gửi xong | Nhớ 20 mã lần ghi | Ca mất trả lời |
| Trùng giờ sửa và đồng hồ lệch chưa có quy tắc | Mục 4 | Ca trộn, bộ ngẫu nhiên |
| Rủi ro R3 đến R5 ghi thử ở phần 1, khác D01 | Mục 12, 13 | |
| Hạn mức mới đọc qua kết quả tìm kiếm, có hai thông tin đã cũ | Mục 6, 9 | Đọc trang gốc |
| Số ca nghiệm thu 101 | 144, chia đủ theo phần | `check_trace.py` |
