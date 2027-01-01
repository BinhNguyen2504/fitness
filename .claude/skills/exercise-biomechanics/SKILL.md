---
name: exercise-biomechanics
description: "Đối chiếu cơ sinh học, tên biến thể, dụng cụ, tư thế và chuyển động của bài Upper 1 giữa hướng dẫn, ảnh tĩnh và mô hình 3D."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Kiểm tra động tác theo từng pha

Đọc phụ lục A của docs/01-product.md, docs/data/exercise-sources.md và checklist 08–10. Tìm mã bài trong prototype/src/data.js và chuyển động trong spikes/3d-body/src/moves.js hoặc nguồn sản phẩm tương ứng.

1. Xác minh đúng biến thể, dụng cụ, vị trí điểm neo và kiểu tải. Với Skin The Cat và hai động tác vai còn chưa chốt, ghi rõ phần chưa biết. Không lấy biến thể gần giống để xác nhận.
2. Ghi tư thế đầu, pha tạo lực, điểm đổi chiều, pha trở về và kết thúc. Với bài giữ tĩnh kiểm tra cả lúc vào và thoát tư thế. Xem trước, bên và sau nếu có thể. Nêu rõ góc bị che khuất.
3. Đối chiếu chuỗi khớp và điểm tiếp xúc. Weighted Pull-ups cần kiểm tra bàn tay trên xà và đường đi của tải. Archer cần đối chiếu hai bên và tay hỗ trợ. Tricep extension cần kiểm tra neo vòng. Passive Hang cần phân biệt với treo chủ động. Không suy ra lực thực bằng mắt.
4. So lời hướng dẫn, khung hình, chú giải và hình tĩnh. Nhận diện sai bên, trượt điểm tựa, xuyên vật thể, tư thế không thể đạt hoặc chuyển pha giật. Không áp đặt một góc khớp duy nhất cho mọi người.
5. Nếu thiếu nguồn hoặc có rủi ro khi bắt chước, dùng exercise-safety để phân loại. Chỉ xác nhận phần nhìn thấy. Không xác nhận an toàn y khoa hoặc mức hoạt hóa cơ từ mô hình.

Ghi theo bài, pha, góc quan sát, mốc thời gian hoặc dòng mã, bằng chứng, rủi ro và điều kiện để kiểm tra lại. Tách lỗi mô phỏng khỏi bất đồng chuyên môn.
