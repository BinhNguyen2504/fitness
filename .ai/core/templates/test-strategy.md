<!-- Purpose: what is tested where. Phase 3. The general rules are in .ai/core/workflow/test-policy.md -->
# Chiến lược kiểm thử

## Hành trình quan trọng (E2E)

| ID | Hành trình | Vì sao quan trọng | Stories | Web | Mobile |
|---|---|---|---|---|---|
| *J1* | *Tạo thói quen và đánh dấu* | *lý do tồn tại của sản phẩm* | *US-001, US-004* | *✓* | *✓* |

## Logic cần unit test kỹ

| Phần | Trường hợp khó |
|---|---|
| *Tính chuỗi ngày* | *qua nửa đêm, đổi múi giờ, giờ mùa hè* |

## Dữ liệu thử

{{Cách tạo và xóa, tài khoản thử, dịch vụ giả.}}

## Không kiểm thử tự động

| Phần | Lý do | Thay bằng |
|---|---|---|
