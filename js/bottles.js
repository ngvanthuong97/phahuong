/* Pha Hương · 4 mẫu chai nước hoa vẽ bằng SVG
   Bottles.render(design, {top, mid, base, name, sub, animate, width, empty})
   top/mid/base: mã màu hex của 3 tầng hương */
(function(){
  let seq = 0;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rr = (x,y,w,h,r) => `M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
  const circ = (cx,cy,r) => `M${cx-r} ${cy}A${r} ${r} 0 1 0 ${cx+r} ${cy}A${r} ${r} 0 1 0 ${cx-r} ${cy}Z`;
  function avg(hexes){
    let r=0,g=0,b=0; hexes.forEach(h=>{r+=parseInt(h.slice(1,3),16);g+=parseInt(h.slice(3,5),16);b+=parseInt(h.slice(5,7),16)});
    const k=hexes.length,f=v=>Math.round(v/k).toString(16).padStart(2,'0'); return '#'+f(r)+f(g)+f(b);
  }
  function subSize(t, base, maxW){ const n=[...t].length||1; return Math.min(base, +(maxW/(n*0.9)).toFixed(2)); }
  function nameSize(name, base){ const n=[...name].length; return n<=6?base:n<=10?base*0.82:n<=14?base*0.66:base*0.56; }

  const GOLD = id => `<linearGradient id="${id}gold" x1="0" x2="1"><stop offset="0" stop-color="#8a5a12"/><stop offset=".22" stop-color="#e9c46a"/><stop offset=".45" stop-color="#fff1c1"/><stop offset=".62" stop-color="#d4a23f"/><stop offset="1" stop-color="#7a4d0e"/></linearGradient>`;

  const DESIGNS = {
    /* 1. Vuông cổ điển: thân kính dày, nắp đen bóng viền vàng */
    1: {
      name:'Vuông cổ điển', desc:'Thân kính dày, đáy nặng, nắp đen bóng viền vàng. Sang trọng, kiểu chai hiệu.',
      outer: rr(46,118,148,206,18), inner: rr(58,130,124,176,10), top:130, bottom:306, floor:326,
      defs: id => GOLD(id)+`<linearGradient id="${id}cap" x1="0" x2="1"><stop offset="0" stop-color="#050307"/><stop offset=".3" stop-color="#3a3340"/><stop offset=".42" stop-color="#8d8494"/><stop offset=".55" stop-color="#2a2430"/><stop offset="1" stop-color="#050307"/></linearGradient>`,
      cap: id => `<rect x="98" y="102" width="44" height="20" rx="3" fill="#fff" opacity=".35" stroke="#fff" stroke-opacity=".6"/>
        <rect x="76" y="34" width="88" height="72" rx="7" fill="url(#${id}cap)"/>
        <rect x="76" y="34" width="88" height="10" rx="5" fill="#fff" opacity=".12"/>
        <rect x="74" y="94" width="92" height="12" rx="2" fill="url(#${id}gold)"/>`,
      label: (id,n,s) => `<rect x="74" y="206" width="92" height="54" rx="3" fill="#fbf6ec" opacity=".95"/>
        <rect x="78" y="210" width="84" height="46" rx="2" fill="none" stroke="#b8893a" stroke-width=".8"/>
        <text x="120" y="236" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-size="${nameSize(n,17)}" fill="#2a2233">${esc(n)}</text>
        <text x="120" y="250" text-anchor="middle" font-family="Be Vietnam Pro,Arial,sans-serif" font-size="${subSize(s,6.5,84)}" letter-spacing="1" fill="#7a6a5a">${esc(s)}</text>`
    },
    /* 2. Giọt sương: thân giọt nước, nắp gỗ tròn */
    2: {
      name:'Giọt sương', desc:'Thân bầu như giọt sương, nắp gỗ tròn vân tự nhiên. Mềm mại, hợp chất rừng của Tibo.',
      outer:'M120 112C152 112 206 196 206 244A86 86 0 0 1 34 244C34 196 88 112 120 112Z',
      inner:'M120 128C146 128 194 202 194 246A74 74 0 0 1 46 246C46 202 94 128 120 128Z', top:128, bottom:320, floor:332,
      defs: id => GOLD(id)+`<radialGradient id="${id}wood" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d9a877"/><stop offset=".55" stop-color="#9a6337"/><stop offset="1" stop-color="#4f2f17"/></radialGradient>`,
      cap: id => `<rect x="104" y="94" width="32" height="22" rx="3" fill="url(#${id}gold)"/>
        <circle cx="120" cy="62" r="36" fill="url(#${id}wood)"/>
        <g fill="none" stroke="#5a3519" stroke-opacity=".35" stroke-width="1.2">
          <ellipse cx="114" cy="64" rx="26" ry="8" transform="rotate(-12 114 64)"/><ellipse cx="116" cy="60" rx="16" ry="4.5" transform="rotate(-12 116 60)"/><ellipse cx="124" cy="74" rx="22" ry="5" transform="rotate(-10 124 74)"/></g>
        <ellipse cx="106" cy="46" rx="12" ry="6" fill="#fff" opacity=".22" transform="rotate(-25 106 46)"/>`,
      label: (id,n,s) => `<ellipse cx="120" cy="252" rx="50" ry="28" fill="#fbf6ec" opacity=".94"/>
        <ellipse cx="120" cy="252" rx="45" ry="24" fill="none" stroke="#9a6337" stroke-width=".8"/>
        <text x="120" y="254" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-style="italic" font-size="${nameSize(n,17)}" fill="#3b2a1a">${esc(n)}</text>
        <text x="120" y="266" text-anchor="middle" font-family="Be Vietnam Pro,Arial,sans-serif" font-size="${subSize(s,6,86)}" letter-spacing="1" fill="#7a6a5a">${esc(s)}</text>`
    },
    /* 3. Lăng trụ: thân cắt mặt như pha lê, nắp vàng nhiều mặt */
    3: {
      name:'Lăng trụ pha lê', desc:'Thân cắt nhiều mặt như pha lê, nắp vàng cao. Bắt sáng đẹp, nổi bật khi chụp ảnh.',
      outer:'M70 120L170 120L198 150L198 300L170 328L70 328L42 300L42 150Z',
      inner:'M76 132L164 132L186 155L186 296L164 316L76 316L54 296L54 155Z', top:132, bottom:316, floor:330,
      defs: id => GOLD(id),
      extra: id => `<path d="M42 150L70 120L70 328L42 300Z" fill="#fff" opacity=".16"/><path d="M198 150L170 120L170 328L198 300Z" fill="#000" opacity=".14"/>
        <path d="M70 120V328M170 120V328" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>`,
      cap: id => `<rect x="96" y="104" width="48" height="18" rx="2" fill="url(#${id}gold)" opacity=".9"/>
        <path d="M92 22L148 22L162 40L162 92L148 106L92 106L78 92L78 40Z" fill="url(#${id}gold)"/>
        <path d="M92 22L148 22L162 40L78 40Z" fill="#fff" opacity=".35"/><path d="M78 92L92 106L148 106L162 92Z" fill="#000" opacity=".2"/>
        <path d="M100 40V92M140 40V92" stroke="#fff" stroke-opacity=".4"/>`,
      label: (id,n,s) => `<rect x="84" y="200" width="72" height="62" fill="#1e1626" opacity=".82"/>
        <rect x="88" y="204" width="64" height="54" fill="none" stroke="url(#${id}gold)" stroke-width="1.2"/>
        <text x="120" y="234" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-size="${nameSize(n,15)}" fill="#f3d58a">${esc(n)}</text>
        <text x="120" y="248" text-anchor="middle" font-family="Be Vietnam Pro,Arial,sans-serif" font-size="${subSize(s,5.8,60)}" letter-spacing="1" fill="#d9c9a8">${esc(s)}</text>`
    },
    /* 4. Trăng tròn: thân tròn dẹt, nắp vàng kèm hai lá non như logo Tibo */
    4: {
      name:'Trăng tròn', desc:'Thân tròn như mặt trăng, nắp vàng với hai lá non giống logo Tibo. Dễ thương, dễ nhận ra.',
      outer: circ(120,228,96), inner: circ(120,228,84), top:144, bottom:312, floor:330,
      defs: id => GOLD(id),
      cap: id => `<rect x="106" y="114" width="28" height="22" rx="3" fill="#fff" opacity=".35" stroke="#fff" stroke-opacity=".6"/>
        <rect x="94" y="70" width="52" height="48" rx="10" fill="url(#${id}gold)"/>
        <rect x="94" y="70" width="52" height="9" rx="4.5" fill="#fff" opacity=".3"/>
        <path d="M94 112C78 112 64 102 60 88C76 88 90 96 94 112Z" fill="#7fd1ae"/>
        <path d="M146 104C162 104 176 94 180 80C164 80 150 88 146 104Z" fill="#a8e6c9"/>`,
      label: (id,n,s) => `<rect x="70" y="232" width="100" height="36" rx="18" fill="#fbf6ec" opacity=".94"/>
        <text x="120" y="252" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-size="${nameSize(n,16)}" fill="#1f3b2d">${esc(n)}</text>
        <text x="120" y="262" text-anchor="middle" font-family="Be Vietnam Pro,Arial,sans-serif" font-size="${subSize(s,5.6,92)}" letter-spacing="1" fill="#5d7a68">${esc(s)}</text>`
    }
  };

  function render(design, o){
    const d = DESIGNS[design] || DESIGNS[1];
    const id = 'bt' + (seq++);
    const top = o.top || '#ffffff', mid = o.mid || top, base = o.base || mid;
    const empty = !!o.empty;
    const name = (o.name || 'Tên của bạn').trim() || 'Tên của bạn';
    const sub = o.sub || 'EAU DE PARFUM';
    const glow = avg([top, mid, base]);
    const w = o.width || 200, h = Math.round(w * 340 / 240);
    const lvl = d.top + (d.bottom - d.top) * 0.06;  // mức chất lỏng: gần đầy
    const H = d.bottom - lvl;
    const op = empty ? 0.18 : 0.93;
    const y0 = d.bottom + 2;
    let anim = '';
    if (o.animate === 'steps') {        // đổ lần lượt: tầng cuối, giữa, đầu
      const y1 = d.bottom - H*0.36, y2 = d.bottom - H*0.68;
      anim = `<animate attributeName="y" dur="${o.dur||3.6}s" fill="freeze" values="${y0};${y0};${y1};${y1};${y2};${y2};${lvl};${lvl}" keyTimes="0;0.1;0.25;0.36;0.52;0.63;0.8;1"/>`;
    } else if (o.animate) {
      anim = `<animate attributeName="y" from="${y0}" to="${lvl}" dur="3.2s" fill="freeze"/>`;
    }
    const startY = o.animate ? y0 : lvl;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 240 340" role="img" aria-label="Chai nước hoa ${esc(name)}">
<defs>
  <clipPath id="${id}o"><path d="${d.outer}"/></clipPath>
  <clipPath id="${id}i"><path d="${d.inner}"/></clipPath>
  <clipPath id="${id}lv"><rect x="0" y="${startY}" width="240" height="400">${anim}</rect></clipPath>
  <linearGradient id="${id}liq" x1="0" x2="0" y1="${lvl}" y2="${d.bottom}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${top}" stop-opacity="${op}"/><stop offset=".27" stop-color="${top}" stop-opacity="${op}"/>
    <stop offset=".39" stop-color="${mid}" stop-opacity="${op}"/><stop offset=".6" stop-color="${mid}" stop-opacity="${op}"/>
    <stop offset=".72" stop-color="${base}" stop-opacity="${op}"/><stop offset="1" stop-color="${base}" stop-opacity="${op}"/>
  </linearGradient>
  <radialGradient id="${id}vig" cx=".5" cy=".45" r=".62"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
  <linearGradient id="${id}edge" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".12" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".88" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
  <linearGradient id="${id}topref" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="${id}b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="${id}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>
  ${d.defs(id)}
</defs>
<ellipse cx="120" cy="${d.floor+2}" rx="92" ry="9" fill="#000" opacity=".22" filter="url(#${id}b4)"/>
<ellipse cx="120" cy="${d.floor+4}" rx="70" ry="10" fill="${glow}" opacity="${empty?0:.45}" filter="url(#${id}b4)"/>
<path d="${d.outer}" fill="#ffffff" fill-opacity=".22"/>
<g clip-path="url(#${id}i)">
  <g clip-path="url(#${id}lv)">
    <rect x="0" y="${lvl}" width="240" height="${H+2}" fill="url(#${id}liq)"/>
  </g>
  <rect x="0" y="${startY}" width="240" height="2.2" fill="#fff" opacity="${empty?0:.55}">${anim}</rect>
  <path d="${d.inner}" fill="url(#${id}vig)"/>
</g>
<g clip-path="url(#${id}o)">
  <path d="${d.outer}" fill="url(#${id}edge)"/>
  <path d="${d.outer}" fill="url(#${id}topref)"/>
  ${d.extra ? d.extra(id) : ''}
</g>
${d.label(id, name, sub)}
<g clip-path="url(#${id}o)">
  <rect x="62" y="100" width="9" height="240" fill="#fff" opacity=".55" filter="url(#${id}b1)"/>
  <rect x="76" y="100" width="3" height="240" fill="#fff" opacity=".35"/>
  <rect x="172" y="100" width="5" height="240" fill="#fff" opacity=".28" filter="url(#${id}b1)"/>
</g>
<path d="${d.outer}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>
<path d="${d.outer}" fill="none" stroke="#2a2233" stroke-opacity=".18" stroke-width=".8"/>
${o.nocap ? '' : d.cap(id)}
${d.tag ? d.tag(id, name) : ''}
</svg>`;
  }

  window.Bottles = { render, DESIGNS, esc };
})();
