# Nhật ký duyệt

Nhật ký nối tiếp, chỉ thêm dòng mới, không sửa dòng cũ. Chỉ ghi khi chủ dự án xác nhận rõ cổng và phiên bản, ví dụ `Duyệt G1 v1.0`. Câu trả lời khảo sát, góp ý và việc chọn hướng thiết kế không phải là duyệt cổng.

| Ngày | Cổng | Phạm vi | Phiên bản | Lời xác nhận của chủ dự án | Bộ tệp (commit hoặc bản chụp) |
|---|---|---|---|---|---|
| 2026-12-28 | G1 | Toàn bộ D01, Nhu cầu và phạm vi sản phẩm, gồm các đề xuất [ĐX]. Còn mở, không chặn: M-07, M-12 | v1.2 | “Duyệt G1 v1.2” | Commit [`461a25d`](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md) |

Sau khi duyệt, tệp `docs/01-product.md` chỉ được đổi dòng trạng thái. Nội dung có hiệu lực là nội dung ở commit trên.

## Ủy quyền duyệt

**Từ 2026-12-28**, chủ dự án ủy quyền duyệt cho một agent review độc lập. Lời nguyên văn:

> “tạm thời tôi chưa có thời gian review kết quả, hãy dùng 1 agent khác để review thay tôi và duyệt các bước nhiều nhất có thể. Khi nào không tự quyết được nữa mới dừng lại chờ tôi.”

Cách áp dụng:

- Agent làm và agent review tách biệt. Agent làm không tự duyệt.
- Mỗi lần duyệt thay được ghi ở bảng dưới, kèm bản review trong `docs/reviews/`. Đây **không phải** lời của chủ dự án. Chủ dự án xem lại và đổi bất kỳ lúc nào.
- **Vẫn chờ chủ dự án:** công khai ứng dụng, phát sinh chi phí, thao tác có thể mất dữ liệu, tạo tài khoản hoặc cấp khóa truy cập, kết quả trên iPhone thật, thay đổi điều chủ dự án đã nói rõ ở G1.

| Ngày | Cổng | Phiên bản | Kết luận của agent review | Bản review | Bộ tệp |
|---|---|---|---|---|---|
| 2026-12-28 | G2 | v1.1 | DUYỆT, kèm ba điểm phải chốt ở G5 | [G2-v1.1](reviews/G2-v1.1.md) | Commit [`7ff91f3`](https://github.com/BinhNguyen2504/fitness/blob/7ff91f3/docs/02-ux.md) |
| 2026-12-28 | G3 | v1.1 | DUYỆT, kèm điểm phải làm ở G4 và G5 | [G3-v1.1](reviews/G3-v1.1.md) | Commit [`fb83ed2`](https://github.com/BinhNguyen2504/fitness/blob/fb83ed2/docs/03-ui.md) |

### Dừng ủy quyền

**Cùng ngày 2026-12-28**, chủ dự án quay lại và tự duyệt. Lời nguyên văn:

> “Tôi đã quay lại. Đến gate cần duyệt gần nhất thì dừng lại cho tôi biết bạn đã làm đến đâu và chờ tôi duyệt”

- Từ G4 trở đi chỉ chủ dự án duyệt. Agent review chỉ còn góp ý, không duyệt thay.
- G2 và G3 giữ kết quả duyệt thay ở bảng trên. Chủ dự án chưa tự xác nhận hai cổng này và đổi được bất kỳ lúc nào.
