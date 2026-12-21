/* De platen van Kleuren op nummer. Elke plaat is een blad van 800 bij 600.

   Een plaat is een rij vlakken, van achter naar voor: wat later komt ligt bovenop. Het achterste vlak bedekt het
   hele blad, dus er blijft nooit een kiertje over. Van elk vlak telt het deel dat je nog ziet; daar komt het cijfer.
   - v('naam', pad)        een vlak in de kleur met die naam (de namen staan bovenaan elke plaat)
   - Z(pad, kleur)         een ingevuld detail dat er altijd al staat (pupil, glimlichtje)
   - L(pad, dikte, kleur)  een losse lijn die er altijd al staat (touw, snorhaar). Nooit dwars door een heel vlak.
   Een geheime plaat heeft twee namen: de tweede zie je pas als de plaat af is.
   Alle paden gebruiken alleen M, L, Q, C en Z met gewone getallen ("x y"), zodat T() ze kan verplaatsen en draaien.

   De nummers deelt plaat() zelf uit: buren op het palet krijgen kleuren die ver uit elkaar liggen.
   Het cijfer in elk vlak en de plek ervan rekent het spel zelf uit (index.html, 'meet'). */
(() => {
'use strict';
const f = v => Math.round(v * 10) / 10;
const pt = p => f(p[0]) + ' ' + f(p[1]);
const V = pts => 'M' + pts.map(pt).join('L') + 'Z';
const R = (x, y, w, h, r = 0) => r
  ? `M${f(x + r)} ${f(y)}L${f(x + w - r)} ${f(y)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}L${f(x + w)} ${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}L${f(x + r)} ${f(y + h)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}L${f(x)} ${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`
  : V([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const E = (x, y, rx, ry = rx) => {
  const a = rx * .5523, b = ry * .5523;
  return `M${f(x - rx)} ${f(y)}C${f(x - rx)} ${f(y - b)} ${f(x - a)} ${f(y - ry)} ${f(x)} ${f(y - ry)}C${f(x + a)} ${f(y - ry)} ${f(x + rx)} ${f(y - b)} ${f(x + rx)} ${f(y)}` +
    `C${f(x + rx)} ${f(y + b)} ${f(x + a)} ${f(y + ry)} ${f(x)} ${f(y + ry)}C${f(x - a)} ${f(y + ry)} ${f(x - rx)} ${f(y + b)} ${f(x - rx)} ${f(y)}Z`;
};
const C = (x, y, r) => E(x, y, r, r);
/* een vloeiende lijn door de punten; 'x y' van het begin plus de bochten, om zelf M of L voor te zetten */
const boog = p => {
  let d = pt(p[0]);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
  }
  return d;
};
/* een gesloten, vloeiende vorm door de punten */
const glad = (p, sp = 1) => {
  const n = p.length; let d = 'M' + pt(p[0]);
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${pt([b[0] + (c[0] - a[0]) / 6 * sp, b[1] + (c[1] - a[1]) / 6 * sp])} ${pt([c[0] - (e[0] - b[0]) / 6 * sp, c[1] - (e[1] - b[1]) / 6 * sp])} ${pt(c)}`;
  }
  return d + 'Z';
};
/* een golvende rand van links naar rechts; alles eronder hoort erbij */
const golf = (p, onder = 620) => 'M' + boog(p) + `L${f(p[p.length - 1][0])} ${onder}L${f(p[0][0])} ${onder}Z`;
/* een pad verplaatsen (x, y), groter maken (s), draaien (graden, met de klok mee) en eventueel spiegelen */
const T = (d, x, y, s = 1, draai = 0, spiegel = false) => {
  const a = draai * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, px, py) => {
    const u = (spiegel ? -px : +px) * s, w = py * s;
    return f(x + u * co - w * si) + ' ' + f(y + u * si + w * co);
  });
};
const rond = (x, y, r, n, draai = 0) => Array.from({ length: n }, (_, i) => {
  const a = (draai - 90 + i * 360 / n) * Math.PI / 180;
  return [x + r * Math.cos(a), y + r * Math.sin(a)];
});
const ster = (x, y, ro, ri, n = 5, draai = 0) => {
  const a = rond(x, y, ro, n, draai), b = rond(x, y, ri, n, draai + 180 / n);
  return V(a.flatMap((p, i) => [p, b[i]]));
};
const wolk = (x, y, s = 1) => T('M-60 20C-92 20 -94 -18 -62 -22C-62 -54 -18 -62 -4 -38C12 -64 60 -56 58 -22C90 -20 92 20 60 20Z', x, y, s);
/* een blaadje met de punt omhoog, van r1 tot r2 vanaf het midden, voor de mandala */
const blaadje = (r1, r2, w) => {
  const l = r2 - r1;
  return `M0 ${f(-r1)}C${f(w)} ${f(-r1 - .35 * l)} ${f(w)} ${f(-r2 + .3 * l)} 0 ${f(-r2)}C${f(-w)} ${f(-r2 + .3 * l)} ${f(-w)} ${f(-r1 - .35 * l)} 0 ${f(-r1)}Z`;
};
/* een taartpunt rond (x, y) */
const punt = (x, y, r, midden, breed) => {
  const p = [[x, y]];
  for (let i = 0; i <= 6; i++) { const a = (midden - breed / 2 + breed * i / 6 - 90) * Math.PI / 180; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  return V(p);
};
const v = (k, ...d) => d.flat(Infinity).map(pad => ({ v: k, d: pad }));
const Z = (d, c) => ({ z: 1, d, c });
const L = (d, w, c) => ({ l: 1, d, w, c });
const LUCHT = R(-10, -10, 820, 620);
const spiegelX = p => [800 - p[0], p[1]];

/* toeval dat elke keer hetzelfde uitvalt */
const toeval = zaad => () => { zaad |= 0; zaad = zaad + 0x6D2B79F5 | 0; let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- kleuren: hoe ver liggen twee kleuren uit elkaar (CIE Lab) ---------- */
const lab = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(u => u <= .04045 ? u / 12.92 : Math.pow((u + .055) / 1.055, 2.4));
  const x = (c[0] * .4124 + c[1] * .3576 + c[2] * .1805) / .95047, y = c[0] * .2126 + c[1] * .7152 + c[2] * .0722, z = (c[0] * .0193 + c[1] * .1192 + c[2] * .9505) / 1.08883;
  const g = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  return [116 * g(y) - 16, 500 * (g(x) - g(y)), 200 * (g(y) - g(z))];
};
const verschil = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

const PLATEN = [];
function plaat(id, naam, niveau, kleuren, items, naamAf) {
  items = items.flat(Infinity);
  const namen = Object.keys(kleuren).filter(k => items.some(o => o.v === k));     // een kleur die nergens voorkomt krijgt geen nummer
  /* De volgorde op het palet: buren moeten zo veel mogelijk van elkaar verschillen. Begin bij elke kleur een keer met
     'steeds de kleur die het meest verschilt van de vorige', wissel daarna paren om zolang dat helpt, en neem de beste rij. */
  const ver = (a, b) => verschil(kleuren[a], kleuren[b]);
  const waarde = rij => { let laagst = 1e9, som = 0; for (let i = 1; i < rij.length; i++) { const d = ver(rij[i - 1], rij[i]); laagst = Math.min(laagst, d); som += d; } return laagst * 1000 + som; };
  let volgorde = namen;
  for (const begin of namen) {
    const rij = [begin], over = namen.filter(k => k !== begin);
    while (over.length) {
      let beste = 0, verst = -1;
      over.forEach((k, i) => { const d = ver(rij[rij.length - 1], k); if (d > verst) { verst = d; beste = i; } });
      rij.push(over.splice(beste, 1)[0]);
    }
    for (let beter = true; beter;) {
      beter = false;
      for (let i = 0; i < rij.length; i++) for (let j = i + 1; j < rij.length; j++) {
        const was = waarde(rij); [rij[i], rij[j]] = [rij[j], rij[i]];
        if (waarde(rij) > was + 1e-6) beter = true; else [rij[i], rij[j]] = [rij[j], rij[i]];
      }
    }
    if (waarde(rij) > waarde(volgorde) + 1e-6 || volgorde === namen) volgorde = rij;
  }
  const nr = {}; volgorde.forEach((k, i) => { nr[k] = i + 1; });
  const vlakken = [], deco = [];
  for (const o of items) {
    if (o.v !== undefined) { if (!nr[o.v]) throw new Error(id + ': onbekende kleur ' + o.v); vlakken.push({ n: nr[o.v], d: o.d }); }
    else deco.push(o.z ? { k: 'z', d: o.d, c: o.c || '' } : { k: 'l', d: o.d, w: o.w || 4, c: o.c || '' });
  }
  PLATEN.push({ id, naam, naamAf: naamAf || naam, niveau, lijn: [0, 4.5, 3.6, 2.6][niveau], kleuren: volgorde.map(k => kleuren[k]), vlakken, deco });
}

/* ============================================ Makkelijk ============================================ */

{ /* luchtballon */
  const prof = [[62, 0], [72, 62], [100, 112], [150, 152], [230, 172], [320, 132], [385, 70], [425, 32]];
  const rand = u => prof.map(([y, w]) => [400 + u * w, y]);
  const baan = u => 'M' + boog(rand(u).reverse()) + 'L' + boog(rand(1)) + 'Z';
  plaat('ballon', 'Luchtballon', 1, { lucht: '#a9dcf7', rood: '#e5483c', wolk: '#f9e7bd', groen: '#6ec970', geel: '#ffcb3d', bruin: '#6a3d1e' }, [
    v('lucht', LUCHT),
    v('geel', C(690, 105, 54)),
    v('wolk', wolk(120, 150, 1.35), wolk(672, 318, 1.25)),
    v('groen', golf([[-10, 528], [150, 492], [330, 522], [520, 488], [700, 518], [810, 498]])),
    v('rood', baan(-1)), v('geel', baan(-.6)), v('rood', baan(-.2)), v('geel', baan(.2)), v('rood', baan(.6)),
    L('M371 426L375 470M429 426L425 470', 3.5),
    v('bruin', R(366, 468, 68, 52, 9)),
    v('groen', golf([[-10, 578], [200, 546], [420, 574], [640, 542], [810, 566]]))
  ]);
}

{ /* ijsje */
  const straal = i => { const a = (i * 45 + 22.5) * Math.PI / 180, b = a + Math.PI / 4; return V([[400, 300], [400 + 760 * Math.cos(a), 300 + 760 * Math.sin(a)], [400 + 760 * Math.cos(b), 300 + 760 * Math.sin(b)]]); };
  plaat('ijsje', 'IJsje', 1, { blauw: '#aadff2', framboos: '#e5457c', geel: '#ffe59a', bruin: '#7b4a2f', mint: '#7fd8b8', hoorn: '#e2a352' }, [
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => v(i % 2 ? 'geel' : 'blauw', straal(i))),
    v('hoorn', V([[308, 350], [492, 350], [400, 588]])),
    v('bruin', V([[334.2, 420], [465.8, 420], [400, 588]])),
    v('hoorn', V([[363, 495], [437, 495], [400, 588]])),
    v('framboos', C(336, 252, 84)), v('mint', C(464, 252, 84)), v('bruin', C(400, 150, 84)),
    v('hoorn', R(288, 308, 224, 46, 18)),
    L('M400 40Q404 18 426 12', 4),
    v('framboos', C(400, 62, 30))
  ]);
}

plaat('schildpad', 'Schildpad', 1, { lucht: '#ace0f6', bruin: '#8f5229', geel: '#ffd24a', groen: '#5ab267', zand: '#f4dba4', oranje: '#eb8231' }, [
  v('lucht', LUCHT),
  v('geel', C(118, 108, 60)),
  v('zand', golf([[-10, 468], [200, 452], [420, 466], [620, 450], [810, 462]])),
  v('groen', R(398, 420, 62, 96, 28), R(262, 420, 62, 96, 28)),
  v('groen', glad([[584, 402], [606, 330], [664, 300], [722, 330], [730, 388], [688, 424], [622, 428]])),
  v('oranje', 'M165 410C165 308 261 225 380 225C499 225 595 308 595 410Z'),
  v('geel', glad([[338, 258], [422, 258], [456, 304], [422, 352], [338, 352], [304, 304]], .6)),
  v('geel', glad([[212, 338], [268, 316], [296, 362], [268, 392], [206, 388]], .7), glad([[548, 338], [492, 316], [464, 362], [492, 392], [554, 388]], .7)),
  v('bruin', R(148, 392, 464, 48, 24)),
  v('groen', R(470, 424, 72, 100, 32), R(196, 424, 72, 100, 32)),
  Z(C(686, 346, 9)), L('M694 388Q710 396 722 380', 4)
]);

plaat('regenboog', 'Regenboog', 1, { lucht: '#aee5fc', rood: '#dd3d2c', groen: '#58b85c', wolk: '#f9e7bd', blauw: '#3b86dd', geel: '#ffd43f' }, [
  v('lucht', LUCHT),
  v('geel', C(104, 96, 56)),
  v('wolk', wolk(250, 82, .95), wolk(610, 100, 1.2)),
  v('rood', C(400, 520, 352)), v('geel', C(400, 520, 290)), v('groen', C(400, 520, 228)), v('blauw', C(400, 520, 166)), v('lucht', C(400, 520, 104)),
  v('groen', golf([[-10, 508], [200, 478], [400, 498], [600, 476], [810, 506]])),
  v('wolk', wolk(72, 482, 1.3), wolk(732, 480, 1.3))
]);

plaat('papegaai', 'Papegaai', 1, { lucht: '#a7dfec', rood: '#ec4835', groen: '#47ab59', geel: '#ffd23f', blauw: '#2c78d4', bruin: '#6b4226' }, [
  v('lucht', LUCHT),
  v('groen', T('M0 0C60 -70 190 -70 260 0C190 70 60 70 0 0Z', 40, 250, 1, -38), T('M0 0C60 -70 190 -70 260 0C190 70 60 70 0 0Z', 770, 330, 1, 215), T('M0 0C60 -70 190 -70 260 0C190 70 60 70 0 0Z', 560, 110, .9, -20)),
  v('blauw', V([[372, 400], [424, 400], [414, 610], [352, 610]])), v('geel', V([[424, 400], [476, 400], [488, 610], [414, 610]])), v('rood', V([[476, 400], [520, 380], [562, 610], [488, 610]])),
  v('bruin', R(90, 432, 620, 48, 24)),
  v('rood', glad([[352, 196], [440, 180], [506, 250], [522, 350], [478, 440], [392, 452], [338, 392], [322, 280]])),
  v('blauw', glad([[430, 240], [500, 286], [528, 372], [498, 462], [444, 420], [418, 330]])),
  v('geel', glad([[436, 252], [492, 290], [500, 336], [450, 330], [428, 296]])),
  v('rood', C(352, 186, 84)),
  v('geel', E(346, 190, 50, 46)),
  v('bruin', 'M292 132C232 132 204 186 226 262C250 246 276 226 300 222C306 190 304 158 292 132Z'),
  Z(C(330, 176, 11)), Z(C(334, 172, 3.5), '#ffffff'),
  L('M380 452L376 436M410 452L414 436', 5)
]);

/* ============================================ Gewoon ============================================ */

{ /* vos */
  const A = [205, 58], B = [168, 236], Cc = [305, 186], D = [400, 214], G = [400, 336], K = [305, 286], Ee = [138, 348], I = [335, 396], Fp = [254, 456], H = [400, 416], N = [400, 532];
  const m = p => p.map(spiegelX);
  const den = (x, y, s) => [v('groen', V([[x - 62 * s, y], [x, y], [x, y - 200 * s]])), v('donker', V([[x, y], [x + 62 * s, y], [x, y - 200 * s]]))];
  plaat('vos', 'Vos', 2, { lucht: '#ade4d8', oranje: '#f2852f', donker: '#3a2925', zon: '#ffe38f', roest: '#b24a14', groen: '#3f8f5c', room: '#f3e9bd', zand: '#d6b681', mos: '#82cba3' }, [
    v('lucht', LUCHT),
    v('zon', C(400, 270, 250)),
    v('mos', golf([[-10, 420], [120, 380], [260, 410], [400, 380], [540, 410], [680, 378], [810, 418]])),
    den(72, 540, 1.25), den(196, 520, .95), den(610, 520, .95), den(736, 545, 1.3),
    v('groen', golf([[-10, 540], [200, 520], [400, 545], [600, 520], [810, 540]])),
    v('roest', V([Fp, N, [400, 610], [196, 610]])), v('oranje', V(m([Fp, N, [400, 610], [196, 610]]))),
    v('room', V([[338, 610], [400, 532], [462, 610]])),
    v('oranje', V([A, B, Cc])), v('roest', V(m([A, B, Cc]))),
    v('donker', V([[214, 102], [200, 214], [278, 187]]), V(m([[214, 102], [200, 214], [278, 187]]))),
    v('roest', V([B, Cc, K, Ee])), v('oranje', V(m([B, Cc, K, Ee]))),
    v('oranje', V([Cc, D, G, K])), v('roest', V(m([Cc, D, G, K]))),
    v('room', V([Ee, K, I, Fp])), v('zand', V(m([Ee, K, I, Fp]))),
    v('roest', V([K, G, H, I])), v('oranje', V(m([K, G, H, I]))),
    v('zand', V([I, H, N, Fp])), v('room', V(m([I, H, N, Fp]))),
    v('donker', V([[366, 478], [434, 478], [400, 524]])),
    Z(E(326, 330, 13, 10)), Z(E(474, 330, 13, 10)), Z(C(330, 327, 3), '#ffffff'), Z(C(478, 327, 3), '#ffffff')
  ]);
}

{ /* vuurtoren */
  const hw = y => 38 + (y - 170) / 270 * 22, ys = [170, 224, 278, 332, 386, 440];
  const toren = [];
  for (let i = 0; i < 5; i++) {
    const a = ys[i], b = ys[i + 1], rood = i % 2 === 0;
    toren.push(v(rood ? 'rood' : 'room', V([[520 - hw(a), a], [520 + hw(a), a], [520 + hw(b), b], [520 - hw(b), b]])));
    toren.push(v(rood ? 'wijn' : 'grijs', V([[520 + .22 * hw(a), a], [520 + hw(a), a], [520 + hw(b), b], [520 + .22 * hw(b), b]])));
  }
  const golven = (y, n, uit) => golf(Array.from({ length: n + 1 }, (_, i) => [-10 + 820 * i / n, y + (i % 2 ? -uit : uit)]));
  plaat('vuurtoren', 'Vuurtoren', 2, { licht: '#c3e6f7', rood: '#d8413a', zee: '#2c79b4', geel: '#ffd659', rots: '#5d6072', room: '#f6e6bc', wijn: '#9b2a33', blauw: '#7cc4eb', grijs: '#bdb4a3' }, [
    v('blauw', LUCHT),
    v('licht', golf([[-10, 214], [200, 198], [420, 222], [640, 196], [810, 212]])),
    v('geel', C(662, 92, 46)),
    v('room', wolk(150, 128, 1.15), wolk(372, 74, .8), wolk(250, 300, .95)),
    v('zee', golven(400, 8, 5)),
    v('rots', V([[392, 496], [428, 442], [478, 426], [562, 432], [622, 452], [668, 500], [650, 530], [410, 530]])),
    v('grijs', V([[428, 442], [478, 426], [516, 470], [470, 502], [412, 494]])),
    v('rots', V([[236, 520], [262, 474], [306, 462], [340, 486], [352, 524]])), v('grijs', V([[262, 474], [306, 462], [318, 500], [268, 512]])),
    toren,
    v('rots', 'M507 440L507 412Q520 394 533 412L533 440Z'),
    v('rots', R(510, 292, 20, 28, 9)),
    v('geel', R(491, 102, 58, 54)),
    v('rood', V([[478, 104], [520, 60], [520, 104]])), v('wijn', V([[520, 104], [520, 60], [562, 104]])),
    v('rots', R(466, 152, 108, 20, 5)),
    v('blauw', golven(506, 6, 7)), v('zee', golven(556, 8, 6)),
    Z(C(520, 56, 7)),
    L('M96 232Q110 218 124 232Q138 218 152 232', 3.5), L('M590 250Q602 238 614 250Q626 238 638 250', 3.5), L('M700 300Q710 290 720 300Q730 290 740 300', 3.5)
  ]);
}

{ /* uil */
  const blad = 'M0 0C14 -18 40 -18 56 0C40 18 14 18 0 0Z', schub = 'M-19 -9L19 -9C19 16 -19 16 -19 -9Z';
  const ster4 = (x, y, r) => ster(x, y, r, r * .42, 4);
  const lijf = [[400, 118], [500, 160], [546, 280], [532, 420], [470, 500], [400, 514], [330, 500], [268, 420], [254, 280], [300, 160]];
  const vleugel = [[262, 258], [300, 300], [312, 400], [290, 472], [260, 440], [244, 350]];
  plaat('uil', 'Uil', 2, { nacht: '#1c2657', maan: '#ffe38a', blauw: '#3a4c9c', oranje: '#f0872a', groen: '#3d9460', room: '#f6e2ba', bruin: '#7d4d30', tak: '#3f2a22', kaneel: '#c08b4d' }, [
    v('nacht', LUCHT),
    v('blauw', C(400, 300, 258)),
    v('maan', C(672, 96, 56)), v('room', C(654, 84, 13), C(690, 114, 10)),
    v('maan', ster4(110, 84, 28), ster4(232, 44, 24), ster4(62, 250, 25), ster4(548, 46, 25), ster4(744, 262, 27), ster4(84, 420, 24)),
    v('tak', R(40, 505, 720, 36, 18)),
    v('groen', T(blad, 108, 506, 1.5, -128), T(blad, 150, 540, 1.4, 128), T(blad, 692, 506, 1.5, -52), T(blad, 650, 540, 1.4, 52)),
    v('bruin', V([[292, 178], [282, 86], [368, 136]]), V([[508, 178], [518, 86], [432, 136]])),
    v('kaneel', glad(lijf)),
    v('bruin', 'M298 168Q400 104 502 168L400 226Z'),
    v('bruin', glad(vleugel), glad(vleugel.map(spiegelX))),
    v('room', E(400, 402, 86, 104)),
    v('kaneel', [[372, 350], [428, 350], [344, 396], [400, 396], [456, 396], [372, 442], [428, 442]].map(p => T(schub, p[0], p[1]))),
    v('room', C(344, 236, 56), C(456, 236, 56)),
    v('maan', C(344, 236, 36), C(456, 236, 36)),
    v('oranje', V([[382, 262], [418, 262], [400, 304]])),
    v('oranje', E(364, 508, 24, 15), E(436, 508, 24, 15)),
    Z(C(344, 236, 18)), Z(C(456, 236, 18)), Z(C(351, 229, 5), '#ffffff'), Z(C(463, 229, 5), '#ffffff')
  ]);
}

{ /* raket */
  const r = d => T(d, 372, 292, 1.5, 28);
  const ster4 = (x, y, s) => ster(x, y, s, s * .44, 4);
  plaat('raket', 'Raket', 2, { ruimte: '#1a1a40', geel: '#ffd43f', paars: '#8f55dd', wit: '#dbe3f3', rood: '#e23b49', blauw: '#4fc0f5', nevel: '#3b2f7d', oranje: '#ff8a2a', grijs: '#a4adc6' }, [
    v('ruimte', LUCHT),
    v('nevel', glad([[520, -20], [700, 60], [830, 220], [830, 420], [700, 330], [600, 180]])),
    v('nevel', C(150, 520, 150)), v('paars', C(132, 500, 122)), v('nevel', C(96, 470, 22), C(168, 540, 28), C(180, 442, 15)),
    v('oranje', C(668, 132, 70)), v('geel', C(654, 116, 46)),
    v('geel', ster4(72, 72, 28), ster4(262, 50, 25), ster4(470, 76, 25), ster4(566, 336, 25), ster4(738, 462, 27), ster4(528, 540, 25), ster4(58, 290, 25)),
    v('blauw', glad([[690, 560], [730, 520], [790, 470], [748, 540], [712, 582]])), v('wit', C(700, 562, 22)),
    v('oranje', r('M-26 88C-42 130 -12 150 0 204C12 150 42 130 26 88Z')), v('geel', r('M-14 88C-22 118 -6 130 0 160C6 130 22 118 14 88Z')),
    v('rood', r('M-48 18L-98 86L-98 114L-48 72Z'), r('M48 18L98 86L98 114L48 72Z')),
    v('wit', r('M0 -152C52 -110 62 -30 50 72L-50 72C-62 -30 -52 -110 0 -152Z')),
    v('grijs', r('M0 -152C52 -110 62 -30 50 72L14 72C24 -20 16 -100 0 -152Z')),
    v('rood', r('M0 -154C24 -134 40 -108 48 -78L-48 -78C-40 -108 -24 -134 0 -154Z')),
    v('rood', r(C(-6, -22, 34))), v('blauw', r(C(-6, -22, 22))),
    v('grijs', r('M-36 70L36 70L27 92L-27 92Z')),
    [[150, 150], [300, 210], [610, 250], [460, 470], [250, 380], [720, 350], [420, 30], [90, 190], [600, 440]].map(p => Z(C(p[0], p[1], 3.2), '#ffffff'))
  ]);
}

{ /* molen met tulpen */
  const VP = [250, 322], xs = [-420, -180, 20, 190, 340, 480, 620, 780, 980, 1300];
  /* tussen de banen met bloemen ligt donkere aarde: daar steken de groene bladeren van de tulpen goed tegen af */
  const veld = ['rood', 'kastanje', 'geel', 'kastanje', 'roze', 'kastanje', 'rood', 'kastanje', 'geel'];
  const wiek = 'M2 -34L42 -34L42 -178L2 -178Z', hub = [622, 232];
  const tulp = (x, y, s, kleur, hart) => [
    L(T('M0 30C2 70 -2 100 0 150', x, y, s), 5 * s, '#2f7d3c'),
    v('groen', T('M0 146C-44 120 -56 76 -34 40C-18 74 -6 108 0 146Z', x, y, s), T('M0 146C44 120 56 76 34 40C18 74 6 108 0 146Z', x, y, s)),
    v(kleur, T('M-34 -44C-34 10 -12 34 0 34C12 34 34 10 34 -44L16 -20L0 -48L-16 -20Z', x, y, s)),
    v(hart, T('M-11 -24L0 -48L11 -24C11 4 5 22 0 30C-5 22 -11 4 -11 -24Z', x, y, s))
  ];
  plaat('molen', 'Molen', 2, { lucht: '#addcf3', rood: '#f14741', groen: '#52a64f', roze: '#f593b6', bruin: '#9b591b', wolk: '#f9e7bd', donker: '#4a3a3a', geel: '#ffd43f', kastanje: '#7a4628' }, [
    v('lucht', LUCHT),
    v('geel', C(120, 96, 48)),
    v('wolk', wolk(300, 110, 1.1), wolk(520, 60, .8), wolk(730, 150, .9)),
    veld.map((k, i) => v(k, V([VP, [xs[i + 1], 620], [xs[i], 620]]))),
    v('groen', golf([[-10, 318], [200, 306], [420, 320], [640, 304], [810, 316]], 352)),
    v('bruin', V([[556, 478], [688, 478], [660, 250], [584, 250]])), v('kastanje', V([[642, 478], [688, 478], [660, 250], [634, 250]])),
    v('donker', 'M574 252Q622 176 670 252Z'),
    v('donker', 'M606 478L606 436Q622 414 638 436L638 478Z'),
    v('geel', R(596, 318, 26, 32, 4)),
    v('donker', R(552, 374, 140, 14, 4)),
    v('groen', E(622, 484, 132, 24)),
    [18, 108, 198, 288].map(a => v('wolk', T(wiek, hub[0], hub[1], 1, a))),
    [18, 108, 198, 288].map(a => L(T('M0 0L0 -182', hub[0], hub[1], 1, a), 5)),
    Z(C(hub[0], hub[1], 10)),
    tulp(112, 398, 1.45, 'rood', 'roze'), tulp(262, 432, 1.3, 'geel', 'wolk'), tulp(404, 410, 1.4, 'roze', 'rood')
  ]);
}

/* ============================================ Veel ============================================ */

{ /* mandala */
  const cx = 400, cy = 300, om = d => T(d, cx, cy);
  const ring = (n, d, begin, kleur) => Array.from({ length: n }, (_, i) => v(kleur(i), T(d, cx, cy, 1, begin + i * 360 / n)));
  const taart = (n, r, begin, kleur) => Array.from({ length: n }, (_, i) => v(kleur(i), punt(cx, cy, r, begin + i * 360 / n, 360 / n)));
  const om2 = (a, b) => i => i % 2 ? b : a;
  plaat('mandala', 'Mandala', 3, { nacht: '#1b2452', geel: '#ffd34d', paars: '#7d47c2', mint: '#a4ebd3', rood: '#c9303f', blauw: '#4cb0ea', oranje: '#f3892c', groen: '#14877f', roze: '#f28dae', indigo: '#44358c', room: '#f5e8bd', fuchsia: '#d6347b' }, [
    v('nacht', R(-10, -10, 410, 620), R(400, -10, 410, 620)),
    taart(12, 294, 15, om2('groen', 'indigo')),
    ring(12, blaadje(170, 290, 50), 0, om2('fuchsia', 'paars')),
    ring(12, blaadje(196, 266, 24), 0, om2('roze', 'blauw')),
    taart(12, 204, 0, om2('geel', 'oranje')),
    ring(12, blaadje(128, 202, 30), 15, om2('rood', 'room')),
    taart(6, 150, 30, om2('mint', 'blauw')),
    ring(6, blaadje(40, 150, 56), 0, om2('oranje', 'fuchsia')),
    ring(6, blaadje(66, 132, 24), 0, om2('geel', 'room')),
    v('indigo', om(C(0, 0, 54))),
    ring(6, C(0, -36, 11), 30, () => 'mint'),
    v('geel', om(C(0, 0, 19)))
  ]);
}

/* ---------- geheime platen: een plaatje in scherven. Pas tijdens het kleuren zie je wat het is. ----------
   Het plaatje bestaat uit lagen (elk een veelhoek, van achter naar voor). Een rooster met scheve hokjes snijdt elke laag
   in stukken. Elk stuk wordt een eigen vlak; om en om krijgt het de lichte of de donkere tint van zijn laag. */
function scherven(o) {
  const rnd = toeval(o.zaad), kol = o.kol, rij = o.rij, bw = 800 / kol, bh = 600 / rij;
  const P = [];
  for (let j = 0; j <= rij; j++) for (let i = 0; i <= kol; i++) {
    const rand = i === 0 || i === kol, top = j === 0 || j === rij;
    P.push([i * bw + (rand ? 0 : (rnd() - .5) * bw * o.schud), j * bh + (top ? 0 : (rnd() - .5) * bh * o.schud)]);
  }
  const p = (i, j) => P[j * (kol + 1) + i];
  const cellen = [];
  for (let j = 0; j < rij; j++) for (let i = 0; i < kol; i++) {
    const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1);
    if (!o.driehoek) cellen.push({ v: [a, b, c, d], i, j, om: (i + j) % 2 });
    else if ((i + j) % 2) cellen.push({ v: [a, b, c], i, j, om: 0 }, { v: [a, c, d], i, j, om: 1 });
    else cellen.push({ v: [a, b, d], i, j, om: 0 }, { v: [b, c, d], i, j, om: 1 });
  }
  const binnen = (q, veel) => { let in_ = false; for (let i = 0, j = veel.length - 1; i < veel.length; j = i++) { const a = veel[i], b = veel[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) in_ = !in_; } return in_; };
  const opp = veel => { let s = 0; for (let i = 0; i < veel.length; i++) { const a = veel[i], b = veel[(i + 1) % veel.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  /* een veelhoek afsnijden op een bol hokje (Sutherland-Hodgman) */
  const knip = (veel, cel) => {
    const richting = opp(cel) > 0 ? 1 : -1; let uit = veel;
    for (let i = 0; i < cel.length && uit.length; i++) {
      const a = cel[i], b = cel[(i + 1) % cel.length], inp = uit; uit = [];
      const kant = q => richting * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]));
      for (let k = 0; k < inp.length; k++) {
        const s = inp[k], e = inp[(k + 1) % inp.length], ks = kant(s), ke = kant(e);
        if (ks >= 0) uit.push(s);
        if ((ks >= 0) !== (ke >= 0)) { const t = ks / (ks - ke); uit.push([s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t]); }
      }
    }
    return uit;
  };
  /* Eerst van elk hokje de ondergrond (het hele hokje), daarna laag voor laag de stukken die erbovenop liggen.
     Zo ligt er nooit een randje van een ondergrond over een stuk van het hokje ernaast. */
  const stapels = o.lagen.map(() => []);
  for (const cel of cellen) {
    const xs = cel.v.map(q => q[0]), ys = cel.v.map(q => q[1]);
    const telling = o.lagen.map(() => 0); let totaal = 0;
    for (let y = Math.min(...ys) + 2; y < Math.max(...ys); y += 4) for (let x = Math.min(...xs) + 2; x < Math.max(...xs); x += 4) {
      if (!binnen([x, y], cel.v)) continue;
      totaal++;
      for (let l = o.lagen.length - 1; l >= 0; l--) if (!o.lagen[l].veel || binnen([x, y], o.lagen[l].veel)) { telling[l]++; break; }
    }
    let eerste = true;
    o.lagen.forEach((laag, l) => {
      if (telling[l] < totaal * o.drempel) return;
      const tint = laag.tint(cel);
      if (eerste) { stapels[0].push(v(tint, V(cel.v))); eerste = false; return; }
      const stuk = knip(laag.veel, cel.v);
      if (stuk.length >= 3) stapels[l].push(v(tint, V(stuk)));
    });
  }
  return stapels;
}
const cirkel = (x, y, r, n = 40) => rond(x, y, r, n);
/* punten langs een vloeiende gesloten vorm; een punt dat twee keer achter elkaar staat geeft een scherpe hoek */
const vloei = (p, stappen = 5) => {
  const uit = [], n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    for (let s = 0; s < stappen; s++) {
      const t = s / stappen, t2 = t * t, t3 = t2 * t;
      uit.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t3)));
    }
  }
  return uit;
};

{ /* geheim: kat bij de maan */
  const om = (a, b) => cel => cel.om ? b : a;
  const kat = vloei([[450, 150], [450, 150], [470, 192], [490, 186], [510, 192], [530, 150], [530, 150], [542, 212], [540, 246], [524, 276], [548, 312], [566, 352], [574, 396], [578, 424], [610, 426], [640, 412], [654, 386], [648, 356], [660, 338], [680, 356], [686, 394], [670, 432], [634, 454], [590, 462], [420, 462], [402, 442], [406, 396], [420, 350], [444, 310], [462, 280], [446, 262], [438, 240], [440, 212]], 4);
  const heuvel = [[-10, 610], [-10, 500]].concat(vloei([[-10, 500], [-10, 500], [140, 462], [300, 452], [460, 458], [640, 448], [810, 470], [810, 470]], 5).slice(5, -5), [[810, 470], [810, 610]]);
  plaat('geheim-nacht', 'Geheim 1', 3, { nacht: '#141a4b', geel: '#ffe68f', gras: '#2e8f62', inkt: '#1f1a24', blauw: '#4b71c0', licht: '#f5e8bd', bos: '#195c46', zee: '#2f4190', pruim: '#4b3d63', hemel: '#7f9ad6' },
    scherven({ zaad: 2, kol: 7, rij: 5, schud: .42, drempel: .06, lagen: [
      { tint: cel => [['nacht', 'zee'], ['zee', 'nacht'], ['zee', 'blauw'], ['blauw', 'hemel'], ['hemel', 'blauw']][cel.j][cel.om] },
      { veel: cirkel(516, 228, 168), tint: om('geel', 'licht') },
      { veel: heuvel, tint: om('bos', 'gras') },
      { veel: kat, tint: om('inkt', 'pruim') }
    ] }), 'Kat bij de maan');
}

{ /* geheim: zeilboot bij de ondergaande zon */
  const om = (a, b) => cel => cel.om ? b : a;
  plaat('geheim-zee', 'Geheim 2', 3, { paars: '#43246f', geel: '#ffd644', zee: '#1d5d8c', room: '#f4e4cc', roze: '#d8527f', water: '#3a92c0', koraal: '#f5895a', roest: '#6b2f2c', lila: '#8b4fb8', amber: '#fbbd58', zand: '#e1bc89', steen: '#a34a3f', licht: '#f7ea9d' },
    scherven({ zaad: 28, kol: 6, rij: 4, schud: .36, drempel: .07, driehoek: true, lagen: [
      { tint: cel => [['paars', 'lila'], ['lila', 'roze'], ['roze', 'koraal'], ['koraal', 'amber']][cel.j][cel.om] },
      { veel: cirkel(196, 392, 124), tint: om('geel', 'licht') },
      { veel: [[-10, 398], [810, 398], [810, 610], [-10, 610]], tint: om('zee', 'water') },
      { veel: [[372, 452], [700, 452], [652, 516], [420, 516]], tint: om('paars', 'lila') },
      { veel: [[544, 96], [544, 436], [712, 436]], tint: om('room', 'zand') },
      { veel: [[526, 168], [526, 436], [384, 436]], tint: om('steen', 'roest') }
    ] }), 'Zeilboot in de avond');
}

{ /* koraalrif */
  const vis = (x, y, s, sp, lijf, streep, vin) => {
    const t = d => T(d, x, y, s, 0, sp);
    return [
      v(vin, t('M-48 0L-96 -36Q-82 0 -96 36Z')), v(vin, t('M-30 -26Q0 -92 40 -22Z')),
      v(lijf, t(E(0, 0, 62, 38))),
      v(streep, t('M-19 -36Q-5 0 -19 36L13 37Q27 0 13 -37Z')),
      Z(t(C(38, -8, 5.5)))
    ];
  };
  const wier = (x, y, h, b, k) => v(k, glad([[x - b, y], [x - b * .6, y - h * .35], [x - b * 1.3, y - h * .7], [x, y - h], [x + b * .5, y - h * .68], [x + b * 1.1, y - h * .33], [x + b, y]], .9));
  const bol = (x, y, r, a, b) => [v(a, `M${x - r} ${y}C${x - r} ${f(y - r * 1.25)} ${x + r} ${f(y - r * 1.25)} ${x + r} ${y}Z`), v(b, C(x - r * .42, y - r * .42, r * .27))];
  const kwal = (x, y, s) => [L(T('M-22 0Q-30 30 -20 58M0 0Q-8 34 2 66M22 0Q14 30 24 58', x, y, s), 3.5 * s), v('roze', T('M-40 2C-40 -52 40 -52 40 2Z', x, y, s)), v('wit', T('M-24 -6C-22 -30 6 -34 6 -34C-8 -26 -10 -14 -10 -6Z', x, y, s))];
  plaat('rif', 'Koraalrif', 3, { licht: '#7cc8d7', rood: '#d73732', diep: '#1c76ae', geel: '#ffd23f', paars: '#6a4cc0', zand: '#f2d8a0', groen: '#2f9f66', roze: '#ff7698', water: '#45addb', oranje: '#ff9433', wit: '#d6eaf8', steen: '#70748a', oker: '#caa05c', bos: '#17694c' }, [
    v('licht', LUCHT),
    v('water', golf([[-10, 186], [160, 170], [330, 192], [520, 168], [690, 190], [810, 174]])),
    v('diep', golf([[-10, 372], [140, 352], [320, 378], [500, 350], [680, 376], [810, 356]])),
    v('steen', V([[-10, 540], [-10, 396], [44, 352], [112, 372], [150, 440], [168, 540]])), v('oker', V([[44, 352], [112, 372], [96, 430], [30, 420]])),
    v('steen', V([[640, 540], [662, 420], [716, 372], [782, 388], [810, 440], [810, 540]])), v('oker', V([[716, 372], [782, 388], [770, 440], [700, 430]])),
    wier(210, 520, 190, 22, 'groen'), wier(262, 520, 130, 18, 'bos'), wier(590, 520, 170, 20, 'bos'), wier(548, 520, 110, 17, 'groen'),
    v('zand', golf([[-10, 500], [150, 486], [320, 504], [500, 484], [680, 500], [810, 488]])),
    wier(400, 560, 120, 20, 'groen'), wier(742, 560, 150, 20, 'groen'), wier(60, 560, 120, 19, 'bos'),
    bol(318, 520, 52, 'roze', 'wit'), bol(486, 528, 40, 'oranje', 'geel'), bol(672, 524, 44, 'paars', 'roze'),
    v('oker', golf([[-10, 556], [170, 540], [350, 560], [540, 542], [700, 562], [810, 546]])),
    v('rood', ster(170, 566, 36, 16, 5, 10)),
    vis(250, 110, 1.15, false, 'geel', 'paars', 'oranje'),
    vis(560, 104, 1.05, true, 'rood', 'wit', 'oranje'),
    vis(430, 250, 1.3, false, 'oranje', 'wit', 'rood'),
    vis(160, 284, 1, true, 'paars', 'geel', 'roze'),
    vis(660, 290, 1.05, true, 'geel', 'diep', 'groen'),
    vis(330, 424, 1, false, 'roze', 'paars', 'rood'),
    kwal(92, 110, 1.1), kwal(720, 150, .9),
    v('wit', C(400, 84, 15), C(424, 44, 10), C(372, 150, 11), C(560, 200, 13), C(590, 420, 14), C(612, 380, 9.5), C(40, 226, 12), C(470, 388, 10))
  ]);
}

{ /* stad in de avond */
  const rnd = toeval(11);
  const blokken = [[0, 112, 318, 'navy'], [112, 100, 236, 'blauw'], [212, 132, 388, 'groen'], [344, 104, 196, 'navy'], [448, 116, 300, 'blauw'], [564, 98, 372, 'groen'], [662, 138, 262, 'navy']];
  const huizen = blokken.map(([x, b, top, kleur]) => {
    /* grote ramen, niet te veel, en het licht is overal anders: zo is er van elk nummer wat te doen */
    const kol = Math.floor((b - 12) / 40), stap = (b - 12) / kol, ramen = [];
    for (let y = top + 24; y + 36 < 598; y += 56) for (let i = 0; i < kol; i++) {
      const kans = rnd(), tint = rnd();
      if (kans < .52) ramen.push(v(tint < .3 ? 'geel' : tint < .52 ? 'oranje' : tint < .72 ? 'maan' : tint < .88 ? 'roze' : 'rood', R(x + 6 + i * stap + (stap - 28) / 2, y, 28, 36, 3)));
    }
    return [v(kleur, R(x, top, b + 1, 620 - top)), ramen];
  });
  const ster4 = (x, y, r) => ster(x, y, r, r * .42, 4);
  plaat('stad', 'Stad in de avond', 3, { indigo: '#2a1b5e', geel: '#ffd84a', blauw: '#4d7cc2', roze: '#c94f8d', groen: '#007677', oranje: '#f79a55', navy: '#18233f', maan: '#f6e8bb', paars: '#6a3f9a', rood: '#b3364a' }, [
    v('indigo', LUCHT),
    v('paars', golf([[-10, 138], [200, 128], [420, 144], [640, 126], [810, 138]])),
    v('roze', golf([[-10, 214], [180, 224], [400, 210], [620, 226], [810, 212]])),
    v('oranje', golf([[-10, 288], [220, 278], [440, 292], [660, 276], [810, 286]])),
    v('maan', C(600, 66, 42)),
    v('maan', ster4(66, 62, 27), ster4(196, 84, 24), ster4(310, 48, 26), ster4(452, 84, 24), ster4(726, 60, 27)),
    v('indigo', V([[-10, 610], [-10, 268], [150, 268], [150, 260], [176, 242], [202, 260], [202, 348], [360, 348], [360, 250], [440, 250], [440, 266], [544, 266], [544, 240], [590, 240], [590, 334], [650, 334], [650, 270], [700, 270], [700, 200], [810, 200], [810, 610]])),
    huizen,
    v('rood', V([[204, 390], [352, 390], [278, 330]]), V([[556, 374], [670, 374], [613, 322]])),
    L('M396 196L396 150M162 236L162 196M150 210L174 210', 4)
  ]);
}

self.NK_PLATEN = PLATEN;
self.NK_NIVEAUS = ['', 'Makkelijk', 'Gewoon', 'Veel'];
self.NK_KLEURVERSCHIL = verschil;
})();
