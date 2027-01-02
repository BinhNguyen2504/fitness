---
name: build-exercise-3d
description: "Dựng hoặc sửa chuyển động 3D của một bài tập trong Fitness, từ tư thế mốc đến ảnh tĩnh và test. Use when a new exercise needs a 3D move, when a pose, grip, equipment, muscle paint or joint circle looks wrong, or when a library exercise without 3D gets one. Từ khóa: thêm bài tập, mô hình 3D, moves.js, tư thế, xuyên người, xuyên xà, tô cơ."
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Dựng 3D cho một bài tập

Mọi bài dùng chung một cơ thể có da (`app/src/assets/body-skin.glb`). Thêm bài là thêm **dãy tư thế mốc** vào `app/src/three/moves.js`, không dựng lưới mới. Ứng dụng tự nội suy giữa các mốc.

**Nguyên tắc: lỗi nằm giữa các mốc.** Mốc nào cũng đẹp mà chân vẫn đi xuyên xà giữa hai mốc. Nên luôn đo cả vòng bằng `check.mjs`, rồi nhìn cả vòng bằng `look.mjs`. Thiếu một trong hai là chưa xong.

Chạy mọi lệnh trong `app/`.

## Các bước

1. **Chốt động tác trước khi dựng.** Đọc `setup`, `motion`, `prime`, `assist`, `care` của bài trong `src/exercises/<bài>.json`. Còn mơ hồ về tư thế (ngồi hay đứng, xà hay vòng, một hay hai tay) thì hỏi chủ dự án. Bài ngoài kế hoạch đi qua skill `change`. Chia thành các giai đoạn có tên và số giây. Mã động tác và tên ảnh là chữ thường không dấu, nối bằng gạch ngang, như `dang-vai`.
2. **Thêm khung** vào `moves.js`, chép từ bài gần nhất trong bảng dưới. Mốc đầu viết tay, chạy `look.mjs` xem ngay. Sai dấu góc thì thấy liền.
3. **Giải các mốc** trong một script tạm ở thư mục nháp, dùng `tools/pose/solve.mjs`. Nghĩ theo cổ tay, vai và góc khớp, để script tính các trường. Ghi vào bằng `put()`, rồi sửa `track` theo số mốc mới.
4. **Đo:** `node tools/pose/check.mjs <động tác>`. Sửa hết dòng `HỎNG`. Dòng `XEM` phải nhìn hình rồi tự quyết, giữ lại thì ghi lý do vào QA. Công cụ không biết lòng bàn tay quay đúng phía hay chưa, chỗ đó phải nhìn.
5. **Nhìn:** `node tools/pose/look.mjs <động tác> <ra.png>`, rồi mở ảnh. Cần cả bốn phía, và xem dày hơn ở chỗ người đi sát dụng cụ: `look.mjs skin-the-cat a.png .26,.28,.3,.32 66,180 2.2 1.9`.
6. **Nối vào ứng dụng** theo danh sách dưới. `check.mjs` báo chỗ còn thiếu, trừ test.
7. **Dựng ảnh:** `node tools/images.mjs`, rồi mở `b-<tên>.webp` và `t-<tên>.webp`. Cơ chính phải thấy được ở góc mặc định. Không thấy thì đổi `view.yaw`, rồi `view.pitch` (nhìn từ trên xuống, ví dụ 24 cho vai trước), rồi thời điểm trong `STILL`. Thử trước bằng `look.mjs`, tham số cuối là pitch.
8. **Viết test** cho lời ghi của từng giai đoạn, chạy `npm test`, `JOBS=3 node test/e2e.mjs 3D` và `JOBS=3 node test/e2e.mjs S05`.

## Chọn bài để chép

| Kiểu bài | Chép từ | Điểm khó |
|---|---|---|
| Treo, kéo | `weighted-pull-up` | Đầu đi sau xà: lùi người khi mặt ngang xà |
| Treo, một tay thẳng | `archer-pull-up` | Vai đi theo cung quanh cổ tay, cần khoảng 8 mốc |
| Treo, khuỷu thẳng, lộn | `skin-the-cat` | Chân luồn **dưới** xà, đùi không xuyên bụng. `ring-skin-the-cat` dùng chung dãy mốc này: sửa một bài là đổi cả hai |
| Chống trên xà kép | `l-sit-dip` | |
| Chống trên sàn | `pike-push-up` | Bàn tay và **mũi chân** đứng yên. `hand` giữ nguyên ở mọi mốc. `foot` là cổ chân: gót nhấc thêm thì `foot`, `pitch`, `toes` đổi cùng nhau để mũi chân không trượt |
| Chống trên vòng | `ring-triceps-extension` | |
| Đứng cầm tạ | `dang-vai`, `xoay-vai` | Hai tạ không chạm nhau |
| Ngồi cầm tạ | `day-vai` | Chân đặt bằng `foot`, không bằng `hip` |

## Các trường của một mốc

Mét và độ. y lên, z trước mặt, **x dương là bên trái của người**. Ghi cho bên trái, bên phải tự đối xứng. Hai bên khác nhau thì thêm `armR`, `armL`, `legR`, `legL`, chỉ cần ghi trường nào khác. Số của bên phải cũng viết đối xứng: x dương trong `armR` là ra phía ngoài bên phải. Tạ và vòng đi theo từng tay.

| Trường | Nghĩa |
|---|---|
| `pelvis` | Vị trí hông. Đứng thẳng là `[0, 1.009, 0]` |
| `tilt`, `lumbar`, `thoracic`, `neck` | Góc nghiêng hông, lưng dưới, lưng trên, cổ. Số đầu dương là cúi ra trước, âm là ngửa |
| `arms.hand` | **Tâm dụng cụ trong lòng bàn tay, không phải cổ tay.** Muốn đặt cổ tay thì dùng `gripFor()` |
| `arms.pole` | Hướng khuỷu chỉ ra |
| `arms.fingers`, `arms.palm` | Hướng ngón tay, hướng lòng bàn tay. Ngón tay nối tiếp cẳng tay thì cổ tay không gập. Cán tạ vuông góc với cả hai hướng này: tay buông, lòng bàn tay vào đùi (`[0, -1, 0]`, `[-1, 0, 0]`) thì cán chỉ ra trước |
| `arms.shoulder` | Nâng vai, đưa vai ra trước, xoay bả vai. Giơ tay qua đầu khoảng `[24, 0, 30]` |
| `arms.curl` | Độ nắm, 78 là nắm xà hoặc tạ |
| `legs.hip`, `knee`, `point` | Gập và dang hông, gập gối, duỗi mũi chân |
| `legs.foot`, `pole`, `out` | Thay cho `hip`: ghim cổ chân tại chỗ, hướng gối, xoay bàn chân |
| `legs.pitch`, `toes` | Đi cùng `foot`: bàn chân chúc mũi xuống bao nhiêu độ, ngón chân gập lại bao nhiêu. Chống trên mũi chân khoảng 42 và -38 |

Dụng cụ là các trường của bài: `bar` (độ cao xà, 2.25), `bars`, `rings`, `dumbbells`, `belt`, `seat`, `floor`. Dụng cụ mới thì thêm trường vào `src/three/moves.d.ts`, vẽ trong `src/three/kit.ts` và đặt tên cho lưới: `check.mjs` đo mọi lưới có tên xem có lún vào người không.

**Mốc nào cũng ghi đủ cùng bộ trường.** Mốc trước thiếu một trường thì `mix` nhảy thẳng sang giá trị của mốc sau.

`track` có một cặp mốc cho mỗi giai đoạn. Đổi số mốc thì phải sửa `track`.

## Khi giải không ra

| Hiện tượng | Cách xử lý |
|---|---|
| Khuỷu phải thẳng mà tay rời dụng cụ | Tính vai từ cổ tay và góc tay, rồi để người đi theo bằng `shoulderAt()` |
| `check.mjs` ghi khuỷu thấp hơn lời ghi “tay thẳng” | Vai đi theo cung, hai mốc xa nhau thì đi theo dây cung nên khuỷu co. Chia hàng góc bằng `halve()` **trước** rồi mới giải từng mốc |
| Chỉnh chỗ này hỏng chỗ kia | `search()` với 4 seed song song. `cost` phải xét **cả giữa các mốc**, các điểm cách nhau không quá 1 cm ở chỗ sát dụng cụ |
| Nhịp khựng hoặc vung nhanh | `even(keys, a, b, số đoạn)` chia lại mốc theo quãng đường, rồi đo lại. Đừng giảm số đoạn: chia ít hơn thì đường đi lệch tới vài cm. Vẫn nhanh thì tăng số giây của giai đoạn |
| Hai phần cơ thể ép vào nhau | Mở góc khớp. Còn dưới khoảng 30% trong chốc lát và không thấy trên hình thì giữ được, ghi vào QA |
| Da rách hoặc kéo màng | Lỗi của mô hình, không phải của bài. Sửa `tools/skin`, và dựng lại **mọi** ảnh |
| Tô nhầm chỗ, thiếu chỗ tô | Xem tên cơ bằng `muscles` trong `tools/pose/body.mjs`. Ghi phần đầu của tên. Muốn tô một bên thì phải ghi trọn tên rồi mới tới `_L` hoặc `_R` |

## Nối vào ứng dụng

| Tệp | Việc |
|---|---|
| `src/exercises/<bài>.json` | `move`, `still`, `pic`. Bài mới phải có đủ `name`, `cue`, `guide` tiếng Việt và khối `en` tương ứng (CR-05). Tên pha mới trong `moves.js` cần bản dịch ở `src/en.ts`. Giữ nguyên `id` và `calc` của bài đã có: lịch sử tập dựa vào đó |
| `src/three/stage.ts` | `STILL`: thời điểm đại diện. Ảnh tĩnh và 3D cùng dùng, nên đổi là dựng lại ảnh |
| `tools/images.mjs` | Một dòng `big`, một dòng `thumb` |
| `test/body.test.ts` | Danh sách bài thêm trong ca so với bản thử, số bài có 3D (hai ca đếm), và một ca mới cho lời ghi của bài |
| `test/phan-2.mjs` | Ca đếm số bài, số bài có 3D, và danh sách của S05-3 |

## Không được

- Sửa `src/three/rig.js`: test so nó với bản gốc.
- Lấy mô hình hoặc chuyển động từ nơi khác khi chưa rõ giấy phép. Mô hình hiện tại là CC BY-SA 4.0.
- Ghi là đúng kỹ thuật. Hình chỉ được nói là đã khớp lời ghi. Đúng kỹ thuật do người có chuyên môn xác nhận (O-03).

Xong thì dùng `3d-motion-review` và `exercise-biomechanics` khi review.
