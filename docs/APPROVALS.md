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

### Ủy quyền lại cho Codex từ G4

**2026-12-28 · Có hiệu lực sau quyết định dừng ủy quyền ở trên.** Chủ dự án giao cho OpenAI Codex quyền review độc lập và duyệt thay từ G4, gồm từng phần G7. Giữ nguyên kết quả G1–G3. Việc giao quyền tự nó chưa duyệt thêm cổng nào.

- Claude Code triển khai, kiểm thử, sửa lỗi và bàn giao phiên bản kèm commit. Claude không tự duyệt. Codex đối chiếu yêu cầu, kiểm tra độc lập và quyết định trong phạm vi đã chốt. Không bên nào duyệt sản phẩm do chính mình triển khai.
- **Cần sửa** thì Claude sửa và bàn giao lại. **Đủ điều kiện** thì Codex ghi DUYỆT THAY, cổng, phiên bản, phạm vi, commit và liên kết báo cáo trong `docs/reviews/` vào nhật ký này. Claude được tiếp tục theo đúng phạm vi đã duyệt, không cần chủ dự án xác nhận lại. Nếu thay đổi nội dung đã duyệt, kiểm tra lại phần bị ảnh hưởng.
- Codex tự xử lý những gì có thể xác minh hoặc quyết định theo yêu cầu hiện hành. Khi thiếu thông tin chỉ chủ dự án cung cấp được, chỉ dừng phần phụ thuộc và nêu rõ việc cần xác nhận. Không suy đoán kết quả iPhone thật, cảm nhận cá nhân hay kết quả thẩm định chuyên môn.
- Giữ các ngoại lệ cần chủ dự án cho phép riêng khi thay đổi yêu cầu đã chốt ở G1, công khai ứng dụng, phát sinh chi phí, tạo tài khoản, cấp khóa hoặc có nguy cơ mất dữ liệu. Chủ dự án có thể thay đổi quyết định bất cứ lúc nào.

#### Lời của chủ dự án về việc ủy quyền cho Codex

Claude ghi lại nguyên văn từ tin nhắn chủ dự án gửi ngày 2026-12-28, để làm bằng chứng cho mục trên. Không thêm lượt duyệt nào.

> “Tôi là Product Owner và là người có quyền phê duyệt cuối cùng tại mỗi Gate.”
>
> “Không sử dụng agent nội bộ để thay thế kết luận review độc lập của Codex.”
>
> “Codex quyết định duyệt Gate thay tôi cho đến khi không quyết định được nữa mới dừng lại chờ tôi.”
>
> “Sau tối đa 3 vòng sửa và review chưa thống nhất, báo cáo cho tôi quyết định.”

Cùng tin nhắn có nhắc “quyết định tôi tự duyệt từ G4”. Cách hiểu đang áp dụng: Codex duyệt thay từ G4, chủ dự án giữ quyền quyết định cuối cùng và có thể đổi kết luận bất cứ lúc nào.

- 2026-12-28 · Codex **DUYỆT THAY** G4 v1.3 · [Phạm vi và bằng chứng](reviews/G4-v1.3-r2-2e6f281f252a.md) · [2e6f281f252a](https://github.com/BinhNguyen2504/fitness/tree/2e6f281f252a233ab987b27d6096576f27c03f6d)

- 2026-12-29 · Codex **DUYỆT THAY** G5 v1.4 · [Phạm vi và bằng chứng](reviews/G5-v1.4-r2-12849b99e304.md) · [12849b99e304](https://github.com/BinhNguyen2504/fitness/tree/12849b99e3048c79f834024c8a655d1e0f7d35fa)

- 2026-12-29 · Codex **DUYỆT THAY** G6 v1.5 · [Phạm vi và bằng chứng](reviews/G6-v1.5-r2-2f50988ef8bf.md) · [2f50988ef8bf](https://github.com/BinhNguyen2504/fitness/tree/2f50988ef8bf908ad3127245bada89d8fa3f7446)

## CR-02 v1.3

**2026-12-29 · Chủ dự án quyết định đổi hạn kiểm chứng trên iPhone** trong lúc xét G7-1 v1.0. [CR-02 v1.3](changes/CR-02-thu-iphone-that.md) thay mốc cuối G7-1 của phương án A.

> Tôi hoãn thử R4, R5 trên iPhone, chưa cần địa chỉ thử. Việc này không chặn duyệt G7-1 và các phần sau, nhưng phải thử xong trước khi tôi tập thật, muộn nhất là ở G7-7.

R4 và R5 vẫn chưa có kết quả trên iPhone. Việc đổi hạn không cấp quyền công khai hay tự động duyệt cổng. Codex xét G7-1 theo mã và 36 ca nghiệm thu.

## Nhật ký duyệt các phần G7

Mỗi phần cần kết luận riêng theo [quy trình phối hợp](COLLABORATION.md).

- 2026-12-29 · Codex **DUYỆT THAY** G7-1 v1.2 · [Phạm vi và bằng chứng](reviews/G7-1-v1.2-r3-fc4020cff281.md) · [fc4020cff281](https://github.com/BinhNguyen2504/fitness/tree/fc4020cff281470662d1d7d3f7d6ad8cb5843015)

## Địa chỉ thử trên Vercel

**2026-12-29 · Chủ dự án cho phép đưa bản chạy thử lên địa chỉ công khai của Vercel**, sớm hơn kế hoạch ở G7-7. Chủ dự án tự tạo tài khoản, nối repo và deploy. Lời nguyên văn:

> “giờ tôi muốn deploy lên vercel thì làm sao”
>
> “Ghi cho phép Vercel”

- **Phạm vi:** chỉ bản `npm run build:thu`, có Upper 1 mẫu, không có dữ liệu cá nhân, trên Vercel Hobby, 0 đồng.
- **Không gồm:** phát hành bản thật, duyệt cổng nào, phát sinh chi phí, nối Supabase hay cấp khóa.
- R4, R5 vẫn phải có kết quả trên iPhone trước khi tập thật, muộn nhất trong G7-7, theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md).

## Phát hành bản thật lần đầu

**2027-01-02 · Chủ dự án cho phép phát hành bản kết nối Supabase lên địa chỉ chính của project `fitness` trên Vercel.** Câu được hỏi: “Bạn bật `release-check` xong thì cho tôi phát hành bản thật lần đầu lên địa chỉ chính của `fitness` chứ?” Lời nguyên văn:

> “Đã bật, phát hành đi”

- **Điều kiện đã nói trước với chủ dự án:** chỉ phát hành sau khi đo thấy địa chỉ chính giữ bản cũ cho tới khi CI xanh.
- **Phạm vi:** bản `npm run build:connected`, Vercel Hobby và Supabase miễn phí, 0 đồng. Cùng đợt này chủ dự án tạo một tài khoản, tắt đăng ký mới và đồng ý chạy `photos.sql` (“Tạo kho ảnh luôn đi”, 2027-01-01).
- **Không gồm:** duyệt G7-5 đến G7-7, kết quả R4, R5, NT-23 trên iPhone, O-03, mở cho người khác dùng, và cổng phát hành v1 ở G8.

## Agent review thay Codex

**2026-12-29 · Chủ dự án giao việc review và duyệt thay cho agent độc lập do Claude tạo**, thay quyền đã giao Codex. Lời nguyên văn:

> “tôi chưa cần dùng ngay, hãy tiếp tục làm các bước theo đúng như quy trình. Tạm thời sẽ không collapse với codex để review nữa mà bạn sẽ tạo agent độc lập để review, sử dụng những quan điểm và skill của codex đã tạo. giúp tôi duyệt các gate đến khi không thể tự quyết được nữa mới dừng lại chờ tôi”

- Thay câu “Không sử dụng agent nội bộ để thay thế kết luận review độc lập của Codex” ở trên. Các bản Codex đã duyệt vẫn có hiệu lực.
- Agent làm không tự duyệt. Cách chạy ở [quy trình](COLLABORATION.md#agent-review-độc-lập-từ-2026-12-29).
- Làm đúng thứ tự trong [kế hoạch](06-delivery-plan.md). Không đưa phần 5 lên trước.
- **Vẫn chờ chủ dự án:** kết quả trên iPhone thật, thẩm định chuyên môn, thay đổi điều đã chốt ở G1, phát sinh chi phí, tạo tài khoản hoặc cấp khóa, thao tác có thể mất dữ liệu, phát hành bản thật.

- 2026-12-29 · Agent review **DUYỆT THAY** G7-2 v1.3 · [Phạm vi và bằng chứng](reviews/G7-2-v1.3-r1-0c98c81bd58b.md) · [0c98c81bd58b](https://github.com/BinhNguyen2504/fitness/tree/0c98c81bd58bd39f47383ab50006236d22f202dc)

- 2026-12-29 · Agent review **DUYỆT THAY** G7-3 v1.1 · [Phạm vi và bằng chứng](reviews/G7-3-v1.1-r2-84af4ac5aff2.md) · [84af4ac5aff2](https://github.com/BinhNguyen2504/fitness/tree/84af4ac5aff2a56294022ecd6c045be245fc95c5)

- 2027-01-01 · Agent review **DUYỆT THAY** G7-4 v1.7 · [Phạm vi và bằng chứng](reviews/G7-4-v1.7-r2-c5f1083f2560.md) · [c5f1083f2560](https://github.com/BinhNguyen2504/fitness/tree/c5f1083f2560276cb72069ee710198d20490a78a)
