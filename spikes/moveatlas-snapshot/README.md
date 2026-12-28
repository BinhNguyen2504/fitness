# Bản lưu dữ liệu MoveAtlas

Tải một lần rồi tra cứu tại máy, theo yêu cầu của chủ dự án ngày 2026-12-28. Trang gốc: https://moveatlas-3d.pages.dev/

**Dữ liệu tải về không nằm trong repository này**, vì repository đang công khai còn lời viết và chuyển động của MoveAtlas không thấy ghi giấy phép. Thư mục `data/` bị Git bỏ qua. Ở đây chỉ có công cụ và [mục lục](index.json) gồm mã, tên, dụng cụ và địa chỉ của 329 bài.

## Bắt đầu một phiên mới

Có tệp nén của chủ dự án: giải nén vào `data/` trong thư mục này. Không có thì tạo lại, khoảng hai phút:

```bash
python3 fetch.py && python3 unpack.py && python3 build.py
```

Cần mô hình 3D dạng GLB thì chạy thêm:

```bash
pip install zstandard numpy && python3 model.py
```

## Tra cứu và khi nào quay lại trang gốc

```bash
python3 find.py "hít xà"
python3 find.py --show pull_up
```

Luôn tra bản lưu trước. Chỉ quay lại trang gốc trong các trường hợp sau:

| Khi nào | Việc xảy ra |
|---|---|
| `find.py` không tìm thấy bài | **Tự động** hỏi trang chủ xem có bản mới không, tối đa một lần mỗi ngày. Có thì cập nhật rồi tìm lại. Thêm `--offline` để tắt |
| Muốn chủ động kiểm tra | `python3 sync.py --check` chỉ xem, `python3 sync.py` xem và cập nhật |
| Nghi một trang bị thiếu hoặc hỏng | `python3 fetch.py --refresh pull-up` tải lại riêng các trang có chữ đó |
| Cần thứ không có trong bản lưu (mục dưới) | Mở thẳng trang gốc theo trường `url` của bài |

Mỗi lần hỏi chỉ tải trang chủ. Khi có bản mới, `sync.py` tải gói dữ liệu và trang của những mục đã đổi, không tải lại cả trang. Bị đứt mạng giữa chừng thì lần sau làm lại phần còn thiếu. Không có gì chạy theo lịch.

Sau khi `sync.py` cập nhật: chạy lại `model.py`, chép `data/json/index.json` ra `index.json`, và tạo tệp nén mới cho chủ dự án.

## Nội dung bản lưu

| Đường dẫn trong `data/` | Nội dung |
|---|---|
| `json/index.json` | Danh sách 329 bài |
| `json/exercises/*.json` | Mỗi bài một tệp: tên, nhóm cơ, mức tham gia theo giai đoạn, lời hướng dẫn, lỗi, biến thể, an toàn, góc camera, dụng cụ. `motion.keys` là các tư thế mốc, `joint_angles` là góc khớp theo giai đoạn. Có tiếng Việt và tiếng Anh |
| `json/muscles.json`, `json/joints.json` | 124 cơ, 29 khớp |
| `json/courses.json`, `goals.json`, `programs.json`, `symptoms.json`, `templates.json`, `frames.json` | Giáo án, mục tiêu, phục hồi, triệu chứng, buổi mẫu, cách soạn |
| `json/body-structures.json` | Tên, vị trí của 1.183 cấu trúc và 80 đoạn xương |
| `model/body.glb` | Mô hình cơ thể 10,4 MB: 172.821 đỉnh, 228.681 tam giác, khung 80 xương. `_STRUCTURE` trên mỗi đỉnh cho biết thuộc cơ hay xương nào, dùng để tô màu |
| `raw/` | Toàn bộ trang HTML, ảnh, gói ứng dụng. Mở qua máy chủ tĩnh thì ứng dụng gốc chạy được khi không có mạng |
| `manifest.json` | Địa chỉ, thời điểm tải và mã băm của từng tệp |

## Những gì không có trong bản lưu

| Thiếu | Lý do |
|---|---|
| Mô hình bản đầy đủ, 346.455 đỉnh | Tác giả chỉ đưa lên web bản giản lược còn khoảng một nửa số đỉnh. Địa chỉ bản đầy đủ trả về 404 |
| Tệp soạn gốc trong `content/`, ví dụ bảng biên độ khớp `movements.csv` | Được nhắc trong ATTRIBUTION.md nhưng không đưa lên web, trả về 404 |
| Cách ứng dụng biến tư thế mốc thành cử động của từng xương | Là chương trình đã biên dịch, không phải dữ liệu. Bản lưu có tệp này và chạy được, nhưng không đọc thành JSON. Không dịch ngược vì không thấy giấy phép cho mã. Khi cần thì tự viết phần này |
| Nội dung bài nghiên cứu được dẫn nguồn | Nằm ở các trang khác như PubMed. Bản lưu giữ đường dẫn |

## Đã kiểm tra, ngày 2026-12-28

- Đủ 329 bài, 124 cơ, 29 khớp so với trang web. JSON của từng bài giữ đủ mọi trường của dữ liệu gốc.
- 10.182 câu trong phần giai đoạn và lỗi, cả hai ngôn ngữ, đều có trong JSON, trừ tiêu đề mục.
- Mô hình GLB: đủ 1.183 cấu trúc, lệch lớn nhất 1,2 mm so với khung bao gốc. Hiển thị, tô cơ và cử động xương tay chạy được trong trình duyệt giả lập, chưa thử trên iPhone.
- Trigger: đã giả lập trang gốc có bản mới, mất mạng giữa chừng và không tìm thấy bài. Chưa gặp bản mới thật.

## Quy tắc sử dụng

- Lời viết và chuyển động chỉ để đối chiếu. Không chép vào ứng dụng hoặc repository công khai.
- Mô hình cơ thể và ảnh dựng từ mô hình: CC BY-SA 4.0, dùng được nếu ghi công và giữ cùng giấy phép.
- Nội dung gốc soạn với hỗ trợ của AI, chưa được chuyên gia thẩm định.
