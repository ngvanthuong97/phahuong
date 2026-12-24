/* Pha Hương: chọn mùi, điều chế, gợi ý chai thật */
const NOTES = window.NOTES, STYLES = window.STYLES, TIERS = window.TIERS, K = ['top', 'heart', 'base'], MAX = 3;
const ALL = Object.fromEntries(K.flatMap(k => NOTES[k].map(n => [n.id, { ...n, k }])));
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* danh sách chai: dùng bản có sẵn, rồi thay bằng danh sách mới nhất từ Google Sheet */
const C = window.PHAHUONG_CONFIG || {}, Track = window.Track || { event(){} };
let PERFUMES = window.PERFUMES_DEFAULT.slice();
const LOCAL = new Map(PERFUMES.filter(p => p.img).map(p => [`${p.b} ${p.n}`, p.img])); /* chai đã có ảnh trong assets/chai */
const short = id => ALL[id].name.split(' (')[0];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const st = { top: [], heart: [], base: [], styles: [], tier: 'top', shape: 3, name: '' };
try { st.name = JSON.parse(localStorage.getItem('ph_name')) || ''; } catch (e) {}

/* màu */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const mean = l => l.length ? [0, 1, 2].map(i => l.reduce((s, h) => s + rgb(h)[i], 0) / l.length) : null;
function rich(a, sat){ const g = (a[0] + a[1] + a[2]) / 3; return a.map(v => g + (v - g) * sat); }
/* nguyên liệu chọn đầu tiên quyết định màu chính, tránh trộn ra màu xỉn */
const colorOf = ids => { const l = ids.map(i => rgb(ALL[i].c)); if (l.length < 2) return l[0] || null; const w = l.map((_, i) => i ? .3 / (l.length - 1) : .7); return [0, 1, 2].map(k => l.reduce((s, c, i) => s + c[k] * w[i], 0)); };
const LOOK = { ngotngao: '#7a2a4a', tretrung: '#b04a2c', lichlam: '#2f3a5c', quyenru: '#6b1526', tuoimat: '#0f5f6b', sachse: '#5d6f8f', amap: '#8a4313', bian: '#33261f' };
function deepOf(){
  if (st.styles.length) return hex(mean(st.styles.map(s => LOOK[s])));
  const all = K.flatMap(k => st[k]); if (!all.length) return '#5b1f35';
  const a = rich(colorOf(all), 2.1), lum = .2126 * a[0] + .7152 * a[1] + .0722 * a[2];
  return hex(a.map(v => v * Math.min(1, 74 / Math.max(lum, 1))));
}

/* Cảnh 3D tải sau khi nút bấm đã hiện; trong lúc chờ, gl = null và các nút dùng hình đơn giản */
let gl = null, ORB = [], THUMB = {};
const tone = ids => hex(rich(colorOf(ids), 1.35));
const no3d = () => !$('#flat').hidden;

function paint(){
  const any = K.map(k => st[k]).find(l => l.length) || [];
  const c = Object.fromEntries(K.map(k => [k, hex(rich(colorOf(st[k].length ? st[k] : any) || [232, 200, 190], 1.3))]));
  const deep = deepOf(); document.documentElement.style.setProperty('--deep', deep);
  if (gl) { gl.setShape(st.shape); gl.setColors(c.top, c.heart, c.base, deep); if ($('#result').hidden && !document.body.classList.contains('brewing')) gl.setLevel([0, .3, .52, .74][K.filter(k => st[k].length).length]); gl.paint(); }
  else if (no3d()) $('#flat').innerHTML = window.Bottles.render(st.shape, { top: c.top, mid: c.heart, base: c.base, name: st.name || 'Tên của bạn', sub: 'EAU DE PARFUM', width: 240, empty: !any.length });
  K.forEach(k => { $(`.tags [data-k=${k}] span`).textContent = st[k].map(short).join(', '); });
}
const SHAPES = [[3, 'Pha lê'], [1, 'Cổ điển'], [2, 'Giọt sương'], [4, 'Trăng tròn']];
/* điện thoại: thu gọn sẵn phần mẫu chai */
if (matchMedia('(max-width:820px)').matches) $('#fold').open = false;
const btn = (d, on, body, x = '') => `<button type="button" ${d} aria-pressed="${on}" ${x}>${body}</button>`;
function draw(){
  $('#styles').innerHTML = STYLES.map((s, i) => btn(`data-s="${s.id}"`, st.styles.includes(s.id), `<i style="background:${ORB[i] ? `url(${ORB[i]}) center/cover` : tone(s.p.heart)}"></i>${s.name}`)).join('');
  $('#tiers').innerHTML = K.map(k => btn(`data-k="${k}"`, k === st.tier, `${TIERS[k].name}${st[k].length ? ` (${st[k].length})` : ''}`)).join('');
  $('#tierNote').textContent = { top: 'Ngửi thấy ngay khi vừa xịt, bay hơi sau 15 đến 30 phút.', heart: 'Hiện rõ khi hương đầu tan, kéo dài vài giờ.', base: 'Đọng lại lâu nhất trên da và quần áo.' }[st.tier];
  $('#notes').innerHTML = NOTES[st.tier].map(n => { const on = st[st.tier].includes(n.id);
    return btn(`data-n="${n.id}"`, on, `<i style="background-color:${n.c};background-image:url(assets/nl/${n.id}.webp)"></i><span>${esc(short(n.id))}</span>`, !on && st[st.tier].length >= MAX ? 'disabled' : ''); }).join('');
  const pic = (k, w) => THUMB[k] ? `<img src="${THUMB[k]}" alt="">` : window.Bottles.render(k, { top: '#ffffff', mid: '#ffffff', base: '#ffffff', empty: true, name: ' ', sub: ' ', width: w });
  $('#shapes').innerHTML = SHAPES.map(([k, n]) => btn(`data-d="${k}"`, k === st.shape, pic(k, 44) + n)).join('');
  $('#shapePic').innerHTML = pic(st.shape, 24); $('#shapeNow').textContent = SHAPES.find(x => x[0] === st.shape)[1];
  const few = K.reduce((s, k) => s + st[k].length, 0) < 2;
  $('#brew').disabled = few; $('#brew').textContent = few ? (K.some(k => st[k].length) ? 'Chọn thêm một nguyên liệu' : 'Chọn mùi để bắt đầu') : 'Điều chế';
  paint();
}
function applyStyles(ids, extra = []){
  st.styles = ids.slice(0, 2);
  K.forEach(k => { const own = extra.filter(i => ALL[i].k === k), from = [];
    const lists = st.styles.map(s => STYLES.find(x => x.id === s).p[k]);
    for (let i = 0; i < 3; i++) lists.forEach(l => l[i] && from.push(l[i]));
    st[k] = [...new Set([...own, ...from])].slice(0, MAX); });
}
const keep = (box, sel) => { const a = document.activeElement, d = a && box.contains(a) && [...a.attributes].find(x => x.name.startsWith('data-')); draw(); if (d) box.querySelector(`[${d.name}="${d.value}"]`)?.focus(); };
$('#styles').onclick = e => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.s; applyStyles(st.styles.includes(id) ? st.styles.filter(x => x !== id) : [...st.styles, id].slice(-2)); keep($('#styles')); };
$('#tiers').onclick = e => { const b = e.target.closest('button'); if (b) { st.tier = b.dataset.k; keep($('#tiers')); } };
$('#notes').onclick = e => { const b = e.target.closest('button'); if (!b) return; const l = st[st.tier], id = b.dataset.n; st[st.tier] = l.includes(id) ? l.filter(x => x !== id) : [...l, id].slice(0, MAX); st.styles = []; keep($('#notes')); };
$('#shapes').onclick = e => { const b = e.target.closest('button'); if (b) { st.shape = +b.dataset.d; keep($('#shapes')); } };
const setName = () => { gl?.setName(st.name || 'Tên của bạn'); };
$('#uname').value = st.name;
$('#uname').oninput = e => { st.name = e.target.value.trim(); try { if (!guest) localStorage.setItem('ph_name', JSON.stringify(st.name)); } catch (x) {} setName(); gl ? gl.paint() : paint(); };

/* đọc câu tả mùi: nhận từ khoá ngay trên máy, chưa dùng AI */
const WORDS = { ngotngao: 'ngọt|dễ thương|bánh|kẹo', tretrung: 'trẻ|năng động|đi học|học sinh|sinh viên|vui', lichlam: 'lịch lãm|công sở|đi làm|văn phòng|sang trọng|thanh lịch|họp', quyenru: 'quyến rũ|hẹn hò|gợi cảm|buổi tối|đi tiệc|nồng nàn', tuoimat: 'tươi|mát|mùa hè|đi biển|thể thao|sảng khoái', sachse: 'sạch|xà phòng|nhẹ nhàng|dịu|tinh tế', amap: 'ấm|mùa đông|mùa lạnh|gia vị', bian: 'bí ẩn|khói|huyền bí|cá tính|trầm|mạnh mẽ' };
const NOTE_WORDS = { bergamot: 'bergamot', chanh: 'chanh|bưởi', quyt: 'quýt|cam ngọt', le: 'quả lê|trái lê|mùi lê', lyden: 'lý chua|dâu|berry', dao: 'đào|quả mơ|trái mơ', tieuhong: 'tiêu hồng', bacha: 'bạc hà', bien: 'biển', hong: 'hoa hồng', nhai: 'nhài|lài', hoacam: 'hoa cam|neroli', maudon: 'mẫu đơn', freesia: 'freesia|lan nam phi', hue: 'hoa huệ', dienvi: 'diên vĩ|iris', oaihuong: 'oải hương|lavender', xothom: 'xô thơm|thảo mộc', giavi: 'quế|đậu khấu', nhuhuong: 'nhũ hương|khói', vani: 'vani|caramel', tonka: 'tonka', xahuong: 'xạ hương|musk', danhuong: 'đàn hương|gỗ', tuyettung: 'tuyết tùng', hoachuong: 'hoắc hương|patchouli', hophach: 'hổ phách|amber', huongbai: 'hương bài|vetiver|rêu sồi', thuocla: 'thuốc lá|da thuộc' };
function read(text){
  const t = ' ' + text.toLowerCase().normalize('NFC').replace(/[.,;!?]/g, ' , ').replace(/\s+/g, ' ') + ' ';
  const find = map => { const yes = [], no = []; for (const id in map) for (const w of map[id].split('|')) { const i = t.indexOf(' ' + w.normalize('NFC') + ' '); if (i < 0) continue;
    (/(không|đừng|ghét|chẳng)( \S+){0,2}$/.test(t.slice(0, i)) ? no : yes).push([i, id]); break; } return { yes: yes.sort((a, b) => a[0] - b[0]).map(x => x[1]), no: no.map(x => x[1]) }; };
  const s = find(WORDS), n = find(NOTE_WORDS);
  return { styles: s.yes.filter(x => !s.no.includes(x)).slice(0, 2), notes: n.yes, no: n.no };
}
$('#ask').onsubmit = e => {
  e.preventDefault(); const q = $('#q').value.trim(); if (!q) { $('#q').focus(); return; }
  const r = read(q);
  if (!r.styles.length && !r.notes.length) { $('#say').textContent = 'Chưa nhận ra mùi nào trong câu này. Thử nói tên mùi hoặc dịp dùng: vani, hoa hồng, đi làm, mùa hè.'; return; }
  applyStyles(r.styles, r.notes); K.forEach(k => { st[k] = st[k].filter(i => !r.no.includes(i)); });
  const got = [...r.styles.map(i => STYLES.find(s => s.id === i).name.toLowerCase()), ...r.notes.map(i => short(i).toLowerCase())];
  $('#say').textContent = `Đã chọn theo: ${got.join(', ')}. Bạn có thể chỉnh lại ở phần Nguyên liệu.`; draw();
};

/* xuất ảnh chai: bài đăng 1080×1350, story 1080×1920 */
const SITE = 'tiboworld.com/phahuong', SIZE = { post: [1080, 1350], story: [1080, 1920] };
let fmt = 'post', shotURL = '', shotBlob = null, shotRun = 0;
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function base(w, h){
  await ready3d;
  if (gl) { gl.setName(st.name || 'Pha Hương'); const c = gl.capture(w, h); setName(); return c; }
  const c = document.createElement('canvas'), x = c.getContext('2d'), bg = await picture('assets/rung-mo.jpg'), k = Math.max(w / bg.width, h / bg.height);
  c.width = w; c.height = h; x.drawImage(bg, (w - bg.width * k) / 2, (h - bg.height * k) / 2, bg.width * k, bg.height * k);
  let svg = $('#flat svg').outerHTML; if (!svg.includes('xmlns=')) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const b = await picture('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), bh = h * .5, bw = bh * b.width / b.height; x.drawImage(b, (w - bw) / 2, h * .27, bw, bh); return c;
}
async function makeShot(){
  const run = ++shotRun, [w, h] = SIZE[fmt], story = fmt === 'story'; await document.fonts?.ready;
  const c = await base(w, h), x = c.getContext('2d'), serif = '"Noto Serif Display",Georgia,serif', sans = '"Be Vietnam Pro",sans-serif';
  const shade = (y0, y1, a, b) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(13,26,17,${a})`); g.addColorStop(1, `rgba(13,26,17,${b})`); x.fillStyle = g; x.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0)); };
  shade(0, h * .32, .62, 0); shade(h * .66, h, 0, .86);
  x.fillStyle = '#fff'; x.textAlign = 'center';
  const top = story ? 210 : 92;
  x.font = `500 36px ${sans}`; x.fillText(st.name ? `Chai hương của ${st.name}` : 'Chai hương của tôi', w / 2, top);
  let s = 92; do { x.font = `500 ${s}px ${serif}`; s -= 4; } while (x.measureText($('#rname').textContent).width > w - 130 && s > 40);
  x.fillText($('#rname').textContent, w / 2, top + 108);
  const y = h - (story ? 420 : 236), cw = (w - 120) / 3;
  K.forEach((k, i) => {
    const cx = 60 + cw * (i + .5); x.font = `600 30px ${sans}`; x.fillText(TIERS[k].name, cx, y); x.font = `400 27px ${sans}`;
    const lines = []; st[k].forEach(id => { let l = ''; short(id).split(' ').forEach(t => { if (l && x.measureText(l + ' ' + t).width > cw - 24) { lines.push(l); l = t; } else l = l ? l + ' ' + t : t; }); lines.push(l); });
    (lines.length ? lines : ['Không dùng']).slice(0, 4).forEach((l, j) => x.fillText(l, cx, y + 42 + j * 35));
  });
  x.textAlign = 'right'; x.font = `400 23px ${sans}`; x.fillStyle = '#ffffffd9'; x.fillText('Tạo bởi ' + SITE, w - 40, h - (story ? 150 : 30));
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); if (run !== shotRun) return;
  shotBlob = blob; if (shotURL) URL.revokeObjectURL(shotURL); shotURL = URL.createObjectURL(blob); $('#shot').src = shotURL; $('#saveSay').textContent = '';
}
const shoot = () => makeShot().catch(e => { console.warn(e); $('#saveSay').textContent = 'Chưa tạo được ảnh. Đóng khung này rồi thử lại.'; });
$('#share').onclick = () => { Track.event('share_open'); $('#linkSay2').textContent = ''; $('#sname').value = st.name; $('#sheet').showModal(); shoot(); };
$('#shut').onclick = () => $('#sheet').close();
$('#sheet').onclick = e => { if (e.target === $('#sheet')) $('#sheet').close(); };
$('#fmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; fmt = b.dataset.f; for (const o of $('#fmt').children) o.setAttribute('aria-pressed', o === b); shoot(); };
let typing = 0;
$('#sname').oninput = e => { $('#uname').value = e.target.value; $('#uname').oninput(e); $('#owner').textContent = st.name ? `Chai hương của ${st.name}` : ''; setHash(recipeHash()); clearTimeout(typing); typing = setTimeout(shoot, 350); };
$('#save').onclick = async () => {
  if (!shotBlob) return;
  const file = `pha-huong-${(st.name || 'cua-toi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${fmt}.png`;
  const a = document.createElement('a'); a.href = shotURL; a.download = file; document.body.append(a); a.click(); a.remove(); Track.event('share_download', { format: fmt });
};

/* chấm điểm: cùng công thức với web đang chạy */
const FAM = { tuoi: 'Tươi mát', hoa: 'Hoa cỏ', ngot: 'Ngọt', go: 'Gỗ', am: 'Ấm áp' }, FK = Object.keys(FAM);
const vec = l => { const v = { tuoi: 0, hoa: 0, ngot: 0, go: 0, am: 0 }; l.forEach(i => ALL[i] && v[ALL[i].fam]++); return v; };
function score(p){
  const L = { top: p.t, heart: p.h, base: p.ba }, all = [...p.t, ...p.h, ...p.ba], mine = K.flatMap(k => st[k]);
  let hit = 0; K.forEach(k => st[k].forEach(i => { hit += L[k].includes(i) ? 1 : all.includes(i) ? .6 : 0; }));
  const a = vec(mine), b = vec(all); let d = 0, x = 0, y = 0; FK.forEach(f => { d += a[f] * b[f]; x += a[f] ** 2; y += b[f] ** 2; });
  const n = hit / mine.length, f = x && y ? d / Math.sqrt(x * y) : 0;
  return Math.round(35 + 64 * (st.styles.length ? .55 * n + .25 * f + .2 * p.s.filter(s => st.styles.includes(s)).length / st.styles.length : .7 * n + .3 * f));
}
/* link chai đã pha: #r-<mẫu chai>-<đầu>-<giữa>-<cuối>-<phong cách>-<tên>, nguyên liệu ghi bằng một ký tự theo thứ tự trong data.js */
const PAGE = location.href.split('#')[0];
const pack = (list, ids) => ids.map(i => list.findIndex(x => x.id === i).toString(36)).join('');
const unpack = (list, t) => [...new Set([...t].map(c => list[parseInt(c, 36)]?.id).filter(Boolean))];
const recipeHash = () => ['#r', st.shape, ...K.map(k => pack(NOTES[k], st[k])), pack(STYLES, st.styles), [...new TextEncoder().encode(st.name)].map(b => b.toString(16).padStart(2, '0')).join('')].join('-');
function readHash(h){
  try {
    if (h.startsWith('#r=')) { /* link của web cũ vẫn mở được */
      const o = JSON.parse(decodeURIComponent(escape(atob(h.slice(3))))), ok = (l, a) => (Array.isArray(a) ? a : []).filter(i => l.some(x => x.id === i));
      return { shape: +o.d, top: ok(NOTES.top, o.t), heart: ok(NOTES.heart, o.h), base: ok(NOTES.base, o.b), styles: ok(STYLES, o.s), name: String(o.n || '') };
    }
    const m = /^#r-([1-4])-(\w*)-(\w*)-(\w*)-(\w*)-([0-9a-f]*)$/.exec(h); if (!m) return null;
    return { shape: +m[1], top: unpack(NOTES.top, m[2]), heart: unpack(NOTES.heart, m[3]), base: unpack(NOTES.base, m[4]), styles: unpack(STYLES, m[5]), name: new TextDecoder().decode(Uint8Array.from(m[6].match(/../g) || [], x => parseInt(x, 16))) };
  } catch (e) { return null; }
}
let guest = false; /* đang xem chai người khác gửi */
function openShared(){
  const r = readHash(location.hash); if (!r) return false;
  K.forEach(k => { st[k] = r[k].slice(0, MAX); }); if (K.reduce((s, k) => s + st[k].length, 0) < 2) return false;
  st.styles = r.styles.slice(0, 2); st.shape = r.shape >= 1 && r.shape <= 4 ? r.shape : 3; st.name = r.name.slice(0, 18);
  guest = true; setName(); result(); view(true); gl?.setLevel(1); $('#brew').textContent = 'Pha chai của bạn'; return true;
}
async function copyLink(btn, out){
  const url = PAGE + recipeHash();
  try { await navigator.clipboard.writeText(url); Track.event('copy_link'); out.textContent = ''; const old = btn.dataset.t ||= btn.textContent; btn.style.minWidth = btn.offsetWidth + 'px'; btn.textContent = 'Đã sao chép'; setTimeout(() => { btn.textContent = old; }, 2200); }
  catch (e) { out.textContent = 'Chưa sao chép được. Bạn chọn và chép link này: ' + url; out.scrollIntoView({ block: 'center' }); }
}
$('#copy').onclick = () => copyLink($('#copy'), $('#linkSay')); $('#copy2').onclick = () => copyLink($('#copy2'), $('#linkSay2'));
const setHash = h => { try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) {} };
function result(){
  $('#owner').textContent = st.name ? `Chai hương của ${st.name}` : ''; $('#linkSay').textContent = $('#linkSay2').textContent = '';
  const mine = K.flatMap(k => st[k]), v = vec(mine), top = FK.reduce((a, b) => v[b] > v[a] ? b : a), mx = Math.max(...Object.values(v));
  $('#rname').textContent = { tuoi: 'Bình minh', hoa: 'Khu vườn', ngot: 'Giấc mơ', go: 'Khu rừng', am: 'Đêm' }[top] + ' ' + short(st.heart[0] || st.base[0] || st.top[0]);
  const low = k => st[k].map(i => short(i).toLowerCase()).join(', ');
  $('#rdesc').textContent = [st.top.length && `Mở đầu bằng ${low('top')}.`, st.heart.length && `Sau đó là ${low('heart')}.`, st.base.length && `Đọng lại trên da: ${low('base')}.`].filter(Boolean).join(' ');
  $('#bars').innerHTML = FK.map(f => `<div>${FAM[f]}<i style="width:${v[f] / mx * 100}%"></i></div>`).join('');
  hero = null; room = 4; Track.event('suggest', { ...recipe(), results: suggest() });
}
const recipe = () => ({ styles: st.styles.join(','), top: st.top.join(','), heart: st.heart.join(','), base: st.base.join(','), design: st.shape, gender: sex });
/* chai thật gần giống: một chai nổi bật kèm lý do giống, các chai còn lại bấm vào để so */
const SEX = { all: 'Tất cả', nu: 'Nữ', nam: 'Nam', unisex: 'Unisex' };
const SHOP = {
  tiktok: ['TikTok Shop', q => 'https://www.tiktok.com/search?q=' + q],
  shopee: ['Shopee', q => 'https://shopee.vn/search?keyword=' + q],
  lazada: ['Lazada', q => 'https://www.lazada.vn/catalog/?q=' + q] };
const STORES = [[/namperfume\./i, 'namperfume'], [/orchard\.vn/i, 'Orchard'], [/thegioinuochoa\./i, 'Thế Giới Nước Hoa']];
const web = u => /^https:\/\//i.test(u || '') ? u : '';
const storeOf = p => web(p.url) && (STORES.find(([re]) => re.test(p.url))?.[1] || new URL(p.url).hostname.replace(/^www\./, ''));
const slug = p => `${p.b} ${p.n}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
const ORDER = (C.SHOP_ORDER || Object.keys(SHOP)).filter(k => SHOP[k]);
const shopsOf = p => ORDER.map(k => ({ k, name: SHOP[k][0], own: !!web(p[k]), url: web(p[k]) || SHOP[k][1](encodeURIComponent(`nước hoa ${p.b} ${p.n}`)) }));
const drawn = (p, w) => { const all = [...p.t, ...p.h, ...p.ba], c = l => hex(rich(colorOf(l.length ? l : all), 1.2)); return window.Bottles.render(st.shape, { top: c(p.t), mid: c(p.h), base: c(p.ba), name: p.b, sub: p.n.toUpperCase(), width: w }) + '<em>Ảnh vẽ</em>'; };
const photo = (p, w) => p.img ? `<img src="${LOCAL.get(`${p.b} ${p.n}`) === p.img ? `assets/chai/${slug(p)}.webp` : esc(web(p.img))}" alt="" width="280" height="280" loading="lazy" referrerpolicy="no-referrer">` : drawn(p, w);
let sex = 'all', hero = null, room = 4;
function suggest(){
  const list = PERFUMES.filter(p => sex === 'all' || p.g === sex).map(p => [score(p), p]).sort((a, b) => b[0] - a[0]);
  const [s, p] = list.find(x => x[1] === hero) || list[0], first = p === list[0][1]; hero = p;
  $('#sex').innerHTML = Object.keys(SEX).map(k => btn(`data-g="${k}"`, k === sex, SEX[k])).join('');
  const mine = K.flatMap(k => st[k]), theirs = [...new Set([...p.t, ...p.h, ...p.ba])], same = mine.filter(i => theirs.includes(i)), extra = theirs.filter(i => !mine.includes(i));
  const dot = i => `<li><i style="background-color:${ALL[i].c};background-image:url(assets/nl/${i}.webp)"></i>${esc(short(i))}</li>`;
  const shops = shopsOf(p), main = shops[0], store = storeOf(p), full = esc(`${p.b} ${p.n}`);
  $('#best').innerHTML = `
    <div class="niche"><p class="pct"><b>${s}%</b> giống${first ? ' nhất' : ''}</p>${photo(p, 150)}</div>
    <div class="who"><span>${esc(p.b)}</span><h3>${esc(p.n)}</h3><span>${SEX[p.g] || 'Unisex'}${p.tier === 'niche' ? ', dòng niche' : ''}</span></div>
    ${same.length ? `<h4>${same.length} trong ${mine.length} nguyên liệu của bạn có trong chai này</h4><ul class="dots">${same.map(dot).join('')}</ul>` : '<h4>Cùng nhóm mùi với chai của bạn</h4>'}
    ${extra.length ? `<p class="plus">Chai này có thêm ${extra.map(i => short(i).toLowerCase()).join(', ')}.</p>` : ''}
    ${p.gia || p.price ? `<p class="cost"><b>${esc(p.gia || p.price)}</b> <span>${p.gia ? `Giá tham khảo${store ? ' tại ' + esc(store) : ''}${p.ngay ? ', ' + esc(p.ngay) : ''}` : 'Tầm giá tham khảo'}</span></p>` : ''}
    <a class="buy ${main.k}" data-shop="${main.k}" data-name="${full}" href="${esc(main.url)}" target="_blank" rel="noopener sponsored" aria-label="${main.own ? 'Mua' : 'Tìm'} ${full} trên ${main.name}">${main.own ? 'Mua' : 'Tìm mua'} trên ${main.name}</a>
    <div class="shops">${store ? `<a class="store" data-shop="${esc(store)}" data-name="${full}" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Xem ${full} tại ${esc(store)}">${esc(store)}</a>` : ''}${shops.slice(1).map(x => `<a class="${x.k}" data-shop="${x.k}" data-name="${full}" href="${esc(x.url)}" target="_blank" rel="noopener sponsored" aria-label="Tìm ${full} trên ${x.name}">${x.name}</a>`).join('')}</div>`;
  const rest = list.filter(x => x[1] !== p);
  $('#moreT').textContent = first ? 'Gần giống tiếp theo' : 'Các chai khác'; $('#more').hidden = rest.length <= room || room >= 12;
  $('#matches').innerHTML = rest.slice(0, room).map(([s, p]) => { const m = shopsOf(p)[0], full = esc(`${p.b} ${p.n}`);
    return `<li><button type="button" data-p="${slug(p)}" aria-label="So chai ${full}, giống ${s}%"><span class="niche"><span class="pct"><b>${s}%</b></span>${photo(p, 84)}</span><span class="brand">${esc(p.b)}</span><b>${esc(p.n)}</b><span class="cash">${esc(p.gia || p.price || '')}</span></button><a class="buy ${m.k}" data-shop="${m.k}" data-name="${full}" href="${esc(m.url)}" target="_blank" rel="noopener sponsored" aria-label="${m.own ? 'Mua' : 'Tìm'} ${full} trên ${m.name}">${m.own ? 'Mua' : 'Tìm mua'}</a></li>`; }).join('');
  return list.slice(0, 6).map(([s, p]) => `${p.b} ${p.n} (${s})`).join(' | ');
}
$('#result').addEventListener('click', e => { const a = e.target.closest('a[data-shop]'); if (a) Track.event('buy_click', { perfume: a.dataset.name, shop: a.dataset.shop }); });
$('#sex').onclick = e => { const b = e.target.closest('button'); if (!b) return; sex = b.dataset.g; hero = null; room = 4; Track.event('suggest', { ...recipe(), results: suggest() }); $(`#sex [data-g=${sex}]`).focus({ preventScroll: true }); };
$('#more').onclick = () => { const n = room; room += 4; suggest(); $(`#matches li:nth-child(${n + 1}) button`)?.focus({ preventScroll: true }); };
$('#matches').onclick = e => { const b = e.target.closest('button'); if (!b) return; hero = PERFUMES.find(p => slug(p) === b.dataset.p); suggest(); Track.event('view', { perfume: `${hero.b} ${hero.n}` }); $('#best').focus({ preventScroll: true }); $('#best').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); };
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG' || !i.closest('.niche')) return; const b = i.closest('[data-p]'), p = b ? PERFUMES.find(x => slug(x) === b.dataset.p) : hero; i.insertAdjacentHTML('afterend', drawn(p, b ? 84 : 150)); i.remove(); }, true);
const view = r => { $('#mixer').hidden = r; $('#result').hidden = !r; document.body.classList.toggle('done', r); $('#brew').textContent = r ? 'Pha chai khác' : 'Điều chế'; $('#panel').scrollTop = 0; draw(); if (r) $('#brew').textContent = 'Pha chai khác'; };
$('#edit').onclick = () => { setHash(''); view(false); $('#styles button').focus({ preventScroll: true }); };
$('#brew').onclick = async () => {
  if (!$('#result').hidden) { K.forEach(k => { st[k] = []; }); st.styles = []; if (guest) { guest = false; try { st.name = JSON.parse(localStorage.getItem('ph_name')) || ''; } catch (e) { st.name = ''; } $('#uname').value = st.name; setName(); } setHash(''); $('#q').value = $('#say').textContent = ''; view(false); return; }
  const one = k => st[k].length ? short(st[k][0]).toLowerCase() : 'một chút hương nền', b = $('#brew');
  Track.event('brew', recipe());
  if (innerWidth <= 820) scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  const done = () => { document.body.classList.remove('brewing'); b.disabled = false; result(); view(true); setHash(recipeHash()); $('#rname').focus({ preventScroll: true }); };
  const busy = () => { document.body.classList.add('brewing'); b.disabled = true; b.textContent = 'Đang điều chế'; };
  if (!gl && !no3d()) { busy(); $('#step').textContent = 'Đang chuẩn bị chai'; await Promise.race([ready3d, new Promise(r => setTimeout(r, 8000))]); }
  if (!gl) { done(); return; }
  busy();
  gl.brew({ step: i => { $('#step').textContent = ['Mở nắp', `Thêm hương cuối: ${one('base')}`, `Thêm hương giữa: ${one('heart')}`, `Thêm hương đầu: ${one('top')}`, 'Tìm chai thật gần giống nhất'][i]; }, done });
};

async function load3d(){
  await new Promise(r => setTimeout(r, 50)); /* để trình duyệt vẽ xong phần nút trước */
  try {
    import('../vendor/three.core.min.js').catch(() => {}); /* tải song song cho nhanh */
    const { createScene } = await import('./scene.js' + new URL(import.meta.url).search);
    const scene = createScene($('#gl'), $('#stage'), { still });
    ORB = scene.orbs(STYLES.map(s => K.map(k => tone(s.p[k])))); THUMB = scene.thumbs([3, 1, 2, 4]);
    gl = scene;
    $('#tags').hidden = $('#drag').hidden = false;
    const b = $('#brew'), label = b.textContent, off = b.disabled;
    setName(); keep($('#mixer'));
    if (!$('#result').hidden) { gl.setLevel(1); b.textContent = label; b.disabled = off; }
    gl.start();
    document.fonts?.load('600 100px "Noto Serif Display"', 'ế').then(() => document.fonts.ready).then(() => { gl.refreshLabel(); gl.paint(); });
  } catch (e) { console.warn('Không mở được cảnh 3D, dùng chai vẽ sẵn', e); $('#flat').hidden = false; $('#gl').hidden = true; paint(); }
}

/* khách bắt đầu chọn mới tải sẵn ảnh các tầng còn lại, để đổi tầng không bị chớp */
$('#mixer').addEventListener('pointerdown', () => { for (const id in ALL) new Image().src = `assets/nl/${id}.webp`; }, { once: true });
draw();
addEventListener('hashchange', openShared);
openShared();
const ready3d = load3d();

/* đọc danh sách chai từ Google Sheet, cột ghi trong apps-script/HUONG-DAN.md */
function parseCSV(text){
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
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
  const url = C.SHEET_CSV_URL || (C.APPS_SCRIPT_URL ? C.APPS_SCRIPT_URL + (C.APPS_SCRIPT_URL.includes('?') ? '&' : '?') + 'list=1' : ''), KEY = 'ph_sheet_cache';
  if (!url) return;
  const use = list => { PERFUMES = list; if (!$('#result').hidden) { hero = hero && list.find(p => slug(p) === slug(hero)); suggest(); } };
  try { const c = JSON.parse(localStorage.getItem(KEY)); if (c && Date.now() - c.at < 30 * 60 * 1000 && c.list.length) use(c.list); } catch (e) {}
  try {
    const res = await fetch(url, { cache: 'no-store' }); if (!res.ok) return;
    const list = sheetToPerfumes(parseCSV(await res.text())); if (!list.length) return;
    use(list); try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list })); } catch (e) {}
  } catch (e) { console.warn('Chưa đọc được danh sách chai từ Sheet, dùng danh sách có sẵn', e); }
}
Track.event('visit', { hash: guest ? 'recipe' : '' });
loadSheet();
