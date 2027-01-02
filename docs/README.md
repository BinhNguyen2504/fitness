# Mục lục tài liệu

Căn cứ phát triển là phiên bản **đã duyệt có hiệu lực**. Bản nháp mới hơn chưa có hiệu lực. Quy trình đầy đủ nằm trong [MASTER-PROMPT.md](../MASTER-PROMPT.md).

| Mã | Tài liệu | Cổng | Đang soạn | Đã duyệt có hiệu lực | Thiết kế tương ứng |
|---|---|---|---|---|---|
| D01 | [Nhu cầu và phạm vi sản phẩm](01-product.md) | G1 | v1.3, chủ dự án duyệt phần thêm | [v1.2](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), 2026-12-28 | Chưa có |
| D02 | [Luồng sử dụng](02-ux.md) | G2 | v1.1, Đã duyệt thay | [G2](APPROVALS.md) | [Wireframe v1.1](../design/g2-wireframes/v1.1/) |
| D03 | [Giao diện](03-ui.md) | G3 | v1.2, chủ dự án duyệt phần đổi | [G3](APPROVALS.md) | [Mockup v1.1](../design/g3/v1.1/), [bản thử](../prototype/) |
| D04 | [Prototype](04-prototype.md) | G4 | Không có | [v1.3, Codex duyệt thay](reviews/G4-v1.3-r2-2e6f281f252a.md) | [prototype/](../prototype/) |
| D05 | [Đặc tả màn hình](screens/README.md), [truy vết](05-traceability.md) | G5 | Phần theo CR-04, CR-05 chủ dự án duyệt | [v1.4, Codex duyệt thay](reviews/G5-v1.4-r2-12849b99e304.md) | [Bổ sung v1.1](../design/g5/v1.1/) |
| D06 | [Kiến trúc](06-architecture.md), [kế hoạch](06-delivery-plan.md) | G6 | Không có | [v1.5, Codex duyệt thay](reviews/G6-v1.5-r2-2f50988ef8bf.md) | [Thử đồng bộ](../spikes/offline-sync/README.md) |
| D-DATA-01 | [Nguồn dữ liệu và 3D cho Upper 1](data/exercise-sources.md) | Theo mục 5 | v0.4, Nháp | Chưa có | [Thử nghiệm 3D](../spikes/3d-weighted-pull-up/README.md), [bản lưu MoveAtlas](../spikes/moveatlas-snapshot/README.md) |

Báo cáo QA theo phần:

- [Phần 1, G7-1 v1.2](qa/phan-1.md), [đã duyệt thay vòng 3](reviews/G7-1-v1.2-r3-fc4020cff281.md), [vòng 2](reviews/G7-1-v1.1-r2-df0c2c605557.md), [vòng 1](reviews/G7-1-v1.0-r1-3bfd455a7a5b.md). Mã ở [app/](../app/README.md)
- [Phần 2, G7-2 v1.3](qa/phan-2.md), [đã duyệt thay, vòng 1 chu kỳ thứ hai](reviews/G7-2-v1.3-r1-0c98c81bd58b.md), [v1.2 vòng 3](reviews/G7-2-v1.2-r3-cbb916cd58e0.md), [vòng 2](reviews/G7-2-v1.1-r2-05fc0f133b91.md), [vòng 1](reviews/G7-2-v1.0-r1-5172643c9b22.md)
- [Phần 3, G7-3 v1.1](qa/phan-3.md), [đã duyệt thay vòng 2](reviews/G7-3-v1.1-r2-84af4ac5aff2.md), [vòng 1](reviews/G7-3-v1.0-r1-f4ba4288914e.md)
- [Phần 4, G7-4 v1.7](qa/phan-4.md), [đã duyệt thay vòng 2 chu kỳ 3](reviews/G7-4-v1.7-r2-c5f1083f2560.md), [yêu cầu sửa vòng 1 chu kỳ 3](reviews/G7-4-v1.6-r1-c908fa6259ad.md), [chờ chủ dự án sau vòng 3 chu kỳ 2](reviews/G7-4-v1.5-r3-b624e4a49a3d.md), [yêu cầu sửa vòng 2 chu kỳ 2](reviews/G7-4-v1.4-r2-2d1aee1b0cc6.md), [yêu cầu sửa vòng 1 chu kỳ 2](reviews/G7-4-v1.3-r1-8f0ef6f2e358.md), [vòng 3 chu kỳ 1](reviews/G7-4-v1.2-r3-bc2083258030.md), [yêu cầu sửa vòng 2](reviews/G7-4-v1.1-r2-447bbee0043b.md), [vòng 1](reviews/G7-4-v1.0-r1-f72850bec07e.md)
- [Phần 5, G7-5](qa/phan-5.md), [phần 6, G7-6](qa/phan-6.md) và [phần 7, G7-7](qa/phan-7.md), [yêu cầu sửa v1.1 vòng 2](reviews/G7-5-v1.1-r2-3c23e3901d8a.md), [chờ chủ dự án sau vòng 1](reviews/G7-5-v1.0-r1-371a4c5b9da8.md). Ba phần được review cùng một lượt.

Đóng milestone: [milestone 4](05-release/milestone-4.md), [milestone 5](05-release/milestone-5.md), [milestone 6](05-release/milestone-6.md), có ảnh màn hình thật.

[Cài đặt và phát hành bản kết nối trên Vercel](05-release/vercel.md).

Tệp điều phối:

- [Tech stack và trạng thái duyệt](TECH-STACK.md)
- [CR-02 v1.4, thử âm báo và giữ sáng trên iPhone trước buổi tập thật đầu tiên](changes/CR-02-thu-iphone-that.md)
- [Bộ kỹ năng review Fitness](REVIEW-SKILLS.md)

- [Cách tách agent review độc lập](REVIEW-AGENT.md), cho Claude và Codex
- [Đề xuất kỹ năng ngoài](SKILL-PROPOSALS.md), đã cài accessibility và supabase
- [CR-04 v1.0, giao diện A, biểu đồ từng bài, chuyển động, màn hình chúc mừng](changes/CR-04-giao-dien-a.md), [ảnh đã duyệt](../design/cr-04/)
- [CR-06 v1.0, trải nghiệm trước, kiểm thử và review tổng sau cùng](changes/CR-06-trai-nghiem-truoc.md), [tiêu chí review tổng](05-release/review-criteria.md)
- [CR-07 v0.2, giao diện lần 2, **bản đề xuất chờ duyệt**](changes/CR-07-giao-dien-lan-2.md), [ảnh](../design/cr-07/)
- [CR-05 v1.0, tiếng Việt và tiếng Anh, tên bài thống nhất](changes/CR-05-hai-ngon-ngu.md)
- [CR-03 v1.0, hình cơ thể có da và nét cơ nhẹ, làm trong G7-6](changes/CR-03-hinh-co-the.md), kèm [bản thử](../spikes/3d-skin/README.md)
- [Quy trình bàn giao và review](COLLABORATION.md), [trạng thái](WORKFLOW.json), [checklist review](REVIEW-CHECKLIST.md)
- [Nhật ký duyệt](APPROVALS.md)
- [Bàn giao giữa các phiên](HANDOFF.md)

Thử nghiệm kỹ thuật:

- [3D Weighted Pull-ups](../spikes/3d-weighted-pull-up/README.md), chờ chủ dự án xem và đo trên iPhone
