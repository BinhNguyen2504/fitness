<!-- Purpose: entities, rules and permissions. Phase 3. -->
# Mô hình dữ liệu

```mermaid
erDiagram
  USER ||--o{ HABIT : owns
  HABIT ||--o{ CHECK_IN : has
```

## HABIT

| Trường | Kiểu | Bắt buộc | Ràng buộc / mặc định | Ai ghi |
|---|---|---|---|---|
| *id* | *uuid* | *có* | *khóa chính, tạo trên máy* | *app* |
| *name* | *text* | *có* | *1 đến 60 ký tự* | *người dùng* |

**Index:** … (cho truy vấn nào, dự kiến bao nhiêu dòng)

## Quyền (RLS)

Mặc định: không có quyền.

| Bảng | Vai trò | Đọc | Thêm | Sửa | Xóa | Quy tắc |
|---|---|---|---|---|---|---|
| *habit* | *người dùng* | *✓* | *✓* | *✓* | *✓* | *`user_id = auth.uid()`* |

## Xóa, thời gian, đồng bộ

- **Xóa:** {{dữ liệu con, hoàn tác bao lâu, xóa tài khoản thì mất gì}}
- **Thời gian:** {{"ngày" tính theo múi giờ nào, đổi múi giờ thì sao}}
- **Đồng bộ:** {{thay đổi nào thắng, truyền lệnh xóa thế nào}}
