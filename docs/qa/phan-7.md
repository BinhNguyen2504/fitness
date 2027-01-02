# QA phần 7 · G7-7

Mục tiêu là cài bản kết nối từ địa chỉ thật và chỉ phát hành khi CI của cùng commit đã đạt. Ca nghiệm thu theo [kế hoạch phần 7](../06-delivery-plan.md#3-ca-nghiệm-thu-theo-phần). Cách thiết lập và quay lui ở [hướng dẫn Vercel](../05-release/vercel.md).

## Kiểm tra trong repo

- Với bộ nhớ đầy, bộ tải trước giữ các tệp đã lưu và giãn lần thử tự động lên tối đa 30 phút. Khi chỉ có lỗi mạng, khoảng chờ tối đa là một phút. Khi đã có chỗ, người dùng có thể bấm **Tải ngay** để thử liền. Ca `app/test/update.test.mjs` chạy logic bộ tải trước và logic đặt lịch với bộ nhớ và giờ giả lập.
- GitHub Actions có `release-check` làm tín hiệu cho Vercel. Ca nào có E2E thì tín hiệu chờ E2E đạt. Ca nào không có E2E theo cấu hình thì tín hiệu dựa vào kết quả `check`.
- Hai bản `build:thu` và `build:connected` dựng được. Bản kết nối dùng cấu hình thử. Bộ điều kiện `release-check` qua 8 tổ hợp trạng thái, bộ lập kế hoạch E2E qua 6 tình huống trên máy.
- Địa chỉ bản thử trả HTTP 200 và có manifest `standalone`. [Bản thử](https://fitness-nine-pink.vercel.app)

## Kiểm tra trên Supabase thật, 2027-01-01

Chỉ đọc, trừ `photos.sql` chạy sau khi chủ dự án đồng ý trong chat cùng ngày.

| Mục | Kết quả |
|---|---|
| Ba bảng của `schema.sql` và quyền theo tài khoản | Có đủ, mục cảnh báo bảo mật của Supabase trống |
| Chưa đăng nhập mà đọc ba bảng | Bị từ chối cả ba |
| Bản kết nối dựng với cấu hình thật, đăng nhập bằng tài khoản không có | Tới được Supabase, hiện “Email hoặc mật khẩu chưa đúng.” Chromium, chạy từ máy thử, không phải địa chỉ thật |
| Kho ảnh `photos` | Đã tạo bằng `photos.sql`: riêng tư, tối đa 5 MB, chỉ JPEG, PNG, WebP. Thử quyền bằng hai tài khoản giả trong một giao dịch tự hủy: thêm và đọc được trong thư mục của mình, không thêm được cho người khác, không sửa được, người khác và người chưa đăng nhập không thấy gì. Chưa thử gửi ảnh từ ứng dụng |
| Tài khoản đăng nhập | Ngày 2027-01-02: có một tài khoản, đã xác nhận email, chưa đăng nhập lần nào |
| Đăng ký mới | Ngày 2027-01-02: đã tắt. Ngày 2027-01-01 còn mở |

## Kiểm tra trên Vercel thật, 2027-01-02

| Mục | Kết quả |
|---|---|
| Hai biến của bản kết nối | Đã thêm, chỉ cho Production. Dựng bản thử có và không có hai biến ra cùng một mã bản, nên bản thử không đổi |
| Chỉ phát hành khi CI xanh | **Đạt từ `c6728c6`**, nhờ bước `tools/wait-ci.mjs` ở cuối bản dựng: `release-check` đạt lúc 02:56:17 UTC, địa chỉ chính đổi lúc 02:56:46. Trước đó không đạt: ở `ba95359` (chưa bật Deployment Checks) và `edaa24f` (chủ dự án báo đã bật), địa chỉ đều đổi khi `check` còn chạy. Trường hợp CI đỏ mới thử bằng test, chưa đo trên Vercel |
| Phát hành bản kết nối lần đầu | `df33d32`, bản `tap-0.4.0-f167ac60`, `release-check` đạt rồi địa chỉ chính mới đổi, khoảng 03:03:40 UTC. Trước đó, trên cùng mã ứng dụng: trình duyệt 310/310, đồng bộ 90/90, đăng nhập đạt |
| Mở địa chỉ chính bằng Chromium | Thấy màn hình đăng nhập. Tài khoản không có thật: tới được Supabase, hiện “Email hoặc mật khẩu chưa đúng.” |
| Tải trước để dùng khi mất mạng | Đăng ký bộ tải trước bằng tay ở màn hình đăng nhập: đủ 44 tệp, mất mạng rồi mở lại vẫn thấy trang. Ứng dụng tự đăng ký bộ này sau khi đăng nhập, phần đó chưa thử trên địa chỉ thật |

## Giao diện A và hai ngôn ngữ, 2027-01-02

Theo [CR-04](../changes/CR-04-giao-dien-a.md), [CR-05](../changes/CR-05-hai-ngon-ngu.md).

| Mục | Kết quả |
|---|---|
| Trình duyệt, `JOBS=3 node test/e2e.mjs` | 324/324. 14 ca mới: S04-11, S04-12, S05-6, S05-7, S12-12, S12-13 ở 390 và 320 px, chuyển động, câu báo ở S08 và S10, chữ người dùng tự gõ. Kỳ vọng của ca cũ chỉ đổi theo tên bài mới, thứ tự xếp theo tên và bố cục mới |
| Đồng bộ, `JOBS=3 node test/sync.mjs` | 90/90 |
| Đăng nhập, `node test/auth.mjs` | Đạt, gồm S11-10 |
| `npm test` | 89/89 và trộn 30/30. `i18n.test.ts` báo hỏng nếu còn câu nào chưa qua hàm dịch hoặc thiếu bản tiếng Anh |
| Chuỗi ngẫu nhiên | `một 250 20270120` và `hai 250 20270121` |

- Ảnh tiếng Anh ở 390 và 320 px đã xem từng màn. Hàng ngôn ngữ tràn ở 320 px, tên phụ đè lên tên bài, nút Xong ở S08 chưa dịch: đã sửa.
- Tên tiếng Việt dài hơn đẩy nút chính khỏi màn 320×568. Ca G7-1-02 bắt được, đã sửa.
- **Chưa kiểm chứng:** bản dịch và tên bài tiếng Việt chưa có người đọc lại. Chưa nghe VoiceOver ở hai ngôn ngữ. Chuyển động mới xem trên Chromium.
- **E2E trên GitHub (G7-7-02):** lần gần nhất vẫn là 01/01/2027, vì giai đoạn 5 chỉ chạy E2E trên máy. Chạy lại cho bản sẽ dùng để tập thật.

## Nghiệm thu trên địa chỉ thật

| Ca | Cần kiểm tra | Kết quả |
|---|---|---|
| S03-24 | Cài ứng dụng, tập ngoại tuyến, sau đó mở lại mạng và thấy đúng một buổi đủ hiệp trên máy thứ hai | Chờ chủ dự án thử trên iPhone và máy thứ hai |
| S11-1 | Máy mới vào màn hình đăng nhập và sau đăng nhập vào được màn hình chính | Màn hình đăng nhập đạt trên Chromium. Chờ chủ dự án đăng nhập |
| S11-2, S11-5 | Tài khoản khác và máy chưa đăng nhập chỉ có quyền theo đặc tả | Chờ kiểm chứng trên Supabase thật với tài khoản thử |
| S12-10 | Có bản mới giữa buổi, bản cũ vẫn dùng được đến cuối buổi, lần mở phù hợp sau đó có bản mới và giữ đủ hiệp | Chờ hai bản phát hành để so |
| R4, R5, NT-23 | Âm báo khi đang nghe nhạc, giữ sáng và đọc tên bài, hiệp, đồng hồ từ vị trí tập | Chờ chủ dự án thử trên iPhone đã cài PWA |
| O-03 | Thẩm định kỹ thuật động tác và vùng cẩn thận | Chờ người có chuyên môn |

Ngày 2027-01-02 `app/vercel.json` chuyển sang `build:connected` theo lời cho phép của chủ dự án ([HANDOFF](../HANDOFF.md#chủ-dự-án-cho-phép-phát-hành-bản-thật-lần-đầu)). G7-5 đến G7-7 bàn giao review chung sau khi G7-7 đã dựng xong.
