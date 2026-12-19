/* Pha Hương · biểu tượng minh hoạ nguyên liệu (SVG 24×24, tô theo màu nguyên liệu) */
(function(){
  function shade(hex, k){
    const n = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
    return '#' + n.map(v => Math.max(0, Math.min(255, Math.round(v*k)))).map(v => v.toString(16).padStart(2,'0')).join('');
  }
  const SHAPES = {
    citrus:(c,d)=>`<circle cx="12" cy="12" r="9" fill="${c}" stroke="${d}" stroke-width="1.4"/><circle cx="12" cy="12" r="6.4" fill="#fff" opacity=".55"/>
      <g stroke="${d}" stroke-width="1" opacity=".8">${[0,45,90,135].map(a=>`<line x1="12" y1="5.8" x2="12" y2="18.2" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="1.3" fill="${d}"/>`,
    pear:(c,d)=>`<path d="M12 5c2 0 2.6 2.4 2.8 4 .2 1.6 3.4 2.8 3.4 6.2A6.2 6.2 0 0 1 5.8 15.2C5.8 11.8 9 10.6 9.2 9 9.4 7.4 10 5 12 5Z" fill="${c}" stroke="${d}" stroke-width="1.3"/>
      <path d="M12 5V2.6" stroke="#6b4c2c" stroke-width="1.4" stroke-linecap="round"/><path d="M12.4 3.6c1.6-1.4 3.4-1.2 4.2-.6-1 1.4-2.6 1.6-4.2.6Z" fill="#7fbf6a"/>`,
    berry:(c,d)=>`<circle cx="8.5" cy="14" r="4" fill="${c}" stroke="${d}" stroke-width="1.1"/><circle cx="15.5" cy="14.5" r="4" fill="${c}" stroke="${d}" stroke-width="1.1"/><circle cx="12" cy="9" r="4" fill="${c}" stroke="${d}" stroke-width="1.1"/>
      <circle cx="11" cy="8" r="1" fill="#fff" opacity=".6"/><path d="M12 5V2.5M12 3.5l2.5-1" stroke="#5f7a4a" stroke-width="1.2" stroke-linecap="round"/>`,
    peach:(c,d)=>`<circle cx="12" cy="13.5" r="7.5" fill="${c}" stroke="${d}" stroke-width="1.3"/><path d="M12 6.5c-1.4 2.4-1.4 9 0 14.4" stroke="${d}" stroke-width="1" fill="none" opacity=".7"/>
      <path d="M12.5 6.4c1.8-2.6 4.4-3 5.8-2.2-1.2 2.2-3.6 3-5.8 2.2Z" fill="#7fbf6a"/><circle cx="8.6" cy="11" r="1.6" fill="#fff" opacity=".45"/>`,
    pepper:(c,d)=>`${[[8,9],[15,8],[11.5,14],[17,15],[7,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.1" fill="${c}" stroke="${d}" stroke-width="1"/><circle cx="${x-1}" cy="${y-1}" r=".8" fill="#fff" opacity=".6"/>`).join('')}`,
    leaf:(c,d)=>`<path d="M4.5 19.5C4 11 9 4.5 19.5 4.5 19.5 14 13.5 20 4.5 19.5Z" fill="${c}" stroke="${d}" stroke-width="1.3"/><path d="M5 19 16 8M9.5 14.5h3.6M12.5 11.5v-3" stroke="${d}" stroke-width="1" stroke-linecap="round" opacity=".8"/>`,
    wave:(c,d)=>`<path d="M2.5 10c2.4-2.4 4.6-2.4 7 0s4.6 2.4 7 0 3.6-1.6 5 0" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M2.5 15c2.4-2.4 4.6-2.4 7 0s4.6 2.4 7 0 3.6-1.6 5 0" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="5.5" r="1.4" fill="${c}"/>`,
    rose:(c,d)=>`<circle cx="12" cy="11" r="7.2" fill="${c}" stroke="${d}" stroke-width="1.2"/><path d="M12 7.2c2.4 0 3.8 1.6 3.8 3.6S14 14.4 12 14.4 8.6 13 8.6 11s1.6-2 3.4-2 2 1 2 2-1 1.6-2 1.6" fill="none" stroke="${d}" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M7 18.5c1.6-.2 3 .4 4 1.6-1.6.6-3.2.2-4-1.6ZM17 18.5c-1.6-.2-3 .4-4 1.6 1.6.6 3.2.2 4-1.6Z" fill="#7fbf6a"/>`,
    blossom:(c,d)=>`${[0,72,144,216,288].map(a=>`<ellipse cx="12" cy="6.6" rx="3.3" ry="4.6" fill="${c}" stroke="${d}" stroke-width="1" transform="rotate(${a} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2.4" fill="#f2c14e" stroke="#c9952e" stroke-width=".8"/>`,
    iris:(c,d)=>`<path d="M12 3c2 2.4 2.2 5.4 0 8-2.2-2.6-2-5.6 0-8Z" fill="${c}" stroke="${d}" stroke-width="1"/><path d="M12 11c-3 0-6.4-1-7.6-3.2 2.8-.8 6 .4 7.6 3.2ZM12 11c3 0 6.4-1 7.6-3.2-2.8-.8-6 .4-7.6 3.2Z" fill="${c}" stroke="${d}" stroke-width="1"/>
      <path d="M12 11v10" stroke="#5f7a4a" stroke-width="1.5"/><path d="M12 17c-2-.4-3.6-2-4-4 2 .2 3.6 1.6 4 4Z" fill="#7fbf6a"/>`,
    sprig:(c,d)=>`<path d="M12 22V6" stroke="#5f7a4a" stroke-width="1.4"/>${[4,7,10,13].map((y,i)=>`<ellipse cx="${i%2?13.6:10.4}" cy="${y}" rx="2.2" ry="1.6" fill="${c}" stroke="${d}" stroke-width=".8"/><ellipse cx="${i%2?10.4:13.6}" cy="${y+1.5}" rx="2.2" ry="1.6" fill="${c}" stroke="${d}" stroke-width=".8"/>`).join('')}`,
    star:(c,d)=>`${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="12" cy="6" rx="2" ry="4.4" fill="${c}" stroke="${d}" stroke-width=".9" transform="rotate(${a} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2" fill="${d}"/>`,
    smoke:(c,d)=>`<path d="M8 21c-2-2.6 2.6-4 .6-7S8 8.4 11 6.4" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/><path d="M13 21c-2-2.6 2.6-4 .6-7S13 8.4 16 6.4" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="4" r="1.3" fill="${c}"/>`,
    pod:(c,d)=>`<path d="M5 20C7 13 12 6 19 3.5 17.6 11 12.6 17.6 5 20Z" fill="#5a3a22" stroke="#3b2414" stroke-width="1"/><path d="M6.5 18.4C9 13.6 13 8.4 17.6 5.4" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M17 4c1.6-.4 3 .4 3.6 1.6-1.4.6-2.8.2-3.6-1.6Z" fill="${c}"/>`,
    bean:(c,d)=>`<ellipse cx="9" cy="12" rx="4.2" ry="7" fill="${c}" stroke="${d}" stroke-width="1.2" transform="rotate(-20 9 12)"/><ellipse cx="16" cy="12" rx="4.2" ry="7" fill="${c}" stroke="${d}" stroke-width="1.2" transform="rotate(20 16 12)"/>
      <path d="M9 6c-1 3-1 9 0 12M16 6c1 3 1 9 0 12" stroke="${d}" stroke-width=".9" fill="none" opacity=".7"/>`,
    cloud:(c,d)=>`<path d="M7 18h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8-1A4.5 4.5 0 0 0 7 18Z" fill="${c}" stroke="#b7aa9a" stroke-width="1.3"/><circle cx="9" cy="12" r="1" fill="#fff"/><circle cx="14" cy="10.5" r="1.3" fill="#fff"/>`,
    log:(c,d)=>`<rect x="3" y="8" width="15" height="9" rx="2" fill="${c}" stroke="${d}" stroke-width="1.2"/><ellipse cx="18" cy="12.5" rx="3" ry="4.5" fill="${shade(c,1.18)}" stroke="${d}" stroke-width="1.2"/>
      <ellipse cx="18" cy="12.5" rx="1.5" ry="2.4" fill="none" stroke="${d}" stroke-width=".9"/><path d="M6 11h6M8 14h7" stroke="${d}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`,
    gem:(c,d)=>`<path d="M7 4h10l4 6-9 11L3 10Z" fill="${c}" stroke="${d}" stroke-width="1.2"/><path d="M3 10h18M7 4l5 17 5-17M7 4l-1 6M17 4l1 6" stroke="${d}" stroke-width=".9" fill="none" opacity=".75"/><path d="M8 5.5l-2 4h4Z" fill="#fff" opacity=".45"/>`,
    grass:(c,d)=>`<path d="M5 21c0-6 1-10 3-14M10 21c0-7 .4-11 2-17M15 21c0-6-.6-9-2.4-13M19 21c0-5-1-8-3-11" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>
      <path d="M3 21h18" stroke="${d}" stroke-width="1.4" stroke-linecap="round"/>`,
  };
  window.noteIcon = function(note){
    const f = SHAPES[note.ic] || SHAPES.citrus;
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${f(note.c, shade(note.c, 0.62))}</svg>`;
  };
})();
