# QA phần 3 (G7-3): soạn buổi và đổi bài

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Chờ review, vòng 1** |
| Ngày | 2026-12-29 |
| Căn cứ | [D06B mục 2 và 3](../06-delivery-plan.md#2-các-phần), [D06A v1.5](../06-architecture.md), [D05 v1.4](../screens/README.md): [S01](../screens/S01-tap.md), [S03](../screens/S03-dang-tap.md), [S06](../screens/S06-soan-buoi.md), [S07](../screens/S07-them-sua-bai.md), [S08](../screens/S08-ket-thuc.md), [S12](../screens/S12-cai-dat.md) |
| Mã | [app/](../../app/README.md), bản 0.3.0 |

## 1. Phạm vi

- **Yêu cầu có đủ ca ở phần này:** YC-09, YC-28.
- **38 ca:** S01-4, 7, 8, 9. S03-10, 16, 20, 22, 25, 28, 29, 30, 34. S05-5. S06-1, 3, 4, 5, 7 đến 14. S07-1 đến S07-6. S08-5, 6, 9, 12, 18. S12-2.
- **Thử trước, không tính là đạt:** nửa một máy của S02-2, S06-6, S07-8, S08-17 và đoạn đã có đủ màn hình của S07-9. Nghiệm thu trọn ở phần 4 và 5.
- **Làm được:** tạo, sửa, nhân bản, xóa buổi trên điện thoại và máy tính. Bản nháp còn lại khi đóng ứng dụng. Khi tập: thay, bỏ qua, thêm bài, đổi thứ tự, đổi số hiệp. Kết thúc thì chọn chỉ hôm nay hoặc lưu vào plan, plan đã đổi thì hỏi H01. Thêm bài tự tạo có ảnh, sửa chữ của bài có sẵn, khôi phục bản gốc. Mức tạ và dây ở Cài đặt.
- **Hình cơ thể ở S01** tô theo đúng bài trong buổi, thay ba ảnh vẽ sẵn của phần 1.

## 2. Kết quả

Linux, Node 22.24, Chromium của Playwright, bản dựng thật qua HTTP cục bộ.

| Việc | Lệnh trong `app/` | Kết quả |
|---|---|---|
| Quy tắc | `npm test` | 38/38, có 9 ca mới |
| Trộn dữ liệu, tệp sao lưu | `npm test` | 30/30 |
| **38 ca nghiệm thu của phần 3** | `npm run test:e2e` | 38/38 |
| Thử trước, tên bắt đầu bằng `Thử trước` | Như trên | 4/4 |
| Ca bổ sung của phần 3 trong `test/phan-3.mjs` | Như trên | 14/14 |
| Chạy lại phần 1 và 2 | Như trên | 141/141 |
| Thư viện, kiểu dữ liệu, dựng | `npm run build`, `npm run build:thu` | Đạt |

Lượt trọn bộ cuối: **197/197**, `JOBS=4`, khoảng 4 phút.

### Lỗi tự tìm được và đã sửa trong lúc làm

| Lỗi | Sửa |
|---|---|
| Ảnh của bài tự thêm lưu được nhưng S03, S04 không hiện | Khung hình dùng ảnh đầu, S04 hiện các ảnh còn lại |
| Hai cửa sổ xung đột lúc kết thúc: bỏ buổi của cửa sổ cũ mà câu hỏi lưu plan của nó vẫn được ghi về sau | Bỏ câu hỏi cùng buổi. Ca `Thêm: hai cửa sổ xung đột lúc kết thúc` |
| Hết chỗ khi lưu plan mà vẫn báo “Đã lưu” | Chưa ghi được thì không báo, thanh hết chỗ nói điều đó. Ca `Thêm: hết chỗ khi lưu plan` |
| Kéo thả lấy đích từ lần vẽ trước, có thể lệch một chỗ | Đích tính ngay lúc kéo |
| Màn hình 320 px: nhãn ở S06 xuống ba dòng | Bỏ thụt lề, ô số hẹp hơn |

- **Kéo thả từng hỏng 1 lần trong lượt chạy song song.** Nguyên nhân là ca kiểm thử đo vị trí khi bảng còn trượt lên. Nay chờ đúng lúc hoạt ảnh xong, chạy lại 24/24 với 8 trình duyệt cùng lúc.
- **Bước chờ không có tác dụng** trong bộ thử (P3 của review G7-2 v1.3) đã thay bằng `d.wait`.

## 3. So với mockup

Chụp bằng `node test/shots.mjs <thư mục> 3`: 390×844, 320×568, cỡ chữ 26 px, ngang 844×390, 960×700, 1440×900. Không màn hình nào cuộn ngang. Danh sách B01 sau khi thay bài có nội dung rộng hơn khung 1 px, đã bị cắt, không thấy bằng mắt.

![iPhone: S06, S07, đổi bài, thay bài, kết thúc, H01](phan-3/iphone.webp)

![Máy tính: S01 và S06](phan-3/may-tinh.webp)

## 4. Khác đặc tả hoặc mockup

- **Upper 2 hiện mặt trước, mockup vẽ mặt sau.** S01 ghi chọn mặt theo số cơ chính, Upper 2 có 3 cơ phía trước và 2 phía sau. Theo đặc tả.
- **Ô nghỉ ghi “Không”** khi không nghỉ, theo đặc tả. Mockup ghi 0.
- **Lời do phiên triển khai đặt,** vì đặc tả chưa có:
  - Hai cửa sổ trên một máy cùng sửa một plan: “Upper 1 đã được sửa trong lúc bạn soạn”, “Bản đang soạn”, “Chỉ giữ bản đang soạn”.
  - Plan bị xóa ở nơi khác khi đang soạn: tiêu đề “Buổi này đã bị xóa ở nơi khác”.
  - Báo lỗi cạnh ô, tối đa 4 ảnh, mức tạ không hợp lệ ở S12, “Chưa xóa được bài này”.
- **Tên bài lấy từ thư viện.** Chỉ dùng tên chép trong buổi khi bài đã bị xóa.

## 5. Chưa kiểm chứng

- **iPhone, Safari, PWA đã cài, VoiceOver.** Kéo thả bằng ngón tay mới thử bằng lệnh cảm ứng của Chromium. Chọn ảnh từ thư viện ảnh iPhone (HEIC) chưa thử.
- **Hai thiết bị thật:** thay đổi từ “máy khác” đang được giả lập bằng cách ghi thẳng vào kho. Phần 5 thử thật.
- **Ảnh chưa gửi đi đâu.** Mới lưu trên máy, chỗ lưu trên Supabase thuộc phần 5.
- Còn mở từ trước: R4, R5, O-01, O-02, O-03, và các điểm ở [review G7-2 v1.3](../reviews/G7-2-v1.3-r1-0c98c81bd58b.md).
