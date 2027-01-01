<!-- Purpose: parts, boundaries and data flow, independent of the stack. Phase 3. -->
# Tổng quan kiến trúc

```mermaid
flowchart LR
  App[Ứng dụng] --> API[Backend] --> DB[(Dữ liệu)]
```

| Thành phần | Nhiệm vụ | Không làm |
|---|---|---|

## Luồng dữ liệu chính

{{2 đến 3 luồng: ghi, đọc, đồng bộ. Nêu điều xảy ra khi một bước lỗi.}}

## Dịch vụ bên ngoài

| Dịch vụ | Dùng để | Khi dịch vụ lỗi | Chi phí |
|---|---|---|---|

## Rủi ro kỹ thuật

| Rủi ro | Kiểm chứng ở milestone |
|---|---|
