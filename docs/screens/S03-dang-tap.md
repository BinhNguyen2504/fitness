# S03 — Đang tập

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Nhìn hình là biết tập gì, ghi hiệp bằng một chạm, biết đang ở hiệp mấy và đã nghỉ bao lâu |
| Yêu cầu | YC-05 đến YC-13, YC-26 đến YC-31, LS-04 |
| Mockup | [S03a](../../design/g3/v1.1/S03a-dang-tap.webp), [S03b](../../design/g3/v1.1/S03b-vua-xong.webp), [S03c](../../design/g3/v1.1/S03c-dang-nghi.webp), [tới mốc](../../design/g3/v1.1/S03c-toi-moc.webp), [S03d](../../design/g3/v1.1/S03d-sang-bai-moi.webp), [trước bài giây](../../design/g3/v1.1/S03d-truoc-bai-giay.webp), [trước khi giữ](../../design/g3/v1.1/S03e1-truoc-khi-giu.webp), [đếm ngược](../../design/g3/v1.1/S03e2-dem-nguoc.webp), [đang giữ](../../design/g3/v1.1/S03e3-dang-giu.webp), [đủ mục tiêu](../../design/g3/v1.1/S03e3-du-muc-tieu.webp), [đổi bên](../../design/g3/v1.1/S03-doi-ben.webp), [lỗi 3D](../../design/g3/v1.1/S03-loi-3d.webp), [chữ lớn](../../design/g3/v1.1/S03d-chu-lon.webp), [nằm ngang](../../design/g5/v1.1/S03-nam-ngang.webp), [B01](../../design/g3/v1.1/B01-danh-sach.webp), [B01b](../../design/g3/v1.1/B01b-mo-bai.webp), [B02](../../design/g3/v1.1/B02-sua-so.webp), [B02 có dây](../../design/g3/v1.1/B02-day.webp), [B03](../../design/g3/v1.1/B03-thay-bai.webp) |
| Trong bản thử | Upper 1, Bắt đầu tập |

## Điều hướng
- **Vào:** Bắt đầu tập ở S02, Tập tiếp ở S01, mở ứng dụng khi có buổi dở, Quay lại tập tiếp ở S08.
- **Đi:** Hướng dẫn → S04, quay lại đúng chỗ. Danh sách → B01. Kết thúc buổi → S08. Ra ngoài → S01, buổi vẫn dở, đồng hồ nghỉ vẫn tính.
- **Khôi phục khi mở lại:** bài, hiệp, trạng thái (kể cả Vừa xong và Hoàn tác), số đang chỉnh, đồng hồ nghỉ, số tạm của bên trái. Hiệp giây đang đếm ngược hoặc đang giữ thì không ghi, về trước khi giữ của đúng bên đó.

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** nền mang màu của buổi. Vạch tiến độ chia theo bài, đoạn dài theo số hiệp. Ô hiệp đã ghi có dấu tích, ô sắp tới hiện số của lần trước. Vị trí các nút không đổi. Xem [ảnh](../../design/cr-04/2-dang-tap.webp).

Không cuộn. Từ trên xuống:
1. Ra ngoài, “60%” và “15/25 hiệp, 6/10 bài”, Danh sách. Vạch tiến độ.
2. Khung 3D, chiếm toàn bộ chỗ còn lại, ít nhất 120 px.
3. Tên bài và nút Hướng dẫn.
4. Số hiệp cỡ lớn bên trái, đồng hồ nghỉ cùng cỡ bên phải.
5. Hai lưu ý, hoặc dòng Đã ghi ở S03b.
6. Hàng ô hiệp, hoặc dòng Vừa xong ở S03d.
7. Dòng số điền sẵn.
8. Nút chính, luôn cùng một chỗ.

**iPhone nằm ngang:** đầu trang và vạch tiến độ chạy hết bề ngang. Bên trái là 3D, bên phải là các mục 3 đến 8, nút chính ở đáy cột phải, cao 56 px. Không có mục nào nằm ngoài màn hình ở 667×375.

Đếm ngược và đang giữ: chỉ còn vạch tiến độ, một số rất lớn và nút chính. Không có bản máy tính.

## Trạng thái và nút chính

```mermaid
stateDiagram-v2
  [*] --> Tập
  Tập --> VừaXong: Xong hiệp
  VừaXong --> Nghỉ: Bắt đầu nghỉ
  VừaXong --> Tập: Không nghỉ
  Nghỉ --> VừaXong: Xong hiệp kế
  Tập --> ĐếmNgược: Bắt đầu, bài giây
  Nghỉ --> ĐếmNgược: Bắt đầu, bài giây
  ĐếmNgược --> Tập: Hủy
  ĐếmNgược --> Nghỉ: Hủy, nếu đang nghỉ
  ĐếmNgược --> ĐangGiữ: hết giờ
  ĐangGiữ --> VừaXong: Dừng
  ĐangGiữ --> Tập: Dừng bên trái, chờ bên phải
  VừaXong --> S08: Kết thúc buổi, khi hết hiệp
```

| Trạng thái | Nút chính | Số lớn | Dòng dưới |
|---|---|---|---|
| S03a tập | Xong hiệp 2 | Hiệp 2/4 | Số điền sẵn, mục tiêu, lần trước, Sửa |
| S03b vừa xong | Bắt đầu nghỉ | Xong hiệp 2/4 | Nút phụ “Không nghỉ, sang hiệp 3” hoặc “Không nghỉ, sang Archer Pull-ups” |
| S03b, hết mọi hiệp | Kết thúc buổi | Xong hiệp 2/2 | “Đã xong tất cả các hiệp của hôm nay.” |
| S03c nghỉ | Xong hiệp 3 | Hiệp 3/4 và đồng hồ | Như S03a |
| S03d nghỉ, bài mới | Xong hiệp 1 | “Tiếp theo” và tên bài mới, Hiệp 1/3, đồng hồ | Như S03a |
| S03e trước khi giữ | Bắt đầu | Hiệp 1/2 | “Giữ 30 giây”, lần trước |
| Đếm ngược | Hủy, nút viền | 5 đến 1, “Vào tư thế” | Tên bài, hiệp |
| Đang giữ | Dừng | Số giây đã giữ | Mục tiêu, lần trước. Tới cận dưới của mục tiêu: nền trắng, “Đã đủ mục tiêu 30 giây” (QC-08) |
| Bài tính giây có tạ hoặc dây, trước khi giữ | Bắt đầu | Hiệp 1/4 | “Dây 10 kg”, “Giữ 5–10 giây”, lần trước, Sửa. B02 lúc này chỉ có mức tạ hoặc dây |
| Đổi bên, đã giữ xong bên trái | Bắt đầu bên phải | Hiệp 1/2 | “Trái đã giữ 25”, và nút Bỏ bên trái cạnh hàng ô |
| Bài đang bỏ qua, không còn bài nào khác | Kết thúc buổi | Hiệp 1/2 | “Hôm nay bỏ qua bài này.” |
| Mở bài đã đủ hiệp | Sang bài còn thiếu kế tiếp, hoặc Kết thúc buổi | Hiệp 4/4 | “Bài này đã đủ hiệp.” |

**Bài kế tiếp** là bài chưa đủ hiệp, không bị bỏ qua, gần nhất phía sau. Hết phía sau thì quay lại từ đầu. Bài mới chỉ hiện sau khi bấm Bắt đầu nghỉ hoặc Không nghỉ.

## Thành phần
| Thành phần | Quy tắc |
|---|---|
| Hai lưu ý | Mỗi câu tối đa 32 ký tự, lấy bản đã sửa nếu có. Ẩn ở S03b |
| Ô hiệp | Đã ghi: số rep hoặc giây, đổi bên ghi “5/4” trái trước. Hiện tại: viền trắng. Chưa làm: viền xám. Trên 8 hiệp thì cuộn ngang, ô hiện tại luôn trong tầm nhìn |
| Hàng ô ở S03d | Thay bằng dòng “Vừa xong 4/4, Weighted Pull-ups” với Sửa, Hoàn tác, vì bài mới chưa có hiệp nào |
| Dòng Đã ghi | “Đã ghi 7 rep, 8 kg”, Sửa, Hoàn tác |
| Số điền sẵn, “Lần trước” | QC-05. Dòng này là một nút, mở B02. Bài có nhiều mục trong buổi thì nhãn hiệp đếm riêng từng mục, còn hai số này lấy theo dãy nối tiếp |
| Đồng hồ nghỉ | QC-08, chỉ hiện sau khi bấm Bắt đầu nghỉ. Mốc theo bài vừa tập, không theo bài sắp tập |

## Tương tác
| Hành động | Điều kiện | Phản hồi | Dữ liệu | Hoàn tác, lặp |
|---|---|---|---|---|
| Xong hiệp | S03a, c, d, bài rep | Âm ngắn, sang S03b, ô hiệp có số | Thêm hiệp với số điền sẵn. Đồng hồ nghỉ dừng | Hoàn tác tới khi ghi hiệp kế. QC-01 |
| Bắt đầu nghỉ | S03b | Đồng hồ chạy từ 0:00 | Lưu giờ bắt đầu nghỉ | QC-01 |
| Không nghỉ | S03b | Sang hiệp hoặc bài kế, không có đồng hồ | | QC-01 |
| Hoàn tác | Từ khi ghi tới khi ghi hiệp kế, ở S03b, c, d, kể cả sau Không nghỉ sang bài khác | Về lúc trước khi ghi | Bỏ hiệp vừa ghi, trả lại bài, số điền sẵn và đồng hồ nghỉ trước đó. **Bài đó đã bị thay:** hiệp được trả cho bài thay, màn hình về bài thay, tổng không đổi | Một bước |
| Bỏ bên trái | Đổi bên, tính giây, đã xong bên trái | Về Bắt đầu bên trái | Bỏ số tạm của bên trái, không đụng hiệp đã ghi | |
| Sửa ở dòng Đã ghi, Vừa xong, hoặc chạm ô đã ghi | Có hiệp đã ghi | B02 | Bấm Xong mới đổi | Mở lại B02 |
| Bắt đầu, bài giây | S03e | Đếm ngược theo S12, mỗi giây cuối một âm ngắn. Đặt 0 thì tính ngay | Đồng hồ nghỉ dừng khi bắt đầu tính giây | Hủy: không ghi, đồng hồ nghỉ còn nguyên |
| Dừng | Đang giữ | S03b với số giây làm tròn xuống, ít nhất 1 | Thêm hiệp, kèm mức tạ hoặc dây đang điền sẵn | Sửa nếu dừng trễ |
| Dừng, bài đổi bên | Giữ xong bên trái | Nút thành Bắt đầu bên phải | Giữ tạm bên trái, chưa thành hiệp | Hoàn tác bỏ bên trái |
| Hướng dẫn | Trừ lúc đếm ngược và đang giữ | S04 | Không đổi | |

## B01 — Danh sách bài
Tên buổi, Đổi bài, “15/25 hiệp, 6/10 bài, 60%”, danh sách bài, Kết thúc buổi. Mỗi dòng: hình nhỏ, tên, vạch, “2/4” hoặc “Bỏ qua”. Bài đang mở có viền trắng, bài đủ hiệp mờ đi. Mục đã đóng (QC-06) hiện thành dòng “L-Sit Dips, đã thay” với các ô hiệp để sửa, không chạm vào tập được và không đếm trong số bài.

| Hành động | Kết quả |
|---|---|
| Chạm bài | Mở bài đó ở hiệp kế tiếp. Bài đang bỏ qua thì bỏ dấu. Đồng hồ nghỉ giữ nguyên |
| Đổi bài | Mở B01b |
| Kết thúc buổi | Đã có hiệp: lưu, sang S08. Chưa có hiệp: bỏ buổi, về S01, “Buổi chưa ghi hiệp nào nên không lưu.” (CR-01) |

## B01b — Đổi bài hôm nay
“Chạm một bài để thay, bỏ qua hoặc đổi số hiệp. Cuối buổi mới hỏi có lưu vào plan không.” Danh sách có tay kéo. Chạm một bài thì mở ra và tự cuộn vào tầm nhìn.

| Hành động | Điều kiện | Dữ liệu |
|---|---|---|
| Thay bài | Bài chưa đủ hiệp | Mở B03. Chưa có hiệp: thay tại chỗ, cùng số hiệp. Đã có hiệp: QC-06 (A2). Thay về bài gốc: xem bảng ở QC-06 |
| Bỏ qua, Không bỏ qua | Bài chưa đủ hiệp | Đặt cờ. Đang mở bài đó thì sang bài kế tiếp, hết bài thì mời Kết thúc buổi |
| Số hiệp hôm nay | | Từ số hiệp đã ghi, ít nhất 1, đến 20 |
| Kéo, Lên, Xuống | | Đổi thứ tự. Bài đang mở không đổi |
| Thêm bài | | B03, thêm cuối danh sách, nhóm “Thêm hôm nay”, 3 hiệp, nghỉ 90 giây |
| Xong | | Về thẳng S03 |

Bài mới lấy mục tiêu, tạ, dây theo lần gần nhất tập bài đó. Chưa có thì mục tiêu lấy mặc định của bài ([README mục 2](README.md#2-dữ-liệu-dùng-chung)), tạ lấy mức nhỏ nhất ở S12 (S12 trống thì Không tạ), không dây. Giờ nghỉ lấy của bài cũ.

## B02 — Sửa kết quả
Tiêu đề “Hiệp 2, chưa ghi” hoặc “Sửa hiệp 1, Archer Pull-ups”. Dòng “Lần trước”. Số rep hoặc giây với − và +, chạm số để gõ. Bài đổi bên có hai hàng Trái, Phải. Bài có tạ: Không tạ, các mức ở S12, Khác, với chú thích “Tổng số tạ đeo.” hoặc “Số kg mỗi tay.”. Bài có dây: Không dây, các mức ở S12, “Dây trợ lực, số kg là lực đỡ của dây.” Xong lưu, Hủy bỏ. Nút Xong nằm cao hơn vị trí nút chính của S03 để không chạm nhầm.

Với hiệp chưa ghi, B02 chỉ đổi số điền sẵn của hiệp đó. Sửa hiệp đã ghi không đổi đồng hồ nghỉ.

## B03 — Chọn bài
Ô tìm, nhóm “Cùng nhóm lưng” rồi “Bài khác”, xếp theo tên. Bài đang thay không hiện. Bài đang có trong buổi vẫn chọn được, có dòng “Đã có trong buổi”. Đang dở thì ghi “Đã làm 1/3 hiệp, phần này vẫn giữ. Bài mới nhận 2 hiệp còn lại.” Cách tìm như ô tìm ở [S05](S05-thu-vien.md). Không có kết quả: “Không có bài nào khớp.”

## Trạng thái khác
| Trạng thái | Hiện |
|---|---|
| 3D đang tải, lỗi, chưa có | QC-09 |
| Mất mạng | Không báo, mọi việc như thường |
| Chuyển ứng dụng, khóa máy, đóng ứng dụng | QC-08, phần Khôi phục ở trên |
| Không lưu được xuống máy | QC-10, vẫn tập tiếp được |
| Có bản ứng dụng mới | QC-17, không đổi gì khi đang ở đây |
| Bài đã bị xóa khỏi thư viện | Vẫn tập được với tên và thông số đã chép |

## Khả năng sử dụng
QC-11. Đọc khi đổi trạng thái: “Xong hiệp 2 trên 4. Đã ghi 7 rep, 8 kg.” Nút chính đứng đầu thứ tự đọc sau tên bài và số hiệp. Đổi màu ở mốc luôn kèm chữ.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S03-1 | Upper 1, 25 hiệp, không sửa số | Tập từ S01 tới khi đóng S08 | Đúng 55 chạm, 100% |
| S03-2 | Lần trước WPU hiệp 2 là 7 rep, 8 kg | Tới hiệp 2, chạm Xong hiệp | Ghi 7 rep, 8 kg, đồng hồ không tự chạy |
| S03-3 | WPU 2/4, sang L-Sit Dips | Quay lại WPU | Hiệp 3/4, hai hiệp cũ còn nguyên |
| S03-4 | Vừa chạm Xong hiệp | Chạm lần nữa trong 1 giây | Không có gì xảy ra |
| S03-5 | Đang nghỉ 1:10, chạm Xong hiệp | Hoàn tác | Hiệp mất, số hiệp và phần trăm về như trước, đồng hồ chạy tiếp từ khoảng 1:10 |
| S03-6 | Nghỉ 90–120 giây | Để tới 1:30 rồi 2:00 | Đổi màu và nhãn ở cả hai mốc, không tự chuyển việc |
| S03-7 | Đang nghỉ 0:30, khóa máy 60 giây | Mở lại | Khoảng 1:30. Mốc 90 giây đã qua lúc khóa thì đổi màu, không phát bù âm |
| S03-8 | Passive Hang, mục tiêu 30 | Bắt đầu, chờ 5 giây, giữ 33 giây, Dừng | Đảo màu ở giây 30, ghi 33, có Sửa |
| S03-9 | Đang giữ | Đóng ứng dụng, mở lại | Hiệp chưa ghi, về trước khi giữ |
| S03-10 | L-Sit Dips xong 1/3 | Thay bằng Ring Dips | Ring Dips 0/2, tổng vẫn 25, vẫn 10 bài |
| S03-11 | Archer, lần trước trái 5, phải 4 | Chạm Xong hiệp | Ghi 5/4, trái trước, tính một hiệp |
| S03-12 | 3D lỗi, đang tập WPU | Xem S03, rồi mở Hướng dẫn | Cả hai chỗ có ảnh tĩnh, lưu ý chữ và Thử lại. Về S03 vẫn Xong hiệp được |
| S03-13 | Bài tự thêm, tính giây, đổi bên | Giữ trái 20, phải 18 | Một hiệp “20/18” |
| S03-14 | Cỡ chữ gốc 23 px, máy 390×844 | Đi qua S03a đến S03d | Không tràn, khung 3D từ 300 px |
| S03-16 | L-Sit Dips xong 1/3, đang nghỉ, đã thay bằng Ring Dips | Hoàn tác | Ring Dips 0/3, L-Sit Dips mất khỏi danh sách, tổng vẫn 25 |
| S03-17 | Tuck Front Lever, lần trước dây 10 kg | Giữ 8 giây rồi Dừng | Ghi 8 giây, dây 10 kg. S08 không báo dây nhẹ hơn |
| S03-18 | Bài giây đổi bên, hiệp 1 đã ghi 25/31, vừa giữ trái 40 | Bỏ bên trái | Hiệp 1 còn nguyên, về Bắt đầu bên trái |
| S03-19 | Passive Hang | Chạm Bắt đầu hai lần cách 150 ms | Đếm ngược vẫn chạy |
| S03-20 | WPU 4 hiệp, 8 kg | Thay bằng Pull up normal rồi thay lại | Về 4 hiệp, 6–8 rep, 8 kg. S08 không hỏi lưu plan |
| S03-21 | Xoay vai, 1 hiệp, vừa xong, chạm Không nghỉ | Hoàn tác | Về Xoay vai, hiệp chưa ghi |
| S03-22 | Chỉ còn Passive Hang | Bỏ qua | Có nút Kết thúc buổi |
| S03-23 | WPU, máy 390×844, cỡ chữ thường | Mở S03a | Khung 3D là phần cao nhất màn hình, từ 300 px, có đúng hai lưu ý và nút Hướng dẫn |
| S03-24 | Đã mở ứng dụng khi có mạng, S01 không báo thiếu | Tắt mạng, tập hết 25 hiệp, rồi có mạng lại | 3D vẫn hiện, đủ 25 hiệp trong lịch sử, máy tính thấy buổi đó |
| S03-25 | Upper 1, 25 hiệp | Bỏ qua Passive Hang (2 hiệp), thêm một bài 3 hiệp, tập hết phần còn lại | Tổng 28, xong 26, 93% |
| S03-26 | Đang nghỉ 0:47, đã chỉnh số điền sẵn | Xoay ngang rồi xoay dọc | Nút chính luôn chạm được, đồng hồ và số giữ nguyên |
| S03-27 | WPU vừa chạm Xong hiệp 2, chưa bấm nghỉ | Đóng hẳn ứng dụng, mở lại | Vào thẳng S03, “Xong hiệp 2/4”, đủ hai hiệp, còn Sửa và Hoàn tác |
| S03-28 | Upper 1 | WPU thành 5 hiệp, đưa Archer lên trước WPU, tập, Lưu vào plan | Tổng 26. S08 ghi “Weighted Pull-ups: 4 thành 5 hiệp” và “Đổi thứ tự bài”. Plan có đủ hai thay đổi |
| S03-29 | L-Sit Dips xong 1/3, thay bằng Ring Dips, chưa ghi hiệp nào | Thay lại L-Sit Dips | L-Sit Dips 1/3, tổng 25, 10 bài. S08 không hỏi lưu plan |
| S03-30 | Như trên, nhưng Ring Dips đã ghi 1 hiệp | Thay lại L-Sit Dips | L-Sit Dips 0/1, hai mục đã thay còn hiệp để sửa, tổng 25, 10 bài. S08 không hỏi lưu plan |
| S03-31 | Bài A nghỉ 90–90 giây, bài B không đặt nghỉ | Nghỉ quá 90 giây sau mỗi bài | A báo đúng một lần ở 1:30. B đồng hồ vẫn chạy, không báo |
| S03-32 | Tuck Front Lever, mục tiêu 5–10 giây | Giữ 12 giây | Đảo màu và báo một lần ở giây 5, đếm tiếp, ghi 12 |
| S03-33 | Máy không còn chỗ lưu | Ghi hai hiệp, giải phóng bộ nhớ, Thử lại, đóng rồi mở lại | Trước khi thử lại: thanh báo còn nguyên, vẫn tập được. Sau đó: thanh mất, đủ hai hiệp |
| S03-34 | Lần trước WPU có hai mục: 7 rồi 6 rep với 8 kg, 11 rep với 3 kg | Hôm nay cũng thêm WPU cuối buổi, xong mục đầu 2/2, sang mục sau | “Hiệp 1”, điền sẵn 11 rep, 3 kg, lần trước 11 |
| S03-35 | Bài giây đổi bên, đã giữ xong trái 25, đang giữ bên phải | Đóng ứng dụng, mở lại | Còn “Trái đã giữ 25”, nút Bắt đầu bên phải, chưa có hiệp mới |
| S03-36 | Máy 320×568, 390×844 và 667×375. Cỡ chữ hệ thống tới gấp đôi | Ghi hiệp, vừa xong, nghỉ, bài tính giây | Nút chính nằm trọn trong màn hình và chạm được. Phần còn lại cuộn được, chữ không tràn ngang và không đè nhau |
| S03-15 | Chưa ghi hiệp nào | Kết thúc buổi | Về S01, không có trong lịch sử |
