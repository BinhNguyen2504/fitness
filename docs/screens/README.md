# D05 — Đặc tả màn hình

| | |
|---|---|
| Phiên bản | v1.2 |
| Trạng thái | **Nháp**, trình sau khi G4 được duyệt |
| Căn cứ | [D01 v1.2](../01-product.md), [D02 v1.1](../02-ux.md), [D03 v1.1](../03-ui.md), [D04](../04-prototype.md) |
| Truy vết | [05-traceability.md](../05-traceability.md) |

Trang này giữ quy tắc dùng chung. Mỗi tệp màn hình chỉ ghi phần riêng và dẫn mã `QC-..` khi dùng quy tắc chung. Khi tài liệu và bản thử khác nhau, làm theo tài liệu. Danh sách khác biệt nằm ở [mục 5 của bảng truy vết](../05-traceability.md#5-chỗ-tài-liệu-khác-bản-thử).

## 1. Danh mục

| Mã | Màn hình | Gồm cả |
|---|---|---|
| [S01](S01-tap.md) | Tập, chọn buổi | H02, H03, câu hỏi lưu plan còn chờ |
| [S02](S02-xem-buoi.md) | Xem buổi | H04 |
| [S03](S03-dang-tap.md) | Đang tập | S03a đến S03e, B01, B01b, B02, B03 |
| [S04](S04-huong-dan.md) | Hướng dẫn bài | |
| [S05](S05-thu-vien.md) | Thư viện | |
| [S06](S06-soan-buoi.md) | Soạn buổi | H01, B03 khi soạn |
| [S07](S07-them-sua-bai.md) | Thêm hoặc sửa bài | |
| [S08](S08-ket-thuc.md) | Kết thúc buổi | |
| [S09](S09-lich-su.md) | Lịch sử | |
| [S10](S10-buoi-da-tap.md) | Buổi đã tập | H05, B02 khi sửa lịch sử |
| [S11](S11-dang-nhap.md) | Đăng nhập | |
| [S12](S12-cai-dat.md) | Cài đặt | |

## 2. Dữ liệu dùng chung

Tên trường chỉ để nói chuyện cho thống nhất. Bảng và kiểu lưu thật do D06 quyết định.

| Đối tượng | Trường |
|---|---|
| **Bài** | mã cố định, tên, tính theo (`rep` hoặc `giây`), **mục tiêu mặc định từ và đến**, tập từng bên (có, không), tạ (`không`, `mỗi tay`, `đeo`), nhận dây (có, không), nhóm, dụng cụ, 3D nếu có, hai lưu ý, lỗi và cách sửa, vùng cẩn thận và lý do, cơ chính, cơ hỗ trợ, chuẩn bị, chuyển động, cảm nhận, ảnh |
| **Bản sửa hướng dẫn** | mã bài, các trường chữ đã sửa. Bản gốc luôn còn nguyên |
| **Plan** | mã, tên, số phiên bản, danh sách mục có thứ tự |
| **Mục trong plan** | mã mục, mã bài, tên nhóm, số hiệp, mục tiêu từ và đến, tạ, dây, nghỉ từ và đến |
| **Buổi tập** | mã, mã plan, tên plan lúc tập, giờ bắt đầu, giờ kết thúc, danh sách mục đã chép từ plan, bản plan lúc bắt đầu (dùng cho H01), giờ của hiệp cuối. Mỗi mục có: mã mục trong plan, **số hiệp gốc**, số hiệp hôm nay, các hiệp đã ghi, cờ bỏ qua, cờ đã đóng, mục gốc nếu là bài thay |
| **Hiệp** | mã, rep hoặc giây (bên phải nếu bài đổi bên), giá trị bên trái, tạ, dây, giờ ghi, giờ sửa cuối, dấu đã xóa |
| **Cài đặt** | đếm ngược, âm báo, giữ màn hình sáng, mức tạ có sẵn, mức dây có sẵn |

**Mục tiêu mặc định:** bài có sẵn ghi trong dữ liệu bài. Bài tự thêm luôn là 8–12 rep hoặc 20–30 giây, S07 không hỏi, đổi được ở S06.

## 3. Quy tắc chung

**Con số tạm, chờ thử trên iPhone thật:** khóa chạm 1 giây (QC-01), đếm ngược 5 giây, cỡ chữ và đồng hồ ở S03, cách chạm vào 3D (QC-09), cỡ khung 3D. Đổi các số này sau khi thử không cần duyệt lại hành vi.

### QC-01 Khóa chạm lặp
Trong **1 giây** sau khi đổi trạng thái, đổi màn hình hoặc đóng bảng trượt, các hành động sau bị bỏ qua im lặng: Bắt đầu tập, Hủy đếm ngược, Xong hiệp, Bắt đầu nghỉ, Không nghỉ, Bắt đầu (bài giây), Dừng, Kết thúc buổi, Xong ở B02, Xong ở S08, chọn bài ở B01. Các hành động khác không bị khóa. Khóa áp dụng cả khi sang S08 (A1).

### QC-02 Giới hạn số

| Giá trị | Nhỏ nhất | Lớn nhất | Bước của − và + | Kiểu |
|---|---|---|---|---|
| Số hiệp | 1 | 20 | 1 | nguyên |
| Rep hoặc giây mục tiêu | 1 | 999 | 1 | nguyên |
| Rep hoặc giây đã làm | 0 | 999 | 1 | nguyên |
| Tạ, dây | 0 | 300 | 0,5 | hai chữ số thập phân |
| Nghỉ | 0, nghĩa là không đặt | 900 giây | 15 | nguyên |
| Đếm ngược | 0 | 15 giây | 1 | nguyên |

- Gõ trực tiếp được, nhận cả dấu phẩy và dấu chấm. Bàn phím số trên iPhone.
- Rời ô hoặc nhấn Enter thì ghi. Ngoài giới hạn thì kéo về giới hạn gần nhất. Không đọc được thì trả lại số cũ.
- Khoảng “từ, đến”: sửa một đầu làm khoảng bị ngược thì đầu kia đổi theo cho bằng. Xóa trống “nghỉ từ” là bỏ đặt cả khoảng nghỉ.
- Rời ô không được vẽ lại cả màn hình, vì cú chạm vào nút kế tiếp sẽ mất.

### QC-03 Cách viết số và ngày
- Số thập phân dùng dấu phẩy: 12,5 kg. Khoảng dùng gạch nối dài: 8–12. Hai đầu bằng nhau thì ghi một số.
- Đồng hồ: `phút:giây`, ví dụ 1:05. Ngày trong lịch sử: 23/12, ngày hôm nay ghi “hôm nay”. Khác năm hiện tại thì thêm năm.
- Ngày của buổi là ngày bắt đầu theo giờ của máy, kể cả khi tập qua nửa đêm.

### QC-04 Nhãn tạ và dây
Bài hai tạ: “3 kg mỗi tay”. Bài đeo tạ: “8 kg”, trong ô nhập ghi “kg đeo”. Bài có dây: “dây 10 kg”, số là lực đỡ của dây. Bài đổi bên ghi “Trái 5, phải 4”, tính giây thì thêm “giây”. Đơn vị theo cách tính của bài ở mọi nơi, gồm cả B02. Không dùng cả tạ và dây trong một hiệp: chọn cái này thì cái kia về 0.

### QC-05 Số điền sẵn
Theo thứ tự ưu tiên, cho hiệp thứ n của một bài:
1. Hiệp n ở lần gần nhất tập bài đó **trong cùng plan**. Lần đó ít hơn n hiệp thì lấy hiệp cuối.
2. Lần gần nhất ở plan khác, cùng cách lấy.
3. Chưa từng tập: cận dưới của mục tiêu, tạ và dây đặt trong plan.

Một bài có nhiều mục trong một buổi (thêm lại, hoặc thay rồi thêm lại) thì các hiệp đã ghi của mọi mục nối thành **một dãy**, theo thứ tự mục trong buổi rồi thứ tự hiệp trong mục. Số thứ tự hiệp đếm trên dãy đó, cả ở lần trước và ở buổi đang tập. Khác mã bài thì không nối. Nhãn “Hiệp 1/3” trên S03 vẫn đếm riêng từng mục.

Buổi đang tập không được tính là lần trước. Sửa số điền sẵn chỉ áp dụng cho hiệp đó.

### QC-06 Phần trăm và số bài
- Phần trăm = hiệp đã ghi ÷ tổng hiệp của buổi, làm tròn. Bài bỏ qua vẫn nằm trong tổng, bài thêm làm tăng tổng.
- Bài thay khi đang dở (A2): mục cũ **đóng** với số hiệp đã ghi, mục mới nhận số hiệp còn lại, tổng không đổi. Mục đã đóng vẫn vào lịch sử nhưng không đếm trong “x/10 bài”.
- Thay về đúng bài gốc thì lấy lại toàn bộ thông số gốc và **không tính là thay đổi**. Nếu bài gốc đang đóng dở thì mở tiếp chính bài đó, gồm các hiệp đã ghi.

### QC-07 Tiến bộ
So từng hiệp với hiệp **cùng số thứ tự** ở lần trước (lần trước chọn và đánh số hiệp theo QC-05). Bài có nhiều mục thì báo một dòng, mỗi hiệp dùng cận dưới của mục chứa nó. Lần này nhiều hiệp hơn thì các hiệp dư không so với lần trước, chỉ xét ở kết quả tốt nhất:

| Khác biệt | Tính là tiến bộ khi | Cách ghi |
|---|---|---|
| Cùng tạ, cùng dây | nhiều rep hoặc giây hơn, bài đổi bên cộng hai bên | “Hiệp 1 hơn 1 rep”, “Hơn 3 rep ở 2 hiệp”, “Hiệp 1 lâu hơn 4 giây” |
| Nặng hơn | mỗi bên đều đạt cận dưới của mục tiêu | “Hiệp 3 nặng hơn 3 kg”, nhiều mức thì “2 hiệp nặng hơn tới 5 kg” |
| Dây nhẹ hơn hoặc bỏ dây | mỗi bên đều đạt cận dưới của mục tiêu | “Hiệp 1 dùng dây nhẹ hơn 20 kg” |

Không có mục nào ở trên thì xét kết quả tốt nhất: hơn mọi hiệp từng ghi ở **đúng mức tạ và dây đó** thì ghi “Tốt nhất với 8 kg: 7 rep”. Không báo giảm, không có điểm tổng.

### QC-08 Đồng hồ
- Luôn tính từ giờ bắt đầu đã lưu, không cộng dồn từng giây. Vì vậy vẫn đúng sau khi khóa máy, đổi ứng dụng hoặc mở lại.
- Nghỉ: đếm lên, mốc “từ” và mốc “đến”. Tới mốc thì phát âm báo một lần, vùng đồng hồ thành nền trắng, nhãn “Đủ 1:30” rồi “Đủ 2:00”. Hai mốc bằng nhau thì báo một lần. Không đặt nghỉ thì không có mốc.
- Không tự chuyển việc khi tới mốc (QT-04).
- Mốc đã qua lúc ứng dụng ở nền: khi quay lại chỉ đổi màu, không phát bù âm.

### QC-09 3D và hình

| Trạng thái | Hiện gì |
|---|---|
| Đang tải | Ảnh tĩnh cùng tư thế, thay bằng 3D khi xong. Nút ghi hiệp dùng được ngay |
| Chạy | Lặp chuyển động. Một ngón xoay, hai ngón phóng to, chỉ trong khung |
| Lỗi hoặc máy không hỗ trợ | Ảnh tĩnh và “Chưa tải được 3D, đang dùng ảnh.” kèm Thử lại |
| Bài chưa có 3D | Hình nhóm cơ và “Nhóm cơ, bài này chưa có 3D” |
| Bài tự thêm | Ảnh đã tải lên, không có thì khung trống và “Bài tự thêm, không có 3D” |
| Giảm chuyển động | Đứng ở tư thế chính, chạm Phát mới chạy |

Chỉ một khung 3D tồn tại cùng lúc. Cơ chính đỏ cam đặc, cơ hỗ trợ vàng có sọc, vùng cẩn thận là vòng xanh nét đứt có viền tối, ẩn khi khớp nằm sau thân.

### QC-10 Lưu và đồng bộ
- Mọi thay đổi khi tập ghi xuống máy **trước khi** màn hình đổi, không chờ mạng.
- Buổi đang tập chỉ nằm trên máy đang tập. Kết thúc thì vào lịch sử trên máy ngay và xếp hàng gửi lên.
- Hàng gửi tự chạy khi có mạng và khi mở ứng dụng. Gửi lại nhiều lần không tạo bản trùng, vì mỗi buổi có mã riêng tạo sẵn trên máy.
- Không ghi được xuống máy (hết chỗ): thanh báo **không tự tắt** “Máy không còn chỗ lưu. Giải phóng bộ nhớ rồi thử lại.” cho tới khi ghi lại được. Dữ liệu trên màn hình giữ nguyên, không báo là đã lưu.
- Một buổi rời khỏi lịch sử **trên máy đang tập** khi được mở lại để tập tiếp. Nếu bản cũ đã gửi thì máy khác vẫn thấy bản cũ, tới khi buổi được kết thúc lại và gửi đè lên cùng mã. Kết thúc lại với 0 hiệp thì buổi đó mất hẳn (CR-01).

### QC-11 Dùng được cho mọi người
- Vùng chạm từ 44 px, nút chính 80 px (66 px khi máy thấp hơn 700 px).
- Mỗi nút biểu tượng có nhãn đọc màn hình. Ô hiệp đọc “Sửa hiệp 2, đang là 7 rep, 8 kg”. Đồng hồ không đọc từng giây, chỉ đọc khi tới mốc.
- Toàn bộ thông tin của 3D có bản chữ: cơ chính, cơ hỗ trợ, vùng cẩn thận, chuyển động. Không xoay được mô hình thì vẫn dùng được ứng dụng.
- Bàn phím: thứ tự theo mắt nhìn, viền xanh 3 px, mọi thao tác kéo có nút thay thế.
- Cỡ chữ gốc trên 20 px: ẩn “15/25 hiệp, 6/10 bài” ở đầu S03 (vẫn có ở B01), thu nhỏ số để giữ khung 3D.

### QC-12 Bảng trượt và hộp thoại
- Bảng trượt đóng bằng Xong, Hủy, chạm nền tối, vuốt xuống hoặc Esc. Đóng không lưu trừ khi bấm Xong.
- Hộp thoại chỉ đóng bằng lựa chọn. Lựa chọn an toàn màu trắng, đứng đầu, Esc tương đương lựa chọn đó.
- Khi mở, tiêu điểm vào trong bảng và không ra ngoài. Đóng thì về nút đã mở nó.

### QC-13 Thông báo ngắn
Hiện 4 giây phía trên nút chính, đọc được bằng trình đọc màn hình, không chặn thao tác.

### QC-14 Âm báo và màn hình sáng
- Âm báo ngắn, chỉ khi bật ở S12. Không phát được thì đổi màu vẫn hoạt động.
- Xin giữ màn hình sáng khi ở S03 và bật ở S12. Hệ thống từ chối thì bỏ qua, không báo lỗi. Xin lại khi quay về ứng dụng.

### QC-15 Bố cục
- Dưới 960 px: bố cục iPhone, ba thẻ dưới cùng ở S01, S05, S09. Từ 960 px: thanh trái có thêm Cài đặt. S03, S08 không có trên máy tính.
- **iPhone nằm ngang** (cao từ 500 px trở xuống): S03 chia hai cột, xem [S03](S03-dang-tap.md). Màn hình khác giữ một cột và cuộn, bảng trượt cao tối đa 96% và cuộn được. Xoay máy không đổi dữ liệu, trạng thái hay đồng hồ.
- Đổi bố cục khi đang mở màn hình không làm mất dữ liệu đang nhập.

### QC-16 Quay lại
Nút quay lại về đúng màn hình trước, giữ vị trí cuộn, từ khóa tìm và bộ lọc. Nút lùi của trình duyệt làm giống nút trên màn hình. Ở S03, lùi tương đương Ra ngoài.

## Lịch sử

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v1.0 | 2026-12-28 | Bản đầu, 86 ca nghiệm thu |
| v1.1 | 2026-12-28 | Sửa theo [review v1.0](../reviews/G5-v1.0.md): dây 10 và 30 kg, sao lưu đủ ảnh và chọn khi nạp, quy tắc trộn H01, dữ liệu còn thiếu, máy nằm ngang, S10 và S11 khớp mockup |
| v1.2 | 2026-12-28 | Theo [review G4 v1.2](../reviews/G4-v1.2.md): QC-05, QC-07 nêu cách đếm khi một bài có nhiều mục trong buổi. S04, S08, S09, S10 thêm ca nghiệm thu |
