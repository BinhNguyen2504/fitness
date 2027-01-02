# S08 — Kết thúc buổi

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Biết đã làm được bao nhiêu, tiến bộ chỗ nào, và quyết định giữ thay đổi cho lần sau |
| Yêu cầu | YC-05, YC-19, YC-20, YC-29, QT-13 đến QT-16 |
| Mockup | [Không đổi bài](../../design/g3/v1.1/S08-ket-thuc.webp), [có thay đổi](../../design/g3/v1.1/S08-co-thay-doi.webp) |
| Trong bản thử | S03, Danh sách, Kết thúc buổi |

## Điều hướng
- **Vào:** Kết thúc buổi ở S03, B01 hoặc H03, khi đã có ít nhất một hiệp. Kết thúc qua H04 thì sang thẳng buổi mới, không qua S08.
- **Đi:** Xong → S01. Quay lại tập tiếp → S03, cùng buổi, cùng chỗ.
- Đóng ứng dụng ở đây: buổi đã lưu. Mở lại vào S01, có thẻ hỏi plan nếu chưa trả lời (A3).

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** trên cùng là vòng tròn chia đoạn theo bài, phần xanh là hiệp đã xong, ở giữa là phần trăm. Đủ 100% thì câu đầu là “Trọn vẹn cả buổi!” và có giấy màu. Dưới 100% thì là “Xong buổi tập!”, không có giấy màu. Tiếp theo là tên buổi, số hiệp, số phút, số bài tiến bộ nếu có, “Buổi thứ N trong tuần này”. Xem [ảnh](../../design/cr-04/3-chuc-mung.webp). Phần dưới đây giữ nguyên.

Quay lại tập tiếp ở góc trên. Tên buổi. Phần trăm và số phút cỡ lớn. “Đã lưu vào lịch sử.” Tiến bộ so với lần trước. Hôm nay bạn đã đổi. Nút Xong cố định ở đáy, phần giữa cuộn.

## Thành phần
| Thành phần | Quy tắc |
|---|---|
| Phần trăm, “25/25 hiệp” | QC-06 |
| Phút | Từ lúc bắt đầu tới lúc bấm Kết thúc, làm tròn, ít nhất 1. Kết thúc qua H03 hoặc H04 thì tính tới hiệp cuối |
| Tiến bộ | QC-07, mỗi bài một mục, chỉ bài có tiến bộ, theo thứ tự bài trong buổi. Nhiều loại tiến bộ thì mỗi loại một dòng |
| Hôm nay bạn đã đổi | Chỉ hiện khi **buổi này** có thay đổi theo QT-15, so với bản plan lúc bắt đầu tập. Plan bị sửa ở nơi khác không tính là thay đổi của buổi. Mỗi thay đổi một dòng: “Thay L-Sit Dips bằng Ring Dips, lưu 3 hiệp”, “Thêm Ring Ab Rollout, 3 hiệp”, “Weighted Pull-ups: 4 thành 5 hiệp”, “Đổi thứ tự bài” |
| Chỉ hôm nay, Lưu vào plan | Hiện cùng mục trên. Chọn sẵn Chỉ hôm nay |
| Nút cuối | “Xong”, “Xong, chỉ hôm nay” hoặc “Xong, lưu vào plan” |

**Số hiệp lưu vào plan (A2):** bài thay nhận số hiệp gốc của bài cũ, trừ khi chủ dự án tự đổi số hiệp hôm nay. Bài bỏ qua không phải thay đổi.

## Tương tác
| Hành động | Phản hồi | Dữ liệu | Hoàn tác, lặp |
|---|---|---|---|
| Kết thúc buổi (trước khi vào) | Hiện S08 | Lưu lịch sử trên máy, xếp hàng gửi | Quay lại tập tiếp |
| Quay lại tập tiếp | S03 | Buổi rời khỏi lịch sử và thành buổi dở. Giờ bắt đầu giữ nguyên | Kết thúc lại, không tạo bản trùng |
| Xong, buổi không có thay đổi | S01 | Plan không đụng tới | QC-01 |
| Xong, chỉ hôm nay | S01, không có thẻ hỏi lại | Plan không đụng tới | QC-01. Sửa plan ở S06 |
| Xong, lưu vào plan. Plan vẫn như lúc bắt đầu tập | S01 | Áp thay đổi, tăng phiên bản plan | QC-01. Sửa plan ở S06 |
| Xong, lưu vào plan. Plan đã khác lúc bắt đầu tập, do máy khác **hoặc ngay trên máy này** | H01 của [S06](S06-soan-buoi.md) | Theo lựa chọn ở H01 | QC-01 |

**Buổi này chỉ mở H01 ở dòng cuối.** Plan đã đổi mà buổi không có thay đổi, hoặc chọn Chỉ hôm nay, thì plan giữ đúng bản mới và không hỏi gì:

| Plan được thêm Ring Ab Rollout trong lúc tập. Thay đổi trong buổi | Lựa chọn | Kết quả |
|---|---|---|
| Không | Xong | Không có lựa chọn lưu plan, không H01. Plan có L-Sit Dips và Ring Ab Rollout |
| Thay L-Sit Dips bằng Ring Dips | Chỉ hôm nay | Không H01, không thẻ ở S01. Plan có L-Sit Dips và Ring Ab Rollout |
| Thay L-Sit Dips bằng Ring Dips | Lưu vào plan, Giữ cả hai | Có H01. Plan có Ring Dips và Ring Ab Rollout |

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Chưa bài nào từng tập, kể cả ở buổi khác | “Lần đầu tập các bài này, chưa có gì để so.” |
| Không có tiến bộ | “Lần này chưa có bài nào hơn lần trước.” Không nêu bài giảm |
| Plan đã bị xóa | Không hỏi lưu plan |
| Mất mạng | “Đã lưu trên máy, sẽ gửi khi có mạng.” |
| Phiên đăng nhập đã hết hạn | “Đã lưu trên máy. Đăng nhập lại ở Cài đặt để gửi.” Không chặn Xong |
| Không ghi được | QC-10, có Thử lại, không ghi “Đã lưu” |
| Máy khác xóa buổi trong lúc máy này tập tiếp | “Buổi này đã bị xóa trên thiết bị khác nên không còn trong lịch sử.” thay cho “Đã lưu”, và không còn Quay lại tập tiếp (QC-10: lệnh xóa thắng) |

## Khả năng sử dụng
QC-11. Tiêu điểm vào tên buổi khi mở, đọc “Upper 1, 100 phần trăm, 47 phút”. Chữ lớn: dòng tiến bộ xuống hàng dưới tên bài.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S08-1 | Xong 7/14 hiệp | Kết thúc | 50%, lịch sử ghi 50% |
| S08-2 | Lần trước WPU hiệp 1 là 8 rep, 8 kg | Lần này 9 rep, 8 kg | “Hiệp 1 hơn 1 rep” |
| S08-3 | WPU mục tiêu 6–8 | Ghi 11 kg, 5 rep | Không báo nặng hơn |
| S08-4 | Lần trước 11 kg, từng làm 6 rep với 8 kg | Lần này 7 rep với 8 kg | “Tốt nhất với 8 kg: 7 rep” |
| S08-5 | Thay L-Sit Dips khi xong 1/3 | Lưu vào plan | Plan có Ring Dips 3 hiệp, thứ tự giữ nguyên |
| S08-6 | Chỉ khác số rep, có bài bỏ qua | Kết thúc | Không hỏi lưu plan |
| S08-7 | Vừa chạm Kết thúc buổi | Chạm lần nữa vào cùng chỗ trong 1 giây | S08 vẫn mở |
| S08-9 | Đang tập Upper 1, đã thay L-Sit Dips bằng Ring Dips, rồi vào sửa plan thêm Ring Ab Rollout | Kết thúc, Lưu vào plan, Xong, Giữ cả hai | Hiện H01. Plan 11 bài, có Ring Dips và Ring Ab Rollout, không còn L-Sit Dips |
| S08-17 | Đang tập Upper 1, không đổi bài. Plan được thêm Ring Ab Rollout, thử trên máy này rồi thử từ máy khác | Kết thúc, Xong | Không có lựa chọn lưu plan, không H01. Plan 11 bài, có L-Sit Dips và Ring Ab Rollout |
| S08-18 | Như S08-9 | Kết thúc, để Chỉ hôm nay, Xong, đóng rồi mở lại ứng dụng | Không H01, S01 không có thẻ hỏi. Plan 11 bài, có L-Sit Dips và Ring Ab Rollout. Lịch sử có Ring Dips |
| S08-19 | iPhone mất mạng, đã lưu ở S06 Upper 1 với WPU 5 hiệp. Máy tính đã lưu Upper 1 thêm Ring Ab Rollout. iPhone đang tập, đã thay L-Sit Dips | Kết thúc, Chỉ hôm nay, có mạng lại, về S01 | H01 hiện vì lần lưu ở S06, nêu WPU 5 hiệp và Ring Ab Rollout, **không** nêu Ring Dips. Giữ cả hai thì plan vẫn có L-Sit Dips |
| S08-20 | Xong đủ mọi hiệp | Kết thúc | “Trọn vẹn cả buổi!”, 100%, có giấy màu. Bật Giảm chuyển động thì giấy màu đứng yên |
| S08-21 | Xong một nửa | Kết thúc | “Xong buổi tập!”, 50%, không có giấy màu |
| S08-11 | Thêm Ring Ab Rollout khi tập | Kết thúc, Lưu vào plan, có mạng | Lần sau Upper 1 có bài đó trên cả iPhone và máy tính |
| S08-12 | Thay L-Sit Dips khi tập | Để nguyên Chỉ hôm nay, Xong | Lịch sử có Ring Dips, plan vẫn là L-Sit Dips, S01 không hỏi lại |
| S08-13 | Đang tập Upper 1 đã đổi bài, plan bị xóa ở máy khác | Kết thúc | Không hỏi lưu plan, buổi vẫn vào lịch sử |
| S08-14 | Lần trước WPU có hai mục: 7 rep 8 kg, 11 rep 3 kg | Hôm nay cũng hai mục: 7 rep 8 kg, 12 rep 3 kg | Mục sau điền sẵn 11 rep, 3 kg. Một dòng “Hiệp 2 hơn 1 rep” |
| S08-15 | Lần trước WPU 7, 7, 6, 6 rep với 8 kg | Ghi 8 rep 8 kg, 7 rep 11 kg, 7 rep 13 kg | Hai dòng theo thứ tự: “2 hiệp nặng hơn tới 5 kg”, “Hiệp 1 hơn 1 rep” |
| S08-16 | Lịch sử trống | Ghi một hiệp rồi kết thúc | “Lần đầu tập các bài này, chưa có gì để so.” |
| S08-22 | Tuần đó đã tập một buổi. Bắt đầu một buổi tối Chủ nhật | Thứ Hai mới kết thúc | “Buổi thứ 2 trong tuần trước”. Cùng tuần thì ghi “tuần này”, cũ hơn tuần trước thì không có câu này |
| S08-10 | Quay lại tập tiếp, hoàn tác hiệp duy nhất | Kết thúc lại | Lịch sử không còn buổi đó |
| S08-8 | Quay lại tập tiếp, ghi thêm một hiệp | Kết thúc lại | Một buổi trong lịch sử |
