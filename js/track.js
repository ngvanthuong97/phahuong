/* Pha Hương · ghi nhận sự kiện ẩn danh.
   Gửi sang Google Sheet (qua Apps Script) và Google Analytics nếu đã cấu hình trong config.js */
(function(){
  const C = window.PHAHUONG_CONFIG || {};
  const LOG_URL = C.LOG_URL || C.APPS_SCRIPT_URL || '';
  let sid = null;
  try { sid = localStorage.getItem('ph_sid'); } catch(e) {}
  if (!sid) {
    sid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).slice(0, 18);
    try { localStorage.setItem('ph_sid', sid); } catch(e) {}
  }
  if (C.GA_ID) {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GA_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', C.GA_ID);
  }
  function consented(){ try { const v = localStorage.getItem('ph_consent'); return v !== 'no' && v !== '"no"'; } catch(e) { return true; } }
  window.Track = {
    sid,
    event(type, data){
      if (!consented()) return;
      const row = Object.assign({ time: new Date().toISOString(), sid, type, ref: document.referrer || '', ua: navigator.userAgent.slice(0, 120) }, data || {});
      if (LOG_URL) {
        // text/plain để tránh preflight CORS với Apps Script
        fetch(LOG_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(row) }).catch(() => {});
      }
      if (window.gtag) gtag('event', type, data || {});
    }
  };
})();
