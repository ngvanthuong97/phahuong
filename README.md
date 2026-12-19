# Pha Hương

Web app nhỏ của Tibo Studio: chọn phong cách hoặc phối 3 tầng hương (đầu, giữa, cuối), bấm **Điều chế** để nhận một lọ hương mang tên bạn, rồi xem những chai nước hoa thật có mùi gần giống nhất.

Trang chạy tĩnh trên GitHub Pages, không cần máy chủ.

## Cấu trúc
| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang chính |
| `chinh-sach.html` | Chính sách dữ liệu |
| `css/style.css` | Giao diện |
| `js/config.js` | **Cấu hình duy nhất cần sửa**: Apps Script URL, GA4, thứ tự sàn |
| `js/data.js` | 29 nguyên liệu, 8 phong cách, 3 tầng hương |
| `js/perfumes.js` | Danh sách chai dự phòng (khi chưa nối Sheet) |
| `js/bottles.js` | 4 mẫu chai SVG |
| `js/app.js` | Toàn bộ logic: chọn, điều chế, chấm điểm giống, thẻ gợi ý, tủ hương, chia sẻ |
| `js/track.js` | Ghi nhận sự kiện ẩn danh |
| `apps-script/` | Code Google Apps Script và hướng dẫn nối Google Sheet |
| `data/danh-sach-chai.csv` | Bản CSV của danh sách chai (đã nạp sẵn vào Sheet) |

## Chấm điểm "% giống"
55% trùng nguyên liệu (đúng tầng tính 1, khác tầng 0,6) + 25% giống nhóm mùi (tươi, hoa, ngọt, gỗ, ấm) + 20% trùng phong cách, quy về thang 35–99%.

## Chạy thử trên máy
```
python3 -m http.server 8000
```
rồi mở http://localhost:8000

## Tên miền riêng
Khi có tên miền (ví dụ tiboworld.com), có 2 cách:
1. Trỏ cả tên miền về GitHub Pages (Settings > Pages > Custom domain), web nằm ở `tiboworld.com/phahuong` nếu repo trang chủ là `ngvanthuong97.github.io`.
2. Hoặc đặt chuyển hướng `tiboworld.com/phahuong` → `https://ngvanthuong97.github.io/phahuong/` ở nhà cung cấp tên miền.
