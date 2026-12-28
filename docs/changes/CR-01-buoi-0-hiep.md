# CR-01 — Buổi chưa ghi hiệp nào thì không lưu

| | |
|---|---|
| Trạng thái | Đã duyệt thay cùng G2 v1.1, ngày 2026-12-28 |
| Thay đổi | Ngoại lệ của QT-06 trong [D01 v1.2](../01-product.md) |

- **Trước:** kết thúc sớm vẫn được lưu với phần trăm thực tế.
- **Sau:** như trên, trừ buổi có 0 hiệp thì bỏ, không vào lịch sử.
- **Lý do:** bắt đầu nhầm buổi không được làm sai “lần trước”, số buổi và mục Hay bỏ. Không có kết quả nào bị mất.
- **Tác động:** S01, S03, S08, H03, H04. Kiểm thử NT-08 không đổi, thêm một ca cho 0 hiệp ở G5.
- **Nguồn của QT-06:** đề xuất của AI [ĐX], không phải lời chủ dự án.
