<!-- Purpose: structure and paths through the product. Phase 2. -->
# Cấu trúc và luồng màn hình

## Danh sách màn hình

| ID | Màn hình | Vào từ đâu | Stories |
|---|---|---|---|
| *S01* | *Hôm nay* | *mở ứng dụng* | *US-004* |

## Điều hướng

{{Thanh tab, menu, liên kết sâu.}}

## Hành trình quan trọng

### J1: {{tên}}

```mermaid
flowchart LR
  S01[S01 Hôm nay] -->|chạm nút thêm| S02[S02 Thêm thói quen]
  S02 -->|lưu| S01
  S02 -->|lưu lỗi| E1[giữ nội dung, cho thử lại] --> S02
```
