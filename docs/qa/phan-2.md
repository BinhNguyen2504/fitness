# QA phần 2 (G7-2): hướng dẫn và 3D

| | |
|---|---|
| Phiên bản | v1.3, sửa theo [review vòng 3 của v1.2](../reviews/G7-2-v1.2-r3-cbb916cd58e0.md), [vòng 2](../reviews/G7-2-v1.1-r2-05fc0f133b91.md), [vòng 1](../reviews/G7-2-v1.0-r1-5172643c9b22.md) |
| Trạng thái | **Chờ review, vòng 1 của chu kỳ thứ hai** |
| Ngày | 2026-12-29 |
| Căn cứ | [D06B mục 2 và 3](../06-delivery-plan.md#2-các-phần), [D06A v1.5](../06-architecture.md), [D05 v1.4](../screens/README.md): [S03](../screens/S03-dang-tap.md), [S04](../screens/S04-huong-dan.md), [S05](../screens/S05-thu-vien.md) |
| Mã | [app/](../../app/README.md), bản 0.2.0 |

Bản chạy thử trên Vercel theo [phép của chủ dự án](../APPROVALS.md#địa-chỉ-thử-trên-vercel) tự deploy theo `main`.

## 1. Phạm vi

- **Yêu cầu có đủ ca ở phần này:** YC-04, YC-10, YC-13, YC-14, YC-15, YC-16, YC-17, YC-18. Riêng YC-13 chỉ thật sự đạt khi chủ dự án đọc được trên kệ (P2).
- **17 ca:** S03-12, 14, 23. S04-1 đến S04-10. S05-1 đến S05-4.
- **Làm được:** 3D của sáu bài ở S03 và S04, xoay, phóng to, dừng, chậm, tắt bật vùng cơ và vòng cẩn thận. Hướng dẫn chữ cho cả 23 bài. Kết quả từng bài. Thư viện có tìm và lọc. Thẻ Tập, Thư viện. Mở bài từ S02.
- **3D sáu bài:** Weighted Pull-ups, Archer Pull-ups, Passive Hang, L-Sit Dips, Pike Push-ups, Tricep extension. Bốn bài còn lại của Upper 1 thuộc phần 6, chờ O-01, O-02.

## 2. Kết quả

Linux, Node 22.24, Chromium của Playwright, trên bản dựng thật qua HTTP cục bộ. 3D được vẽ thật, nhưng **bằng phần mềm**, không có chip đồ họa.

| Việc | Lệnh trong `app/` | Kết quả |
|---|---|---|
| Quy tắc | `npm test` | 29/29. Chín ca đo tư thế trên khung xương thật của mô hình |
| Trộn dữ liệu, tệp sao lưu | `npm test` | 30/30 |
| **17 ca nghiệm thu của phần 2** | `npm run test:e2e` | 17/17 |
| Ca bổ sung của phần 2, tên bắt đầu bằng `Thêm P2` | Như trên | 18/18 |
| Hồi quy của các vòng review, tên bắt đầu bằng `G7-2` | Như trên | 14/14 |
| Chạy lại phần 1: 36 ca nghiệm thu, 22 bổ sung, 34 hồi quy | Như trên | 92/92 |
| Thư viện, kiểu dữ liệu, dựng | `npm run build`, `npm run build:thu` | Đạt |

Lượt trọn bộ cuối: **141/141 trên mã v1.3**, `JOBS=4 npm run test:e2e`, khoảng 3 phút. `JOBS` dựng một lần rồi chia ca cho bốn tiến trình, chỉ báo đạt khi đủ mọi ca. Mã v1.0 chạy lại trên máy này được 126/127: ca Weighted Pull-ups lúc cằm qua xà trôi sang giai đoạn sau trước khi chạm Tạm dừng, đã sửa cách đo.

Phần lớn ca của phần 1 chạy khi tắt WebGL, nên cũng chứng minh cả buổi tập dùng được khi không có 3D. Ca có `gl3d` thì vẽ thật. Góc nhìn đọc từ vị trí vòng khoanh, màu đọc từ ảnh chụp, sản phẩm không có cửa riêng cho kiểm thử.

### Sửa theo review vòng 3 của v1.2

Ba phát hiện đều đúng, đã tự đo lại trước khi sửa. Lời hướng dẫn, đặc tả và `rig.js` không đổi, chỉ đổi tư thế và mã tải trước. Ca mới viết trước, đều hỏng trên mã v1.2.

**G7-2-05, P1, Tricep extension.** Khuỷu trỏ xuống và ra trước, tay nắm vòng cao và xa hơn. Thân, chân, gối giữ như v1.2.

| | v1.2, đáy | v1.3, đáy |
|---|---|---|
| Hai khuỷu cách nhau, hai vai cách 434 mm | 812 mm | 442 mm |
| Khuỷu ra ngoài vai nhiều nhất cả vòng, mỗi bên | 189 mm | 9 mm |

**G7-2-06, P1, Archer Pull-ups.** Có hai nguyên nhân. Hướng bàn tay phải chỉ ghi ở mốc cuối nên `mix` lấy ngay giá trị đó, làm tay giật. Hông đi đường thẳng nên vai phải lại gần bàn tay phải, buộc khuỷu gập. Nay có bảy mốc, tính để vai phải đi theo cung quanh bàn tay phải, mốc nào cũng đủ trường.

| | v1.2 | v1.3 |
|---|---|---|
| Góc khuỷu tay duỗi nhỏ nhất | 126° | 166° |
| Khớp nhảy xa nhất giữa hai điểm liền nhau | 142 mm | Không còn nhảy, dưới 30 mm |
| Bàn tay lệch khỏi chỗ nắm nhiều nhất | 104 mm | 5 mm |

**G7-2-07, P2, tải trước.** Lần cài đầu hỏng thì trình duyệt bỏ luôn đăng ký, còn trang không đăng ký lại. Nay:

- Trang tự thử lại sau 3 giây, thưa dần tới mỗi phút một lần. Có mạng lại hoặc quay lại từ nền thì thử ngay. Ở nền hoặc mất mạng thì không thử.
- Tải từng tệp và giữ tệp đã xong, nên lần sau chỉ tải phần thiếu. Chưa đủ thì vẫn không cài.
- Lỗi này có thể giải thích lần báo chưa tải xong trên Vercel (1 trong 12 lần mở đầu), nhưng chưa chứng minh được.

**Điểm P3, L-Sit Dips.** Lưu ý ghi “Chân giữ ngang” mà chân dốc xuống 7° đến 14°. Đã gập hông thêm, nay lệch dưới 1° cả vòng. Độ sâu của vai không đổi.

- **Ca mới trong `npm test`, năm ca:** khuỷu Tricep hai bên ở 101 điểm. Tay duỗi, tay kéo, chỗ nắm, thân không xoay của Archer ở 301 điểm. Khớp nhảy của mọi bài. Mốc thiếu trường của mọi bài. Chân của L-Sit Dips.
- **Ca mới trên trình duyệt, ba ca `G7-2-07`:** hỏng một lần, hỏng lâu và số lần thử, có mạng lại, quay lại từ nền, hỏng chính `sw.js`.
- **Phá thử tư thế:** bảy cách, gồm loe khuỷu ở đầu và đáy, tay rời vòng, bỏ mốc giữa, thiếu hướng tay, lệch hông, hạ chân. Cả bảy đều có ca hỏng.
- **Ảnh dự phòng và ảnh nhỏ** của ba bài được dựng lại cùng tư thế.

![Tư thế v1.3: Archer, L-Sit Dips, Tricep extension, trên là đầu, dưới là cuối](phan-2/tu-the-v1.3.webp)

### Sửa theo review vòng 2

**G7-2-04, P1, L-Sit Dips.** Phát hiện đúng. Ba ca viết trước khi sửa đều hỏng trên mã v1.1. Chỉ đổi lời, tư thế và ảnh dự phòng giữ nguyên.

| Chỗ | v1.1 | v1.2 |
|---|---|---|
| Lưu ý ở S03 | Hạ tới vai ngang khuỷu | Hạ có kiểm soát |
| Cách sửa lỗi “Hạ quá sâu” ở S04 | Dừng khi vai ngang khuỷu | Dừng khi còn kiểm soát được |
| Chuyển động ở S04 | Hạ người tới khi vai ngang khuỷu | Hạ người có kiểm soát tới điểm dừng |
| Nhãn giai đoạn 3D | Vai ngang khuỷu | Điểm dừng |

Đo trên khung xương thật. Đây là số đo của hình, không phải chỉ định độ sâu khi tập:

| | Đầu | Đáy |
|---|---|---|
| Khớp vai cao hơn khớp khuỷu, bên trái và bên phải | 324 mm, 324 mm | 195 mm, 195 mm |
| Góc khuỷu, bên trái và bên phải | 176°, 176° | 86°, 86° |

- **Ca mới trong `npm test`:** khóa đúng lời ở ba nơi, đo hai bên ở 101 điểm nên hình bị hạ sâu thêm hoặc nông đi 5 mm là hỏng. Ca thứ hai xét cả sáu bài có 3D: bài nào ghi “ngang khuỷu” thì vai của hình phải ngang khuỷu thật.
- **Ca mới trên trình duyệt:** đọc lưu ý ở S03, hướng dẫn và đủ bốn nhãn ở S04, xoay sang nhìn ngang rồi đo vòng khoanh vai và khuỷu hai bên ở đầu và đáy.
- **Phá thử:** trả lại từng câu cũ, hạ sâu 6 cm, nâng 4 cm, nghiêng một bên. Cả bảy chỗ đều có ca hỏng.
- Cảnh báo “Nội dung chưa được người có chuyên môn thẩm định” (O-03) giữ nguyên.
- **Ngoài phạm vi, chưa sửa:** Ring Dips và Weighted Dips còn ghi “vai ngang khuỷu”. Hai bài này chưa có 3D nên không mâu thuẫn với hình nào. Nếu sau này có 3D thì ca thứ hai sẽ bắt. Bản thử G4 đã duyệt cũng còn câu cũ.

![L-Sit Dips v1.2: nhìn ngang ở đầu và đáy, S03, S04](phan-2/l-sit-dips-v1.2.webp)

### Sửa theo review vòng 1

Ba phát hiện đều đúng, đã tái hiện trước khi sửa: 7 trong 8 ca viết trước hỏng trên mã v1.0, ca còn lại là đường Tiến hợp lệ. Góc khuỷu Pike đo lại đúng 107° và 52°.

| Phát hiện | Nguyên nhân | Sửa |
|---|---|---|
| G7-2-01, P1 | Nút Tiến mở lại mục cũ chỉ cần còn buổi dở, và rời S03 thì hủy hiệp đang giữ | Mục hướng dẫn nhớ mã buổi. Từ S03, Tiến chỉ tới được hướng dẫn của đúng buổi, đúng bài đang mở, và không khi đang đếm hay đang giữ. Không hợp lệ thì trình duyệt được đưa về mục cũ, màn hình và đồng hồ không đổi |
| G7-2-02, P2 | Tải lại ở S04 ghi S03 đè lên mục S04, trong khi bên dưới đã là S03 | S03 luôn nằm ngay trên S01. Tải lại ở màn hình sâu hơn thì lùi về đúng mục đó |
| G7-2-03, P1 | Tư thế mốc đầu của Pike sai từ bản thử | Soạn lại ba mốc trên khung xương thật, dựng lại ảnh dự phòng cùng tư thế |

Pike đo trên khung xương, từ đỉnh tới đáy. Đây là số đo của hình, không phải chỉ định góc tập:

| | v1.0 | v1.1 |
|---|---|---|
| Khuỷu | 107° → 52° | 173° → 58°, gập dần đều |
| Gối | 155° → 150° | 165° đến 176° |
| Đầu ở đáy | Lún 9 mm dưới sàn, nằm giữa hai tay | Cách sàn 21 mm, đỉnh đầu ở trước đầu ngón tay |
| Bàn tay, mũi chân | Ngón chân lún 30 mm ở đỉnh | Đứng yên trong 5 mm, chân không lún quá 3 mm |

**Tìm thêm khi sửa, ngoài báo cáo:**

- **Tricep extension** ghi “Người thẳng, tay thẳng” nhưng gối gập 138°. Đã lùi chân, nay gối từ 164°.
- **Cửa sổ khác đổi bài lúc đang mở hướng dẫn:** nút Về hiệp cũng lấy nhầm số của bài mới. Nay về S03 đúng bài.
- **Mục mở từ S02 trước khi tập** cũng cắt được hiệp đang giữ khi bấm Tiến. Cùng cách sửa.

**Điểm nên cải thiện của Codex:**

- **Khung L-Sit Dips:** đã nới, thấy trọn hai bàn chân ở đầu và đáy. Có ca đo khoảng trống hai mép.
- **Ca 39 và 40 giây:** đồng hồ đứng yên trong lúc tìm và chạm Dừng. Ca Weighted Pull-ups lúc cằm qua xà cũng sửa cùng cách, vì đã hỏng một lần khi máy bận.
- **Câu chữ:** bỏ “chịu lực lớn nhất” ở Tricep extension và “dễ gây kẹt khớp” ở Dang vai. Hai câu mới vẫn chưa được thẩm định.
- **L-Sit Dips, Claude đo thấy ở v1.1:** hình dừng sớm hơn lời. Codex xác nhận là G7-2-04, đã sửa ở v1.2, xem trên.
- **Chưa sửa:** bàn tay phải của Archer hụt khoảng 104 mm ở đỉnh. Cần quyết định tay trượt dọc xà hay xoay cổ tay, nên chờ cùng O-03. Thang xám giữ nguyên theo review.

### Lỗi tìm thấy khi tự rà ở v1.0, đã sửa

| Lỗi | Sửa | Ca |
|---|---|---|
| **Mất mạng có thể không có 3D dù S01 không báo thiếu.** Lần mở đầu, trang mở đúng lúc bộ tải trước vừa được kích hoạt thì không được nhận, mọi tệp lấy thẳng từ mạng. Đo 60 lần mở: 12 lần bị. Bản phần 1 đo cùng cách: 0 lần, phần 2 tải nặng hơn nên lộ ra | Bộ tải trước nhận trang mỗi khi được hỏi đã đủ tệp chưa. Đo lại 160 lần mở, 0 lần bị | Trang chưa được nhận |
| Weighted Pull-ups bị cắt đầu đúng lúc cằm qua xà, có từ bản thử | Nâng khung nhìn của riêng bài này, dựng lại ảnh tĩnh cùng khung | Vẫn thấy đủ đầu |
| Máy nằm ngang 667×375: đồng hồ tới mốc đè lên nút Hướng dẫn | Nhãn và số của đồng hồ nằm cùng một hàng khi máy nằm ngang | Tên dài |
| Hết chỗ lưu và lỗi 3D cùng lúc ở máy nhỏ: hai nút “Thử lại”, một nút bị che | Ở S03, còn phần chưa lưu thì chỉ hiện Thử lại của việc lưu. Nút của 3D có tên đọc riêng là “Thử lại 3D” | Hết chỗ |

**Ca Passive Hang không ổn định** mà Codex nêu ở [review G7-1 v1.2](../reviews/G7-1-v1.2-r3-fc4020cff281.md): nay tính giờ Dừng từ đúng lúc chạm Bắt đầu, thử riêng 39 và 40 giây, đối chiếu cả thông báo, hiệp của cửa sổ kia và cài đặt sau khi mở lại.

### Phá thử

**v1.2:** bảy chỗ của G7-2-04, xem trên.

**v1.1:** bỏ hoặc làm sai 14 chỗ vừa sửa, chỗ nào cũng có ca hỏng.

**v1.0:** bỏ hoặc làm sai 33 chỗ mới trên bản sao. Lượt đầu sót ba chỗ: vòng lặp vẽ chạy ngầm, giới hạn phóng to, phím mũi tên làm cuộn trang. Đã siết ca, nay chỗ nào cũng có ca hỏng.

### Số đo

| Đo | Kết quả trên máy thử này | Đích trên iPhone, [D06B mục 5](../06-delivery-plan.md#5-tiêu-chí-3d-chốt-trước-khi-đo) |
|---|---|---|
| Chạm tới lúc có ảnh tĩnh, đã tải trước | Khung hình đầu tiên | Dưới 0,5 giây |
| Chạm tới lúc 3D hiện, đã tải trước | 0,13 giây lần đầu, khoảng 0,01 giây các lần sau | Dưới 2 giây |
| Mở và đóng 20 lần, xen S03 và S04 | Một khung 3D, xin bộ nhớ đồ họa một lần | Không lỗi, không tự tải lại |
| Tải trước | 2,4 MB cả ứng dụng. Mã 3D 694 KB và mô hình 792 KB tải riêng, không chặn màn hình đầu | |

Các số này **không thay cho iPhone**. Chưa đo số hình mỗi giây và nhiệt.

## 3. Hình

Archer, L-Sit Dips và Tricep extension đã được thay bằng hình v1.3 ở mục 2. Tư thế và khung nhìn mới ở v1.1. Hàng trên: Pike ở đỉnh, giữa, đáy, rồi L-Sit Dips ở đầu và đáy. Hàng dưới: Tricep extension ở đầu và đáy, Pike ở S03, Pike khi dùng ảnh dự phòng:

![Tư thế v1.1](phan-2/tu-the-v1.1.webp)

Ảnh chụp ở v1.0, hình Pike, L-Sit Dips và Tricep extension đã được thay bằng ảnh trên:

![Điện thoại 390×844](phan-2/dien-thoai.webp)

Thang xám, 3D lỗi ở S03 và S04, máy 375×667, chữ 23 px, nằm ngang 844×390 và 667×375, máy tính 1440×900:

![Các trạng thái và cỡ khác](phan-2/khac.webp)

## 4. Khác đặc tả hoặc mockup

**Mới ở v1.3:** chuyển động khác bản thử G4 thêm ở tay của Tricep extension, toàn bộ mốc của Archer Pull-ups và hông của L-Sit Dips.

**Chưa sửa, để thẩm định O-03 quyết định:** Archer ghi “Nắm xà rộng gấp rưỡi vai”, hình nắm khoảng 2,3 lần. Nắm hẹp đúng như lời thì tay kia không thể duỗi thẳng khi cằm qua xà, nên hình theo lưu ý “Tay kia duỗi thẳng”. Đổi câu này là đổi nội dung hướng dẫn, chưa làm.

**Mới ở v1.2:** lời của L-Sit Dips khác bản thử G4 ở bốn chỗ nêu tại mục 2.

**Mới ở v1.1:**

- **Chuyển động khác bản thử G4** ở Pike Push-ups, chân của Tricep extension và khung nhìn ba bài. Phép thử vẫn so với tệp gốc và chỉ cho khác đúng những chỗ này. `spikes/` không đổi.
- **Lùi khi đang giữ tư thế** vẫn là Ra ngoài theo QC-16: hiệp đang giữ không ghi. Đồng hồ nghỉ đã dừng từ lúc bắt đầu tính giây theo S03 nên không chạy tiếp. Lùi khi đang nghỉ hoặc đang đếm ngược thì mốc nghỉ còn nguyên.

**Để lại cho phần sau:** S04 chưa có Sửa và Thêm hướng dẫn, S05 chưa có Thêm bài, S02 chưa có Sửa (phần 3, vì mở S06, S07). Chưa đọc bản sửa hướng dẫn, vì chưa có chỗ tạo ra nó (phần 3). Thẻ Lịch sử ở phần 4.

**Cần Codex xem:**

- **Nội dung 13 bài của Upper 2 và Upper 3 do Claude soạn mới**, vì D06B ghi “hướng dẫn đủ” và D01 mục 7 muốn các bài chưa có 3D có hướng dẫn chữ. Nguồn là nhận định của AI, bản lưu MoveAtlas không có trong môi trường này nên chưa đối chiếu. Mọi bài đều có dòng “Nội dung chưa được người có chuyên môn thẩm định” (O-03). Danh sách ở [D-DATA-01 mục 4](../data/exercise-sources.md#4-nội-dung-nháp-cho-từng-bài). Tuck Back Lever và Tuck Planche là các bài rủi ro nhất.
- **Hình nhóm cơ của Tuck Back Lever** chép từ bản thử, tô xô là cơ chính. Phần chữ theo hình này. Nhờ xem kỹ khi thẩm định.
- **Thang xám:** sọc và vòng nét đứt phân biệt rõ. Cơ chính chỉ sáng hơn cơ thường khoảng 25% (101 so với 81 trên thang 255), vì màu giữ đúng bản G3 đã duyệt. Muốn rõ hơn thì làm tối cơ thường, nhưng phải dựng lại toàn bộ ảnh tĩnh.
- **Chính sách nội dung có thêm `'wasm-unsafe-eval'`**, cần cho bộ giải nén mô hình. Không mở đường cho mã dạng chữ, vẫn chỉ gọi tới chính trang như D06A mục 7.
- **Đã hỏng 3D thì không tự thử lại mỗi lần đổi bài,** chỉ thử khi chạm Thử lại hoặc có mạng lại. Riêng khi hệ thống thu hồi bộ nhớ đồ họa thì tự dựng lại một lần.
- **Tạm dừng, Chậm và chú giải áp dụng cho cả S03,** vì S04 ghi “nhớ tới khi đóng ứng dụng”. S03 không có nút Phát, muốn chạy lại thì mở Hướng dẫn.
- **Góc xoay** giữ khi S03 đổi trạng thái hoặc xoay máy. Sang bài khác hoặc sang S04 thì về góc đầu.
- **Màn hình vẫn sáng khi mở Hướng dẫn từ S03.** QC-14 chỉ nói S03, nhưng S03 vẫn nằm ngay dưới và đồng hồ nghỉ vẫn chạy.
- **Chú giải khi đang dùng ảnh** chỉ để đọc, không bấm được, vì màu nằm sẵn trong ảnh. Bài chưa có 3D thì không có chú giải, như bản thử.
- **Xếp theo tiếng Việt** thì Đẩy vai đứng sau Dip Bar Leg Raises, khác thứ tự trong mockup.
- **Trên máy tính,** lăn chuột trong khung 3D là phóng to, ngoài khung là cuộn.
- **Hiệp hơn kém nhau về dây** khi bằng số rep: dây nhẹ hơn được coi là nặng hơn.

## 5. Thử trên iPhone

Chưa cần để duyệt phần 2. D06B mục 2 ghi “nhìn mô hình có dễ chịu không” là việc của chủ dự án (O-01). Thử cùng lúc với R4, R5 theo [CR-02 v1.3](../changes/CR-02-thu-iphone-that.md) khi có địa chỉ thử.

| Mã | Thao tác | Cần biết | Kết quả |
|---|---|---|---|
| P1 | Tập Upper 1 tới Weighted Pull-ups, xoay mô hình | Có mượt không | Đạt trên bản thử G4, chưa thử trên sản phẩm |
| P2 | Đặt máy trên kệ, đọc S03 | Đọc được tên bài, số hiệp, đồng hồ không | Chưa thử |
| P5 | Tập cả buổi | Máy có nóng khó chịu không | Chưa thử |
| O-01 | Mở Hướng dẫn vài bài | Hình cơ thể có dễ chịu không | Chưa trả lời |
| Mới | Đang ở bài có 3D, sang ứng dụng khác vài phút rồi quay lại | 3D còn chạy không, có tự hiện lại không | Chưa thử |
| Mới | Chế độ máy bay, đóng hẳn, mở lại, vào bài có 3D | 3D có hiện không | Chưa thử |

## 6. Chưa kiểm chứng

- **iPhone, Safari, PWA đã cài.** Cảm ứng thử bằng lệnh của Chromium, việc thu hồi bộ nhớ đồ họa là giả lập.
- **Mã 3D không tải được ở lần mở đầu tiên trên Safari,** khi chưa kịp tải trước. Safari có thể nhớ lần tải hỏng, khi đó Thử lại không đủ, phải mở lại ứng dụng. Đã thử mất tệp mô hình, chưa thử được mất tệp mã trên Safari.
- **Tính đúng của chuyển động và vùng cẩn thận.** Pike và Tricep extension do Claude chỉnh theo hướng dẫn chữ, các bài khác chép từ bản thử. Tất cả vẫn chờ người có chuyên môn (O-03).
- **Vuốt cạnh màn hình để Lùi, Tiến trên Safari.** Mới thử lệnh Lùi, Tiến của Chromium.
- VoiceOver mới kiểm tra nhãn, chưa nghe thật.
