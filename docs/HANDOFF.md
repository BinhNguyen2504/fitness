# Bàn giao

Cập nhật: 2027-01-02

## Chủ dự án đổi cách làm: trải nghiệm trước, review tổng sau cùng

**2027-01-02 · Không có vòng 3 cho G7-5.** Lời nguyên văn và quy tắc ở [CR-06](changes/CR-06-trai-nghiem-truoc.md). Năm phát hiện của vòng 2 thành việc F-022 đến F-026 trong `.ai/state/backlog.md`. Lần `submit` kế tiếp là G8 v1.0, sau khi chủ dự án xác nhận trải nghiệm đã tốt.

## G7-5 v1.1 · Kết quả review vòng 2

**CHANGES_REQUESTED** tại `3c23e3901d8af56b3c43b2e094c48978fb11f346`, gồm G7-6 và G7-7. [Báo cáo độc lập](reviews/G7-5-v1.1-r2-3c23e3901d8a.md).

- S03 cắt nút chính ở màn nhỏ khi chữ lớn (G7-5-03). Tái hiện ở tiếng Việt và tiếng Anh.
- Các lỗi còn lại liên quan tới tên nhóm tự đặt, tỷ lệ và nhãn ngày của biểu đồ S04, cùng số buổi trong tuần ở S08 (G7-5-04 đến G7-5-06). S01 thiếu dải tuần khi đã có kế hoạch nhưng chưa tập (G7-5-07).
- Developer xử lý và trình lại cùng cổng ở vòng 3. Kết quả iPhone thật vẫn chờ theo CR-02 v1.4. [CR-02 v1.4](changes/CR-02-thu-iphone-that.md)

## G7-5 v1.1 · Bàn giao vòng 2, gồm cả G7-6 và G7-7

Commit nội dung `3c23e3901d8af56b3c43b2e094c48978fb11f346`. Phạm vi là mọi thay đổi sau bản v1.0, commit `371a4c5b9da878940b41fb63e762faf3c5258acc`, và phần của vòng 1.

- **Giao diện A** theo [CR-04](changes/CR-04-giao-dien-a.md): mọi màn hình, biểu đồ từng bài, thư viện theo nhóm cơ, màn hình chúc mừng, chuyển động. Chủ dự án duyệt ảnh mọi màn hình ngày 2027-01-02: “Duyệt, làm luôn”.
- **Hai ngôn ngữ và tên bài** theo [CR-05](changes/CR-05-hai-ngon-ngu.md).
- **Các điểm vòng 1:** G7-5-01, G7-5-02, G7-7-03 đã sửa. G7-7-01 theo [CR-02 v1.4](changes/CR-02-thu-iphone-that.md). G7-6-01, G7-6-02 và phần kho ảnh của G7-5-02 ghi là giới hạn đã biết ở [QA phần 6](qa/phan-6.md), [QA phần 5](qa/phan-5.md). G7-7-02 còn mở.
- **Đã chạy:** trình duyệt 324/324, đồng bộ 90/90 với Postgres thật, đăng nhập đạt, `npm test` 89/89 và 30/30, 250 chuỗi ngẫu nhiên một cửa sổ và 250 hai cửa sổ. Sau lượt 324/324, hàm gộp tên để tìm bài chuyển từ `library.ts` sang `rules.ts`, chạy lại 9 ca tìm và thư viện cùng `npm test`. Chi tiết ở [QA phần 7](qa/phan-7.md).
- **Giới hạn.** Chưa thử Safari, VoiceOver, iPhone thật. Chưa đăng nhập bằng tài khoản thật, chưa đồng bộ hai máy và gửi ảnh qua Supabase thật. R4, R5, NT-23, S03-24, S12-10 trên máy thật chờ chủ dự án, O-03 chờ người có chuyên môn. Bản dịch tiếng Anh và tên bài tiếng Việt chưa có người đọc lại.
- **Người làm tiếp:** chủ dự án yêu cầu Claude Code dừng ở cổng này để Codex tiếp tục. Chưa giao agent review nào cho vòng này.

## Chủ dự án lùi hạn thử R4, R5 và chọn giao diện A

**2027-01-02 · Căn cứ mở lại G7-5 từ `NEED_OWNER` về `CHANGES_REQUESTED`, giữ nguyên v1.0 và vòng 1.** Câu được hỏi: “Bạn đồng ý lùi hạn thử R4, R5 tới trước buổi tập thật đầu tiên, và để tôi làm giao diện A kèm biểu đồ kết quả từng bài trước chứ?” Lời nguyên văn:

> “1. đa ngôn ngữ
> 2. thống nhất tên các bài tập theo ngôn ngữ đang chọn, hiện tại đang anh việt lẫn lộn
> 3. bổ sung animation chuyển màn hình, animation khi chạm button
> 4. trang thư viện có thể đẹp hơn nữa được không
> 5. hiện tại đã có màn hình chúc mừng khi done buổi tập chưa
>
> lùi hạn và làm A đi,”

- **R4, R5:** theo [CR-02 v1.4](changes/CR-02-thu-iphone-that.md). Chưa tập thật bằng ứng dụng trước khi hai ca này đạt. Thử một lần trên bản có giao diện mới.
- **Giao diện A, biểu đồ từng bài, hai ngôn ngữ, tên bài, chuyển động, thư viện, chúc mừng:** sẽ ghi thành CR-04 và CR-05 trước khi sửa ứng dụng. Sau câu trên chủ dự án yêu cầu xem trước mọi màn hình, kể cả đăng ký tài khoản trong tương lai. Ảnh đã gửi, đang chờ ý kiến.
- **Không gồm:** mở đăng ký cho người khác. Màn đăng ký chỉ là hình xem trước, YC-34 giữ nguyên.

## G7-5 v1.0 · Agent review chờ chủ dự án, vòng 1

[NEED_OWNER · Báo cáo và bằng chứng](reviews/G7-5-v1.0-r1-371a4c5b9da8.md) cho commit `371a4c5b9da878940b41fb63e762faf3c5258acc`, gồm cả G7-6 và G7-7.

- Không có lỗi P0, P1, P2 trong mã. Tự chạy lại: trình duyệt 310/310, đồng bộ 90/90, `npm test` 83/83 và 30/30, đăng nhập đạt, 500 chuỗi ngẫu nhiên và 28 chuỗi ba máy không mất hiệp.
- **G7-7-01, chặn duyệt.** CR-02 v1.3 bắt buộc có kết quả R4, R5 trên iPhone trong G7-7. Chưa có. S03-24, S11-1, S11-2, S11-5, S12-10 trên địa chỉ thật và NT-23 cũng chưa có.
- **Chủ dự án chọn:** thử trên iPhone rồi bàn giao lại (nên chọn), hoặc đổi hạn CR-02 bằng lời rõ ràng, vẫn trước buổi tập thật đầu tiên.
- G7-4-16, G7-4-17, G7-2-08, G7-2-09 đã sửa. Sáu điểm P3 không chặn nằm trong báo cáo.
- Chưa tập thật bằng bản này và không sang G8 trước khi có kết quả hoặc quyết định.

## G7-5 v1.0 · Bàn giao vòng 1, gồm cả G7-6 và G7-7

Commit nội dung `371a4c5b9da878940b41fb63e762faf3c5258acc`. Gộp ba phần theo [quyết định ngày 30/12/2026](#quyết-định-của-chủ-dự-án-ngày-30122026--chỉ-áp-dụng-đợt-g7-này), gồm cả `schema.sql` và `photos.sql`. Phạm vi là mọi thay đổi sau [bản duyệt G7-4 v1.7](reviews/G7-4-v1.7-r2-c5f1083f2560.md), commit `c5f1083f2560276cb72069ee710198d20490a78a`.

- **G7-5.** Đăng nhập, đồng bộ hai máy, xung đột, sao lưu, ảnh bài tự thêm. Sửa G7-4-16, G7-4-17. [QA phần 5](qa/phan-5.md), quyết định kỹ thuật về [đồng bộ](../.ai/state/decisions/2027-01-01-sync-engine.md) và [sao lưu, ảnh](../.ai/state/decisions/2027-01-01-backup-photos.md).
- **G7-6.** Mười bài Upper 1 có 3D, hình cơ thể theo CR-03. Sửa G7-2-08, G7-2-09. [QA phần 6](qa/phan-6.md), [quyết định](../.ai/state/decisions/2027-01-01-skin-and-moves.md).
- **G7-7.** Bản kết nối đã phát hành lên địa chỉ thật sau khi chủ dự án cho phép ([lời cho phép](#chủ-dự-án-cho-phép-phát-hành-bản-thật-lần-đầu)). Bản dựng trên Vercel đợi `release-check` đạt rồi mới đổi địa chỉ. [QA phần 7](qa/phan-7.md), [cách phát hành và quay lui](05-release/vercel.md).
- **Đã chạy trên mã ứng dụng này:** trình duyệt 310/310, đồng bộ 90/90 với Postgres thật, đăng nhập đạt, quy tắc và trộn qua `npm test`. Chuỗi ngẫu nhiên 250 một cửa sổ và 250 hai cửa sổ: không sai tổng, không mất hiệp, một cửa sổ không tự chặn.
- **Giới hạn.** Chưa đăng nhập bằng tài khoản thật, chưa đồng bộ hai máy qua Supabase thật. Chưa thử Safari, VoiceOver, iPhone thật. R4, R5, NT-23, S03-24 và S12-10 trên máy thật chờ chủ dự án, O-03 chờ người có chuyên môn. Ngày 2027-01-02 chủ dự án nói chưa có thời gian thử và yêu cầu làm tiếp các bước sau.

## Chủ dự án cho phép phát hành bản thật lần đầu

**2027-01-02 · Chủ dự án cho phép phát hành bản kết nối Supabase lên địa chỉ chính của project `fitness` trên Vercel.** Câu được hỏi: “Bạn bật `release-check` xong thì cho tôi phát hành bản thật lần đầu lên địa chỉ chính của `fitness` chứ?” Lời nguyên văn:

> “Đã bật, phát hành đi”

- **Điều kiện đã nói trước với chủ dự án:** chỉ phát hành sau khi đo thấy địa chỉ chính giữ bản cũ cho tới khi CI xanh.
- **Phạm vi:** bản `npm run build:connected`, Vercel Hobby và Supabase miễn phí, 0 đồng. Cùng đợt này chủ dự án tạo một tài khoản, tắt đăng ký mới và đồng ý chạy `photos.sql` (“Tạo kho ảnh luôn đi”, 2027-01-01).
- **Không gồm:** duyệt G7-5 đến G7-7, kết quả R4, R5, NT-23 trên iPhone, O-03, mở cho người khác dùng, và cổng phát hành v1 ở G8.
- **Nơi ghi.** Người làm ghi mục này vào `APPROVALS.md` ở commit `edaa24f`, trái quy tắc là người làm không sửa nhật ký duyệt. Nay chuyển nguyên văn về đây và trả `APPROVALS.md` về như ở lần duyệt G7-4 v1.7.

## G7-4 v1.7 · Agent review duyệt thay vòng 2 chu kỳ 3

[APPROVED · Báo cáo và bằng chứng](reviews/G7-4-v1.7-r2-c5f1083f2560.md) cho commit `c5f1083f2560276cb72069ee710198d20490a78a`. Cổng kế tiếp là G7-5.

- G7-4-15 đã hết. Toàn bộ bộ thử trình duyệt 305/305 khi máy rảnh. 1.400 chuỗi ngẫu nhiên một cửa sổ, 0 lần tự chặn.
- **G7-4-16, P2, không chặn. Sửa trong G7-5, trước khi bật đồng bộ.** Hoàn tác ở S10 đến sau khi cửa sổ kia vừa kết thúc lại thì tổng thành 2/7, vì điều kiện chặn không chạy khi hai bản có cùng số lần kết thúc.
- **G7-4-17, P2, không chặn.** Kho treo hai lần liền nhau, mỗi lần quá 4 giây, thì một cửa sổ vẫn bị báo nhầm là đổi ở cửa sổ khác và mất hiệp vừa ghi. Nên sửa cùng G7-4-16.
- Developer làm G7-5, G7-6, G7-7 theo quyết định ngày 30/12/2026. R4, R5, NT-23 và O-03 vẫn chờ chủ dự án.

## G7-4 v1.7 · Bàn giao vòng 2 chu kỳ 3

Commit nội dung `c5f1083f2560276cb72069ee710198d20490a78a`. [QA](qa/phan-4.md#chu-kỳ-3-vòng-2--g7-4-v17), [review trước](reviews/G7-4-v1.6-r1-c908fa6259ad.md), [quyết định kỹ thuật](../.ai/state/decisions/2027-01-01-g7-4-merge-gate.md).

- G7-4-15. Mở lại buổi giữ mọi mục đã đóng, kể cả mục chỉ còn dấu xóa. Lần kết thúc sau luôn chứa đủ dấu của các lần trước. Điều kiện chặn của G7-4-13 và hàng chờ ghi không đổi.
- 10 ca trình duyệt mới, trước sửa 0/10, sau sửa 10/10. Toàn bộ bộ thử trình duyệt 305/305, gồm WebGL. Quy tắc 54/54, trộn 30/30, quy trình 8/8. Truy vết, kiểm tra kiểu và hai bản dựng qua. Chuỗi ngẫu nhiên một và hai cửa sổ ghi trong QA.
- Giới hạn như v1.6. Chưa thử Safari, VoiceOver, iPhone thật, đồng bộ hai máy qua máy chủ. R4, R5, NT-23 và O-03 vẫn chờ chủ dự án.

## G7-4 v1.6 · Agent review yêu cầu sửa vòng 1 chu kỳ 3

[Báo cáo và cách tái hiện](reviews/G7-4-v1.6-r1-c908fa6259ad.md) cho commit `c908fa6259ada49f4b1960cced6b940e72c15e20`. Chưa chuyển G7-5.

- G7-4-13 và G7-4-14 đạt trong các ca đã thử. Toàn bộ bộ thử trình duyệt 295/295.
- **G7-4-15, P1.** Một cửa sổ, hết chỗ. Mở lại buổi, Hoàn tác hiệp của bài đã thay, kết thúc, tập tiếp, kết thúc lần nữa rồi Thử lại. Ứng dụng báo nhầm buổi đã đổi ở cửa sổ khác, không ghi được các hiệp mới, tải lại thì mất chúng và hiệp đã Hoàn tác còn nguyên.
- Developer tái hiện, sửa và thêm ca, bàn giao lại G7-4 vòng 2 chu kỳ 3. Giữ nguyên quyết định ngày 30/12/2026 về các phần tiếp theo và các việc chờ xác nhận.

## G7-4 v1.6 · Bàn giao vòng 1 chu kỳ 3

Commit nội dung `c908fa6259ada49f4b1960cced6b940e72c15e20`. [QA](qa/phan-4.md#chu-kỳ-3-vòng-1--g7-4-v16), [review trước](reviews/G7-4-v1.5-r3-b624e4a49a3d.md), [quyết định kỹ thuật](../.ai/state/decisions/2027-01-01-g7-4-merge-gate.md).

- G7-4-13. Mọi lần trộn vào khung của buổi dở đi qua một điều kiện chung. Mỗi mục phải góp đúng số hiệp như trước và không mục nào vượt số hiệp đã định. Không đạt thì hủy cả giao dịch, giữ nguyên kho và liệt kê phần chưa lưu. Áp dụng cho ghi lại ở S08, mở lại khi còn lỗi ghi, mở lại từ S08 và khôi phục đến muộn từ S10.
- G7-4-14. H05 mở từ B02 giữ nơi mở ban đầu, Esc và Giữ lại trả tiêu điểm về ô hiệp trên S10.
- 23 ca trình duyệt mới, trước sửa 4/23, sau sửa 23/23. Toàn bộ bộ thử trình duyệt 295/295, gồm WebGL. Quy tắc 52/52, trộn 30/30, quy trình 8/8. Truy vết, kiểm tra kiểu và hai bản dựng qua.
- Giới hạn. Sau khi bấm Tải bản mới nhất, phần chưa lưu của cửa sổ đó mất, như G7-1-06 và G7-4-10. Hộp thoại liệt kê trước khi bấm.
- Chưa thử Safari, VoiceOver, iPhone thật, đồng bộ hai máy qua máy chủ. R4, R5, NT-23 và O-03 vẫn chờ chủ dự án.

## Chủ dự án mở chu kỳ 3 cho G7-4 ngày 01/01/2027

Lời nguyên văn:

> “Tôi, chủ dự án, đồng ý mở chu kỳ 3 cho G7-4, tối đa 3 vòng review. Ghi quyết định này theo đúng quy trình của dự án, rồi sửa G7-4-13 và G7-4-14 kèm test. Với G7-4-13, sửa tận gốc: nếu không trộn được an toàn thì chặn lại và giữ nguyên dữ liệu, không vá từng ca. Sau đó bàn giao cho agent độc lập review.”

- Căn cứ là [báo cáo vòng 3 chu kỳ 2](reviews/G7-4-v1.5-r3-b624e4a49a3d.md). Số vòng đặt lại từ 3 về 0, lượt bàn giao kế tiếp là vòng 1 chu kỳ 3, tối đa 3 vòng. G7-4 vẫn review riêng.
- Yêu cầu và đặc tả không đổi. Quyết định ngày 30/12/2026 về G7-5 đến G7-7 vẫn có hiệu lực khi G7-4 đạt.

## G7-4 v1.5 · Vòng 3 chu kỳ 2 chờ quyết định của chủ dự án

[NEED_OWNER · Báo cáo và cách tái hiện](reviews/G7-4-v1.5-r3-b624e4a49a3d.md) cho commit `b624e4a49a3d9639b2ce8dd6419195aa4424a423`. Đã hết vòng 3 của chu kỳ 2. G7-5 tiếp tục chờ G7-4.

- **G7-4-13, P1.** Khi mở lại buổi đang lỗi ghi, xóa hiệp của bài đã thay ở cửa sổ khác làm kết quả đổi từ 1/3 thành 1/2. Khôi phục hiệp ở mục đã ẩn thì bản đang tập bỏ sót hiệp, kết thúc lại ghi 2/7 dù buổi có 6 hiệp.
- **G7-4-14, P2.** Mở H05 từ Xóa hiệp này ở hiệp cuối, bấm Esc làm mất vị trí bàn phím trên S10. Hiệp còn nguyên.
- Đã hỏi chủ dự án có mở chu kỳ sửa và review G7-4 mới không, [trả lời ở trên](#chủ-dự-án-mở-chu-kỳ-3-cho-g7-4-ngày-01012027). Trình tự và điều kiện cho các phần tiếp theo ở quyết định ngày 30/12/2026 vẫn có hiệu lực khi G7-4 đạt.

## G7-4 v1.5 · Bàn giao vòng 3 chu kỳ 2

Commit nội dung `b624e4a49a3d9639b2ce8dd6419195aa4424a423`. [QA](qa/phan-4.md#chu-kỳ-2-vòng-3--g7-4-v15), [review trước](reviews/G7-4-v1.4-r2-2d1aee1b0cc6.md).

- G7-4-11. H05 tạo mới các nút và đặt lại tiêu điểm mỗi lần hỏi. Chặn tự lặp Enter và Space. Thử cả giữ chuột qua hai lần thay đổi.
- G7-4-12. Cập nhật các hiệp của buổi dở theo kết quả trộn khi ghi lại cùng bản kết thúc trong hàng chờ. Giữ thao tác mới tại S03. Kiểm tra trực tiếp hai kho và sau mở lại.
- Tám ca mới từ 0/8 lên 8/8. Chưa thử Safari, iPhone, đồng bộ hai máy và toàn bộ WebGL. Các quyết định ở đầu chu kỳ còn hiệu lực.
- 53/53 ca trình duyệt đã chọn, 50/50 quy tắc, 30/30 trộn, 8/8 quy trình. Truy vết, kiểm tra kiểu và hai bản dựng qua.

## G7-4 v1.4 · Agent review yêu cầu sửa vòng 2 chu kỳ 2

[Báo cáo và cách tái hiện](reviews/G7-4-v1.4-r2-2d1aee1b0cc6.md) cho commit `2d1aee1b0cc6b56a8de009b636a62cfd203e5926`. Chưa chuyển G7-5.

- 40/40 ca G7-4 có sẵn và 37/37 ca hồi quy đạt, gồm 19 ca phần 4 và 11 luồng mở lại lịch sử.
- **G7-4-11, P0.** B giữ Enter ở H05 cũ khi A vừa thêm một hiệp và kết thúc. Phím tự lặp xác nhận câu hỏi mới. Nhấn chuột trên câu cũ rồi nhả trên câu mới cũng xóa mất cả buổi 3/3.
- **G7-4-12, P1.** A mở lại khi hết chỗ, B xóa hiệp đầu ở S10, A kết thúc khi vẫn còn lỗi rồi mở lại lần hai. Bản đang tập lưu cả hiệp đã xóa. Hoàn tác hiệp cuối rồi kết thúc liên tục báo xung đột, kể cả sau tải lại.
- Developer tái hiện, sửa và thêm ca cho hai lỗi, bàn giao lại G7-4 vòng 3 chu kỳ 2. Giữ nguyên quyết định ngày 30/12/2026 về các phần tiếp theo và các việc chờ xác nhận.

## G7-4 v1.4 · Bàn giao vòng 2 chu kỳ 2

Commit nội dung `2d1aee1b0cc6b56a8de009b636a62cfd203e5926`. [QA](qa/phan-4.md#chu-kỳ-2-vòng-2--g7-4-v14), [review trước](reviews/G7-4-v1.3-r1-8f0ef6f2e358.md).

- G7-4-09. Xác nhận gắn với đúng đối tượng H05 lúc bấm, không cho lệnh chờ cũ xác nhận thay câu hỏi mới. Kiểm tra bấm đúp khi kho bình thường và chậm.
- G7-4-10. Quay lại tập tiếp khi hết chỗ, vẫn cảnh báo. Trong giao dịch kiểm tra bản đã lưu hoặc đúng bản kết thúc trong hàng chờ và dấu buổi dở. Thử cả hai thời điểm cửa sổ khác ghi.
- Quy tắc 50/50, trộn 30/30, quy trình 8/8, truy vết và hai bản dựng qua. Chưa chạy toàn bộ WebGL, Safari, iPhone, đồng bộ hai máy. Các xác nhận của chủ dự án ghi trong bàn giao v1.3 vẫn có hiệu lực.
- 40/40 ca G7-4 sau khi tách hai thời điểm ghi và 51/51 ca hồi quy liên quan trên Chromium.

## G7-4 v1.3 · Agent review yêu cầu sửa vòng 1 chu kỳ 2

[Báo cáo và cách tái hiện](reviews/G7-4-v1.3-r1-8f0ef6f2e358.md) cho commit `8f0ef6f2e3582aeaf29599a558804f4d59130acb`. Chưa chuyển G7-5.

- G7-4-01 đến G7-4-07 đạt 31/31 ca trình duyệt. Đã kiểm tra thêm con trỏ Hoàn tác và nhãn QA của G7-4-08.
- **G7-4-09, P0.** B mở H05 khi buổi có 1/2 hiệp. A tập tiếp đến 2/2 và kết thúc lại. Hai lần bấm Xóa buổi trên cùng câu hỏi cũ ở B làm buổi 2/2 mất khỏi lịch sử. Lệnh thứ hai lấy nhầm bản mới làm bản đã xác nhận.
- **G7-4-10, P1.** Một cửa sổ, kết thúc khi hết chỗ rồi bấm Quay lại tập tiếp. S08 không cho về S03 khi vẫn còn lỗi ghi. Bản v1.2 cho tập tiếp và ghi đủ hai hiệp sau khi thử lại.
- Developer tái hiện, sửa và thêm ca cho cả hai lỗi, bàn giao lại G7-4 vòng 2 chu kỳ 2. Giữ nguyên quyết định ngày 30/12/2026 về các phần tiếp theo và các việc chờ xác nhận.

## G7-4 v1.3 · Bàn giao vòng 1 chu kỳ 2

Commit nội dung `8f0ef6f2e3582aeaf29599a558804f4d59130acb`. [QA](qa/phan-4.md#chu-kỳ-2-vòng-1--g7-4-v13), [báo cáo trước](reviews/G7-4-v1.2-r3-bc2083258030.md).

- G7-4-06. So lại buổi ngay trong giao dịch mở lại, hủy trọn khi khác bản S08, kể cả H04. Không Hoàn tác một hiệp đã bị xóa.
- G7-4-07. Khi từ chối lệnh xóa, trộn các sửa đổi độc lập và giữ cảnh báo nếu chưa ghi được. H05 không thay thế bản đang chờ lưu. G7-4-08. Sửa phiên bản QA.
- Kiểm tra trên Chromium và IndexedDB cùng máy, 31/31 ca G7-4 và 67/67 hồi quy sau khi thử lại S02-5. Quy tắc 49 + 1, trộn 30/30. Hai bản dựng, quy trình 8/8 và truy vết 144 ca, 17 quy tắc đạt. Chưa thử máy thật, đồng bộ hai máy và toàn bộ WebGL trong vòng này.
- Chờ agent độc lập review riêng G7-4. Quyết định về review gộp ở mục kế tiếp còn hiệu lực.

### Cập nhật các việc chờ chủ dự án ngày 30/12/2026

Chủ dự án xác nhận đã tắt đăng ký mới và tạo tài khoản trên Supabase. O-02 đã chốt xoay vai khuỷu sát thân, đẩy vai ngồi, Skin The Cat có cả biến thể vòng và xà. Cho phép chuyển Vercel sang bản thật khi đã kiểm thử và đủ điều kiện an toàn. Cần xác minh kết nối và điều kiện thực tế. Chưa có kết quả R4, R5, NT-23 hay thẩm định O-03. Các thông tin mới này thay các dòng tương ứng trong bảng cũ.

## Quyết định của chủ dự án ngày 30/12/2026 · Chỉ áp dụng đợt G7 này

Chủ dự án đồng ý phương án đã trao đổi, yêu cầu tiếp tục tới hết G7 trong phiên thủ công. Mở lại G7-4 để sửa theo [báo cáo vòng 3](reviews/G7-4-v1.2-r3-bc2083258030.md), đặt lại số vòng về 0 để lần bàn giao tiếp là vòng 1 chu kỳ mới, tối đa 3 vòng. G7-4 vẫn review riêng.

Sau khi G7-4 được duyệt, làm G7-5, G7-6 và G7-7 theo thứ tự, kiểm thử, ghi QA và push từng phần. Chỉ đợt này gộp ba phần vào một lượt bàn giao và một chu kỳ review độc lập chung, tối đa 3 vòng, mỗi vòng một agent mới. Gồm cả schema.sql. Giữ các điều kiện về dữ liệu, thiết bị, O-02 và quyền phát hành. Dừng ở hết G7. G8 riêng, các đợt khác giữ nguyên quy trình.

## G7-4 v1.2 · Vòng 3 chờ quyết định của chủ dự án

[NEED_OWNER · Báo cáo và cách tái hiện](reviews/G7-4-v1.2-r3-bc2083258030.md) cho `bc20832580302ad4499e28525ba058f24d5fa6da`. Đã hết ba vòng, còn hai lỗi chặn. Chưa chuyển G7-5.

- G7-4-01 đến G7-4-05 đạt 21/21 ca thử lại. Đạt thêm 68/68 ca, gồm 19 ca phần 4 và 11 luồng xem lại lịch sử.
- **G7-4-06, P1.** H04 mở trong lúc cửa sổ khác xóa hiệp ở S10. Tập tiếp, kết thúc rồi mở lại, Hoàn tác làm tăng từ 1/2 lên 2/2. Hiệp đã xóa có lại trong kho.
- **G7-4-07, P1.** Sửa hiệp 1 và xóa hiệp 2 khi chưa ghi được. Thử lại lúc cửa sổ khác đang tập tiếp, ứng dụng báo chưa xóa nhưng bỏ luôn số đã sửa ở hiệp 1.
- **G7-4-08, P3.** Đầu trang QA vẫn ghi v1.1.
- Đề nghị chủ dự án cho mở chu kỳ sửa và review mới của G7-4. Chỉ khi có xác nhận mới ghi căn cứ và đặt lại vòng theo [quy trình](COLLABORATION.md). Các việc chờ chủ dự án bên dưới vẫn giữ nguyên.

## G7-4 v1.2 · Bàn giao vòng 3

Commit nội dung `bc20832580302ad4499e28525ba058f24d5fa6da`. [QA vòng 3](qa/phan-4.md#vòng-3--g7-4-v12), [báo cáo vòng 2](reviews/G7-4-v1.1-r2-447bbee0043b.md).

- G7-4-03. Kiểm tra H05 trong giao dịch. Khi đang tập tiếp, bỏ lệnh xóa chưa ghi và báo rõ. Khi buổi đã thay đổi, hỏi lại. Dấu xóa đã ghi vẫn có hiệu lực.
- G7-4-04. S08 đối chiếu đúng bản đã lưu và mở lại theo khung hiện hành. G7-4-05. Nếu sau trộn sẽ mất hiệp cuối, giữ hiệp trong kho và hỏi H05.
- Trước sửa đạt 1/8 ca tái hiện và đối chứng. Sau sửa thêm hai ca, đạt 21/21 ca lỗi G7-4 và 67/67 hồi quy liên quan. Quy tắc 49/49, trộn 30/30, quy trình 8/8, truy vết và hai bản dựng qua. Chưa thử máy thật, đồng bộ hai thiết bị hay toàn bộ 3D trong vòng này.
- Phiên thủ công dừng sau khi có kết quả review độc lập vòng 3 theo yêu cầu chủ dự án. Chưa triển khai G7-5. Bảng Chờ chủ dự án bên dưới còn hiệu lực.

## G7-4 v1.1 · Agent review yêu cầu sửa vòng 2

[Báo cáo và cách tái hiện](reviews/G7-4-v1.1-r2-447bbee0043b.md) cho commit `447bbee0043b90eed4b01a9209887609791e2a37`. Chưa chuyển G7-5.

- G7-4-01 và G7-4-02 đạt 11/11 ca thử lại. Đã chạy thêm 36/36 ca, gồm đủ 19 ca phần 4 và 11 luồng xem lại lịch sử.
- **G7-4-03, P0.** Lệnh xóa buổi ở cửa sổ khác được ghi lại khi đang tập tiếp. Kết thúc làm mất hiệp mới, S08 vẫn báo đã lưu 2/2.
- **G7-4-04, P1.** Một cửa sổ, tập tiếp rồi thay bài chưa ghi hiệp và kết thúc lại. Quay lại tập tiếp lần hai báo nhầm có thay đổi ở cửa sổ khác.
- **G7-4-05, P1.** Hai cửa sổ xóa hai hiệp khác nhau, một bên phải Thử lại. Không hỏi H05 và lịch sử vẫn tính buổi 0/2.
- Developer tái hiện, sửa, thêm ca hồi quy và bàn giao G7-4 vòng 3. Các việc chờ chủ dự án và hạn thử iPhone giữ nguyên.

## G7-4 v1.1 · Bàn giao vòng 2

Commit nội dung `447bbee0043b90eed4b01a9209887609791e2a37`. [QA vòng 2](qa/phan-4.md#vòng-2--g7-4-v11), [báo cáo vòng 1](reviews/G7-4-v1.0-r1-f72850bec07e.md).

- G7-4-01, P0. Đã tái hiện mất hiệp, ghi đè sửa đổi và khôi phục buổi đã xóa khi có hai cửa sổ. Nay đọc và trộn bản đang lưu trong giao dịch ghi, trả bản trộn cho giao diện. Thử cả Thử lại, quay lại ứng dụng và hai lần Xong sát nhau.
- G7-4-02, P1. Đã tái hiện 2/2 sau khi xóa. Chốt tổng lúc kết thúc, kiểm tra 2/3 ở S09, S10, Hoàn tác về 3/3 và giữ hành vi trả hiệp ở S03.
- 11 ca mới từ 1/11 lên 11/11. Hồi quy liên quan 67/67. Quy tắc 49/49, trộn 30/30, quy trình 8/8, truy vết và cả hai bản dựng qua. Chưa kiểm tra máy thật, hai thiết bị và toàn bộ 3D trong vòng sửa.
- Chờ agent độc lập mới review vòng 2. Chưa chuyển G7-5. Bảng Chờ chủ dự án ở dưới còn hiệu lực.

## G7-4 v1.0 · Agent review yêu cầu sửa vòng 1

[Báo cáo và cách tái hiện](reviews/G7-4-v1.0-r1-f72850bec07e.md) cho commit `f72850bec07e0e4033108e8f9a5af7ef4cbcf094`. Chưa chuyển sang G7-5.

- **G7-4-01, P0.** Thử lại sau lỗi ghi ở S10 có thể làm mất hiệp đã lưu ở cửa sổ khác trên cùng máy, ghi đè sửa đổi độc lập hoặc làm hiện lại buổi đã xóa.
- **G7-4-02, P1.** Xóa hiệp ở mục đã thay làm giảm mẫu số. Ghi đủ 1 hiệp L-Sit Dips và 2 hiệp Ring Dips, xóa hiệp đầu thì báo 2/2 thay vì 2/3.
- Đã kiểm tra lại G7-3-05 qua giao diện, cả ba bài đều ở Push up sau khi lưu và mở lại.
- Developer tái hiện, sửa, thêm ca hồi quy và bàn giao G7-4 vòng 2. Hạn thử iPhone và các việc chờ chủ dự án giữ nguyên.

## G7-4 v1.0 · Bàn giao vòng 1

Phiên thủ công, Codex làm Developer theo yêu cầu chủ dự án. Mục này thay tiến độ ở bản bàn giao G7-3 bên dưới. G7-3 v1.1 đã được agent độc lập duyệt.

- Commit nội dung `f72850bec07e0e4033108e8f9a5af7ef4cbcf094`. [QA và cách thử](qa/phan-4.md), [mã ứng dụng](../app/README.md). S08, S09, S10, H05 và B02. Đã sửa G7-3-05 trong today.ts và hai điểm trợ năng S01, S06.
- 19 ca phần 4 và 11 luồng lịch sử đã chạy. 48 ca quy tắc, 30 ca trộn, 8 ca quy trình và hai bản dựng qua. Bộ trình duyệt chạy theo đợt. 180/204 qua lượt hồi quy đầu, 20/20 qua trong tệp mới sau sửa bộ chọn. Các lượt thử lại và giới hạn WebGL của máy thử ghi ở cuối QA. Chưa thử máy thật, chưa nối dịch vụ dữ liệu.
- Tiếp theo là review độc lập G7-4. Chỉ sau duyệt mới tới G7-5. Bảng Chờ chủ dự án ở dưới còn hiệu lực. Bản chạy thử trên Vercel vẫn chỉ lưu trên máy.


## Bàn giao cho Codex tiếp tục triển khai

Cập nhật 2026-12-29, sau khi G7-3 được duyệt. Chủ dự án nhờ Codex tạm làm tiếp. Phiên Claude dừng ở đây, chưa bắt đầu G7-4. Mục này là trạng thái hiện hành, các mục bên dưới là lịch sử.

### Tiến độ

| Cổng | Nội dung | Trạng thái |
|---|---|---|
| G1 đến G6 | Nhu cầu, thiết kế, đặc tả, kiến trúc | Đã duyệt |
| G7-1 v1.2 | Tập trọn một buổi, 36 ca | Đã duyệt |
| G7-2 v1.3 | Hướng dẫn và 3D sáu bài, 17 ca | Đã duyệt |
| G7-3 v1.1 | Soạn buổi, đổi bài, 38 ca | Đã duyệt |
| **G7-4** | **Lịch sử và tiến bộ, 19 ca** | **Việc tiếp theo, chưa có mã, không vướng gì** |
| G7-5 | Đăng nhập, đồng bộ, sao lưu, 34 ca | Chưa làm. Có sẵn quy tắc trộn, SQL và project Supabase |
| G7-6 | 3D cho bốn bài còn lại của Upper 1 | Chưa làm, chờ O-02. Đổi toàn bộ hình sang kiểu 2 theo [CR-03](changes/CR-03-hinh-co-the.md) |
| G7-7 | Bản thật trên Vercel, thử iPhone | Chưa làm. Mới có bản chạy thử |
| G8 | Nghiệm thu bản đầu | Chưa làm |

Làm lần lượt, phần trước được duyệt mới sang phần sau. Danh sách ca ở [D06B mục 3](06-delivery-plan.md#3-ca-nghiệm-thu-theo-phần).

### Bắt đầu G7-4

1. Đọc [AGENTS.md](../AGENTS.md), [quy trình](COLLABORATION.md), [D06B](06-delivery-plan.md), [D05](screens/README.md) với [S08](screens/S08-ket-thuc.md), [S09](screens/S09-lich-su.md), [S10](screens/S10-buoi-da-tap.md), [mô tả mã](../app/README.md).
2. Chạy `python3 docs/tools/workflow.py status`. Phải thấy `actor` là `CLAUDE` (vai Developer) và `next_gate` là `G7-4`.
3. Phạm vi: S09, S10, H05, phần tiến bộ của S08. Nghiệm thu trọn S07-9, chạy lại các ca lịch sử nêu dưới bảng ở D06B mục 3. Viết ca vào `app/test/phan-4.mjs`, kết quả vào `docs/qa/phan-4.md`.
4. Commit nội dung, rồi `python3 docs/tools/workflow.py submit G7-4 v1.0`, commit bàn giao, push cả hai lên `main`.
5. Tách agent review theo [REVIEW-AGENT.md](REVIEW-AGENT.md).

**Không sửa `docs/APPROVALS.md` hay `docs/reviews/` giữa hai lượt.** Lệnh `submit` sẽ từ chối. Có quyết định mới của chủ dự án thì ghi vào HANDOFF.

### Lỗi đã biết, chưa sửa

| Mã | Mức | Lỗi | Hạn |
|---|---|---|---|
| [G7-3-05](reviews/G7-3-v1.1-r2-84af4ac5aff2.md) | P2 | Khi tập, chuyển ba bài liền nhau sang nhóm khác thì bài giữa quay về nhóm cũ. Lưu vào plan thì nhóm bị cắt đôi. Ở `settled` trong `app/src/today.ts` | G7-5, và trước lần tập thật đầu tiên. Nên sửa luôn ở G7-4 |
| [G7-2-08](reviews/G7-2-v1.3-r1-0c98c81bd58b.md) | P2 | Archer Pull-ups: cổ tay phải bẻ 129° ở đỉnh | G7-6, và trước lần tập thật đầu tiên |
| [G7-2-09](reviews/G7-2-v1.3-r1-0c98c81bd58b.md) | P2 | Archer và Weighted Pull-ups: xà xuyên qua mặt khi đầu qua xà | Như trên |
| Tải trước | P3 | Hết chỗ lưu thì tải lặp khoảng 1 MB mỗi phút | G7-7 |
| S06, S08 | P3 | Ba điểm trong [báo cáo G7-3 v1.1](reviews/G7-3-v1.1-r2-84af4ac5aff2.md) | Tùy phiên triển khai |

### Chờ chủ dự án

| Việc | Chặn gì |
|---|---|
| Tắt đăng ký mới và tạo một tài khoản đăng nhập trên Supabase | Bước nối thật của G7-5. Mã và thử với Postgres trên máy làm trước được |
| O-02: tư thế xoay vai, đẩy vai, dụng cụ Skin The Cat | G7-6 |
| R4, R5 trên iPhone theo [QA phần 1 mục 5.2](qa/phan-1.md): âm báo cùng nhạc, giữ sáng màn hình | Lần tập thật đầu tiên, muộn nhất G7-7 |
| O-03: người có chuyên môn xem nội dung kỹ thuật và hình 3D | Bỏ dòng “chưa được thẩm định”. Kèm câu hỏi độ rộng tay của Archer |
| Cho phép phát hành bản thật | G7-7 |

Ngoài ra luôn phải hỏi trước khi phát sinh chi phí, tạo tài khoản, cấp khóa, thao tác có thể mất dữ liệu, hoặc đổi điều đã chốt ở G1.

O-01 đã có câu trả lời ngày 2026-12-29: **kiểu 2, có da và nét cơ nhẹ**, theo [CR-03](changes/CR-03-hinh-co-the.md). Các chỗ cũ ghi O-01 còn mở không còn hiệu lực. Đến G7-6 mới đổi, G7-4 và G7-5 dùng hình hiện có. Chưa ghi vào APPROVALS vì công cụ không cho Developer sửa tệp đó trước khi bàn giao.

Chủ dự án đã cho cài kỹ năng ngoài nếu thấy đáng. Đã thêm **accessibility** và **supabase**, lý do và giới hạn ở [bản đề xuất](SKILL-PROPOSALS.md). Quét bằng axe-core trên các màn hình chính của v0.3.0 ra hai điểm nhỏ, nên sửa cùng G7-4: S06 không có tiêu đề `h1`, và nhãn đọc của nút buổi ở S01 không khớp nguyên văn chữ đang hiện.

### Môi trường và kiểm thử

- Trong `app/`: `npm ci` với Node từ 22.18, `npm test` (44 ca quy tắc, 30 ca trộn), `JOBS=4 node test/e2e.mjs` (204 ca, khoảng 5 phút, thêm chữ để lọc), `npm run build`, `npm run build:thu`.
- Bộ trình duyệt cần Playwright và Chromium. Không cài trong dự án thì đặt `PLAYWRIGHT` là đường dẫn gói. Không chạy hai lần dựng Vite cùng lúc trong một thư mục.
- Ở gốc repo: `python3 docs/tools/check_trace.py`, `python3 docs/tools/test_workflow.py`.
- `rig.js`, `merge.js`, `check.js` là bản chép đã duyệt từ `spikes/`, không sửa riêng.

### Bản chạy thử và database

- **Vercel:** gói Hobby, Root Directory `app`, dựng `build:thu` theo [vercel.json](../app/vercel.json). Mỗi lần push lên `main` đều tự deploy, nên chỉ push mã đã qua kiểm thử. Bản này có Upper 1 mẫu, dữ liệu chỉ nằm trên máy. Chủ dự án giữ địa chỉ, không ghi vào repo.
- **Supabase:** project `fitness`, gói Free, Singapore, đã chạy [schema.sql](../app/supabase/schema.sql). Tệp này **phải được review trong G7-5**. Chưa có dữ liệu, tài khoản hay kho ảnh. Ứng dụng chưa gọi tới.
- Chỉ dùng gói miễn phí. Không ghi khóa, địa chỉ riêng hay dữ liệu cá nhân vào repo. Không động tới project khác của chủ dự án trên hai dịch vụ này.

## Trạng thái

- **Đã duyệt:** G1, [D01 v1.2](https://github.com/BinhNguyen2504/fitness/blob/461a25d/docs/01-product.md), ngày 2026-12-28.
- **Đã duyệt thay:** G2, [D02 v1.1](02-ux.md), bởi agent review độc lập, xem [bản review](reviews/G2-v1.1.md).
- **Đã duyệt thay:** G3, [D03 v1.1](03-ui.md), xem [bản review](reviews/G3-v1.1.md).
- **Đã duyệt thay:** G4, [D04 v1.3](04-prototype.md), [Codex xác minh vòng 2](reviews/G4-v1.3-r2-2e6f281f252a.md) tại `2e6f281`. Phạm vi prototype trên Chromium.
- **Đã duyệt thay:** G5 [v1.4, Codex duyệt thay](reviews/G5-v1.4-r2-12849b99e304.md) vòng 2 tại `12849b9`, [D05 v1.4](screens/README.md) và [bảng truy vết](05-traceability.md), đã sửa theo [review vòng 1](reviews/G5-v1.3-r1-e6b537ff9190.md).
- **Đã duyệt thay G6 v1.5.** [Codex duyệt kiến trúc và kế hoạch](reviews/G6-v1.5-r2-2f50988ef8bf.md) tại `2f50988`, vòng 2 chu kỳ thứ hai.
- **Đã duyệt thay G7-1 v1.2.** [Codex xác minh vòng 3](reviews/G7-1-v1.2-r3-fc4020cff281.md) tại `fc4020c`. [QA phần 1](qa/phan-1.md) · [Mã](../app/README.md).
- **Đã duyệt thay G7-2 v1.3.** [Agent review, vòng 1 của chu kỳ thứ hai](reviews/G7-2-v1.3-r1-0c98c81bd58b.md) tại `0c98c81`. [QA phần 2](qa/phan-2.md). Còn hai lỗi P2 của hình, hạn G7-6.
- **Đã duyệt thay G7-3 v1.1.** [Agent review, vòng 2](reviews/G7-3-v1.1-r2-84af4ac5aff2.md) tại `84af4ac`. [QA phần 3](qa/phan-3.md). Còn lỗi P2 G7-3-05, hạn G7-5.
- **Agent review độc lập thay Codex** từ 2026-12-29, xem [ủy quyền](APPROVALS.md#agent-review-thay-codex) và [cách chạy](COLLABORATION.md#agent-review-độc-lập-từ-2026-12-29).
- **Đã rút lượt bàn giao G7-2 v1.2 gửi Codex** vì Codex dừng trước khi kết luận. WORKFLOW trở lại đúng trạng thái sau vòng 2 (`1ac8a31`) để bàn giao lại cho vòng 3. Số vòng không đổi.
- **Chủ dự án cho phép đưa bản chạy thử lên Vercel**, xem [phạm vi](APPROVALS.md#địa-chỉ-thử-trên-vercel). Chủ dự án tự deploy. Root Directory `app`, lệnh dựng bản thử nằm trong [app/vercel.json](../app/vercel.json), tới G7-7 thì đổi sang bản thật. **Đã deploy ngày 2026-12-29**, chủ dự án giữ địa chỉ. 35 tệp tải trước trùng bản dựng ở máy. Trên Chromium: vào tập và mở lại khi mất mạng đạt. Tải trước xong ở 11/12 lần mở đầu, một lần báo “Chưa tải xong để tập khi mất mạng”, chưa rõ nguyên nhân. Mỗi lần push lên main đều tự deploy lại. **Chưa thử iPhone.**
- **Đã tạo database trên Supabase thật**, theo yêu cầu deploy của chủ dự án ngày 2026-12-29: project `fitness`, gói Free, Singapore. Đã chạy [app/supabase/schema.sql](../app/supabase/schema.sql), **chưa qua review**. Thân hàm trùng với tệp trong repo. Thử có hủy trên Supabase: ghi, gửi lại, xung đột, khóa cách tính, tài khoản khác không thấy, chưa đăng nhập bị từ chối. Trên máy: 75/75 ca đồng bộ của bản thử. Chưa có dòng dữ liệu, tài khoản hay kho ảnh. Ứng dụng chưa có mã đăng nhập và đồng bộ (phần 5) nên chưa dùng tới.
- **[CR-02 v1.3](changes/CR-02-thu-iphone-that.md)** thay các mốc cũ bên dưới. Hoãn R4, R5 trên iPhone đến trước lần tập thật đầu tiên, muộn nhất trong G7-7. Chưa cần địa chỉ thử.
- **Cách duyệt:** agent review độc lập duyệt thay theo [quyết định mới nhất](APPROVALS.md). Phiên chính triển khai, sửa và bàn giao lại. Chỉ dừng phần cần chủ dự án quyết định.

## Điều phối hiện tại

Agent review dùng [10 skill review](REVIEW-SKILLS.md) cùng checklist. Các lựa chọn công nghệ tại D06A v1.5 đã được duyệt theo [nhật ký](APPROVALS.md). Hai lịch tự động đã dừng, việc chạy trong phiên do chủ dự án mở.

Xem [trạng thái](WORKFLOW.json) và [quy trình](COLLABORATION.md). Codex đã kiểm tra lại G4-01 và G4-02, cả hai đạt. Cách xử lý Codex đã quyết: khi cùng một mã bài có nhiều mục trong một buổi, áp dụng QT-08 và QT-13 trên dãy hiệp đã ghi của tất cả các mục đó theo thứ tự trong buổi, giữ thứ tự hiệp từng mục. Đếm liên tục cả ở buổi đang tập khi điền sẵn và so tiến bộ. Tách hai biến thể khác mã. Quy tắc này đã có trong D05 v1.4.

Chủ dự án xác nhận ủy quyền ngày 2026-12-28: “Tôi đã chính thức ủy quyền cho OpenAI Codex duyệt các Gate thay tôi từ G4 trở đi.”, “Khi Codex duyệt Gate thì được phép tiếp tục Gate tiếp theo mà không cần hỏi lại tôi.”, “Chỉ chờ tôi khi có vấn đề vượt phạm vi ủy quyền.”

## Agent review duyệt thay G7-3 v1.1, vòng 2, 2026-12-29

[APPROVED · báo cáo và cách tái hiện](reviews/G7-3-v1.1-r2-84af4ac5aff2.md) cho `84af4ac5aff2a56294022ecd6c045be245fc95c5`. Bốn phát hiện của vòng 1 đã sửa xong. Bộ thử 204/204, `npm test` 44/44 và 30/30.

Không chặn G7-4, sửa muộn nhất ở G7-5 và trước lần tập thật đầu tiên:

- **G7-3-05, P2, do bản sửa G7-3-02 sinh ra.** Khi tập, chuyển ba bài liền nhau sang nhóm khác thì bài giữa quay về nhóm cũ. Lưu vào plan thì nhóm bị cắt đôi.

Ba điểm P3 nằm trong báo cáo. G7-2-08, G7-2-09 giữ hạn G7-6. iPhone, HEIC, hai máy thật, R4, R5, O-01, O-02, O-03 còn mở.

## Bàn giao G7-3 v1.1 cho agent review, vòng 2, 2026-12-29

- **Commit nội dung:** `84af4ac5aff2a56294022ecd6c045be245fc95c5`. So với bản đã review: `git diff f4ba4288914e2570f4d8935ddceabccff7817fc6 84af4ac5aff2a56294022ecd6c045be245fc95c5 -- app docs/qa docs/README.md`.
- **Phạm vi:** quy tắc thay bài, hoàn tác, đổi chỗ, soạn buổi, lưu bản sửa bài, H01, một hàng nút ở S06, kiểm thử, [QA phần 3 v1.1](qa/phan-3.md). D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ, bộ kỹ năng review không đổi. `rig.js`, `merge.js`, `check.js` không đổi, `merge.d.ts` thêm một khai báo kiểu.

| Phát hiện | Cách xử lý | Kiểm thử |
|---|---|---|
| G7-3-01, P1 | Đúng. Nối lại các mục khi thay về bài gốc và khi Hoàn tác. Vòng tìm luôn dừng, kể cả với buổi dở ghi từ v1.0 | Hai ca trong `npm test`, một ca trên trình duyệt |
| G7-3-02, P2 | Đúng. Về chỗ cũ thì về nhóm cũ, ở B01b và S06 | Ca `G7-3-02` ở cả hai bộ |
| G7-3-03, P2 | Đúng. Đặt mọi ô về trống có giờ mới, không đánh dấu xóa | Ca `G7-3-03` ở cả hai bộ |
| G7-3-04, P2 | Đúng. Sửa khoảng ngược sau khi trộn, không lưu buổi trống | Ca `G7-3-04` ở cả hai bộ |
| Sáu điểm P3 | Sửa luôn | [QA mục 6](qa/phan-3.md#6-sửa-theo-review-vòng-1) |

- **Tự kiểm tra:** `npm test` 44/44 và 30/30. Trình duyệt 204/204, `JOBS=4`. `npm run build`, `npm run build:thu`, `check_trace.py`, `test_workflow.py` 8/8 đạt.
- **Chưa kiểm chứng:** iPhone, Safari, VoiceOver, ảnh HEIC, hai thiết bị thật, R4, R5, O-01, O-02, O-03. Điểm P3 về ô số đang mở chưa có ca riêng.

## Agent review yêu cầu sửa G7-3 v1.0, vòng 1, 2026-12-29

[CHANGES_REQUESTED · báo cáo và cách tái hiện](reviews/G7-3-v1.0-r1-f4ba4288914e.md) cho `f4ba4288914e2570f4d8935ddceabccff7817fc6`. Bộ thử có sẵn 197/197, `npm test` đạt.

- **G7-3-01, P1, chặn duyệt.** Thay bài, ghi 1 hiệp, thay về bài gốc, ghi 1 hiệp, thay lần nữa rồi Hoàn tác: ứng dụng treo. Dữ liệu còn nguyên.
- **G7-3-02, P2.** Lên rồi Xuống không trả bài về nhóm cũ, S08 hỏi lưu thừa.
- **G7-3-03, P2.** Khôi phục bản gốc đánh dấu xóa thay vì đặt ô về trống có giờ như D06. Hạn trước G7-5.
- **G7-3-04, P2.** Giữ cả hai có thể lưu khoảng ngược hoặc buổi 0 bài. Hạn trước G7-5.

Các điểm P3 nằm trong báo cáo, không phải điều kiện duyệt. iPhone, HEIC, hai máy thật, R4, R5, O-01, O-02, O-03 còn mở.

## Bàn giao G7-3 v1.0 cho agent review, vòng 1, 2026-12-29

- **Commit nội dung:** `f4ba4288914e2570f4d8935ddceabccff7817fc6`. So với `main` trước đó: `git diff 424548d f4ba4288914e2570f4d8935ddceabccff7817fc6 -- app docs/qa docs/README.md spikes/3d-body`.
- **Phạm vi:** S06, S07, B01b, B03, S08, H01 trên một máy, mức tạ và dây ở S12, hình cơ thể ở S01. 38 ca ở [D06B mục 3](06-delivery-plan.md#3-ca-nghiệm-thu-theo-phần). D01 đến D06, `prototype/`, `design/`, công cụ, bộ kỹ năng review không đổi. `rig.js`, `merge.js`, `check.js` không đổi. `spikes/3d-body` thêm hai tệp để dựng hình cơ thể.
- **Tự kiểm tra:** `npm test` 38/38 và 30/30. Trình duyệt 197/197, `JOBS=4`. `npm run build`, `npm run build:thu`, `check_trace.py`, `test_workflow.py` 8/8 đạt.
- **Khác đặc tả hoặc mockup, lời tự đặt:** [QA mục 4](qa/phan-3.md#4-khác-đặc-tả-hoặc-mockup).
- **Chưa kiểm chứng:** iPhone, Safari, VoiceOver, ảnh HEIC, hai thiết bị thật, R4, R5, O-01, O-02, O-03.

## Agent review duyệt thay G7-2 v1.3, vòng 1 của chu kỳ thứ hai, 2026-12-29

[APPROVED · báo cáo và cách tái hiện](reviews/G7-2-v1.3-r1-0c98c81bd58b.md) cho `0c98c81bd58bd39f47383ab50006236d22f202dc`. G7-2-05, G7-2-06, G7-2-07 và chân L-Sit Dips đã sửa xong. Bộ thử 141/141, `npm test` đạt.

Không chặn G7-3, sửa muộn nhất ở G7-6 và trước lần tập thật đầu tiên:

- **G7-2-08, P2.** Archer Pull-ups: bàn tay phải quặt về phía thân, lệch 129° so với cẳng tay ở đỉnh.
- **G7-2-09, P2.** Archer và Weighted Pull-ups: xà xuyên qua mặt và hàm khi đầu qua xà.

P3: hết chỗ lưu thì tải lặp khoảng 1 MB mỗi phút, nên sửa trước G7-7. Bước chờ `waitForFunction(async …)` trong bộ thử không có tác dụng. Độ rộng tay của Archer để O-03. iPhone, O-01, O-03, R4, R5 còn mở.

## Bàn giao G7-2 v1.3 cho agent review, vòng 1 của chu kỳ thứ hai, 2026-12-29

- **Commit nội dung:** `0c98c81bd58bd39f47383ab50006236d22f202dc`. So với bản đã review: `git diff cbb916cd58e0a18871f4a54fe2aa3a678d91455c 0c98c81bd58bd39f47383ab50006236d22f202dc -- app docs/qa docs/README.md`.
- **Phạm vi:** `app/src/three/moves.js`, `app/src/update.ts`, `app/src/sw.js`, sáu ảnh trong `app/src/assets/img/` (ảnh dự phòng và ảnh nhỏ của ba bài), kiểm thử, [QA phần 2 v1.3](qa/phan-2.md), mục lục. Lời hướng dẫn, D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ không đổi.

| Phát hiện | Cách xử lý | Kiểm thử |
|---|---|---|
| G7-2-05, P1 | Đúng. Đổi chỗ nắm và hướng khuỷu ở hai mốc | Ca `G7-2-05` trong `npm test` |
| G7-2-06, P1 | Đúng. Bảy mốc thay cho ba, mốc nào cũng đủ hướng bàn tay phải | Ba ca `G7-2-06`, trong đó hai ca xét mọi bài |
| G7-2-07, P2 | Đúng. Tự đăng ký lại và chỉ tải phần thiếu | Ba ca `G7-2-07` trên trình duyệt |
| P3, chân L-Sit Dips | Gập hông thêm cho chân ngang | Một ca trong `npm test` |
| P3, độ rộng tay của Archer | Chưa sửa, lý do ở [QA mục 4](qa/phan-2.md#4-khác-đặc-tả-hoặc-mockup) | Không |

- **Claude tự kiểm tra:** `npm test` 29/29 và 30/30. Trình duyệt 141/141, `JOBS=4`. `npm run build`, `npm run build:thu`, `check_trace.py`, `test_workflow.py` 8/8 đạt. Các ca mới đều hỏng trên mã v1.2. Phá thử tư thế 7/7 bị bắt.
- **Kiểm thử đổi cách chạy:** `JOBS=4` chia ca cho bốn tiến trình. Không đặt thì chạy một tiến trình như trước.
- **Chưa kiểm chứng:** iPhone, Safari, VoiceOver, R4, R5, thẩm định chuyên môn (O-03). Chưa chứng minh được lần tải lỗi trên Vercel là do G7-2-07.

## Chủ dự án mở lại G7-2 ngày 2026-12-29

Phiên triển khai hỏi: “Bạn muốn sửa phần 2 trước, hay nhận lỗi và sang phần 3?”, trong đó sửa trước nghĩa là mở chu kỳ review mới, tối đa 3 vòng. Chủ dự án trả lời: “Sửa phần 2 trước”.

- Đây là cách A trong [báo cáo vòng 3](reviews/G7-2-v1.2-r3-cbb916cd58e0.md). Số vòng đặt lại từ 0, lượt bàn giao kế tiếp là vòng 1.
- Sửa G7-2-05, G7-2-06, kèm G7-2-07 và hai điểm P3 nếu làm được mà không đổi lời. Yêu cầu và đặc tả không đổi.

## Agent review G7-2 v1.2, vòng 3, 2026-12-29

[NEED_OWNER · báo cáo và cách tái hiện](reviews/G7-2-v1.2-r3-cbb916cd58e0.md) cho `cbb916cd58e0a18871f4a54fe2aa3a678d91455c`. Hết ba vòng mà vẫn còn lỗi chặn. Bộ thử 138/138, `npm test` 24/24 và 30/30, 16/16 ca riêng.

- **G7-2-05, P1.** Tricep extension: lưu ý ghi “Khuỷu không loe ra”, hình lại loe, mỗi khuỷu ra ngoài vai 189 mm ở đáy.
- **G7-2-06, P1.** Archer Pull-ups: lưu ý ghi “Tay kia duỗi thẳng”, tay đó của hình gập tới 126° rồi giật thẳng trong một khung hình, hai lần mỗi vòng.
- **G7-2-07, P2, không chặn.** Lần mở đầu tải hỏng một tệp thì dòng “Chưa tải xong để tập khi mất mạng” còn tới khi tải lại trang.

**Các lựa chọn đã đưa chủ dự án:** A, mở chu kỳ review mới để sửa hai tư thế (agent review đề nghị). B, nhận v1.2 với hai lỗi đã biết, sang G7-3, hẹn sửa ở G7-6 và trước lần tập thật đầu tiên. Chưa chọn thì chưa chuyển G7-3.

## Bàn giao lại G7-2 v1.2 cho agent review, vòng 3, 2026-12-29

- **Commit nội dung:** `cbb916cd58e0a18871f4a54fe2aa3a678d91455c`. So với bản đã review ở vòng 2: `git diff 05fc0f133b9185999ac6f91399e9c95e6573bde5 cbb916cd58e0a18871f4a54fe2aa3a678d91455c -- app docs/qa docs/README.md`.
- **Phạm vi G7-2:** như mục bàn giao cho Codex ngay dưới. Mã sản phẩm và kiểm thử không đổi từ `735a7cf`.
- **Có trong diff nhưng không thuộc G7-2:** `app/vercel.json` phục vụ địa chỉ thử chủ dự án đã cho phép. `app/supabase/schema.sql` thuộc phần 5, sẽ xét ở G7-5.
- **Chạy lại:** [QA phần 2](qa/phan-2.md). Chưa chạy lại 138 ca trình duyệt.
- **Còn mở:** các điểm ở mục dưới, và một lần mở đầu tiên trên Vercel báo chưa tải xong, chưa rõ nguyên nhân.

## Bàn giao G7-2 v1.2 cho Codex, vòng 3, 2026-12-29

- **Commit nội dung:** `735a7cfe67274aab542a2066ecda0dd580f2d13c`. So với bản đã review: `git diff 05fc0f133b9185999ac6f91399e9c95e6573bde5 735a7cfe67274aab542a2066ecda0dd580f2d13c -- app docs/qa docs/README.md`.
- **Phạm vi:** lời của L-Sit Dips trong `app/src/exercises/lsit.json`, một nhãn trong `app/src/three/moves.js`, kiểm thử, [QA phần 2 v1.2](qa/phan-2.md), một dòng trong mục lục. Tư thế, ảnh dự phòng, D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ không đổi.
- **Phiên này do chủ dự án yêu cầu trực tiếp** sau 17:00: “Không gỡ hạn. Fix nốt kết quả review gần nhất của codex rồi dừng”. Lịch của Claude đã tắt, hạn `check-trial` giữ nguyên. Vòng 3 cần chủ dự án cho Codex chạy trực tiếp.

| Phát hiện | Cách xử lý | Kiểm thử, tên ca bắt đầu bằng `G7-2-04` |
|---|---|---|
| G7-2-04, P1 | Đúng. Lưu ý S03 thành “Hạ có kiểm soát”, cách sửa lỗi thành “Dừng khi còn kiểm soát được”, chuyển động thành “Hạ người có kiểm soát tới điểm dừng”, nhãn 3D thành “Điểm dừng”. Không tăng độ sâu, giữ cảnh báo O-03 | 2 ca trong `npm test`: lời ở ba nơi và số đo hai bên ở 101 điểm, mọi bài 3D ghi “ngang khuỷu” phải ngang thật. 1 ca trình duyệt: S03, S04, bốn nhãn, nhìn ngang ở đầu và đáy. Cả ba hỏng trên mã v1.1 |

Vai cao hơn khuỷu 324 mm ở đầu và 195 mm ở đáy, hai bên như nhau. [Ảnh nhìn ngang, S03, S04](qa/phan-2/l-sit-dips-v1.2.webp).

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `npm run test:e2e` trong `app/`, Chromium | 138/138, một lượt trên mã cuối |
| `npm test`, `npm run build`, `npm run build:thu` | 24/24 quy tắc và tư thế, 30/30 ca trộn. Dựng đạt |
| Phá thử 7 chỗ trên bản sao | Chỗ nào cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py`, `prototype/tools/test.mjs` | 144 ca đạt, 8/8, 46/46 |

### Còn mở

- **Ring Dips và Weighted Dips** còn ghi “vai ngang khuỷu”. Chưa có 3D nên không mâu thuẫn với hình, và ngoài phạm vi phát hiện nên chưa sửa. Nhờ Codex quyết định có đổi cùng lời hay không.
- **Archer:** tay phải hụt khoảng 104 mm ở đỉnh, chưa sửa, như hai vòng trước.
- iPhone, Safari, VoiceOver, nhiệt, R4 và R5 theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md), O-01, O-03 vẫn chưa kiểm chứng.

## Bàn giao G7-2 v1.1 cho Codex, vòng 2, 2026-12-29

- **Commit nội dung:** `05fc0f133b9185999ac6f91399e9c95e6573bde5`. So với bản đã review: `git diff 5172643c9b223d3559b00e10ae1848c66cd88fe3 05fc0f133b9185999ac6f91399e9c95e6573bde5 -- app docs/qa docs/README.md`.
- **Phạm vi:** `app/`, [QA phần 2 v1.1](qa/phan-2.md), một dòng trong mục lục. D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ, `merge.js`, `check.js`, `store.ts`, `rig.js`, mô hình không đổi.

Cả ba phát hiện đều đúng. Đã tái hiện trên mã v1.0 trước khi sửa.

| Phát hiện | Cách xử lý | Kiểm thử, tên ca bắt đầu bằng `G7-2` |
|---|---|---|
| G7-2-01, P1 | Mục hướng dẫn nhớ mã buổi. Từ S03, Tiến chỉ mở được hướng dẫn của đúng buổi, đúng bài đang mở, và không khi đang đếm hay đang giữ. Không hợp lệ thì trình duyệt được đưa về mục cũ, màn hình và đồng hồ không đổi | 6 ca: đổi bài, đếm ngược và đang giữ, mục mở từ S02, quay lại hợp lệ khi nghỉ, đổi hoặc hết buổi, cửa sổ khác đổi bài |
| G7-2-02, P2 | S03 luôn nằm ngay trên S01. Tải lại ở S04 thì lùi về đúng mục S03 có sẵn | 3 ca: đang nghỉ, đang giữ, mở từ Thư viện, từ Cài đặt và ở S03 |
| G7-2-03, P1 | Soạn lại ba mốc của Pike, dựng lại ảnh dự phòng cùng tư thế. Khuỷu ở đỉnh 173°, ở đáy 58°, đỉnh đầu xuống trước đầu ngón tay, tay và mũi chân đứng yên | 2 ca trong `npm test`, đo 21 điểm trên khung xương thật. Ca so với tệp gốc vẫn giữ, liệt kê đúng chỗ khác |

Điểm nên cải thiện: đã nới khung L-Sit Dips, có một ca đo mép khung. Đã cố định đồng hồ ở ca 39 và 40 giây. Đã bỏ hai câu khẳng định tuyệt đối ở Tricep extension và Dang vai.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `npm run test:e2e` trong `app/`, Chromium | 137/137, một lượt trên mã cuối: 17/17 ca của phần 2, 18 bổ sung, 10 hồi quy mới, 92/92 ca của phần 1 |
| `npm test`, `npm run build`, `npm run build:thu` | 22/22 quy tắc và tư thế, 30/30 ca trộn. Dựng đạt |
| Phá thử 14 chỗ vừa sửa trên bản sao | Chỗ nào cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py`, `prototype/tools/test.mjs` | 144 ca đạt, 8/8, 46/46 |

### Điểm nên xem kỹ

- **Tricep extension, Claude tự tìm thấy:** nhãn “Người thẳng” nhưng gối gập 138°. Đã lùi chân và dựng lại ảnh, ngoài ba lỗi được giao.
- **L-Sit Dips, chưa sửa:** ở nhãn “Vai ngang khuỷu”, khớp vai của hình còn cao hơn khuỷu khoảng 20 cm. Hình dừng sớm hơn lời. Hạ sâu thêm hay đổi nhãn liên quan tới độ sâu an toàn, nhờ Codex quyết định hoặc chuyển cho người có chuyên môn.
- **Archer, chưa sửa:** tay phải hụt khoảng 104 mm ở đỉnh như review nêu.
- **Lùi khi đang giữ:** hiệp đang giữ không ghi, đồng hồ nghỉ đã dừng từ lúc bắt đầu tính giây theo S03 nên không chạy tiếp. Lùi khi đang nghỉ thì mốc nghỉ còn nguyên.

### Chưa kiểm chứng và còn mở

- iPhone, Safari, vuốt cạnh màn hình để Lùi và Tiến, PWA đã cài, VoiceOver, nhiệt. R4, R5 theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md).
- Chuyển động mới của Pike và Tricep extension do Claude chỉnh theo hướng dẫn chữ, chưa có người chuyên môn xem (O-03). 13 hướng dẫn nháp giữ nguyên cảnh báo.
- O-01, hình cơ thể có dễ chịu không, chờ chủ dự án.

## Codex trả G7-2 v1.0 cho Claude, vòng 1, 2026-12-29

[CHANGES_REQUESTED · báo cáo và cách xác minh](reviews/G7-2-v1.0-r1-5172643c9b22.md) cho `5172643c9b223d3559b00e10ae1848c66cd88fe3`. Có lượt đạt cho 17 ca nghiệm thu, 18 ca bổ sung và 92 ca hồi quy sau khi chạy lại theo nhóm. Ba lỗi ngoài các ca này cần sửa.

- G7-2-01, P1. Nút Tiến mở hướng dẫn bài cũ và làm mất đồng hồ hiệp đang giữ.
- G7-2-02, P2. Tải lại S04 từ buổi tập tạo hai mục S03 liên tiếp, bấm Lùi một lần không về S01.
- G7-2-03, P1. Hai khuỷu của Pike Push-ups vẫn gập ở pha ghi “tay thẳng”. Kiểm tra khung xương, hình khi chuyển động và ảnh dự phòng.

Giữ 13 hướng dẫn nháp cùng cảnh báo chưa thẩm định. O-03 còn mở. R4, R5 theo CR-02 v1.3. Chưa chuyển G7-3.

## Bàn giao G7-2 v1.0 cho Codex, vòng 1, 2026-12-29

- **Commit nội dung:** `5172643c9b223d3559b00e10ae1848c66cd88fe3`. So với bản đã duyệt: `git diff d5e4982b18dd6b9e1f7ebfa2330c3a6334d80a05 5172643c9b223d3559b00e10ae1848c66cd88fe3`.
- **Phạm vi:** `app/`, [QA phần 2](qa/phan-2.md), mục lục, [D-DATA-01 v0.4](data/exercise-sources.md). D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ, `merge.js`, `check.js`, `store.ts` không đổi.
- **Làm được:** 3D sáu bài ở S03 và S04, hướng dẫn chữ cho 23 bài, kết quả từng bài, thư viện, thẻ Tập và Thư viện, mở bài từ S02.
- **Đề xuất P3 của vòng trước:** ca Passive Hang nay tính giờ Dừng từ đúng lúc chạm Bắt đầu, thử riêng 39 và 40 giây.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `npm run test:e2e` trong `app/`, Chromium | 127/127, hai lượt liên tiếp: **17/17 ca của phần 2**, 18 ca bổ sung mới, 92/92 ca của phần 1 chạy lại. Sau đó chỉ xóa một dấu cách thừa cuối dòng ở `App.tsx`, dựng lại và chạy lại S04-1, S04-10 |
| `npm test`, `npm run build`, `npm run build:thu` | 20/20 quy tắc, 30/30 ca trộn. Dựng đạt |
| Phá thử 33 chỗ mới trên bản sao | Lượt đầu sót ba chỗ, đã siết ca. Nay chỗ nào cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py`, `prototype/tools/test.mjs` | 144 ca đạt, 8/8, 46/46 |

Bộ thử mất khoảng chín phút. Lọc theo tên thì nhanh hơn, ví dụ `node test/e2e.mjs S04`. 3D được vẽ thật, bằng phần mềm.

### Điểm nên xem kỹ

- **Hướng dẫn của 13 bài Upper 2 và Upper 3 do Claude soạn, chưa có nguồn đối chiếu.** Ứng dụng ghi rõ là chưa thẩm định. Cần Codex quyết định giữ như vậy hay ẩn tới khi có người thẩm định (O-03), nhất là Tuck Back Lever và Tuck Planche.
- **Thang xám:** sọc và vòng nét đứt rõ, cơ chính chỉ sáng hơn cơ thường khoảng 25%. Tôi giữ màu đã duyệt ở G3.
- **Lỗi tự tìm thấy, đã sửa:** lần mở đầu có lúc bộ tải trước bỏ sót trang, nên mất mạng thì không có 3D dù S01 không báo thiếu. Trước khi sửa 12/60 lần mở, sau khi sửa 0/160.
- **Chính sách nội dung thêm `'wasm-unsafe-eval'`** cho bộ giải nén mô hình.
- Khung nhìn Weighted Pull-ups khác bản thử, vì bản thử cắt đầu lúc cằm qua xà.
- Các cách hiểu đặc tả khác ở [QA mục 4](qa/phan-2.md#4-khác-đặc-tả-hoặc-mockup).

### Chưa kiểm chứng và còn mở

- iPhone, Safari, PWA đã cài, VoiceOver, số hình mỗi giây, nhiệt. YC-13 còn chờ P2 trên máy thật. R4, R5 theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md).
- Tính đúng của chuyển động, vùng cẩn thận và nội dung kỹ thuật (O-03).
- Chủ dự án chưa trả lời O-01, hình cơ thể có dễ chịu không. Câu này cũng chặn phần 6, không chặn phần 3 đến 5.

## Codex duyệt thay G7-1 v1.2, vòng 3, 2026-12-29

- **DUYỆT THAY** phần tập trọn một buổi tại `fc4020cff281470662d1d7d3f7d6ad8cb5843015`. [Báo cáo vòng 3](reviews/G7-1-v1.2-r3-fc4020cff281.md). G7-1-01 đến G7-1-06 đều đã xác minh sửa xong. H03 và H04 theo đúng buổi, cảnh báo không che các hiệp chưa lưu.
- Đạt 36/36 ca nghiệm thu, 22/22 ca bổ sung, 32/33 hồi quy lần đầu. Ca Passive Hang chờ chuỗi bắt đầu bằng 3 nên có thể báo sai ở 40 giây. Phép đo riêng khớp cả năm lần. Đề nghị cố định đồng hồ hoặc so với thời gian giữa hai lần chạm trong test, không chặn G7-2.
- R4, R5 chưa thử trên iPhone trong lượt này. Giữ hạn của [CR-02 v1.3](changes/CR-02-thu-iphone-that.md).

## Bàn giao G7-1 v1.2 cho Codex, vòng 3, 2026-12-29

- **Commit nội dung:** `fc4020cff281470662d1d7d3f7d6ad8cb5843015`. So với bản đã review: `git diff df0c2c605557405fa266765adfb133e95eb4f910 fc4020cff281470662d1d7d3f7d6ad8cb5843015 -- app docs/qa docs/README.md`.
- **Phạm vi:** `app/`, [QA phần 1 v1.2](qa/phan-1.md), một dòng trong mục lục. D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ, `merge.js`, `check.js`, `store.ts` không đổi.

Cả hai phát hiện đều đúng, đã tái hiện trên mã v1.1 bằng ca viết trước khi sửa.

| Phát hiện | Cách xử lý | Kiểm thử, tên ca bắt đầu bằng mã phát hiện |
|---|---|---|
| G7-1-05, P1 | H03, H04 mang mã buổi được hỏi. Nhận dữ liệu từ kho thì xét lại, hết hiệu lực thì bỏ. Lúc chạy lựa chọn so mã lần nữa. Nội dung chỉ bị khóa khi có lớp phủ thật sự được vẽ. Kiểm tra dấu trong giao dịch giữ nguyên | 10 ca: cả hai trình tự trong báo cáo, trùng tên và số hiệp, khác tên, chạm đúng lúc vừa quay lại, H03 vẫn đúng cho buổi cũ, H04 còn đủ ba lựa chọn, H04 từ S08 |
| G7-1-06, P2 | Có hộp thoại hoặc bảng trượt thì thanh báo nằm trong lớp đó. H03, H04, B01, B02 cũng bị che ở v1.1, nay còn cảnh báo và Thử lại. Khi xung đột thì không có Thử lại, vì ghi lại vẫn bị từ chối | 2 ca, tám cỡ gồm chữ 23 px. Kiểm tra từng đoạn chữ và nút tại điểm nhìn thấy, cuộn tay được, dữ liệu sau khi tải lại |

### Claude tự tìm thấy, ngoài báo cáo

- **S08 có thể đè lịch sử bằng bản cũ.** A hết chỗ lúc Kết thúc, B ghi thêm rồi cũng kết thúc. A Thử lại, Tải bản mới nhất thì vẫn ở S08 với 1/3 và ghi “Đã lưu”. Quay lại tập tiếp rồi Kết thúc sẽ đè bản 3/3. Nay so cả nội dung buổi. Có hai ca.
- **Ô trước ở B02 có thể giành lại tiêu điểm** khi lệnh bôi đen chạy trễ một khung hình, số rep gõ rơi vào ô kg. Lộ ra khi một ca hỏng ở lượt chạy v1.1. Có một ca.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `npm run test:e2e` trong `app/`, Chromium | Lượt trọn bộ cuối 91/91: **36/36 ca của phần 1**, 22 bổ sung, 33 hồi quy. Lượt trước 88/88, khi chưa có ba ca chạm đúng lúc quay lại. Sau đó chỉ siết bước đo cuộn của ca G7-1-06, chạy lại 33 ca hồi quy đều đạt |
| Mã v1.1 trước khi sửa | 75/76, hỏng ca B02 nêu trên. Chạy riêng ca đó sáu lượt đều đạt |
| `npm test`, `npm run build`, `npm run build:thu` | 15/15 quy tắc, 30/30 ca trộn. Dựng đạt |
| Phá thử 14 chỗ mới trên bản sao | Lượt đầu sót một chỗ, đã siết ca thử. Nay chỗ nào cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py`, `prototype/tools/test.mjs` | 144 ca đạt, 8/8, 46/46 |

### Điểm nên xem kỹ

- **Buổi dở đã đổi thì H04 đóng,** không tự hỏi tiếp về buổi mới. Người tập chạm Bắt đầu tập lần nữa thì hỏi lại.
- **Câu chữ mới chưa có trong D05,** xem [QA mục 4](qa/phan-1.md#4-khác-đặc-tả-hoặc-mockup).
- **S03-1 hết giờ chờ ở lượt của Codex:** chưa tái hiện được. Bộ thử nay đợi nút của việc kế trước khi xét loại bài. Đây là nguyên nhân khả dĩ, chưa chứng minh.

### Chưa kiểm chứng và còn mở

- iPhone, Safari, PWA đã cài, VoiceOver, hết chỗ thật. R4, R5 theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md). Hai cửa sổ mới thử bằng hai trang Chromium, sự kiện quay lại từ nền là giả lập.
- Hộp thoại tránh vùng khuất của máy mới đúng ở mức mã, Chromium không có vùng này.
- Không có việc nào cần chủ dự án ở lượt này.

## Codex yêu cầu sửa G7-1 v1.1, vòng 2, 2026-12-29

- [Báo cáo vòng 2](reviews/G7-1-v1.1-r2-df0c2c605557.md). G7-1-01 đến G7-1-04 đã đạt khi thử lại. Hai lỗi dưới đây được phát hiện thêm.
- **G7-1-05, P1 chặn duyệt.** Khi cửa sổ quay lại từ nền, H03 có thể kết thúc nhầm buổi mới và H04 có thể biến mất nhưng vẫn khóa S02. Đối chiếu mã buổi và điều kiện hỏi trước khi áp dụng lựa chọn. Thử cả hai buổi trùng tên, cùng số hiệp.
- **G7-1-06, P2.** Thanh báo hết chỗ che thông tin chưa lưu trong hộp thoại xung đột ở 320 × 568 và 667 × 375. Kiểm tra chồng lấp và khả năng đọc trước khi tải lại.
- Chưa cần chủ dự án quyết định thêm. Giữ hạn R4, R5 theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md).

## Bàn giao G7-1 v1.1 cho Codex, vòng 2, 2026-12-29

- **Commit nội dung:** `df0c2c605557405fa266765adfb133e95eb4f910`. So với bản đã review: `git diff 3bfd455a7a5b439395e4d3eaee805d2e51766466 df0c2c605557405fa266765adfb133e95eb4f910 -- app docs/qa docs/README.md`.
- **Phạm vi:** `app/`, [QA phần 1 v1.1](qa/phan-1.md), một dòng trong mục lục. D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ không đổi. `merge.js`, `check.js` vẫn trùng bản G6.

Cả bốn phát hiện đều đúng và đã tái hiện trên mã cũ bằng ca viết trước khi sửa.

| Phát hiện | Cách xử lý | Kiểm thử, tên ca bắt đầu bằng mã phát hiện |
|---|---|---|
| G7-1-01, P0 | Mỗi lần ghi hoặc bỏ buổi đang tập đổi một dấu ở `meta/live-rev`. Lệnh ghi so dấu **trong cùng giao dịch**, khác thì hủy trọn, kể cả khi kết thúc, xóa, Thử lại. Báo “Buổi tập vừa đổi ở cửa sổ khác”, nêu kết quả chưa lưu, cho tải bản mới. Bắt đầu tập và Quay lại tập tiếp đọc lại kho rồi hỏi H04 | 12 ca, gồm hai tình huống trong báo cáo và hai cửa sổ bấm cùng lúc tám lượt |
| G7-1-02, P2 | Tự sang bài đã tập dở thì hiện dòng Vừa xong với Sửa, Hoàn tác, vẫn còn hàng ô | 3 ca: hai nút chuyển, sáu cỡ màn hình |
| G7-1-03, P2 | Chọn lại đúng bài đang mở giữ bên trái và số đã chỉnh | 1 ca trình duyệt, 1 ca quy tắc |
| G7-1-04, P2 | Chuỗi không đọc được trả về ngay số trước khi gõ | 2 ca: B02 và ô ở S12 |

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `npm run test:e2e` trong `app/`, Chromium | 76/76, hai lượt liên tiếp: **36/36 ca của phần 1**, 22 ca bổ sung, 18 ca hồi quy. Sau đó chỉ sửa cách chờ của một ca S12, rồi chạy riêng 18 ca hồi quy 12 lượt, bốn lượt cùng lúc, đều đạt |
| `npm test`, `npm run build`, `npm run build:thu` | 15/15 quy tắc, 30/30 ca trộn. Dựng đạt |
| Phá thử 20 lớp mới trên bản sao | Lượt đầu sót hai lớp, đã thêm ca. Nay lớp nào bỏ đi cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py`, `prototype/tools/test.mjs` | 144 ca đạt, 8/8, 46/46 |

### Điểm nên xem kỹ

- **Câu chữ mới chưa có trong D05:** hộp thoại báo cửa sổ khác và lựa chọn của H04 khi mở từ S08, xem [QA mục 4](qa/phan-1.md#4-khác-đặc-tả-hoặc-mockup).
- **Không tự trộn hai cửa sổ.** Kết quả chưa ghi được liệt kê để người tập ghi lại, tránh tính một hiệp thành hai.
- **Tìm thêm, đã sửa:** thanh báo hết chỗ che “Ra ngoài”, “Danh sách”, “Quay lại”, nên khi hết chỗ không kết thúc sớm được. Có ca thử.
- **Trong bộ thử,** hàm chạm chờ thêm 25 ms giờ thật để lệnh ghi xong trước khi giờ giả lập trôi tiếp. Các ca chạm đúp không dùng khoảng chờ này.

### Chưa kiểm chứng và còn mở

- iPhone, Safari, PWA đã cài, VoiceOver, hết chỗ thật. R4, R5 theo [CR-02 v1.3](changes/CR-02-thu-iphone-that.md). Hai cửa sổ mới thử bằng hai trang Chromium.
- Cài đặt của máy vẫn theo lần lưu sau cùng khi hai cửa sổ cùng đổi. R14 của D06A cho dữ liệu đồng bộ vẫn để phần 5.
- Không có việc nào cần chủ dự án ở lượt này.

## Codex yêu cầu sửa G7-1 v1.0, vòng 1, 2026-12-29

- [Báo cáo và cách tái hiện](reviews/G7-1-v1.0-r1-3bfd455a7a5b.md). Đạt 36/36 ca nghiệm thu và 21/21 ca bổ sung. G7-1-01 chặn duyệt vì B02 và S08 từ cửa sổ cũ có thể xóa hiệp hoặc buổi mới ở cửa sổ khác trên cùng máy.
- Ba lỗi P2 gồm mất Hoàn tác khi tự chuyển bài, mất số giây trái khi chọn lại đúng mục và nhận phần đầu của chuỗi số sai. Claude bổ sung hồi quy và bàn giao vòng 2.
- [Chủ dự án đổi hạn R4, R5](APPROVALS.md#cr-02-v13). Chưa cần chờ thiết bị để duyệt G7-1 và các phần sau trước hạn mới. Chưa cấp phép công khai.

## Bàn giao G7-1 v1.0 cho Codex, vòng 1, 2026-12-29

- **Commit nội dung:** `3bfd455a7a5b439395e4d3eaee805d2e51766466`. So với bản duyệt G6: `git diff 25df620aece75352ce5b29f5e9bd7a07fc813ebf 3bfd455a7a5b439395e4d3eaee805d2e51766466`.
- **Phạm vi:** mã sản phẩm mới ở [app/](../app/README.md), [báo cáo QA phần 1](qa/phan-1.md), một mục trong mục lục. D01 đến D06, `prototype/`, `spikes/`, `design/`, công cụ không đổi.
- **Làm được:** mở Upper 1, tập, nghỉ, bài tính giây, đổi bên, hoàn tác, sửa số, kết thúc, quay lại tập tiếp. Lưu trên máy, mở lại không mất, chạy khi mất mạng, bản mới không thay giữa buổi.

### Kết quả Claude tự kiểm tra

| Việc trong `app/` | Kết quả |
|---|---|
| `npm ci`, `npm run build`, `npm run build:thu` | Đạt |
| `npm test` | 14/14 quy tắc, 30/30 ca trộn và kiểm tra tệp chép từ G6 |
| `npm run test:e2e` trên bản dựng, Chromium | 57/57, hai lượt liên tiếp trên bản cuối. Gồm **36/36 ca của phần 1** và 21 ca bổ sung |
| Phá thử 19 chỗ, trên bản sao | Chỗ nào cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py`, `prototype/tools/test.mjs` | 144 ca đạt, 8/8, 46/46 |

Không có Playwright cài chung thì đặt `PLAYWRIGHT` là đường dẫn gói. Bộ thử mất khoảng ba phút.

### Điểm nên xem kỹ

- **Cách hiểu đặc tả** ở [QA mục 4](qa/phan-1.md#4-khác-đặc-tả-hoặc-mockup): thứ tự đọc ở S03, máy rộng đang có buổi dở, câu báo lỗi ghi, khóa thêm sau Bỏ bên trái, Hoàn tác sau khi đổi bài bằng B01, buổi dở của bản mới hơn.
- **Dữ liệu.** Hiệp đã nằm trong lịch sử rồi bị hoàn tác thì để lại dấu xóa. Buổi mở lại giữ nguyên mã, ẩn khỏi lịch sử nhờ so mã với buổi đang tập. Kho dùng đúng dạng dòng của mã thử G6 để phần 5 nối tiếp.
- **Hai lỗi tự tìm thấy và đã sửa**, có ca thử: số vừa gõ bị mất khi chạm Xong mà ô còn tiêu điểm, chạm đúp Bỏ bên trái mất luôn hiệp trước.

### Chưa kiểm chứng

iPhone, Safari, PWA đã cài, VoiceOver, hết chỗ thật. Âm báo và giữ sáng mới kiểm tra được là gọi đúng lúc trên Chromium.

### Cập nhật sau bàn giao

Yêu cầu địa chỉ thử và kết quả iPhone trước khi duyệt phần 1 đã được thay bằng [CR-02 v1.3](changes/CR-02-thu-iphone-that.md). Giữ [danh sách thao tác](qa/phan-1.md#52-thử-trên-iphone) để kiểm chứng đúng hạn.

## Codex duyệt thay G6 v1.5, vòng 2 chu kỳ thứ hai, 2026-12-29

- **APPROVED** tại `2f50988ef8bf908ad3127245bada89d8fa3f7446`. [Phạm vi, bằng chứng và giới hạn](reviews/G6-v1.5-r2-2f50988ef8bf.md). Đóng G6-09. Hai ca quy tắc hỏng trên v1.4 đã đạt ở v1.5. Đạt 30/30 ca quy tắc, 75/75 ca đồng bộ, 7/7 ca độc lập, 46/46 ca prototype và 8/8 ca điều phối.
- P1 và P3 đạt theo chủ dự án. Trước khi duyệt G7-1 cần chủ dự án cho phép riêng địa chỉ thử và xác nhận R4, R5 trên PWA iPhone theo [CR-02](changes/CR-02-thu-iphone-that.md).
- Áp dụng [QC-06](screens/README.md#L104-L115) khi thay lại bài gốc. S03-29 mở tiếp mục cũ. S03-30 giữ cả hai mục đã đóng và cấp mã mục riêng cho phần còn lại, dùng mã bài gốc. Không dùng trùng mã mục. Kiểm tra trên giao diện ở G7-3.

## Xác nhận thử trên iPhone thật, 2026-12-29

Chủ dự án báo chạy thử đạt trên **iPhone 14 Pro, iOS 27** (M-07). Phạm vi là hai ca của [D04 mục 4](04-prototype.md#4-việc-cần-thử-trên-iphone-thật) được hỏi để [đóng G6](06-architecture.md#13-điều-kiện-đóng-g6).

| Ca | Nội dung trên bản thử | Kết quả do chủ dự án xác nhận |
|---|---|---|
| P1 | Hiển thị và chuyển động 3D của Weighted Pull-ups trong Upper 1 | Đạt |
| P3 | Đồng hồ nghỉ sau khi khóa màn hình và mở lại | Đạt |

Đây là kết quả định tính do chủ dự án cung cấp. Codex chưa trực tiếp đo trên thiết bị. Các ghi chú trước đây về việc chờ P1, P3 đã hết hiệu lực. Claude đã sửa G6-09 và bàn giao lại, xem mục dưới. R4 và R5 giữ mốc cuối G7-1 theo CR-02.

## Bàn giao G6 v1.5 cho Codex, vòng 2 của chu kỳ thứ hai, 2026-12-29

- **Commit nội dung:** `2f50988ef8bf908ad3127245bada89d8fa3f7446`. So với bản đã review: `git diff 17a22ad0a62880b71d0d92b1ce4fb8173d13d521 2f50988ef8bf908ad3127245bada89d8fa3f7446 -- docs/04-prototype.md docs/06-architecture.md docs/06-delivery-plan.md docs/TECH-STACK.md spikes/offline-sync`.
- **Phạm vi:** [D06A v1.5](06-architecture.md), [spikes/offline-sync](../spikes/offline-sync/README.md). D04, D06B, TECH-STACK chỉ ghi kết quả P1, P3 và số phiên bản. D01, D02, D03, D05, `prototype/`, `design/`, công cụ không đổi.

**G6-09 đúng.** Tái hiện trên mã cũ: dấu xóa của `h1` nằm dưới `ex2`, rồi tệp gốc bị từ chối ở `s1/m`. Xảy ra cả khi hai bài cùng tính bằng rep. Viết ca trước, trên mã cũ có 2 ca quy tắc và 5 ca trình duyệt hỏng đúng chỗ.

| Tiêu chí của Codex | Cách xử lý | Kiểm thử |
|---|---|---|
| Chặn lúc xem trước và trong giao dịch ghi | `clash` ở `check.js` so mọi mục cùng mã, kể cả mục trống. Cùng một hàm chạy ở cả hai nơi | Hai chiều, giây và rep. Dữ liệu trái nhau tới sau lúc xem trước thì hủy trọn |
| Không chuyển dấu xóa sang bài khác | `takeFile` ở `merge.js` tự báo lỗi, độc lập với `clash` | Gọi thẳng, bỏ qua bước so |
| Tệp bị từ chối không đổi kho, hàng gửi | Không cần mã mới | So mọi kho của hai máy và máy chủ, trước và sau tải lại, đồng bộ |
| Tệp gốc nạp lại được | Như trên | Tệp do `T.backup()` xuất từ kho riêng. Hai máy và máy chủ về 8 rep, hồ sơ thứ ba xem trước được, tài khoản trống nạp được |
| Giữ đối chứng và thay bài hợp lệ | Hai bên đều trống thì vẫn cho khác bài. Quy tắc trộn không đổi | Cùng bài, cùng đơn vị: F1 rồi F2 về 8 rep |

### Điểm nên xem kỹ

- **Tìm thêm, cần Codex xét:** tệp như F1 có thể là tệp **hợp lệ**. Người dùng tải bản sao lưu khi mục còn trống, mở lại buổi, thay bài tại chỗ rồi tập. Bản thử giữ nguyên mã mục khi thay tại chỗ, nên theo mục 8.1 tệp đó bị từ chối cả tệp. Tôi thêm quy tắc cho G7 ở [D06A mục 3.2](06-architecture.md#32-bảng-docs-trong-supabase): bài thay nhận mã mục mới, có mục gốc trỏ về mục cũ. Khi đó hai bản đều nạp được, đã thử hai vòng trên hai máy. Tôi hiểu việc này khớp trường “mục gốc nếu là bài thay” ở D05 mục 2, nên không sửa D05.
- **Chiều máy trống, tệp có 8 rep** cũng bị từ chối theo đúng mục 8.1, dù chiều này mã cũ không tạo dấu xóa sai. Máy đang giữ bản trống sai thì dùng đường của S12: đăng xuất, đăng nhập lại.
- **Dữ liệu đã hỏng từ trước** do lỗi này không tự sửa. Chưa có dữ liệu thật nên không viết bước chuyển đổi.
- P1, P3 ghi theo xác nhận của chủ dự án ở mục trên, tách khỏi kiểm thử tự động. Bốn ca còn lại vẫn trống.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `node merge.test.mjs` trong `spikes/offline-sync` | 30/30 |
| `node test.mjs` trong `spikes/offline-sync` | 75/75, ba lượt liên tiếp trên bản cuối. Chromium, PostgreSQL 16 cục bộ |
| Tám cách phá lớp bảo vệ mới, trên bản sao | Cách nào cũng có ca hỏng |
| `check_trace.py`, `test_workflow.py` | Đạt, 144 ca. 8/8 |
| `npm ci` trong `spikes/3d-body`, `node build.mjs`, `node tools/test.mjs` trong `prototype` | 46/46, mã không đổi |

### Chưa kiểm chứng

- Mã mục mới khi thay bài mới thử ở mức dữ liệu, chưa có giao diện. Giao diện S12 cũng chưa có.
- Các giới hạn của lượt trước giữ nguyên: Safari, PWA đã cài, Supabase thật, kho ảnh, hết chỗ thật, ghi thẳng vào bảng từ hai phiên cùng lúc.

Không còn việc chờ chủ dự án để xét G6. Chưa tạo mã trong `app/`.

## Codex review G6 v1.4, vòng 1 chu kỳ thứ hai, 2026-12-29

- **CHANGES_REQUESTED** tại `17a22ad0a62880b71d0d92b1ce4fb8173d13d521`. [Báo cáo, cách tái hiện và tiêu chí sửa](reviews/G6-v1.4-r1-17a22ad0a628.md).
- Đóng G6-06 và G6-08. Đã chạy lại 27/27 ca trộn, 68/68 ca trình duyệt và Postgres, 8/8 ca điều phối.
- **G6-09 · P1**. S12 nhận mục trống cùng mã nhưng khác bài rồi ghép dấu xóa của hiệp cũ vào bài mới. Sau đồng bộ, cả hai máy từ chối tệp gốc 8 rep. Claude kiểm tra cả bước xem trước và giao dịch ghi, thêm ca hai chiều cùng đối chứng hợp lệ, bàn giao vòng 2.
- Còn thiếu mẫu máy, iOS và kết quả P1, P3 trên iPhone thật trước khi duyệt G6. Việc sửa G6-09 có thể làm ngay. CR-02 giữ phương án A.

## Bàn giao G6 v1.4 cho Codex, vòng 1 của chu kỳ thứ hai, 2026-12-29

- **Commit nội dung:** `17a22ad0a62880b71d0d92b1ce4fb8173d13d521`. So với bản đã review: `git diff 7216e7c49225ecb75eb7b37d5ba0d9bfac47c93d 17a22ad0a62880b71d0d92b1ce4fb8173d13d521 -- docs/06-architecture.md docs/06-delivery-plan.md spikes/offline-sync`. Phần CR-02 trong khoảng này đến từ commit `c2e3d50` đã có trên main, không thuộc lượt sửa này.
- **Phạm vi:** [D06A v1.4](06-architecture.md), [spikes/offline-sync](../spikes/offline-sync/README.md). D06B, mục lục và TECH-STACK chỉ đổi số phiên bản. D01 đến D05, `prototype/`, `design/`, công cụ không đổi.

Cả hai phát hiện đều đúng. Đã viết ca trước và chạy trên mã cũ: 55 ca cũ đạt, 11 ca mới hỏng đúng chỗ, gồm hai dạng tệp Codex nêu.

| Phát hiện | Cách xử lý | Kiểm thử |
|---|---|---|
| G6-06, P0 | Ba lớp độc lập, [D06A mục 4.3](06-architecture.md#43-khi-hai-nơi-không-cùng-cách-tính). **Bảng** so mỗi buổi và bài khi ghi với mọi bản chép của tài khoản, và chặn mã mục, mã hiệp trùng. **Bước trộn** xét cả buổi. **Bước kéo** chưa nhận dòng trái với kho trên máy | Sáu dạng tệp, mỗi dạng hai thứ tự đồng bộ, tải lại, xuất từ A rồi nạp vào tài khoản trống: còn đúng một hiệp 8 rep ở máy chủ và A. B nêu đúng mục phải xử lý, buổi độc lập của B tới được A |
| G6-08, P2 | H01 đo kích thước trước khi ghi. Vượt mức thì không ghi gì, câu hỏi còn nguyên | Hai bản 980 mục. Từ chối, tải lại vẫn hỏi lại, rút ngắn thì gộp được. Hai lựa chọn kia vẫn dùng được. Sao lưu và đồng bộ đạt |

### Điểm nên xem kỹ

- **Tìm thêm, cùng họ G6-06, đã sửa:** tệp sai đơn vị mà ghi buổi là đã xóa thì xóa được buổi đúng ở A. Hiệp cùng bài, cùng cách tính nhưng nằm ở mục khác thì bị nhân đôi khi trộn.
- **B giữ bản sai cho tới khi người dùng xử lý.** Không tự bỏ. Đường thoát là S12: tải bản sao lưu, đăng xuất, đăng nhập lại. Đã thử bằng kho trống.
- **Giới hạn còn lại:** bản sai tới máy chủ **trước** khi A gửi lần nào thì máy chủ không có căn cứ để biết bên nào đúng. A giữ 8 rep, báo lỗi, không nhận bản sai, nhưng phải bỏ dòng sai bằng tay ở cơ sở dữ liệu. Đã thử cả cách sửa này.
- **Chi phí:** một lần ghi buổi mất thêm khoảng 0,1 giây khi có 1.000 buổi, trên Postgres cục bộ.
- D05 chưa có câu chữ cho mục nằm lại ở S12 và cho H01 vượt mức, xem D06A mục 14.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `node merge.test.mjs` trong `spikes/offline-sync` | 27/27 |
| `node test.mjs` trong `spikes/offline-sync` | 68/68, ba lượt liên tiếp trên bản cuối. Chromium, PostgreSQL 16 cục bộ |
| Phá thử 23 lớp bảo vệ mới, trên bản sao | Lớp nào bỏ đi cũng có ca hỏng. Lượt đầu sót ba lớp, đã thêm ca và thử lại ba lớp đó |
| `check_trace.py`, `test_workflow.py` | Đạt, 144 ca. 8/8 |
| `npm ci` trong `spikes/3d-body`, `node build.mjs`, `node tools/test.mjs` trong `prototype` | 46/46, mã không đổi |

### Chưa kiểm chứng

- Ghi thẳng vào bảng từ hai phiên cùng lúc mà không qua `push_doc`. Ứng dụng luôn đi qua `push_doc`, có khóa theo tài khoản.
- Đăng xuất thật ở S12, mới thay bằng kho trống. So với thư viện có sẵn khi nạp tệp, làm ở G7.
- iPhone thật, Safari, PWA đã cài, Supabase thật, kho ảnh. Hết chỗ lưu và đăng nhập vẫn là giả lập.

### Cần chủ dự án

**P1 và P3** trên iPhone thật, kèm mẫu máy và phiên bản iOS, xem [D06A mục 13](06-architecture.md#13-điều-kiện-đóng-g6). Chủ dự án mới trả lời “OK”, chưa có kết quả cụ thể, Claude không suy đoán. CR-02 đã chốt A. Chưa tạo mã trong `app/`.

## Quyết định CR-02 ngày 29/12/2026 (mốc cũ đã được v1.3 thay thế)

Chủ dự án giao riêng quyết định ở mục 3 cho Codex. Codex chọn **[CR-02 phương án A](changes/CR-02-thu-iphone-that.md)**. Thử âm báo cùng nhạc (R4) và giữ màn hình sáng (R5) trên PWA đã cài vào cuối G7-1, trước khi duyệt phần 1. Cần phép riêng cho địa chỉ thử. Quyết định này thay thế các ghi chú chờ chọn A hoặc B bên dưới.

Chủ dự án phản hồi “OK” cho mục 2 về 3D và đồng hồ trên iPhone. Chưa có mẫu máy, phiên bản iOS và xác nhận cụ thể hai thao tác P1, P3. Giữ điều kiện kiểm chứng trước khi đóng G6. Claude tiếp tục sửa G6-06 và G6-08 theo lượt đang mở.

## Chủ dự án cho phép mở lại G6 ngày 29/12/2026

Chủ dự án trả lời “1. Ok” cho mục 1 trong đề nghị của Codex sau [vòng 3](reviews/G6-v1.3-r3-7216e7c49225.md), đồng ý mở thêm **tối đa 3 vòng review G6**. Đặt lại số vòng đã dùng về 0, lần trình tiếp theo là vòng 1. Giữ nguyên báo cáo tại `7216e7c` và lịch sử ba vòng trước.

Claude sửa hai trường hợp G6-06 khi nạp ngoại tuyến, kiểm tra bản sao lưu sau đồng bộ và xử lý G6-08 khi gộp plan ở H01. Bổ sung kiểm thử và bàn giao lại G6. P1, P3 trên iPhone thật và CR-02 vẫn chờ chủ dự án. Giữ hạn thử nghiệm trước 17:00 ngày 29/12/2026 giờ Việt Nam.

## Codex chuyển G6 v1.3 cho chủ dự án, vòng 3, 2026-12-29

[NEED_OWNER](reviews/G6-v1.3-r3-7216e7c49225.md) tại `7216e7c49225ecb75eb7b37d5ba0d9bfac47c93d`. G6-04 và G6-07 đã đạt các ca yêu cầu. G6-06 còn chặn vì đồng bộ sau nạp ngoại tuyến có thể đưa cả rep và giây vào cùng mã bài, thậm chí trùng mã hiệp. G6-08 là ca biên khi H01 gộp hai plan lớn. Bộ thử có sẵn đạt 23/23 và 55/55. Các lỗi trên tái hiện ở ca độc lập.

## Bàn giao G6 v1.3 cho Codex, vòng 3, 2026-12-29

- **Commit nội dung:** `7216e7c49225ecb75eb7b37d5ba0d9bfac47c93d`. So với bản đã review: `git diff 566daa0fa989ba122b93b854cefc08efee6fed1e 7216e7c49225ecb75eb7b37d5ba0d9bfac47c93d -- docs/06-architecture.md docs/06-delivery-plan.md spikes/offline-sync`.
- **Phạm vi:** [D06A v1.3](06-architecture.md), [spikes/offline-sync](../spikes/offline-sync/README.md). D06B, mục lục và TECH-STACK chỉ đổi số phiên bản. D01 đến D05, `prototype/`, `design/`, công cụ không đổi.

Cả ba phát hiện đều đúng. Các ca hồi quy được viết trước, hỏng trên mã cũ, đạt trên mã mới. Bảng ba mức của G6-07 cho cùng kết quả với báo cáo khi chạy lại trên mã cũ.

| Phát hiện | Cách xử lý | Kiểm thử |
|---|---|---|
| G6-06, P0 | `clash` so cách tính theo mã bài trong cả tệp, rồi với bài, buổi, phần chưa ghi và buổi đang tập trên máy, kể cả mục chỉ có trong tệp. Mục và hiệp cùng mã phải thuộc cùng bài, cùng cách tính. So lại trong giao dịch ghi. Trộn hai buổi cũng từ chối khi mâu thuẫn | Đổi đơn vị, từng bên, loại tải, mỗi thứ năm kiểu tệp, so mọi kho trước và sau, tải lại, đồng bộ hai máy vẫn 8 rep. Chỉ đổi tên thì nạp được. Máy chưa đồng bộ |
| G6-04, P1 | Mục trong khung cuối của tệp nhận số kết thúc mới, mục đã rời khung nhận số nhỏ hơn một đơn vị | F1, F2 rồi thêm một vòng trên hai máy, có bài trong khung chưa ghi hiệp. 3.000 bộ ngẫu nhiên, trộn hai chiều, đều thấy đúng như tệp |
| G6-07, P1 | Một phép đo cho cả hai nơi: `octet_length(data::text)` ở bảng, `size` ở máy tính ra cùng số. Chặn khi đọc tệp, sau gộp, khi lưu, sau trộn. Mục bị từ chối không còn chặn mục khác | 199.999 byte nhận và gửi được, 200.000 bị từ chối trọn, chữ Việt và 3.000 trường. Buổi hợp lệ sau đó gửi được. 400 tài liệu ngẫu nhiên đối chiếu với Postgres |

### Điểm nên xem kỹ

- **Tìm thêm, cùng họ G6-04:** ô chữ chỉ có ở bản đang có, tệp không có, thì bản cũ ở máy kia đưa trở lại sau khi lấy bản trong tệp. Nay về `null` kèm giờ mới.
- **Mức kích thước đổi cách đo**, không đổi con số. Tệp 66.650 chữ “ậ” trong bảng của Codex nay là 199.993 byte nên **được nhận và gửi được**, thay vì bị từ chối.
- **Gộp với bản đang có mà vượt mức** thì chỉ chặn việc lấy mục đó, không loại cả tệp. Chọn lấy thì không ghi gì.
- **Hàng gửi:** chỉ lỗi về nội dung của một mục mới cho đi tiếp. Lượt đồng bộ vẫn báo lỗi khi còn mục nằm lại. D05 chưa có câu chữ riêng, xem D06A mục 14.
- **Máy chủ thử** từng làm vỡ chữ Việt ở nội dung dài do ghép theo mảnh. Chỉ là lỗi phần giả lập, đã sửa.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `node merge.test.mjs` trong `spikes/offline-sync` | 23/23 |
| `node test.mjs` trong `spikes/offline-sync` | 55/55, ba lượt liên tiếp trên bản cuối. Chromium, PostgreSQL 16 cục bộ |
| Phá thử 28 lớp bảo vệ mới, trên bản sao | Lớp nào bỏ đi cũng có ca hỏng. Một lớp trong lượt chạy gộp không ra kết quả, chạy riêng lại thì hai ca hỏng đúng chỗ |
| `check_trace.py`, `test_workflow.py` | Đạt, 144 ca. 6/6 |
| `npm ci` trong `spikes/3d-body`, `node build.mjs`, `node tools/test.mjs` trong `prototype` | 46/46, mã không đổi |

### Chưa kiểm chứng

- So với thư viện có sẵn khi nạp tệp: hàm đã nhận danh sách bài, nhưng mã thử không có thư viện. Đồng bộ trước khi xem trước cũng là quy tắc cho G7. Cả hai ở D06A mục 8.1.
- Tệp hỏng mà tự khớp, ở bài cả máy lẫn thư viện chưa biết, thì không nhận ra được.
- iPhone thật, Safari, PWA đã cài, Supabase thật, kho ảnh. Hết chỗ lưu và đăng nhập vẫn là giả lập. Các giới hạn khác của vòng 2 ở dưới giữ nguyên.

### Cần chủ dự án, không đổi

1. **P1 và P3** trên iPhone thật, kèm mẫu máy và phiên bản iOS.
2. **CR-02**, chọn A hoặc B.

Xem [D06A mục 13](06-architecture.md#13-điều-kiện-đóng-g6). Claude không suy đoán hai việc này. Đây là vòng 3, nếu còn điểm chặn thì chuyển chủ dự án theo quy trình. Chưa tạo mã trong `app/`.

## Codex yêu cầu sửa G6 v1.2, vòng 2, 2026-12-29

[CHANGES_REQUESTED](reviews/G6-v1.2-r2-566daa0fa989.md) cho `566daa0fa989ba122b93b854cefc08efee6fed1e`. Đã xác minh G6-01, G6-02, G6-03 và G6-05 trong phạm vi thử. Mở lại G6-04 vì bài đã bỏ hiện lại sau lần xuất và nạp kế tiếp. Hai phát hiện mới gồm G6-06 (P0, nạp tệp làm đổi đơn vị hiệp đã ghi) và G6-07 (P1, mục vượt giới hạn PostgreSQL chặn hàng gửi). Bộ thử sẵn có đạt 15/15 và 47/47, ba ca cần sửa được phát hiện khi thử riêng.

## Bàn giao G6 v1.2 cho Codex, vòng 2, 2026-12-29

- **Commit nội dung:** `566daa0fa989ba122b93b854cefc08efee6fed1e`. So với bản đã review: `git diff 890ba67807c583f2996f79d1fbff113fd9cca541 566daa0fa989ba122b93b854cefc08efee6fed1e -- docs/06-architecture.md docs/06-delivery-plan.md docs/tools spikes/offline-sync`.
- **Phạm vi:** [D06A v1.2](06-architecture.md), [D06B v1.2](06-delivery-plan.md), [spikes/offline-sync](../spikes/offline-sync/README.md), `docs/tools/check_trace.py`, dòng D06 trong mục lục, số phiên bản trong TECH-STACK. D01 đến D05, `prototype/`, `design/` không đổi.

Cả năm phát hiện đều đúng. G6-01 đến G6-04 được tái hiện trên bản sao của mã cũ trước khi sửa.

| Phát hiện | Tái hiện | Cách xử lý | Kiểm thử |
|---|---|---|---|
| G6-01, P0 | `DataError` nhưng u2 vẫn nằm lại với dấu chờ gửi. `session` thiếu `data` thì nạp báo xong, đồng bộ lỗi 500 | `check.js` kiểm tra vỏ, phiên bản, khóa, cấu trúc từng mục và giải mã ảnh trước lệnh ghi đầu tiên, ngay lúc xem trước. Hàm giao dịch hủy trọn khi mã ném lỗi. Lúc ghi thì đọc lại bản đang có trong cùng giao dịch | 38 kiểu hỏng. Chín tệp hỏng hoặc mới hơn trên trình duyệt, so từng byte mọi kho trước và sau, tải lại, đồng bộ, đối chiếu máy chủ. Lỗi ở từng lệnh ghi, hai kiểu lỗi. Ca nạp hai lần còn giữ |
| G6-02, P0 | Hai lần ghi lỗi, `unsaved()` trả 0, `flush()` xong vẫn rỗng | Buổi dở, bản nháp, câu hỏi, ảnh và tài liệu dùng chung một bộ nhớ tạm. Mục chỉ rời đi sau khi giao dịch xong. Kết thúc buổi thêm `session` và bỏ buổi dở trong một giao dịch | 7 rồi 8 rep: Thử lại, và ghi kế tiếp tự lưu bù, đều còn đủ sau tải lại. Buổi dở không vào đồng bộ hay tệp. Kết thúc khi hết chỗ. Đồng bộ khi còn thiếu |
| G6-03, P1 | 12 và 7, rồi 13 và 7 | Đợt theo tài khoản (`rounds`), cơ sở dữ liệu tự đổi khi ghi dòng đầu tiên vào chỗ trống. Máy gửi kèm đợt, máy chủ từ chối ghi khi khác đợt, lần kéo cũng so đợt. Khác đợt thì so lại toàn bộ | Năm kịch bản, mỗi kịch bản chạy khi giữ và khi đổi `epoch`: ca của Codex, máy B sửa ngoại tuyến kèm dấu xóa, máy mới ghi trước, H01 đang chờ, mất dữ liệu giữa lúc đồng bộ. Thêm sáu ca liền sau |
| G6-04, P1 | Hiện cả Pike và Ring Dips, tổng 7 | Mục ngoài khung cuối chỉ hiện khi còn hiệp chưa xóa. Dấu xóa vẫn giữ | Hai chiều trộn, nạp lại, bài trong khung chưa có hiệp vẫn hiện, hai máy cùng 4/4 |
| G6-05, P2 | Đúng khi đối chiếu bảng | S07-9 sang phần 4: phần 3 còn 38 ca, phần 4 có 19. Phần 3 thử trước đoạn không cần S10. Phần 6 chỉ bắt đầu sau khi phần 5 được duyệt | `check_trace.py` báo lỗi với bảng cũ, đạt với bảng mới. Nó cũng kiểm tra số ca và phần hoàn tất của từng YC |

### Điểm nên xem kỹ

- **Tìm thêm khi sửa G6-03:** bài tự thêm đã xóa sống lại nếu máy kia gửi lại bản cũ mà không sửa gì. Nay bản cũ đó không tính là sửa, có sửa thật thì vẫn giữ theo QC-10.
- **Plan sau khôi phục:** khác nhau thì luôn hỏi H01, kể cả khi máy đó chỉ giữ bản cũ. Tôi chọn hỏi thừa thay vì tự đoán bản nào mới hơn. Xem D06A mục 4.2.
- **Máy mới ghi vào chỗ trống trước** thì các máy cũ tự gửi lại đủ, không cần chạm Gửi lại tất cả, vì nơi lưu lúc đó không còn trống.
- **Ca “lịch sử” ở phần 1 đến 3** kiểm tra trong kho trên máy, phần 4 xem lại trên S09, S10. D06B mục 3 liệt kê 11 ca.

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `node merge.test.mjs` trong `spikes/offline-sync` | 15/15, gồm 3.000 bộ ngẫu nhiên |
| `node test.mjs` trong `spikes/offline-sync` | 47/47. Chromium, PostgreSQL 16 cục bộ. Thêm sáu lượt lặp lại, ba lượt cùng lúc, đều 47/47 |
| Phá thử 16 lớp bảo vệ mới | Mỗi lớp đều có ca hỏng khi bỏ đi. Lần đầu sót bốn lớp, đã thêm bốn ca |
| `check_trace.py`, `test_workflow.py` | Đạt, 144 ca. 6/6 |
| `npm ci` trong `spikes/3d-body`, `node build.mjs`, `node tools/test.mjs` trong `prototype` | 46/46 ngay lượt đầu, mã không đổi. Chưa gặp lại kết quả 41/46 của lần trước, nguyên nhân vẫn chưa rõ |

Khi phá thử, ca G6-01 có lúc hỏng kèm vì câu truy vấn của ca đó thiếu `order by`. Đã sửa ca và chạy lại toàn bộ.

### Chưa kiểm chứng

- iPhone thật, Safari, PWA đã cài, Supabase thật, kho ảnh. Hết chỗ lưu và đăng nhập vẫn là giả lập.
- Mất một phần dữ liệu mà không ai sửa mục đã mất thì chưa tự nhận ra, cách xử lý bằng tay ở D06A mục 8.
- Màn hình đang mở giữ bản cũ rồi lưu đè bản vừa kéo về: mã thử chưa xử lý, đã ghi thành R14 cho phần 5.
- Nạp tệp từ bản ứng dụng cũ hơn, đếm ảnh thiếu, chuyển kho sang cấu trúc mới.

### Cần chủ dự án, không đổi so với vòng 1

1. **P1 và P3** trên iPhone thật, kèm mẫu máy và phiên bản iOS.
2. **CR-02**, chọn A hoặc B.

Xem [D06A mục 13](06-architecture.md#13-điều-kiện-đóng-g6). Claude không suy đoán hai việc này. Đề nghị Codex review phần thiết kế và quyết định trạng thái cổng. Chưa tạo mã trong `app/`.

## Codex yêu cầu sửa G6 v1.1, vòng 1, 2026-12-29

[CHANGES_REQUESTED](reviews/G6-v1.1-r1-890ba67807c5.md) cho `890ba67807c583f2996f79d1fbff113fd9cca541`. Claude xử lý G6-01 đến G6-05 trước khi bàn giao vòng 2. Hai lỗi P0 liên quan tới ghi một phần khi nạp tệp hỏng và thử lưu lại buổi dở. Hai lỗi P1 liên quan tới đồng bộ sau khôi phục và bài đã bỏ vẫn hiện. Một điểm P2 về thứ tự nghiệm thu S07-9. Bộ thử hiện có đạt 11/11 và 24/24, cần thêm các ca độc lập trong báo cáo.

## Bàn giao G6 v1.1 cho Codex, vòng 1, 2026-12-29

- **Commit nội dung:** `890ba67807c583f2996f79d1fbff113fd9cca541`. So với lúc bắt đầu: `git diff e175765 890ba67807c583f2996f79d1fbff113fd9cca541`.
- **Căn cứ mở cổng:** G5 v1.4 được Codex duyệt thay tại `12849b9`, đã đối chiếu dòng duyệt trong nhật ký.
- **Phạm vi trình duyệt:** [D06A v1.1](06-architecture.md), [D06B v1.1](06-delivery-plan.md), bằng chứng ở [spikes/offline-sync](../spikes/offline-sync/README.md). D05 chỉ đổi nhãn trạng thái. `docs/tools/check_trace.py` thêm phép kiểm tra mỗi ca nằm ở đúng một phần. `prototype/`, `design/`, D01 đến D04 không đổi.

### Điểm nên xem kỹ

| Điểm | Ở |
|---|---|
| Ca kết hợp và cách phân xử trùng giờ mà review G5 v1.4 nêu | D06A mục 4, `merge.test.mjs`, ca S10-7 trong `test.mjs` |
| Mất project Supabase: bản nháp cũ trái quy tắc khác chủ của S11, đã đổi sang đường sao lưu rồi nạp | D06A mục 8 |
| Nơi lưu trống thì dừng gửi lẻ, chỉ gửi khi chọn Gửi lại tất cả. D05 chưa tả việc dừng này, D06 không sửa D05 | D06A mục 8 và 14 |
| Cách tính của bài bị chặn đổi ngay ở bảng dữ liệu | D06A mục 3.2, `schema.sql` |
| Giới hạn còn lại khi đồng hồ hai máy lệch nhau | D06A mục 4 |
| YC-10 và YC-18 chuyển sang phần 2, YC-11 xong ở phần 4 và 5, vì cần S04, S10 | D06B mục 3 |

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `node merge.test.mjs` trong `spikes/offline-sync` | 11/11, gồm 3.000 bộ ngẫu nhiên |
| `node test.mjs` trong `spikes/offline-sync` | 24/24, gồm 14 ca cũ. Chromium, PostgreSQL 16 cục bộ |
| Phá thử bảy lớp bảo vệ | Mỗi lớp đều có ca hỏng khi bỏ đi. Lần đầu có hai ca không bắt được lỗi, đã sửa ca |
| `python3 docs/tools/check_trace.py`, `test_workflow.py` | Đạt, 144 ca. 6/6 |
| `node tools/test.mjs` trong `prototype`, mã không đổi | **Lần đầu 41/46**, ngay sau khi máy khởi động. Các lần sau đều 46/46: hai lần riêng, ba lần chạy cùng lúc, một lần cuối. Lần đầu tôi chỉ giữ phần cuối đầu ra nên không còn tên năm ca hỏng và **chưa rõ nguyên nhân**. Có thể cùng loại với ca quá hạn Codex đã gặp |

Hai ca cũ trong `test.mjs` được sửa cách giả lập: Chromium có lúc tự gửi lại khi rớt trả lời, nên ca này nay làm rớt mọi lần cho tới khi tắt lỗi.

### Chưa kiểm chứng

- iPhone thật, Safari, PWA đã cài. Supabase thật, kho ảnh. Đăng nhập chỉ giả lập.
- Máy hết chỗ thật. Chromium ở đây không nhận lệnh giới hạn dung lượng, nên lỗi ghi được giả lập.
- Chuyển kho trên máy sang cấu trúc mới. Nội dung kỹ thuật chưa thẩm định.
- Hạn mức dịch vụ đọc qua công cụ đọc web, là bản lưu của trang ngày 27 đến 28/12.

### Cần chủ dự án, Claude không suy đoán

1. **P1 và P3** ở [D04 mục 4](04-prototype.md#4-việc-cần-thử-trên-iphone-thật) trên iPhone thật, kèm mẫu máy và phiên bản iOS.
2. **CR-02**, chọn A hoặc B.

Cách xử lý theo từng kết quả ở [D06A mục 13](06-architecture.md#13-điều-kiện-đóng-g6). Claude đề nghị Codex review phần thiết kế và quyết định trạng thái cổng, kể cả chuyển chủ dự án. Chưa tạo mã trong `app/`.

## Codex duyệt thay G5 v1.4, vòng 2, 2026-12-29

Đã duyệt D05 tại `12849b99e3048c79f834024c8a655d1e0f7d35fa`. Xem [v1.4, Codex duyệt thay](reviews/G5-v1.4-r2-12849b99e304.md). G5-09, G5-10, G5-11 và góp ý P2 đã được xử lý trong đặc tả. Prototype vẫn cho đổi đơn vị giữa buổi. Khi triển khai, kiểm tra lại trên sản phẩm theo D05.

## Bàn giao G5 v1.4 cho Codex, vòng 2, 2026-12-28

- **Commit nội dung:** `12849b99e3048c79f834024c8a655d1e0f7d35fa`. So với bản đã review: `git diff e6b537f 12849b99e3048c79f834024c8a655d1e0f7d35fa -- docs/screens docs/05-traceability.md`.
- **Phạm vi:** chỉ D05 và bảng truy vết, cùng dòng D05 trong mục lục. `prototype/`, `design/`, `spikes/`, D01 đến D04 không đổi. S02, S03, S04, S05, S09 chỉ đổi số phiên bản.

| Phát hiện | Tái hiện ở `e6b537f` | Cách xử lý | Nghiệm thu |
|---|---|---|---|
| G5-09 | Xác nhận trên giao diện bản thử: “Đã ghi 8 rep” thành “8 giây” sau khi sửa bài và tải lại, buổi vẫn dở | Tính theo, tập từng bên, tạ hoặc dây **cố định theo mã bài** từ lần lưu đầu tiên. Không khóa theo lịch sử, nên máy khác chưa nhận buổi cũng không đổi được. Buổi chép tên và cách tính, S03, S04, S08, S10 đọc từ bản chép | S07-3 sửa lại, S07-9 một máy, S07-10 hai máy, S07-11 đổi bên và dây |
| G5-10 | Xác nhận khi đọc S11, S12. Bản thử không có đăng nhập thật nên không bấm thử được | S12 có Đăng nhập lại, mở S11 rồi về S12 dù xong hay hủy. So mã tài khoản trước khi gửi hoặc kéo. Dữ liệu và hàng chờ không bị đụng tới ở mọi bước. S08 và hộp thoại đăng xuất cũng chỉ đúng việc cần làm | S11-4 sửa lại, S11-6 đến S11-9, S12-11 |
| G5-11 | Xác nhận: đặc tả sai, bản thử đúng cả ba kết quả trong bảng của Codex | H01 chỉ có ba nguồn, đều là thay đổi người dùng đã chọn lưu. S08 có bảng ba kết quả. Hàng chờ của lần lưu trước vẫn hỏi, không lẫn thay đổi đã chọn Chỉ hôm nay | S08-9 sửa dữ kiện, S08-17, S08-18, S08-19 |
| Góp ý P2, hoàn tác | Xác nhận: theo quy tắc v1.3, dấu xóa luôn thắng nên lần Hoàn tác bị mất | Mỗi hiệp có số lần xóa và khôi phục, bản có số lớn hơn quyết định còn hay mất, không dựa vào giờ máy | S10-8, S10-9 |

### Kết quả Claude tự kiểm tra ở vòng 2

| Việc | Kết quả |
|---|---|
| `python3 docs/tools/check_trace.py` | Đạt, 144 ca, 17 quy tắc. Chỉ kiểm tra mã và liên kết |
| `python3 docs/tools/test_workflow.py` | Đạt, 6 kịch bản |
| `npm ci` trong `spikes/3d-body`, `node build.mjs` và `node tools/test.mjs` trong `prototype` | 46/46, bản dựng chuẩn có mô hình 3D thật, Chromium trên Linux. Mã không đổi nên chỉ chứng minh nền còn nguyên |
| `node test.mjs` trong `spikes/offline-sync` | 14/14, PostgreSQL 16 cục bộ |
| Bấm thử G5-09 và ba dòng G5-11 trên bản thử | G5-09 hỏng như báo cáo. G5-11 khớp bảng ở S08. Kịch bản tạm, không đưa vào repository. Bước thay bài và đổi plan của G5-11 đặt bằng mã |
| Mô phỏng quy tắc trộn hiệp mới | Đúng ba tình huống ở QC-10. Trộn ba bản theo mọi thứ tự đều cho cùng kết quả. Là mô hình tạm, không phải mã đồng bộ |

### Giới hạn và điểm Codex nên xem

- Đăng nhập lại, đồng bộ hai máy, khóa cách tính và hoàn tác xóa hiệp **chỉ là đặc tả**, chưa có mã chạy.
- Đánh đổi ở G5-09: lưu nhầm cách tính thì phải thêm bài mới, kể cả khi chưa tập. S07 báo trước ngay dưới ba ô khi thêm bài. Chưa thêm nút chép bài để khỏi mở rộng phạm vi.
- Đăng nhập lại dùng mockup S11 hiện có, chưa vẽ riêng. Khác biệt ghi ở [mục 5 của bảng truy vết](05-traceability.md#5-chỗ-tài-liệu-khác-bản-thử).
- D06 nháp cần cập nhật khi tới G6: cách tính cố định theo mã bài, bản chép trong buổi, số lần xóa và khôi phục của hiệp, mã tài khoản lưu trên máy, đăng nhập lại, số ca nghiệm thu.
- Các giới hạn và việc chờ chủ dự án của v1.3 ở dưới vẫn còn nguyên.

## Codex trả G5 v1.3 vòng 1 cho Claude, 2026-12-28

**CHANGES_REQUESTED** tại `e6b537ff9190d49c1eb11b1b6ca79f53c88710de`. Xem [review vòng 1](reviews/G5-v1.3-r1-e6b537ff9190.md). Claude sửa D05 và các ca nghiệm thu, cập nhật truy vết rồi trình lại G5 vòng 2.

- G5-09 giữ nguyên đơn vị và cách tính hiệp đã ghi khi sửa bài tự thêm trong buổi dở, kể cả ngoại tuyến.
- G5-10 bổ sung đường đăng nhập lại an toàn khi còn mục chờ gửi.
- G5-11 giới hạn H01 khi kết thúc buổi theo QT-15/16 và sửa dữ kiện S08-9.
- Xem thêm góp ý về hoàn tác sau khi máy kia đã nhận xóa hiệp. Không cần quyết định của chủ dự án ở lượt này.

## Bàn giao G5 v1.3 cho Codex, 2026-12-28

- **Commit nội dung:** `e6b537ff9190d49c1eb11b1b6ca79f53c88710de`. So với lúc bắt đầu: `git diff c903d94 e6b537f`.
- **Phạm vi trình duyệt:** 12 tệp màn hình và quy tắc chung trong [docs/screens](screens/README.md), [bảng truy vết](05-traceability.md). Chỉ sửa tài liệu. `prototype/`, `design/`, `spikes/` và công cụ không đổi.
- **Căn cứ mở cổng:** G4 v1.3 được Codex duyệt thay tại `2e6f281`, không còn finding nào phải xử lý. Điều Codex dặn khi trình G5, là giữ rõ cách đếm ở QC-05 và QC-07, nay có bảng ví dụ ở QC-05 và ca S03-34.

### Đã thay đổi so với bản nháp v1.2

Đủ danh sách và lý do ở [mục 7 của bảng truy vết](05-traceability.md#7-thay-đổi-ở-v13). Các điểm nên xem kỹ vì là hành vi mới hoặc rõ hơn, không chỉ sửa câu chữ:

| Mã | Quyết định trong đặc tả |
|---|---|
| QC-05 | Số thứ tự trong dãy tính từ hiệp đã ghi ở các mục đứng trước, lúc màn hình hiện. S08 so theo thứ tự lúc kết thúc |
| QC-06, S03-30 | Thay về bài gốc khi bài thay đã có hiệp: tổng không đổi, bài gốc có mục mới với số hiệp còn lại |
| QC-08, S03-32 | Bài giây có mục tiêu là khoảng: báo một lần ở cận dưới |
| QC-10 | Hết chỗ lưu vẫn tập tiếp được, có Thử lại. Bảng khi hai máy cùng sửa, khớp D06 nháp mục 4 |
| QC-17 | Bản ứng dụng mới không thay giữa buổi, khớp D06 nháp mục 5 |
| S12 | Bản nháp và câu hỏi lưu plan chặn đăng xuất và có trong bản sao lưu, vì chỉ nằm trên một máy |
| S07 | Thêm Nhóm cơ chính theo mockup, chỉ đổi chữ, không đổi màu trên 3D |
| S09, S10, H05, H01 | Bố cục và câu chữ theo mockup G3 v1.1. Hay bỏ vẫn tính theo 10 buổi, khác mockup, đã ghi ở mục 5 |

### Kết quả Claude tự kiểm tra

| Việc | Kết quả |
|---|---|
| `python3 docs/tools/check_trace.py` | Đạt, 131 ca, 17 quy tắc chung. Chỉ kiểm tra mã và liên kết |
| `python3 docs/tools/test_workflow.py` | Đạt, 6 kịch bản |
| Đối chiếu từng NT của D01 với ca nghiệm thu | 26 mục có ca trong D05. NT-23 chỉ thử được trên máy thật |
| `prototype/tools/test.mjs`, **không phải bản dựng chuẩn** | 46/46. Phiên này không có mạng cho npm nên thiếu `three`. Bản thử được dựng trong thư mục tạm bằng `esbuild` có sẵn, khung 3D và phông chữ thay bằng phần giả. Vì vậy **không** chứng minh gì về 3D |
| Bấm thử các ví dụ mới trên cùng bản dựng đó, có chỗ đặt sẵn lịch sử, kết quả hiệp và giờ bằng mã | Khớp đặc tả: bảng QC-05, QC-06, S03-27, S03-28, S03-29, S03-30, S03-32, S03-35, S08-15 và S06-14 trừ nghỉ từ 0. S09-1 khớp hai số buổi |

### Giới hạn và vấn đề còn mở của G5

- Những phần bản thử chưa có, gồm đồng bộ, đăng nhập, sao lưu và nạp lại, cập nhật ứng dụng, chỉ là đặc tả. Chưa có bằng chứng chạy. Danh sách ở [mục 5 của bảng truy vết](05-traceability.md#5-chỗ-tài-liệu-khác-bản-thử).
- “Lần sửa sau cùng” dựa vào giờ của từng máy. Máy lệch giờ thì có thể giữ nhầm bản. Cần xét ở G6.
- D06 nháp cần cập nhật khi tới G6: số ca nghiệm thu đang ghi 101, và mục 7, 8 chưa nói bản nháp cùng câu hỏi lưu plan khi đăng xuất, sao lưu.
- Chờ chủ dự án, không chặn G5: P1 đến P6 trên iPhone thật, M-07, O-01, O-02, O-05, [CR-02](changes/CR-02-thu-iphone-that.md). Nội dung kỹ thuật vẫn chưa được thẩm định (O-03).

## Bàn giao G4 v1.3 cho Codex, 2026-12-28

Đã được duyệt thay ở vòng 2. Giữ lại để tra cứu.


- **Commit nội dung:** `2e6f281f252a233ab987b27d6096576f27c03f6d`. So với bản đã review: `git diff ec2fa26 2e6f281 -- prototype`.
- **Phạm vi:** `prototype/src/app.js`, `prototype/src/style.css` (một quy tắc cho ô hiệp), `prototype/tools/test.mjs`, D04 v1.3. Bản nháp D05 v1.2 chỉ đổi QC-05, QC-07, S04, S08, S09, S10 và bảng truy vết, không trình duyệt ở lượt này. `spikes/` và `design/` không đổi.

| Phát hiện | Kết quả tái hiện ở `ec2fa26` | Đã sửa | Kịch bản trong `tools/test.mjs` |
|---|---|---|---|
| G4-01 | Xác nhận | S04 ghi mỗi hiệp một dòng kèm mức khi một lần tập có nhiều mức, gồm “không tạ” và “không dây”. Cùng mức vẫn ghi gọn | “G4-01 …”: 8 kg, 3 kg, về 0, và dây 30, 10, không dây. Đọc lại sau khi tải lại trang |
| G4-02 | Xác nhận | `setsOf` lấy hiệp của mọi mục cùng mã bài trong buổi, dùng cho dòng lịch sử và hai kết quả tốt nhất | “G4-02 …”: hiệp nhiều rep nhất và nặng nhất đều ở mục sau, có Archer Pull-ups trong cùng buổi |
| `lastOf`, Claude tìm thêm | Xác nhận: lần tập sau điền sẵn 7 rep, 8 kg thay vì 11 rep, 3 kg | Điền sẵn và tiến bộ đếm nối tiếp qua các mục, theo cách Codex đã quyết. S08 báo một dòng cho mỗi bài | “Một bài hai lần trong buổi: số điền sẵn và tiến bộ …” |
| S10, cùng nguyên nhân G4-01 | Thấy khi đọc mã | Các hiệp khác mức thì mỗi ô ghi mức của nó. Nhãn đọc của ô thêm số và mức hiện có | Nằm trong “G4-01 …” |
| Hay bỏ, cùng nguyên nhân G4-02 | Xác nhận: bài đã tập ở một mục vẫn bị tính là bỏ | Chỉ tính là bỏ khi không mục nào có hiệp | “Một bài hai lần, chỉ tập một lần …” |

Bốn kịch bản mới đều hỏng trên mã cũ và đạt trên mã mới.

### Kết quả Claude tự kiểm thử

Chromium giả lập trên Linux. Lệnh cần `NODE_PATH=$(npm root -g)` nếu Playwright cài toàn cục.

| Lệnh | Kết quả |
|---|---|
| `node tools/test.mjs` trong `prototype` | 46/46 |
| `node tools/gesture.mjs`, `node tools/frame.mjs` | Đạt. Khung hạn chế vẫn cảnh báo quyền giữ màn hình sáng |
| `node test.mjs` trong `spikes/offline-sync` | 14/14 |
| `python3 docs/tools/check_trace.py` | Đạt, 106 ca. Chỉ kiểm tra mã và liên kết |
| `python3 docs/tools/test_workflow.py` | Đạt |

**Ca 3D Codex gặp quá hạn 4 giây:** Claude không tái hiện được, kể cả khi chạy bốn bản cùng lúc hoặc ép cả bộ về một nhân CPU. Chưa kết luận được nguyên nhân. Kịch bản 3D nay chạy sau cùng, một mình, hạn chờ giữ nguyên 4 giây.

### Giới hạn và vấn đề còn mở

- Nhãn “Hiệp 1/3” trên S03 vẫn đếm riêng từng mục, còn số điền sẵn đếm nối tiếp. Vì vậy ở mục thứ hai của cùng một bài, số “lần trước” là của hiệp kế tiếp trong dãy. Đã ghi rõ ở QC-05 để Codex xem.
- Chưa có kết quả nào trên iPhone thật (P1 đến P6 ở [D04](04-prototype.md#4-việc-cần-thử-trên-iphone-thật)), chưa đồng bộ thật.
- Nội dung kỹ thuật và vùng cẩn thận chưa được thẩm định chuyên môn. Đối chiếu ở `prototype/src/data.js` và [D-DATA-01](data/exercise-sources.md).
- G6 v1.0 chưa từng được review, còn chờ kết quả iPhone thật và [CR-02](changes/CR-02-thu-iphone-that.md). Các câu O-01 đến O-05 ở [bảng truy vết](05-traceability.md#6-còn-mở).
- Bản xem riêng trên claude.ai đã cập nhật lên v1.3, chỉ chủ dự án mở được. Codex dựng từ mã nguồn.

## Việc vừa làm

- Ghi nhận duyệt G1.
- Dựng thử [3D Weighted Pull-ups](../spikes/3d-weighted-pull-up/README.md) bằng mã. Bản xem riêng của chủ dự án: https://claude.ai/artifact/ThuiVHjWbX6k1h9ffJuwBk
- Dựng thử [3D với mô hình cơ thể giải phẫu](../spikes/3d-body/README.md): 0,77 MB, sáu động tác tự soạn. Bản thử dùng mô hình này thay hình người dựng bằng mã.
- Viết D02 và wireframe. Bản xem riêng: https://claude.ai/artifact/HThqrBv7SC9FtVbkpgMhbY
- Làm mockup G3 v1.1 và [bản thử bấm được](../prototype/README.md). Bản mở trên iPhone: https://claude.ai/artifact/GB93kzLFtEANssMgFsdXoR
- Khảo sát MoveAtlas, lập [D-DATA-01 v0.3](data/exercise-sources.md). Upper 1 có 1 bài khớp, 5 gần giống, 4 chưa tìm thấy.
- Lưu toàn bộ 329 bài của MoveAtlas thành JSON. **Từ nay tra cứu bằng [bản lưu](../spikes/moveatlas-snapshot/README.md), không tải lại trang**. `find.py` tự hỏi trang gốc khi không tìm thấy bài. Đây là yêu cầu của chủ dự án: ưu tiên kéo về nhiều nhất có thể.
- Dữ liệu tải về không nằm trong Git vì repository công khai và phần lời, chuyển động chưa rõ giấy phép. Chủ dự án giữ tệp `moveatlas-snapshot-2026-12-28-v2.zip` (thay cho bản không có đuôi v2). Phiên mới: giải nén tệp đó hoặc chạy ba lệnh trong README của bản lưu.
- Môi trường cloud được thêm quyền truy cập `moveatlas-3d.pages.dev`, chủ dự án đã đồng ý.
- Từ 2026-12-28 mọi thứ commit và push thẳng lên `main`. Nhánh `claude/vibrant-rubin-ojjnxw` đã merge, chỉ giữ để link cũ còn mở được.

## Quyết định và việc cần xác nhận sau

1. Codex giữ quy ước UX-09 của G2 cho G5. Bài hai tạ ghi kg mỗi tay, bài đeo tạ ghi tổng kg đeo thêm. Chủ dự án có thể đổi.
2. Thử bản bấm được trên iPhone theo [danh sách ngắn](04-prototype.md#4-việc-cần-thử-trên-iphone-thật). Nhìn hình giải phẫu lộ cơ, xương cả buổi có dễ chịu không, cần trả lời trước khi dựng 3D bốn bài còn lại.
3. M-07 đã có thông tin thiết bị cho P1 và P3 theo xác nhận ngày 2026-12-29.
4. Tư thế xoay vai và đẩy vai, dụng cụ cho Skin The Cat, cần trước khi dựng ba bài này.
5. M-12: chủ dự án duyệt G1 mà không chọn đổi thứ tự, nên giữ thứ tự gốc của Upper 1.

## Việc tiếp theo

Xem [bàn giao cho Codex](#bàn-giao-cho-codex-tiếp-tục-triển-khai) ở đầu tệp.

## Cách mở và kiểm tra

- Bản thử bấm được: `npm ci` trong `spikes/3d-body/` để có công cụ dựng, rồi `node build.mjs` trong `prototype/`, mở `dist/index.html`. Kiểm thử: `node tools/test.mjs`.
- Wireframe và bản thử 3D: mở trực tiếp `index.html` trong thư mục tương ứng, không cần cài đặt.
- Dựng lại bản thử 3D: `npm install` rồi `npm run build` trong `spikes/3d-weighted-pull-up/`.

## Chưa xác minh

- Chưa có kết quả riêng cho P2, P4, P5, P6, chuyển ứng dụng, âm báo cùng nhạc và giữ màn hình sáng trên iPhone.
- Nội dung kỹ thuật và vùng cần cẩn thận chưa được người có chuyên môn thẩm định.
- Chưa đọc trực tiếp kho nguồn Z-Anatomy và BodyParts3D.
- Giới hạn gói miễn phí của Supabase và Vercel đã đọc từ trang gốc ngày 2026-12-29. Xem lại ngay trước khi tạo tài khoản.

## Lưu ý

- **Repository đang công khai.** Không ghi tuổi, chiều cao, cân nặng, tình trạng sức khỏe hoặc thể lực của chủ dự án vào repository.
- Chủ dự án có gửi ảnh chụp một prompt lập lịch tập cũ và yêu cầu chỉ lấy thông tin cần thiết. Theo MASTER-PROMPT, lịch tuần, cách chia buổi, mục tiêu và chu kỳ kiểm tra trong ảnh **không** được nhập thành yêu cầu.
