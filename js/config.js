/* Pha Hương · cấu hình. Chỉ cần sửa file này, không cần đụng code khác. */
window.PHAHUONG_CONFIG = {
  // Dòng chữ nhỏ ở góc ảnh chia sẻ
  SITE_LABEL: 'tiboworld.com/phahuong',

  // URL Web App của Google Apps Script (xem apps-script/HUONG-DAN.md). Chỉ cần dán 1 link này:
  // web sẽ gửi dữ liệu ẩn danh vào tab SuKien và đọc danh sách chai từ tab DanhSachChai.
  // Để trống thì web không gửi dữ liệu đi đâu và dùng danh sách có sẵn trong js/perfumes.js
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwRqQzrVS3Ic4x0XQvTDdaNdHb7KwHcD3Z_tH1iPjCvMMqMX89ORxT35HyyT_hk1qNmDQ/exec',

  // (Tuỳ chọn) Link CSV riêng cho danh sách chai, nếu muốn đọc từ nơi khác.
  // Để trống thì tự dùng APPS_SCRIPT_URL + '?list=1'
  SHEET_CSV_URL: '',

  // Mã đo lường Google Analytics 4, dạng G-XXXXXXX. Để trống thì không bật.
  GA_ID: '',

  // Thứ tự ưu tiên sàn khi một chai có nhiều link (sàn đầu tiên là nút chính)
  SHOP_ORDER: ['shopee', 'lazada', 'tiktok'],
};
