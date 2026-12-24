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
| `js/bottles.js` | 4 mẫu chai SVG, dùng khi máy không chạy được 3D |
| `js/scene.js` | Cảnh 3D: 4 mẫu chai thuỷ tinh, nước hương, nền rừng, chụp ảnh chai |
| `vendor/` | three.js 0.180 để sẵn trong repo |
| `assets/nl/` | Ảnh 29 nguyên liệu (CC BY 2.0, tác giả ghi ở `nguon-anh.html`, phải giữ trang này) |
| `assets/chai/` | Ảnh chai có sẵn; chai mới trong Sheet dùng thẳng link ảnh ở cột `anh` |
| `js/app.js` | Toàn bộ logic: chọn, điều chế, chấm điểm giống, thẻ gợi ý và nút mua, xuất ảnh, link chia sẻ |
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

## Khi sửa CSS hoặc JS
Chạy `sh tools/doi-phien-ban.sh` trước khi đưa lên. Lệnh này tăng số `?v=` của mọi file CSS và JS để trình duyệt của khách lấy bản mới.
