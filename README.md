# Notepad++ Lite

## Triển khai trên Netlify

1. Đưa cả `netlify.toml` và `netlify/functions/notepad.mjs` lên kho Git cùng mã nguồn.
2. Trong Netlify, chọn **Add new project → Import an existing project** và chọn kho Git.
   Giữ thư mục gốc của dự án. Netlify đọc lệnh build từ `netlify.toml`, chỉ công khai
   `dist/index.html`, `dist/banner.html` và chạy các API bằng Functions.
3. Thêm `MONGODB_URI` trong Environment variables cho Functions, dùng cùng cơ sở
   dữ liệu với Vercel để đọc được ghi chú cũ. Thêm `SHOPEE_AFFILIATE_ID` nếu dùng
   chuyển hướng Shopee. Không đưa giá trị thật vào Git.
4. Deploy và thử trên tên miền netlify.app trước. Kiểm tra `/api/docs`, mở một ghi
   chú thử có mã 5 ký tự, thử lưu và mở lại liên kết. Tính năng chia sẻ trên giao diện
   vẫn phụ thuộc vào dịch vụ rút gọn duongdz.space.
5. Khi thử thành công, thêm `www.duongdzvl.ggff.net` vào Domain management, cập nhật
   DNS theo chỉ dẫn của Netlify và kiểm tra HTTPS. Các URL thuộc nodepadd-pro.vercel.app
   vẫn do Vercel quản lý.

## Banner Adsterra

Trang chủ và trang ghi chú dùng `banner.html` từ tên miền còn lại của cùng dự án để cách ly
mã quảng cáo khỏi trình soạn thảo. Cần giữ cả `www.duongdzvl.ggff.net` và
`nodepadd-pro.netlify.app` hoạt động độc lập. Không chuyển hướng hai tên miền
này về nhau. Không dùng `srcdoc` với quyền `allow-same-origin`.
`banner.html` chọn mã theo trang cha và kích thước 728×90 hoặc 320×50.
Banner tải ngay trên trang chủ, liên kết `/?data=…` và đường dẫn ghi chú 5 ký tự.
Khung chỉ nhận tên miền gốc qua referrer và kích thước qua URL. Màn hình
nhỏ hơn 320×360 không hiển thị banner. Ghi chú mở độc lập với quảng cáo.
Mở `/#kiem-tra-banner` để xem trạng thái. Trong Chrome DevTools, kiểm tra
ảnh tải thành công và sự kiện `base.render.success` trong yêu cầu tới `/25`.

## Chạy local

Yêu cầu Node.js 22 trở lên.

1. Chạy `npm install`.
2. Sao chép `.env.example` thành `.env`, thay `YOUR_AFFILIATE_ID` bằng Affiliate ID của bạn.
3. Chạy `npm run dev` và mở http://127.0.0.1:3000.

Live Server chỉ phục vụ HTML, không chạy các API trong thư mục `api`.

## Vercel

Trong Project Settings → Environment Variables, thêm `SHOPEE_AFFILIATE_ID`
cho môi trường cần triển khai, sau đó redeploy. Giá trị được đọc ở server;
không đưa vào HTML hoặc biến môi trường công khai phía trình duyệt.

File `.env` được Git bỏ qua. Affiliate ID vẫn xuất hiện trong URL chuyển hướng
sang Shopee; đây là thông tin tracking, không thể giữ bí mật với người mở link.

## Chuyển link Shopee

Bấm link Shopee trong ghi chú sẽ gọi `/api/shopee`. Server giải link rút gọn,
lấy URL sản phẩm và chuyển qua link affiliate theo cấu hình. Hỗ trợ
`s.shopee.vn`, `vn.shp.ee`, URL sản phẩm dạng `/product/`, `/opaanlp/` và `-i.`.
Nếu không giải được link, trang báo lỗi thay vì mở link tracking cũ.

Chạy kiểm tra bằng `npm test`. Việc chuyển hướng đúng không thay thế việc
đối soát hoa hồng trong báo cáo Shopee.
