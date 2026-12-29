# Thử hình cơ thể bớt giải phẫu (O-01)

Bản thử ngày 2026-12-29, chưa phải mã sản phẩm và chưa được review. Chủ dự án muốn hình vẫn thấy nhóm cơ nhưng bớt giải phẫu. Cùng ngày, chủ dự án chọn **kiểu 2**. Yêu cầu khi làm thật ở [CR-03](../../docs/changes/CR-03-hinh-co-the.md).

![Ba kiểu hình](so-sanh.webp)

| Kiểu | Cách làm | Tên lưới |
|---|---|---|
| 1. Đang dùng | `body-lite.glb`, thấy cơ và xương | |
| 2. Có da, nét cơ nhẹ | Bọc một lớp da quanh mô hình, làm mịn ít | `skinB`, tham số `7 1.2` |
| 3. Da trơn | Như trên, làm mịn nhiều | `skinA`, tham số `14 2.6` |

Lớp da dựng từ chính mô hình hiện có, nên dùng lại khung xương và các động tác. Lưới khoảng 52.000 tam giác, mô hình hiện tại 73.662. Chưa đóng gói nên chưa có dung lượng thật.

## Chưa xong

- Mới xem ảnh tĩnh ở bốn tư thế, chưa xem suốt chuyển động và chưa thử trên iPhone.
- Cơ nằm sâu gần như không ra tới mặt da: cơ trám, cơ tròn lớn, một phần cơ gấp ngón. Cần tô theo vùng, không theo từng cấu trúc.
- Da kéo giãn ở nách khi giơ tay. Bàn chân kiểu 3 còn sứt.
- Phải dựng lại mọi ảnh bài và ảnh nhóm cơ, rồi review.

## Chạy lại

Làm trên bản chép của `spikes/3d-body`, không sửa thư mục gốc. Cần Python với numpy, scipy, scikit-image và fast-simplification.

1. Trong bản chép: `npm ci`, `patch -p1 < 3d-body.patch`, chép `dump.mjs` và `skin.py` vào.
2. `node dump.mjs`, `python3 skin.py skinB 7 1.2`, `python3 skin.py skinA 14 2.6`.
3. `node tools/still.mjs` với `"style":"skin","mesh":"skinB"` và `"dpr":2` trong mỗi ảnh.

Mô hình gốc và lớp da dẫn xuất từ Z-Anatomy, giấy phép CC BY-SA 4.0, xem [3d-body](../3d-body/README.md).
