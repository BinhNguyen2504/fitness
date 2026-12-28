# D05 — Đặc tả màn hình

| | |
|---|---|
| Phiên bản | v1.4, áp dụng cho trang này, 12 tệp màn hình và bảng truy vết |
| Trạng thái | **Đã duyệt thay** bởi Codex, [vòng 2](../reviews/G5-v1.4-r2-12849b99e304.md) |
| Căn cứ | [D01 v1.2](../01-product.md), [D02 v1.1](../02-ux.md), [D03 v1.1](../03-ui.md), [D04 v1.3](../04-prototype.md), [CR-01](../changes/CR-01-buoi-0-hiep.md) |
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
| **Plan** | mã, tên, số phiên bản, máy sửa lần cuối (iPhone hoặc máy tính, dùng cho H01), danh sách mục có thứ tự |
| **Mục trong plan** | mã mục, mã bài, tên nhóm, số hiệp, mục tiêu từ và đến, tạ, dây, nghỉ từ và đến |
| **Buổi tập** | mã, mã plan, tên plan lúc tập, giờ bắt đầu, **ngày theo giờ máy lúc bắt đầu**, giờ kết thúc, danh sách mục đã chép từ plan, bản plan lúc bắt đầu (dùng cho H01), giờ của hiệp cuối. Mỗi mục có: mã mục trong plan, **tên và cách tính của bài** chép lúc bài vào buổi, **số hiệp gốc**, số hiệp hôm nay, các hiệp đã ghi, cờ bỏ qua, cờ đã đóng, mục gốc nếu là bài thay |
| **Hiệp** | mã, rep hoặc giây (bên phải nếu bài đổi bên), giá trị bên trái, tạ, dây, giờ ghi, giờ sửa cuối, **số lần xóa và khôi phục** (0 là chưa xóa, lẻ là đang xóa, chẵn là đang có) |
| **Cài đặt** | đếm ngược, âm báo, giữ màn hình sáng, mức tạ có sẵn, mức dây có sẵn |
| **Chỉ có trên một máy** | buổi đang tập, bản nháp của S06, câu hỏi lưu plan còn chờ (thẻ ở S01), mã tài khoản và email đã đăng nhập trên máy này |

**Mục tiêu mặc định:** bài có sẵn ghi trong dữ liệu bài. Bài tự thêm luôn là 8–12 rep hoặc 20–30 giây, S07 không hỏi, đổi được ở S06.

**Cách tính của bài** gồm ba trường: tính theo, tập từng bên, tạ hoặc dây. Ba trường này **cố định theo mã bài** từ lần lưu đầu tiên, với cả bài có sẵn và bài tự thêm. Cần cách tính khác thì là bài mới, mã mới, lịch sử riêng. Nhờ vậy:
- Một mã bài có cùng cách tính ở mọi máy, kể cả máy đang mất mạng. Đồng bộ và nạp sao lưu không đổi được nghĩa của số đã ghi.
- S03, S04, S08, S10 đọc đơn vị, trái phải và loại tải từ bản chép trong buổi, không suy từ bài đang có trong thư viện.
- QC-05 và QC-07 chỉ so trong cùng mã bài, nên không bao giờ lấy số rep làm số giây.
- Tên hiện theo bài trong thư viện. Bài đã bị xóa thì dùng tên đã chép.

## 3. Quy tắc chung

**Con số tạm, chờ thử trên iPhone thật:** khóa chạm 1 giây (QC-01), đếm ngược 5 giây, cỡ chữ và đồng hồ ở S03, cách chạm vào 3D (QC-09), cỡ khung 3D. Đổi các số này sau khi thử không cần duyệt lại hành vi.

### QC-01 Khóa chạm lặp
Trong **1 giây** sau khi đổi trạng thái, đổi màn hình hoặc đóng bảng trượt, các hành động sau bị bỏ qua im lặng: Bắt đầu tập, Hủy đếm ngược, Xong hiệp, Bắt đầu nghỉ, Không nghỉ, Bắt đầu (bài giây, cả hai bên), Dừng, Sang bài kế ở nút chính, Kết thúc buổi, Xong ở B02, Xong ở S08, chọn bài ở B01. Các hành động khác không bị khóa. Khóa áp dụng cả khi sang S08 (A1).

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
- Khoảng “từ, đến”: sửa một đầu làm khoảng bị ngược thì đầu kia đổi theo cho bằng. Xóa trống “nghỉ từ”, hoặc đưa về 0, là bỏ đặt cả khoảng nghỉ.
- Rời ô không được vẽ lại cả màn hình, vì cú chạm vào nút kế tiếp sẽ mất.

### QC-03 Cách viết số và ngày
- Số thập phân dùng dấu phẩy: 12,5 kg. Khoảng dùng gạch nối dài: 8–12. Hai đầu bằng nhau thì ghi một số.
- Đồng hồ: `phút:giây`, ví dụ 1:05. Ngày trong lịch sử: 23/12, ngày hôm nay ghi “hôm nay”. Khác năm hiện tại thì thêm năm.
- Ngày của buổi là ngày bắt đầu theo giờ của máy, kể cả khi tập qua nửa đêm. Ngày này lưu cùng buổi, nên đổi múi giờ hay xem ở máy khác không làm buổi nhảy ngày.

### QC-04 Nhãn tạ và dây
Bài hai tạ: “3 kg mỗi tay”. Bài đeo tạ: “8 kg”, trong ô nhập ghi “kg đeo”. Bài có dây: “dây 10 kg”, số là lực đỡ của dây. Bài đổi bên ghi “Trái 5, phải 4”, tính giây thì thêm “giây”. Đơn vị theo cách tính của bài ở mọi nơi, gồm cả B02. Không dùng cả tạ và dây trong một hiệp: chọn cái này thì cái kia về 0.

### QC-05 Số điền sẵn
Theo thứ tự ưu tiên, cho hiệp thứ n của một bài:
1. Hiệp n ở lần gần nhất tập bài đó **trong cùng plan**. Lần đó ít hơn n hiệp thì lấy hiệp cuối.
2. Lần gần nhất ở plan khác, cùng cách lấy.
3. Chưa từng tập: cận dưới của mục tiêu, tạ và dây đặt trong plan.

Một bài có nhiều mục trong một buổi (thêm lại, hoặc thay rồi thêm lại) thì các hiệp đã ghi của mọi mục nối thành **một dãy**, theo thứ tự mục trong buổi rồi thứ tự hiệp trong mục. Số thứ tự hiệp đếm trên dãy đó, cả ở lần trước và ở buổi đang tập. Khác mã bài thì không nối. Nhãn “Hiệp 1/3” trên S03 vẫn đếm riêng từng mục.

Ví dụ, lần trước Weighted Pull-ups có mục đầu 7 và 6 rep với 8 kg, mục thêm cuối buổi 11 rep với 3 kg. Dãy là 7, 6, 11. Hôm nay cũng hai mục, mục đầu 2 hiệp, mục sau 2 hiệp:

| Đang ở | Nhãn trên S03 | Thứ tự trong dãy | Điền sẵn và “Lần trước” |
|---|---|---|---|
| Mục đầu, đã xong 1 | Hiệp 2/2 | 2 | 6 rep, 8 kg |
| Mục sau, mục đầu đã xong 2 | Hiệp 1/2 | 3 | 11 rep, 3 kg |
| Mục sau, đã xong 1 | Hiệp 2/2 | 4, lần trước chỉ có 3 | 11 rep, 3 kg |
| Mục sau, tập trước khi mục đầu có hiệp nào | Hiệp 1/2 | 1 | 7 rep, 8 kg |

Thứ tự trong dãy tính lúc màn hình hiện, từ các hiệp **đã ghi** ở những mục đứng trước. Nếu sau đó mới tập mục đầu, hoặc đổi thứ tự bài, thì số đã ghi giữ nguyên, còn S08 so theo thứ tự lúc kết thúc.

Buổi đang tập không được tính là lần trước. Sửa số điền sẵn chỉ áp dụng cho hiệp đó.

### QC-06 Phần trăm và số bài
- Phần trăm = hiệp đã ghi ÷ tổng hiệp của buổi, làm tròn. Bài bỏ qua vẫn nằm trong tổng, bài thêm làm tăng tổng.
- Bài thay khi đang dở (A2): mục cũ **đóng** với số hiệp đã ghi, mục mới nhận số hiệp còn lại, tổng không đổi. Mục đã đóng vẫn vào lịch sử nhưng không đếm trong “x/10 bài”.
- Thay về đúng bài gốc thì lấy lại toàn bộ thông số gốc và **không tính là thay đổi**. Tổng số hiệp vẫn không đổi:

| Ví dụ với L-Sit Dips 3 hiệp, đã xong 1, thay bằng Ring Dips rồi thay lại | Kết quả |
|---|---|
| Ring Dips chưa ghi hiệp nào | Ring Dips mất. L-Sit Dips mở tiếp ở 1/3 |
| Ring Dips đã ghi 1 hiệp | L-Sit Dips 1 hiệp và Ring Dips 1 hiệp đều đóng. Có mục L-Sit Dips mới 0/1, đếm hiệp nối tiếp theo QC-05 |

Cả hai trường hợp S08 không hỏi lưu plan.

### QC-07 Tiến bộ
So từng hiệp với hiệp **cùng số thứ tự** ở lần trước (lần trước chọn và đánh số hiệp theo QC-05). Bài có nhiều mục thì gộp một chỗ, mỗi hiệp dùng cận dưới của mục chứa nó. Lần này nhiều hiệp hơn thì các hiệp dư không so với lần trước, chỉ xét ở kết quả tốt nhất:

| Khác biệt | Tính là tiến bộ khi | Cách ghi |
|---|---|---|
| Cùng tạ, cùng dây | nhiều rep hoặc giây hơn, bài đổi bên cộng hai bên | “Hiệp 1 hơn 1 rep”, “Hơn 3 rep ở 2 hiệp”, “Hiệp 1 lâu hơn 4 giây” |
| Nặng hơn | mỗi bên đều đạt cận dưới của mục tiêu | “Hiệp 3 nặng hơn 3 kg”, nhiều mức thì “2 hiệp nặng hơn tới 5 kg” |
| Dây nhẹ hơn hoặc bỏ dây | mỗi bên đều đạt cận dưới của mục tiêu | “Hiệp 1 dùng dây nhẹ hơn 20 kg”, nhiều hiệp thì “2 hiệp dùng dây nhẹ hơn 20 kg”, lấy mức chênh lớn nhất |

Một bài có nhiều loại tiến bộ thì ghi đủ, theo thứ tự: nặng hơn, dây nhẹ hơn, rồi rep hoặc giây. Ví dụ “2 hiệp nặng hơn tới 5 kg” rồi “Hiệp 1 hơn 1 rep”.

Không có mục nào ở trên thì xét kết quả tốt nhất: hơn mọi hiệp từng ghi ở **đúng mức tạ và dây đó** thì ghi “Tốt nhất với 8 kg: 7 rep”. Không báo giảm, không có điểm tổng.

### QC-08 Đồng hồ
- Luôn tính từ giờ bắt đầu đã lưu, không cộng dồn từng giây. Vì vậy vẫn đúng sau khi khóa máy, đổi ứng dụng hoặc mở lại.
- Nghỉ: đếm lên, mốc “từ” và mốc “đến”. Tới mốc thì phát âm báo một lần, vùng đồng hồ thành nền trắng, nhãn “Đủ 1:30” rồi “Đủ 2:00”. Hai mốc bằng nhau thì báo một lần. Không đặt nghỉ thì không có mốc.
- Bài tính giây: đếm lên, tới **cận dưới** của mục tiêu thì phát âm báo một lần và cả màn hình thành nền trắng, rồi đếm tiếp. Mục tiêu 5–10 giây thì báo ở giây 5, nhãn “Đã đủ mục tiêu 5–10 giây”, không báo lại ở giây 10.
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
- **Phiên đăng nhập hết hạn:** hàng gửi dừng và giữ nguyên, mọi việc trên máy vẫn như thường. Đăng nhập lại từ [S12](S12-cai-dat.md) thì hàng tự gửi tiếp. Không cần đăng xuất, không cần nạp tệp.
- Không ghi được xuống máy (hết chỗ): thanh báo **không tự tắt** “Máy không còn chỗ lưu. Giải phóng bộ nhớ rồi thử lại.” với nút Thử lại, và “Đóng ứng dụng lúc này sẽ mất phần chưa lưu.” Vẫn tập tiếp được: màn hình sang bước kế, phần chưa lưu giữ trong bộ nhớ tạm. Mỗi thao tác sau và nút Thử lại đều ghi lại toàn bộ phần còn thiếu. Ghi được thì thanh báo mất. Khi còn thanh này, không chỗ nào ghi “Đã lưu”.
- Một buổi rời khỏi lịch sử **trên máy đang tập** khi được mở lại để tập tiếp. Nếu bản cũ đã gửi thì máy khác vẫn thấy bản cũ, tới khi buổi được kết thúc lại và gửi đè lên cùng mã. Kết thúc lại với 0 hiệp thì buổi đó mất hẳn (CR-01).

Khi hai máy cùng sửa một thứ mà chưa kịp gửi:

| Thứ được sửa | Kết quả |
|---|---|
| Plan | Hỏi H01, không tự ghi đè. Quy tắc ở [S06](S06-soan-buoi.md) |
| Buổi đã tập | Trộn theo mã hiệp. Số rep, giây, tạ, dây: giữ lần sửa có giờ sửa sau cùng. Còn hay đã xóa: xem dưới bảng |
| Hướng dẫn đã sửa, bài tự thêm | Trộn theo từng ô, giữ lần sửa sau cùng. Cách tính không nằm trong phần trộn vì không đổi được |
| Tạ, dây đang có | Giữ lần sửa sau cùng |
| Một máy xóa, máy kia sửa | Plan: H01. Buổi đã tập: xóa. Bài tự thêm: giữ bản sửa |

**Hiệp còn hay đã xóa** theo bản có *số lần xóa và khôi phục* lớn hơn, không theo giờ. Xóa hiệp ở S10 rồi chạm Hoàn tác thì mỗi lần tăng số này thêm 1, trên đúng mã hiệp cũ. Vị trí trong mục không đổi. Bỏ một hiệp đã từng gửi, bằng Hoàn tác ở S03 sau khi Quay lại tập tiếp, cũng tính là xóa. Chọn “Lấy bản trong tệp” ở S12 là lần sửa mới, nên hiệp nào đổi giữa còn và đã xóa cũng tăng số này.

| Tình huống với một hiệp | Số ở máy A | Số ở máy B | Kết quả |
|---|---|---|---|
| A xóa, B gửi trễ bản cũ, kể cả bản có giờ sửa mới hơn | 1 | 0 | Vẫn xóa |
| A xóa, B đã nhận, A Hoàn tác | 2 | 1 | Có lại, đúng chỗ, đúng số |
| Gửi lại lần khôi phục vì mất trả lời | 2 | 2 | Không đổi, không thêm hiệp |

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

### QC-17 Bản ứng dụng mới
- Tải sẵn ở nền, không hiện hộp thoại. Chỉ thay khi đang ở S01, không có buổi dở và không có gì đang nhập. Vì vậy ứng dụng không bao giờ tự tải lại giữa buổi tập.
- Dữ liệu trên máy được chuyển theo bản mới, không mất hiệp, plan hay bản nháp.
- Máy đang chạy bản cũ gặp dữ liệu của bản mới hơn: không ghi đè, S12 ghi “Cần cập nhật ứng dụng”, vẫn tập và ghi trên máy được.

## 4. Dữ liệu thử

Các ca nghiệm thu ghi “Upper 1”, “12 buổi mẫu”, “thư viện mẫu” dùng bộ này. Đây là **số ví dụ**, không phải giáo án và không cài sẵn trong ứng dụng. Riêng số hiệp, rep của Skin The Cat, Pike Push-ups và giờ nghỉ của hai bài này lấy từ [phụ lục A của D01](../01-product.md#phụ-lục-a--buổi-tập-mẫu). Bộ đủ nằm ở [data.js của bản thử](../../prototype/src/data.js). “Hôm nay” là thứ Hai 28/12/2026.

| Upper 1, theo thứ tự | Nhóm | Hiệp | Mục tiêu | Tạ | Nghỉ, giây | Lần trước, 23/12 |
|---|---|---|---|---|---|---|
| Skin The Cat | Warm up | 3 | 3–5 rep | | 90–120 | 4, 4, 4 |
| Xoay vai | Warm up | 1 | 12–15 rep | 3 kg mỗi tay | Không | 13 |
| Dang vai | Warm up | 1 | 12–15 rep | 3 kg mỗi tay | Không | 13 |
| Đẩy vai | Warm up | 1 | 10–12 rep | 3 kg mỗi tay | Không | 11 |
| Pike Push-ups | Push up | 4 | 8–12 rep | | 90 | 9, 9, 9, 8 |
| Tricep extension | Push up | 3 | 8–10 rep | | 90 | 9, 9, 9 |
| Weighted Pull-ups (WPU) | Pull up | 4 | 6–8 rep | 8 kg | 90–120 | 7, 7, 6, 6 |
| Archer Pull-ups | Pull up | 3 | 3–5 rep mỗi bên | | 90–120 | 4/4, 4/4, 4/4 |
| L-Sit Dips | Core | 3 | 5–8 rep | | 90 | 6, 6, 6 |
| Passive Hang | Core | 2 | 30 giây | | 60 | 32, 28 |

- Upper 1: 10 bài, 25 hiệp. Upper 2: 9 bài, 25 hiệp. Upper 3: 9 bài, 26 hiệp.
- 12 buổi trong tháng 12: Upper 1 ngày 2, 9, 16, 23. Upper 2 ngày 4, 11, 18, 25. Upper 3 ngày 6, 13, 20, 27.
- Upper 1 ngày 2 và 9 không tập L-Sit Dips (22/25 hiệp, 88%). Upper 3 ngày 13 không tập Ring Ab Rollout (23/26, 88%). Các buổi khác 100%.
- Ca nào cần số khác thì ghi ngay ở cột Cho trước và dùng số đó.

## Lịch sử

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v1.0 | 2026-12-28 | Bản đầu, 86 ca nghiệm thu |
| v1.1 | 2026-12-28 | Sửa theo [review v1.0](../reviews/G5-v1.0.md): dây 10 và 30 kg, sao lưu đủ ảnh và chọn khi nạp, quy tắc trộn H01, dữ liệu còn thiếu, máy nằm ngang, S10 và S11 khớp mockup |
| v1.2 | 2026-12-28 | Theo [review G4 v1.2](../reviews/G4-v1.2.md): QC-05, QC-07 nêu cách đếm khi một bài có nhiều mục trong buổi. S04, S08, S09, S10 thêm ca nghiệm thu |
| v1.3 | 2026-12-28 | Rà lại sau khi G4 v1.3 được duyệt, bản đầu trình Codex. Danh sách thay đổi ở [mục 7 của bảng truy vết](../05-traceability.md#7-thay-đổi-ở-v13) |
| v1.4 | 2026-12-28 | Sửa theo [review vòng 1](../reviews/G5-v1.3-r1-e6b537ff9190.md): cách tính cố định theo mã bài, đăng nhập lại khi còn mục chờ gửi, điều kiện mở H01, hoàn tác sau khi máy kia đã nhận xóa. Chi tiết ở [mục 8](../05-traceability.md#8-thay-đổi-ở-v14) |
