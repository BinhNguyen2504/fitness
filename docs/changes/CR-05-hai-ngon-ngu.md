# CR-05 — Tiếng Việt và tiếng Anh, tên bài thống nhất

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Chủ dự án yêu cầu và duyệt ngày 02/01/2027**. Tên bài tiếng Việt là đề xuất, chủ dự án sửa được |
| Phạm vi | Thêm YC-35. Mọi chữ trên màn hình, tên và hướng dẫn của 24 bài có sẵn. Không đổi cấu trúc dữ liệu |

## Lời chủ dự án

> “1. đa ngôn ngữ
> 2. thống nhất tên các bài tập theo ngôn ngữ đang chọn, hiện tại đang anh việt lẫn lộn”

Sau khi xem [ảnh](../../design/cr-04/6-cai-dat.webp): “Duyệt, làm luôn”.

## Quyết định

- **Hai ngôn ngữ:** tiếng Việt và tiếng Anh. Mặc định tiếng Việt, không đoán theo trình duyệt.
- **Chọn ở** đầu S12 và ở S11. Đổi là có hiệu lực ngay. Nhớ theo từng máy, không đồng bộ, còn nguyên sau khi đăng xuất.
- **Tên bài:** mỗi ngôn ngữ một tên. Tên của ngôn ngữ kia hiện nhỏ dưới tên bài ở S04. Ô tìm nhận cả hai tên, và sáu tên cũ khác hẳn tên mới (Đẩy vai, Dang vai, Xoay vai, Frontal raise, Tricep extension, Pseudo push up), để người đã quen vẫn tìm ra.
- **Chữ người dùng tự viết giữ nguyên:** tên buổi, tên nhóm tự đặt, bài tự thêm, hướng dẫn đã sửa.
- **Dữ liệu không đổi.** Mã trong kho vẫn là chữ cũ (“giây”, “mỗi tay”, “Lưng”). Chỉ phần hiện ra được dịch. Lịch sử cũ hiện tên theo ngôn ngữ đang chọn, nhận ra bài bằng mã bài.
- **Tên nhóm mẫu** Warm up, Push up, Pull up, Core, Bài tập, Nhóm mới được dịch khi hiện.
- **Số và ngày:** tiếng Việt “2,5 kg”, “23/12”. Tiếng Anh “2.5 kg”, “23 Dec”, để không lẫn ngày với tháng. Tuần bắt đầu từ thứ Hai ở cả hai.

Tên trong [đặc tả màn hình](../screens/README.md), D01, D02 và các báo cáo cũ giữ như lúc viết. Bảng dưới cho biết tên mới tương ứng.

| Mã | Tiếng Việt | Tiếng Anh |
|---|---|---|
| `ab-rollout` | Lăn bụng với vòng | Ring Ab Rollout |
| `apu` | Hít xà cung thủ | Archer Pull-ups |
| `back-lever` | Treo ngang sấp, co gối | Tuck Back Lever Hold |
| `bench` | Nằm đẩy ngực | Bench Press |
| `dang-vai` | Dang tay ngang vai | Lateral Raise |
| `day-vai` | Đẩy tạ qua đầu | Shoulder Press |
| `flutter` | Treo chữ L đạp chân | Hanging L-Sit Flutter Kicks |
| `front-lever` | Treo ngang ngửa, co gối | Tuck Front Lever Hold |
| `front-raise` | Nâng tạ trước mặt | Front Raise |
| `hang` | Treo xà thả lỏng | Passive Hang |
| `leg-raise` | Nâng chân trên xà kép | Dip Bar Leg Raises |
| `lsit` | Nhúng xà kép chữ L | L-Sit Dips |
| `pike` | Chống đẩy chữ V ngược | Pike Push-ups |
| `planche` | Chống nâng người, co gối | Tuck Planche Hold |
| `pseudo` | Chống đẩy đổ trước | Pseudo Planche Push-ups |
| `pull-up` | Hít xà | Pull-ups |
| `push-up` | Chống đẩy | Push-ups |
| `ring-dips` | Nhúng vòng treo | Ring Dips |
| `ring-skin-the-cat` | Lộn vai trên vòng | Ring Skin the Cat |
| `skin-the-cat` | Lộn vai trên xà | Skin the Cat |
| `tricep-ring` | Duỗi tay sau với vòng | Ring Triceps Extension |
| `w-dips` | Nhúng xà kép đeo tạ | Weighted Dips |
| `wpu` | Hít xà đeo tạ | Weighted Pull-ups |
| `xoay-vai` | Xoay ngoài khớp vai | External Rotation |

## Cách làm

- Khóa của bản dịch là chính câu tiếng Việt, có chỗ trống đánh số. Câu gốc đọc được ngay trong mã và không thể thiếu tiếng Việt. Khác với gợi ý đặt khóa theo vị trí của kỹ năng `plan-i18n`, vì ứng dụng đã có hơn 700 câu viết sẵn và chỉ thêm một ngôn ngữ.
- Câu có số nhiều trong tiếng Anh viết đủ dạng một và nhiều.
- Người viết bản dịch là AI. Chưa có người đọc lại.
- Kiểm tự động: `app/test/i18n.test.ts` (mục 1, 3), `app/test/phan-8.mjs` (mục 2, 4, 6), `app/test/auth.mjs` (S11-10). Mục 5 mới kiểm thuộc tính `lang`, chưa nghe bằng VoiceOver.

## Phải đạt

1. Test tự động lấy mọi câu tiếng Việt trong mã và báo lỗi nếu câu nào chưa qua hàm dịch hoặc thiếu bản tiếng Anh.
2. Đi hết các màn hình bằng tiếng Anh không còn chữ tiếng Việt, trừ chữ người dùng tự viết và tên bài bằng ngôn ngữ kia.
3. 24 bài có đủ tên và hướng dẫn ở cả hai ngôn ngữ, lưu ý khi tập tối đa 32 ký tự.
4. Đổi ngôn ngữ giữa buổi tập không mất hiệp, không đổi đồng hồ nghỉ.
5. Trình đọc màn hình đọc đúng giọng: thuộc tính ngôn ngữ của trang đổi theo.
6. Chữ tiếng Anh không tràn ở 320 px.
