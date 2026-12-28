# D01 — Nhu cầu và phạm vi sản phẩm

| | |
|---|---|
| Mã | D01 |
| Phiên bản | v0.1 |
| Trạng thái | **Nháp**, chưa trình duyệt |
| Cập nhật | 2026-12-28 |
| Liên quan | [Mục lục](README.md), [Nhật ký duyệt](APPROVALS.md), [Bàn giao](HANDOFF.md) |

Nhãn nguồn dùng trong tài liệu:

- **[XN]** Chủ dự án đã nói rõ khi khảo sát, hoặc đã chốt trong MASTER-PROMPT.
- **[ĐX]** Đề xuất của AI, chưa được đồng ý.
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

Tình huống xuyên suốt sẽ là một buổi thật của chủ dự án. **[MỞ M-01]** Chưa có danh sách bài và số hiệp, nên các bước dưới đây chưa gắn bài cụ thể.

1. **Chuẩn bị:** tạo một buổi có tên, ví dụ “Buổi tập xô”, rồi chọn danh sách bài. Có thể có nhiều buổi. [XN]
2. **Chọn buổi:** mở ứng dụng, chọn buổi muốn tập hôm nay, thấy ngay danh sách bài. [XN]
3. **Xem trước nếu muốn:** mở một bài để đọc hướng dẫn đầy đủ và xem 3D. [XN]
4. **Tập:** thấy bài hiện tại, hiệp đang làm, hình 3D và vài lưu ý quan trọng. [XN]
5. **Xong hiệp:** đánh dấu xong. [XN] Có ghi rep và mức tạ hay không là [MỞ M-02].
6. **Nghỉ:** tự bấm đồng hồ nghỉ. Với bài tính giây, tự bấm đồng hồ bài tập. [XN]
7. **Đổi bài:** sang bài khác rồi quay lại, số hiệp đã xong vẫn còn. [XN]
8. **Kết thúc:** buổi được lưu vào lịch sử, kèm phần trăm hoàn thành và thông tin tiến bộ. [XN]

## 4. Yêu cầu

### Trước buổi

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| YC-01 | Tạo, đặt tên và sửa nhiều buổi tập, mỗi buổi là một danh sách bài có thứ tự | [XN], riêng việc sửa và thứ tự là [ĐX] |
| YC-02 | Tự chọn buổi sẽ tập và thấy ngay danh sách bài của buổi đó | [XN] |
| YC-03 | Đặt trước số hiệp, rep hoặc giây, và thời gian nghỉ cho từng bài trong buổi. Người dùng tự nhập, ứng dụng không tự đặt | [ĐX], cần cho phần trăm và đồng hồ |
| YC-04 | Thư viện bài tập để tra cứu đầy đủ, dùng được cả khi không tập | [XN] |

### Trong buổi

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| YC-05 | Hiện số bài đã xong, số hiệp đã xong của từng bài và phần trăm buổi tập | [XN] |
| YC-06 | Giữ nguyên số hiệp đã xong khi chuyển qua lại giữa các bài | [XN] |
| YC-07 | Đồng hồ nghỉ chỉ chạy khi người dùng bấm | [XN] |
| YC-08 | Đồng hồ bài tập cho bài tính theo thời gian, chỉ chạy khi người dùng bấm | [XN] |
| YC-09 | Hướng dẫn rút gọn: 3D là chính, chỉ kèm vài lưu ý và lỗi quan trọng nhất | [XN] |
| YC-10 | Xem hướng dẫn rồi quay lại đúng chỗ, không mất dữ liệu đang có | [XN] theo MASTER-PROMPT |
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
| YC-20 | Cho biết tiến bộ dựa trên lịch sử | [XN], định nghĩa tiến bộ là [MỞ M-04] |

## 5. Lịch sử có thể cho biết điều gì [ĐX]

Chủ dự án yêu cầu AI gợi ý phần này. Cột “Cần ghi” cho thấy vì sao M-02 ảnh hưởng nhiều đến phần tiến bộ.

| Mã | Thông tin | Cần ghi | Đề xuất |
|---|---|---|---|
| LS-01 | Lần gần nhất tập buổi này là khi nào | Ngày, tên buổi | Bản đầu |
| LS-02 | Số buổi theo tuần và tháng, xem trên lịch | Ngày | Bản đầu |
| LS-03 | Phần trăm hoàn thành từng buổi, bài hay bị bỏ | Hiệp đã xong | Bản đầu |
| LS-04 | Lần trước làm được bao nhiêu ở từng bài | Rep hoặc giây, mức tạ hoặc dây | Bản đầu, nếu M-02 là B hoặc C |
| LS-05 | Kết quả tốt nhất của từng bài: nhiều rep nhất, giữ lâu nhất, tạ nặng nhất | Như LS-04 | Bản đầu, nếu M-02 là B hoặc C |
| LS-06 | Biểu đồ từng bài theo thời gian | Như LS-04 | Để sau |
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

## 7. Phạm vi

**Bản đầu [ĐX]:** YC-01 đến YC-20, LS-01 đến LS-05, phục vụ một người trên iPhone. Danh sách bài có 3D là [MỞ M-01].

**Để sau [ĐX]:** LS-06 đến LS-08, nhiều người dùng, chia sẻ buổi tập.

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
| R6 | Dữ liệu chỉ nằm trên điện thoại có thể mất khi xóa ứng dụng hoặc đổi máy | YC-19 | Quyết định sau M-03 |

## 9. Quyết định còn mở

| Mã | Câu hỏi | Trạng thái |
|---|---|---|
| M-01 | Một buổi thật gồm bài nào, mấy hiệp, rep hoặc giây, mức tạ, thời gian nghỉ? Dùng làm tình huống thử và danh sách 3D đầu tiên | Đang hỏi, lượt 2 |
| M-02 | Khi xong một hiệp thì ghi những gì? | Đang hỏi, lượt 2 |
| M-03 | Soạn buổi và tập trên thiết bị nào, có cần đồng bộ không? | Đang hỏi, lượt 2 |
| M-04 | Với chủ dự án, thế nào là tiến bộ? | Hỏi sau M-02 |
| M-05 | Có bài nào cần ghi riêng bên trái, bên phải không? | Hỏi sau M-01 |
| M-06 | Có đổi, thêm hoặc bỏ bài ngay trong lúc tập không? | Chưa hỏi |
| M-07 | Mẫu iPhone và phiên bản iOS | Chưa hỏi |
| M-08 | Chỗ tập có mạng ổn định không, có cần xem 3D khi mất mạng không? | Chưa hỏi |
| M-09 | Giới hạn chi phí vận hành và cho tài nguyên 3D | Chưa hỏi |

## 10. Tiêu chí nghiệm thu [ĐX]

Bản sơ bộ. Số liệu sẽ được thay bằng buổi thật sau M-01.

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
| NT-09 | Lỡ bấm xong một hiệp | Hoàn tác | Số hiệp và phần trăm trở về trước đó | YC-11 |

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v0.1 | 2026-12-28 | Bản nháp đầu từ câu trả lời khảo sát lượt 1 |
