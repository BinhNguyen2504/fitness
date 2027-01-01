<!-- Purpose: everything a developer and a tester need for one screen. Phase 3. -->
# S{{nn}}: {{tên màn hình}}

- **Stories:** US-…
- **Prototype:** `docs/02-design/prototype/index.html#s{{nn}}`
- **API:** {{operationId}}

## 1. Người dùng làm được gì ở đây

<!-- Danh sách đầy đủ. Mọi thay đổi sau này phải đối chiếu danh sách này để không làm mất chức năng. -->
- *Xem thói quen của hôm nay*
- *Đánh dấu hoàn thành, bỏ đánh dấu*

## 2. Bố cục và component

| Vùng | Component | Nội dung |
|---|---|---|

## 3. Test ID

| Phần tử | Test ID |
|---|---|
| *Nút thêm* | `habit-add-button` |
| *Một dòng thói quen* | `habit-item-{id}` |

## 4. Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | |
| Trống | |
| Bình thường | |
| Lỗi | |
| Offline | |
| Không có quyền | |

## 5. Kiểm tra dữ liệu

| Trường | Quy tắc | Khi nào | Mã thông báo |
|---|---|---|---|
| *Tên* | *1 đến 60 ký tự* | *khi rời ô và khi lưu* | *`habit.name.length`* |

## 6. Trường hợp khó

| Trường hợp | Quyết định |
|---|---|
| Lưu thất bại | |
| Dữ liệu đã đổi ở thiết bị khác | |
| Chạm nhiều lần liên tiếp | |
| Rời đi khi chưa lưu | |
| Xóa và hoàn tác | |
| Rất dài, rất nhiều, bằng 0 | |
| Ứng dụng bị đóng giữa chừng | |

## 7. Tiếp cận và sự kiện

{{Thứ tự focus, tên đọc đặc biệt, sự kiện phân tích.}}
