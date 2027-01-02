# G7-6 · Đủ 3D cho Upper 1

v1.1 · Bàn giao vòng 1 ngày 2027-01-02, chưa duyệt · 2027-01-02 · [Kế hoạch D06B](../06-delivery-plan.md) · [CR-03](../changes/CR-03-hinh-co-the.md)

G7-5, G7-6 và G7-7 được bàn giao cùng một lượt. Tệp này ghi phần 6.

- Cả mười bài của Upper 1 có 3D. Thêm Xoay vai, Dang vai, Đẩy vai, Skin The Cat trên xà và trên vòng.
- Cơ thể đổi sang kiểu 2 của CR-03: có da, không lộ xương.
- Sửa G7-2-08 và G7-2-09 ở Archer Pull-ups và Weighted Pull-ups.

Tư thế theo trả lời O-02 của chủ dự án: xoay vai khuỷu sát thân, đẩy vai ngồi, Skin The Cat có cả vòng và xà. **Động tác và hình chưa được người có chuyên môn xem (O-03).**

## Đối chiếu CR-03

| Phải đạt | Kết quả |
|---|---|
| 1. Không thấy xương, răng, hốc mắt, khe hở | Một mặt da kín. Xem mỗi động tác từ bốn phía, không thấy |
| 2. Cả chu kỳ không kéo màng, không xuyên nhau | Test đo hai tay tách nhau ở mọi bài, da ở nách không thòng, đùi không chìm vào thân ở Skin The Cat. **Còn một chỗ.** Lúc chân luồn dưới xà, khoảng 25% da đùi lọt vào thân trong chốc lát |
| 3. Cơ được nêu tên đều có vùng tô | Test xét từng cơ mà mỗi bài nêu: có chỗ tô, không tô lên bàn tay, cơ của lưng không tô lên cánh tay. Cơ sâu tô ở vùng da phía trên |
| 4. Mọi ảnh cùng kiểu | Dựng lại tất cả bằng một lệnh, từ chính mô hình và động tác của ứng dụng |
| 5. Không nặng hơn, mượt như trước | 360 KB thay vì 774 KB. Vẽ một khung hình 69 ms thay vì 100 ms, trên máy dựng hình bằng phần mềm, đo trước lần sửa da cuối, số tam giác không đổi. Chưa đo trên iPhone |
| 6. Giữ ghi nguồn | Còn ở S04, S12 và [ghi công](../../spikes/3d-body/ATTRIBUTION.md) |

## Lỗi cũ

| Lỗi | Trước | Nay |
|---|---|---|
| G7-2-08, cổ tay Archer | Bẻ 129° | Dưới 50° ở mọi bài treo và cầm tạ, cả vòng |
| G7-2-09, xà xuyên đầu | Xuyên qua mặt và hàm | Đầu đi sau xà. Cách xà ít nhất 7 mm ở Weighted Pull-ups, khoảng 28 mm ở Archer |

Test đo trên khung xương thật, mỗi bài một vòng đủ: góc cổ tay, khoảng cách tới xà, tay có rời dụng cụ không, khớp có nhảy không, và tư thế có đúng lời ghi không.

## Sửa sau lượt review mã

| Lỗi | Nguyên nhân | Nay |
|---|---|---|
| Xoay vai: hai tay và hai tạ chồng nhau lúc đầu | Cẳng tay bắt đầu chéo qua giữa bụng | Bắt đầu hướng ra trước, hai cổ tay luôn cách nhau trên 16 cm |
| Skin The Cat: đùi xuyên thân, da háng rách | Co quá gọn, và da mặt trong đùi bám theo xương chậu | Mở tư thế co, da đùi theo đùi từ nếp bẹn. Từ 40 đến 50% gần suốt vòng còn dưới 20%, trừ lúc luồn chân |
| Nách kéo thành màng | Da cánh tay dính vào sườn dài khoảng 10 cm | Xẻ khe tới nách thật. Da cách trục cánh tay 45 mm thay vì 100 mm |
| Skin The Cat khựng giữa vòng rồi vọt | Các mốc cách nhau không đều | Chia lại mốc theo quãng đường, cả vòng chậm hơn 2 giây. Test đo nhịp của mọi bài |
| Cẳng tay bị bóp còn khoảng một nửa bề dày khi úp bàn tay, thấy ở Tricep extension, Pike và hai bài kéo xà | Khung xương chỉ có hai xương cẳng tay, da trộn giữa hai xương xoay ngược nhau | Thêm ba xương chia đều góc xoay lúc chạy (`forearm.ts`). Còn trên 80% bề dày ở mọi bài, da không lật giữa hai khung hình, trọng số của bàn tay giữ nguyên |
| Archer: cẳng tay kéo lún vào ngực ở đỉnh, tới khoảng một nửa | Người áp quá sát xà | Người lùi 7 cm ở đỉnh. Dưới 8% ở mọi điểm đo |
| Bụng chỉ tô một vệt, cẳng tay tô cả bàn tay | Lấy tên cơ gần nhất | Bụng là cả dải cơ, bàn tay không tô |
| Vòng khoanh khuỷu rơi lên lưng, vòng lưng dưới nằm trên bụng | Ước lượng thân quá mảnh | Khớp bị thân che thì không khoanh. Có ca trình duyệt |
| Tạ đeo chìm trong đùi | Treo thẳng từ đai | Tạ tựa vào mặt trước đùi |

Passive Hang đổi góc nhìn đầu sang phía trước, vì nhìn từ sau hầu như không thấy cẳng tay là cơ chính.

## Kiểm tra

| Mục | Kết quả |
|---|---|
| Quy tắc và trộn, `npm test` | 78/78 và 30/30 |
| Trình duyệt, mọi ca S01 đến S09 | 137/137, trước lần chỉnh nhịp cuối. Sau đó chạy lại các ca S04 và 3D, đạt |
| Dựng lại mô hình bằng `tools/skin` | Trùng từng byte với tệp trong ứng dụng |
| Dựng lại ảnh bằng `tools/images.mjs` | Dựng lại cả bộ sau lần sửa cẳng tay |

Ca S05-3 và hai ca đếm số bài được đổi theo thư viện mới: 24 bài có sẵn, 11 bài có 3D. Ca S04-3 thỉnh thoảng hỏng khi máy bận, vì trình duyệt giữ nét vẽ cũ của vòng đứt. Ca nay tắt bật vòng một lần trước ảnh đầu, vẫn so bằng nhau tuyệt đối, đạt 14/14 lần khi máy bị ép tải.

## Giới hạn

- Chưa xem trên iPhone thật: tốc độ, nhiệt, độ dễ nhìn trên kệ.
- Chưa có người có chuyên môn xem động tác và vùng tô.
- **G7-6-01:** Skin The Cat, khoảng 27 % đến 31 % của vòng, gối lún vào ngực (25 % da đùi). Co người lỏng hơn thì ống chân chạm xà. Giữ nguyên, chờ chủ dự án xem hình và O-03.
- **G7-6-02:** tay giơ cao thì da từ ngực tới cánh tay căng phẳng, mất hõm nách, rõ nhất ở Đẩy tạ qua đầu. Giữ nguyên, chờ như trên.
- Front Lever và Back Lever chưa có 3D, dùng ảnh nhóm cơ lưng. Hai bài này không thuộc Upper 1.
- Các điểm tự quyết: [hình và động tác](../../.ai/state/decisions/2027-01-01-skin-and-moves.md).
