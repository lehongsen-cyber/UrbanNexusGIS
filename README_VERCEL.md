# Triển khai UrbanNexusGIS trên Vercel

Repository này được cấu hình để Vercel cài dependencies bằng `pnpm install --frozen-lockfile`, chạy `pnpm build` và xuất static site từ `dist/public`. Sau khi repository private được tạo, hãy vào Vercel, chọn **Add New → Project**, import repository `UrbanNexusGIS` và cấp quyền truy cập repository cho Vercel. Vercel vẫn có thể triển khai repository private; source không cần công khai.

## Thiết lập dự án

Giữ nguyên các giá trị Vercel đã đọc từ `vercel.json`:

| Thuộc tính | Giá trị |
|---|---|
| Install Command | `pnpm install --frozen-lockfile` |
| Build Command | `pnpm build` |
| Output Directory | `dist/public` |
| Framework | Vite |

Ứng dụng là SPA; rule rewrite thứ hai sẽ trả `index.html` cho các đường dẫn client-side. Rule `/manus-storage/*` đầu tiên duy trì khả năng đọc các GeoJSON và asset hiện dùng trong bản UrbanNexus đang chạy.

> Để Vercel độc lập hoàn toàn khỏi Manus trong tương lai, hãy chuyển các file GeoJSON/ảnh đang được tải qua `/manus-storage/` sang Vercel Blob, Cloudflare R2 hoặc Amazon S3/CDN, sau đó cập nhật các URL dữ liệu trong `client/src/pages/Home.tsx`.

## Dữ liệu người dùng và giới hạn hiện tại

Shape, thư mục, thẻ, màu thư mục, khung nhìn và chuỗi cảnh hiện được lưu trong LocalStorage của từng trình duyệt. Khi nhiều bạn bè cần làm việc trên cùng một thư viện dự án hoặc cần đăng nhập/chia sẻ, hãy nâng cấp thành backend có xác thực, database và file storage thay vì dùng LocalStorage.

## Kiểm tra trước khi deploy

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm build
```

Sau khi deploy thành công, kiểm tra ít nhất ba luồng: tải GeoJSON nền, upload KML/KMZ và xuất bản đồ. Nếu asset không tải, xem lại rewrite `/manus-storage/*` hoặc chuyển asset sang kho độc lập như ghi ở trên.
