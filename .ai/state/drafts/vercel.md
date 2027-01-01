# Đưa bản thật lên Vercel

Việc của chủ dự án, khoảng 10 phút. Làm đúng thứ tự. Nền: [D06A](../06-architecture.md), mục 5 và 7.

**Trước khi làm:** kho ảnh đã có trên Supabase, tức `app/supabase/photos.sql` đã chạy.

## 1. Chỉ phát hành khi CI xanh

1. Mở project của ứng dụng trên Vercel, **Settings**, **Build and Deployment**, mục **Deployment Checks**.
2. Chọn **Add Checks**, nguồn **GitHub**, chọn kiểm tra tên `check` của workflow CI.
3. Ở cài đặt môi trường Production, để bật việc tự gán tên miền production.

Từ đó mỗi lần có mã mới, Vercel vẫn dựng nhưng chỉ đổi địa chỉ chính sang bản mới sau khi `check` xanh. [Tài liệu](https://vercel.com/docs/deployment-checks) không nói gói Hobby có mục này không. Không thấy thì báo lại, đừng nâng gói.

## 2. Nối với Supabase

Vào **Settings**, **Environment Variables**, thêm hai biến cho **Production**:

| Tên | Lấy ở đâu |
|---|---|
| `VITE_SUPABASE_URL` | Supabase, project `fitness`, **Project Settings**, **Data API**, Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Cùng chỗ, mục **API Keys**, khóa bắt đầu bằng `sb_publishable_` |

Hai giá trị này nằm trong ứng dụng nên ai mở trang cũng đọc được. Dữ liệu được bảo vệ bằng đăng nhập và quy tắc của cơ sở dữ liệu. **Không bao giờ** dán khóa `sb_secret_` hoặc `service_role` vào Vercel. Ứng dụng từ chối dựng nếu thiếu biến hoặc sai loại khóa.

## 3. Chuyển sang bản thật

Báo cho agent. Agent đổi `app/vercel.json` từ bản thử sang bản có đăng nhập rồi đưa lên `main`.

Bản thử và bản thật dùng hai kho riêng trên máy. **Buổi đã ghi ở bản thử không chuyển sang bản thật** và không bị xóa.

## 4. Kiểm tra

1. Mở địa chỉ chính: thấy màn hình đăng nhập. Đăng nhập, tạo một buổi.
2. Mở cùng địa chỉ trên máy kia, đăng nhập: thấy buổi vừa tạo.
3. Trên iPhone, mở bằng Safari, Chia sẻ, **Thêm vào MH chính**. Mở từ biểu tượng, đăng nhập lại một lần.
4. Bật chế độ máy bay, mở lại và tập thử một hiệp. Tắt chế độ máy bay, máy kia thấy hiệp đó.
5. Làm R4 và R5 theo [QA phần 1 mục 5.2](../qa/phan-1.md#52-thử-trên-iphone).

## Quay lui

Vercel, **Deployments**, chọn bản trước, **Instant Rollback**. Dữ liệu trên Supabase và trên máy không bị đụng tới.
