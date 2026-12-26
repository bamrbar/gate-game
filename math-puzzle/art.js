// All drawings for The Dreaming Grove, as SVG strings. Original characters: Juni (yellow raincoat) and Moss (green, leafy).
(() => {
  const K = '#2b2350', S = `stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const worlds = [
    { sky: ['#7fcaf7', '#e3f7ff'], hills: ['#a5dc9b', '#6fc07a', '#3f9560'], leaf: '#58b96c', leaf2: '#8ddc7f', trunk: '#8a5f47', fx: 'rain' },
    { sky: ['#4a4aa8', '#ffb48a'], hills: ['#8a6cc0', '#6450a3', '#463a80'], leaf: '#ffc64d', leaf2: '#ffe08f', trunk: '#f3ead9', fx: 'fly' },
    { sky: ['#ffc56b', '#fff0c9'], hills: ['#e8b05c', '#cf8641', '#9a5a2e'], leaf: '#e8743b', leaf2: '#ffa958', trunk: '#7d4a30', fx: 'leaf' },
    { sky: ['#86d8f0', '#f0fdff'], hills: ['#d5f4fa', '#a4def0', '#69b7d8'], leaf: '#3fa9b8', leaf2: '#9beaf0', trunk: '#6b6fa8', fx: 'snow' },
    { sky: ['#1f1c5c', '#8a63cf'], hills: ['#5a4bab', '#423791', '#2b2569'], leaf: '#4d7bd8', leaf2: '#86a8ff', trunk: '#5b3f79', fx: 'star' }];

  const world = i => {
    const w = worlds[i], id = 'sky' + i;
    let fx = '';
    for (let k = 0; k < 26; k++) {
      const x = (k * 397) % 1600, y = (k * 211) % 620, d = -(k * 0.37) % 6;
      if (w.fx === 'rain') fx += `<path class="fall" style="animation-delay:${d}s;animation-duration:1.6s" d="M${x} ${y - 300}v26" stroke="#4aa3e8" stroke-width="6" stroke-linecap="round"/>`;
      if (w.fx === 'snow') fx += `<circle class="fall" style="animation-delay:${d}s;animation-duration:9s" cx="${x}" cy="${y - 300}" r="${5 + k % 5}" fill="#fff"/>`;
      if (w.fx === 'leaf') fx += `<path class="fall" style="animation-delay:${d}s;animation-duration:8s" d="M${x} ${y - 300}q18 -16 30 4q-18 14 -30 -4" fill="#e8743b"/>`;
      if (w.fx === 'fly') fx += `<circle class="blink" style="animation-delay:${d}s" cx="${x}" cy="${y + 200}" r="7" fill="#fff3a6"/>`;
      if (w.fx === 'star') fx += `<path class="blink" style="animation-delay:${d}s" transform="translate(${x} ${y * 0.8}) scale(${0.6 + (k % 4) * 0.25})" d="M0 -16L4 -4L16 0L4 4L0 16L-4 4L-16 0L-4 -4Z" fill="#fff3a6"/>`;
    }
    const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-40" width="18" height="60" fill="${w.trunk}"/><circle cy="-80" r="52" fill="${c}"/><circle cx="-30" cy="-54" r="34" fill="${c}"/><circle cx="30" cy="-54" r="34" fill="${c}"/></g>`;
    const orb = w.fx === 'star' || w.fx === 'fly' ? `<circle cx="1270" cy="170" r="84" fill="#fff4cf"/><circle cx="1240" cy="150" r="14" fill="#efdca4"/><circle cx="1296" cy="200" r="20" fill="#efdca4"/>` : `<circle cx="1270" cy="170" r="84" fill="#fff2a8"/>`;
    const cloud = (x, y, s, d) => `<g class="drift" style="animation-delay:${d}s"><path transform="translate(${x} ${y}) scale(${s})" d="M-90 30a34 34 0 0 1 10 -66a52 52 0 0 1 98 -14a40 40 0 0 1 62 40a24 24 0 0 1 -6 40z" fill="#fff" opacity="${w.fx === 'star' ? 0.25 : 0.8}"/></g>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${w.sky[0]}"/><stop offset="1" stop-color="${w.sky[1]}"/></linearGradient></defs>
      <rect width="1600" height="1000" fill="url(#${id})"/>${orb}${cloud(320, 170, 1.3, 0)}${cloud(820, 110, 0.9, -8)}${cloud(1450, 330, 1.1, -14)}
      <path d="M0 640Q260 500 560 620T1120 590T1600 620V1000H0Z" fill="${w.hills[0]}"/>${[90, 300, 520, 980, 1180, 1500].map((x, k) => tree(x, 610 + (k % 3) * 14, 0.8, w.hills[1])).join('')}
      <path d="M0 770Q340 640 760 750T1600 720V1000H0Z" fill="${w.hills[1]}"/>${[40, 250, 640, 1080, 1330, 1560].map((x, k) => tree(x, 760 + (k % 2) * 20, 1.15, w.hills[2])).join('')}
      <path d="M0 880Q420 800 860 870T1600 850V1000H0Z" fill="${w.hills[2]}"/>${fx}</svg>`;
  };

  // A big tree with a sleeping face; .won on any parent opens its eyes.
  const tree = i => {
    const w = worlds[i];
    const back = [
      `<path d="M200 40C90 30 20 110 34 220C40 330 26 380 50 430C70 400 72 350 84 320C90 380 92 410 112 440C124 390 122 340 136 300H264C278 340 276 390 288 440C308 410 310 380 316 320C328 350 330 400 350 430C374 380 360 330 366 220C380 110 310 30 200 40Z" fill="${w.leaf}" ${S}/><path d="M90 130Q120 80 180 80M230 78Q290 84 312 130" stroke="${w.leaf2}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
      `<g fill="${w.leaf}" ${S}><circle cx="110" cy="170" r="78"/><circle cx="290" cy="170" r="78"/><circle cx="200" cy="110" r="92"/><circle cx="200" cy="210" r="86"/></g><path d="M140 80Q170 50 216 52" stroke="${w.leaf2}" stroke-width="14" fill="none" stroke-linecap="round"/>` + [[80, 260], [320, 260], [150, 300]].map(([x, y]) => `<path d="M${x} ${y - 30}v18" ${S}/><rect x="${x - 17}" y="${y - 12}" width="34" height="42" rx="10" fill="#fff3a6" ${S}/>`).join(''),
      `<g fill="${w.leaf}" ${S}><circle cx="86" cy="200" r="70"/><circle cx="314" cy="200" r="70"/><circle cx="140" cy="110" r="78"/><circle cx="262" cy="110" r="78"/><circle cx="200" cy="200" r="96"/></g><g class="spin" style="transform-origin:286px 150px">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<rect x="277" y="98" width="18" height="22" fill="#ffd45e" ${S} transform="rotate(${k * 45} 286 150)"/>`).join('')}<circle cx="286" cy="150" r="36" fill="#ffd45e" ${S}/><circle cx="286" cy="150" r="12" fill="${K}"/></g>`,
      `<g fill="${w.leaf}" ${S}><path d="M200 20L290 150H110Z"/><path d="M200 90L330 250H70Z"/><path d="M200 180L366 350H34Z"/></g><path d="M200 44L176 84H224ZM150 184L128 214H170ZM262 184L240 214H284ZM110 296L84 326H134ZM298 296L276 326H326Z" fill="${w.leaf2}"/><path d="M200 -8l9 18l20 3l-15 14l4 20l-18 -10l-18 10l4 -20l-15 -14l20 -3z" fill="#ffd45e" stroke="${K}" stroke-width="4"/>`,
      `<g fill="${w.leaf}" ${S}><ellipse cx="200" cy="76" rx="90" ry="42"/><ellipse cx="110" cy="160" rx="100" ry="46"/><ellipse cx="300" cy="170" rx="92" ry="44"/><ellipse cx="200" cy="250" rx="160" ry="52"/></g>` + [[120, 150], [310, 160], [200, 70], [150, 246], [262, 256]].map(([x, y]) => `<path d="M${x} ${y - 20}L${x + 5} ${y - 5}L${x + 20} ${y}L${x + 5} ${y + 5}L${x} ${y + 20}L${x - 5} ${y + 5}L${x - 20} ${y}L${x - 5} ${y - 5}Z" fill="#ffe99a"/>`).join('')][i];
    const f = i === 1 ? '#fffaf0' : w.trunk, ink = i === 1 ? K : '#fff';
    return `<svg class="tree" viewBox="0 -16 400 596" aria-hidden="true"><path d="M140 300Q150 440 96 560Q140 548 160 566Q200 548 240 566Q262 548 306 560Q250 440 260 300Z" fill="${f}" ${S}/><g class="sway">${back}</g>
      <g transform="translate(200 410)"><ellipse rx="70" ry="60" fill="${f}"/>
      <g class="sleep" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"><path d="M-44 -4q14 14 28 0M16 -4q14 14 28 0M-8 30q8 6 16 0"/></g>
      <g class="awake"><circle cx="-28" cy="-6" r="19" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="28" cy="-6" r="19" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="-25" cy="-4" r="9" fill="${K}"/><circle cx="31" cy="-4" r="9" fill="${K}"/><path d="M-22 24Q0 54 22 24Z" fill="#e0457b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>
      <circle cx="-54" cy="18" r="10" fill="#ff8fab" opacity=".75"/><circle cx="54" cy="18" r="10" fill="#ff8fab" opacity=".75"/></g></svg>`;
  };

  const juni = `<svg class="juni" viewBox="0 0 220 310" aria-hidden="true"><g ${S}>
    <path d="M78 236v44M136 236v44" stroke-width="22" stroke="#3b4a8f"/><path d="M58 292q0 -24 32 -22v22zM122 292q0 -24 32 -22l6 22z" fill="#e0457b"/>
    <g class="arm"><path d="M150 168q34 10 40 -26" stroke-width="26" stroke="${K}" fill="none"/><path d="M150 168q34 10 40 -26" stroke-width="17" stroke="#ffc928" fill="none"/><path d="M192 116v16" /><rect x="176" y="70" width="32" height="42" rx="9" fill="#fff3a6"/><path d="M182 70q10 -18 20 0" fill="none"/></g>
    <path d="M66 140Q50 220 44 250H172Q164 210 148 140Z" fill="#ffc928"/><path d="M107 150v100" stroke-width="4"/><circle cx="118" cy="180" r="4" fill="${K}"/><circle cx="118" cy="212" r="4" fill="${K}"/>
    <path d="M62 160q-26 26 -18 52" stroke-width="26" stroke="${K}" fill="none"/><path d="M62 160q-26 26 -18 52" stroke-width="17" stroke="#ffc928" fill="none"/>
    <path d="M30 92Q24 12 108 10T186 92Q188 156 108 158T30 92Z" fill="#ffc928"/>
    <path d="M50 96Q50 34 108 34T166 96Q164 146 108 146T50 96Z" fill="#a9673f"/><path d="M50 96Q48 32 108 32T166 96Q150 62 116 58Q92 84 50 96Z" fill="#3a2434"/></g>
    <circle cx="84" cy="102" r="8" fill="${K}"/><circle cx="132" cy="102" r="8" fill="${K}"/><circle cx="87" cy="99" r="3" fill="#fff"/><circle cx="135" cy="99" r="3" fill="#fff"/><path d="M94 120q14 14 28 0" fill="none" ${S} stroke-width="4"/><circle cx="70" cy="118" r="8" fill="#ff7d6b" opacity=".6"/><circle cx="146" cy="118" r="8" fill="#ff7d6b" opacity=".6"/></svg>`;

  const moss = `<svg class="moss" viewBox="0 0 170 160" aria-hidden="true"><g ${S}><path d="M85 40V22" fill="none"/><path d="M85 24Q60 -2 44 16Q58 36 85 24ZM85 24Q108 0 126 14Q112 36 85 24Z" fill="#8ddc7f"/>
    <path d="M24 118q-16 -6 -14 10M146 118q16 -6 14 10" fill="none" stroke-width="8"/><path d="M58 148v6M112 148v6" stroke-width="10"/>
    <path d="M85 36q14 -8 22 4q18 -2 22 14q18 6 14 24q14 14 2 30q4 20 -16 26q-8 16 -26 10q-18 12 -36 0q-18 6 -26 -10q-20 -6 -16 -26q-12 -16 2 -30q-4 -18 14 -24q4 -16 22 -14q8 -12 22 -4z" fill="#5cbf6b"/></g>
    <g class="lids"><circle cx="62" cy="88" r="17" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="108" cy="88" r="17" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="65" cy="90" r="8" fill="${K}"/><circle cx="105" cy="90" r="8" fill="${K}"/></g><path d="M70 114q15 16 30 0z" fill="#e0457b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></svg>`;

  globalThis.Art = { world, tree, juni, moss };
})();
