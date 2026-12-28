# Bản lưu dữ liệu MoveAtlas

Tải một lần rồi tra cứu tại máy, theo yêu cầu của chủ dự án ngày 2026-12-28. Trang gốc: https://moveatlas-3d.pages.dev/

**Dữ liệu tải về không nằm trong repository này**, vì repository đang công khai còn lời viết và chuyển động của MoveAtlas không thấy ghi giấy phép. Thư mục `data/` bị Git bỏ qua. Ở đây chỉ có công cụ và [mục lục](index.json) gồm mã, tên, dụng cụ và địa chỉ của 329 bài.

## Dùng

Nếu có tệp nén bản lưu của chủ dự án, giải nén vào thư mục này để có `data/`. Nếu không, tạo lại trong khoảng hai phút:

```bash
python3 fetch.py && python3 unpack.py && python3 build.py
```

Tra cứu, không cần mạng:

```bash
python3 find.py "hít xà"
python3 find.py --show pull_up
```

Chỉ tải lại một phần khi thật sự cần, ví dụ trang gốc đã sửa bài hít xà:

```bash
python3 fetch.py --refresh pull-up
```

Lệnh trên cập nhật trang HTML và ảnh. Dữ liệu JSON lấy từ gói ứng dụng, nên khi trang gốc ra bản mới thì chạy:

```bash
python3 fetch.py --refresh app && python3 unpack.py && python3 build.py
```

## Nội dung bản lưu

| Đường dẫn trong `data/` | Nội dung |
|---|---|
| `json/index.json` | Danh sách 329 bài |
| `json/exercises/*.json` | Mỗi bài một tệp: tên, tên gọi khác, nhóm cơ, mức tham gia theo giai đoạn, lời hướng dẫn, lỗi, biến thể, an toàn, góc khớp của chuyển động. Có tiếng Việt và tiếng Anh |
| `json/muscles.json`, `json/joints.json` | 124 cơ, 29 khớp |
| `json/courses.json`, `goals.json`, `programs.json`, `symptoms.json`, `templates.json`, `frames.json` | Giáo án, mục tiêu, phục hồi, triệu chứng, buổi mẫu, cách soạn |
| `json/body-structures.json` | Danh mục cấu trúc và đoạn xương của mô hình |
| `app/models/body_web.res` | Mô hình 3D ở định dạng Godot, chưa chuyển sang định dạng khác |
| `raw/` | Trang HTML, ảnh và gói ứng dụng gốc |
| `manifest.json` | Địa chỉ, thời điểm tải và mã băm của từng tệp |

`build.py` đối chiếu JSON với trang web. Kết quả ngày 2026-12-28: đủ 329 bài, 124 cơ, 29 khớp. 10.182 câu trong phần giai đoạn và lỗi, cả hai ngôn ngữ, đều có trong JSON, trừ tiêu đề mục của trang.

## Quy tắc sử dụng

- Chỉ để đối chiếu. Không chép lời viết hay dữ liệu chuyển động vào ứng dụng hoặc repository công khai.
- Mô hình cơ thể và ảnh dựng từ mô hình: CC BY-SA 4.0, dùng được nếu ghi công và giữ cùng giấy phép.
- Nội dung gốc soạn với hỗ trợ của AI, chưa được chuyên gia thẩm định.
