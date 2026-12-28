# Thử nghiệm 3D với mô hình cơ thể giải phẫu

Mục đích: xem mô hình trong [bản lưu MoveAtlas](../moveatlas-snapshot/README.md) có đủ nhẹ và đủ đẹp để dùng trong buổi tập không. Đây là mã thử nghiệm, chưa phải sản phẩm.

## Kết quả, ngày 2026-12-28

- Mô hình giảm từ 10,4 MB còn 0,77 MB: bỏ tam giác nằm khuất bên trong, giản lược, nén meshopt. Còn 73.662 tam giác, 972 cấu trúc, tô được từng cơ.
- Sáu động tác tự soạn: Weighted Pull-ups có đai và tạ đơn, Archer Pull-ups, Passive Hang, L-Sit Dips, Pike Push-ups, Tricep extension vòng treo. Tay nắm đúng xà, sai số dưới 8 mm.
- Cơ chính tô đặc, cơ hỗ trợ tô sọc, vùng cần cẩn thận khoanh nét đứt, nên phân biệt được cả khi không thấy màu.
- **Chưa đo trên iPhone.** Động tác và vùng cần cẩn thận chưa được người có chuyên môn xem.

So với [bản hình người dựng bằng mã](../3d-weighted-pull-up/README.md), bản này chi tiết hơn và vẫn nhẹ, nên được đề xuất dùng.

## Chạy lại

Cần `body.glb` từ bản lưu, xem README của bản lưu.

```bash
npm install && npm run visible && npm run lite
```

Bảng ảnh để soát động tác:

```bash
node tools/sheet.mjs weighted-pull-up anh.png
```

## Giấy phép

`body-lite.glb` phái sinh từ Z-Anatomy, **CC BY-SA 4.0**, và giữ cùng giấy phép. Xem [ATTRIBUTION.md](ATTRIBUTION.md). Chuyển động trong `src/moves.js` do dự án tự soạn, không lấy từ MoveAtlas.
