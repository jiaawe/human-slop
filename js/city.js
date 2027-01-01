/* The city: one giant comic page, 4 panels wide and 3 tall. Every panel is its own art style.
   Each scene returns { back, front }. "back" drifts slower than "front", which gives the depth.
   A panel is 1700 x 1500. The ground is at y = 1448. On a computer you see x 130-1570, y 600-1500 when standing still;
   the question covers the middle, so the good bits sit at the sides and the top. */
window.HS = window.HS || {};
(function (HS) {
  const K = '#120d1a', W = 1700, H = 1500, G = 1448;
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const P = (d, f, w = 8, k = K) => `<path d="${d}" fill="${f}" stroke="${k}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const F = (d, f, a = 1) => `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${a}"` : ''}/>`;
  const L = (d, w = 6, c = K, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${a}"` : ''}/>`;
  const C = (x, y, r, f, w = 0, k = K) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${k}" stroke-width="${w}"` : ''}/>`;
  const B = (x, y, w, h, f, a = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${a < 1 ? ` opacity="${a}"` : ''}/>`;
  const T = (x, y, s, t, f, font = 'Tektur', more = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" font-family="'${font}',Tektur,sans-serif" text-anchor="middle" ${more}>${t}</text>`;
  const at = (x, y, s, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
  let sd = 7; const seed = (n) => { sd = n; }, rr = (a = 1, b) => { sd = sd * 16807 % 2147483647; const v = sd / 2147483647; return b === undefined ? v * a : a + v * (b - a); }, ri = (a, b) => Math.floor(rr(a, b + 1));
  const ALL = (f) => B(-400, -400, W + 800, H + 800, f);
  const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const dots = (id, s, r, c) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`;
  const wins = (x, y, w, h, gx, gy, ww, wh, col) => { let s = ''; for (let b = y; b + wh < y + h; b += gy) for (let a = x; a + ww <= x + w; a += gx) { const c = col(); if (c) s += `M${a} ${b}h${ww}v${wh}h-${ww}Z`; } return s; };

  /* 0. Cover: two-colour print, slightly misregistered */
  function cover() {
    seed(5); const I = '#17123d', R1 = '#ff5d55', CR = '#ffe7bd', city = (y0, y1, c, n, lit) => { let s = '', x = -320; while (x < 2000) { const w = ri(90, 210), y = rr(y0, y1); s += `M${x} 1700V${y}h${w}V1700Z`; if (rr() > .6) s += `M${x + w / 2 - 5} ${y}v-90h10v90Z`; x += w; } return F(s, c) + lit; };
    return { back: `<defs>${dots('cdot', 20, 5.4, R1)}${dots('cdot2', 16, 3, I)}</defs>${ALL('#2b2169')}${B(-400, 500, 2500, 1300, 'url(#cdot)', .55)}${B(-400, 900, 2500, 900, R1, .8)}
      ${C(1196, 742, 268, R1)}${C(1180, 730, 262, CR)}${F('M1010 640a70 46 0 1 0 140 0a70 46 0 1 0-140 0M1240 820a90 60 0 1 0 180 0a90 60 0 1 0-180 0M1120 880a40 26 0 1 0 80 0a40 26 0 1 0-80 0', '#f7c98f', .7)}
      ${F('M150 1500L-60 560L120 520Z M560 1500L760 380L900 430Z', CR, .17)}${city(930, 1180, '#5a2f86', 0, '')}${city(1060, 1290, '#33205f', 0, '')}`,
      front: `${F('M-10 1500V1180H250V1030H330V1180H420V1500Z', R1)}${F('M-20 1500V1172H242V1022H322V1172H412V1500Z', I)}${F(wins(30, 1210, 340, 200, 66, 64, 30, 34, () => rr() > .45), CR)}
      ${L('M90 1172V960M40 1010H140M56 1060H124', 12, I)}${C(90, 950, 13, R1)}${F('M1300 1500V1130L1400 1050L1500 1130V1230H1720V1500Z', R1)}${F('M1292 1500V1122L1392 1042L1492 1122V1222H1720V1500Z', I)}${F(wins(1330, 1260, 360, 160, 66, 64, 30, 34, () => rr() > .5), CR)}
      ${L('M1560 1222V1150M1640 1222V1150', 14, I)}${F('M1530 1154V1060L1600 1010L1670 1060V1154Z', I)}${B(0, G - 30, W, 90, I)}${B(0, G - 34, W, 12, R1)}${B(0, G - 30, W, 10, CR)}` };
  }

  /* 1. Film noir: greys, hard light, and one thing in red */
  function noir() {
    seed(21); const tower = (x, y, w, c, d) => B(x, y, w, 1700 - y, c) + B(x + w - 26, y, 26, 1700 - y, d) + F(wins(x + 24, y + 40, w - 70, 1300 - y, 54, 76, 24, 42, () => rr() > .82), '#e9e9ea');
    const back = `<defs>${grad('ng', [[0, '#09090b'], [.7, '#3a3a40'], [1, '#77777d']])}${grad('nl', [[0, '#fff'], [1, '#ffffff00']])}</defs>${ALL('url(#ng)')}${C(1330, 470, 120, '#d9d9dc')}${C(1290, 440, 120, '#16161a')}${[[-260, 560, 230], [-10, 380, 260], [280, 640, 210], [520, 300, 290], [840, 520, 240], [1110, 360, 250], [1390, 600, 220], [1630, 430, 300]].map(([x, y, w], i) => tower(x, y, w, ['#2b2b30', '#37373d', '#242428'][i % 3], '#18181b')).join('')}`;
    const esc = R(6, (i) => { const y = 560 + i * 150; return B(20, y, 330, 12, '#050506') + L(`M20 ${y}V${y - 54}H350V${y}M${i % 2 ? 60 : 310} ${y}L${i % 2 ? 310 : 60} ${y + 150}`, 7, '#050506') + R(8, (k) => L(`M${40 + k * 42} ${y}v-54`, 3, '#050506')); });
    const front = `${B(0, 420, 380, 1100, '#151518')}${F(wins(40, 470, 320, 900, 104, 150, 62, 92, () => rr() > .55), '#f2f2f2')}${esc}
      ${B(1290, 560, 420, 960, '#101012')}${F('M1350 640H1640V880H1350Z', '#f4f4f4')}${R(9, (i) => B(1350, 646 + i * 27, 290, 12, '#101012'))}${F('M1470 880V760Q1470 720 1500 716Q1480 660 1520 656Q1560 660 1542 716Q1576 722 1576 760V880Z', '#101012')}${F('M1440 700H1600L1590 690Q1556 640 1520 640Q1486 640 1450 690Z', '#101012')}
      ${P('M60 940H330V1060H60Z', '#0c0c0e', 9, '#e5202f')}${T(195, 1018, 54, 'OIL BAR', '#ff3b46', 'Bowlby One')}${L('M195 1060V1120M175 1100L195 1122L215 1100', 8, '#ff3b46')}
      ${F('M470 560L180 1448H800Z', 'url(#nl)', .2)}${L('M420 1448V560Q420 520 470 520', 18, '#060607')}${F('M430 520H520L545 566H405Z', '#060607')}${F('M1180 560L960 1448H1560Z', 'url(#nl)', .16)}
      ${P('M1380 1448V1180H1560V1448Z', '#1d1d21', 8, '#060607')}${F('M1400 1206H1540V1330H1400Z', '#e9e9ea')}${R(6, (i) => B(1416 + (i % 3) * 40, 1218 + Math.floor(i / 3) * 54, 26, 42, '#3a3a40'))}${T(1470, 1388, 30, 'OIL', '#ff3b46', 'Bowlby One')}
      ${F('M610 1448C606 1400 626 1392 640 1392C640 1370 650 1356 654 1342L668 1356H682L694 1342C702 1366 700 1384 690 1394C708 1410 704 1448 704 1448ZM700 1440Q742 1430 734 1390Q756 1440 704 1450Z', '#040405')}${C(666, 1366, 3.4, '#ff3b46')}${C(682, 1366, 3.4, '#ff3b46')}
      ${B(0, G, W, 60, '#0b0b0d')}${B(0, G, W, 6, '#85858c')}${R(16, (i) => B(40 + i * 108, G + 18 + (i % 2) * 14, 64, 5, '#fff', .35))}${R(80, () => { const x = rr(0, 1720), y = rr(0, 1400); return L(`M${x.toFixed()} ${y.toFixed()}l-14 64`, 3, '#fff', .28); })}`;
    return { back, front };
  }

  /* 2. Woodblock print: paper, indigo, one red sun, a mountain with an aerial on it */
  function print() {
    const I = '#23416b', I2 = '#4f7596', PA = '#efdcb4', RD = '#cf3f2e', cloud = (x, y, k, f = '#f8ecd0') => at(x, y, P('M0 0C-60 0-60-54-8-54C-8-100 70-106 86-66C110-110 190-96 186-52C240-66 262 0 210 0Z', f, 5, I) + L('M20-22C20-50 62-50 60-24C58-8 36-10 40-24M130-22C128-52 172-52 168-24', 4, I), 0, k);
    const back = `<defs>${grad('pg', [[0, '#3c648c'], [.3, '#c9cfae'], [.55, PA], [1, '#f3c99a']])}<pattern id="grain" width="90" height="14" patternUnits="userSpaceOnUse"><path d="M0 3Q22 0 45 4T90 3M0 10Q30 13 50 9T90 10" stroke="#8a6b3a" stroke-width="1.3" opacity=".3" fill="none"/></pattern></defs>${ALL('url(#pg)')}
      ${C(1390, 700, 190, RD)}${P('M180 1240C380 1120 520 820 620 700Q650 680 690 690L720 674Q760 680 780 700C880 830 1040 1120 1240 1240Z', I2, 6, I)}${F('M560 790C590 740 610 712 622 700Q652 682 690 692L720 676Q760 682 780 700C796 718 820 754 842 790L806 776L784 820L746 780L712 838L676 784L642 826L612 776Z', '#fbf3de')}${L('M704 684V590M676 620H732M684 644H724', 7, I)}
      ${cloud(-120, 620, 1.5)}${cloud(930, 560, 1.2)}${cloud(330, 980, 1.3, '#f6e3bd')}${cloud(1180, 1010, 1.6, '#f6e3bd')}${cloud(1560, 540, 1.1)}
      ${R(9, (i) => L(`M-300 ${1180 + i * 34}Q${-100 + i * 20} ${1160 + i * 34} 400 ${1180 + i * 34}T1200 ${1180 + i * 34}T2000 ${1180 + i * 34}`, 5, I2, .7))}${ALL('url(#grain)')}`;
    const roof = (x, y, w, c = I) => P(`M${x - 46} ${y}Q${x + 20} ${y - 14} ${x + w * .3} ${y - 62}H${x + w * .7}Q${x + w - 20} ${y - 14} ${x + w + 46} ${y}L${x + w + 30} ${y + 20}H${x - 30}Z`, c, 6, '#152b4a');
    const pag = [0, 1, 2, 3].map((i) => { const w = 250 - i * 36, x = 250 - w / 2, y = 1240 - i * 190; return P(`M${x + 24} ${y}H${x + w - 24}V${y - 130}H${x + 24}Z`, '#f5e4bf', 6, '#152b4a') + R(3, (k) => B(x + 44 + k * (w - 110) / 2, y - 100, 26, 62, k === 1 ? RD : I2)) + roof(x, y - 128, w, i % 2 ? I2 : I); }).join('') + L('M250 530V440M228 470H272', 9, '#152b4a');
    const lan = (x, y, c = RD) => L(`M${x} ${y - 60}V${y - 34}`, 5, '#152b4a') + P(`M${x - 30} ${y}Q${x - 30} ${y - 36} ${x} ${y - 36}T${x + 30} ${y}T${x} ${y + 40}T${x - 30} ${y}Z`, c, 5, '#152b4a') + L(`M${x - 28} ${y - 10}H${x + 28}M${x - 28} ${y + 12}H${x + 28}`, 3, '#152b4a');
    const front = `${pag}${P('M60 1448V1240H440V1448Z', '#f5e4bf', 6, '#152b4a')}${R(5, (i) => L(`M${100 + i * 75} 1240V1448`, 5, I2))}
      ${P('M1270 1448V1120H1660V1448Z', '#e9c98d', 6, '#152b4a')}${P('M1230 1120L1270 1040H1660L1700 1120Z', I, 6, '#152b4a')}${R(5, (i) => P(`M${1278 + i * 76} 1120H${1348 + i * 76}V1230Q${1313 + i * 76} 1246 ${1278 + i * 76} 1230Z`, i % 2 ? '#f5e4bf' : RD, 5, '#152b4a'))}${T(1465, 1100, 46, 'NOODLES', '#f8ecd0', 'Bowlby One')}${P('M1250 1330H1680V1368H1250Z', '#a8643a', 6, '#152b4a')}${[1320, 1450, 1580].map((x) => P(`M${x} 1330h66l-13-36h-40Z`, '#fbf3de', 5, '#152b4a') + L(`M${x + 20} 1290q-8-16 0-28M${x + 44} 1290q-8-16 0-28`, 4, '#fbf3de')).join('')}
      ${L('M440 1010Q850 1150 1270 1030', 6, '#152b4a')}${[520, 640, 760, 880, 1000, 1120].map((x, i) => lan(x, [1092, 1118, 1132, 1132, 1116, 1088][i] + 30, i % 2 ? '#e8a33a' : RD)).join('')}
      <defs><pattern id="sg" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="${I}"/><g fill="none" stroke="#dfe6d8" stroke-width="3"><path d="M0 40a40 40 0 0 1 80 0M14 40a26 26 0 0 1 52 0M28 40a12 12 0 0 1 24 0M-40 20a40 40 0 0 1 80 0M40 20a40 40 0 0 1 80 0"/></g></pattern></defs>${B(0, G, W, 60, 'url(#sg)')}${B(0, G - 4, W, 8, '#152b4a')}`;
    return { back, front };
  }

  /* 3. Synthwave roof */
  function synth() {
    seed(9); const CY = '#36f1ff', PK = '#ff3fa4', peaks = (y, h, c, s) => { let d = `M-320 ${y}`, x = -320, pts = []; while (x < 2020) { const t = y - rr(h * .25, h); pts.push([x + 60, t, x]); x += rr(90, 190); } pts.push([2020, y, 2020]); return pts.map(([a, t, b], i) => i < pts.length - 1 ? P(`M${b} ${y}L${a} ${t}L${pts[i + 1][2] + 40} ${y}Z`, s, 4, c) + L(`M${a} ${t}L${a - 14} ${y}M${a} ${t}L${a + 34} ${y}`, 2, c, .7) : '').join(''); };
    const back = `<defs>${grad('yg', [[0, '#0b0330'], [.35, '#3a0d6b'], [.62, '#c0238f'], [.8, '#ff8a5c']])}${grad('ys', [[0, '#ffe45e'], [.5, '#ff8a3d'], [1, '#ff2f92']])}<clipPath id="yc"><path d="${R(9, (i) => `M500 ${360 + i * 76}H1200V${360 + i * 76 + 70 - i * 6}H500Z`)}"/></clipPath></defs>${ALL('url(#yg)')}${R(70, () => C(rr(-300, 2000).toFixed(), rr(-200, 760).toFixed(), rr(1.4, 4).toFixed(1), '#fff'))}<g clip-path="url(#yc)">${C(850, 700, 330, 'url(#ys)')}</g>${peaks(1180, 330, CY, '#1a0647')}${peaks(1250, 200, PK, '#150436')}${B(-400, 1246, 2500, 600, '#150436')}`;
    const palm = (x, y, k, f) => at(x, y, L('M0 0C10-120-10-220 20-330', 26, '#0b0222') + L('M0 0C10-120-10-220 20-330', 4, PK) + [[-170, 40], [-130, -60], [-30, -110], [90, -90], [170, -10], [150, 70]].map(([a, b]) => P(`M20-330Q${20 + a * .6} ${-360 + b} ${20 + a} ${-310 + b}Q${20 + a * .5} ${-330 + b} 20-330Z`, '#0b0222', 5, CY)).join(''), 0, `${f ? -k : k} ${k}`);
    const front = `${R(13, (i) => { const y = 1290 + i * i * 1.15; return L(`M0 ${y}H1700`, 3 + i * .2, PK, .8); })}${R(27, (i) => L(`M${850 + (i - 13) * 74} 1286L${850 + (i - 13) * 210} 1500`, 4, PK, .8))}
      ${P('M40 1448V1010H330V1448Z', '#12052e', 7, CY)}${F(wins(76, 1050, 240, 360, 76, 74, 44, 40, () => rr() > .35), PK)}${F(wins(76, 1050, 240, 360, 76, 74, 44, 40, () => rr() > .7), '#ffe45e')}${P('M90 1010V930H280V1010Z', '#12052e', 7, CY)}${L('M185 930V820', 9, CY)}${P('M70 790Q190 900 300 760Q190 740 70 790Z', '#1c0a45', 7, CY)}${L('M185 800L210 700', 6, PK)}${C(212, 694, 12, '#ffe45e')}
      ${palm(470, 1448, 1.05)}${palm(1250, 1448, .9, 1)}${P('M1370 1448V1080H1680V1448Z', '#12052e', 7, PK)}${F(wins(1404, 1120, 270, 300, 76, 74, 44, 40, () => rr() > .4), CY)}${P('M1390 860H1670V1010H1390Z', '#12052e', 9, PK)}${T(1530, 926, 60, 'ROBOT', '#ffe45e', 'Bowlby One')}${T(1530, 982, 46, 'PALMS', CY, 'Bowlby One')}${L('M1440 1010V1080M1620 1010V1080', 9, PK)}
      ${B(0, G, W, 60, '#0b0222')}${B(0, G - 5, W, 9, CY)}${R(18, (i) => B(i * 100, G + 18, 60, 7, PK))}`;
    return { back, front };
  }

  /* 4. Pop art */
  function pop() {
    seed(33); const Y = '#ffd60a', RD = '#f0263c', CY = '#19b5e8', star = (n, a, b) => { let d = ''; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a * (.86 + ((i * 7) % 5) / 18), t = i * Math.PI / n; d += `${i ? 'L' : 'M'}${(Math.cos(t) * r).toFixed()} ${(Math.sin(t) * r * .74).toFixed()}`; } return d + 'Z'; };
    const back = `<defs>${dots('od', 26, 7.5, RD)}${dots('od2', 22, 6, '#fff')}${dots('od3', 20, 5, '#0a6f96')}</defs>${ALL(Y)}<g transform="translate(850 1180)">${R(18, (i) => { const a = i * Math.PI / 9, b = a + Math.PI / 18; return F(`M0 0L${(Math.cos(a) * 2200).toFixed()} ${(Math.sin(a) * 2200).toFixed()}L${(Math.cos(b) * 2200).toFixed()} ${(Math.sin(b) * 2200).toFixed()}Z`, '#ff9f1c'); })}</g>${B(-400, -400, 2500, 1200, 'url(#od)', .35)}
      ${[[-60, 760, 1.5], [640, 640, 1.2], [1240, 800, 1.7]].map(([x, y, k]) => at(x, y, P('M0 0C-50 0-60-56-10-62C-10-118 76-124 92-76C120-120 200-100 190-52C244-60 250 0 206 0Z', '#fff', 7) + F('M30-10C90 6 170-4 206-6V-2H0Z', CY, .5), 0, k)).join('')}`;
    const bld = (x, y, w, c, p) => P(`M${x} 1460V${y}H${x + w}V1460Z`, c, 11) + B(x + 6, y + 6, w - 12, 260, `url(#${p})`, .8) + `<path d="${wins(x + 34, y + 60, w - 50, 1380 - y, 84, 104, 46, 62, () => 1)}" fill="#fff" stroke="${K}" stroke-width="7"/>`;
    const front = `${bld(-20, 900, 250, RD, 'od2')}${bld(226, 1080, 200, CY, 'od3')}${bld(1420, 1010, 300, CY, 'od3')}${bld(1260, 1160, 168, RD, 'od2')}
      ${at(250, 760, P(star(11, 220, 130), '#fff', 12) + P(star(11, 176, 104), RD, 9) + T(0, 32, 92, 'ZOOM!', Y, 'Bangers', `stroke="${K}" stroke-width="7" paint-order="stroke"`), -12)}
      ${at(1450, 760, P('M-180-120H180V110H20L-60 190L-50 110H-180Z', '#fff', 10) + T(0, -50, 46, 'MEANWHILE,', K, 'Bangers') + T(0, 6, 46, 'NOBODY SWEATS', K, 'Bangers') + T(0, 62, 46, 'AT ALL', K, 'Bangers'), 4)}
      ${[[470, 1330], [560, 1352], [1190, 1320]].map(([x, y]) => at(x, y, P('M-34 60Q-44 0 0-8T34 60Z', '#8f9bb3', 7) + P('M-20-8a20 20 0 1 1 40 0Z', '#aeb9cf', 7) + C(7, -16, 5, RD) + P('M18-16l20 6-20 6Z', '#ff9f1c', 5) + L('M-10 60v20M10 60v20', 5))).join('')}${P('M430 1448V1408H1260V1448Z', '#fff', 9)}${R(14, (i) => B(446 + i * 58, 1412, 26, 32, RD))}
      ${B(0, G, W, 60, '#7b2ff7')}${B(0, G + 14, W, 40, 'url(#od2)', .5)}${B(0, G - 6, W, 12, K)}`;
    return { back, front };
  }

  /* 5. Cut paper sky dock */
  function paper() {
    seed(14); const sh = (s, dx = 10, dy = 16) => `<g transform="translate(${dx} ${dy})" opacity=".28" filter="url(#none)">${s('#2b1b52')}</g>`, cut = (fn, c) => sh(fn) + fn(c);
    const hill = (y, a, c, n) => cut((f) => { let d = `M-400 1900V${y}`; for (let i = 0; i < 12; i++) d += `q${100} ${-a * (i % 2 ? .6 : 1)} 210 0`; return F(d + 'V1900Z', f); }, c), cl = (x, y, k, c) => at(x, y, cut((f) => F('M0 0a46 46 0 0 1 10-90a74 74 0 0 1 140-22a60 60 0 0 1 104 34a42 42 0 0 1 2 78Z', f), c), 0, k), star = (x, y, k) => L(`M${x} -400V${y - 26 * k}`, 2.5, '#fff6', 1) + at(x, y, cut((f) => F('M0-30L9-9 31-9 14 6 20 28 0 15-20 28-14 6-31-9-9-9Z', f), '#fff3b8'), 8, k);
    const ship = (x, y, k, a, b, f) => at(x, y, cut((c) => F('M-200 0C-180-90 120-110 210-10C130 84-170 84-200 0ZM-190-6L-262-70V66Z', c), a) + F('M-196 4C-120 40 120 44 208-8C130 84-170 84-196 4Z', b) + cut((c) => F('M-70 66H70L50 112H-50Z', c), '#fff') + R(3, (i) => C(-32 + i * 32, 86, 9, '#6b5bd6')) + L('M-60 64L-40 40M60 64L40 40', 5, '#fff'), 0, `${f ? -k : k} ${k}`);
    const back = `<defs>${grad('ag', [[0, '#6a5ce0'], [.45, '#b58cf0'], [.75, '#ffb9c6'], [1, '#ffe0b0']])}</defs>${ALL('url(#ag)')}${C(1330, 690, 130, '#fff6d8')}${C(1330, 690, 180, '#fff6d8').replace('/>', ' opacity=".3"/>')}${[[90, 660, 1.3], [330, 760, 1], [560, 640, .8], [900, 700, 1], [1120, 560, 1.2], [1600, 620, 1]].map((a) => star(...a)).join('')}${hill(1120, 190, '#9f86ee', 1)}${cl(-160, 1010, 1.5, '#f6dcff')}${cl(620, 980, 1.3, '#ffe9f2')}${hill(1230, 150, '#f49ac1', 2)}`;
    const front = `${ship(270, 900, 1, '#ff7f6e', '#e35d5d')}${ship(1440, 1010, .8, '#5fd1c3', '#3fae9f', 1)}${cl(40, 1260, 1.5, '#fff')}${cl(1290, 1290, 1.5, '#fff')}${cut((f) => F('M0 1600V1380q80-70 170 0q90-80 190 10q110-70 200 20q120-60 210 10q110-70 220 0q100-80 210-10q90-70 190 0q100-80 190-10q70-50 120 0V1600Z', f), '#ffd0dc')}
      ${cut((f) => F(`M0 ${G}H1700V1560H0Z`, f), '#8a5fd0')}${R(17, (i) => B(i * 100 + 4, G + 6, 92, 60, i % 2 ? '#a77be6' : '#9a6edc'))}${[420, 1290].map((x) => cut((f) => F(`M${x - 16} ${G}V1300h32V${G}Z`, f), '#ffe08a') + C(x, 1294, 20, '#fff')).join('')}${L('M420 1320Q850 1420 1290 1320', 7, '#fff')}`;
    return { back, front };
  }

  /* 6. Pixel art */
  function pixel() {
    seed(40); const S = 20, px = (x, y, w, h, c) => `M${x * S} ${y * S}h${w * S}v${h * S}h-${w * S}Z`, spr = (m, x, y, k, pal) => { const o = {}; m.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') (o[c] ||= []).push(`M${x + i * k} ${y + j * k}h${k}v${k}h-${k}Z`); })); return Object.entries(o).map(([c, d]) => F(d.join(''), pal[c])).join(''); };
    const INV = ['..a.....a..', '...a...a...', '..aaaaaaa..', '.aa.aaa.aa.', 'aaaaaaaaaaa', 'a.aaaaaaa.a', 'a.a.....a.a', '...aa.aa...'], GH = ['..aaaa..', '.aaaaaa.', 'aawwawwa', 'aawbawba', 'aaaaaaaa', 'aaaaaaaa', 'aaaaaaaa', 'a.aa.aa.'], HT = ['.aa.aa.', 'abaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], CO = ['.aaaa.', 'aabbaa', 'aabaaa', 'aabaaa', 'aabbaa', '.aaaa.'];
    const sky = (y0, y1, c) => { let d = '', x = -20; while (x < 102) { const w = ri(3, 7), y = ri(y0, y1); d += px(x, y, w, 90 - y); x += w; } return F(d, c); };
    const moon = R(11, (j) => { const w = [5, 9, 11, 13, 13, 13, 13, 13, 11, 9, 5][j]; return F(px(64 + (13 - w) / 2, 27 + j, w, 1), '#fff1a8'); }) + F(px(67, 30, 2, 2) + px(72, 33, 3, 2) + px(68, 35, 2, 1), '#e0c46a');
    const back = `${ALL('#1b1464')}${B(-400, 900, 2500, 300, '#2f1c86')}${B(-400, 1080, 2500, 200, '#5a2aa8')}${B(-400, 1200, 2500, 600, '#a33bb8')}<g shape-rendering="crispEdges">${F(R(60, () => px(ri(-15, 100), ri(-10, 44), 1, 1)), '#fff', .8)}${moon}${sky(46, 58, '#3a1f93')}${sky(54, 64, '#241263')}</g>`;
    const bl = (x, y, w, c, d, l) => F(px(x, y, w, 80 - y), c) + F(px(x + w - 1, y, 1, 80 - y), d) + F(wins((x + 1) * S, (y + 2) * S, (w - 2) * S, (70 - y) * S, 60, 80, 40, 40, () => rr() > .4), l);
    const front = `<g shape-rendering="crispEdges">${bl(0, 44, 12, '#0d5c8c', '#083f63', '#9ff3ff')}${bl(12, 54, 7, '#c22a5c', '#8a1840', '#ffd24a')}${bl(66, 50, 9, '#c22a5c', '#8a1840', '#ffd24a')}${bl(75, 42, 11, '#0d5c8c', '#083f63', '#9ff3ff')}
      ${[[140, 620], [310, 560], [140, 740]].map(([x, y], i) => spr(INV, x, y, 12, { a: ['#7dff5a', '#ff5ad1', '#5ae6ff'][i] })).join('')}${spr(INV, 1100, 480, 14, { a: '#ffb52e' })}${spr(GH, 1470, 700, 16, { a: '#ff5a5a', w: '#fff', b: '#1b1464' })}${[620, 690, 760].map((x, i) => spr(HT, x, 640, 9, { a: i < 2 ? '#ff3b5c' : '#4a3a8a', b: '#fff' })).join('')}${spr(CO, 1000, 636, 10, { a: '#ffd24a', b: '#a8741a' })}${T(1130, 684, 34, 'x07', '#fff', 'Press Start 2P')}
      ${F(px(4, 50, 12, 6), '#120a3a')}${F(px(5, 51, 10, 4), '#ff5ad1')}${F(px(5.4, 51.4, 9.2, 3.2), '#120a3a')}${T(200, 1066, 21, 'INSERT', '#7dff5a', 'Press Start 2P')}${T(200, 1074, 0, '', '#fff')}${T(200, 1100, 15, 'HUMAN', '#ffd24a', 'Press Start 2P')}
      ${[24, 27, 30].map((x, i) => F(px(x, 60, 3, 3), i === 1 ? '#ffb52e' : '#b5552e') + F(px(x, 62.6, 3, .4) + px(x + 2.6, 60, .4, 3), '#5a2410')).join('')}${T(570, 1246, 40, '?', '#5a2410', 'Press Start 2P')}
      ${F(px(68, 66, 7, 2) + px(69, 68, 5, 5), '#2fbf4a')}${F(px(69, 66.5, 1, 1.2) + px(70, 68, 1, 5), '#a5ffa0')}
      ${R(43, (i) => F(px(i * 2, 72.4, 2, 2.6), i % 2 ? '#b5552e' : '#c9683a'))}${F(px(0, 72.4, 85, .5), '#7dff5a')}</g>`;
    return { back, front };
  }

  /* 7. Art deco station */
  function deco() {
    const GO = '#e9b949', TE = '#0f4c4f', BK = '#0b1f24', CR = '#f8ecd0', fan = (x, y, r, n, c, w = 5) => R(n + 1, (i) => { const a = Math.PI + i * Math.PI / n; return L(`M${x} ${y}L${(x + Math.cos(a) * r).toFixed()} ${(y + Math.sin(a) * r).toFixed()}`, w, c); });
    const tow = (x, w, y, c) => F(`M${x - w / 2} 1700V${y + 260}H${x - w * .38}V${y + 130}H${x - w * .24}V${y + 40}H${x - w * .1}V${y - 80}L${x} ${y - 180}L${x + w * .1} ${y - 80}V${y + 40}H${x + w * .24}V${y + 130}H${x + w * .38}V${y + 260}H${x + w / 2}V1700Z`, c) + R(5, (i) => L(`M${x + (i - 2) * w * .085} ${y + 60 + Math.abs(i - 2) * 60}V1700`, 5, GO, .8)) + L(`M${x} ${y - 180}v-90`, 6, GO);
    const back = `<defs>${grad('dg', [[0, '#0a2e33'], [.5, '#177273'], [.8, '#f2b65a'], [1, '#f7d79b']])}</defs>${ALL('url(#dg)')}${R(26, (i) => { const a = Math.PI + i * Math.PI / 26, b = a + Math.PI / 52; return F(`M850 1250L${(850 + Math.cos(a) * 1900).toFixed()} ${(1250 + Math.sin(a) * 1900).toFixed()}L${(850 + Math.cos(b) * 1900).toFixed()} ${(1250 + Math.sin(b) * 1900).toFixed()}Z`, GO, .2); })}${C(850, 1250, 330, '#ffe2a0')}${[[-60, 320, 720], [300, 280, 560], [620, 240, 840], [1090, 250, 800], [1400, 300, 520], [1760, 330, 700]].map(([x, w, y], i) => tow(x, w, y, i % 2 ? TE : '#0c3a3f')).join('')}`;
    const fr = (x) => `${P(`M${x} 1448V760H${x + 90}V1448Z`, BK, 7, GO)}${R(3, (i) => L(`M${x + 24 + i * 21} 790V1420`, 5, GO))}${P(`M${x - 24} 760H${x + 114}L${x + 94} 712H${x - 4}Z`, BK, 7, GO)}`;
    const front = `${fr(70)}${fr(1540)}${P('M0 600H1700V690H0Z', BK, 7, GO)}${R(34, (i) => F(`M${i * 50} 690L${i * 50 + 25} 650L${i * 50 + 50} 690Z`, GO))}${fan(300, 690, 150, 10, GO, 4)}${fan(1400, 690, 150, 10, GO, 4)}
      ${P('M270 790a88 88 0 1 1 176 0a88 88 0 1 1-176 0', CR, 12, GO)}${R(12, (i) => at(358, 790, L('M0-70V-58', 7, BK), i * 30))}${L('M358 790V736M358 790L392 810', 8, BK)}${T(358, 918, 26, 'ALWAYS LATE', CR, 'Limelight')}
      ${P('M1290 760H1520V900H1290Z', BK, 7, GO)}${T(1405, 812, 32, 'PLATFORM', CR, 'Limelight')}${T(1405, 872, 60, '3.14', GO, 'Limelight')}
      ${P('M230 1400C240 1230 420 1160 640 1160H1700V1400Z', '#b5322c', 8, BK)}${F('M262 1330C290 1260 360 1222 470 1204V1330Z', CR)}${R(7, (i) => P(`M${560 + i * 165} 1206H${690 + i * 165}V1292H${560 + i * 165}Z`, '#ffe2a0', 6, BK))}${L('M240 1350H1700M252 1322H1700', 7, GO)}${B(228, 1396, 1480, 34, BK)}${C(300, 1362, 15, '#fff3b8')}
      ${B(0, G, W, 60, BK)}${B(0, G - 5, W, 9, GO)}${R(34, (i) => F(`M${i * 50} ${G + 10}L${i * 50 + 25} ${G + 44}L${i * 50 + 50} ${G + 10}Z`, GO, .8))}`;
    return { back, front };
  }

  /* 8. Blueprint */
  function blue() {
    const LN = '#e8f4ff', BG = '#14489c', gear = (x, y, r, n) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, q = Math.PI / n * .5, p = (t, s) => `${(x + Math.cos(t) * s).toFixed(1)} ${(y + Math.sin(t) * s).toFixed(1)}`; d += `${i ? 'L' : 'M'}${p(a - q, r)}L${p(a - q * .7, r * 1.17)}L${p(a + q * .7, r * 1.17)}L${p(a + q, r)}`; } return P(d + 'Z', BG, 5, LN) + C(x, y, r * .62, 'none', 4, LN) + C(x, y, r * .2, BG, 5, LN) + R(5, (i) => at(x, y, L(`M0 ${-r * .24}V${-r * .6}`, 4, LN), i * 72)); };
    const dim = (x0, x1, y, t) => L(`M${x0} ${y}H${x1}M${x0} ${y - 14}V${y + 14}M${x1} ${y - 14}V${y + 14}M${x0 + 16} ${y - 7}L${x0} ${y}L${x0 + 16} ${y + 7}M${x1 - 16} ${y - 7}L${x1} ${y}L${x1 - 16} ${y + 7}`, 3, LN, .8) + B((x0 + x1) / 2 - t.length * 7, y - 16, t.length * 14, 30, BG) + T((x0 + x1) / 2, y + 9, 25, t, LN, 'Permanent Marker');
    const back = `<defs><pattern id="bp" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 0H100M0 0V100" stroke="#fff" stroke-width="2.6" opacity=".26"/><path d="M0 20H100M0 40H100M0 60H100M0 80H100M20 0V100M40 0V100M60 0V100M80 0V100" stroke="#fff" stroke-width="1.2" opacity=".14"/></pattern><pattern id="ht" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V16" stroke="${LN}" stroke-width="3"/></pattern></defs>${ALL(BG)}${ALL('url(#bp)')}<g opacity=".55">${gear(660, 760, 130, 14)}${gear(880, 690, 84, 10)}${gear(1060, 800, 110, 12)}${L('M-300 520H400V330H1260V560H2000M-300 560H360', 5, LN)}</g>`;
    const vat = (x, w) => P(`M${x} 1060H${x + w}L${x + w - 26} 1440H${x + 26}Z`, BG, 6, LN) + F(`M${x + 8} 1130Q${x + w * .25} 1100 ${x + w * .5} 1130T${x + w - 8} 1130L${x + w - 30} 1434H${x + 30}Z`, '#a4f03c') + P(`M${x - 18} 1030H${x + w + 18}V1064H${x - 18}Z`, BG, 6, LN) + R(6, (i) => C(x + 50 + i * (w - 90) / 5, 1190 + (i * 67) % 170, 8 + (i * 5) % 12, '#d6ff8f')) + L(`M${x + w / 2} 1030V640`, 34, LN) + L(`M${x + w / 2} 1034V636`, 24, BG);
    const front = `${B(0, 0, W, 160, 'url(#ht)')}${B(0, 156, W, 8, LN)}${vat(110, 290)}${vat(1310, 290)}${T(255, 1310, 74, 'SLOP', '#123a80', 'Permanent Marker')}${T(1455, 1300, 74, 'SLOP', '#123a80', 'Permanent Marker')}${dim(110, 400, 1000, '4.2 humans')}${dim(1310, 1600, 1000, 'grade C')}${at(400, 800, T(0, 0, 32, 'fig. 3', LN, 'Permanent Marker') + T(0, 40, 32, 'do not lick', LN, 'Permanent Marker'), -7)}${L('M370 860Q350 930 326 1010M322 988L326 1012L346 1000', 4, LN)}
      ${gear(1500, 760, 92, 12)}${at(1290, 900, T(0, 0, 28, 'purpose unknown', LN, 'Permanent Marker'), 4)}${P('M440 1448V1392H1270V1448Z', BG, 5, LN)}${R(13, (i) => C(474 + i * 64, 1420, 20, BG, 4, LN))}${[560, 800, 1060].map((x) => P(`M${x} 1390v-54h60v54Z`, '#a4f03c', 5, LN) + L(`M${x} 1352h60`, 4, LN)).join('')}
      ${B(0, G, W, 60, '#0d3577')}${B(0, G - 4, W, 7, LN)}${B(0, G + 14, W, 44, 'url(#ht)', .35)}`;
    return { back, front };
  }

  /* 9. Crystal mine, all facets */
  function crystal() {
    seed(77); const facet = (x0, y0, x1, y1, n, m, cols, jit, skip) => { const g = []; for (let j = 0; j <= m; j++) { g[j] = []; for (let i = 0; i <= n; i++) g[j][i] = [x0 + (x1 - x0) * i / n + rr(-jit, jit), y0 + (y1 - y0) * j / m + rr(-jit, jit)]; } const o = {}; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]]; for (const t of [[a, b, c], [a, c, d]]) { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; if (skip && skip(cx, cy)) continue; (o[cols[ri(0, cols.length - 1)]] ||= []).push('M' + t.map((q) => q.map((v) => v.toFixed()).join(' ')).join('L') + 'Z'); } } return Object.entries(o).map(([c, d]) => `<path d="${d.join('')}" fill="${c}" stroke="${c}" stroke-width="1.5"/>`).join(''); };
    const gem = (x, y, h, w, r, c) => at(x, y, F(`M0 0L${-w} ${-h * .2}L${-w * .8} ${-h * .78}L0 ${-h}Z`, c[0]) + F(`M0 0L${w} ${-h * .24}L${w * .74} ${-h * .8}L0 ${-h}Z`, c[1]) + F(`M0 0L${-w * .3} ${-h * .3}L0 ${-h}L${w * .34} ${-h * .34}Z`, c[2]), r), TQ = ['#1fd1c8', '#0f8f9a', '#a8fff2'], MG = ['#ff5fc0', '#a8288a', '#ffc4ec'], AM = ['#ffb534', '#c26d12', '#ffeab0'], bunch = (x, y, k, a, b) => at(x, y, gem(-60, 0, 190, 34, -28, b) + gem(64, 0, 210, 36, 24, a) + gem(0, 0, 300, 46, -3, a) + gem(-26, 0, 130, 26, -12, b) + gem(34, 0, 120, 24, 10, b), 0, k);
    const back = `<defs><radialGradient id="kg"><stop offset="0" stop-color="#9ff" stop-opacity=".55"/><stop offset="1" stop-color="#9ff" stop-opacity="0"/></radialGradient></defs>${facet(-420, -420, 2120, 1900, 15, 14, ['#1d1446', '#241a57', '#2c2169', '#191040', '#33277a'], 46)}${C(320, 1120, 420, 'url(#kg)')}${C(1400, 900, 460, 'url(#kg)')}${bunch(640, 1420, .9, MG, TQ)}${bunch(1130, 1430, 1, TQ, MG)}`;
    const front = `${facet(-40, -40, 1740, 330, 13, 3, ['#120b30', '#170f3c', '#0e0826'], 34)}${[[150, 300, 1.2], [420, 290, .8], [980, 300, .7], [1330, 300, 1.3], [1560, 290, .9]].map(([x, y, k], i) => at(x, y, bunch(0, 0, k, [TQ, MG, AM][i % 3], [MG, AM, TQ][i % 3]), 180)).join('')}${facet(-40, 420, 180, 1480, 2, 8, ['#120b30', '#1b1246', '#150d38'], 30)}${facet(1560, 420, 1760, 1480, 2, 8, ['#120b30', '#1b1246', '#150d38'], 30)}
      ${bunch(300, 1450, 1.5, TQ, AM)}${bunch(1400, 1450, 1.35, MG, TQ)}${bunch(520, 1450, .7, AM, MG)}${at(1380, 760, F('M-130-60L120-74L134 50L-116 66Z', '#7a4a24') + F('M-130-60L120-74L124-40L-126-26Z', '#98602f') + T(2, -6, 34, 'MIND YOUR', '#ffeab0', 'Permanent Marker') + T(2, 36, 34, 'ANTENNAE', '#ffeab0', 'Permanent Marker'), -3)}
      ${facet(-40, 1440, 1740, 1540, 15, 1, ['#0e0826', '#1b1246', '#241a57'], 8)}${R(24, (i) => B(i * 74, G - 8, 44, 14, '#7a4a24'))}${B(0, G - 18, W, 9, '#b8c4d8')}`;
    return { back, front };
  }

  /* 10. Blacklight river */
  function glow() {
    seed(3); const N = ['#39ffb0', '#ff4fd8', '#5ab8ff', '#ffe14f'], ln = (d, c, w = 6, f = 'none') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 3.4}" opacity=".16" stroke-linecap="round"/><path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const mush = (x, y, k, c, d, a = 0) => at(x, y, ln('M-26 0C-10-90-30-150-20-210H20C32-150 12-90 28 0Z', d, 5, '#0a0616') + ln('M-130-200C-130-300-60-350 0-350S130-300 130-200C80-176-80-176-130-200Z', c, 7, '#120a24') + R(5, (i) => C(-80 + i * 40, -250 - (i % 2) * 44, 12 + (i * 5) % 8, c)) + R(7, (i) => L(`M${-90 + i * 30}-188V${-176 + Math.abs(i - 3) * -3}`, 4, d)), a, k);
    const eyes = (x, y, c) => C(x, y, 12, c) + C(x + 36, y, 12, c) + C(x + 3, y, 5, '#000') + C(x + 39, y, 5, '#000');
    const back = `${ALL('#05030d')}${R(90, (i) => C(rr(-300, 2000).toFixed(), rr(100, 1300).toFixed(), rr(2, 5).toFixed(1), N[i % 4]))}<g opacity=".6">${mush(520, 1440, 1.5, N[2], N[1])}${mush(1060, 1440, 1.9, N[1], N[2], 3)}${mush(-60, 1440, 1.7, N[0], N[3])}${mush(1700, 1440, 1.6, N[3], N[0])}${ln('M-300 420Q100 560 300 380T900 470T1500 370T2000 470', N[2], 5)}</g>`;
    const vine = (x, h, c) => ln(`M${x} 150Q${x + 30} ${150 + h * .4} ${x - 6} ${150 + h * .7}T${x + 10} ${150 + h}`, c, 5) + R(4, (i) => C(x + (i % 2 ? 24 : -14), 200 + h * (i + 1) / 5, 9, c));
    const wave = (y, c, w, f) => ln(`M-20 ${y}${R(18, () => 'q25-34 50 0t50 0')}V1560H-20Z`, c, w, f);
    const front = `${B(0, 0, W, 150, '#0b0718')}${ln('M0 150Q140 190 260 150T560 160T860 146T1160 162T1440 148T1700 156', N[1], 6)}${vine(90, 420, N[0])}${vine(360, 300, N[3])}${vine(1340, 360, N[2])}${vine(1600, 480, N[0])}${mush(250, 1420, 1.55, N[1], N[3], -4)}${mush(110, 1430, .9, N[3], N[0], 5)}${mush(420, 1436, .62, N[0], N[2])}${mush(1450, 1420, 1.5, N[0], N[1], 4)}${mush(1610, 1434, .8, N[2], N[3], -6)}${mush(1300, 1436, .55, N[3], N[1])}
      ${eyes(560, 1210, N[3])}${eyes(1180, 1260, N[0])}${eyes(700, 660, N[1])}${at(700, 1420, ln('M-46-6C-66-26-44-46-30-26C-24-10 24-10 30-26C44-46 66-26 46-6C66 14 44 34 30 14C24-2-24-2-30 14C-44 34-66 14-46-6Z', '#fff', 5, '#0a0616'), -14)}
      ${wave(1440, '#9dff3c', 7, '#16330b')}${R(12, (i) => C(70 + i * 140, 1474 + (i % 3) * 8, 6 + (i % 3) * 3, '#9dff3c'))}`;
    return { back, front };
  }

  /* 11. The station */
  function station() {
    const back = `${ALL('#2c4b6e')}${R(22, (i) => B(-400, -400 + i * 110, 2500, 5, '#223c5a'))}${R(14, (i) => B(-360 + i * 180 + (i % 2) * 40, -400, 5, 2300, '#223c5a', .6))}${F('M980 160L700 1448H1500L1120 160Z', '#fff3c4', .12)}`;
    const bars = (x, w) => P(`M${x} 1448V900H${x + w}V1448Z`, '#0d1828', 9) + R(Math.floor(w / 54), (i) => L(`M${x + 30 + i * 54} 900V1448`, 17) + L(`M${x + 30 + i * 54} 908V1440`, 6, '#8aa3c0')) + P(`M${x - 18} 870H${x + w + 18}V916H${x - 18}Z`, '#4b6a8c', 9);
    const face = (x, y, a, hair, t) => at(x, y, P('M-76-104H76V112H-76Z', '#fff0d8', 7) + T(0, -62, 34, 'WANTED', K, 'Permanent Marker') + C(0, -2, 34, '#d99a6c', 6) + hair + C(-12, -2, 4, K) + C(12, -2, 4, K) + T(0, 78, 24, t, '#a5384f', 'Permanent Marker'), a);
    const front = `${B(0, 0, W, 150, '#14243a')}${B(0, 146, W, 10, K)}${B(0, 1120, W, 330, '#1b2f47')}${L('M0 1120H1700', 9)}${bars(110, 320)}${eyesIn(200, 1240)}${P('M1370 1448V960H1620V1448Z', '#2f7d5e', 9)}${P('M1396 986H1594V1448H1396Z', '#8dffa8', 7)}${P('M1410 1040H1580V1110H1410Z', '#0d1828', 7)}${T(1495, 1092, 46, 'EXIT', '#8dffa8', 'Tektur', 'font-weight="700"')}
      ${face(210, 730, -4, L('M-26-28L-34-50M0-38V-58M26-28L34-50', 7), 'Ate lunch')}${face(390, 740, 5, P('M-36-10C-40-52 40-52 36-10C12-24-12-24-36-10Z', '#5a2f22', 5), 'Sneezed')}${face(1420, 760, 3, P('M-36-8C-44-60 44-60 36-8L30 14V-14H-30V14Z', '#c9772b', 5), 'Has mum')}${face(1590, 750, -5, '', 'Said “um”')}
      ${L('M850 150V330', 8)}${P('M790 330H910L950 390H750Z', '#e0303f', 8)}${B(0, G, W, 60, '#0f1b27')}${B(0, G - 6, W, 14, '#4b6a7c')}${L(`M0 ${G + 8}H1700`, 6)}`;
    return { back, front };
  }
  function eyesIn(x, y) { return C(x, y, 11, '#fff') + C(x + 40, y, 11, '#fff') + C(x + 3, y, 5, K) + C(x + 43, y, 5, K); }

  /* where each scene sits on the page: [column, row, scene, edge colour of the question sign] */
  HS.city = { W, H, G, K, P, F, L, C, B, T, R, COLS: 4, ROWS: 3,
    stops: [[0, 0, cover, '#ffe7bd'], [0, 1, noir, '#ff3b46'], [1, 1, print, '#ff8a5c'], [1, 0, synth, '#36f1ff'], [2, 0, pop, '#ffd60a'], [3, 0, paper, '#ffb9d2'], [2, 1, pixel, '#7dff5a'], [3, 1, deco, '#e9b949'], [3, 2, blue, '#bfe0ff'], [2, 2, crystal, '#5ff5ea'], [1, 2, glow, '#ff4fd8'], [0, 2, station, '#8dffa8']] };
})(window.HS);
