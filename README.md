# Notepad++ Lite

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
