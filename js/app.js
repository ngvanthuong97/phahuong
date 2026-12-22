/* Pha Hương · ứng dụng chính */
(function(){
'use strict';
const C = window.PHAHUONG_CONFIG || {};
const NOTES = window.NOTES, STYLES = window.STYLES, TIERS = window.TIERS;
const ALL = Object.fromEntries([...NOTES.top, ...NOTES.heart, ...NOTES.base].map(n => [n.id, n]));
const LAYERS = ['top', 'heart', 'base'];
const MAX = 3;
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e) { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} }
};

/* ---------- TRẠNG THÁI ---------- */
const sel = {top:[], heart:[], base:[]};
let styles = [];
let gender = 'all';
let design = 3;
let userName = store.get('ph_name', '');
let PERFUMES = window.PERFUMES_DEFAULT.slice();
let last = null;          // kết quả gần nhất
let soundOn = store.get('ph_sound', true);
let shareFmt = 'post';

/* ---------- DANH SÁCH CHAI TỪ GOOGLE SHEET ---------- */
function parseCSV(text){
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i+1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i+1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}
const NAME2ID = {};
Object.values(ALL).forEach(n => { const nm = n.name.toLowerCase(); NAME2ID[n.id] = n.id; NAME2ID[nm] = n.id; NAME2ID[nm.split(' (')[0].trim()] = n.id; nm.split('/').forEach(x => { if (x.trim()) NAME2ID[x.trim()] = NAME2ID[x.trim()] || n.id; }); });
const splitList = v => String(v || '').replace(/\([^)]*\)/g, '').split(/[,;|]/).map(x => x.trim().toLowerCase()).filter(Boolean);
STYLES.forEach(s => { NAME2ID['s:' + s.id] = s.id; s.name.toLowerCase().split(/[,;|]/).forEach(x => { if (x.trim()) NAME2ID['s:' + x.trim()] = s.id; }); });
const uniq = a => [...new Set(a.filter(Boolean))];
const ids = v => uniq(splitList(v).map(x => NAME2ID[x]));
const sids = v => uniq(splitList(v).map(x => NAME2ID['s:' + x]));
function sheetToPerfumes(rows){
  const head = rows[0].map(h => h.trim().toLowerCase());
  const col = k => head.indexOf(k);
  const G = {'nữ':'nu','nu':'nu','nam':'nam','unisex':'unisex'};
  return rows.slice(1).map(r => {
    const v = k => (col(k) >= 0 ? (r[col(k)] || '').trim() : '');
    if (/^(0|không|khong|an|ẩn|false)$/i.test(v('hien_thi'))) return null;
    if (!v('ten')) return null;
    return { b: v('hang'), n: v('ten'), g: G[v('gioi_tinh').toLowerCase()] || 'unisex', tier: v('phan_khuc').toLowerCase() || 'designer',
      t: ids(v('huong_dau')), h: ids(v('huong_giua')), ba: ids(v('huong_cuoi')), s: sids(v('phong_cach')),
      shopee: v('shopee'), lazada: v('lazada'), tiktok: v('tiktok'), url: v('link_thuong'), img: v('anh'), gia: v('gia'), ngay: v('ngay_gia'), price: v('tam_gia') };
  }).filter(p => p && (p.t.length + p.h.length + p.ba.length) > 0);
}
async function loadSheet(){
  const url = C.SHEET_CSV_URL || (C.APPS_SCRIPT_URL ? C.APPS_SCRIPT_URL + (C.APPS_SCRIPT_URL.includes('?') ? '&' : '?') + 'list=1' : '');
  if (!url) return;
  const KEY = 'ph_sheet_cache';
  const cached = store.get(KEY, null);
  if (cached && Date.now() - cached.at < 30 * 60 * 1000 && cached.list.length) { PERFUMES = cached.list; updateCount(); }
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return;
    const list = sheetToPerfumes(parseCSV(await res.text()));
    if (list.length) { PERFUMES = list; store.set(KEY, { at: Date.now(), list }); updateCount(); }
  } catch(e) {}
}
function updateCount(){ const el = $('#stat-count'); if (el) el.textContent = PERFUMES.length; }

/* ---------- MÀU & CHAI ---------- */
function mix(list, fallback){
  if (!list.length) return fallback;
  let r = 0, g = 0, b = 0;
  list.forEach(id => { const h = ALL[id].c; r += parseInt(h.slice(1,3),16); g += parseInt(h.slice(3,5),16); b += parseInt(h.slice(5,7),16); });
  const k = list.length, f = v => Math.round(v / k).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
const isEmpty = () => !sel.top.length && !sel.heart.length && !sel.base.length;
const total = () => sel.top.length + sel.heart.length + sel.base.length;
function bottleSVG(w, o = {}){
  return Bottles.render(o.design || design, {
    top: mix(sel.top, '#ffffff'), mid: mix(sel.heart, '#ffffff'), base: mix(sel.base, '#ffffff'),
    empty: isEmpty(), name: userName || 'Tên của bạn', sub: o.label || 'EAU DE PARFUM',
    animate: o.animate || false, nocap: !!o.nocap, dur: o.dur, width: w });
}

/* ---------- THÁP 3 TẦNG HƯƠNG ---------- */
let pyrTier = 'top';
const PYR_EX = { top:['bergamot','chanh','le','bacha'], heart:['hong','nhai','oaihuong','giavi'], base:['vani','danhuong','xahuong','hophach'] };
function renderPyramid(){
  const L = [
    {k:'top',  d:'M210 20 L285 128 L135 128 Z', c1:'#f6d77a', c2:'#f2b84b', ty:100},
    {k:'heart',d:'M131 134 L289 134 L352 228 L68 228 Z', c1:'#f6b3c8', c2:'#e8728f', ty:190},
    {k:'base', d:'M64 234 L356 234 L410 330 L10 330 Z', c1:'#d3a879', c2:'#8f6540', ty:290},
  ];
  $('#pyr-svg').innerHTML = `<defs>${L.map(l => `<linearGradient id="pg-${l.k}" x1="0" x2="1"><stop offset="0" stop-color="${l.c1}"/><stop offset="1" stop-color="${l.c2}"/></linearGradient>`).join('')}</defs>
    <ellipse cx="210" cy="350" rx="190" ry="14" fill="#3b2357" opacity=".08"/>
    ${L.map(l => `<g class="tier-g ${pyrTier === l.k ? '' : 'dim'}" data-k="${l.k}" tabindex="0" role="button" aria-label="${TIERS[l.k].name}">
      <path d="${l.d}" fill="url(#pg-${l.k})" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      <text x="210" y="${l.ty}" text-anchor="middle" font-family="Playfair Display,serif" font-size="${l.k === 'top' ? 17 : 22}" fill="#2a2233">${TIERS[l.k].name}</text></g>`).join('')}`;
  const t = TIERS[pyrTier];
  $('#pyr-detail').innerHTML = `<div class="n">Tầng ${LAYERS.indexOf(pyrTier) + 1} / 3</div><h3>${t.name}</h3><p>${t.desc}</p>
    <div class="timeline"><i style="left:${t.from}%;width:${t.to - t.from}%"></i></div>
    <div class="tl-l"><span>Vừa xịt</span><span>2 giờ</span><span>4 giờ</span><span>8 giờ+</span></div>
    <div class="ex">${PYR_EX[pyrTier].map(id => `<span><i class="ic">${noteIcon(ALL[id])}</i>${ALL[id].name}</span>`).join('')}</div>
    <div class="pyr-tabs">${LAYERS.map(k => `<button type="button" data-k="${k}" class="${k === pyrTier ? 'on' : ''}">${TIERS[k].name}</button>`).join('')}</div>`;
}
function pickTier(e){
  const g = e.target.closest('[data-k]'); if (!g) return;
  pyrTier = g.dataset.k; renderPyramid();
}
$('#pyr-svg').addEventListener('click', pickTier);
$('#pyr-svg').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickTier(e); } });
$('#pyr-detail').addEventListener('click', pickTier);

/* ---------- PHÒNG ĐIỀU CHẾ ---------- */
function renderStyles(){
  $('#styles').innerHTML = STYLES.map(s => {
    const icons = [...s.p.top, ...s.p.heart, ...s.p.base].slice(0, 4).map(id => `<i class="ic">${noteIcon(ALL[id])}</i>`).join('');
    return `<button type="button" class="style ${styles.includes(s.id) ? 'on' : ''}" data-s="${s.id}" aria-pressed="${styles.includes(s.id)}"><div class="sw">${icons}</div><b>${s.name}</b><span>${s.d}</span></button>`;
  }).join('');
}
function renderTiers(){
  $('#tiers').innerHTML = LAYERS.map(t => `
    <div class="tier">
      <div class="tier-h"><div><h3>${TIERS[t].name}</h3><small>${TIERS[t].time}</small></div><span class="count">${sel[t].length}/${MAX}</span></div>
      <div class="chips">${NOTES[t].map(n => {
        const on = sel[t].includes(n.id), full = sel[t].length >= MAX && !on;
        return `<button type="button" class="chip ${on ? 'on' : ''}" data-t="${t}" data-n="${n.id}" aria-pressed="${on}" ${full ? 'disabled' : ''}><i class="ic">${noteIcon(n)}</i>${n.name}</button>`;
      }).join('')}</div>
    </div>`).join('');
}
function renderDesigns(){
  $('#designs').innerHTML = Object.entries(Bottles.DESIGNS).map(([k, d]) => `<button type="button" data-d="${k}" class="${+k === design ? 'on' : ''}">${d.name}</button>`).join('');
}
function renderSide(){
  const n = total();
  $('#bottle-small').innerHTML = bottleSVG(170);
  $('#side-sub').textContent = n ? `${n} nguyên liệu đã chọn` : 'Chưa có nguyên liệu nào';
  const row = (t, arr) => `<div><b>${TIERS[t].name}</b><span>${arr.length ? arr.map(id => ALL[id].name).join(', ') : 'chưa chọn'}</span></div>`;
  $('#pyr').innerHTML = LAYERS.map(t => row(t, sel[t])).join('');
  $('#brew').disabled = n < 2;
  const lastId = [...sel.base, ...sel.heart, ...sel.top][0];
  $('#tip').innerHTML = n < 2 ? '<b>Wisp:</b> Chọn ít nhất 2 nguyên liệu để Tibo pha nhé!'
    : `<b>Wisp:</b> Ồ, có cả ${esc(ALL[lastId].name.toLowerCase())}! Bấm Điều chế đi, mình đánh hơi sẵn rồi.`;
  // thanh dưới đáy (điện thoại)
  $('#mb-bottle').innerHTML = bottleSVG(40);
  $('#mb-name').textContent = userName ? `Chai của ${userName}` : 'Chai của bạn';
  $('#mb-sub').textContent = n < 2 ? 'Chọn ít nhất 2 nguyên liệu' : `${n} nguyên liệu · sẵn sàng`;
  $('#mb-brew').disabled = n < 2;
}
function renderAll(){ renderStyles(); renderTiers(); renderSide(); renderDesigns(); renderSaved(); }

/* giọt màu rơi vào chai khi chọn nguyên liệu */
function dropInto(colors){
  const wrap = $('#bottle-small');
  colors.slice(0, 4).forEach((c, i) => setTimeout(() => {
    const d = document.createElement('span'); d.className = 'drop'; d.style.background = c; wrap.appendChild(d);
    setTimeout(() => {
      d.remove();
      const r = document.createElement('span'); r.className = 'ripple'; wrap.appendChild(r);
      setTimeout(() => r.remove(), 650);
    }, 440);
  }, i * 140));
  setTimeout(() => {
    renderSide();
    const w = $('#bottle-small'); w.classList.remove('wobble'); void w.offsetWidth; w.classList.add('wobble');
  }, 440 + (Math.min(colors.length, 4) - 1) * 140);
  if (soundOn) colors.slice(0, 4).forEach((_, i) => setTimeout(() => plink(880 + i * 120, 0.05), 440 + i * 140));
}

$('#styles').addEventListener('click', e => {
  const b = e.target.closest('.style'); if (!b) return;
  const id = b.dataset.s;
  if (styles.includes(id)) styles = styles.filter(x => x !== id);
  else { styles.push(id); if (styles.length > 2) styles.shift(); }
  const before = new Set([...sel.top, ...sel.heart, ...sel.base]);
  LAYERS.forEach(t => {
    const set = [];
    styles.forEach(sid => STYLES.find(s => s.id === sid).p[t].forEach(n => { if (!set.includes(n)) set.push(n); }));
    sel[t] = set.slice(0, MAX);
  });
  renderStyles(); renderTiers();
  const added = [...sel.top, ...sel.heart, ...sel.base].filter(x => !before.has(x)).map(id => ALL[id].c);
  if (added.length) dropInto(added); else renderSide();
});
$('#tiers').addEventListener('click', e => {
  const c = e.target.closest('.chip'); if (!c || c.disabled) return;
  const t = c.dataset.t, n = c.dataset.n;
  const adding = !sel[t].includes(n);
  sel[t] = adding ? [...sel[t], n] : sel[t].filter(x => x !== n);
  renderTiers();
  if (adding) dropInto([ALL[n].c]); else renderSide();
});
$('#designs').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  design = +b.dataset.d; store.set('ph_design', design); renderDesigns(); renderSide();
});
$('#uname').value = userName;
$('#uname').addEventListener('input', e => { userName = e.target.value.trim().slice(0, 18); store.set('ph_name', userName); renderSide(); });
function setTab(which){
  $('#tab-style').classList.toggle('on', which === 'style');
  $('#tab-notes').classList.toggle('on', which === 'notes');
  $('#pane-style').hidden = which !== 'style';
  $('#pane-notes').hidden = which !== 'notes';
}
$('#tab-style').addEventListener('click', () => setTab('style'));
$('#tab-notes').addEventListener('click', () => setTab('notes'));
$$('.filters button').forEach(b => b.addEventListener('click', () => {
  $$('.filters button').forEach(x => x.classList.remove('on'));
  b.classList.add('on'); gender = b.dataset.g;
  if (last && $('#result').classList.contains('show')) renderCards();
}));

/* thanh Điều chế dính đáy màn hình: chỉ hiện khi đang ở phòng điều chế */
const mbar = $('#mbar');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(es => es.forEach(en => mbar.classList.toggle('show', en.isIntersecting)), { threshold: 0.08 }).observe($('#lab'));
}

/* ---------- GỢI Ý ---------- */
const FAMS = ['tuoi', 'hoa', 'ngot', 'go', 'am'];
const FAM_NAME = {tuoi:'Tươi mát', hoa:'Hoa cỏ', ngot:'Ngọt', go:'Gỗ', am:'Ấm áp'};
function famVec(list){ const v = {tuoi:0, hoa:0, ngot:0, go:0, am:0}; list.forEach(id => { if (ALL[id]) v[ALL[id].fam]++; }); return v; }
function cosine(a, b){ let d = 0, x = 0, y = 0; FAMS.forEach(f => { d += a[f]*b[f]; x += a[f]*a[f]; y += b[f]*b[f]; }); return x && y ? d / Math.sqrt(x*y) : 0; }
function score(p){
  const layers = {top:p.t, heart:p.h, base:p.ba};
  const pAll = [...p.t, ...p.h, ...p.ba];
  let hit = 0, max = 0;
  LAYERS.forEach(t => sel[t].forEach(id => { max += 1; if (layers[t].includes(id)) hit += 1; else if (pAll.includes(id)) hit += 0.6; }));
  const noteScore = max ? hit / max : 0;
  const famScore = cosine(famVec([...sel.top, ...sel.heart, ...sel.base]), famVec(pAll));
  const styleScore = styles.length ? p.s.filter(s => styles.includes(s)).length / styles.length : 0;
  const raw = styles.length ? 0.55*noteScore + 0.25*famScore + 0.20*styleScore : 0.7*noteScore + 0.3*famScore;
  return Math.round(35 + raw * 64);
}
function nameRecipe(){
  const v = famVec([...sel.top, ...sel.heart, ...sel.base]);
  const dom = FAMS.reduce((a, b) => v[b] > v[a] ? b : a);
  const prefix = {tuoi:'Bình minh', hoa:'Khu vườn', ngot:'Giấc mơ', go:'Khu rừng', am:'Đêm'}[dom];
  const key = sel.heart[0] || sel.base[0] || sel.top[0];
  return { prefix, key: ALL[key].name, dom, v };
}

/* ---------- ÂM THANH (tự tạo, không cần file) ---------- */
let actx = null;
function plink(freq, vol = 0.08, dur = 0.5){
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, actx.currentTime);
    g.gain.linearRampToValueAtTime(vol, actx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  } catch(e) {}
}
function chimeLabel(){ $('#chime').textContent = soundOn ? '🔔 Âm thanh: bật' : '🔕 Âm thanh: tắt'; }
$('#chime').addEventListener('click', () => { soundOn = !soundOn; store.set('ph_sound', soundOn); chimeLabel(); });
chimeLabel();

/* ---------- ĐIỀU CHẾ ---------- */
function pipetteSVG(color){
  return `<svg width="60" height="132" viewBox="0 0 60 132" aria-hidden="true">
    <defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient></defs>
    <path d="M18 8 Q18 0 30 0 Q42 0 42 8 L42 40 L18 40 Z" fill="#2a2233"/><path d="M22 6 Q24 3 28 3" stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none"/>
    <rect x="16" y="38" width="28" height="8" rx="2" fill="#d4a23f"/>
    <path d="M22 46 L38 46 L38 100 L31.5 128 L28.5 128 L22 100 Z" fill="${color}" fill-opacity=".85"/>
    <path d="M22 46 L38 46 L38 100 L31.5 128 L28.5 128 L22 100 Z" fill="url(#pg)" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
  </svg>`;
}
let brewTimers = [];
function brew(){
  const ov = $('#overlay');
  // chưa nhập tên thì chai mặc định mang tên Tibo
  if (!userName) { userName = 'Tibo'; $('#uname').value = userName; renderSide(); }
  const order = ['base', 'heart', 'top'];   // nhỏ từ dưới lên: tầng cuối, giữa, đầu
  const colors = order.map(t => mix(sel[t], '#ffffff'));
  $('#bottle-anim').innerHTML = bottleSVG(190, { animate: 'steps', nocap: true, dur: 3.6 });
  $('#bottle-anim').classList.remove('shake');
  order.forEach((t, i) => { const p = $('#pip' + i); p.innerHTML = pipetteSVG(colors[i]); p.classList.remove('go'); });
  $('#bdrops').innerHTML = '';
  clearResult();   // bỏ kết quả và danh sách chai của lần pha trước
  const name = t => sel[t][0] ? ALL[sel[t][0]].name.toLowerCase() : 'một chút hương nền';
  const steps = [
    [`Nhỏ hương cuối: ${name('base')}...`, 'Tầng 3 · Hương cuối'],
    [`Nhỏ hương giữa: ${name('heart')}...`, 'Tầng 2 · Hương giữa'],
    [`Nhỏ hương đầu: ${name('top')}...`, 'Tầng 1 · Hương đầu'],
    ['Lắc đều, Wisp đánh hơi các chai giống nhất...', 'Hoàn thiện'],
  ];
  ov.classList.add('show');
  ov.querySelectorAll('.wisp-run,.bar i').forEach(el => { el.style.animation = 'none'; void el.offsetHeight; el.style.animation = ''; });
  brewTimers.forEach(clearTimeout); brewTimers = [];
  const at = (ms, fn) => brewTimers.push(setTimeout(fn, ms));
  order.forEach((t, i) => {
    const t0 = i * 1000;
    at(t0, () => { $('#brew-msg').innerHTML = `${steps[i][0]}<small>${steps[i][1]}</small>`; const p = $('#pip' + i); void p.offsetWidth; p.classList.add('go'); });
    [300, 470, 640].forEach((dt, j) => at(t0 + dt, () => {
      const d = document.createElement('span'); d.className = 'bdrop go'; d.style.background = colors[i]; d.style.color = colors[i];
      $('#bdrops').appendChild(d); setTimeout(() => d.remove(), 600);
      if (soundOn) plink([660, 784, 988][i] + j * 40, 0.06, 0.35);
    }));
  });
  at(3000, () => { $('#brew-msg').innerHTML = `${steps[3][0]}<small>${steps[3][1]}</small>`; $('#bottle-anim').classList.add('shake'); });
  at(3900, finishBrew);
  Track.event('brew', recipePayload());
}
function finishBrew(){
  brewTimers.forEach(clearTimeout); brewTimers = [];
  const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  if (soundOn) { plink(1046, 0.08, 0.9); setTimeout(() => plink(1318, 0.06, 0.9), 120); }
  setTimeout(() => { $('#overlay').classList.remove('show'); showResult(true); }, 250);
}
$('#brew').addEventListener('click', brew);
$('#mb-brew').addEventListener('click', brew);
$('#skip').addEventListener('click', finishBrew);

/* ---------- KẾT QUẢ ---------- */
function recipePayload(){
  return { styles: styles.join(','), top: sel.top.join(','), heart: sel.heart.join(','), base: sel.base.join(','),
    design, gender };
}
function encodeRecipe(){
  const o = { s: styles, t: sel.top, h: sel.heart, b: sel.base, n: userName, d: design, no: last && last.no };
  return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '');
}
function decodeRecipe(str){
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(str))));
    const ok = a => Array.isArray(a) ? a.filter(id => ALL[id]).slice(0, MAX) : [];
    sel.top = ok(o.t); sel.heart = ok(o.h); sel.base = ok(o.b);
    styles = Array.isArray(o.s) ? o.s.filter(id => STYLES.some(s => s.id === id)).slice(0, 2) : [];
    if (typeof o.n === 'string') userName = o.n.slice(0, 18);
    if (Bottles.DESIGNS[o.d]) design = +o.d;
    return { no: /^\d{3}$/.test(o.no) ? o.no : null };
  } catch(e) { return null; }
}
function showResult(scroll, fixedNo){
  const r = nameRecipe();
  const no = fixedNo || String(Math.floor(Math.random() * 900) + 100);
  last = { no, r };
  $('#res-no').textContent = (userName ? `Chai của ${userName} · ` : '') + `Công thức số ${no} · thiên về ${FAM_NAME[r.dom].toLowerCase()}`;
  $('#res-name').innerHTML = `${esc(r.prefix)} <em>${esc(r.key)}</em>`;
  const lower = a => a.map(i => ALL[i].name.toLowerCase()).join(', ');
  const styleTxt = styles.length ? ' theo phong cách ' + styles.map(s => STYLES.find(x => x.id === s).name.toLowerCase()).join(' và ') : '';
  $('#res-desc').textContent = `Một chai Tibo pha riêng cho ${userName || 'bạn'}${styleTxt}: mở đầu bằng ${sel.top.length ? lower(sel.top) : 'một làn hương nhẹ'}, giữa là ${sel.heart.length ? lower(sel.heart) : 'những nốt hương êm'}, và đọng lại với ${sel.base.length ? lower(sel.base) : 'xạ hương mềm'}.`;
  $('#bottle-big').innerHTML = bottleSVG(250, { label: 'No. ' + no });
  const nn = a => a.length ? a.map(i => ALL[i].name).join(', ') : '—';
  $('#res-notes').innerHTML = LAYERS.map(t => `<div><b>${TIERS[t].name}</b>${nn(sel[t])}</div>`).join('');
  const mx = Math.max(...FAMS.map(f => r.v[f]), 1);
  $('#res-profile').innerHTML = FAMS.map(f => `<div>${FAM_NAME[f]}<div class="t"><i style="width:${Math.round(r.v[f] / mx * 100)}%"></i></div></div>`).join('');
  renderCards();
  $('#fb-q').textContent = 'Kết quả có đúng gu của bạn không?';
  $('#fb-p').textContent = 'Mỗi lần bạn đánh giá, Wisp sẽ đánh hơi chuẩn hơn cho mọi người.';
  $$('[data-fb]').forEach(b => b.disabled = false);
  $('#result').classList.add('show');
  try { history.replaceState(null, '', '#r=' + encodeRecipe()); } catch(e) {}
  if (scroll) $('#result').scrollIntoView({ behavior: 'smooth' });
}

/* Pha lại: xoá kết quả và danh sách chai gợi ý của lần trước */
function clearResult(){
  last = null; shown = [];
  $('#cards').innerHTML = '';
  $('#result').classList.remove('show');
  try { history.replaceState(null, '', location.pathname + location.search); } catch(e) {}
}
$('#rebrew').addEventListener('click', e => {
  e.preventDefault();
  clearResult();
  $('#lab').scrollIntoView({ behavior: 'smooth' });
});

const G = {nu:'Nữ', nam:'Nam', unisex:'Unisex'};
const SHOP = {
  shopee: { label:'Shopee', cls:'sp', search: q => 'https://shopee.vn/search?keyword=' + encodeURIComponent(q) },
  lazada: { label:'Lazada', cls:'lz', search: q => 'https://www.lazada.vn/catalog/?q=' + encodeURIComponent(q) },
  tiktok: { label:'TikTok Shop', cls:'tt', search: q => 'https://www.tiktok.com/search?q=' + encodeURIComponent(q) },
};
function shopLinks(p){
  const q = `nước hoa ${p.b} ${p.n}`;
  const order = (C.SHOP_ORDER || ['shopee', 'lazada', 'tiktok']).filter(k => SHOP[k]);
  /* sàn đã có link tiếp thị đứng trước để làm nút chính; còn lại giữ thứ tự SHOP_ORDER */
  return order.map(k => ({ k, label: SHOP[k].label, cls: SHOP[k].cls, url: p[k] || SHOP[k].search(q), aff: !!p[k] })).sort((a, b) => b.aff - a.aff);
}
const safeUrl = u => /^https:\/\//i.test(u) ? u : '#';
/* tên cửa hàng lấy từ link trang sản phẩm (cột link_thuong) */
const STORES = [[/namperfume\./i, 'namperfume'], [/orchard\.vn/i, 'Orchard'], [/thegioinuochoa\./i, 'Thế Giới Nước Hoa']];
function storeName(u){
  if (!/^https:\/\//i.test(u || '')) return '';
  const hit = STORES.find(([re]) => re.test(u));
  if (hit) return hit[1];
  try { return new URL(u).hostname.replace(/^www\./, ''); } catch(e) { return ''; }
}
let shown = [];
function renderCards(){
  const mine = [...sel.top, ...sel.heart, ...sel.base];
  const favs = store.get('ph_favs', []);
  shown = PERFUMES.filter(p => gender === 'all' || p.g === gender).map(p => ({ p, s: score(p) })).sort((a, b) => b.s - a.s).slice(0, 6);
  $('#cards').innerHTML = shown.map(({p, s}, i) => {
    const pAll = [...p.t, ...p.h, ...p.ba];
    const shared = mine.filter(id => pAll.includes(id));
    const other = pAll.filter(id => !mine.includes(id)).slice(0, Math.max(0, 4 - shared.length));
    const links = shopLinks(p);
    const key = p.b + '|' + p.n;
    const fav = favs.includes(key);
    const store = storeName(p.url);
    const ph = Bottles.render(design, { top: mix(p.t.length ? p.t : pAll.slice(0,1), '#eeeeee'), mid: mix(p.h.length ? p.h : pAll.slice(0,1), '#eeeeee'),
      base: mix(p.ba.length ? p.ba : pAll.slice(-1), '#eeeeee'), name: p.b, sub: p.n.toUpperCase(), width: 84 });
    return `<article class="card" data-i="${i}">
      <div class="shot">${p.img ? `${store ? `<a class="pic" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener" data-shop="store" aria-label="Xem ${esc(p.b + ' ' + p.n)} tại ${esc(store)}">` : ''}<img src="${esc(safeUrl(p.img))}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy" referrerpolicy="no-referrer">${store ? '</a>' : ''}<div class="ph" hidden>${ph}<span>Ảnh minh hoạ</span></div>` : `<div class="ph">${ph}<span>Ảnh minh hoạ</span></div>`}
        <span class="badge">${s}% giống</span></div>
      <div class="top"><div><div class="brand">${esc(p.b)}${p.tier === 'niche' ? '<span class="niche">Niche</span>' : ''}</div><h4>${esc(p.n)}</h4><span class="tag">${G[p.g] || 'Unisex'}</span></div></div>
      ${p.gia ? `<div class="cost"><b>${esc(p.gia)}</b><span>Giá tham khảo${store ? ' tại ' + esc(store) : ''}${p.ngay ? ', ' + esc(p.ngay) : ''}</span></div>` : p.price ? `<div class="cost"><b>${esc(p.price)}</b><span>Tầm giá tham khảo</span></div>` : ''}
      <div class="pct"><div class="meter"><i style="width:${s}%"></i></div></div>
      <div class="shared">${shared.map(id => `<span>✓ ${ALL[id].name}</span>`).join('')}${other.map(id => `<span class="no">${ALL[id].name}</span>`).join('')}</div>
      <div class="tried"><span class="lbl">Bạn đã thử chai này?</span><button type="button" data-x="thich">Thích</button><button type="button" data-x="khonghop">Không hợp</button><button type="button" data-x="chuathu">Chưa thử</button></div>
      <div class="foot">
        <a href="${esc(safeUrl(links[0].url))}" class="btn buy" target="_blank" rel="noopener sponsored" data-shop="${links[0].k}">Xem trên ${links[0].label} ↗</a>
        <button type="button" class="icon-btn ${fav ? 'on' : ''}" aria-label="Lưu chai này" aria-pressed="${fav}">${fav ? '♥' : '♡'}</button>
      </div>
      <div class="shops">${store ? `<a class="st" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener" data-shop="store">${esc(store)} ↗</a>` : ''}${links.slice(1).map(l => `<a class="${l.cls}" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener sponsored" data-shop="${l.k}">${l.label}</a>`).join('')}</div>
    </article>`;
  }).join('');
  Track.event('suggest', Object.assign(recipePayload(), { results: shown.map(x => `${x.p.b} ${x.p.n} (${x.s})`).join(' | ') }));
}
/* ảnh cửa hàng không tải được thì hiện lại chai minh hoạ */
$('#cards').addEventListener('error', e => {
  const img = e.target; if (img.tagName !== 'IMG') return;
  const shot = img.closest('.shot'); const ph = shot && shot.querySelector('.ph');
  (img.closest('a.pic') || img).remove(); if (ph) ph.hidden = false;
}, true);
$('#cards').addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const item = shown[+card.dataset.i]; if (!item) return;
  const label = `${item.p.b} ${item.p.n}`;
  const a = e.target.closest('a[data-shop]');
  if (a) { Track.event('buy_click', { perfume: label, shop: a.dataset.shop === 'store' ? storeName(a.href) : a.dataset.shop }); return; }
  const ib = e.target.closest('.icon-btn');
  if (ib) {
    const key = item.p.b + '|' + item.p.n;
    let favs = store.get('ph_favs', []);
    const on = !favs.includes(key);
    favs = on ? [...favs, key] : favs.filter(x => x !== key);
    store.set('ph_favs', favs);
    ib.classList.toggle('on', on); ib.textContent = on ? '♥' : '♡'; ib.setAttribute('aria-pressed', on);
    toast(on ? 'Đã lưu chai này' : 'Đã bỏ lưu');
    Track.event(on ? 'fav' : 'unfav', { perfume: label });
    return;
  }
  const tb = e.target.closest('.tried button');
  if (tb) {
    tb.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('on')); tb.classList.add('on');
    toast('Cảm ơn! Wisp sẽ nhớ điều này');
    Track.event('tried', { perfume: label, answer: tb.dataset.x });
  }
});
$$('[data-fb]').forEach(b => b.addEventListener('click', () => {
  const good = b.dataset.fb === '1';
  Track.event('feedback', Object.assign(recipePayload(), { good }));
  $('#fb-q').textContent = good ? 'Tuyệt! Cảm ơn bạn.' : 'Cảm ơn bạn đã góp ý!';
  $('#fb-p').textContent = good ? 'Bấm ♡ để lưu những chai bạn thích, hoặc xuất ảnh để khoe chai của mình nhé.' : 'Thử đổi vài nguyên liệu ở tầng chưa ưng rồi pha lại, Wisp sẽ đánh hơi lại cho bạn.';
  $$('[data-fb]').forEach(x => x.disabled = true);
}));

/* ---------- TỦ HƯƠNG (lưu trên trình duyệt) ---------- */
function renderSaved(){
  const list = store.get('ph_saved', []);
  $('#saved-wrap').hidden = !list.length;
  $('#saved').innerHTML = list.map((it, i) => `<div class="it" data-i="${i}" role="button" tabindex="0" title="Mở lại công thức">
    ${Bottles.render(it.d || 3, { top: mix(it.t, '#fff'), mid: mix(it.h, '#fff'), base: mix(it.b, '#fff'), name: it.n || '·', width: 46 })}
    <b>${esc(it.title)}</b><small>No. ${esc(it.no)}</small><button class="x" type="button" aria-label="Xoá">×</button></div>`).join('');
}
$('#save-recipe').addEventListener('click', () => {
  if (!last) return;
  const list = store.get('ph_saved', []);
  list.unshift({ title: `${last.r.prefix} ${last.r.key}`, no: last.no, t: sel.top, h: sel.heart, b: sel.base, s: styles, n: userName, d: design });
  store.set('ph_saved', list.slice(0, 12));
  renderSaved(); toast('Đã lưu vào tủ hương');
  Track.event('save_recipe', recipePayload());
});
$('#saved').addEventListener('click', e => {
  const it = e.target.closest('.it'); if (!it) return;
  const list = store.get('ph_saved', []);
  const i = +it.dataset.i;
  if (e.target.closest('.x')) { list.splice(i, 1); store.set('ph_saved', list); renderSaved(); return; }
  const r = list[i]; if (!r) return;
  sel.top = r.t.slice(); sel.heart = r.h.slice(); sel.base = r.b.slice(); styles = (r.s || []).slice();
  userName = r.n || ''; design = r.d || 3; $('#uname').value = userName;
  renderAll(); showResult(true, r.no);
});
$('#copy-link').addEventListener('click', async () => {
  const url = location.href;
  try { await navigator.clipboard.writeText(url); toast('Đã sao chép link công thức'); }
  catch(e) { toast('Sao chép không được, bạn copy link trên thanh địa chỉ nhé'); }
  Track.event('copy_link', {});
});

/* ---------- XUẤT ẢNH CHIA SẺ ---------- */
const loadImg = src => new Promise((ok, bad) => { const img = new Image(); img.onload = () => ok(img); img.onerror = bad; img.src = src; });
function wrapText(ctx, text, x, y, maxW, lh){
  const words = text.split(' '); let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = t; }
  if (line) ctx.fillText(line, x, y); return y + lh;
}
async function buildShare(){
  if (!last) return;
  try { await document.fonts.ready; } catch(e) {}
  const story = shareFmt === 'story';
  const W = 1080, H = story ? 1920 : 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(W/2, H*0.38, 60, W/2, H*0.45, H*0.8);
  g.addColorStop(0, '#3d6b52'); g.addColorStop(.55, '#1f3b2d'); g.addColorStop(1, '#1a1230');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 42; i++) { ctx.beginPath(); ctx.fillStyle = `rgba(240,196,106,${(0.05 + rnd()*0.14).toFixed(2)})`; ctx.arc(rnd()*W, rnd()*H*0.75, 6 + rnd()*34, 0, Math.PI*2); ctx.fill(); }
  const bw = story ? 640 : 560, bh = bw * 340 / 240, by = story ? 330 : 140;
  const halo = ctx.createRadialGradient(W/2, by + bh*0.55, 20, W/2, by + bh*0.55, bw*0.75);
  halo.addColorStop(0, 'rgba(240,196,106,.35)'); halo.addColorStop(1, 'rgba(240,196,106,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
  // logo + tên web
  try {
    const logo = await loadImg(window.LOGO_DATA);
    const ls = story ? 92 : 72, lx = 48, ly = story ? 64 : 40;
    ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx, ly, ls, ls, 18) : ctx.rect(lx, ly, ls, ls); ctx.clip(); ctx.drawImage(logo, lx, ly, ls, ls); ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `700 ${story ? 38 : 32}px "Be Vietnam Pro",Arial,sans-serif`;
    ctx.fillText('Pha Hương', lx + ls + 18, ly + ls*0.5);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `400 ${story ? 26 : 22}px "Be Vietnam Pro",Arial,sans-serif`;
    ctx.fillText('cùng Tibo', lx + ls + 18, ly + ls*0.5 + (story ? 36 : 30));
  } catch(e) {}
  const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bottleSVG(bw, { label: 'No. ' + last.no })));
  ctx.drawImage(img, (W - bw)/2, by, bw, bh);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0c46a'; ctx.font = `600 ${story ? 34 : 28}px "Be Vietnam Pro",Arial,sans-serif`;
  ctx.fillText((userName ? 'CHAI HƯƠNG CỦA ' + userName : 'CHAI HƯƠNG CỦA TÔI').toUpperCase(), W/2, by + bh + (story ? 70 : 46));
  ctx.fillStyle = '#fff'; ctx.font = `700 ${story ? 76 : 62}px "Playfair Display",Georgia,serif`;
  ctx.fillText(`${last.r.prefix} ${last.r.key}`, W/2, by + bh + (story ? 160 : 118));
  ctx.font = `400 ${story ? 34 : 29}px "Be Vietnam Pro",Arial,sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.88)';
  let y = by + bh + (story ? 230 : 172);
  LAYERS.forEach(t => { if (sel[t].length) y = wrapText(ctx, `${TIERS[t].short}: ${sel[t].map(i => ALL[i].name).join(', ')}`, W/2, y, 900, story ? 50 : 42); });
  if (story) {
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(W/2 - 300, H - 230, 600, 86, 43) : ctx.rect(W/2 - 300, H - 230, 600, 86); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '600 32px "Be Vietnam Pro",Arial,sans-serif'; ctx.fillText('Pha chai của bạn tại ' + (C.SITE_LABEL || ''), W/2, H - 176);
  }
  ctx.textAlign = 'right'; ctx.font = `500 ${story ? 26 : 23}px "Be Vietnam Pro",Arial,sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.fillText('Tạo bởi ' + (C.SITE_LABEL || ''), W - 40, H - 34);
  const url = c.toDataURL('image/png');
  $('#share-img').src = url; $('#share-dl').href = url;
  $('#share-dl').download = `pha-huong-${(userName || 'cua-toi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${shareFmt}.png`;
  $('#modal').classList.add('show');
}
$('#share').addEventListener('click', () => { buildShare().catch(() => toast('Không tạo được ảnh, bạn thử lại nhé')); Track.event('share_open', {}); });
$$('.fmt button').forEach(b => b.addEventListener('click', () => {
  $$('.fmt button').forEach(x => x.classList.remove('on')); b.classList.add('on'); shareFmt = b.dataset.f;
  buildShare().catch(() => toast('Không tạo được ảnh, bạn thử lại nhé'));
}));
$('#share-dl').addEventListener('click', () => Track.event('share_download', { format: shareFmt }));
$('#share-close').addEventListener('click', () => $('#modal').classList.remove('show'));
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') $('#modal').classList.remove('show'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').classList.remove('show'); });

/* ---------- THÔNG BÁO NHỎ ---------- */
let tt;
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); }

/* ---------- ĐỒNG Ý GHI NHẬN ---------- */

/* ---------- KHỞI ĐỘNG ---------- */
design = store.get('ph_design', 3); if (!Bottles.DESIGNS[design]) design = 3;
updateCount();
renderPyramid();
const m = location.hash.match(/^#r=([A-Za-z0-9+/]+)/);
if (m) {
  const r = decodeRecipe(m[1]);
  $('#uname').value = userName;
  renderAll();
  if (r && total() >= 1) showResult(false, r.no || undefined);
} else renderAll();
loadSheet();
Track.event('visit', { hash: m ? 'recipe' : '' });
})();
