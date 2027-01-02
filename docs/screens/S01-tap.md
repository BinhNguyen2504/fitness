# S01 — Tập

## Nhận diện
| | |
|---|---|
| Phiên bản, trạng thái | v1.5, phần trên đã duyệt thay, phần theo CR-04, CR-05 chủ dự án duyệt ngày 02/01/2027 |
| Mục đích | Biết ngay hôm nay tập gì, chọn buổi trong một chạm |
| Yêu cầu | YC-01, YC-02, YC-12, YC-25, YC-31, LS-01 |
| Mockup | [Chọn buổi](../../design/g3/v1.1/S01-chon-buoi.webp), [buổi dở](../../design/g3/v1.1/S01-buoi-do.webp), [nhiều buổi](../../design/g3/v1.1/S01-nhieu-buoi.webp), [trống](../../design/g3/v1.1/S01-trong.webp), [máy tính](../../design/g3/v1.1/D-S01.webp), [H02](../../design/g3/v1.1/H02-xoa-buoi.webp), [H03](../../design/g3/v1.1/H03-buoi-cu.webp) |
| Trong bản thử | Màn hình đầu tiên |

## Điều hướng
- **Vào:** mở ứng dụng khi đã đăng nhập và không có buổi dở, thẻ Tập, Ra ngoài từ S03, Xong ở S08. Có buổi dở thì ứng dụng mở thẳng S03.
- **Đi:** chạm buổi → S02. Tập tiếp → S03. Tạo buổi mới → S06. Cài đặt → S12. Trên máy tính, Sửa → S06.
- **Giữ:** vị trí cuộn.

## Bố cục
**Từ [CR-04](../changes/CR-04-giao-dien-a.md):** dưới tiêu đề là dải bảy ngày của tuần này, từ thứ Hai, ngày đã tập có màu của buổi và dấu tích. Mỗi buổi là một thẻ lớn có màu và hình của buổi. Chưa có buổi nào thì có hình, một câu và nút Tạo buổi mới. Xem [ảnh](../../design/cr-04/1-tap.webp). Phần dưới đây giữ nguyên.

1. Tiêu đề “Hôm nay tập gì?” và Cài đặt (máy tính: Tạo buổi mới).
2. Thẻ “Đang tập dở”, nếu có.
3. Thẻ hỏi lưu plan còn chờ. Nhiều buổi cùng chờ thì mỗi buổi một thẻ, buổi cũ đứng trên.
4. Thẻ bản nháp của buổi mới, nếu có.
5. Danh sách buổi theo thứ tự tạo. Mỗi dòng: hình cơ thể tô nhóm cơ của buổi, tên, số bài và số hiệp, lần gần nhất.
6. Tạo buổi mới.

iPhone một cột, thẻ dưới cùng cố định. Máy tính nhiều cột từ 330 px, dưới mỗi buổi có Sửa, Nhân bản, Xóa.

## Thành phần
| Thành phần | Nhãn, giá trị | Điều kiện |
|---|---|---|
| Hình buổi | Gộp cơ chính của mọi bài trong buổi thành cơ chính, còn lại là hỗ trợ. Mặt trước hoặc sau tùy bên nào có nhiều cơ chính hơn | Buổi chỉ có bài tự thêm: ảnh của bài đầu, không có thì để trống |
| Dòng số | “10 bài, 25 hiệp” | |
| Lần gần nhất | “Lần gần nhất 23/12”, “hôm nay”, “Chưa tập lần nào” | Tính theo buổi đã kết thúc |
| Chưa sẵn sàng khi mất mạng | “Chưa tải xong để tập khi mất mạng” | Khi thiếu mã ứng dụng, mô hình hoặc ảnh của buổi trong bộ nhớ máy. Tự tải khi có mạng, xong thì dòng này mất |
| Thẻ dở | “Đang tập dở Upper 1”, “15/25 hiệp, 60%”, vạch tiến độ, Tập tiếp | Có buổi dở |
| Thẻ bản nháp | “Có buổi mới đang soạn dở”, Soạn tiếp, Bỏ bản dở | Có nháp của buổi **chưa từng lưu**. Mỗi máy giữ tối đa một nháp loại này, chạm Tạo buổi mới khi đang có thì cũng hỏi hai lựa chọn đó |
| Thẻ hỏi plan | “Upper 1 hôm nay có thay đổi”, danh sách thay đổi, Chỉ hôm nay, Lưu vào plan | Buổi có thay đổi kết thúc mà chưa trả lời (A3). Chỉ có trên máy đã tập buổi đó |

## Tương tác
| Hành động | Điều kiện | Phản hồi | Dữ liệu | Hoàn tác, lặp |
|---|---|---|---|---|
| Chạm buổi | Luôn được | Mở S02 | Không đổi | |
| Tập tiếp | Có buổi dở | Mở S03 đúng bài, đúng hiệp, đồng hồ còn chạy | Không đổi | |
| Chỉ hôm nay | Thẻ hỏi plan | Thẻ mất, không mở H01 kể cả khi plan đã đổi ở nơi khác | Xóa câu hỏi, plan không đụng tới | Không hoàn tác, sửa plan ở S06 |
| Lưu vào plan | Thẻ hỏi plan | Thẻ mất, “Đã lưu thay đổi vào Upper 1.” | Plan nhận thay đổi, tăng phiên bản. Plan đã đổi ở nơi khác thì mở H01 | Như trên |
| Nhân bản | Máy tính | Bản sao đứng cuối, tên thêm “bản sao” | Tạo plan mới | Xóa |
| Xóa | Máy tính, hoặc cuối S06 trên iPhone | Mở H02 | Chọn Xóa: bỏ plan, lịch sử giữ nguyên | Không hoàn tác |

Xóa buổi thì thẻ hỏi plan của buổi đó cũng mất, kể cả khi buổi bị xóa từ máy khác.

**H02:** “Xóa Upper 2?”, “Buổi này không còn trong danh sách. Lịch sử đã tập vẫn giữ.” Giữ lại, Xóa.

**H03** hiện trên S03 khi mở ứng dụng, hoặc quay lại ứng dụng từ nền, mà buổi dở bắt đầu quá 12 giờ: “Buổi này bắt đầu đã lâu”, “Upper 1 đã xong 15/25 hiệp.” Tập tiếp, hoặc “Kết thúc, lưu ở 60%”. Chưa ghi hiệp nào thì nút là “Bỏ buổi”. Kết thúc kiểu này lấy giờ của hiệp cuối làm giờ kết thúc rồi mở S08. Bỏ buổi thì về S01 như CR-01. Chọn Tập tiếp thì không hỏi lại buổi đó trong 12 giờ kế tiếp.

## Trạng thái
| Trạng thái | Hiện |
|---|---|
| Chưa có buổi | “Chưa có buổi tập nào. Tạo buổi đầu tiên, đặt tên và chọn bài.” và Tạo buổi mới |
| Lần đầu trên máy này, đang tải plan | Khung tiêu đề và “Đang lấy các buổi của bạn” |
| Lần đầu mà không có mạng | “Cần có mạng cho lần đầu trên máy này.” và Thử lại |
| Mất mạng, đã có dữ liệu | Không báo gì, dùng bình thường |
| Nhiều thẻ cùng lúc | Theo thứ tự ở Bố cục: buổi dở, hỏi plan, bản nháp |

## Khả năng sử dụng
QC-11. Cả dòng buổi là một nút, đọc “Upper 1, 10 bài, 25 hiệp, lần gần nhất 23/12”. Hình là trang trí. Chữ lớn: hình giữ nguyên bề ngang, tên được xuống dòng.

## Nghiệm thu
| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| S01-1 | Ba buổi Upper 1, 2, 3 | Mở ứng dụng | Thấy cả ba với số bài, số hiệp, lần gần nhất đúng |
| S01-2 | Đang dở Upper 1, 15/25 hiệp | Ra ngoài rồi chạm Tập tiếp | Về đúng bài, hiệp, đồng hồ |
| S01-3 | Buổi dở bắt đầu 13 giờ trước, hiệp cuối ghi sau 40 phút | Mở ứng dụng, chọn Kết thúc | Lịch sử ghi 40 phút, không phải 13 giờ |
| S01-8 | Ba buổi, Upper 2 đã tập bốn lần | Xóa Upper 2, chọn Giữ lại, rồi xóa lại và chọn Xóa | Lần đầu không đổi gì. Lần sau còn hai buổi, lịch sử vẫn đủ bốn lần tập Upper 2 |
| S01-9 | Máy tính, Upper 1 | Nhân bản, đổi số hiệp WPU ở bản sao thành 5 | “Upper 1 bản sao” đứng cuối danh sách. Upper 1 vẫn 4 hiệp |
| S01-4 | Đổi bài ở Upper 1, bắt đầu Upper 2 qua H04 | Ra ngoài về S01 | Có thẻ hỏi plan của Upper 1. Lưu thì plan đổi, không lưu thì giữ nguyên |
| S01-7 | Hai buổi đã đổi bài, chưa trả lời | Về S01, Lưu vào plan ở thẻ đầu | Plan đầu đổi, thẻ thứ hai còn nguyên |
| S01-5 | Đã mở ứng dụng khi có mạng | Tắt mạng, mở lại | Danh sách như cũ, không có lỗi |
| S01-6 | Plan có ảnh của bài tự thêm chưa tải về | Mở S01 khi mất mạng | Buổi đó ghi “Chưa tải xong để tập khi mất mạng” |
| S01-10 | Có buổi để tập, chưa tập lần nào | Mở S01 | Vẫn có dải bảy ngày, chưa ngày nào có màu. Chưa có buổi nào và chưa có lịch sử thì không có dải |
