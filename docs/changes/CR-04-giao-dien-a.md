# CR-04 — Giao diện A, biểu đồ từng bài, chuyển động và màn hình chúc mừng

| | |
|---|---|
| Phiên bản | v1.0 |
| Trạng thái | **Chủ dự án chọn hướng và duyệt mọi màn hình ngày 02/01/2027** |
| Phạm vi | Cách trình bày S01 đến S12 ở [D03](../03-ui.md) và [đặc tả màn hình](../screens/README.md), đưa LS-06 vào bản đầu. Không đổi dữ liệu, quy tắc tính và luồng thao tác |

## Lời chủ dự án

> “hiện tại UI của ứng dụng vẫn còn quá tối giản. Tôi muốn bạn tham khảo các ứng dụng cùng domain luyện tập trên thị trường và học hỏi thiết kế design để cải thiện ui/ux”

> “3. bổ sung animation chuyển màn hình, animation khi chạm button
> 4. trang thư viện có thể đẹp hơn nữa được không
> 5. hiện tại đã có màn hình chúc mừng khi done buổi tập chưa
>
> lùi hạn và làm A đi,”

Chủ dự án yêu cầu xem trước mọi màn hình, xem [tám ảnh](../../design/cr-04/), rồi trả lời: “Duyệt, làm luôn”.

## Quyết định

1. **Mỗi buổi một màu tường.** S02, S03, S06, S08 và thẻ buổi ở S01 mang màu của buổi, theo thứ tự buổi trong danh sách. Thay câu “Màu chỉ dành cho cơ thể” ở D03. Ba màu của cơ thể vẫn không dùng cho nút hay trạng thái.
2. **Xanh lá là đã xong**, luôn đi kèm dấu tích hoặc số, không đứng một mình.
3. **S01:** dải bảy ngày của tuần này, rồi thẻ buổi lớn có hình.
4. **S03:** vạch tiến độ chia theo bài. Ô hiệp đã ghi có dấu tích, ô sắp tới hiện kết quả lần trước. Nút chính giữ nguyên chỗ và cỡ.
5. **S04:** thẻ Kết quả có biểu đồ số rep hoặc giây cao nhất của tối đa tám lần gần nhất (LS-06). Không nhân với tạ, không dự đoán.
6. **S05:** lọc nhóm cơ bằng hình cơ thể. Khi chưa lọc thì bài xếp thành từng hàng theo nhóm, vuốt ngang. Khi lọc hoặc tìm thì thành lưới.
7. **S08:** vòng tròn chia đoạn theo bài, phần trăm, số phút, số bài tiến bộ, thứ tự buổi trong tuần. Đủ 100% thì “Trọn vẹn cả buổi!” và giấy màu. Dưới 100% thì “Xong buổi tập!”, không có giấy màu, không chê.
8. **Chuyển động:** mở tiếp thì nội dung trượt vào từ phải, quay lại thì từ trái, đổi thẻ thì hiện dần. Nút lún khi chạm. Mỗi chuyển động trả lời một lần chạm và dưới 0,3 giây, riêng S08 dưới 1,7 giây.

Màn đăng ký, xác nhận email và quên mật khẩu trong ảnh 7 chỉ là hình xem trước. Chúng **không** thuộc CR này, YC-34 giữ nguyên.

## Phải đạt

1. Mọi việc làm được ở bản trước vẫn làm được, cùng tên nút và cùng số lần chạm.
2. Chữ trên mọi màu tường đạt tương phản 4,5, chữ lớn và đường viền mang nghĩa đạt 3. Cơ chính vẫn nổi trên nền.
3. Bật Giảm chuyển động thì không còn chuyển động nào, kể cả giấy màu bay.
4. Chuyển động không làm chậm thao tác: màn hình mới dùng được ngay, QC-01 giữ nguyên 1 giây.
5. Vuốt cạnh màn hình để quay lại thì không trượt hai lần.
6. Máy 320 × 568, nằm ngang, chữ lớn và máy tính không tràn ngang, không che nút.
7. Không có tổng khối lượng, gợi ý buổi tập hay so sánh với người khác.

## Nguồn tham khảo

Xem ảnh và mô tả trên App Store, chưa dùng thử ứng dụng: [Hevy](https://apps.apple.com/us/app/id1458862350), [Strong](https://apps.apple.com/us/app/id464254577), [Fitbod](https://apps.apple.com/us/app/id1041517543), [Gentler Streak](https://apps.apple.com/us/app/id1576857102), [Alpha Progression](https://apps.apple.com/us/app/id1462277793), [Calisteniapp](https://apps.apple.com/us/app/-/id1265489771). Không chép hình hay tài nguyên nào của các ứng dụng này.
