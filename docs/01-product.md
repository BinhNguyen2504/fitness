# D01 — Nhu cầu và phạm vi sản phẩm

| | |
|---|---|
| Mã | D01 |
| Phiên bản | v1.3 |
| Trạng thái | **Đã duyệt** ngày 2026-12-28, xem [Nhật ký duyệt](APPROVALS.md) |
| Cập nhật | 2027-01-02, theo [CR-04](changes/CR-04-giao-dien-a.md) và [CR-05](changes/CR-05-hai-ngon-ngu.md) |
| Liên quan | [Mục lục](README.md), [Nhật ký duyệt](APPROVALS.md), [Bàn giao](HANDOFF.md) |

Nhãn nguồn dùng trong tài liệu:

- **[XN]** Chủ dự án đã nói rõ khi khảo sát, hoặc đã chốt trong MASTER-PROMPT.
- **[ĐX]** Đề xuất của AI. Có hiệu lực khi chủ dự án duyệt phiên bản này, trừ điểm chủ dự án yêu cầu sửa.
- **[MỞ]** Chưa có câu trả lời, xem phần 9.

## 1. Việc quan trọng nhất

**[XN]** Nếu bản đầu chỉ làm được một việc, đó là: *biết ngay hôm nay tập gì, và từng bài trong đó tập như thế nào.*

**[XN]** Người dùng tự chọn hôm nay tập buổi nào. Ứng dụng không chọn thay.

## 2. Cách tập thực tế

| Chủ đề | Nội dung | Nguồn |
|---|---|---|
| Vị trí điện thoại | Đặt trên kệ trong lúc tập | [XN] |
| Lúc chạm vào máy | Đổi nhạc, xem hướng dẫn và lưu ý của bài tiếp theo, bấm giờ cho bài như plank, xem danh sách bài của buổi | [XN] |
| Trạng thái khi tập | Mệt, không muốn đọc nhiều chữ, chủ yếu nhìn hình | [XN] |
| Không gian | Chủ yếu ở nhà, trần thấp, không vung người tập Muscle-up được. Thỉnh thoảng ra công viên | [XN] |
| Dụng cụ | Xà đơn, xà kép, parallettes, vòng treo (rings), ghế dài, ghế nhỏ, thảm, cặp tạ đơn 3 kg và 8 kg, dây trợ lực 10 kg và 30 kg, dây đai tạ | [XN] |
| Thời lượng buổi | Khoảng 60 phút ngày thường, 90 phút cuối tuần. Chỉ là bối cảnh, không phải quy tắc của ứng dụng | [XN] |

### Điều bất tiện hiện nay [XN]

| Mã | Bất tiện |
|---|---|
| P1 | Mất công tra lại bài tập như thế nào, lưu ý gì quan trọng, lỗi nào cần tránh |
| P2 | Không nhớ đang ở hiệp thứ mấy |
| P3 | Chuyển sang bài khác rồi quay lại thì quên bài trước đã xong bao nhiêu hiệp |

## 3. Kịch bản chính

Tình huống xuyên suốt là buổi **Upper 1** trong [phụ lục A](#phụ-lục-a--buổi-tập-mẫu). **[XN]** Buổi này có đủ bài tính rep, bài đeo tạ, bài đổi bên và bài tính giây.

1. **Chuẩn bị:** thường là trên máy tính, tạo một buổi có tên, chọn danh sách bài, rồi đặt số hiệp, rep hoặc thời gian cho từng bài. Làm được cả trên iPhone. Có thể có nhiều buổi. [XN]
2. **Chọn buổi:** mở ứng dụng, chọn buổi muốn tập hôm nay, thấy ngay danh sách bài. [XN]
3. **Xem trước nếu muốn:** mở một bài để đọc hướng dẫn đầy đủ và xem 3D. [XN]
4. **Tập:** thấy bài hiện tại, hiệp đang làm, hình 3D và vài lưu ý quan trọng. [XN]
5. **Xong hiệp:** bấm xong. Rep hoặc giây và mức tạ đã điền sẵn theo lần trước, chỉ sửa khi khác. [XN]
6. **Nghỉ:** tự bấm đồng hồ nghỉ. Với bài tính giây, tự bấm đồng hồ bài tập. [XN]
7. **Đổi bài:** sang bài khác rồi quay lại, số hiệp đã xong vẫn còn. Có thể đổi thứ tự, bỏ qua, thêm hoặc thay bài cho hôm đó. [XN]
8. **Kết thúc:** buổi được lưu vào lịch sử, kèm phần trăm hoàn thành và thông tin tiến bộ. Nếu hôm đó có đổi bài, ứng dụng hỏi có lưu thay đổi vào plan không. [XN]

## 4. Yêu cầu

### Trước buổi

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| YC-01 | Tạo, đặt tên và sửa nhiều buổi tập, mỗi buổi là một danh sách bài có thứ tự | [XN], riêng việc sửa là [ĐX] |
| YC-02 | Tự chọn buổi sẽ tập và thấy ngay danh sách bài của buổi đó | [XN] |
| YC-03 | Khi soạn buổi, người dùng tự đặt số hiệp và số rep, hoặc thời gian nếu bài tính theo thời gian, cho từng bài | [XN] |
| YC-21 | Khi soạn buổi, đặt thêm thời gian nghỉ và mức tạ hoặc dây cho từng bài nếu cần | [ĐX], ghi chú của chủ dự án có thời gian nghỉ cho từng bài |
| YC-22 | Rep, giây và thời gian nghỉ nhận một số hoặc một khoảng, ví dụ 8–12. Số hiệp là một số, để tính được phần trăm | [ĐX], ghi chú của chủ dự án dùng khoảng |
| YC-23 | Chia bài trong buổi thành nhóm có tên, ví dụ Warm up, Push up, Core | [ĐX], cả ba buổi mẫu đều chia nhóm |
| YC-24 | Soạn được trên máy tính và iPhone. Ưu tiên trải nghiệm soạn trên máy tính | [XN] |
| YC-25 | Buổi soạn trên máy tính tự có trên iPhone và ngược lại | [XN], suy ra trực tiếp từ YC-24 |
| YC-34 | Chỉ chủ dự án xem và sửa được plan và lịch sử của mình. Đăng nhập một lần trên mỗi thiết bị, không mở đăng ký cho người khác | [ĐX], cần vì trang web có địa chỉ công khai |
| YC-35 | Dùng được bằng tiếng Việt hoặc tiếng Anh. Tên bài tập thống nhất theo ngôn ngữ đang chọn | [XN], [CR-05](changes/CR-05-hai-ngon-ngu.md) |
| YC-04 | Thư viện bài tập để tra cứu đầy đủ, dùng được cả khi không tập | [XN] |
| YC-32 | Tự thêm bài mới với tên, cách tính (rep hoặc giây), hướng dẫn chữ và ảnh. Bài tự thêm không có 3D | [XN] |
| YC-33 | Sửa được hướng dẫn của bài có sẵn trong thư viện | [XN] |

### Trong buổi

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| YC-05 | Hiện số bài đã xong, số hiệp đã xong của từng bài và phần trăm buổi tập | [XN] |
| YC-06 | Giữ nguyên số hiệp đã xong khi chuyển qua lại giữa các bài | [XN] |
| YC-07 | Đồng hồ nghỉ chỉ chạy khi người dùng bấm | [XN] |
| YC-08 | Đồng hồ bài tập cho bài tính theo thời gian, chỉ chạy khi người dùng bấm | [XN] |
| YC-09 | Hướng dẫn rút gọn: 3D là chính, chỉ kèm vài lưu ý và lỗi quan trọng nhất | [XN] |
| YC-10 | Xem hướng dẫn rồi quay lại đúng chỗ, không mất dữ liệu đang có | [XN] theo MASTER-PROMPT |
| YC-26 | Khi xong hiệp, rep hoặc giây và mức tạ được điền sẵn theo lần trước, một chạm là ghi xong, chỉ sửa khi khác | [XN] |
| YC-27 | Bài tính giây có đếm ngược chuẩn bị trước khi bắt đầu tính, vì phải rời điện thoại trên kệ để vào tư thế | [ĐX] |
| YC-28 | Đổi thứ tự, bỏ qua, thêm hoặc thay bài ngay trong lúc tập, chỉ áp dụng cho lần tập đó | [XN] |
| YC-29 | Cuối buổi, nếu có thay đổi thì hỏi có lưu vào plan không | [XN] |
| YC-30 | Bài đổi bên ghi riêng kết quả trái và phải, vẫn điền sẵn và xong bằng một chạm | [ĐX] |
| YC-31 | Tập trọn buổi được khi mất mạng, gồm cả 3D của buổi đã tải trước. Có mạng lại thì tự đồng bộ | [ĐX] |
| YC-11 | Sửa hoặc hoàn tác khi lỡ bấm xong hiệp | [ĐX] |
| YC-12 | Mở lại đúng buổi đang dở nếu ứng dụng bị đóng giữa chừng | [ĐX] |
| YC-13 | Chữ và số chính đọc được khi điện thoại nằm trên kệ | [ĐX], suy ra từ vị trí điện thoại |

### Hướng dẫn và 3D

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| YC-14 | Mô hình 3D trong ứng dụng, xoay được, điều khiển được chuyển động | [XN] |
| YC-15 | Làm nổi bật nhóm cơ tác động | [XN] |
| YC-16 | Làm nổi bật vùng dễ chấn thương, phân biệt rõ với nhóm cơ và không chỉ bằng màu | [XN], cách phân biệt là [ĐX] |
| YC-17 | Mỗi biến thể là một bài riêng, có hướng dẫn và lịch sử riêng | [XN], lịch sử riêng là [ĐX] |
| YC-18 | Có hình tĩnh và hướng dẫn chữ khi 3D đang tải hoặc lỗi | [XN] theo MASTER-PROMPT |

### Sau buổi

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| YC-19 | Lưu lịch sử các buổi đã tập và xem lại được | [XN] |
| YC-20 | Cho biết tiến bộ dựa trên lịch sử | [XN], cách tính ở QT-13 là [ĐX] |

## 5. Lịch sử có thể cho biết điều gì [ĐX]

Chủ dự án yêu cầu AI gợi ý phần này. Cách ghi đã chọn ở YC-26 đủ dữ liệu cho mọi mục dưới đây, trừ dữ liệu nhóm cơ của LS-07.

| Mã | Thông tin | Cần ghi | Đề xuất |
|---|---|---|---|
| LS-01 | Lần gần nhất tập buổi này là khi nào | Ngày, tên buổi | Bản đầu |
| LS-02 | Số buổi theo tuần và tháng, xem trên lịch | Ngày | Bản đầu |
| LS-03 | Phần trăm hoàn thành từng buổi, bài hay bị bỏ | Hiệp đã xong | Bản đầu |
| LS-04 | Lần trước làm được bao nhiêu ở từng bài | Rep hoặc giây, mức tạ hoặc dây | Bản đầu |
| LS-05 | Kết quả tốt nhất của từng bài: nhiều rep nhất, giữ lâu nhất, tạ nặng nhất | Như LS-04 | Bản đầu |
| LS-06 | Biểu đồ từng bài theo thời gian | Như LS-04 | Bản đầu, từ [CR-04](changes/CR-04-giao-dien-a.md) |
| LS-07 | Số hiệp theo nhóm cơ mỗi tuần, cho biết nhóm nào ít được tập | Hiệp đã xong, dữ liệu nhóm cơ | Để sau |
| LS-08 | Bài đã nhiều buổi không tăng | Như LS-04 | Để sau |

Không đề xuất tổng khối lượng (kg × rep), vì nhiều bài dùng trọng lượng cơ thể hoặc dây trợ lực nên con số dễ gây hiểu sai.

## 6. Quy tắc và ví dụ [ĐX]

Mọi con số trong ví dụ chỉ để minh họa, không phải thông số tập.

| Mã | Quy tắc | Ví dụ minh họa |
|---|---|---|
| QT-01 | Phần trăm buổi = số hiệp đã xong ÷ tổng số hiệp dự kiến | Buổi có 14 hiệp, xong 7 hiệp: 50% |
| QT-02 | Một bài được tính là xong khi đủ số hiệp dự kiến | Bài 4 hiệp, xong 3 hiệp: chưa tính là xong |
| QT-03 | Số hiệp gắn với từng bài, không phụ thuộc bài đang mở | Xong 2/4 hiệp bài A, làm bài B, quay lại A: vẫn 2/4, tiếp theo là hiệp 3 |
| QT-04 | Hết giờ nghỉ chỉ báo hiệu, không tự sang hiệp hay đánh dấu xong | Đồng hồ về 0: báo hiệu, chờ người dùng |
| QT-05 | Sửa danh sách bài của một buổi không làm đổi lịch sử đã lưu | Bỏ bài A khỏi buổi: các lần tập trước vẫn có bài A |
| QT-06 | Kết thúc sớm vẫn được lưu với phần trăm thực tế | Dừng ở 50%: lịch sử ghi 50% |
| QT-07 | Thông số thuộc về bài **trong một buổi**, nên cùng một bài có thể đặt khác nhau ở các buổi | Passive Hang có ở cả ba buổi mẫu, mỗi buổi đặt thời gian riêng |
| QT-08 | Điền sẵn theo hiệp cùng số thứ tự ở lần gần nhất tập bài đó trong cùng buổi. Nếu chưa có thì lấy từ buổi khác, chưa từng tập thì lấy cận dưới của mục tiêu | Lần trước hiệp 2 được 9 rep: lần này hiệp 2 điền sẵn 9 |
| QT-09 | Thời gian nghỉ là một khoảng thì báo hiệu ở cả hai mốc | Nghỉ 90–120 giây: báo ở 90 và ở 120 |
| QT-10 | Bài tính giây đếm lên và báo khi chạm mốc mục tiêu. Nếu bấm dừng trễ thì sửa được số giây | Mục tiêu 5–10 giây, bấm dừng ở 13, sửa còn 10 |
| QT-11 | Buổi đang tập giữ nguyên danh sách lúc bắt đầu, dù buổi đó vừa được sửa trên máy tính | Thêm bài trên máy tính khi đang tập: lần tập sau mới có |
| QT-12 | Với bài đổi bên, một hiệp xong khi đã tập cả hai bên | Archer Pull-ups hiệp 1: trái 5, phải 4. Tính là một hiệp |
| QT-13 | Tiến bộ là hơn lần trước hoặc hơn kết quả tốt nhất ở cùng một bài: nhiều rep hơn với cùng mức tạ, tạ nặng hơn mà vẫn đạt cận dưới của mục tiêu, giữ lâu hơn, hoặc dây trợ lực nhẹ hơn. Không gộp thành một điểm số chung | Lần trước 8 rep với 8 kg, lần này 9 rep với 8 kg: tiến bộ |
| QT-14 | Phần trăm tính theo danh sách của lần tập đó. Bài bỏ qua vẫn nằm trong tổng, bài thêm làm tăng tổng, bài thay dùng số hiệp của bài mới | Plan 14 hiệp, thêm một bài 3 hiệp: tổng là 17 |
| QT-15 | Chỉ hỏi lưu vào plan khi danh sách, thứ tự hoặc thông số đã đặt có thay đổi. Kết quả thực tế khác mục tiêu và bài bỏ qua không tính là thay đổi. Nếu không lưu, plan giữ nguyên | Đặt 8–12 rep, làm được 7: không hỏi |
| QT-16 | Nếu plan cũng vừa được sửa trên thiết bị khác, cho người dùng xem khác biệt và chọn, không tự ghi đè | Thêm bài trên máy tính khi đang tập, cuối buổi muốn lưu thay đổi khác: hiện cả hai để chọn |
| QT-17 | Sửa hướng dẫn của bài có sẵn thì luôn khôi phục lại được bản gốc | Sửa lưu ý của Pike Push-ups, chọn khôi phục: về nội dung ban đầu |

## 7. Phạm vi

**Bản đầu [ĐX]:** YC-01 đến YC-35, LS-01 đến LS-06, phục vụ một người. Máy tính dùng để soạn buổi, tra cứu bài và xem lịch sử. iPhone làm được mọi việc, gồm cả tập.

**3D trong bản đầu [XN]:** đủ các bài của Upper 1, hiện là 10 bài vì mục “Dumbbell” gồm ba bài. Các bài khác thêm dần sau, trong lúc chờ có hình tĩnh và hướng dẫn chữ [ĐX].

### Ràng buộc công nghệ và chi phí

| Mã | Ràng buộc | Nguồn |
|---|---|---|
| RB-01 | Bắt đầu với chi phí 0 đồng. Khoản nào cần trả thì hỏi riêng trước | [XN] |
| RB-02 | Ưu tiên lưu trong source code. Phần cần cơ sở dữ liệu dùng Supabase | [XN] |
| RB-03 | Chạy web bằng Vercel gói miễn phí, dùng tên miền miễn phí của Vercel | [XN] |
| RB-04 | 3D ưu tiên nguồn miễn phí hoặc do AI tự tạo, lưu trong source code | [XN] |
| RB-05 | Trong source code: thư viện bài có sẵn, hướng dẫn gốc, hình tĩnh, 3D. Trong Supabase: plan, lịch sử, bài tự thêm, phần hướng dẫn đã sửa và ảnh tự tải lên | [ĐX], vì những dữ liệu này thay đổi từ ứng dụng và repository đang công khai |
| RB-06 | Chỉ đưa vào repository tài nguyên 3D và ảnh có giấy phép cho phép phân phối lại, vì repository công khai | [ĐX] |
| RB-07 | Thử dựng một động tác 3D và cho chủ dự án xem trước khi làm đủ 10 bài | [ĐX] |

**Để sau [ĐX]:** LS-07 và LS-08, chế độ tập trên máy tính, nhiều người dùng, chia sẻ buổi tập.

**Loại trừ:**

- AI chấm động tác, quay hoặc tải video để đánh giá. [XN]
- Ứng dụng native. [XN]
- Ứng dụng tự lập giáo án, tự đặt số hiệp, rep, mức tạ hoặc tự tăng độ khó. [ĐX], theo cách người dùng tự chọn buổi và bài.
- Đổi nhạc từ trong ứng dụng. [ĐX], web app không điều khiển được ứng dụng nhạc khác. Người dùng tiếp tục đổi nhạc bằng điều khiển của iPhone.

## 8. Rủi ro cần kiểm chứng

Đây là nhận định ban đầu, chưa thử nghiệm.

| Mã | Rủi ro | Ảnh hưởng | Kiểm chứng |
|---|---|---|---|
| R1 | Không có 3D khớp đúng biến thể, hoặc không có quyền sử dụng | YC-14, YC-17 | Khảo sát nguồn sau G1 |
| R2 | Nguồn có thể không có dữ liệu vùng dễ chấn thương. Nội dung này phải có nguồn và được thẩm định | YC-16 | Khảo sát nguồn sau G1 |
| R3 | Đồng hồ có thể không báo đúng lúc khi khóa màn hình hoặc chuyển sang ứng dụng nhạc | YC-07, YC-08 | Thử trên iPhone thật, trước G6 |
| R4 | Âm báo có thể làm gián đoạn nhạc đang phát | YC-07, YC-08 | Thử trên iPhone thật, trước G6 |
| R5 | Màn hình tự tắt khi điện thoại nằm trên kệ | YC-13 | Thử trên iPhone thật, trước G6 |
| R6 | Supabase gói miễn phí tạm dừng project khi có quá ít hoạt động trong một tuần, dung lượng 500 MB dữ liệu và 1 GB tệp (tra ngày 2026-12-28). Nếu nghỉ tập lâu, đồng bộ có thể ngừng tới khi mở lại project | YC-25, YC-31 | Thiết kế để vẫn tập được khi không có Supabase. Chốt cách xử lý và sao lưu ở G6 |
| R7 | Mất mạng khi đang tập, hoặc sửa cùng một buổi trên hai thiết bị | YC-12, YC-25 | Thử trước G6 |
| R8 | Một số bài trong Upper 1 có thể không có sẵn 3D đúng biến thể, phải tự dựng. 3D do AI dựng bằng mã có thể chỉ là hình người đơn giản với vùng cơ khái quát, không chi tiết như mô hình giải phẫu | YC-14 đến YC-17 | Khảo sát nguồn sau G1, thử một động tác theo RB-07 |
| R9 | Ảnh trong ghi chú là của bên thứ ba, chưa rõ quyền sử dụng. Ảnh của Tuck Front Lever và Tuck Back Lever trông như tư thế duỗi thẳng chân, không đúng biến thể tuck | YC-14, YC-18 | Không dùng các ảnh này. Tìm hoặc dựng tài nguyên khác |
| R10 | Nội dung kỹ thuật trong ghi chú chưa rõ nguồn, nhất là cảnh báo chấn thương | YC-09, YC-16 | Đối chiếu nguồn, đánh dấu phần cần thẩm định |
| R11 | Vercel gói miễn phí chỉ dành cho mục đích cá nhân, phi thương mại (tra ngày 2026-12-28) | RB-03 | Phù hợp bản đầu. Xem lại nếu mở rộng có thu tiền |

## 9. Quyết định còn mở

| Mã | Câu hỏi | Trạng thái |
|---|---|---|
| M-01 | Các bài trong Upper 1 cụ thể là bài nào? | **Đã trả lời.** Tricep extension tập với vòng treo. Bổ sung số liệu mẫu còn thiếu ở phụ lục A không cần duyệt lại G1 |
| M-02 | Khi xong một hiệp thì ghi những gì? | **Đã trả lời:** B, điền sẵn theo lần trước, chỉ sửa khi khác |
| M-03 | Soạn buổi và tập trên thiết bị nào? | **Đã trả lời:** B, ưu tiên soạn trên máy tính, iPhone cũng soạn được, tập trên iPhone |
| M-04 | Với chủ dự án, thế nào là tiến bộ? | Đã có đề xuất QT-13, chờ xác nhận khi duyệt G1 |
| M-05 | Bài đổi bên đếm rep chung hay riêng trái, phải? | Đã có đề xuất YC-30 và QT-12, chờ xác nhận khi duyệt G1 |
| M-06 | Có đổi, thêm hoặc bỏ bài ngay trong lúc tập không? | **Đã trả lời:** có, chỉ áp dụng hôm đó, cuối buổi hỏi có lưu vào plan không |
| M-07 | Mẫu iPhone và phiên bản iOS | Còn mở, không chặn G1. Cần trước khi thử trên máy ở G4 |
| M-08 | Có cần tập và xem 3D khi mất mạng không? | Đã có đề xuất YC-31, chờ xác nhận khi duyệt G1 |
| M-09 | Giới hạn chi phí | **Đã trả lời:** A, bắt đầu với 0 đồng. Xem RB-01 đến RB-04 |
| M-10 | Bản đầu cần có 3D cho những bài nào? | **Đã trả lời:** đủ các bài của Upper 1 trước |
| M-11 | Có cần tự thêm bài mới và tự sửa hướng dẫn, ghi chú của bài không? | **Đã trả lời:** C, tự thêm bài và sửa được hướng dẫn của bài có sẵn |
| M-12 | Bài skill đặt ở đầu hay cuối buổi? | Chủ dự án nhờ cân nhắc. Đã có đề xuất ở phụ lục A, chờ chủ dự án chọn. Không ảnh hưởng tính năng vì thứ tự do người dùng tự đặt |

### Đề xuất ảnh hưởng nhiều đến cách dùng, cần để ý khi duyệt

| Chủ đề | Mã |
|---|---|
| Bài đổi bên ghi riêng trái và phải | YC-30, QT-12 |
| Cách tính tiến bộ và phần trăm | QT-01, QT-13, QT-14 |
| Đếm ngược chuẩn bị cho bài tính giây | YC-27 |
| Tập được khi mất mạng | YC-31 |
| Đăng nhập một lần trên mỗi thiết bị | YC-34 |
| Máy tính không có chế độ tập trong bản đầu | Phần 7 |
| Nội dung nào lưu ở source code, nội dung nào ở Supabase | RB-05 |

## 10. Tiêu chí nghiệm thu [ĐX]

Số liệu chỉ để minh họa. Bộ dữ liệu thử đầy đủ sẽ dựa trên Upper 1.

| Mã | Cho trước | Khi | Thì | Yêu cầu |
|---|---|---|---|---|
| NT-01 | Đã có ít nhất hai buổi | Mở ứng dụng và chọn một buổi | Thấy danh sách bài của đúng buổi đó | YC-02 |
| NT-02 | Bài A đã xong 2/4 hiệp | Sang bài B, xong một hiệp, quay lại A | Bài A vẫn là 2/4 và tiếp theo là hiệp 3 | YC-05, YC-06 |
| NT-03 | Đang trong buổi, chưa bấm đồng hồ | Đánh dấu xong một hiệp | Đồng hồ nghỉ không tự chạy | YC-07 |
| NT-04 | Bài tính theo thời gian | Bấm bắt đầu | Đồng hồ bài tập chạy và thấy rõ số giây | YC-08 |
| NT-05 | Đang ở giữa một bài | Mở 3D, xoay mô hình rồi quay lại | Về đúng bài, đúng hiệp, dữ liệu còn nguyên | YC-10, YC-14 |
| NT-06 | 3D không tải được | Mở hướng dẫn trong buổi | Có hình tĩnh, lưu ý chữ, nút thử lại, vẫn tập tiếp được | YC-18 |
| NT-07 | Buổi đang dở | Đóng hẳn ứng dụng rồi mở lại | Tiếp tục được đúng chỗ đang dở | YC-12 |
| NT-08 | Đã xong 7/14 hiệp | Kết thúc buổi | Lịch sử có buổi đó với 50% | YC-05, YC-19 |
| NT-10 | Đã soạn một buổi trên máy tính, iPhone có mạng | Mở ứng dụng trên iPhone | Thấy buổi đó với đúng bài, thứ tự và thông số | YC-03, YC-25 |
| NT-11 | Lần trước hiệp 2 của một bài là 9 rep với 8 kg | Đến hiệp 2 của bài đó và bấm xong, không sửa gì | Ghi 9 rep, 8 kg chỉ với một chạm | YC-26 |
| NT-12 | Bài tính giây, điện thoại trên kệ | Bấm bắt đầu | Có đếm ngược chuẩn bị rồi mới tính giây | YC-08, YC-27 |
| NT-13 | Đang tập Upper 1 | Thay một bài, tập xong rồi chọn không lưu vào plan | Lịch sử có bài đã thay, plan Upper 1 giữ nguyên | YC-28, YC-29 |
| NT-14 | Đang tập Upper 1 | Thêm một bài, tập xong rồi chọn lưu vào plan | Lần sau mở Upper 1 có bài mới trên cả iPhone và máy tính | YC-25, YC-28, YC-29 |
| NT-15 | Tập đúng danh sách, chỉ khác số rep thực tế | Kết thúc buổi | Không hỏi lưu vào plan | YC-29 |
| NT-16 | Đã mở buổi khi có mạng, sau đó mất mạng | Tập hết buổi rồi có mạng lại | Không mất hiệp nào, lịch sử xuất hiện trên máy tính | YC-25, YC-31 |
| NT-17 | Thư viện chưa có bài cần tập | Tự thêm bài với tên, cách tính, chữ và ảnh | Chọn được bài đó khi soạn buổi, ghi hiệp và xem lịch sử như bài khác | YC-32 |
| NT-18 | Đã sửa hướng dẫn của một bài có sẵn | Mở bài đó trong buổi tập, trên thiết bị khác | Thấy nội dung đã sửa, lịch sử của bài không đổi | YC-25, YC-33 |
| NT-19 | Trình duyệt chưa đăng nhập | Mở địa chỉ của ứng dụng | Không xem được plan và lịch sử của chủ dự án | YC-34 |
| NT-20 | Đang soạn trên máy tính, rồi làm lại trên iPhone | Tạo buổi có hai nhóm, đặt 4 hiệp, 8–12 rep, nghỉ 90–120 giây, tạ 8 kg, đổi thứ tự bài rồi lưu | Cả hai thiết bị đều làm được, mở lại thấy đúng nhóm, thứ tự và thông số | YC-01, YC-21 đến YC-24 |
| NT-21 | Không có buổi nào đang tập | Mở một bài trong thư viện | Thấy hướng dẫn đầy đủ gồm chuẩn bị, chuyển động, lỗi sai và 3D nếu có | YC-04 |
| NT-22 | Đang tập một bài có 3D | Xem màn hình tập | 3D chiếm phần chính, kèm tối đa hai lưu ý ngắn, có lối mở bản đầy đủ | YC-09 |
| NT-23 | iPhone nằm trên kệ, chủ dự án đứng ở vị trí tập thật | Nhìn màn hình tập | Chủ dự án đọc được tên bài, hiệp đang làm và đồng hồ. Khoảng cách đo khi thử ở G4 | YC-13 |
| NT-24 | Bài có dữ liệu nhóm cơ và vùng dễ chấn thương | Bật làm nổi bật trên 3D | Phân biệt được hai loại vùng qua chú giải, kể cả khi xem ở thang xám | YC-15, YC-16 |
| NT-25 | Đã tập Weighted Pull-ups và Archer Pull-ups | Mở lịch sử từng bài | Mỗi bài có hướng dẫn và lịch sử riêng, không trộn vào nhau | YC-17 |
| NT-26 | Lần trước 8 rep với 8 kg | Lần này ghi 9 rep với 8 kg và kết thúc buổi | Bài đó được báo tiến bộ, nêu rõ hơn 1 rep | YC-20 |
| NT-27 | Bài đổi bên, lần trước trái 5, phải 4 | Bấm xong hiệp, không sửa gì | Ghi trái 5, phải 4, tính là một hiệp | YC-30 |
| NT-09 | Lỡ bấm xong một hiệp | Hoàn tác | Số hiệp và phần trăm trở về trước đó | YC-11 |

## Phụ lục A — Buổi tập mẫu

Chép từ ghi chú chủ dự án gửi ngày 2026-12-28. Đây là **dữ liệu mẫu** để thiết kế và thử, không phải giáo án cài sẵn trong ứng dụng. Lịch chia theo ngày trong tuần không được chép vì ứng dụng không đặt lịch thay người dùng. Dấu “—” là ghi chú chưa có thông số.

### Upper 1 (tình huống thử, chủ dự án đã chọn)

| Nhóm | Bài | Hiệp | Mục tiêu | Nghỉ | Ghi chú |
|---|---|---|---|---|---|
| Warm up | Skin The Cat | 3 | 3–5 rep | 90–120 giây | Số hiệp do chủ dự án chốt. Rep và nghỉ theo ghi chú |
| Warm up | Dumbbell: xoay vai, tạ nhẹ | 1 | — | — | Cần chọn đúng biến thể khi khảo sát nguồn |
| Warm up | Dumbbell: dang vai, tạ nhẹ | 1 | — | — | Có thể cùng bài với Lateral raise ở Upper 2, chỉ khác thông số |
| Warm up | Dumbbell: đẩy vai, tạ nhẹ | 1 | — | — | |
| Push up | Pike Push-ups | 4 | 8–12 rep | 90 giây | |
| Push up | Tricep extension, vòng treo | — | — | — | Cùng bài với Tricep Extensions nhóm Rings ở Upper 2, dùng chung hướng dẫn và 3D, thông số đặt riêng |
| Pull up | Weighted Pull-ups | — | — | — | Có đeo tạ |
| Pull up | Archer Pull-ups | — | — | — | Bài đổi bên |
| Core | L-Sit Dips, xà kép | — | — | — | |
| Core | Treo người thụ động (Passive Hang) | — | — | — | Bài tính giây |

**Đề xuất thứ tự [ĐX], chờ chọn:** khởi động nhẹ, rồi bài skill khi còn sức, rồi bài sức mạnh, cuối cùng là core. Với Upper 1, chỉ cần đưa ba bài Dumbbell lên trước Skin The Cat. Với Upper 3, cân nhắc đưa Tuck Planche Hold lên trước Pseudo push up và Weighted Dips. Bảng trên và các bảng dưới vẫn giữ thứ tự gốc của chủ dự án.

### Upper 2

| Nhóm | Bài | Hiệp | Mục tiêu | Nghỉ | Ghi chú |
|---|---|---|---|---|---|
| Warm up | Tuck Front Lever Hold | 4–5 | giữ 5–10 giây | 90–120 giây | |
| Warm up | Push up normal | — | — | — | Có thể là “Warm-up push up”: 2 hiệp, 10–15 rep, nghỉ 60 giây. Cần xác nhận |
| Dumbbell | Lateral raise | — | — | — | |
| Dumbbell | Bench press | — | — | — | |
| Dumbbell | Frontal raise | — | — | — | |
| Rings | Tricep Extensions | — | — | — | |
| Rings | Ring Dips | — | — | — | |
| Core | Hanging L-sit Flutter Kicks | — | — | — | |
| Core | Treo người thụ động (Passive Hang) | — | — | — | |

### Upper 3

| Nhóm | Bài | Hiệp | Mục tiêu | Nghỉ | Ghi chú |
|---|---|---|---|---|---|
| Warm up | Tuck Back Lever Hold | 4 | giữ 5–10 giây | 90–120 giây | |
| Warm up | Pull up normal | — | — | — | |
| Push up: nặng | Pseudo push up | — | — | — | |
| Xà kép | Weighted Dips | — | — | — | |
| Xà kép | Tuck Planche Hold | — | — | — | |
| Xà kép | Dip Bar Leg Raises | — | — | — | |
| Kéo xô | Chưa ghi tên bài | 3 | — | — | Cần xác nhận |
| Core | Ring Ab Rollout | — | — | — | |
| Core | Treo người thụ động (Passive Hang) | — | — | — | |

Ba buổi có 23 bài khác nhau đã rõ tên, nếu tính dang vai và Lateral raise là một bài, và 1 mục chưa rõ là bài nào (Kéo xô). Ghi chú còn có Diamond push up và Explosive push up, chưa nằm trong buổi nào ở trên.

### Cấu trúc hướng dẫn chủ dự án đang dùng

Chỉ số, nhóm cơ mục tiêu, chuẩn bị, chuyển động và nhịp thở, cảm nhận cơ, lỗi sai và cách sửa, hình minh họa. **[ĐX]** Dùng cấu trúc này cho bản tra cứu đầy đủ. Trong buổi tập chỉ giữ 3D, nhóm cơ, vùng cần cẩn thận và một đến hai lỗi quan trọng nhất.

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v0.1 | 2026-12-28 | Bản nháp đầu từ câu trả lời khảo sát lượt 1 |
| v0.2 | 2026-12-28 | Thêm câu trả lời lượt 2: M-02, M-03, buổi tập mẫu. Thêm YC-21 đến YC-27, QT-07 đến QT-11, NT-10 đến NT-12, rủi ro R7 đến R10. Sửa R6 |
| v0.3 | 2026-12-28 | Thêm câu trả lời lượt 3: chọn Upper 1, 3D đủ 8 bài của Upper 1, đổi bài trong lúc tập. Thêm YC-28 đến YC-31, QT-12 đến QT-16, NT-13 đến NT-16. Đề xuất cách giải quyết M-04, M-05, M-08 |
| v0.4 | 2026-12-28 | Thêm câu trả lời lượt 4: “Dumbbell” gồm ba bài, tự thêm bài và sửa hướng dẫn. Thêm YC-32, YC-33, QT-17, NT-17, NT-18. Phạm vi 3D thành 10 bài. Làm rõ M-09 |
| v1.0 | 2026-12-28 | Bản trình duyệt đầu tiên. Thêm ràng buộc RB-01 đến RB-07, YC-34, NT-19 đến NT-27, R11 và bảng đề xuất cần để ý. Sửa R6, R8. Đóng M-09 |
| v1.1 | 2026-12-28 | Skin The Cat 3 hiệp. Thêm M-12 và đề xuất thứ tự bài skill. Không đổi yêu cầu, quy tắc hay phạm vi |
| v1.2 | 2026-12-28 | Tricep extension trong Upper 1 tập với vòng treo, dùng chung bài với Upper 2. Đóng M-01. Không đổi yêu cầu, quy tắc hay phạm vi |
| v1.3 | 2027-01-02 | Chủ dự án yêu cầu hai ngôn ngữ và biểu đồ từng bài. Thêm YC-35, đưa LS-06 vào bản đầu |
