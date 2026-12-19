/**
 * Pha Hương · Google Apps Script
 * Dán toàn bộ file này vào Tiện ích mở rộng > Apps Script của Google Sheet "Pha Hương · Dữ liệu".
 *
 *  - POST (từ web): ghi 1 dòng sự kiện ẩn danh vào tab "SuKien".
 *  - GET ?list=1   : trả danh sách chai ở tab "DanhSachChai" dạng CSV cho web đọc.
 *  - GET (không tham số): trả "ok" để kiểm tra link chạy được.
 */

var SHEET_EVENTS = 'SuKien';
var SHEET_LIST = 'DanhSachChai';

// Thứ tự cột của tab SuKien. Trường lạ sẽ được gom vào cột "khac" (JSON).
var EVENT_COLUMNS = ['time', 'sid', 'type', 'styles', 'top', 'heart', 'base', 'gender', 'design',
  'results', 'perfume', 'shop', 'answer', 'good', 'format', 'hash', 'ref', 'ua', 'khac'];

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (!raw || raw.length > 5000) return text_('skip');
    var data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !data.type) return text_('skip');

    var sheet = getSheet_(SHEET_EVENTS, EVENT_COLUMNS);
    var extra = {};
    Object.keys(data).forEach(function (k) {
      if (EVENT_COLUMNS.indexOf(k) < 0) extra[k] = data[k];
    });
    var row = EVENT_COLUMNS.map(function (k) {
      if (k === 'khac') return Object.keys(extra).length ? clean_(JSON.stringify(extra)) : '';
      if (k === 'time') return new Date();
      return clean_(data[k]);
    });

    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try { sheet.appendRow(row); } finally { lock.releaseLock(); }
    return text_('ok');
  } catch (err) {
    return text_('error');
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.list) {
    var sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_LIST);
    if (!sheet) return text_('');
    var values = sheet.getDataRange().getDisplayValues();
    var csv = values.map(function (r) {
      return r.map(function (c) {
        c = String(c);
        return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
      }).join(',');
    }).join('\n');
    return ContentService.createTextOutput(csv).setMimeType(ContentService.MimeType.CSV);
  }
  return text_('ok');
}

/* ---------- tiện ích ---------- */

function getSheet_(name, headers) {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sh;
}

// Cắt ngắn và chặn công thức (=, +, -, @) để dữ liệu người dùng không chạy được trong Sheet
function clean_(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'boolean') return v ? 'yes' : 'no';
  var s = String(v).slice(0, 1000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function text_(s) {
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT);
}

// Chạy tay 1 lần trong trình soạn Apps Script để cấp quyền và tạo tab SuKien
function setup() {
  getSheet_(SHEET_EVENTS, EVENT_COLUMNS);
}
