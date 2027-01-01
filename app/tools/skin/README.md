# Dựng lớp da của mô hình cơ thể

Tạo `src/assets/body-skin.glb` từ mô hình giải phẫu ở [spikes/3d-body](../../../spikes/3d-body/README.md), theo [CR-03](../../../docs/changes/CR-03-hinh-co-the.md). Khung xương giữ nguyên, chỉ thay lưới. Chỉ cần chạy khi đổi mô hình.

```bash
pip install -r requirements.txt && npm install && npm run build
```

Mất khoảng nửa phút. Sau đó chạy `node tools/images.mjs` trong `app/` để dựng lại ảnh.

Tệp tạo ra phái sinh từ Z-Anatomy, **CC BY-SA 4.0**, giữ cùng giấy phép. Xem [ghi công](../../../spikes/3d-body/ATTRIBUTION.md).
