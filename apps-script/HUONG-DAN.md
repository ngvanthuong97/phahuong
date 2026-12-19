# Nối Pha Hương với Google Sheet (khoảng 5 phút)

Sheet đã tạo sẵn trong Drive của anh: **Pha Hương · Dữ liệu**
https://docs.google.com/spreadsheets/d/1sVj89bKYNipW8QDuFgdMO9Q-AeOjLSmaDfoxWQLv9Kw/edit

Gồm 3 tab:
- `DanhSachChai`: 55 chai tham khảo. Anh thêm, sửa, dán link affiliate Shopee / Lazada / TikTok vào các cột vàng.
- `SuKien`: web tự ghi dữ liệu ẩn danh vào đây (mỗi lượt điều chế, gợi ý, bấm mua, thả tim, góp ý...).
- `HuongDan`: giải thích từng cột.

## Bước 1. Dán code Apps Script
1. Mở Sheet ở trên > menu **Tiện ích mở rộng > Apps Script**.
2. Xoá hết nội dung có sẵn trong `Code.gs`, dán toàn bộ file [`Code.gs`](Code.gs) vào, bấm 💾 Lưu.
3. Chọn hàm `setup` ở thanh trên, bấm **Chạy**. Google sẽ hỏi cấp quyền: chọn tài khoản của anh > Nâng cao > Đi tới dự án (không an toàn) > Cho phép. (Cảnh báo này là bình thường vì script do chính anh tạo.)

## Bước 2. Triển khai thành Web App
1. Bấm **Triển khai > Tùy chọn triển khai mới**.
2. Bánh răng ⚙ > chọn **Ứng dụng web**.
3. Thực thi với tư cách: **Tôi**. Người có quyền truy cập: **Bất kỳ ai**.
4. Bấm **Triển khai**, copy **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`).

Kiểm tra: mở URL đó trên trình duyệt thấy chữ `ok` là được. Thêm `?list=1` vào cuối sẽ thấy danh sách chai dạng CSV.

## Bước 3. Dán URL vào web
Mở `js/config.js`, dán vào `APPS_SCRIPT_URL`:
```js
APPS_SCRIPT_URL: 'https://script.google.com/macros/s/XXXX/exec',
```
Commit lên GitHub là xong (hoặc nhắn em URL, em cập nhật giúp).

## Lưu ý
- Sửa code Apps Script sau này: **Triển khai > Quản lý bản triển khai > ✏️ > Phiên bản mới**, để giữ nguyên URL.
- Danh sách chai trên web cập nhật trong vòng 30 phút sau khi anh sửa Sheet.
- "Bất kỳ ai" chỉ nghĩa là web gửi dữ liệu vào được và đọc được tab DanhSachChai. Tab SuKien không ai đọc được ngoài anh.
- Google Sheet chịu tốt khoảng vài trăm nghìn dòng. Khi lượng người dùng lớn, chuyển sang Firebase như kế hoạch.
