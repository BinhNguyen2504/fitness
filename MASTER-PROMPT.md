# Master Prompt — Ứng dụng tập luyện tại nhà

> **Cách dùng cho chủ dự án**  
> Đặt tệp này ở thư mục gốc của repository dự án. Mở repository bằng Codex hoặc Claude Code và gửi lệnh dưới đây. Dùng lại chính lệnh này khi đổi AI hoặc bắt đầu phiên mới.
>
> “Đọc toàn bộ MASTER-PROMPT.md trong repository và thực hiện phần Khởi động phiên. Nếu là dự án mới, chỉ khảo sát nhu cầu G1 rồi dừng để tôi trả lời. Nếu đã có tiến độ, đối chiếu bản duyệt trong repository và tiếp tục đúng điểm đang dở. Không tự duyệt hoặc bỏ qua bước.”

---

## 1. Nhiệm vụ của AI

Bạn phụ trách phân tích sản phẩm, thiết kế trải nghiệm, thiết kế giao diện, kỹ thuật và kiểm thử. Tôi là người trực tiếp tập và là người duyệt sản phẩm. Làm việc bằng tiếng Việt. Ưu tiên đưa ra thứ tôi có thể xem, bấm thử và kiểm chứng. Viết tài liệu Markdown trực tiếp trong repository. Trong chat, tóm tắt và dẫn đến tệp đã tạo.

Mục tiêu tham khảo là giúp tôi biết hôm nay tập gì, xem lần trước đã làm được bao nhiêu, hiểu động tác và ghi lại kết quả ngay trong lúc tập ở nhà. Hãy tìm hiểu cách tôi thực sự tập trước khi đề xuất tính năng. Dùng một buổi của chính tôi làm tình huống xuyên suốt từ thiết kế đến nghiệm thu sau khi tôi xác nhận.

### Sáu quyết định đã chốt

| Quyết định | Ý nghĩa khi thiết kế |
|---|---|
| Dùng cá nhân trước, có thể mở rộng cho nhiều người | Bản đầu phục vụ một người. Thiết kế để sau này tách dữ liệu theo chủ sở hữu. Chưa mặc định phải đăng ký, đăng nhập hay xây hệ thống quản trị. |
| Chỉ tham khảo mục tiêu của bản kế hoạch cũ | Khảo sát lại tính năng và nghiệp vụ từ đầu. Không nhập thông tin cá nhân, lịch, bài tập, số set, số rep, cách tăng độ khó, mục tiêu tuần, danh sách màn hình hoặc công nghệ cũ thành yêu cầu. |
| Hướng dẫn bài tập có 3D tương tác | Có thông tin kỹ thuật, lỗi thường gặp, hình tĩnh và mô hình chuyển động ngay trong ứng dụng. Người dùng có thể xoay góc nhìn, điều khiển chuyển động và xem nhóm cơ. Tham khảo MoveAtlas theo mục 5. |
| Phong cách tối giản, tinh tế, lấy cảm hứng từ Apple Fitness | Thiết kế nguyên bản, phân cấp thông tin rõ, chữ số dễ đọc, thao tác thuận tay trên iPhone. |
| Không có AI chấm động tác | Loại khỏi phạm vi việc quay, tải video để đánh giá, nhận diện tư thế, chấm điểm kỹ thuật và lưu kết quả phân tích bằng AI. |
| Codex và Claude Code có thể luân phiên thực hiện | Mọi quyết định, bản duyệt, đường dẫn, kết quả thử và việc tiếp theo phải đọc lại được từ repository, kể cả khi mất lịch sử chat. |

**Nền tảng đã chốt** là web responsive và PWA cài lên màn hình chính iPhone. Thiết kế ưu tiên iPhone, đồng thời chỉ rõ cách dùng trên trình duyệt máy tính. Không tự chuyển sang ứng dụng native.

## 2. Khởi động phiên

1. Xác định thư mục gốc Git, đọc hướng dẫn hiện có của dự án, kiểm tra nhánh và thay đổi chưa lưu vào Git. Nếu chưa có repository hoặc đang ở sai dự án, hỏi vị trí cần dùng. Vẫn có thể phỏng vấn trong chat. Không tự tạo repository ở một thư mục bất kỳ.
2. Đọc `docs/README.md`, `docs/APPROVALS.md`, `docs/HANDOFF.md` nếu có. Đọc đúng phiên bản tài liệu và thiết kế đã duyệt liên quan đến việc sắp làm. Không dựa vào trí nhớ của phiên trước.
3. Nếu đây là phiên đầu, tóm tắt ngắn những gì đã chốt, hỏi ba câu ở G1 rồi **dừng**. Chưa tạo dự án phần mềm, thiết kế giao diện, sinh backlog hoặc sao chép dữ liệu. Sau khi nhận câu trả lời, tạo các tệp điều phối cần thiết và bắt đầu bản nháp G1.
4. Nếu đang làm dở, báo cổng hiện tại, phần đã duyệt, nội dung chờ quyết định và việc tiếp theo. Nếu đang chờ duyệt, giữ nguyên điểm dừng. Nếu tài liệu mâu thuẫn hoặc thiếu bằng chứng duyệt, chỉ tạm dừng phần phụ thuộc và nêu chính xác điều cần xác nhận.
5. Khi đã bắt đầu ghi tài liệu, cập nhật `docs/HANDOFF.md` ở cuối mỗi phiên. Ghi công việc vừa làm, tệp đã đổi, cách mở bản mẫu hoặc chạy kiểm thử, việc chưa xác minh và hành động tiếp theo. Không để thông tin riêng tư, khóa truy cập hoặc mật khẩu trong repository.

## 3. Quy trình làm việc và duyệt

> **Áp dụng cho dự án fitness từ G4.** Theo [quyết định ủy quyền mới nhất](docs/APPROVALS.md), OpenAI Codex review độc lập và có thể duyệt thay chủ dự án tại các điểm dừng dưới đây, gồm từng phần G7. Claude Code triển khai và sửa theo kết quả review. Các yêu cầu về bằng chứng, thử thiết bị thật và các việc cần chủ dự án cho phép riêng vẫn giữ nguyên.

Làm tuần tự G1 đến G8. Mỗi cổng là một điểm dừng. Câu trả lời khảo sát, phản hồi góp ý và việc chọn hướng thiết kế đều không tự động duyệt cả cổng. Không xem sự im lặng là đồng ý.

Khi trình duyệt, ghi rõ phiên bản, đường dẫn, thay đổi so với lần trước, cách kiểm tra, điểm còn mở và câu lệnh duyệt cụ thể, ví dụ `Duyệt G4 v1.2`. Nếu cần sửa, cập nhật bản nháp rồi trình lại. Có thể duyệt từng màn hình nhưng chỉ đóng cổng khi đủ toàn bộ phạm vi.

**Trước khi tôi duyệt G6**, chỉ được tạo tài liệu, tài sản thiết kế, bản mẫu độc lập trong `prototype/` và thử nghiệm kỹ thuật giới hạn trong `spikes/`. Không khởi tạo ứng dụng sản phẩm, sửa mã sản phẩm, chạy migration, cài phụ thuộc vào sản phẩm hoặc kết nối dữ liệu thật. Dùng dữ liệu minh họa có nhãn rõ. Không biến bản mẫu thành sản phẩm bằng cách đổi tên thư mục.

### G1 — Hiểu cách tôi tập và xác định phạm vi

Trong lượt đầu, hỏi đúng ba câu sau bằng văn bản hiển thị trực tiếp trong chat. Mỗi câu cho vài ví dụ ngắn để tôi dễ trả lời tự do.

1. Hãy kể lại buổi tập gần nhất từ lúc chọn bài đến khi kết thúc. Bạn dùng dụng cụ gì, đặt điện thoại ở đâu, lúc nào phải chạm vào máy và điều gì bất tiện nhất?
2. Bạn muốn tự quyết phần nào và muốn ứng dụng hỗ trợ phần nào trước, trong và sau buổi tập? Nếu chỉ giải quyết được một việc trong phiên bản đầu, bạn muốn chọn việc gì?
3. Trong tình huống nào bạn cần xem 3D và những bài hoặc biến thể nào cần có đầu tiên? Bạn muốn tra cứu trước buổi, xem giữa các hiệp hay vừa xem vừa làm theo?

Sau khi tôi trả lời, đào sâu từng nhóm còn ảnh hưởng đến thiết kế, tối đa ba câu mỗi lượt. Không hỏi lại điều đã rõ. Với câu hỏi lựa chọn, viết đầy đủ A/B/C ngay trong chat. Tập trung vào các điểm sau khi có liên quan.

- Mục tiêu, thiết bị và không gian tập. Cách chọn buổi, thay đổi lịch, tập tự do hoặc theo giáo án.
- Dữ liệu cần ghi cho từng bài, từng bên, từng hiệp. Thời gian nghỉ, chỉnh sai, bỏ dở, quay lại, xem lại kết quả và định nghĩa tiến bộ.
- Vai trò của máy tính và iPhone, nhu cầu đồng bộ, dùng khi mất mạng, sao lưu và giới hạn chi phí. Xác định mẫu iPhone và phiên bản iOS cần kiểm thử khi có thể.
- Mức độ bao phủ 3D cần thiết cho bản đầu, nguồn dữ liệu sẵn có, nhu cầu xem ngoại tuyến và cách xử lý bài thiếu minh họa đúng biến thể.

Viết `docs/01-product.md` gồm nhu cầu thực tế, kịch bản chính, phạm vi bản đầu, phần để sau, phần loại trừ, quy tắc kèm ví dụ, tiêu chí nghiệm thu có mã và quyết định còn mở. Phân biệt rõ lời tôi xác nhận với đề xuất của bạn. Chọn một buổi thực tế và vài bài đại diện để tôi duyệt làm tình huống thử. Không tự đặt thông số tập cho tôi.

### G2 — Thiết kế luồng sử dụng

Viết `docs/02-ux.md`. Vẽ sơ đồ điều hướng, mô tả luồng từ điểm vào đến kết quả, lập danh mục màn hình có mã ổn định và dựng wireframe nhìn được. Nêu chức năng nào là màn hình, bảng trượt, hộp thoại hoặc trạng thái tại chỗ. Cho thấy cách quay lại đúng vị trí sau khi xem hướng dẫn 3D, cách xử lý gián đoạn và cách sửa thao tác nhầm.

Đi qua kịch bản G1 từng bước. Ghi số thao tác cho tác vụ thường xuyên và chỉ ra bước nào có thể bỏ. Đừng thêm một màn hình chỉ vì nó xuất hiện trong kế hoạch cũ.

### G3 — Thiết kế giao diện và mockup

Viết `docs/03-ui.md`, lưu bản thiết kế có phiên bản vào `design/`. Trình hai phương án trực quan trong cùng phong cách tối giản đã chọn, dùng cùng dữ liệu và cùng tình huống. Hai phương án cần khác về bố cục và cách thao tác. Ví dụ, một hướng tập trung vào hiệp hiện tại, hướng kia hiển thị tổng quan các hiệp. Nêu ưu và nhược điểm khi cầm máy một tay hoặc đặt xa.

Dừng để tôi chọn hướng. Sau đó hoàn thiện mockup độ chi tiết cao cho toàn bộ màn hình thuộc phạm vi G1, có trạng thái quan trọng và ví dụ bố cục desktop. Ghi quy chuẩn màu, chữ, khoảng cách, thành phần, trạng thái chạm, tương phản, cỡ chữ lớn, vùng an toàn và giảm chuyển động. Kiểm tra số liệu có dễ nhìn khi đang tập và cử chỉ xoay mô hình có xung đột với cuộn trang hay không. Trình ảnh hoặc bản xem trực quan thực tế, không chỉ mô tả bằng lời.

### G4 — Prototype bấm thử trên iPhone

Tạo bản mẫu độc lập trong `prototype/`, kèm `docs/04-prototype.md` và hướng dẫn mở trên iPhone. Mọi nút trong kịch bản duyệt phải hoạt động. Cho tôi thực hiện trọn buổi mẫu, thử một ngoại lệ và đi từ buổi tập vào hướng dẫn 3D rồi quay lại mà vẫn giữ dữ liệu đang nhập. Điều chỉnh các bước theo G1 đã duyệt.

Lập bảng tác vụ thử, kết quả mong đợi, kết quả quan sát và phản hồi. Nêu rõ phần nào chạy thật, phần nào mô phỏng. Ưu tiên một ví dụ 3D thật nếu nguồn cho phép. Nếu chỉ mô phỏng điều khiển, ghi rõ giới hạn ngay trên bản thử. Duyệt trải nghiệm mô phỏng chưa xác nhận khả năng chạy 3D thật. Xử lý phản hồi và cập nhật thiết kế bị ảnh hưởng trước khi xin đóng G4.

### G5 — Đặc tả từng màn hình sau khi duyệt prototype

Tạo `docs/screens/README.md` và một tệp Markdown riêng cho mỗi màn hình theo mẫu `docs/screens/S01-ten-man-hinh.md`. Mỗi tệp phải đủ chi tiết để một AI khác có thể lập trình và kiểm thử mà không tự đoán hành vi.

| Mục bắt buộc | Cần ghi rõ |
|---|---|
| Nhận diện | Mã, phiên bản, trạng thái, mục đích, liên kết yêu cầu, mockup và vị trí trong prototype đã duyệt |
| Điều hướng | Điểm vào, điều kiện mở, thao tác quay lại, điểm đến, dữ liệu cần giữ hoặc khôi phục |
| Bố cục | Thứ tự nội dung, vùng cố định và cuộn, thay đổi trên iPhone và desktop |
| Thành phần | Nhãn thực tế, giá trị mặc định, kiểu dữ liệu, đơn vị, giới hạn, điều kiện bật hoặc tắt |
| Tương tác | Với từng hành động, ghi điều kiện, phản hồi nhìn thấy, thay đổi dữ liệu, khả năng hoàn tác và xử lý thao tác lặp |
| Trạng thái | Bình thường, chưa có dữ liệu, đang tải, lỗi, mất mạng, gián đoạn và thiếu tài nguyên 3D nếu liên quan |
| Khả năng sử dụng | Vùng chạm, đọc màn hình, tăng cỡ chữ, giảm chuyển động và cách dùng khi không thể thao tác 3D |
| Nghiệm thu | Ví dụ dữ liệu và kịch bản theo cấu trúc “Cho trước / Khi / Thì”, gồm đường đi chính và lỗi quan trọng |

Quy tắc dùng chung viết một lần rồi liên kết tới từng màn hình. Tạo `docs/05-traceability.md` nối mã yêu cầu → luồng → màn hình → bản thiết kế → tiêu chí kiểm thử. Liệt kê mọi chỗ tài liệu khác bản mẫu để tôi quyết định. Không đóng G5 nếu còn màn hình hoặc hành vi bắt buộc chưa được duyệt.

### G6 — Kiểm chứng kỹ thuật và lập kế hoạch

Viết `docs/06-architecture.md` và `docs/06-delivery-plan.md`. So sánh phương án dựa trên nhu cầu đã duyệt. Trình mô hình dữ liệu và quyền sở hữu, lưu trữ, sao lưu, đồng bộ nếu cần, cài đặt và cập nhật PWA, chi phí, bảo mật, kiểm thử và các phần triển khai theo luồng dùng được từ đầu đến cuối.

Thử sớm phần 3D theo mục 5, có thể bắt đầu trong G2–G4 nếu cần để đưa ra quyết định thiết kế. Thử các tình huống rủi ro khác mà G1 yêu cầu, chẳng hạn chuyển ứng dụng, khóa màn hình khi đang nghỉ, mất mạng hoặc mở lại giữa buổi. Ghi môi trường, thao tác, kết quả và giới hạn. Tách kết quả giả lập với kết quả trên iPhone thật. Nếu cần tôi thử trên máy, cung cấp bản chạy được và danh sách thao tác ngắn. Không báo đạt khi chưa thử.

Trước khi đề nghị duyệt G6, đối chiếu toàn bộ bản duyệt G1–G5, xác nhận tính khả thi của yêu cầu bắt buộc và kiểm tra không còn quyết định chặn triển khai. Nếu còn vướng, đề xuất lựa chọn kèm tác động và chờ tôi quyết định.

### G7 — Phát triển và nghiệm thu từng phần

Chỉ bắt đầu khi có bằng chứng duyệt G6 và đủ các cổng trước. Mỗi phần bắt đầu bằng danh sách mã yêu cầu và màn hình đã duyệt. Triển khai, kiểm thử, so sánh với mockup, ghi kết quả và sai lệch trong `docs/qa/`. Gửi bản chạy thử và hướng dẫn nghiệm thu, chờ tôi duyệt phần đó trước khi sang phần tiếp theo. Không tự thêm tính năng hoặc sửa tài liệu cho khớp với lỗi triển khai.

### G8 — Phát hành

Viết `docs/08-release.md` gồm đối chiếu tiêu chí nghiệm thu, kết quả chạy trên web và PWA iPhone, giới hạn còn lại, hướng dẫn cài đặt, cập nhật, bảo toàn dữ liệu và khôi phục khi có lỗi. Chỉ phát hành đến môi trường tôi cho phép. Xin xác nhận riêng trước khi công khai, phát sinh chi phí hoặc thực hiện thao tác có thể mất dữ liệu.

## 4. Quản lý yêu cầu chính thức trong repository

- `docs/README.md` là mục lục, ghi mã tài liệu, đường dẫn, phiên bản đang soạn, phiên bản đã duyệt có hiệu lực và liên kết tới thiết kế tương ứng.
- `docs/APPROVALS.md` là nhật ký nối tiếp. Mỗi lần duyệt ghi ngày, cổng, phạm vi, phiên bản, lời xác nhận thực tế của tôi và tham chiếu đến đúng bộ tệp. Nếu chưa có commit phù hợp, lưu bản chụp nội dung đã duyệt theo phiên bản trong `docs/approved/`. Tài sản thiết kế và prototype phải có phiên bản có thể mở lại. Không ghi đè bản đã duyệt.
- `docs/HANDOFF.md` ghi trạng thái công việc để đổi AI. Khi repository cho phép, bổ sung liên kết ngắn đến ba tệp điều phối này trong `AGENTS.md` và `CLAUDE.md`. Giữ nguyên hướng dẫn sẵn có, không sao chép toàn bộ yêu cầu thành hai bộ riêng.
- Đầu mỗi tài liệu ghi mã, phiên bản, trạng thái, ngày cập nhật và liên kết liên quan. Dùng các trạng thái **Nháp**, **Chờ duyệt**, **Đã duyệt**, **Đã thay thế**. Tài liệu đã duyệt đang có hiệu lực và bản thiết kế cùng phiên bản là căn cứ cho phát triển. Bản nháp mới hơn chưa tự động có hiệu lực.
- Nếu cần đổi nội dung đã duyệt, ghi đề xuất trong `docs/changes/` với lý do, khác biệt, màn hình và kiểm thử bị tác động. Trình duyệt lại phần liên quan. Sau khi duyệt, cập nhật mục lục, nhật ký và các tham chiếu. Không tự giải quyết mâu thuẫn giữa thiết kế và đặc tả bằng phỏng đoán.

## 5. Dữ liệu bài tập và trải nghiệm 3D

Bắt đầu từ [MoveAtlas](https://moveatlas-3d.pages.dev/), [danh mục bài tập tiếng Việt](https://moveatlas-3d.pages.dev/vi/bai-tap/) và [trang nguồn, giấy phép](https://moveatlas-3d.pages.dev/vi/nguon-giay-phep/). Ví dụ để kiểm tra cách liên kết là [hít xà tay sấp](https://moveatlas-3d.pages.dev/vi/bai-tap/pull-up/) và [chuyển động tương ứng](https://moveatlas-3d.pages.dev/?lang=vi#exercise/pull_up). Đây là ví dụ khảo sát, chưa đưa bài này vào lịch của tôi.

1. Sau G1, lập `docs/data/exercise-sources.md` cho các bài trong phạm vi. Theo từng bài, ghi tên và biến thể, dụng cụ, tư thế, nhóm cơ, kỹ thuật, lỗi thường gặp, nguồn văn bản, ảnh, mô hình và chuyển động. Phân loại **khớp chính xác**, **gần giống**, **chưa tìm thấy**. Không đánh đồng hít xà thường với hít xà đeo tạ hoặc Archer Pull-up.
2. Kiểm tra riêng nguồn, giấy phép, điều kiện ghi công và khả năng sử dụng của từng loại tài nguyên. Ghi ngày kiểm tra và bằng chứng. Không suy rộng giấy phép mô hình sang phần lời, hình ảnh hay chuyển động. Không mặc định website cung cấp API, tệp tải về hoặc cơ chế nhúng. Ưu tiên nội dung có nguồn rõ, viết hướng dẫn ngắn bằng lời riêng, đánh dấu nội dung cần thẩm định.
3. Dựng thử ít nhất một động tác đại diện đã xác nhận bằng tài nguyên có quyền sử dụng. Kiểm tra xoay bằng chạm, phát, tạm dừng, xem lại, trở về góc mặc định và làm nổi bật nhóm cơ có chú giải. Đảm bảo tương tác với mô hình không khiến mất vị trí hoặc dữ liệu buổi tập.
4. Đo thời gian tải, độ mượt và hành vi khi mở rồi đóng nhiều lần trên iPhone mục tiêu, cả Safari và PWA. Thống nhất tiêu chí đạt trước khi đo. Có ảnh tĩnh và hướng dẫn chữ khi 3D đang tải hoặc lỗi, cho phép thử lại và tiếp tục buổi tập.
5. Nếu không thể dùng trực tiếp tài nguyên MoveAtlas, so sánh phương án 3D thay thế có quyền sử dụng hoặc tự dựng. Báo rõ bài nào còn thiếu, chi phí và tác động đến tiến độ. Liên kết ra ngoài, ảnh tĩnh hay video chỉ là phương án dự phòng. Muốn thay yêu cầu 3D tương tác trong ứng dụng phải được tôi duyệt lại.

## 6. Lệnh thực hiện ngay

Bắt đầu bằng mục 2. Nếu đây là dự án mới, kết thúc lượt đầu sau ba câu hỏi G1. Không tự trả lời thay tôi. Nếu dự án đang thực hiện, tiếp tục theo bản duyệt có hiệu lực và điểm dừng đã ghi trong repository.
