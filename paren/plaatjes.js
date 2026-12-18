/* Paren zoeken: alle plaatjes, zelf getekend als kleine SVG's (tekenvlak 100 x 100).
   Elk thema heeft 18 plaatjes. Binnen een thema verschilt elk plaatje in vorm en in kleur.
   Nieuw plaatje toevoegen: zet een regel { id, naam, t: '...svg-vormen...' } in een thema. */
(() => {
  const K = '#2d2a3e';   // inktlijn
  const P = '#fffaf0';   // papierkleur van de kaart (voor gaten, zoals in de donut)

  const oog = (x, y, r = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}" stroke="none"/>`;
  const stip = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none"/>`;
  const lijn = (d, kleur = K, w = 3.5) => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${w}"/>`;
  const vorm = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const vlak = (d, f) => `<path d="${d}" fill="${f}" stroke="none"/>`;
  const rond = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const ei = (x, y, rx, ry, f, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
  const blok = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const wolk = (cs, f) => cs.map(c => rond(c[0], c[1], c[2], f)).join('') + cs.map(c => stip(c[0], c[1], c[2] - 1.2, f)).join('');
  const buis = (d, f, w = 4) => lijn(d, K, w + 5) + lijn(d, f, w);
  const spiegel = s => s + `<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
  const punt = (r, a) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  const stralen = (n, r1, r2, half, f) => {
    let s = '';
    for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; s += vorm(`M${punt(r1, a - half)}L${punt(r2, a)}L${punt(r1, a + half)}Z`, f); }
    return s;
  };
  const partjes = (r, kleuren) => {
    const n = kleuren.length; let s = '';
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n - Math.PI / 2 + .3, b = a + 2 * Math.PI / n;
      s += `<path d="M50 50L${punt(r, a)}A${r} ${r} 0 0 1 ${punt(r, b)}Z" fill="${kleuren[i]}" stroke-width="2.5"/>`;
    }
    return s;
  };
  const ster = (x, y, r) => vlak(`M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z`, '#fff');
  const streepjes = lijst => lijst.map(s => `<path d="M${s[0]} ${s[1]}l${s[2]} ${s[3]}" fill="none" stroke="${s[4]}" stroke-width="3.2"/>`).join('');
  const golf = y => lijn(`M4 ${y}q8 -6 16 0t16 0t16 0t16 0t16 0t12 0`, '#4aa8e8', 4);

  /* ------------------------------ DIEREN ------------------------------ */
  const dieren = [
    { id: 'kat', naam: 'kat', t:
      spiegel(vorm('M22 42L23 12L46 28Z', '#f79a3b') + vlak('M27 32L27 20L37 28Z', '#ffc7d3')) +
      ei(50, 56, 34, 30, '#f79a3b') +
      lijn('M50 27v9M41 29l2 8M59 29l-2 8', '#c4661a') +
      oog(37, 52, 4) + oog(63, 52, 4) + vorm('M46 62h8l-4 5z', '#ff7c9c') +
      lijn('M50 67q-5 7-11 2M50 67q5 7 11 2') + lijn('M22 60l-14-3M22 67l-14 4M78 60l14-3M78 67l14 4', K, 2.6) },
    { id: 'hond', naam: 'hond', t:
      ei(50, 52, 28, 31, '#d39a62') +
      spiegel(vorm('M27 28C8 24 6 58 18 70C27 62 29 46 31 33Z', '#7a4a2b')) +
      stip(62, 45, 9, '#7a4a2b') + ei(50, 67, 16, 13, '#f6e2c2') + ei(50, 59, 6.5, 4.5, K) +
      lijn('M50 64v5M50 69q-6 5-10 0M50 69q6 5 10 0') + vorm('M45 73h10v4a5 5 0 0 1-10 0z', '#ff7c9c') +
      oog(38, 45, 3.6) + oog(62, 45, 3.6) },
    { id: 'konijn', naam: 'konijn', t:
      ei(37, 28, 9, 24, '#fff', -8) + `<ellipse cx="37" cy="30" rx="4" ry="16" fill="#ffb3c7" stroke="none" transform="rotate(-8 37 30)"/>` +
      ei(63, 28, 9, 24, '#fff', 8) + `<ellipse cx="63" cy="30" rx="4" ry="16" fill="#ffb3c7" stroke="none" transform="rotate(8 63 30)"/>` +
      ei(50, 66, 29, 25, '#fff') + stip(32, 72, 5, '#ffd0dc') + stip(68, 72, 5, '#ffd0dc') +
      oog(39, 61, 3.6) + oog(61, 61, 3.6) + vorm('M46.5 68h7l-3.500 4.500z', '#ff7c9c') +
      lijn('M50 72.500v4M50 76.500q-4 4-8 1M50 76.500q4 4 8 1') + blok(46.500, 79, 7, 7, 1.500, '#fff') },
    { id: 'olifant', naam: 'olifant', t:
      spiegel(ei(19, 46, 16, 24, '#8fa3bf') + `<ellipse cx="20" cy="47" rx="8" ry="15" fill="#f4bccb" stroke="none"/>`) +
      ei(50, 44, 26, 28, '#a9b9d0') +
      vorm('M40 58Q39 88 56 91Q69 91 67 80Q62 75 58 80Q54 80 60 58Z', '#a9b9d0') +
      vlak('M40 52h20v12h-20z', '#a9b9d0') + lijn('M42 68h14M43 76h10', '#7286a3', 3) +
      oog(38, 42, 3.6) + oog(62, 42, 3.6) },
    { id: 'giraf', naam: 'giraf', t:
      vorm('M39 98L42 44L60 44L63 98Z', '#ffd24a') +
      stip(47, 58, 4, '#c7772a') + stip(56, 69, 4.5, '#c7772a') + stip(46, 81, 4.5, '#c7772a') + stip(57, 91, 3.5, '#c7772a') +
      ei(29, 25, 9, 4.5, '#ffd24a', 20) + ei(71, 25, 9, 4.5, '#ffd24a', -20) +
      lijn('M43 19v-9M57 19v-9', K, 4.5) + rond(43, 9, 3.5, '#c7772a') + rond(57, 9, 3.5, '#c7772a') +
      ei(50, 30, 15, 13, '#ffd24a') + ei(50, 41, 12.5, 9, '#ffe9ad') +
      oog(43, 28) + oog(57, 28) + oog(46, 39, 1.4) + oog(54, 39, 1.4) + lijn('M45 44.500q5 3 10 0', K, 2.6) },
    { id: 'vis', naam: 'vis', t:
      vorm('M24 50L6 32L11 50L6 68Z', '#ff9a3c') + vorm('M40 32Q54 12 68 34Z', '#ff9a3c') + vorm('M50 68l-5 14l16-10z', '#ff9a3c') +
      ei(52, 50, 32, 22, '#2ec4c6') + lijn('M34 41q6 9 0 18M46 37q7 13 0 26', '#178f95', 3) + lijn('M63 37Q56 50 63 63', '#178f95', 3) +
      rond(72, 44, 6, '#fff') + oog(73, 44, 2.6) + lijn('M82 55q-4 3-7 0', K, 2.8) +
      `<circle cx="90" cy="26" r="3.5" fill="none" stroke="#4aa8e8" stroke-width="2.5"/><circle cx="84" cy="15" r="2.5" fill="none" stroke="#4aa8e8" stroke-width="2.5"/>` },
    { id: 'kikker', naam: 'kikker', t:
      rond(31, 30, 15, '#6cc644') + rond(69, 30, 15, '#6cc644') + ei(50, 58, 39, 28, '#6cc644') +
      vlak('M20 40h60v14h-60z', '#6cc644') +
      rond(31, 30, 8.500, '#fff') + rond(69, 30, 8.500, '#fff') + oog(31, 31, 4.2) + oog(69, 31, 4.2) +
      lijn('M23 62Q50 84 77 62') + oog(45, 51, 1.6) + oog(55, 51, 1.6) + stip(22, 70, 4.500, '#ff9fb0') + stip(78, 70, 4.500, '#ff9fb0') },
    { id: 'eend', naam: 'eend', t:
      vorm('M20 66L7 50L28 58Z', '#ffd43b') + ei(47, 70, 32, 18, '#ffd43b') + rond(66, 38, 18, '#ffd43b') +
      vlak('M52 50h22v12h-22z', '#ffd43b') +
      vorm('M82 33Q98 35 95 40Q98 46 82 46Z', '#ff8a2a') + oog(70, 33, 3.2) +
      vorm('M32 66Q45 57 58 68Q47 81 32 66Z', '#f2ae17') + golf(92) },
    { id: 'varken', naam: 'varken', t:
      spiegel(vorm('M23 38Q12 12 40 21Z', '#ff8fae')) + rond(50, 54, 33, '#ffb3c7') +
      ei(50, 62, 15, 11, '#ff8fae') + `<ellipse cx="44.500" cy="62" rx="2.500" ry="4" fill="${K}" stroke="none"/><ellipse cx="55.500" cy="62" rx="2.500" ry="4" fill="${K}" stroke="none"/>` +
      oog(36, 45, 3.6) + oog(64, 45, 3.6) + lijn('M42 79q8 5 16 0', K, 3) },
    { id: 'uil', naam: 'uil', t:
      spiegel(vorm('M24 32L21 9L42 22Z', '#8e6bd6')) + ei(39, 94, 7, 3.500, '#ffb02e') + ei(61, 94, 7, 3.500, '#ffb02e') +
      ei(50, 56, 30, 37, '#8e6bd6') + ei(50, 70, 18, 20, '#dccdff') +
      lijn('M43 66l4 4l4-4M50 76l4 4l4-4M40 78l4 4l4-4', '#8e6bd6', 2.8) +
      spiegel(vorm('M21 50Q13 72 25 86Q31 70 27 50Z', '#6646b5')) +
      rond(38, 42, 12, '#fff') + rond(62, 42, 12, '#fff') + oog(39, 42, 5) + oog(61, 42, 5) +
      vorm('M45.500 52h9l-4.500 8z', '#ffb02e') },
    { id: 'slak', naam: 'slak', t:
      lijn('M78 40L74 25M84 40L89 25') + oog(74, 24, 3) + oog(89, 24, 3) +
      vorm('M9 84Q8 75 20 75L66 75Q74 75 74 62L74 46Q74 38 81 38Q88 38 88 46L88 70Q88 87 72 87L15 87Q9 87 9 84Z', '#f2cf8f') +
      rond(42, 53, 27, '#ef5a4c') + lijn('M42 53a4 4 0 0 1 8 0a8 8 0 0 1-16 0a12 12 0 0 1 24 0a16 16 0 0 1-32 0', '#fff1d6', 3.5) +
      oog(81, 49, 2.3) + lijn('M78 57q3 3 7 0', K, 2.6) },
    { id: 'vlinder', naam: 'vlinder', t:
      lijn('M48 34Q44 19 37 16M52 34Q56 19 63 16', K, 3) +
      spiegel(vorm('M50 46C40 12 6 8 9 36C10 53 34 56 50 50Z', '#e64fa8') + vorm('M50 52C34 54 13 62 19 79C26 93 46 85 50 60Z', '#4a9df0') +
        stip(27, 33, 6.500, '#ffd43b') + stip(32, 72, 4.500, '#fff')) +
      ei(50, 54, 5, 22, K) },
    { id: 'pinguin', naam: 'pinguïn', t:
      ei(37, 93, 10, 4.500, '#ff9a2a') + ei(63, 93, 10, 4.500, '#ff9a2a') +
      spiegel(vorm('M25 44Q9 62 15 78Q25 70 29 58Z', '#2f3447')) +
      ei(50, 53, 27, 39, '#2f3447') + `<ellipse cx="50" cy="62" rx="18" ry="27" fill="#fff" stroke="none"/>` +
      stip(41, 33, 5.500, '#fff') + stip(59, 33, 5.500, '#fff') + oog(41.500, 33.500, 2.6) + oog(58.500, 33.500, 2.6) +
      vorm('M44 41h12l-6 9z', '#ff9a2a') },
    { id: 'lieveheersbeestje', naam: 'lieveheersbeestje', t:
      lijn('M44 15Q40 6 33 6M56 15Q60 6 67 6', K, 3) +
      spiegel(lijn('M23 44L8 37M19 60L4 62M25 77L10 86', K, 4)) +
      rond(50, 25, 14, K) + rond(50, 59, 32, '#e8372c') + lijn('M50 27V91', K, 3) +
      spiegel(oog(34, 45, 6.500) + oog(30, 67, 6) + oog(40, 81, 4.500)) +
      stip(44.500, 21, 2.800, '#fff') + stip(55.500, 21, 2.800, '#fff') },
    { id: 'walvis', naam: 'walvis', t:
      lijn('M40 32V23M40 23Q34 9 25 16M40 23Q46 9 55 16', '#4aa8e8', 4.500) +
      vorm('M74 60Q82 40 96 36Q95 49 88 55Q97 58 98 69Q85 71 74 64Z', '#2f6fd0') +
      vorm('M5 62C5 42 24 36 42 36C62 36 75 48 83 61C75 81 56 87 40 87C19 87 5 81 5 62Z', '#2f6fd0') +
      vlak('M8 70C26 77 52 78 76 68C66 82 52 85.500 40 85.500C22 85.500 11 81 8 70Z', '#cfe6ff') +
      oog(24, 57, 3.4) + lijn('M11 68q8 6 17 2', K, 3) },
    { id: 'bij', naam: 'bij', t:
      ei(38, 30, 12, 19, '#d8f1ff', -25) + ei(60, 28, 12, 19, '#d8f1ff', 20) +
      lijn('M27 42Q23 29 14 29M33 40Q33 28 26 23', K, 3) + vorm('M80 54L95 60L80 66Z', K) +
      ei(50, 60, 32, 23, '#ffcf33') +
      vlak('M42 38Q36 60 42 82L52 83Q46 60 52 37Z', K) + vlak('M62 39Q57 60 62 81L70 78Q65 60 70 42Z', K) +
      `<ellipse cx="50" cy="60" rx="32" ry="23" fill="none"/>` + oog(28, 56, 3.6) + lijn('M22 66q5 5 10 1', K, 2.8) },
    { id: 'schildpad', naam: 'schildpad', t:
      vorm('M15 68L3 76L17 78Z', '#b5d86b') + blok(23, 66, 14, 24, 7, '#b5d86b') + blok(59, 66, 14, 24, 7, '#b5d86b') +
      ei(84, 57, 13, 11, '#b5d86b') +
      vorm('M11 72Q11 28 46 28Q81 28 81 72Z', '#1f9a8a') +
      lijn('M30 72L36 51L56 51L62 72M36 51L29 34M56 51L63 34', '#0e5f58', 3.2) +
      oog(88, 54, 2.6) + lijn('M84 63q4 2 8-1', K, 2.6) },
    { id: 'schaap', naam: 'schaap', t:
      blok(36, 72, 8, 22, 4, '#3a3550') + blok(60, 72, 8, 22, 4, '#3a3550') +
      wolk([[34, 50, 16], [46, 36, 16], [64, 36, 16], [78, 50, 15], [66, 66, 16], [46, 67, 16], [56, 52, 18]], '#f4ecd8') +
      ei(11, 42, 8, 4.500, '#3a3550', -25) + ei(37, 42, 8, 4.500, '#3a3550', 25) +
      ei(24, 52, 13, 16, '#3a3550') + rond(24, 35, 8, '#f4ecd8') +
      stip(19, 50, 3, '#fff') + stip(29, 50, 3, '#fff') + oog(19.500, 50.500, 1.4) + oog(28.500, 50.500, 1.4) }
  ];

  /* -------------------------------- ETEN -------------------------------- */
  const eten = [
    { id: 'appel', naam: 'appel', t:
      lijn('M50 28Q50 17 56 10', '#7a4a2b', 5) + vorm('M56 18Q70 4 82 13Q71 27 56 18Z', '#2f8f3e') +
      vorm('M50 30C36 20 12 28 14 54C16 79 34 95 50 87C66 95 84 79 86 54C88 28 64 20 50 30Z', '#9bd43a') +
      lijn('M25 46Q27 36 35 33', '#fff', 4.500) },
    { id: 'banaan', naam: 'banaan', t:
      vorm('M13 27l7-5l5 9l-8 5z', '#7a4a2b') +
      vorm('M18 30Q23 28 25 34C31 60 54 74 84 66Q91 68 87 75C58 93 18 79 14 36Q14 31 18 30Z', '#ffd93b') +
      lijn('M22 42C31 67 57 80 85 72', '#d9a400', 3) + rond(88, 70, 3.2, '#7a4a2b') },
    { id: 'aardbei', naam: 'aardbei', t:
      vorm('M50 94C24 79 11 54 18 38C24 25 76 25 82 38C89 54 76 79 50 94Z', '#f0443e') +
      [[36, 47], [50, 44], [64, 47], [29, 60], [43, 59], [57, 59], [71, 60], [38, 72], [51, 71], [63, 73], [50, 83]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="1.800" ry="2.600" fill="#ffe27a" stroke="none"/>`).join('') +
      vorm('M50 31L30 39L35 27L20 22L40 18L50 6L60 18L80 22L65 27L70 39Z', '#3fae4a') },
    { id: 'wortel', naam: 'wortel', t:
      vorm('M47 31Q38 10 26 9Q32 22 41 33Z', '#3fae4a') + vorm('M47 31Q47 8 54 3Q59 16 55 31Z', '#3fae4a') + vorm('M54 31Q66 12 78 13Q71 26 60 34Z', '#3fae4a') +
      vorm('M32 31Q50 22 68 31Q64 68 50 96Q36 68 32 31Z', '#ff8a2a') +
      lijn('M37 45h11M53 57h8M42 70h8', '#c4590c', 3) },
    { id: 'kersen', naam: 'kersen', t:
      lijn('M30 64Q36 34 56 14M70 66Q69 38 56 14', '#4f8f2f', 4) + vorm('M56 14Q72 0 90 11Q75 27 56 14Z', '#4fb84a') +
      rond(30, 71, 18, '#c4163a') + rond(70, 73, 18, '#c4163a') +
      lijn('M21 63q3-6 9-7M61 65q3-6 9-7', '#fff', 3.500) },
    { id: 'druiven', naam: 'druiven', t:
      lijn('M50 22V8h12', '#7a4a2b', 4.500) + vorm('M50 20Q32 4 18 16Q30 30 50 20Z', '#4fb84a') +
      [[23, 32], [41, 32], [59, 32], [77, 32], [32, 48], [50, 48], [68, 48], [41, 64], [59, 64], [50, 80]].map(p => rond(p[0], p[1], 10.500, '#8a4fd0') + `<path d="M${p[0] - 5} ${p[1] - 3}q1-3 4-4" fill="none" stroke="#d9c2ff" stroke-width="2.6"/>`).join('') },
    { id: 'watermeloen', naam: 'watermeloen', t:
      `<g transform="translate(0 -4)">` + vorm('M6 34A44 44 0 0 0 94 34Z', '#3fae4a') + vlak('M14 35.700A36 36 0 0 0 86 35.700Z', '#effbd9') + vlak('M19 35.700A31 31 0 0 0 81 35.700Z', '#ff4f5e') +
      [[35, 45], [50, 43], [65, 45], [42, 55], [58, 55], [50, 62]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="2" ry="3.200" fill="${K}" stroke="none"/>`).join('') + `</g>` },
    { id: 'sinaasappel', naam: 'sinaasappel', t:
      rond(50, 52, 40, '#ff9a1f') + stip(50, 52, 33, '#fff3d6') + stip(50, 52, 30, '#ffc04d') +
      `<path d="M50 22V82M20 52H80M28.800 30.800L71.200 73.200M71.200 30.800L28.800 73.200" fill="none" stroke="#fff3d6" stroke-width="3.500"/>` +
      stip(50, 52, 4, '#fff3d6') + vorm('M50 13Q58 0 72 6Q64 19 50 13Z', '#3fae4a') },
    { id: 'ijsje', naam: 'ijsje', t:
      vorm('M30 48L50 96L70 48Z', '#e8b061') + lijn('M35 58L57 78M41 73L62 58M46 84L66 54M33 50L52 66', '#b0722a', 2.4) +
      vorm('M26 38A24 24 0 1 1 74 38Q75 51 66 46Q60 55 52 47Q44 55 37 47Q27 51 26 38Z', '#ff8fc0') +
      lijn('M35 25q4-8 12-9', '#fff', 4) + streepjes([[56, 22, 4, 3, '#4a9df0'], [62, 34, 4, -3, '#ffd43b'], [42, 36, 5, 1, '#fff'], [52, 32, 1, 5, '#3fae4a']]) },
    { id: 'cupcake', naam: 'cupcake', t:
      vorm('M23 55H77L70 94H30Z', '#2ec4c6') + lijn('M36 57l3 35M50 57v35M64 57l-3 35', '#14868c', 3) +
      vorm('M19 56Q12 42 27 39Q25 25 42 27Q50 13 59 27Q76 25 73 39Q88 42 81 56Z', '#fff6e6') +
      rond(50, 15, 8.500, '#e8372c') + streepjes([[32, 46, 5, -2, '#ff8fc0'], [45, 38, 4, 3, '#4a9df0'], [60, 44, 5, -1, '#ffb02e'], [68, 49, 3, -4, '#8a4fd0'], [50, 49, 5, 1, '#3fae4a']]) },
    { id: 'kaas', naam: 'kaas', t:
      vorm('M8 54L64 22L92 46Z', '#ffe680') + vorm('M8 54L92 46L92 82L8 82Z', '#ffc928') +
      stip(29, 68, 6.500, '#e39a00') + stip(53, 62, 4, '#e39a00') + stip(73, 69, 7.500, '#e39a00') + stip(46, 76, 3, '#e39a00') +
      `<ellipse cx="60" cy="38" rx="5.500" ry="3.500" fill="#f0b400" stroke="none"/>` },
    { id: 'brood', naam: 'brood', t:
      vorm('M10 54C5 30 29 22 50 22C71 22 95 30 90 54L90 76Q90 83 83 83H17Q10 83 10 76Z', '#d98f45') +
      vlak('M13 62h74v14q0 4-4 4h-66q-4 0-4-4z', '#efc078') +
      lijn('M30 33l8 13M47 31l8 13M64 33l8 13', '#fff1d6', 5) },
    { id: 'ei', naam: 'gebakken ei', t:
      vorm('M48 11C62 3 75 19 85 28C97 40 87 56 89 68C91 85 70 93 56 87C44 81 34 95 21 85C7 75 16 58 12 46C7 28 30 20 48 11Z', '#fff') +
      rond(52, 50, 17.500, '#ffc41f') + lijn('M43 43q4-7 11-7', '#fff', 4) },
    { id: 'pizza', naam: 'pizza', t:
      vorm('M15 26Q50 12 85 26L50 96Z', '#ffd76a') +
      vorm('M11 24Q50 2 89 24Q91 33 84 35Q50 20 16 35Q9 33 11 24Z', '#c9813a') +
      rond(40, 46, 7.500, '#e8372c') + rond(60, 52, 6.500, '#e8372c') + rond(50, 71, 6, '#e8372c') +
      streepjes([[54, 37, 5, -2, '#3fae4a'], [40, 60, 4, 3, '#3fae4a'], [62, 66, -4, 3, '#3fae4a']]) },
    { id: 'donut', naam: 'donut', t:
      rond(50, 50, 41, '#e0a35a') +
      vorm('M50 16Q62 12 70 22Q84 26 82 40Q90 52 80 62Q80 78 64 78Q54 90 42 80Q26 84 22 68Q10 58 18 46Q14 30 30 26Q38 12 50 16Z', '#b98cf0') +
      rond(50, 50, 12, P) +
      streepjes([[34, 34, 5, -3, '#fff'], [60, 26, 5, 3, '#ffd43b'], [70, 44, 2, 6, '#ff5fa2'], [64, 64, 5, 2, '#fff'], [44, 70, 5, -2, '#ffd43b'], [28, 56, 2, 6, '#ff5fa2'], [48, 26, 1, 5, '#5cf0a0'], [72, 58, 4, -3, '#5cf0a0']]) },
    { id: 'lolly', naam: 'lolly', t:
      blok(46.500, 56, 7, 41, 3.500, '#fff') + rond(50, 36, 31, '#fff') +
      lijn('M48 36a5 5 0 0 1 10 0a10 10 0 0 1-20 0a15 15 0 0 1 30 0a20 20 0 0 1-40 0a25 25 0 0 1 50 0', '#3d8bf0', 6) +
      `<circle cx="50" cy="36" r="31" fill="none"/>` },
    { id: 'broccoli', naam: 'broccoli', t:
      vorm('M40 56L42 94H58L60 56Z', '#a6d854') + lijn('M50 66v18', '#6aa32a', 3) +
      wolk([[29, 46, 15], [45, 30, 16], [64, 33, 15], [73, 49, 13], [51, 50, 16]], '#2a8f43') +
      lijn('M36 38q3-5 8-6M58 30q4-2 8 0', '#6fcf7f', 3) },
    { id: 'frietjes', naam: 'frietjes', t:
      `<g fill="#ffd43b"><rect x="25" y="24" width="10" height="42" rx="2" transform="rotate(-10 30 45)"/><rect x="37" y="10" width="10" height="54" rx="2" transform="rotate(-3 42 37)"/><rect x="49" y="16" width="10" height="48" rx="2" transform="rotate(4 54 40)"/><rect x="62" y="22" width="10" height="42" rx="2" transform="rotate(12 67 43)"/><rect x="44" y="26" width="10" height="40" rx="2"/></g>` +
      vorm('M20 46Q50 60 80 46L71 94H29Z', '#e8372c') + rond(50, 74, 9, '#ffd43b') }
  ];

  /* ------------------------------ VAN ALLES ------------------------------ */
  const dingen = [
    { id: 'auto', naam: 'auto', t:
      vorm('M7 70V57Q7 50 15 50L25 50L35 32Q37 28 43 28H64Q70 28 73 32L84 50Q93 52 93 59V70Q93 75 88 75H12Q7 75 7 70Z', '#3d8bf0') +
      vorm('M41 34H52V50H32Z', '#dff3ff') + vorm('M58 34H66L76 50H58Z', '#dff3ff') +
      vlak('M86 56h7v6h-7z', '#ffd43b') + rond(28, 75, 10.500, K) + rond(72, 75, 10.500, K) + stip(28, 75, 4, '#cfd6e4') + stip(72, 75, 4, '#cfd6e4') },
    { id: 'raket', naam: 'raket', t:
      vorm('M41 80Q50 104 59 80Z', '#ffb02e') + spiegel(vorm('M35 58L18 84L38 77Z', '#e8372c')) +
      vorm('M50 5Q71 26 66 60L62 81H38L34 60Q29 26 50 5Z', '#f6f3ff') +
      vorm('M50 5Q60 15 64 29H36Q40 15 50 5Z', '#e8372c') + rond(50, 47, 9.500, '#5cc8ff') + lijn('M40 70h20', '#b9b3d6', 3) },
    { id: 'zeilboot', naam: 'zeilboot', t:
      lijn('M47 8V70', K, 4) + vorm('M47 8L62 13L47 19Z', '#e8372c') +
      vorm('M52 20L86 63H52Z', '#fff') + vorm('M42 28V63H17Z', '#fff') + lijn('M57 47h17M61 55h19', '#5cc8ff', 3) +
      vorm('M8 69H92L81 87H21Z', '#9a6234') + golf(93) },
    { id: 'luchtballon', naam: 'luchtballon', t:
      lijn('M42 72L44 83M58 72L56 83', K, 3) +
      vorm('M50 5C75 5 87 24 85 42C83 56 68 66 60 72H40C32 66 17 56 15 42C13 24 25 5 50 5Z', '#ff7a3d') +
      vorm('M50 5C39 20 37 50 44 72H56C63 50 61 20 50 5Z', '#ffd43b') +
      blok(41, 82, 18, 13, 3, '#9a6234') },
    { id: 'vliegtuig', naam: 'vliegtuig', t:
      vorm('M50 44L40 22H51L64 44Z', '#5cc8ff') + vorm('M15 45L7 21H22L33 45Z', '#5cc8ff') +
      vorm('M7 53Q7 44 20 43H70Q89 43 93 53Q89 62 70 62H20Q7 62 7 53Z', '#fff') +
      vorm('M76 46H85Q90 48 91 52H76Z', '#2f3447') + oog(34, 50, 2.8) + oog(45, 50, 2.8) + oog(56, 50, 2.8) + oog(67, 50, 2.8) +
      vorm('M44 57L29 84H44L64 57Z', '#5cc8ff') },
    { id: 'trein', naam: 'trein', t:
      wolk([[38, 9, 5.500], [47, 6, 4.500]], '#fff') + vorm('M20 14H36L33 32H23Z', '#2f3447') +
      blok(11, 31, 48, 36, 7, '#e8372c') + blok(54, 17, 33, 50, 4, '#e8372c') + blok(50, 11, 41, 9, 3.500, '#2f3447') +
      blok(62, 27, 17, 16, 2.500, '#dff3ff') + vorm('M11 58L3 70H13Z', '#ffd43b') + blok(8, 65, 84, 8, 3, '#2f3447') +
      rond(25, 81, 10, '#ffd43b') + rond(49, 81, 10, '#ffd43b') + rond(75, 81, 10, '#ffd43b') + oog(25, 81, 3) + oog(49, 81, 3) + oog(75, 81, 3) },
    { id: 'fiets', naam: 'fiets', t:
      `<circle cx="23" cy="66" r="17" fill="${P}" stroke-width="5"/><circle cx="77" cy="66" r="17" fill="${P}" stroke-width="5"/>` +
      buis('M23 66L40 40H66L77 66M40 40L52 66L66 40M52 66H23', '#19b5a5') +
      buis('M66 40L62 25H74', '#19b5a5') + lijn('M40 40L38 33', K, 5) + lijn('M31 32H46', K, 7) + oog(52, 66, 4.500) + oog(23, 66, 2.500) + oog(77, 66, 2.500) },
    { id: 'huis', naam: 'huis', t:
      blok(65, 16, 11, 22, 1, '#9a6234') + blok(19, 46, 62, 46, 1, '#ffd76a') + vorm('M8 49L50 12L92 49Z', '#e8372c') +
      blok(44, 64, 15, 28, 2, '#8a5a3a') + oog(55, 79, 1.800) + blok(25, 57, 13, 13, 1, '#bfe8ff') + blok(64, 57, 13, 13, 1, '#bfe8ff') },
    { id: 'zon', naam: 'zon', t:
      stralen(10, 27, 46, .2, '#ffa62b') + rond(50, 50, 26, '#ffd43b') +
      oog(41, 46) + oog(59, 46) + lijn('M40 56q10 9 20 0', K, 3) + stip(34, 55, 4, '#ffac8a') + stip(66, 55, 4, '#ffac8a') },
    { id: 'maan', naam: 'maan', t:
      rond(50, 50, 43, '#2b3a78') + vorm('M52 18A31 31 0 1 0 80 64A25 25 0 0 1 52 18Z', '#ffe89a') +
      ster(70, 30, 7) + ster(82, 46, 4.500) + ster(64, 46, 3.500) },
    { id: 'paraplu', naam: 'paraplu', t:
      lijn('M50 6V84Q50 93 42 93Q35 93 35 86', K, 4.500) +
      vorm('M7 52A43 43 0 0 1 93 52Q86 43 78.700 52Q71.500 43 64.300 52Q57 43 50 52Q43 43 35.700 52Q28.500 43 21.300 52Q14 43 7 52Z', '#e64fa8') +
      lijn('M50 10Q37 28 35.700 51M50 10Q63 28 64.300 51', '#a82672', 3) },
    { id: 'bal', naam: 'bal', t:
      partjes(40, ['#e8372c', '#fff', '#ffd43b', '#fff', '#3d8bf0', '#fff']) + rond(50, 50, 6, '#fff') +
      `<circle cx="50" cy="50" r="40" fill="none"/>` },
    { id: 'sleutel', naam: 'sleutel', t:
      `<g transform="rotate(-32 50 50)">` + vorm('M44 45H93V55H85V67H77V55H69V63H61V55H44Z', '#ffc928') + rond(27, 50, 21, '#ffc928') + rond(27, 50, 8.500, P) + `</g>` },
    { id: 'klok', naam: 'wekker', t:
      lijn('M27 84L20 95M73 84L80 95', K, 5.500) + lijn('M50 18V9', K, 4) + rond(25, 22, 10.500, '#ffc928') + rond(75, 22, 10.500, '#ffc928') +
      rond(50, 55, 36, '#35c9a5') + rond(50, 55, 26.500, '#fff') +
      lijn('M50 33v4M50 73v4M28 55h4M68 55h4', K, 2.6) + lijn('M50 55V39M50 55L63 61', K, 4) + oog(50, 55, 3) },
    { id: 'trommel', naam: 'trommel', t:
      vorm('M13 42V78A37 12 0 0 0 87 78V42Z', '#8e5be0') +
      lijn('M14 52L26 78L38 56L50 82L62 56L74 78L86 52', '#ffd43b', 3.500) +
      ei(50, 42, 37, 12, '#fff6e6') +
      buis('M18 8L42 38', '#e0a35a', 4) + buis('M82 8L58 38', '#e0a35a', 4) + rond(42, 38, 4.500, '#e0a35a') + rond(58, 38, 4.500, '#e0a35a') },
    { id: 'robot', naam: 'robot', t:
      lijn('M50 17V9', K, 4) + rond(50, 7, 4.500, '#e8372c') +
      blok(9, 54, 11, 25, 5.500, '#b8c2d6') + blok(80, 54, 11, 25, 5.500, '#b8c2d6') + blok(33, 80, 11, 15, 3, '#b8c2d6') + blok(56, 80, 11, 15, 3, '#b8c2d6') +
      blok(27, 16, 46, 33, 8, '#b8c2d6') + blok(23, 52, 54, 31, 6, '#8496b5') +
      rond(40, 30, 6.500, '#ffd43b') + rond(60, 30, 6.500, '#ffd43b') + oog(40, 30, 2.4) + oog(60, 30, 2.4) + lijn('M41 41.500h18', K, 4) +
      blok(37, 59, 26, 14, 2.500, '#e9f6ff') + stip(44, 66, 2.800, '#e8372c') + stip(56, 66, 2.800, '#3fae4a') },
    { id: 'cadeau', naam: 'cadeau', t:
      blok(15, 45, 70, 47, 3, '#9bd43a') + blok(10, 32, 80, 17, 3.500, '#b9e86a') +
      `<path d="M42.500 32H57.500V92H42.500Z" fill="#ff5fa2"/>` +
      spiegel(vorm('M50 32C40 8 16 10 22 26C26 35 42 32 50 32Z', '#ff5fa2')) + rond(50, 30, 5.500, '#ff5fa2') },
    { id: 'potlood', naam: 'potlood', t:
      `<g transform="rotate(-40 50 50)">` + blok(4, 39, 14, 22, 4, '#ff8fae') + blok(16, 39, 8, 22, 0, '#b8c2d6') +
      `<path d="M24 39H68V61H24Z" fill="#3fae4a"/>` + lijn('M24 50H68', '#2a7d34', 3) +
      vorm('M68 39L95 50L68 61Z', '#f2cf8f') + vorm('M85 46L95 50L85 54Z', K) + `</g>` }
  ];

  const teken = t => `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="${K}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${t}</g></svg>`;
  const maak = lijst => lijst.map(p => ({ id: p.id, naam: p.naam, svg: teken(p.t) }));

  self.PAREN_THEMAS = [
    { id: 'dieren', naam: 'Dieren', plaatjes: maak(dieren) },
    { id: 'eten', naam: 'Eten', plaatjes: maak(eten) },
    { id: 'dingen', naam: 'Van alles', plaatjes: maak(dingen) }
  ];
})();
