# D-DATA-01 — Nguồn dữ liệu và 3D cho 10 bài của Upper 1

| | |
|---|---|
| Mã | D-DATA-01 |
| Phiên bản | v0.4 |
| Trạng thái | **Nháp** |
| Ngày kiểm tra | 2026-12-28 |
| Liên quan | [D01](../01-product.md), [Thử nghiệm 3D](../../spikes/3d-weighted-pull-up/README.md), [Bàn giao](../HANDOFF.md) |

## 1. Kết luận

- MoveAtlas có 329 bài. Đã lưu toàn bộ một lần, tra cứu bằng [bản lưu](../../spikes/moveatlas-snapshot/README.md), chỉ quay lại trang gốc khi thiếu.
- Trong 10 bài của Upper 1: **1 khớp chính xác, 5 gần giống, 4 chưa tìm thấy**. Vì vậy không thể chỉ dựa vào MoveAtlas.
- Mô hình cơ thể có giấy phép rõ, dùng lại được nếu ghi công và chia sẻ cùng giấy phép. **Chuyển động và lời viết không thấy ghi giấy phép**, nên không sao chép.
- Trang ghi rõ phần lời và chuyển động soạn với hỗ trợ của AI, chưa qua chuyên gia thẩm định. Có thể dùng để đối chiếu, không coi là nguồn thẩm định.
- Các trang đã đọc có câu lưu ý an toàn bằng chữ, nhưng không có vùng dễ chấn thương được đánh dấu. Phần này phải tự làm (R2 trong D01).

## 2. Giấy phép theo từng loại tài nguyên

Nguồn: [trang giấy phép](https://moveatlas-3d.pages.dev/vi/nguon-giay-phep/) và [ATTRIBUTION.md](https://moveatlas-3d.pages.dev/ATTRIBUTION.md), đọc ngày 2026-12-28.

| Tài nguyên | Giấy phép ghi trên trang | Dùng trong dự án |
|---|---|---|
| Mô hình cơ thể của MoveAtlas | CC BY-SA 4.0, phái sinh từ Z-Anatomy | Được phép nếu ghi công, nêu thay đổi và giữ cùng giấy phép cho phần mô hình. ATTRIBUTION.md ghi người nhận ứng dụng hoặc mô hình được chép, sửa, chia sẻ lại phần mô hình |
| Z-Anatomy, nguồn gốc của mô hình | CC BY-SA 4.0 | Như trên. Chưa đọc trực tiếp kho nguồn |
| BodyParts3D, nguồn của phần lớn lưới | CC BY 4.0 | Được phép nếu ghi công. Chưa đọc trực tiếp nguồn |
| Ảnh thẻ dựng từ mô hình | CC BY-SA 4.0 | Được phép với điều kiện như mô hình |
| Chuyển động của từng bài | **Không thấy ghi** | Không sao chép |
| Lời hướng dẫn | **Không thấy ghi** | Không sao chép, chỉ đối chiếu rồi viết lời riêng |
| Godot Engine | MIT | Không cần dùng |
| Phông chữ Inter | SIL OFL 1.1 | Có thể dùng |

Ảnh trong ghi chú của chủ dự án chưa rõ quyền sử dụng nên không đưa vào repository.

## 3. Mức khớp của từng bài

| # | Bài trong Upper 1 | Dụng cụ | Phân loại | Trang gần nhất | Khác ở đâu |
|---|---|---|---|---|---|
| 1 | Skin The Cat | Xà hoặc vòng treo | **Chưa tìm thấy** | — | |
| 2 | Xoay vai với tạ nhẹ | Tạ đơn | **Gần giống** | [Xoay ngoài vai nằm nghiêng](https://moveatlas-3d.pages.dev/vi/bai-tap/side-lying-external-rotation/) | Trang là tư thế nằm nghiêng. Chưa rõ chủ dự án tập đứng hay nằm |
| 3 | Dang vai với tạ nhẹ | Tạ đơn | **Khớp chính xác** | [Dang tay ngang với tạ đơn](https://moveatlas-3d.pages.dev/vi/bai-tap/lateral-raise/) | |
| 4 | Đẩy vai với tạ nhẹ | Tạ đơn | **Gần giống** | [Ngồi đẩy vai với tạ đơn](https://moveatlas-3d.pages.dev/vi/bai-tap/dumbbell-shoulder-press/) | Trang là tư thế ngồi. Khớp nếu chủ dự án tập ngồi |
| 5 | Pike Push-ups | Không | **Chưa tìm thấy** | [Chống đẩy](https://moveatlas-3d.pages.dev/vi/bai-tap/push-up/) | Hông cao và hướng đẩy khác hẳn, không thay thế được |
| 6 | Tricep extension, vòng treo | Vòng treo | **Chưa tìm thấy** | [Duỗi tay sau qua đầu](https://moveatlas-3d.pages.dev/vi/bai-tap/overhead-triceps-extension/) | Trang dùng tạ đơn, thân không chịu tải |
| 7 | Weighted Pull-ups | Xà đơn, đai, tạ | **Gần giống** | [Hít xà tay sấp](https://moveatlas-3d.pages.dev/vi/bai-tap/pull-up/) | Trang không đeo tạ, chỉ nhắc đeo tạ như biến thể khó hơn |
| 8 | Archer Pull-ups | Xà đơn | **Chưa tìm thấy** | [Hít xà tay sấp](https://moveatlas-3d.pages.dev/vi/bai-tap/pull-up/) | Archer kéo lệch một bên, tay kia duỗi |
| 9 | L-Sit Dips | Xà kép | **Gần giống** | [Nhún xà kép](https://moveatlas-3d.pages.dev/vi/bai-tap/parallel-bar-dip/) | Trang không giữ chân chữ L |
| 10 | Passive Hang | Xà đơn | **Gần giống** | [Kéo xà bằng xương vai](https://moveatlas-3d.pages.dev/vi/bai-tap/scapular-pull-up/) | Trang là treo chủ động, có tư thế treo ở đầu và cuối |

### Các bài khác trong Upper 2 và Upper 3

| Bài | Phân loại | Mã trong bản lưu |
|---|---|---|
| Push up normal | **Khớp chính xác** | `push_up` |
| Bench press với tạ đơn | **Khớp chính xác** | `dumbbell_bench_press` |
| Frontal raise | **Khớp chính xác** | `front_raise` |
| Pull up normal | **Khớp chính xác** | `pull_up` |
| Ring Dips | **Gần giống**, khác dụng cụ | `parallel_bar_dip` |
| Weighted Dips | **Gần giống**, không đeo tạ | `parallel_bar_dip` |
| Hanging L-sit Flutter Kicks | **Gần giống**, khác chuyển động chân | `hanging_leg_raise` |
| Dip Bar Leg Raises | **Gần giống**, khác điểm tựa | `hanging_leg_raise` |
| Ring Ab Rollout | **Gần giống**, khác dụng cụ | `ab_wheel_rollout` |
| Tuck Front Lever Hold, Tuck Back Lever Hold, Tuck Planche Hold, Pseudo push up | **Chưa tìm thấy** | — |

Tính cả ba buổi, trong 23 bài đã rõ tên có 5 bài khớp chính xác, 10 bài gần giống và 8 bài chưa tìm thấy. MoveAtlas không có bài nào dùng vòng treo.

## 4. Nội dung nháp cho từng bài

Viết bằng lời riêng. Cột nguồn: **GC** là ghi chú của chủ dự án, **MA** là đã đối chiếu trang MoveAtlas nêu trên, **AI** là nhận định của AI chưa có nguồn. **Tất cả đều cần thẩm định trước khi đưa vào ứng dụng.**

| # | Nhóm cơ | Hai lưu ý khi tập | Vùng cần cẩn thận | Nguồn |
|---|---|---|---|---|
| 1 | Vai, bụng | Lộn chậm, có kiểm soát. Không thả rơi ở cuối | Vai khi đưa ra sau sâu, khuỷu | GC, AI |
| 2 | Nhóm xoay ngoài của vai | Khuỷu áp sườn. Không lăn thân để nâng tạ | Vai | MA |
| 3 | Vai giữa | Vai xa tai. Không vung tạ | Vai khi lên quá ngang vai | MA |
| 4 | Vai trước, vai giữa, tay sau | Siết bụng, không ưỡn lưng. Khuỷu hơi chếch ra trước | Vai, lưng dưới | MA |
| 5 | Vai trước, tay sau | Đầu chạm phía trước hai tay. Khuỷu chếch về phía chân | Vai, cổ tay | GC, AI |
| 6 | Tay sau | Thân thẳng, siết bụng. Khuỷu không bè ra ngoài | Khuỷu, vai | AI |
| 7 | Xô, cơ cánh tay, tay trước, giữa lưng | Ép vai xuống trước khi kéo. Hạ chậm, không thả rơi | Vai, khuỷu | MA, AI |
| 8 | Xô và tay trước, dồn về một bên | Tay duỗi giữ thẳng. Không xoay người | Khuỷu của tay duỗi, vai | AI |
| 9 | Tay sau, ngực, vai trước, bụng | Không hạ quá sâu. Vai xa tai, giữ chân chữ L | Phía trước vai | MA, AI |
| 10 | Cẳng tay, vùng quanh vai | Thở đều. Bước xuống, không nhảy buông | Vai | AI |

### 13 bài còn lại của Upper 2 và Upper 3

Soạn ở G7-2, nằm trong [app/src/exercises](../../app/src/exercises/). Nguồn: **AI**, chưa đối chiếu MoveAtlas vì bản lưu không có trong repository. Trong ứng dụng, mọi bài đều ghi “Nội dung chưa được người có chuyên môn thẩm định.”

| Bài | Cơ chính | Vùng cần cẩn thận | Cần xem kỹ |
|---|---|---|---|
| Tuck Front Lever Hold | Xô | Vai, khuỷu | |
| Tuck Back Lever Hold | Xô | Vai, khuỷu | Cơ chính, cách vào và ra tư thế |
| Tuck Planche Hold | Vai trước | Cổ tay, khuỷu, vai | Tải lên khuỷu và cổ tay |
| Pseudo push up | Vai trước | Cổ tay, vai | Góc đặt tay |
| Pull up normal | Xô | Vai, khuỷu | |
| Push up normal | Ngực | Vai, cổ tay | |
| Bench press | Ngực | Vai | |
| Ring Dips, Weighted Dips | Ngực | Vai, khuỷu | Độ sâu |
| Frontal raise | Vai trước | Vai | |
| Dip Bar Leg Raises, Hanging L-sit Flutter Kicks | Bụng | Vai, lưng dưới | |
| Ring Ab Rollout | Bụng | Lưng dưới, vai | Tầm lăn |

## 5. Phương án 3D

| | A. Tự dựng bằng mã | B. Mô hình giải phẫu gốc Z-Anatomy, tự làm chuyển động | C. Liên kết sang MoveAtlas |
|---|---|---|---|
| Bao phủ Upper 1 | Có thể đủ 10 bài | Có thể đủ 10 bài | 1 bài khớp, 5 bài gần giống |
| Hình thức | Đơn giản, vùng cơ khái quát | Cơ chi tiết, gần MoveAtlas hơn | Như MoveAtlas |
| Giấy phép | Của dự án | Phần mô hình phải giữ CC BY-SA 4.0 và ghi công | Không sao chép gì |
| Chi phí | 0 đồng | 0 đồng cho tài nguyên, công chuẩn bị nhiều hơn | 0 đồng |
| Đã kiểm chứng | Chạy được trên trình duyệt giả lập, chưa đo trên iPhone | Đã chuyển mô hình sang GLB 10,4 MB, có khung 80 xương, tô được từng cơ trong trình duyệt giả lập. Còn phải giảm dung lượng, tự làm chuyển động và đo trên iPhone | Rời khỏi ứng dụng, chỉ là dự phòng |

**Đề xuất:** dùng A cho bản đầu. Nếu chủ dự án xem bản thử và thấy hình quá đơn giản thì thử B với một động tác, so sánh rồi mới quyết định. Lựa chọn này chờ chủ dự án.

## 6. Còn mở

- Xoay vai: đứng hay nằm nghiêng? Đẩy vai: đứng hay ngồi?
- Skin The Cat tập trên xà hay vòng treo?
- Ai thẩm định nội dung kỹ thuật và vùng cần cẩn thận?

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v0.1 | 2026-12-28 | Bản đầu |
| v0.2 | 2026-12-28 | Lưu toàn bộ dữ liệu MoveAtlas. Thêm phân loại cho Upper 2 và Upper 3. Cập nhật phương án B |
| v0.3 | 2026-12-28 | Chuyển mô hình cơ thể sang GLB. Thêm cơ chế quay lại trang gốc khi cần |
| v0.4 | 2026-12-29 | Thêm danh sách hướng dẫn của 13 bài Upper 2 và Upper 3 |
