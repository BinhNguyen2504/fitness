# QA phần 1 (G7-1): tập trọn một buổi

| | |
|---|---|
| Phiên bản | v1.2, sửa theo [review vòng 2](../reviews/G7-1-v1.1-r2-df0c2c605557.md). Trước đó v1.1 sửa theo [vòng 1](../reviews/G7-1-v1.0-r1-3bfd455a7a5b.md) |
| Trạng thái | **Chờ review vòng 3**. R4, R5 trên iPhone thật hoãn đến trước lần tập thật đầu tiên, muộn nhất trong G7-7, theo [CR-02 v1.3](../changes/CR-02-thu-iphone-that.md), xem [mục 5](#5-thử-trên-iphone-trước-lần-tập-thật-đầu-tiên) |
| Ngày | 2026-12-29 |
| Căn cứ | [D06B mục 2 và 3](../06-delivery-plan.md#2-các-phần), [D06A v1.5](../06-architecture.md), [D05 v1.4](../screens/README.md), [CR-02](../changes/CR-02-thu-iphone-that.md) |
| Mã | [app/](../../app/README.md) |

## 1. Phạm vi

Danh sách yêu cầu và ca lấy đúng [D06B mục 3](../06-delivery-plan.md#3-ca-nghiệm-thu-theo-phần).

- **Yêu cầu có đủ ca ở phần này:** YC-02, YC-06, YC-07, YC-08, YC-12, YC-26, YC-27, YC-30.
- **Màn hình:** S01, S02, S03 với ảnh tĩnh, B01, B02, S08 chưa có tiến bộ, S12 nhóm Khi tập và Giới thiệu, H03, H04.
- **Nền:** kho IndexedDB theo cấu trúc D06A mục 3, tải trước để chạy khi mất mạng, thay bản mới ngoài buổi tập.

Chưa có nút nào dẫn tới màn hình của phần sau. Các chỗ đã bỏ ra nằm ở [mục 4](#4-khác-đặc-tả-hoặc-mockup).

## 2. Kết quả

Chạy trên Linux, Node 22.24, Chromium của Playwright, trên **bản dựng thật** phục vụ qua HTTP ở máy cục bộ. Giờ trong ca thử được giả lập, kho dữ liệu và bộ tải trước là thật. Ca thử đọc lại kho sau khi thao tác, không chỉ nhìn màn hình.

| Việc | Lệnh trong `app/` | Kết quả |
|---|---|---|
| Quy tắc của buổi tập | `npm test` | 15/15 |
| Trộn dữ liệu, kiểm tra tệp sao lưu, chép từ G6 | `npm test` | 30/30. Hai tệp mã giống hệt bản ở `spikes/offline-sync` |
| **36 ca nghiệm thu của phần 1** | `npm run test:e2e` | 36/36 |
| 22 ca bổ sung | Như trên | 22/22 |
| 18 ca hồi quy của vòng 1, tên bắt đầu bằng `G7-1-01` đến `G7-1-04` | Như trên | 18/18 |
| 15 ca hồi quy của vòng 2, tên bắt đầu bằng `G7-1-05`, `G7-1-06` | Như trên | 15/15. Lượt trọn bộ cuối 91/91. Lượt trước đó 88/88, khi chưa có ba ca chạm đúng lúc quay lại. Sau lượt cuối chỉ thêm bước kiểm tra cuộn tay ở ca G7-1-06, chạy lại 33 ca hồi quy đều đạt |
| Kiểu dữ liệu, thư viện bài, dựng | `npm run build`, `npm run build:thu` | Đạt |
| Đường dẫn con, mất mạng, giờ thật | Chạy tay một lần ở v1.0, không đo lại | Đạt. Từ lúc chạm tới lúc nút đổi 2 đến 9 ms trên máy này, gồm cả ghi xuống máy |

36 ca: S01-1, 2, 3, 5. S02-1, 3, 4, 5. S03-1 đến 9, 11, 13, 15, 18, 19, 21, 26, 27, 31, 32, 33, 35. S08-1, 7, 8, 10, 16. S12-1, 10. Tên ca trong [e2e.mjs](../../app/test/e2e.mjs) dùng đúng mã.

Các ca có chữ “lịch sử” được kiểm tra trong kho trên máy, theo D06B mục 3. Phần 4 chạy lại trên S09, S10.

### Sửa theo review vòng 2

Cả hai phát hiện đều đúng. Viết ca trước, trên mã v1.1 thì hỏng đúng chỗ báo cáo nêu.

| Phát hiện | Cách sửa | Kiểm thử |
|---|---|---|
| G7-1-05, P1 | Câu hỏi H03, H04 mang **mã của buổi được hỏi**. Mỗi lần nhận dữ liệu từ kho đều xét lại: khác mã buổi, buổi đã hết, hoặc H03 không còn quá 12 giờ thì bỏ câu hỏi. Buổi mới cũng quá 12 giờ thì hỏi lại đúng buổi đó. Lúc chạy lựa chọn thì so mã lần nữa, vì lần đọc kho có thể xong giữa lúc chạm và lúc xử lý. Nội dung chỉ bị khóa khi thật sự có lớp phủ được vẽ. Kiểm tra dấu trong giao dịch giữ nguyên | H03 với buổi mới trùng tên và số hiệp, và khác tên. Không có sự kiện quay lại. Chạm đúng lúc vừa quay lại, ba lựa chọn. H03 vẫn hỏi đúng buổi cũ, cửa sổ kia chọn Tập tiếp thì thôi hỏi. H04 ở S02 khi buổi dở đã hết, khi là buổi khác, khi vẫn là buổi đó và đủ ba lựa chọn. H04 mở từ S08. So mã buổi và số hiệp trong kho, có ca đóng cửa sổ rồi mở lại |
| G7-1-06, P2 | Có hộp thoại hoặc bảng trượt thì thanh báo nằm **trong** lớp đó, không đè lên. Khi xung đột, cảnh báo không có nút Thử lại vì ghi lại vẫn bị từ chối. H03, H04, B01, B02 cũng từng bị che, nay còn đủ cảnh báo và Thử lại. Hộp thoại dài thì cuộn được và tránh vùng khuất của máy | Tám cỡ: 390×844, 375×667, 320×568, 844×390, 667×375, và chữ 23 px ở ba cỡ. Từng đoạn chữ và từng nút phải nhìn thấy được tại đúng điểm của nó, cuộn nếu cần. Thử với hai và chín hiệp chưa lưu. Tải bản mới xong kho còn nguyên hiệp của cửa sổ kia |

![Xung đột khi hết chỗ ở 320×568 và 667×375, H04 và B02 khi hết chỗ ở 320×568](phan-1/sua-v1.2.webp)

**Claude tự tìm thêm, đã sửa, có ca hỏng trên mã cũ:**

| Lỗi | Sửa |
|---|---|
| **Có thể mất hiệp.** Hết chỗ lúc Kết thúc ở cửa sổ A, cửa sổ B ghi thêm rồi cũng kết thúc. A Thử lại, Tải bản mới nhất thì vẫn ở S08 với bản cũ 1/3 và ghi “Đã lưu”. Quay lại tập tiếp rồi Kết thúc sẽ đè lịch sử 3/3. Nguyên nhân: chỉ so số lần kết thúc, hai cửa sổ đều là 1 | So cả nội dung buổi. Khác thì về S01. Quay lại tập tiếp cũng so trước, khác thì báo “Buổi này vừa đổi ở cửa sổ khác.” |
| Ở B02, lệnh bôi đen số của ô trước chạy trễ một khung hình có thể giành lại tiêu điểm, số rep vừa gõ rơi vào ô kg. Gặp một lần khi chạy bộ thử trên v1.1 | Chỉ bôi đen khi ô vẫn còn tiêu điểm |

**S03-1 hết giờ chờ mà Codex gặp một lần:** chưa tái hiện được, kể cả ba lượt khi máy bận. Bộ thử xét “bài rep hay bài giây” ngay sau khi chạm, nên máy chậm có thể còn thấy màn hình trước. Nay bộ thử đợi nút của việc kế. Đây là nguyên nhân khả dĩ, chưa chứng minh.

### Sửa theo review vòng 1

Cả bốn phát hiện đều đúng, đã tái hiện trên mã cũ trước khi sửa. Trong 16 ca viết lúc đó, 15 ca hỏng. Ca còn lại đo bố cục, khi ấy chưa kiểm tra có dòng Vừa xong hay không, sau đã bổ sung.

| Phát hiện | Cách sửa | Kiểm thử |
|---|---|---|
| G7-1-01, P0 | Mỗi lần ghi hoặc bỏ buổi đang tập đều đổi một dấu trong kho (`meta/live-rev`). Lệnh ghi so dấu **trong cùng giao dịch**. Dấu do cửa sổ khác đặt thì hủy trọn giao dịch, kể cả khi kết thúc, xóa và Thử lại. Màn hình báo “Buổi tập vừa đổi ở cửa sổ khác”, nêu kết quả chưa lưu và có nút Tải bản mới nhất. Bắt đầu tập và Quay lại tập tiếp đọc lại kho trước, gặp buổi khác thì hỏi H04 | Hai tình huống của Codex, có và không có sự kiện quay lại. Hai cửa sổ bấm cùng lúc tám lượt. Kết thúc từ bản cũ. Ghi tiếp buổi đã kết thúc. Thử lại sau khi hết chỗ. Đang giữ tư thế. Lần đọc kho quá hạn chờ. So nguyên buổi trong kho trước và sau. Tám ca đóng cả hai cửa sổ rồi mở lại |
| G7-1-02, P2 | Tự sang bài đã tập dở thì hiện dòng “Vừa xong 1/1 Xoay vai, Sửa, Hoàn tác” phía trên hàng ô của Pike | Cả hai nút chuyển, mở lại ứng dụng, trả đúng bài, số, đồng hồ, giữ hiệp Pike. Ghi hiệp kế rồi chỉ hoàn tác hiệp mới nhất. Sáu cỡ màn hình |
| G7-1-03, P2 | Chọn lại đúng bài đang mở thì giữ nguyên bên trái và số đã chỉnh | 20 rồi 18 giây thành một hiệp 20/18 sau khi mở lại. Bỏ bên trái không xóa hiệp trước |
| G7-1-04, P2 | Chuỗi đang gõ không đọc được thì về ngay số trước khi gõ | Gõ từng ký tự rồi Enter, rời ô, chạm Xong khi còn tiêu điểm, chạm +. Dấu phẩy thập phân. Ô ở S12 |

![Tự sang bài đã tập dở, báo cửa sổ khác, nằm ngang](phan-1/sua-v1.1.webp)

**Tìm thêm khi viết ca, đã sửa:** thanh báo hết chỗ lưu che “Ra ngoài”, “Danh sách” ở S03 và “Quay lại” ở S12, nên khi máy hết chỗ không đổi bài hay kết thúc sớm được. Nay thanh nằm dưới hàng nút đó, trang cuộn chừa sẵn chỗ.

### Lỗi tìm thấy khi tự rà ở v1.0, đã sửa

Cả hai có ca thử hỏng trước khi sửa.

| Lỗi | Sửa |
|---|---|
| Gõ số ở B02 rồi chạm Xong mà ô chưa mất tiêu điểm thì số vừa gõ không được ghi. iOS có thể không rời ô khi chạm nút | Nhận số ngay khi gõ. Rời ô chỉ để hiện lại số đã nhận |
| Chạm đúp “Bỏ bên trái” thì cú thứ hai rơi vào “Hoàn tác” cùng chỗ, mất luôn hiệp trước | Hoàn tác bỏ qua chạm trong 1 giây sau Bỏ bên trái |

### Phá thử

**v1.2:** bỏ hoặc làm sai 14 chỗ mới trên bản sao. Lượt đầu sót một chỗ (hộp thoại dài không cuộn tay được), đã siết ca thử và nay cả 14 chỗ đều có ca hỏng.

**v1.1:** bỏ hoặc làm sai 20 lớp mới của bốn phần sửa trên bản sao. Lượt đầu sót hai lớp (giữ cài đặt đang chờ ghi, nhớ số khi vào lại ô), đã thêm ca và nay lớp nào bỏ đi cũng có ca hỏng.

**v1.0:** bỏ hoặc làm sai 19 chỗ trên bản sao, chỗ nào cũng có ca hỏng: ghi xong mới đổi màn hình, bộ nhớ tạm, khóa 1 giây, cờ bận khi đang ghi, bỏ buổi đang tập khi kết thúc, không phát bù âm, đồng hồ theo giờ đã lưu, giờ giữ sau khi khóa máy, Hoàn tác trả đồng hồ, dấu xóa của hiệp đã lưu, mã buổi khi mở lại, thay bản mới, danh sách tải trước, giờ kết thúc ở H03, đọc lại khi có cửa sổ khác, nhận số khi gõ, chặn chạm đúp, mở lại kết nối kho, xin lại giữ sáng.

## 3. Hình

![Điện thoại 390×844](phan-1/dien-thoai.webp)

Máy 375×667, chữ lớn 23 px, nằm ngang 844×390 và 667×375, máy tính 1440×900:

![Các cỡ khác](phan-1/may-khac.webp)

Đã so bằng mắt với [mockup G3 v1.1](../../design/g3/v1.1/) và [S03 nằm ngang](../../design/g5/v1.1/S03-nam-ngang.webp). Không tràn ngang và mọi nút từ 44 px ở 390×844, 375×667, 320×568 và chữ 23 px, đo tự động.

## 4. Khác đặc tả hoặc mockup

**Để lại cho phần sau, theo D06B:**

| Chỗ | Hiện ở phần 1 | Phần |
|---|---|---|
| S01 | Không có thẻ Thư viện, Lịch sử, nút Tạo buổi mới, thẻ hỏi plan và bản nháp. Máy tính không có Sửa, Nhân bản, Xóa. Khi trống chỉ ghi “Chưa có buổi tập nào.” | 2, 3, 4 |
| S01, hình của buổi | Hình gộp nhóm cơ mới có cho ba buổi mẫu. Buổi khác dùng hình bài đầu | 3 |
| S02 | Không có Sửa, dòng bài chưa chạm được | 2, 3 |
| S03 | Ảnh tĩnh, không có nút Hướng dẫn. Lưu ý lấy bản gốc | 2, 3 |
| B01 | Không có Đổi bài. Chỗ đó là nút Đóng | 3 |
| B02 | Mức tạ 3, 8 kg và dây 10, 30 kg theo mặc định của S12, chưa sửa được danh sách | 3 |
| S08 | Không có tiến bộ, kể cả câu “chưa có bài nào hơn lần trước”. Có câu cho lần đầu tập (S08-16) | 4 |

**Cách hiểu cần Codex xem:**

- **Thứ tự đọc ở S03.** S03 muốn nút chính đứng ngay sau số hiệp khi đọc, QC-11 muốn thứ tự bàn phím theo mắt nhìn. Tôi theo S03, nên khi dùng phím Tab, nút chính đến trước ô hiệp và dòng số.
- **Máy rộng từ 960 px đang có buổi dở** vẫn mở được S03, vì buổi chỉ nằm trên máy đó và không còn chỗ nào khác để kết thúc. Bắt đầu buổi mới thì không có, đúng S02-4.
- **Câu “Máy không còn chỗ lưu…”** hiện cho mọi lỗi ghi, vì đặc tả chỉ có một câu và trình duyệt không luôn cho biết lý do.
- **Hoàn tác** có thêm khóa 1 giây ngay sau Bỏ bên trái, ngoài danh sách QC-01.
- **Sau khi sang bài khác bằng B01** mà bài đó đã có hiệp, nút Hoàn tác không hiện vì sẽ bỏ hiệp của bài khác. Quay lại bài vừa ghi thì có lại.
- **Buổi dở do bản ứng dụng mới hơn tạo** thì S01 báo “Cần cập nhật ứng dụng” và chưa cho bắt đầu buổi mới, để không đè lên. QC-17 chưa nói riêng trường hợp này.

**Thêm ở v1.1, cần Codex xem:**

- **Câu chữ mới, D05 chưa có:** hộp thoại “Buổi tập vừa đổi ở cửa sổ khác”, và lựa chọn “Lưu Upper 2 ở 4%, tập tiếp Upper 1” của H04 khi mở từ S08.
- **Không tự trộn hai cửa sổ.** Kết quả chưa ghi được liệt kê để người tập ghi lại, ví dụ “Chưa lưu: Pike Push-ups 9 rep”. Tự trộn có thể tính một hiệp thành hai. Sửa số của hiệp đã ghi thì chỉ báo chung là chưa được ghi, không liệt kê số.
- **Khi có dòng Vừa xong ở bài đã tập dở,** hai lưu ý ngắn tạm ẩn, giống S03b, để không đẩy nút chính ở máy nhỏ.
- **Cài đặt của máy** (đếm ngược, âm báo, giữ sáng) vẫn theo lần lưu sau cùng khi hai cửa sổ cùng đổi.

**Thêm ở v1.2, cần Codex xem:**

- **Buổi dở đã đổi thì H04 đóng lại,** không tự hỏi tiếp về buổi mới. Chạm Bắt đầu tập lần nữa thì hỏi lại, để lựa chọn luôn theo đúng câu vừa đọc.
- **Câu chữ mới, D05 chưa có:** “Buổi này vừa đổi ở cửa sổ khác.” Khi xung đột, câu báo hết chỗ bỏ phần “Giải phóng bộ nhớ rồi thử lại.”
- **Ở B01, B02 khi hết chỗ,** cảnh báo nằm đầu phần cuộn của bảng, nên cuộn xuống thì cảnh báo trôi theo. Đóng bảng thì thanh báo lại cố định.

**Cho phần 5:** dấu phiên bản nằm ở kho `meta`, riêng của máy, không gửi lên và không vào tệp sao lưu. Cách này mới bảo vệ buổi đang tập, chưa thay cho R14 ở [D06A](../06-architecture.md). Upper 1 của bản chạy thử có mã `mau-upper-1`. Không được gửi mục này lên tài khoản thật.

## 5. Thử trên iPhone trước lần tập thật đầu tiên

Theo [CR-02 v1.3](../changes/CR-02-thu-iphone-that.md), R4 và R5 phải có kết quả trên iPhone đã cài PWA trước lần tập thật đầu tiên, muộn nhất trong G7-7. **Chưa cần làm để duyệt phần 1.** Claude không tự đưa ứng dụng lên địa chỉ nào.

### 5.1 Khi tới lúc: cho phép một địa chỉ thử

Cần HTTPS thì iPhone mới cài và chạy khi mất mạng được. Bản đưa lên là `dist-thu/`: mã, hình và Upper 1 mẫu, không có dữ liệu cá nhân. Ai có địa chỉ cũng mở được, nhưng dữ liệu tập chỉ nằm trên máy của người mở.

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. GitHub Pages của repo này (đề xuất)** | Không cần tài khoản mới, 0 đồng, repo đã công khai. Đã thử chạy ở đường dẫn con | Chủ dự án bật Pages trong cài đặt repo. Khác nơi chạy cuối cùng |
| B. Vercel Hobby | Đúng nơi sẽ dùng ở phần 7 | Cần tài khoản và nối repo sớm hơn kế hoạch |

Đổi địa chỉ sau này thì dữ liệu tập thử không đi theo, vì chưa có đồng bộ. Chỉ nên tập thử.

Trả lời ví dụ: **“Cho phép địa chỉ thử theo phương án A”**.

### 5.2 Thử trên iPhone

Mở địa chỉ bằng Safari, Chia sẻ, Thêm vào MH chính, rồi mở từ biểu tượng. Khoảng 10 phút.

| Mã | Thao tác | Cần biết | Kết quả |
|---|---|---|---|
| R4a | Mở nhạc. Trong ứng dụng vào Cài đặt, Nghe thử | Nhạc có bị ngắt hay tạm dừng không, có nghe tiếng không | Chưa thử |
| R4b | Vẫn mở nhạc, tập Skin The Cat một hiệp, Bắt đầu nghỉ, chờ quá 2:00 | Có tiếng ở 1:30 và 2:00 không, số có đổi nền trắng không | Chưa thử |
| R4c | Tắt Âm báo ở Cài đặt, làm lại R4b | Im lặng, vẫn đổi nền trắng | Chưa thử |
| R4d | Gạt công tắc im lặng của iPhone, làm lại R4b | Có tiếng hay không, ghi lại để biết | Chưa thử |
| R5a | Để tự khóa 30 giây, mở màn hình tập và không chạm trong 2 phút | Màn hình có tắt không | Chưa thử |
| R5b | Sang ứng dụng khác rồi quay lại, chờ tiếp 2 phút | Vẫn sáng không | Chưa thử |
| R5c | Bật Chế độ nguồn điện thấp, làm lại R5a | Màn hình có thể tắt, vẫn tập tiếp được không | Chưa thử |
| P3 | Đang nghỉ thì khóa máy 1 phút, mở lại. Rồi sang ứng dụng khác 1 phút, quay lại | Đồng hồ có đúng không | Chưa thử |
| Mất mạng | Bật chế độ máy bay, đóng hẳn, mở lại rồi tập vài hiệp | Có đủ hình và hiệp không | Chưa thử |

Gửi kèm kiểu máy và phiên bản iOS.

## 6. Chưa kiểm chứng

- **iPhone, Safari và PWA đã cài.** WebKit của Playwright không có trong môi trường này. Kết quả âm báo và giữ sáng ở trên chỉ chứng minh ứng dụng gọi đúng lúc trên Chromium, không chứng minh iPhone phát được.
- **Hai cửa sổ** thử bằng hai trang Chromium cùng hồ sơ. Chưa thử PWA đã cài cạnh một thẻ Safari. Trên iOS hai nơi này có thể dùng kho riêng, khi đó không thấy dữ liệu của nhau.
- **Hết chỗ lưu** được giả lập bằng cách hủy lệnh ghi, chưa làm đầy máy thật.
- **Đọc màn hình** mới kiểm tra nhãn, thứ tự và tiêu điểm, chưa nghe bằng VoiceOver.
- Đọc được từ trên kệ (P2) và các con số tạm của D05 mục 3.
- Nội dung kỹ thuật chép từ bản thử vẫn chưa được thẩm định (O-03). S03 chỉ hiện hai lưu ý ngắn.
