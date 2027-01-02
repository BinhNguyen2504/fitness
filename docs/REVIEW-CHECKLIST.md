# Checklist review độc lập cho Fitness

**Bản 1.1 · [BinhNguyen2504/fitness tại ec2fa26](https://github.com/BinhNguyen2504/fitness/tree/ec2fa26)**

Mục tiêu là giúp người tập tự chọn buổi, hiểu đúng động tác và ghi lại kết quả khi điện thoại nằm trên kệ. Dùng Upper 1 làm kịch bản xuyên suốt. Dùng các mục phù hợp với cổng đang xét, ghi kết quả trong báo cáo riêng cho từng phiên bản.

## Cách dùng

1. Ghi commit, phiên bản, cổng, phần thay đổi và môi trường thử. Đọc lại [nhật ký duyệt](APPROVALS.md), [bàn giao](HANDOFF.md) và các quyết định thay đổi có liên quan. Từ G4 Codex duyệt thay theo [ủy quyền hiện hành](APPROVALS.md).
2. Bám [D01 đã duyệt](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), D02, D03 và [ngoại lệ CR-01](changes/CR-01-buoi-0-hiep.md). Kiểm tra trạng thái D04–D06 theo nhật ký hiện hành. Khi chúng khác yêu cầu gốc, ghi rõ điểm cần quyết định. Các tình huống thử bổ sung dưới đây không tự tạo yêu cầu sản phẩm.
3. G4 kiểm tra hành vi bản thử và ghi riêng phần mô phỏng. G5 kiểm tra đặc tả có đủ để người khác triển khai và viết test. G6 kiểm tra tính khả thi và bằng chứng thử nghiệm. G7 thử từng phần sản phẩm. G8 là lượt review tổng cho cả sản phẩm theo [CR-06](changes/CR-06-trai-nghiem-truoc.md): kiểm mọi mục trong [tiêu chí review](05-release/review-criteria.md), bản phát hành và khả năng khôi phục.
4. Mỗi mục ghi **đạt có bằng chứng / chưa đạt / chưa thử / cần xác nhận / ngoài phạm vi phiên bản**. Ghi rõ kết quả do reviewer tự chạy, do người khác báo cáo hay chỉ đọc được trong tài liệu. Ghi lý do nếu bỏ qua.

## A. Giá trị sản phẩm và nghiệp vụ

### 01. Giá trị trong buổi tập
- [ ] Từ lần mở đầu, tự chọn đúng buổi, thấy danh sách, biết cách làm bài tiếp theo và tìm được hướng dẫn ngay cả khi chưa bắt đầu.
- [ ] Khi mệt, nhìn thấy ngay bài hiện tại, hiệp, lần trước và thao tác tiếp theo. Đếm số chạm để ghi kết quả mặc định.
- [ ] Không tự chọn giáo án, chỉnh tải hay đổi thứ tự bài. Nếu có lo ngại chuyên môn, báo riêng để chủ dự án xem xét.

### 02. Soạn buổi và quản lý thư viện
- [ ] Soạn trên máy tính và iPhone, đổi thứ tự nhóm và bài, lưu nháp, đóng rồi mở lại. Thử tên dài, trùng tên, giá trị trống và khoảng bị đảo.
- [ ] Cùng một bài có thông số riêng theo buổi. Biến thể khác nhau có định danh, hướng dẫn và lịch sử riêng.
- [ ] Tạo bài riêng kèm ảnh, sửa hướng dẫn, khôi phục bản gốc. Kiểm tra tác động khi xóa bài hoặc đổi cách tính sau khi có lịch sử.

### 03. Trạng thái buổi và hiệp
- [ ] Làm 2/4 hiệp A, qua B, mở 3D, quay về A. Phải hiện hiệp 3 và giữ dữ liệu đang nhập.
- [ ] Chạm đúp Bắt đầu hoặc Xong, kể cả lúc đổi màn hình. Mỗi hành động hợp lệ chỉ tạo một kết quả.
- [ ] Thử sửa, hoàn tác, đóng hẳn, mở lại, kết thúc sớm và tiếp tục buổi đã lưu. Kiểm tra đúng mã buổi, thứ tự hiệp và lịch sử.

### 04. Cách tính và đơn vị
- [ ] Archer Pull-ups trái 5 phải 4 là một hiệp. Thử bỏ trống một bên, sửa riêng một bên và đổi bên với bài tính giây.
- [ ] Phân biệt kg đeo thêm, kg mỗi tay và mức hỗ trợ của dây. Thử 0, số lẻ, dấu chấm và dấu phẩy. Đánh dấu quy ước hai tạ cần chủ dự án xác nhận.
- [ ] Tách mục tiêu, gợi ý điền sẵn và kết quả thực tế. Kiểm tra hiệp cùng thứ tự ở cùng buổi mẫu, buổi khác, lần đầu và khi lần trước ít hiệp hơn.

### 05. Thêm, bỏ, thay và lưu kế hoạch
- [ ] Kiểm tra 7/14 hiệp là 50%. Bỏ qua bài vẫn giữ mẫu số, thêm 3 hiệp thành 17. Buổi 0 hiệp không vào lịch sử theo CR-01.
- [ ] Thay bài đang dở rồi đổi lại. Kiểm tra phần đã làm, số hiệp còn lại, số bài hoàn thành và thông số dùng cho buổi sau.
- [ ] Chỉ thay kết quả thực tế không làm đổi kế hoạch. Thử lưu và từ chối lưu, kể cả khi tắt ứng dụng giữa câu hỏi hoặc có nhiều buổi cùng chờ.

### 06. Đồng hồ và thời gian nghỉ
- [ ] Xong hiệp chưa tự bắt đầu nghỉ. Nghỉ 90–120 giây báo hai mốc, hai mốc trùng chỉ báo một lần. Đến mốc không tự ghi hiệp.
- [ ] Passive Hang có đếm ngược chuẩn bị, giữ tính bằng giây, sửa được khi dừng muộn. Thử chuyển từ nghỉ sang giữ và hủy đếm ngược.
- [ ] Tách sai số đồng hồ sau khi quay lại khỏi khả năng báo đúng lúc ở nền. Thử đổi ứng dụng, khóa máy, tải lại và quay lại sau cả hai mốc.

### 07. Lịch sử và tiến bộ
- [ ] 8 lên 9 rep cùng 8 kg phải giải thích được tăng 1 rep. Thử tăng tạ nhưng chưa đạt mức tối thiểu, đổi dây, tăng thời gian giữ, hai bên thay đổi ngược nhau.
- [ ] So đúng bài, biến thể, thứ tự hiệp, tạ và dây. Phân biệt hơn lần trước với tốt nhất cùng tải. Xem riêng hiệp dư và trường hợp chưa có dữ liệu.
- [ ] Sửa hoặc xóa kết quả cũ rồi tính lại. Thử hai buổi một ngày, buổi qua nửa đêm, buổi dở và thống kê bài hay bỏ. Không suy diễn trạng thái sức khỏe.

## B. Kỹ thuật tập, an toàn và 3D

### 08. Đúng bài và đúng dụng cụ
- [ ] Lập bảng từng bài của Upper 1 với tên, biến thể, tư thế, dụng cụ, cách tính và tài nguyên tương ứng. Đánh dấu đúng, gần giống, chưa rõ hoặc thiếu.
- [ ] Đối chiếu động tác với không gian và dụng cụ sử dụng thực tế. Xác nhận điểm treo cho Skin The Cat và tư thế xoay vai, đẩy vai trước khi chốt hình minh họa.
- [ ] Phân biệt Weighted với Archer Pull-ups, biến thể co chân với duỗi chân, xà kép với vòng treo. Không dùng hình gần giống để xác nhận đúng biến thể.

### 09. Chất lượng hướng dẫn và an toàn
- [ ] Kiểm tra bước chuẩn bị, chuyển động, kết thúc, lỗi thường gặp và lưu ý ngắn. Một người đọc lần đầu có hiểu điểm tì và cách vào, ra tư thế không?
- [ ] Đối chiếu nhận định về nhóm cơ, tải và vùng cần cẩn thận với nguồn đúng biến thể. Ghi nguồn, đối tượng, giới hạn và mức chắc chắn của từng nhận định quan trọng.
- [ ] Đánh dấu hướng dẫn có thể gây hiểu sai hoặc khuyến khích cố tập khi đau. Giữ nhãn chưa thẩm định khi cần huấn luyện viên có chuyên môn hay chuyên gia y tế xác nhận.

### 10. Tính đúng của chuyển động 3D
- [ ] Xem tư thế đầu, giữa, cuối, lúc đổi chiều và điểm nối vòng lặp ở góc trước, bên và sau. Đối chiếu hướng chuyển động, khớp, thân và hai bên.
- [ ] Soát tay trượt khỏi xà, chân xuyên sàn, dây hoặc tạ xuyên người, điểm treo sai và tư thế bất khả thi. Kiểm tra bài giữ tĩnh riêng.
- [ ] So lời hướng dẫn, ảnh dự phòng và chuyển động. Phân biệt minh họa giải phẫu, bằng chứng hoạt động cơ và cảnh báo rủi ro. Không suy ra nguy cơ chấn thương cá nhân từ màu tô.

### 11. Tương tác và khả năng thay thế 3D
- [ ] Xoay, phóng to, phát, dừng, xem lại, đặt lại góc nhìn. Thao tác trong khung không làm mất vị trí cuộn hoặc chặn việc ghi hiệp.
- [ ] Cơ chính, cơ hỗ trợ và vùng cần cẩn thận có chú giải. Kiểm tra thang xám, vùng khuất và chế độ giảm chuyển động.
- [ ] Thử tải chậm, lỗi, thiếu 3D, thiết bị không hỗ trợ và bài tự thêm. Có phương án phù hợp để xem hướng dẫn và tiếp tục tập. Ghi riêng 6/10 bài có 3D theo D04 và đích 10/10 của bản đầu.

### 12. Nguồn và giấy phép
- [ ] Kiểm kê mô hình, chuyển động, ảnh, chữ, phông, âm thanh và thư viện. Lưu nguồn gốc, phiên bản, giấy phép, nghĩa vụ ghi công và chia sẻ bản chỉnh sửa.
- [ ] Xác minh riêng quyền xem, sửa và phân phối lại trong repo công khai. Đối chiếu giấy phép của tệp gốc với tài nguyên thực sự được đóng gói.
- [ ] Với MoveAtlas, dùng bản lưu được phép theo hướng dẫn dự án. Ghi thiếu bằng chứng nếu chưa có bản lưu hoặc quyền chưa rõ. Không đưa tài nguyên chưa rõ quyền vào bản phát hành.

## C. Trải nghiệm trên thiết bị

### 13. Giao diện trong điều kiện tập thật
- [ ] Đặt iPhone trên kệ ở khoảng cách tập. Kiểm tra tên bài, hiệp, đồng hồ và tối đa hai lưu ý chính khi đang tập. Ghi nhận cảm giác khi nhìn mô hình giải phẫu suốt buổi.
- [ ] Thử chữ lớn, màn hình hẹp, xoay ngang, bàn phím mở, tên dài, nhiều hiệp. Nút chính và đơn vị không bị cắt hay che.
- [ ] Quan sát lúc tay bận, mệt hoặc chạm nhầm. Ưu tiên khả năng sửa nhanh. So với mockup và ghi lại khác biệt có tác động.

### 14. Khả năng tiếp cận và ngôn ngữ
- [ ] Kiểm tra tương phản, tín hiệu không phụ thuộc riêng màu hay âm thanh, vùng chạm và khoảng cách. D05 đề xuất vùng chạm từ 44 px.
- [ ] Kiểm tra VoiceOver, thứ tự tiêu điểm, nhãn nút và cách đọc số. Đồng hồ báo mốc thay vì đọc từng giây. Có cách tiếp cận nội dung khi không dùng cử chỉ 3D.
- [ ] Kiểm tra thuật ngữ tiếng Việt, tên bài, ghi đơn vị, số thập phân và hành động dễ nhầm như bỏ buổi, bỏ qua bài, xóa hiệp.

### 15. Safari, PWA và hiệu năng
- [ ] Ghi máy, iOS, phiên bản, Safari hoặc bản cài màn hình chính, tải lần đầu hay đã lưu đệm. Tách kết quả giả lập khỏi máy thật.
- [ ] Đo thời gian hiện ảnh, lúc 3D chạy, tốc độ khung hình khi xoay, mở đóng 10 lần, bộ nhớ và nhiệt trong buổi dài. Mốc nháp D06 lần lượt dưới 0,5 giây cho ảnh, dưới 2 giây cho 3D đã tải trước và từ 30 fps khi xoay.
- [ ] Thử âm báo cùng nhạc, im lặng, giữ màn hình sáng, quay lại ứng dụng và mất khả năng giữ sáng. Theo dõi riêng P1–P6 và quyết định CR-02.

## D. Dữ liệu, kỹ thuật và vận hành

### 16. Lưu tại máy và mất mạng
- [ ] Ghi hiệp rồi đóng ngay. Thử mất mạng giữa buổi, kết thúc khi ngoại tuyến và mở lại trước khi có mạng. Phân biệt đã lưu máy với đã đồng bộ.
- [ ] Mô phỏng hết dung lượng, ghi lỗi, thiếu tài nguyên và máy chủ tạm ngừng. Giao diện phải báo đúng phần chưa lưu, giữ dữ liệu để thử lại.
- [ ] Đang tập thì có bản cập nhật. Kiểm tra phiên không bị tải lại giữa chừng và kế hoạch sửa trên máy khác không đổi buổi đang tập.

### 17. Đồng bộ và xung đột
- [ ] Thử mất phản hồi sau khi máy chủ đã nhận, gửi lặp, thứ tự đến khác nhau và hai máy sửa cùng lúc. Kiểm tra kết quả cuối trên cả hai máy.
- [ ] Hồi quy H1 của G4 v1.1. Chọn giữ cả hai thay đổi, kiểm tra bài đã bỏ không tự xuất hiện lại khi các trường được lưu theo thứ tự khác.
- [ ] Thử một bên xóa, một bên sửa, mở lại buổi đã gửi và sửa hướng dẫn riêng. Kiểm tra trùng buổi, mất ảnh và thay đổi bị ghi đè âm thầm.

### 18. Sao lưu và khôi phục
- [ ] Xuất rồi nạp vào môi trường thử trống. Đối chiếu từng hiệp, lịch sử, cài đặt, ảnh, bài riêng, hướng dẫn và dữ liệu đang chờ gửi.
- [ ] Kiểm tra tệp hỏng, thiếu ảnh, phiên bản cũ hoặc mới hơn, xung đột khi nhập và thao tác hủy. Dùng dữ liệu mẫu, bảo toàn bản đang có.
- [ ] Thử đổi máy, đăng xuất khi còn bản sửa chưa gửi, máy chủ trống và khởi tạo lại. Xác nhận khả năng khôi phục bằng dữ liệu đọc lại được.

### 19. Bảo mật và quyền riêng tư
- [ ] Dùng tài khoản thử và bộ kiểm thử phân quyền để xác nhận người chưa đăng nhập và tài khoản khác không đọc, sửa được dữ liệu hay ảnh riêng. Xác minh chính sách từng dòng và kho ảnh.
- [ ] Soát khóa quản trị, dữ liệu cá nhân, ảnh, vị trí ảnh, log, nội dung báo lỗi, bản sao lưu và tài nguyên lưu đệm. Kiểm tra xóa dữ liệu cục bộ khi đăng xuất an toàn.
- [ ] Kiểm tra cách hiển thị nội dung tự nhập, giới hạn dữ liệu tải lên và quyền tối thiểu. Dùng dữ liệu giả trong repo công khai, báo cáo và công cụ bên ngoài.

### 20. Kiến trúc và chất lượng code
- [ ] Có một cách tính nhất quán cho hiệp, tiến bộ, điền sẵn và thời gian. Kiểm tra ranh giới giữa quy tắc, giao diện, lưu trữ, đồng bộ và bộ dựng 3D.
- [ ] Soát định danh, phiên bản dữ liệu, xử lý lỗi, thao tác đồng thời, giải phóng tài nguyên 3D và vòng đời đồng hồ. Đánh giá chi phí bảo trì với quy mô dùng cá nhân.
- [ ] Kiểm tra khả năng dựng lại từ mã nguồn, phiên bản phụ thuộc, cập nhật dữ liệu cũ, quay lui an toàn và chẩn đoán sự cố mà không lộ thông tin riêng.

### 21. Kiểm thử và bằng chứng
- [ ] Đối chiếu 34 yêu cầu, 17 quy tắc, 27 tiêu chí nghiệm thu và LS-01–05 với luồng, màn hình, thiết kế, test và kết quả thực tế. Đọc nội dung từng liên kết.
- [ ] Chạy lại test phù hợp ở đúng commit. Bổ sung ca độc lập cho mỗi rủi ro cao, kiểm tra ranh giới và hồi quy lỗi cũ. Kiểm tra dữ liệu sau khi tải lại ngoài việc quan sát giao diện.
- [ ] Ghi rõ phần chỉ có giao diện, mô phỏng, chạy trên trình duyệt hay đã xác nhận trên thiết bị. Không lấy kết quả của prototype thay cho sản phẩm.

### 22. Chi phí, phát hành và phối hợp
- [ ] Xác minh hạn mức miễn phí, điều kiện sử dụng, lưu trữ và băng thông từ nguồn chính thức tại thời điểm triển khai. Đánh giá đường lui khi hết hạn mức.
- [ ] Kiểm tra cách cài, cập nhật, khôi phục và giới hạn đã biết. Tách quyết định công khai, chi phí, cấp quyền và thao tác có thể mất dữ liệu cho chủ dự án.
- [ ] Gắn mỗi phát hiện với commit và phiên bản. Claude ghi commit sửa và bằng chứng. Reviewer tái hiện lại ca cũ và thử hồi quy. Nếu nội dung thay đổi sau review, kiểm tra lại phần bị ảnh hưởng. Chỉ chờ chủ dự án khi vượt phạm vi ủy quyền.

## Mẫu bàn giao cho Claude và chủ dự án

| Trường | Nội dung |
|---|---|
| Phạm vi | Cổng, phiên bản, commit, thiết bị, dữ liệu mẫu, phần chưa thử |
| Mã và ưu tiên | Ví dụ G4-01. P0 nếu có nguy cơ nghiêm trọng về an toàn, mất hoặc lộ dữ liệu. P1 nếu sai nghiệp vụ chính hoặc chặn luồng tập. P2 nếu có cách tiếp tục nhưng trải nghiệm bị ảnh hưởng. P3 nếu chỉ cần tinh chỉnh |
| Loại | Lỗi đã tái hiện, mâu thuẫn tài liệu, rủi ro cần kiểm chứng, đề xuất hoặc quyết định cần chủ dự án |
| Căn cứ | Mã yêu cầu, phiên bản đã duyệt, màn hình hoặc tệp và dòng, nguồn chuyên môn nếu liên quan |
| Bằng chứng | Điều kiện, bước thực hiện, kỳ vọng, thực tế, ảnh hoặc log đã loại dữ liệu riêng |
| Hành động | Tác động, hướng sửa đề xuất, cách kiểm tra đạt, phần cần người có chuyên môn hoặc chủ dự án xác nhận |
| Kiểm tra lại | Commit sửa, kết quả ca cũ và hồi quy, còn mở hoặc đã xác minh |
| Kết luận | Cần sửa, duyệt thay, cần chủ dự án hoặc cần chuyên gia. Nêu rõ phạm vi của kết luận |

## Tài liệu đối chiếu

[Quy trình G1–G8](../MASTER-PROMPT.md) · [D04 và P1–P6](04-prototype.md) · [Review G4 v1.1](reviews/G4-v1.1.md) · [Quy tắc màn hình](screens/README.md) · [Bảng truy vết](05-traceability.md) · [Nguồn bài tập](data/exercise-sources.md) · [Kiến trúc](06-architecture.md) · [Kế hoạch](06-delivery-plan.md) · [CR-02](changes/CR-02-thu-iphone-that.md)
