# G7-5 · Đồng bộ và sao lưu

v1.1 · Bàn giao vòng 1 ngày 2027-01-02, chưa duyệt · 2027-01-02 · [Kế hoạch D06B](../06-delivery-plan.md) · [D05 v1.4](../screens/README.md)

G7-5, G7-6 và G7-7 được bàn giao cùng một lượt. Tệp này ghi phần 5.

- YC-01, YC-03, YC-11, YC-21 đến YC-25, YC-29, YC-31 đến YC-34. S11, S12, H01 giữa hai máy.
- 34 ca nghiệm thu, liệt kê đủ ở dưới. Chạy lại toàn bộ ca của phần 1 đến 4.

## Cách thử

Trong `app/`: `npm ci`, rồi `node test/sync.mjs`. Cần PostgreSQL 16 trở lên ở `/usr/lib/postgresql`. Bộ thử dựng bản kết nối, chạy `supabase/schema.sql` và `supabase/photos.sql` trên Postgres thật, giả lập đăng nhập, Data API và kho ảnh. Mỗi máy là một hồ sơ Chromium riêng, bấm qua giao diện. Thêm chuỗi để lọc, ví dụ `node test/sync.mjs "S12"`.

Bản dựng thường (`npm run dev`) không có đăng nhập, giữ dữ liệu trên máy như trước.

## Đối chiếu đặc tả

| Ca | Tệp | Kiểm tra |
|---|---|---|
| S01-6 | `phan-5.mjs` | Máy kia chưa có ảnh bài tự thêm thì buổi ghi “Chưa tải xong để tập khi mất mạng”, tải được thì dòng đó mất |
| S02-2, S08-17 | `phan-5.mjs` | Máy tính thêm bài khi iPhone đang tập. Danh sách đang tập không đổi, kết thúc không hỏi, plan có 11 bài |
| S03-24 | `phan-5.mjs` | Tắt mạng, tập hết 25 hiệp có 3D. Có mạng lại thì máy tính thấy đúng một buổi 25/25 |
| S06-2 | `phan-5.mjs` | Buổi hai nhóm lưu trên máy tính, iPhone thấy đúng nhóm, thứ tự, thông số. Plan ghi thẳng vào kho, nên ca này chứng minh phần đồng bộ. Trình soạn đã thử ở phần 3 |
| S06-6, S08-19 | `phan-5.mjs` | H01 nêu đúng tên máy và đúng lần lưu. Giữ cả hai có đủ |
| S07-7, S07-11 | `phan-5.mjs` | Sửa lưu ý hoặc bài tự thêm trên máy tính. Số đã ghi và dây của buổi đang tập giữ nguyên |
| S07-8, S07-10 | `sync.mjs` | Bài tự thêm trộn theo ô. Cách tính bị chặn ở cơ sở dữ liệu, mục khác vẫn gửi |
| S08-11, S08-13 | `phan-5.mjs` | Lưu vào plan thì lần sau có trên cả hai máy. Plan đã xóa ở máy khác thì không hỏi, buổi vẫn vào lịch sử |
| S09-2 | `phan-5.mjs` | Tập xong khi mất mạng: iPhone thấy ngay, máy tính thấy sau khi gửi |
| S10-7, S10-8, S10-9 | `sync.mjs` | Hai máy sửa cùng buổi, xóa, khôi phục khi mất trả lời |
| S11-1, S11-3 | `phan-5.mjs`, `auth.mjs` | Chưa đăng nhập chỉ thấy S11 và không hỏi dữ liệu. Đã đăng nhập thì hôm sau vào thẳng S01 |
| S11-2, S11-5 | `sync.mjs` | Tài khoản khác và người chưa đăng nhập không đọc, không ghi được |
| S11-4, S11-6, S11-7 | `sync.mjs` | Phiên hết hạn vẫn tập được. Hủy về S12 còn nguyên mục chờ. Đóng hẳn khi S11 đang mở rồi mở lại thì vào đúng hiệp đang tập |
| S11-8, S11-9 | `sync.mjs` | Tài khoản khác thì không gửi dòng nào. Đứt giữa chừng thì mở lại tự gửi phần còn lại |
| S12-3, S12-7 | `phan-5.mjs` | Chặn đăng xuất khi còn mục chưa gửi. Bản sao lưu đã giữ hộ thì mở, có thay đổi mới thì chặn lại |
| S12-4, S12-5, S12-6 | `phan-5.mjs` | Nạp vào tài khoản trống thì như cũ. Nạp lần hai không thêm gì. Lấy bản trong tệp thì plan và ảnh nguyên vẹn |
| S12-8 | `phan-5.mjs` | Tệp hỏng, tệp từ bản mới hơn, tệp trái cách tính: báo đúng câu, không đổi gì |
| S12-9, S12-11 | `phan-5.mjs` | Bản nháp và câu hỏi chặn đăng xuất. Phiên hết hạn thì hộp thoại nêu Đăng nhập lại |

Ngoài 34 ca trên, bộ thử có thêm các ca về mất trả lời giữa chừng, nơi lưu bị dựng lại hoặc trống, hết chỗ lưu, hai cửa sổ, ứng dụng bản cũ gặp dữ liệu bản mới, ảnh và tệp sao lưu sai.

## Kiểm tra

| Mục | Kết quả |
|---|---|
| Quy tắc và trộn, `npm test` | 66/66 và 30/30 |
| Đồng bộ, `JOBS=4 node test/sync.mjs` | 90/90 |
| Trình duyệt phần 1 đến 4, `JOBS=4 node test/e2e.mjs` | 309/309 khi đóng milestone 5, 310/310 ở bản bàn giao vòng 1. Số mới nhất ở [QA phần 7](phan-7.md) |
| Đăng nhập, `node test/auth.mjs` | Đạt |
| Chuỗi ngẫu nhiên | `một 250 110881` và `hai 250 110882`: không sai tổng, không mất hiệp, một cửa sổ không tự chặn. Chạy trước khi chỉnh bố cục S11. Ngày 2027-01-02 chạy lại trên mã đã phát hành, `một 250 20270102` và `hai 250 20270103`, kết quả như vậy |
| Độ phủ phần quy tắc và dữ liệu | 96,7 %, mục tiêu 80 % |

Với hai cửa sổ, chuỗi ngẫu nhiên không phân biệt được chặn đúng với chặn nhầm.

Sau review vòng 1, 2027-01-02:

- **G7-5-01:** S08 đang mở mà buổi bị xóa ở nơi khác thì ghi “Buổi này đã bị xóa trên thiết bị khác nên không còn trong lịch sử.”, không còn “Đã lưu”. Lệnh xóa vẫn thắng theo QC-10.
- **G7-5-02:** S10 mà cửa sổ khác tập tiếp buổi đó thì ghi “Buổi này đang được tập tiếp ở cửa sổ khác.”
- **Giới hạn đã biết:** nếu riêng kho ảnh trên Supabase mất một tệp thì không máy nào tự nhận ra để gửi lại.

## Ảnh so với mockup

So S11 với [mockup G5](../../design/g5/v1.1/S11-dang-nhap.webp), S12 và H01 với [mockup G3 v1.1](../../design/g3/v1.1/), ở 390×844 và 1440×900. Ảnh ở [milestone 5](../05-release/milestone-5.md). Lấy lại ảnh bằng `ANH=<thư mục> node test/sync.mjs "Chụp"`.

- S11 lúc đầu lệch: tiêu đề nhỏ, nội dung dính lên đỉnh. Đã sửa cho khớp. Nút Hiện ở ô mật khẩu có trong đặc tả mà mockup không vẽ.
- S12 có mục Nghe thử, Nạp bản sao lưu, Tập khi mất mạng, Giới thiệu theo đặc tả. Mockup G3 vẽ trước khi có các mục này.

## Giới hạn

- **Trong bộ thử, đăng nhập, Data API và kho ảnh là giả lập.** Từ ngày 2027-01-02 bản kết nối chạy với project Supabase thật, đã có `photos.sql`. Phần đã thử trên đó ở [QA phần 7](phan-7.md). Chưa đăng nhập bằng tài khoản thật, chưa đồng bộ hai máy qua project thật.
- Chưa thử Safari, VoiceOver, iPhone thật, bảng chia sẻ thật của iOS.
- Nếu riêng kho ảnh mất tệp còn cơ sở dữ liệu vẫn đủ dòng thì không máy nào tự nhận ra. Máy tạo ảnh và bản sao lưu vẫn còn ảnh.
- Đang xem S10 mà cửa sổ kia mở lại buổi thì báo nhầm “đã được xóa trên thiết bị khác”. Không mất dữ liệu. D05 chưa có câu cho trường hợp này.
- Các điểm tự quyết vì đặc tả chưa nói rõ: [đồng bộ](../../.ai/state/decisions/2027-01-01-sync-engine.md), [sao lưu và ảnh](../../.ai/state/decisions/2027-01-01-backup-photos.md).
