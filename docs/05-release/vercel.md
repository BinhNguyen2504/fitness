# Đưa bản thật lên Vercel

Repo GitHub đang nối với [dự án fitness trên Vercel](https://vercel.com/binh-nguyens-projects-c35563fc/fitness). Địa chỉ chính là [fitness-nine-pink.vercel.app](https://fitness-nine-pink.vercel.app). Kiểm tra **Root Directory** đang là `app`. Kiến trúc cài đặt và quyền truy cập nằm ở mục 5 và 7 của [D06A](../06-architecture.md).

Supabase thật đã có `schema.sql` và [photos.sql](../../app/supabase/photos.sql), kiểm tra ngày 2027-01-01 ở [QA phần 7](../qa/phan-7.md). Ngày 2027-01-02 đã có một tài khoản và đăng ký mới đã tắt. Chủ dự án cho phép phát hành bản kết nối lần đầu ngày 2027-01-02, ghi ở [HANDOFF](../HANDOFF.md#chủ-dự-án-cho-phép-phát-hành-bản-thật-lần-đầu).

Khi phải làm lại trên project mới, mở đúng project `fitness` trên Supabase rồi vào **Authentication**:

1. Mục **Users**, **Add user**, tạo một tài khoản có email, mật khẩu và chọn tự xác nhận email.
2. Mục **Sign In / Providers**, tắt **Allow new users to sign up**, lưu lại.

## 1. Chỉ phát hành khi CI xanh

Lệnh dựng trong `app/vercel.json` chạy `node tools/wait-ci.mjs` ở cuối. Ở bản production, bước này đợi job `release-check` của đúng commit đó. Job đạt thì bản dựng xong và Vercel đổi địa chỉ chính. Job hỏng, bị hủy hoặc quá 35 phút chưa có kết quả thì bản dựng hỏng và địa chỉ giữ bản cũ. Đo ngày 2027-01-02 ở [QA phần 7](../qa/phan-7.md).

- **Deployment Checks của Vercel không thay được bước này.** Chủ dự án đã bật `release-check` ở đó, nhưng địa chỉ `*.vercel.app` của dự án vẫn đổi trước khi CI xong. [Tài liệu](https://vercel.com/docs/deployment-checks) chỉ hứa giữ tên miền riêng. Để bật cũng không sao.
- **Bản dựng hỏng vì CI đỏ:** sửa lỗi rồi đẩy commit mới. Nếu CI chạy lại và đạt, vào **Deployments** chọn **Redeploy** cho commit đó.
- Bước này đọc trạng thái công khai của GitHub, không dùng khóa. Đổi tên job `release-check` thì phải đổi trong `tools/wait-ci.mjs`.

## 2. Nối với Supabase

Vào **Settings**, **Environment Variables**, thêm hai biến cho **Production** (đã thêm ngày 2027-01-02):

| Tên | Lấy ở đâu |
|---|---|
| `VITE_SUPABASE_URL` | Supabase, project `fitness`, **Project Settings**, **Data API**, Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Cùng chỗ, mục **API Keys**, khóa bắt đầu bằng `sb_publishable_` |

Hai giá trị này nằm trong ứng dụng nên ai mở trang cũng đọc được. Dữ liệu được bảo vệ bằng đăng nhập và quy tắc của cơ sở dữ liệu. **Không bao giờ** dán khóa `sb_secret_` hoặc `service_role` vào Vercel. Ứng dụng từ chối dựng nếu thiếu biến hoặc sai loại khóa.

## 3. Chuyển sang bản thật

Đã chuyển ngày 2027-01-02: trong `app/vercel.json`, lệnh dựng là `npm run build:connected` và thư mục là `dist`. Muốn trở lại bản thử thì đổi thành `npm run build:thu` và `dist-thu`, giữ nguyên bước đợi CI. Sau mỗi lần đổi, đợi `release-check` xanh trên đúng SHA rồi kiểm tra bản được phục vụ ở địa chỉ thật.

Bản thử và bản thật dùng hai kho riêng trên máy. **Buổi đã ghi ở bản thử không chuyển sang bản thật** và không bị xóa.

## 4. Kiểm tra

1. Mở địa chỉ chính: thấy màn hình đăng nhập. Đăng nhập, tạo một buổi.
2. Mở cùng địa chỉ trên máy kia, đăng nhập: thấy buổi vừa tạo.
3. Trên iPhone, mở bằng Safari, Chia sẻ, **Thêm vào MH chính**. Mở từ biểu tượng, đăng nhập lại một lần.
4. Bật chế độ máy bay, mở lại và tập thử một hiệp. Tắt chế độ máy bay và kiểm tra máy kia nhận đủ hiệp đó.
5. Chạy R4 và R5 theo [QA phần 1 mục 5.2](../qa/phan-1.md#52-thử-trên-iphone). Với NT-23, đặt iPhone lên kệ ở khoảng cách tập và kiểm tra tên bài, số hiệp và đồng hồ có đọc được không. Ghi kiểu máy, phiên bản iOS và kết quả vào [QA phần 7](../qa/phan-7.md).

## Quay lui

Trên Vercel, mở **Deployments**, chọn bản trước rồi dùng **Instant Rollback**. Bản thử và bản kết nối sẽ tiếp tục dùng các kho trên máy đã có của từng bản.
