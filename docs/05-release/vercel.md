# Đưa bản thật lên Vercel

Repo GitHub đang nối với [dự án fitness trên Vercel](https://vercel.com/binh-nguyens-projects-c35563fc/fitness). Địa chỉ của bản thử là [fitness-nine-pink.vercel.app](https://fitness-nine-pink.vercel.app). Kiểm tra **Root Directory** đang là `app`. Kiến trúc cài đặt và quyền truy cập nằm ở mục 5 và 7 của [D06A](../06-architecture.md).

Chủ dự án cần xác nhận trước khi chạy [photos.sql](../../app/supabase/photos.sql) trên Supabase thật và phát hành bản kết nối lần đầu. Xác nhận `schema.sql` đã có, tài khoản đã được tạo và đăng ký mới đã tắt. Chạy `photos.sql` để tạo kho ảnh riêng tư rồi kiểm tra lại quyền đọc và thêm ảnh của từng tài khoản.

Ngày 2027-01-01 project `fitness` chưa có tài khoản nào và đăng ký mới còn mở. Trên Supabase, mở đúng project `fitness` rồi vào **Authentication**:

1. Mục **Users**, **Add user**, tạo một tài khoản có email, mật khẩu và chọn tự xác nhận email.
2. Mục **Sign In / Providers**, tắt **Allow new users to sign up**, lưu lại.

## 1. Chỉ phát hành khi CI xanh

1. Mở project của ứng dụng trên Vercel, **Settings**, **Build and Deployment**, mục **Deployment Checks**.
2. Chọn **Add Checks**, nguồn **GitHub**, chọn `release-check` của workflow `CI`. Kiểm tra này đòi `check` đạt và đợi E2E đạt mỗi khi CI chọn chạy E2E.
3. Ở cài đặt môi trường Production, để bật việc tự gán tên miền production.
4. Với một bản dựng thử, đối chiếu SHA trong Vercel với SHA của GitHub Actions. Xác nhận địa chỉ dùng để cài PWA vẫn phục vụ bản trước trong lúc `release-check` đang chờ và đổi sang bản mới sau khi kiểm tra đạt.

Giữ bản thử trên địa chỉ dùng để cài PWA nếu gói Hobby thiếu GitHub Deployment Checks hoặc địa chỉ đó đổi bản trước khi CI đạt. Chủ dự án quyết định cách phát hành tiếp theo trong phạm vi miễn phí. Vercel phân biệt địa chỉ sinh tự động với tên miền được gán cho bản đã phát hành. [Deployment Checks](https://vercel.com/docs/deployment-checks) · [Gán tên miền production](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment)

## 2. Nối với Supabase

Vào **Settings**, **Environment Variables**, thêm hai biến cho **Production**:

| Tên | Lấy ở đâu |
|---|---|
| `VITE_SUPABASE_URL` | Supabase, project `fitness`, **Project Settings**, **Data API**, Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Cùng chỗ, mục **API Keys**, khóa bắt đầu bằng `sb_publishable_` |

Hai giá trị này nằm trong ứng dụng nên ai mở trang cũng đọc được. Dữ liệu được bảo vệ bằng đăng nhập và quy tắc của cơ sở dữ liệu. **Không bao giờ** dán khóa `sb_secret_` hoặc `service_role` vào Vercel. Ứng dụng từ chối dựng nếu thiếu biến hoặc sai loại khóa.

## 3. Chuyển sang bản thật

Sau khi chủ dự án xác nhận phát hành và kiểm tra được cả kho ảnh, hai biến và điều kiện CI, đổi `buildCommand` thành `npm run build:connected` và `outputDirectory` thành `dist` trong `app/vercel.json`. Đợi `release-check` xanh trên đúng SHA rồi kiểm tra bản được phục vụ ở địa chỉ thật.

Bản thử và bản thật dùng hai kho riêng trên máy. **Buổi đã ghi ở bản thử không chuyển sang bản thật** và không bị xóa.

## 4. Kiểm tra

1. Mở địa chỉ chính: thấy màn hình đăng nhập. Đăng nhập, tạo một buổi.
2. Mở cùng địa chỉ trên máy kia, đăng nhập: thấy buổi vừa tạo.
3. Trên iPhone, mở bằng Safari, Chia sẻ, **Thêm vào MH chính**. Mở từ biểu tượng, đăng nhập lại một lần.
4. Bật chế độ máy bay, mở lại và tập thử một hiệp. Tắt chế độ máy bay và kiểm tra máy kia nhận đủ hiệp đó.
5. Chạy R4 và R5 theo [QA phần 1 mục 5.2](../qa/phan-1.md#52-thử-trên-iphone). Với NT-23, đặt iPhone lên kệ ở khoảng cách tập và kiểm tra tên bài, số hiệp và đồng hồ có đọc được không. Ghi kiểu máy, phiên bản iOS và kết quả vào [QA phần 7](../qa/phan-7.md).

## Quay lui

Trên Vercel, mở **Deployments**, chọn bản trước rồi dùng **Instant Rollback**. Bản thử và bản kết nối sẽ tiếp tục dùng các kho trên máy đã có của từng bản.
