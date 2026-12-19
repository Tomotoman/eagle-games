/* De platen van "Zoek de verschillen".
   Elke plaat is een tekening van 400 bij 400, opgebouwd uit losse onderdelen (in volgorde van achter naar voor).
   Bij een plaat hoort een lijst MOGELIJKE verschillen. Een verschil hoort bij precies een onderdeel en zegt hoe dat
   onderdeel er dan uitziet (alt). Verder: soort (kleur, weg, erbij, groot, spiegel, plek, aantal, vorm),
   n = hoe duidelijk (1 groot en duidelijk, 2 gewoon, 3 klein), en het raakgebied: een cirkel (x, y, r).
   Alles wat door een verschil verandert ligt binnen die cirkel; dat wordt machinaal nagekeken. */
(() => {
'use strict';
const I = '#2f2a45';
const NS = ' stroke="none"';
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${ex}/>`;
const C = (x, y, r, f, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${ex}/>`;
const E = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${ex}/>`;
const P = (d, f, ex = '') => `<path d="${d}" fill="${f}"${ex}/>`;
const L = (d, k = I, w = 2.6) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}"/>`;
const op = (x, y, s, inh, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${inh}</g>`;
const draai = (x, y, hoek, inh) => `<g transform="rotate(${hoek} ${x} ${y})">${inh}</g>`;
const oog = (x, y, r = 1.7) => C(x, y, r, I, NS);
const schaduw = d => P(d, I, NS + ' fill-opacity=".2"');
const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* ---------- vaste figuren; (x, y) is het midden, tenzij anders gezegd ---------- */
const wolk = (x, y, s = 1, k = '#fff') => op(x, y, s, P('M-26 14h50a13 13 0 0 0 3-25a17 17 0 0 0-31-7a12 12 0 0 0-20 7a13 13 0 0 0-2 25z', k));
const zon = (x, y, s = 1, n = 8) => op(x, y, s, reeks(n, i => { const a = i * 2 * Math.PI / n, c = Math.cos(a), z = Math.sin(a);
  return L(`M${(c * 21).toFixed(1)} ${(z * 21).toFixed(1)}L${(c * 30).toFixed(1)} ${(z * 30).toFixed(1)}`, '#f39a1d', 4.5); }) + C(0, 0, 16, '#ffd23f'));
const maan = (x, y, s = 1, k = '#ffe9a3') => op(x, y, s, P('M6-17a17.500 17.500 0 1 0 0 34a14 14 0 1 1 0-34z', k));
const sterPad = (r1, r2) => reeks(10, i => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }) + 'z';
const ster = (x, y, s = 1, k = '#ffd23f') => op(x, y, s, P(sterPad(11, 4.8), k));
const hart = (x, y, s = 1, k = '#e2574c') => op(x, y, s, P('M0 10c-14-9-16-20-8-23 4-1 8 2 8 6 0-4 4-7 8-6 8 3 6 14-8 23z', k));
const vogel = (x, y, s, k, flip) => op(x, y, s, P('M-11 2l-12-7 3 11z', k) + E(0, 1, 13, 9, k) + C(10, -7, 6.5, k) + P('M15.500-9l8 2.500-8 2.500z', '#f39a1d') +
  schaduw('M-7 0q6-9 13 0q-6 7-13 0z') + oog(12, -8, 1.4), flip);
const vlinder = (x, y, s, k) => op(x, y, s, E(-8, -5, 8, 9, k) + E(8, -5, 8, 9, k) + E(-6, 7, 6, 6, k) + E(6, 7, 6, 6, k) + E(0, 0, 2.2, 10, I, NS) + L('M-1-9q-3-6-6-6M1-9q3-6 6-6', I, 1.6));
const bloem = (x, y, s, k, n = 5) => op(x, y, s, L('M0 6v24', '#3f8f4f', 3.4) + P('M0 22q9-9 13 0q-7 5-13 0z', '#58b368') +
  reeks(n, i => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return C((Math.cos(a) * 8).toFixed(1), (Math.sin(a) * 8).toFixed(1), 6, k); }) + C(0, 0, 4.6, '#ffb03b'));
/* boom en den: (x, y) is de voet van de stam */
const boom = (x, y, s = 1, k = '#4fae5e') => op(x, y, s, P('M-5 0v-30h10v30z', '#9a6338') +
  P('M0-78c14 0 22 9 21 19 9 3 13 12 9 21-4 9-14 11-21 8-5 4-13 4-18 0-7 3-17 1-21-8-4-9 0-18 9-21-1-10 7-19 21-19z', k));
const den = (x, y, s = 1, k = '#2f8f6b') => op(x, y, s, P('M-4 0v-12h8v12z', '#8a5a33') + P('M0-70l-17 24h8l-14 19h9l-13 16h54l-13-16h9l-14-19h8z', k));
const struik = (x, y, s = 1, k = '#3f9a59') => op(x, y, s, P('M-28 14c-9-4-8-17 2-19 0-10 12-14 18-8 7-6 19-1 18 8 9 1 11 14 2 19z', k));
const appel = (x, y, s = 1, k = '#e2574c') => op(x, y, s, C(0, 0, 6.5, k) + L('M0-6q1-4 4-5', I, 1.8));
const ballon = (x, y, s, k) => op(x, y, s, L('M0 19q-5 10 2 24', I, 1.6) + E(0, 0, 13, 16, k) + P('M-3 16h6l-3 4z', k) + L('M-6-7q2-5 6-5', '#fff', 2.2));
const paddenstoel = (x, y, s, k, n = 3) => op(x, y, s, P('M-6 14c1-6 1-10 0-15h12c-1 5-1 9 0 15z', '#fff3dd') + P('M-18 0c0-13 9-19 18-19s18 6 18 19z', k) +
  [[-8, -7, 3], [6, -11, 3.2], [0, -4, 2.4], [-2, -14, 2.2], [11, -4, 2.2]].slice(0, n).map(p => C(p[0], p[1], p[2], '#fff', NS)).join(''));
const vis = (x, y, s, k, n = 2, flip) => op(x, y, s, P('M-13 0l-13-10v20z', k) + P('M-5-9q5-9 11-2z', k) + E(0, 0, 17, 10.5, k) +
  [-7, -1, 5].slice(0, n).map(px => L(`M${px}-8q4 8 0 16`, '#fff', 2.6)).join('') + C(10, -2, 2.8, '#fff', NS) + oog(10.6, -2, 1.4), flip);
const eend = (x, y, s, k = '#fff', flip) => op(x, y, s, P('M-20 0c0-8 6-10 12-8l9 1c2-8 0-14 6-16 6-2 12 3 10 9l-3 6c3 9-4 16-15 16h-9c-6 0-10-3-10-8z', k) +
  P('M16-14l10 2-10 4z', '#f39a1d') + oog(11, -17, 1.4) + L('M-9 0q6 6 13 0', I, 2), flip);
const kip = (x, y, s, k = '#fff', flip) => op(x, y, s, L('M-4 13v8m-3 0h6M5 13v8m-3 0h6', '#f39a1d', 2.4) + P('M-13 0l-11-11 2 15z', k) + E(-2, 2, 15, 12, k) + C(11, -10, 7.5, k) +
  P('M6-16q1-7 4-2q2-7 5 0z', '#e2574c') + P('M17.500-12l7 3-7 2z', '#f39a1d') + C(15, -3.5, 2.4, '#e2574c') + oog(12, -11, 1.4) + L('M-9 2q6 7 13 0', I, 2), flip);
const koe = (x, y, s, k, flip) => op(x, y, s, L('M-39-6q-8 6-5 18', I, 2.6) + R(-31, 10, 8, 20, k, 2) + R(-18, 12, 8, 18, k, 2) + R(4, 12, 8, 18, k, 2) + R(16, 10, 8, 20, k, 2) +
  E(-10, 19, 7, 4.5, '#f7b7b0') + E(-6, 0, 33, 19, k) + P('M-26-11q9-5 15 2q-2 10-13 9q-9-2-2-11z', '#4a3b63', NS) + P('M0 4q8-3 12 3q-3 8-11 6q-5-3-1-9z', '#4a3b63', NS) +
  P('M22-24l-5-7 9 3zM40-24l5-7-9 3z', '#f2dcae') + E(31, -13, 12, 11, k) + E(34, -6, 8.5, 6, '#f7b7b0') + oog(27, -16) + oog(36, -16) + oog(31.500, -6, 1) + oog(37, -6, 1), flip);
const varken = (x, y, s, k = '#f7b7b0', flip) => op(x, y, s, L('M-25-4q-7-2-5-8q4-2 4 3', I, 2.2) + R(-17, 8, 7, 12, k, 2) + R(6, 8, 7, 12, k, 2) + E(-3, 0, 23, 15, k) +
  P('M10-13l1-9 8 6z', k) + C(17, -3, 12, k) + E(25, -1, 6, 5, '#f08f9a') + oog(23.500, -1, 1) + oog(27, -1, 1) + oog(15, -7), flip);
const kat = (x, y, s, k, flip) => op(x, y, s, L('M10 13c13 1 15-9 9-17', I, 7.5) + L('M10 13c13 1 15-9 9-17', k, 3.6) + P('M-11 16c-3-12 0-22 9-22s12 10 9 22z', k) +
  P('M-9-17l-1-11 9 6zM7-17l1-11-9 6z', k) + C(-1, -12, 9.5, k) + oog(-4.5, -13) + oog(2.5, -13) + P('M-2.500-9.500h3l-1.500 2z', '#f08f9a', NS) + L('M-12-9h-6M10-9h6', I, 1.2), flip);
const hond = (x, y, s, k, flip) => op(x, y, s, L('M-17-6q-8-6-6-14', I, 7) + L('M-17-6q-8-6-6-14', k, 3.4) + R(-16, 4, 7, 15, k, 2) + R(9, 4, 7, 15, k, 2) + R(-19, -9, 36, 17, k, 8) +
  C(19, -15, 9.5, k) + E(27, -12, 5.5, 4.5, k) + C(31, -13.5, 1.9, I, NS) + P('M13-22c-5 2-6 10-3 14 4 0 6-6 6-12z', '#6b4226') + oog(21, -17), flip);
/* kind: (x, y) is tussen de voeten; o = { shirt, haar, broek, huid, muts } */
const kind = (x, y, s, o = {}, flip) => { const huid = o.huid || '#f6cfae'; return op(x, y, s,
  P('M-8-20h7v17h-7zM1-20h7v17h-7z', o.broek || '#3f6fb5') + R(-10, -5, 9, 5, '#5a3a2a', 2) + R(1, -5, 9, 5, '#5a3a2a', 2) +
  L('M-11-40l-8 14M11-40l8 14', I, 7.5) + L('M-11-40l-8 14M11-40l8 14', huid, 4) +
  P('M-11-20v-17c0-5 5-8 11-8s11 3 11 8v17z', o.shirt || '#e2574c') + C(0, -55, 11, huid) +
  P('M-11-56c0-9 5-13 11-13s11 4 11 13c-3-5-7-7-11-7s-8 2-11 7z', o.haar || '#7a4a25') + oog(-4, -54) + oog(4, -54) + L('M-4-49q4 3 8 0', I, 1.8) +
  (o.muts ? P('M-12-60c0-10 5-14 12-14s12 4 12 14z', o.muts) + C(0, -75, 4, '#fff') : ''), flip); };
const kwal = (x, y, s, k, n = 4) => op(x, y, s, reeks(n, i => { const px = n === 1 ? 0 : -10.5 + i * 21 / (n - 1); return L(`M${px.toFixed(1)} 0q-4 7 0 13t0 13`, k, 3); }) +
  P('M-15 1c0-13 7-19 15-19s15 6 15 19z', k) + oog(-5, -7) + oog(5, -7));
const zeester = (x, y, s, k) => op(x, y, s, P(sterPad(15, 7), k) + C(0, -5, 1.5, '#fff', NS) + C(-5, 3, 1.5, '#fff', NS) + C(5, 3, 1.5, '#fff', NS));
const schelp = (x, y, s, k) => op(x, y, s, P('M0 9l-13-9c0-9 6-14 13-14s13 5 13 14z', k) + L('M0 9v-22M0 9l-8-19M0 9l8-19', I, 1.4));
const krab = (x, y, s, k, flip) => op(x, y, s, L('M-12 5l-9 6M-10 8l-6 8M12 5l9 6M10 8l6 8M-13-4l-8-6M13-4l8-10', I, 2.4) + C(-22, -12, 5, k) + C(22, -17, 8, k) +
  L('M-5-8v-7M5-8v-7', I, 2) + E(0, 0, 15, 10, k) + C(-5, -16, 2.6, '#fff') + C(5, -16, 2.6, '#fff') + L('M-5 3q5 4 10 0', I, 1.8), flip);
const zeilboot = (x, y, s, k, flip) => op(x, y, s, L('M0 6v-42') + P('M3-34l22 34h-22z', k) + P('M-3-27l-17 27h17z', '#fff') + P('M-26 6h52l-9 13h-34z', '#b9793f'), flip);
const vlag = (x, y, s, k) => op(x, y, s, L('M0 0v-30') + P('M0-30l19 6-19 6z', k));
const emmer = (x, y, s, k) => op(x, y, s, L('M-11-10q11-17 22 0', I, 2.2) + P('M-12-10h24l-4 22h-16z', k));
const bal = (x, y, s, k1, k2) => op(x, y, s, C(0, 0, 14, k1) + P('M0-14q9 14 0 28q-9-14 0-28z', k2) + L('M-14 0q14-7 28 0', I, 2));
const raket = (x, y, s, k, n = 2, flip) => op(x, y, s, P('M-6 12q6 22 6 22t6-22z', '#ffb03b') + P('M-10 2l-11 14h11zM10 2l11 14h-11z', k) +
  P('M0-38c11 9 13 30 11 50h-22c-2-20 0-41 11-50z', '#f4f1ea') + P('M0-38c5 4 8 10 9.500 17h-19c1.500-7 4.500-13 9.500-17z', k) +
  (n === 3 ? [-14, -3, 7] : [-10, 3]).map(py => C(0, py, 4.4, '#8fd3ff')).join(''), flip);
const ufo = (x, y, s, k, n = 3) => op(x, y, s, P('M-13-4c0-11 6-15 13-15s13 4 13 15z', '#bfe6ff') + E(0, 0, 29, 9.5, k) +
  reeks(n, i => C((n === 1 ? 0 : -18 + i * 36 / (n - 1)).toFixed(1), 1, 3, '#ffd23f')));
const raam = (x, y, w, h, k = '#bfe6ff') => R(x, y, w, h, k) + L(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, I, 1.8);
const gras = (x, y, k = '#3f8f4f') => L(`M${x - 6} ${y}q1-7-2-10M${x} ${y}v-12M${x + 6} ${y}q-1-7 2-10`, k, 2.2);
const ei = (x, y) => E(x, y, 5.5, 7, '#fff8e8');

/* ---------- platen ---------- */
const PLATEN = [];
function plaat(id, naam, bouw) {
  const delen = [], verschillen = [];
  const d = (deel, svg) => { delen.push([deel, svg]); };
  const v = (deel, soort, n, x, y, r, alt) => { let vid = deel + '-' + soort; while (verschillen.some(w => w.id === vid)) vid += '2'; verschillen.push({ id: vid, deel, soort, n, x, y, r, alt }); };
  bouw(d, v);
  PLATEN.push({ id, naam, delen, verschillen });
}

/* ---------- meer figuren ---------- */
const dubbel = (d, k, w) => L(d, I, w + 4) + L(d, k, w);
const duikboot = (x, y, s, k) => op(x, y, s, P('M-46-10q-10 10 0 20z', '#8d8f9c') + R(-10, -30, 22, 16, k, 4) + E(0, 0, 46, 22, k) +
  C(-18, 0, 7, '#bfe6ff') + C(2, 0, 7, '#bfe6ff') + C(22, 0, 7, '#bfe6ff') + L('M-34 12q34 12 70 0', I, 1.6));
const octopus = (x, y, s, k) => op(x, y, s, dubbel('M-16 8q-8 16-16 22M-6 12q-4 16-2 26M6 12q4 16 2 26M16 8q8 16 16 22', k, 6) + C(0, -6, 22, k) +
  C(-8, -8, 5.5, '#fff') + C(8, -8, 5.5, '#fff') + oog(-7, -7, 2.2) + oog(9, -7, 2.2) + L('M-5 4q5 4 10 0', I, 2));
const zeepaard = (x, y, s, k) => op(x, y, s, P('M6-13l11 2-10 5z', k) + P('M0-18c8 0 10 8 6 14c6 6 6 18-2 22c-8 4-12-4-6-8c4-2 2-8-4-10c-6-4-6-18 6-18z', k) + oog(3, -11, 1.5));
const schildpad = (x, y, s, flip) => op(x, y, s, P('M-14 10l-8 15 13-7zM12 10l10 15-15-7zM-14-10l-10-12 15 4zM12-10l10-12-15 4z', '#7cc254') + P('M-22-3l-11 3 11 3z', '#7cc254') +
  C(27, -2, 8.5, '#7cc254') + oog(30, -4) + E(0, 0, 24, 16, '#3f9a59') + L('M-10-13l4 26M10-13l-4 26M-22-2h44', '#2c6e42', 1.8), flip);
const anker = (x, y, s) => op(x, y, s, dubbel('M0-20v42M-11-10h22M-20 4q2 18 20 18t20-18', '#8d99ae', 5) + C(0, -26, 5.5, 'none', ` stroke="${I}" stroke-width="7"`) + C(0, -26, 5.5, 'none', ' stroke="#8d99ae" stroke-width="3"'));
/* koraal: (x, y) is de voet */
const koraal = (x, y, s, k) => op(x, y, s, P('M-5 0v-22q-14-4-14-20q0-6 5-6t5 6q0 8 4 9v-22q0-6 5-6t5 6v16q4-1 4-7q0-6 5-6t5 6q0 14-14 18v28z', k));
/* astronaut: (x, y) is tussen de voeten */
const astronaut = (x, y, s) => op(x, y, s, R(-18, -46, 8, 24, '#c9cfe0', 3) + R(-11, -24, 9, 22, '#fff', 3) + R(2, -24, 9, 22, '#fff', 3) + R(-13, -6, 12, 6, '#8d99ae', 3) + R(1, -6, 12, 6, '#8d99ae', 3) +
  dubbel('M-13-42l-7 16M13-42l7 16', '#fff', 5) + R(-14, -50, 28, 30, '#fff', 9) + R(-6, -40, 12, 8, '#e2574c', 2) + C(0, -61, 14, '#fff') + E(1, -61, 9.5, 8.5, '#2d3a78') + L('M-3-65q3-3 7-2', '#8fd3ff', 2));
const satelliet = (x, y, s, flip) => op(x, y, s, R(-35, -7, 24, 14, '#3f51b5') + R(11, -7, 24, 14, '#ffb03b') + L('M-27-7v14M-19-7v14M19-7v14M27-7v14', '#8fd3ff', 1.4) +
  L('M4-10l8-12', I, 2) + P('M4-26q10-2 14 8z', '#fff') + R(-9, -11, 18, 22, '#c9cfe0', 3) + C(0, 0, 4, '#ffd23f'), flip);
const maanauto = (x, y, k) => op(x, y, 1, L('M22-12v-18', I, 2) + C(22, -32, 3.5, '#ffd23f') + C(-20, 10, 9, '#4a3b63') + C(20, 10, 9, '#4a3b63') + C(-20, 10, 3, '#c9cfe0') + C(20, 10, 3, '#c9cfe0') +
  R(-30, -12, 60, 18, k, 6) + R(-20, -8, 16, 8, '#bfe6ff', 2));
const alien = (x, y, s, k) => op(x, y, s, L('M-6-17l-5-11M6-17l5-11', I, 2) + C(-11, -29, 3, '#ffd23f') + C(11, -29, 3, '#ffd23f') + P('M-16 8c-2-16 4-26 16-26s18 10 16 26z', k) +
  C(-6, -6, 5.5, '#fff') + C(6, -6, 5.5, '#fff') + oog(-5, -5, 2.4) + oog(7, -5, 2.4) + L('M-4 3q4 3 8 0', I, 1.8));
const uil = (x, y, s, k = '#8a5a33') => op(x, y, s, P('M-12-14l-2-9 8 4zM12-14l2-9-8 4z', k) + E(0, 0, 15, 19, k) + E(0, 6, 9, 11, '#f2dcae') + C(-6, -8, 6.5, '#fff') + C(6, -8, 6.5, '#fff') +
  oog(-6, -8, 2.6) + oog(6, -8, 2.6) + P('M-2.500-3h5l-2.500 5z', '#f39a1d') + L('M-6 19v3M6 19v3', '#f39a1d', 3));
const vos = (x, y, s, flip) => op(x, y, s, P('M-12 22c-20 4-28-10-22-28 6 8 14 10 22 14z', '#e8622c') + P('M-34-6c-2-5-1-9 0-11 4 4 7 7 9 11z', '#fff') + P('M-14 24c-4-18 2-32 14-32s14 14 12 32z', '#e8622c') +
  P('M3 24c-2-10 0-18 5-22 4 6 5 14 4 22z', '#fff') + P('M4-18v-13l10 8zM15-22l7-10 3 12z', '#e8622c') + C(12, -12, 11.5, '#e8622c') + P('M18-13l17 6-15 5z', '#fff') + C(34, -7, 2.2, I, NS) + oog(15, -15), flip);
const eekhoorn = (x, y, s, flip) => op(x, y, s, P('M-6 18c-18 0-22-18-13-31 7-8 17-6 17 3-6-3-11 2-9 8 2 7 6 11 9 20z', '#c9661d') + E(5, 7, 10, 13, '#e08a3c') + P('M6-16l1-9 7 6z', '#e08a3c') +
  C(11, -10, 8.5, '#e08a3c') + oog(14, -12) + C(19.500, -8, 1.3, I, NS) + C(17, 3, 4.5, '#8a5a33'), flip);
const egel = (x, y, s) => op(x, y, s, P('M-22 10l-4-6 5-2-3-7 6-1-1-7 6 1 1-7 6 3 3-6 5 4 4-5 4 6 6-3 1 7 6 0-2 7 5 3-4 5 2 8z', '#7a5a3a') +
  P('M12 10c0-10 6-14 12-10l7 6c-2 4-8 4-19 4z', '#f2dcae') + C(31, 5.5, 2.3, I, NS) + oog(21, 2) + L('M-12 10v4M0 10v4M10 10v4', I, 2.4));
const konijn = (x, y, s, k = '#f1ebe1') => op(x, y, s, C(13, 15, 5, '#fff') + E(-5, -27, 4, 11, k) + E(5, -27, 4, 11, k) + E(0, 8, 14, 13, k) + C(0, -10, 10.5, k) +
  oog(-4, -12) + oog(4, -12) + P('M-2-7h4l-2 2.500z', '#f08f9a', NS) + L('M-5 21h-4M5 21h4', I, 2.4));
const slak = (x, y, s) => op(x, y, s, L('M14-6l3-8M19-5l5-6', I, 1.8) + P('M-18 10h28c7 0 10-6 8-15l5 0c2 11-3 21-12 21h-29z', '#f2dcae') + C(-3, -4, 11, '#e0a15a') + L('M-3-4q5-1 4 4q-2 5-7 3q-5-3-2-9', I, 1.6));
const pinguin = (x, y, s, flip) => op(x, y, s, E(-5, 28, 7, 3.5, '#f39a1d') + E(8, 28, 7, 3.5, '#f39a1d') + P('M12-15l13 3-13 4z', '#f39a1d') + E(0, 4, 16, 24, '#3a3f5c') + E(3, 9, 10, 17, '#fff') +
  P('M-12-4c-9 8-9 18-5 24z', '#3a3f5c') + C(6, -13, 3, '#fff', NS) + oog(7, -13, 1.6) + R(-13, -3, 27, 6, '#e2574c', 3) + P('M-9 3l-4 13 7-2z', '#e2574c'), flip);
const slee = (x, y, k) => op(x, y, 1, L('M-34 14h58q12 0 12-12', '#8a5a33', 3.4) + L('M-22 3v11M16 3v11', I, 2.4) + R(-31, -9, 60, 13, k, 3));
const cadeau = (x, y, k) => op(x, y, 1, R(-18, -8, 36, 26, k, 2) + R(-21, -17, 42, 10, k, 2) + R(-4, -17, 8, 35, '#fff') + P('M0-17c-10-12-16-2-6 0zM0-17c10-12 16-2 6 0z', '#fff'));
const pompoen = (x, y, s) => op(x, y, s, P('M-3-16q0-8 6-9l1 4q-3 1-2 5z', '#3f8f4f') + E(0, 0, 22, 17, '#ff9f43') + L('M-8-15q-8 15 0 30M8-15q8 15 0 30M0-17v34', '#c9661d', 1.8));
const mand = (x, y, s) => op(x, y, s, L('M-18-6q18-36 36 0', '#8a5a33', 4) + E(-7, -8, 10, 6.5, '#e8b36a') + E(8, -9, 9, 6.5, '#f2c98a') + P('M-22-6h44l-6 26h-32z', '#c99a4b') + L('M-19 2h38M-17 11h34', '#8a5a33', 1.8));
plaat('boerderij', 'Boerderij', (d, v) => {
  d('lucht', R(0, 0, 400, 400, '#aee0f7', 0, NS));
  d('zon', zon(52, 50, 1.3)); v('zon', 'weg', 1, 52, 50, 44, '');
  d('wolk1', wolk(165, 44, .8)); v('wolk1', 'plek', 2, 165, 52, 40, wolk(165, 64, .8));
  d('vogel', vogel(250, 62, 1, '#e2574c')); v('vogel', 'spiegel', 2, 250, 60, 36, vogel(250, 62, 1, '#e2574c', 1));
  d('wolk2', wolk(338, 40, .9)); v('wolk2', 'weg', 1, 338, 38, 40, '');
  d('ballonnetje', ''); v('ballonnetje', 'erbij', 3, 194, 128, 36, ballon(194, 120, .6, '#ff8fc4'));
  d('heuvels', P('M-5 200q95-55 195-25t215-30v260H-5z', '#a5d86e') + P('M-5 252q125-25 245-5t165-8v170H-5z', '#84c75a') + L('M30 215q10-6 20 0M150 196q10-6 20 0', '#84c75a', 2.4));
  d('schoorsteen', R(306, 120, 13, 34, '#a8553a')); v('schoorsteen', 'weg', 3, 312, 133, 36, '');
  d('huis', R(305, 160, 78, 54, '#fff3dd') + P('M297 162l47-38 47 38z', '#c96a3b') + R(336, 184, 16, 30, '#3f8f8f') + C(348, 200, 1.5, I, NS) + raam(311, 172, 18, 18));
  d('huisraam', raam(358, 172, 18, 18)); v('huisraam', 'kleur', 3, 367, 181, 36, raam(358, 172, 18, 18, '#e2574c'));
  d('boom', boom(256, 250, 1.3));
  d('appels', appel(243, 172) + appel(271, 176) + appel(257, 195));
  v('appels', 'aantal', 3, 256, 176, 38, appel(243, 172) + appel(271, 176) + appel(257, 195) + appel(252, 156));
  d('schuur', P('M22 256V164l30-48h76l30 48v92z', '#d9483b') + P('M12 170L48 108h84l36 62h-11L127 121H53L23 170z', '#fff3dd'));
  d('schuurraam', C(90, 146, 13, '#4a3b63') + L('M90 133v26M77 146h26', '#fff3dd', 2));
  v('schuurraam', 'vorm', 2, 90, 146, 36, R(77, 133, 26, 26, '#4a3b63') + L('M90 133v26M77 146h26', '#fff3dd', 2));
  d('schuurdeur', R(64, 196, 52, 60, '#fff3dd') + L('M64 196l52 60M116 196l-52 60'));
  v('schuurdeur', 'kleur', 1, 90, 226, 43, R(64, 196, 52, 60, '#2f5d8a') + L('M64 196l52 60M116 196l-52 60'));
  d('hek', R(166, 246, 240, 6, '#e8cf9a') + R(166, 262, 240, 6, '#e8cf9a') + [178, 204, 230, 308, 334, 360, 386].map(x => R(x - 5, 238, 10, 36, '#f2dcae', 2)).join(''));
  d('hekpaal', R(277, 238, 10, 36, '#f2dcae', 2)); v('hekpaal', 'weg', 2, 282, 256, 36, R(260, 246, 44, 6, '#e8cf9a') + R(260, 262, 44, 6, '#e8cf9a'));
  d('koe', koe(200, 300, .85, '#fff')); v('koe', 'kleur', 1, 200, 300, 42, koe(200, 300, .85, '#b9793f'));
  d('vijver', E(340, 330, 56, 22, '#6fc3e8') + L('M306 334q8-5 16 0M352 340q8-5 16 0', '#fff', 2));
  d('eend', eend(342, 312, 1.1)); v('eend', 'spiegel', 1, 345, 308, 40, eend(349, 312, 1.1, '#fff', 1));
  d('kip', kip(48, 300, 1.1)); v('kip', 'weg', 1, 48, 300, 36, '');
  d('nest', ei(29, 371) + ei(41, 369) + P('M14 374q24 24 48 0z', '#c99a4b'));
  v('nest', 'aantal', 3, 38, 370, 36, ei(35, 360) + ei(47, 361) + ei(29, 371) + ei(41, 369) + ei(52, 371) + P('M14 374q24 24 48 0z', '#c99a4b'));
  d('modder', E(126, 370, 46, 10, '#b98a5a'));
  d('varken', varken(126, 352, 1)); v('varken', 'groot', 2, 126, 352, 42, varken(126, 358, .66));
  d('vlinder', ''); v('vlinder', 'erbij', 3, 172, 206, 36, vlinder(172, 206, 1, '#ff8fc4'));
  d('gras', gras(270, 392) + gras(380, 380) + gras(84, 392) + gras(180, 250, '#5aa644'));
  d('bloem', bloem(208, 368, 1.3, '#ff9ed1')); v('bloem', 'kleur', 2, 208, 380, 36, bloem(208, 368, 1.3, '#5b3fa8'));
  d('emmer', emmer(306, 380, 1.3, '#e2574c')); v('emmer', 'kleur', 1, 306, 378, 36, emmer(306, 380, 1.3, '#ffe066'));
});

plaat('strand', 'Strand', (d, v) => {
  const tor = n => P('M30 150l6-74h22l6 74z', '#fff') + [P('M34.500 96h25l1 14h-27z', '#e2574c'), P('M33 124h28l1 14h-30z', '#e2574c'), P('M36 78h22l.500 8h-23z', '#e2574c')].slice(0, n).join('') +
    R(33, 62, 28, 14, '#ffe066') + P('M29 62l18-14 18 14z', '#e2574c') + P('M10 150q37-14 74 0z', '#8d8f9c');
  const par = k => L('M96 252v92', I, 3.4) + P('M40 262c4-34 28-52 56-52s52 18 56 52c-8-7-18-7-28 0-9-7-19-7-28 0-9-7-19-7-28 0-10-7-20-7-28 0z', k) + P('M96 210c-14 12-25 30-28 52 9-7 19-7 28 0 9-7 19-7 28 0-3-22-14-40-28-52z', '#fff');
  d('lucht', R(0, 0, 400, 400, '#bfe9fb', 0, NS));
  d('zon', zon(346, 48, 1.3)); v('zon', 'aantal', 3, 346, 48, 46, zon(346, 48, 1.3, 5));
  d('wolk', wolk(104, 40, 1)); v('wolk', 'weg', 1, 104, 38, 42, '');
  d('meeuw', vogel(196, 46, 1.2, '#fff')); v('meeuw', 'weg', 1, 196, 44, 36, '');
  d('vogeltje', ''); v('vogeltje', 'erbij', 3, 26, 24, 36, vogel(26, 26, .7, '#fff'));
  d('zee', P('M-5 120h410v120H-5z', '#3fa9d8') + L('M100 150q10-7 20 0t20 0M210 136q10-7 20 0t20 0M300 206q10-7 20 0t20 0M40 205q10-7 20 0t20 0M170 215q10-7 20 0', '#bfe9fb', 2.4));
  d('toren', tor(3)); v('toren', 'aantal', 2, 47, 104, 38, tor(2));
  d('boot', zeilboot(150, 152, 1.25, '#e2574c')); v('boot', 'kleur', 2, 158, 132, 36, zeilboot(150, 152, 1.25, '#ffe066'));
  d('boei', ''); v('boei', 'erbij', 3, 250, 166, 36, L('M250 164v-13') + P('M250 151h9l-9 5z', '#ffe066') + C(250, 170, 7.5, '#e2574c') + L('M243 170h14', '#fff', 3));
  d('eiland', P('M222 124q40-30 84 0z', '#f3d488') + L('M260 108q-2-18 4-30', '#8a5a33', 5) + P('M264 78q-22-10-30 4q16-4 30-4zM264 78q-6-20-24-16q14 4 24 16zM264 78q20-14 32 0q-16-4-32 0zM264 78q10-18 26-12q-14 2-26 12z', '#3f9a59'));
  d('kokos', C(260, 85, 5, '#8a5a33') + C(270, 86, 5, '#8a5a33')); v('kokos', 'aantal', 3, 264, 90, 36, C(260, 85, 5, '#8a5a33') + C(270, 86, 5, '#8a5a33') + C(265, 95, 5, '#8a5a33') + C(255, 94, 5, '#8a5a33'));
  d('zand', P('M-5 232q60-14 120-4t130-6t160 2v180H-5z', '#f6dd9a') + P('M-5 232q60-14 120-4t130-6t160 2', 'none', ' stroke="#fff" stroke-width="5"'));
  d('zwemmer', C(330, 172, 11, '#f6cfae') + P('M318 171c0-10 6-13 12-13s12 3 12 13c-4-3-20-3-24 0z', '#e8622c') + oog(326, 174) + oog(334, 174) + E(330, 188, 21, 8, '#ff8fc4') + L('M310 188h40', '#fff', 2.4));
  v('zwemmer', 'weg', 1, 330, 178, 36, '');
  d('parasol', par('#ff7e4d')); v('parasol', 'kleur', 1, 96, 238, 62, par('#3f51b5'));
  d('handdoek', draai(70, 350, -8, R(22, 326, 96, 44, '#3fb8b0', 5) + L('M40 326v44M58 326v44M76 326v44', '#fff', 4)));
  v('handdoek', 'aantal', 3, 84, 350, 36, draai(70, 350, -8, R(22, 326, 96, 44, '#3fb8b0', 5) + L('M40 326v44M58 326v44', '#fff', 4)));
  d('kasteel', P('M196 318v-44h10v8h10v-8h10v8h10v-8h10v8h10v-8h10v44z', '#eac777') + P('M214 318v-18q8-10 16 0v18z', '#b98a5a') + R(218, 244, 22, 30, '#eac777') + P('M218 244v-8h6v5h5v-5h6v5h5v-5h0v8z', '#eac777'));
  d('kasteelvlag', vlag(229, 236, 1.2, '#e2574c')); v('kasteelvlag', 'weg', 2, 236, 216, 36, '');
  d('emmer', emmer(296, 300, 1.5, '#3f51b5') + P('M280 285q16-12 32 0z', '#eac777')); v('emmer', 'kleur', 1, 296, 298, 36, emmer(296, 300, 1.5, '#ffe066') + P('M280 285q16-12 32 0z', '#eac777'));
  d('schep', draai(360, 262, 30, R(357, 240, 6, 30, '#e2574c', 2) + P('M350 268h20v14q-10 10-20 0z', '#e2574c')));
  v('schep', 'weg', 2, 362, 264, 36, '');
  d('bal', bal(184, 358, 1.5, '#fff', '#e2574c')); v('bal', 'groot', 1, 184, 358, 36, bal(184, 364, .9, '#fff', '#e2574c'));
  d('krab', krab(268, 366, 1, '#ff7e4d')); v('krab', 'spiegel', 2, 268, 360, 38, krab(268, 366, 1, '#ff7e4d', 1));
  d('zeester', zeester(352, 356, 1.3, '#ff9ed1')); v('zeester', 'weg', 1, 352, 356, 36, '');
  d('schelp', ''); v('schelp', 'erbij', 3, 22, 306, 36, schelp(22, 308, 1.2, '#ffd0e0'));
  d('steentjes', E(214, 392, 6, 3.5, '#d9c184', NS) + E(330, 392, 7, 4, '#d9c184', NS) + E(26, 392, 6, 3.5, '#d9c184', NS) + E(390, 310, 6, 3.5, '#d9c184', NS) + E(150, 296, 6, 3.5, '#d9c184', NS));
});

plaat('kamer', 'Kinderkamer', (d, v) => {
  const klok = h => C(190, 62, 26, '#fff') + C(190, 62, 26, 'none', ' stroke="#e2574c" stroke-width="5"') + L(h, I, 5) + C(190, 62, 3.5, I, NS);
  const trein = k => R(118, 360, 44, 22, k, 4) + R(118, 344, 20, 18, k, 3) + R(148, 348, 8, 12, '#4a3b63') + C(129, 384, 7, '#4a3b63') + C(153, 384, 7, '#4a3b63') + R(123, 349, 10, 8, '#fff');
  const blok = '' + R(190, 334, 24, 24, '#e2574c', 3) + R(216, 334, 24, 24, '#58b368', 3) + R(203, 310, 24, 24, '#3f51b5', 3);
  d('muur', R(0, 0, 400, 400, '#ffe2c2', 0, NS) + reeks(8, i => R(i * 50 + 18, 0, 14, 262, '#ffd3a8', 0, NS)));
  d('vloer', R(-5, 262, 410, 143, '#d9a86a') + L('M-5 300h410M-5 345h410M60 262v38M190 262v38M320 262v38M120 300v45M260 300v45M40 345v60M200 345v60M350 345v60', '#b98549', 2) + R(-5, 254, 410, 10, '#fff'));
  d('raam', R(22, 30, 108, 108, '#fff') + R(30, 38, 92, 92, '#2d3a78'));
  d('maan', maan(88, 70, 1.3)); v('maan', 'weg', 2, 86, 70, 36, '');
  d('raamster', ster(50, 116, 1.05)); v('raamster', 'weg', 3, 50, 112, 36, '');
  d('sterren', ster(46, 60, .5) + ster(104, 116, .6) + L('M30 104h92', '#fff', 6) + L('M30 104h92', I, 1));
  d('klok', klok('M190 62v-19M190 62h13')); v('klok', 'plek', 3, 190, 62, 36, klok('M190 62h19M190 62v13'));
  d('lijst', R(252, 24, 62, 62, '#fff') + R(252, 24, 62, 62, 'none', 0, ' stroke="#3fb8b0" stroke-width="6"'));
  d('prent', hart(283, 56, 1.5)); v('prent', 'vorm', 1, 283, 55, 36, ster(283, 56, 2, '#e2574c'));
  d('lamp', L('M356 0v40') + P('M330 70q26-50 52 0z', '#ffe066') + C(356, 74, 6, '#fff')); v('lamp', 'kleur', 1, 356, 52, 36, L('M356 0v40') + P('M330 70q26-50 52 0z', '#3f51b5') + C(356, 74, 6, '#fff'));
  d('ballon', ballon(142, 116, 1.2, '#e2574c')); v('ballon', 'kleur', 2, 142, 118, 36, ballon(142, 116, 1.2, '#3f51b5'));
  d('plank', R(240, 152, 150, 9, '#b9793f') + L('M256 161l-8 16M374 161l8 16', I, 2.4));
  d('stopcontact', ''); v('stopcontact', 'erbij', 3, 244, 222, 36, R(235, 213, 18, 18, '#fff', 4) + oog(240.500, 222, 1.6) + oog(247.500, 222, 1.6));
  d('boeken', R(250, 114, 13, 38, '#e2574c') + R(263, 120, 11, 32, '#3f51b5') + R(274, 110, 14, 42, '#58b368'));
  v('boeken', 'aantal', 3, 276, 132, 38, R(250, 114, 13, 38, '#e2574c') + R(263, 120, 11, 32, '#3f51b5') + R(274, 110, 14, 42, '#58b368') + R(288, 118, 12, 34, '#ffe066'));
  d('raketje', raket(356, 126, .7, '#e2574c')); v('raketje', 'weg', 1, 356, 124, 36, '');
  d('bed', R(14, 196, 12, 96, '#b9793f', 3) + R(206, 226, 12, 66, '#b9793f', 3) + R(22, 244, 190, 36, '#fff'));
  d('kussen', P('M26 226q22-16 44 0v20h-44z', '#fff')); v('kussen', 'kleur', 1, 48, 232, 36, P('M26 226q22-16 44 0v20h-44z', '#e2574c'));
  d('deken', P('M78 240h134v40H78z', '#3f51b5') + L('M100 240v40M130 240v40M160 240v40M190 240v40', '#8fd3ff', 3));
  d('beer', C(133, 196, 7, '#b9793f') + C(159, 196, 7, '#b9793f') + E(146, 228, 17, 16, '#b9793f') + C(146, 207, 15, '#b9793f') + E(146, 212, 6, 4.5, '#f2dcae') + oog(140, 204) + oog(152, 204) + oog(146, 211, 1.5) + E(146, 230, 9, 8, '#f2dcae'));
  v('beer', 'weg', 1, 146, 214, 38, '');
  d('kleed', E(250, 340, 96, 36, '#ff7e4d') + E(250, 340, 70, 24, '#ffe066') + E(250, 340, 44, 13, '#ff7e4d'));
  d('kat', kat(300, 324, 1.4, '#8d8f9c')); v('kat', 'spiegel', 1, 306, 318, 44, kat(311, 324, 1.4, '#8d8f9c', 1));
  d('blokken', blok); v('blokken', 'aantal', 2, 215, 318, 38, blok + P('M200 310l15-22 15 22z', '#ffe066'));
  d('kast', R(318, 196, 70, 96, '#58b368', 4) + L('M318 228h70M318 260h70') + C(353, 244, 6, '#ffe066') + C(353, 276, 6, '#ffe066'));
  d('kastknop', C(353, 212, 6, '#ffe066')); v('kastknop', 'weg', 3, 353, 212, 36, '');
  d('plant', P('M340 196l3-18h20l3 18z', '#ff7e4d') + P('M353 178c-14-6-16-18-12-26 8 4 12 12 12 26 0-16 6-24 14-26 2 10-2 22-14 26z', '#3f9a59'));
  d('bal', bal(58, 356, 1.6, '#ffe066', '#e2574c')); v('bal', 'groot', 1, 58, 356, 36, bal(58, 364, 1, '#ffe066', '#e2574c'));
  d('trein', trein('#3fb8b0')); v('trein', 'kleur', 2, 140, 366, 36, trein('#ffe066'));
  d('sloffen', E(94, 298, 13, 7, '#ff9ed1') + E(112, 306, 13, 7, '#ff9ed1')); v('sloffen', 'aantal', 2, 104, 300, 36, E(94, 298, 13, 7, '#ff9ed1'));
  d('potlood', ''); v('potlood', 'erbij', 3, 372, 372, 36, draai(372, 372, -30, R(352, 368, 34, 8, '#ffe066') + P('M386 368l10 4-10 4z', '#f2dcae') + R(346, 368, 6, 8, '#ff9ed1')));
});
plaat('zee', 'Onder water', (d, v) => {
  const bel = (x, y, r) => C(x, y, r, '#bfe9fb', ' fill-opacity=".55" stroke="#fff" stroke-width="2"');
  const kist = slot => R(172, 330, 66, 38, '#b9793f', 3) + P('M172 330q33-34 66 0z', '#a8663a') + L('M188 319v49M222 319v49', '#ffd23f', 4) + (slot ? R(198, 324, 14, 16, '#ffd23f', 2) + C(205, 331, 2, I, NS) : '');
  d('water', R(0, 0, 400, 400, '#2b8fc4', 0, NS) + P('M-5-5h410v50q-100 24-205 0t-205 0z', '#5db9e3', NS) + P('M70-5l-50 310h60l40-310zM270-5l-24 270h70l14-270z', '#fff', NS + ' fill-opacity=".07"'));
  d('duikboot', duikboot(84, 72, .8, '#ffd23f')); v('duikboot', 'kleur', 1, 81, 68, 48, duikboot(84, 72, .8, '#e2574c'));
  d('visje3', ''); v('visje3', 'erbij', 3, 28, 24, 36, vis(30, 24, .7, '#ff8fc4', 1));
  d('vis', vis(222, 74, 2, '#ff7e4d', 3)); v('vis', 'spiegel', 1, 213, 72, 54, vis(204, 74, 2, '#ff7e4d', 3, 1));
  d('kwal', kwal(345, 62, 1.4, '#ffb3e0')); v('kwal', 'weg', 1, 345, 68, 40, '');
  d('kwaltje', kwal(36, 152, .9, '#d6c2ff', 5)); v('kwaltje', 'aantal', 3, 36, 156, 36, kwal(36, 152, .9, '#d6c2ff', 2));
  d('visje', vis(134, 165, 1.2, '#ffe066', 2)); v('visje', 'groot', 2, 130, 165, 36, vis(132, 165, .75, '#ffe066', 2));
  d('vis2', vis(248, 160, 1.3, '#8fe0c0', 3)); v('vis2', 'kleur', 2, 242, 160, 36, vis(248, 160, 1.3, '#ff8fc4', 3));
  d('bellen', bel(330, 182, 6) + bel(344, 160, 8) + bel(334, 138, 5)); v('bellen', 'aantal', 3, 340, 162, 38, bel(330, 182, 6) + bel(344, 160, 8) + bel(334, 138, 5) + bel(354, 184, 8));
  d('bellen2', bel(150, 112, 5) + bel(158, 96, 4) + bel(20, 228, 5) + bel(292, 300, 4) + bel(240, 228, 5));
  d('bodem', P('M-5 366q70-22 140-6t140-4t130-2v60H-5z', '#f0d68f') + E(250, 392, 8, 4, '#d9c184', NS) + E(90, 388, 7, 3.5, '#d9c184', NS) + E(330, 388, 7, 3.5, '#d9c184', NS));
  d('rots', P('M318 380q2-30 24-36t58 14v30z', '#6c7a96') + P('M-5 330q20-6 30 12t-2 50h-28z', '#6c7a96'));
  d('octopus', octopus(62, 250, .9, '#ff8fc4')); v('octopus', 'kleur', 1, 62, 254, 44, octopus(62, 250, .9, '#7a4fd6'));
  d('zeepaard', zeepaard(165, 252, 1, '#ffb03b')); v('zeepaard', 'plek', 2, 168, 242, 36, zeepaard(165, 232, 1, '#ffb03b'));
  d('schildpad', schildpad(298, 250, 1)); v('schildpad', 'spiegel', 1, 300, 250, 44, schildpad(302, 250, 1, 1));
  d('wier', dubbel('M18 400q-10-22 0-44t0-40', '#3f9a59', 6) + dubbel('M34 400q10-18 0-36t0-34', '#58b368', 6));
  d('wier3', dubbel('M52 392q-10-17 0-35t0-33', '#3f9a59', 6)); v('wier3', 'weg', 2, 50, 357, 42, '');
  d('zeester', zeester(130, 368, 1.4, '#ffb03b')); v('zeester', 'weg', 1, 130, 368, 36, '');
  d('kist', kist(1)); v('kist', 'weg', 3, 205, 338, 36, kist(0));
  d('anker', anker(285, 345, 1)); v('anker', 'weg', 2, 285, 341, 38, '');
  d('koraal', koraal(368, 378, 1.1, '#ff5d7a')); v('koraal', 'groot', 1, 368, 346, 42, koraal(368, 378, .68, '#ff5d7a'));
  d('schelp', ''); v('schelp', 'erbij', 3, 380, 380, 36, schelp(380, 386, 1, '#ffd0e0'));
  d('visje2', ''); v('visje2', 'erbij', 3, 380, 264, 36, vis(380, 264, .8, '#ffe066', 1, 1));
});

plaat('ruimte', 'Ruimte', (d, v) => {
  const st = (x, y, r = 1.4) => C(x, y, r, '#fff', NS);
  const planeet = k => C(78, 72, 26, k) + L('M54 64q24 8 48-4M56 82q22 8 44-2', I, 1.4);
  const ring = L('M53 66c-28 8-24 20 25 20s54-12 26-20', I, 7) + L('M53 66c-28 8-24 20 25 20s54-12 26-20', '#ffe9a3', 3.4);
  const komeet = draai(224, 56, -18, P('M224 46L164 54l60 12z', '#8fd3ff') + P('M222 51L184 55l38 6z', '#fff', NS) + C(224, 56, 10, '#ffe066'));
  const aarde = s => op(56, 190, s, C(0, 0, 26, '#4aa3df') + P('M-16-14q10-8 18-2q-2 8-10 8q-4 6-10 2q-4-6 2-8zM4 6q10-6 16 2q-2 10-10 12q-8-2-6-14z', '#58b368') + L('M-22 12q6-4 12 0', '#fff', 2));
  const vlag = k => L('M228 314v-58') + P('M228 258h32l-8 10 8 10h-32z', k);
  d('heelal', R(0, 0, 400, 400, '#1b1642', 0, NS) + E(300, 150, 120, 60, '#3a2a78', NS + ' fill-opacity=".35"') + E(90, 250, 100, 50, '#243a8a', NS + ' fill-opacity=".3"') +
    [[20, 20], [130, 18], [270, 22], [384, 20], [300, 104], [384, 120], [110, 128], [20, 120], [196, 110], [128, 204], [308, 214], [392, 250], [214, 262], [16, 246], [96, 262], [262, 96]].map(p => st(p[0], p[1], 1.6)).join(''));
  d('ring-achter', ''); d('planeet', planeet('#ff9f43')); v('planeet', 'kleur', 1, 78, 72, 36, planeet('#3f51b5'));
  d('ring', ring); v('ring', 'weg', 3, 78, 76, 48, '');
  d('komeet', komeet); v('komeet', 'weg', 1, 198, 62, 42, '');
  d('ufo', ufo(330, 66, 1, '#9be15d')); v('ufo', 'kleur', 1, 330, 66, 36, ufo(330, 66, 1, '#7a4fd6'));
  d('planeetje', ''); v('planeetje', 'erbij', 3, 372, 26, 36, C(372, 26, 9, '#ff8fc4') + dubbel('M357 30q15 5 30-8', '#ffe9a3', 2.4));
  d('grotester', ster(150, 152, 1.7)); v('grotester', 'vorm', 2, 150, 152, 36, P('M150 130l6 16 16 6-16 6-6 16-6-16-16-6 16-6z', '#ffd23f'));
  d('raket', draai(250, 170, 20, raket(250, 170, 1.2, '#e2574c', 2))); v('raket', 'aantal', 3, 252, 164, 36, draai(250, 170, 20, raket(250, 170, 1.2, '#e2574c', 3)));
  d('satelliet', satelliet(350, 176, 1)); v('satelliet', 'spiegel', 2, 350, 170, 40, satelliet(350, 176, 1, 1));
  d('aarde', aarde(1)); v('aarde', 'groot', 1, 56, 190, 36, aarde(.6));
  d('maan', P('M-5 306q100-42 205-22t205-12v140H-5z', '#c9cfe0') + E(60, 316, 20, 6, '#9aa3bd') + E(340, 392, 22, 6, '#9aa3bd') + E(30, 386, 22, 7, '#9aa3bd') + E(140, 384, 14, 5, '#9aa3bd'));
  d('astronaut', astronaut(150, 312, 1.05)); v('astronaut', 'weg', 1, 150, 272, 46, '');
  d('vlag', vlag('#e2574c')); v('vlag', 'kleur', 2, 244, 276, 36, vlag('#ffe066'));
  d('krater', E(340, 316, 36, 11, '#9aa3bd'));
  d('alien', ''); v('alien', 'erbij', 1, 340, 292, 38, alien(340, 306, 1.1, '#7cd67c'));
  d('maanauto', maanauto(80, 350, '#e2574c')); v('maanauto', 'kleur', 1, 80, 346, 36, maanauto(80, 350, '#ffe066'));
  d('steen', ''); v('steen', 'erbij', 3, 76, 380, 36, E(78, 385, 10, 7, '#8d99ae') + L('M73 383q4-3 8-1', '#c9cfe0', 1.6));
  d('krater2', ''); v('krater2', 'erbij', 2, 200, 360, 36, E(200, 360, 26, 9, '#9aa3bd') + L('M180 362q20 8 40 0', I, 1.4));
  d('stenen', E(288, 372, 10, 7, '#8d99ae') + E(306, 364, 8, 6, '#8d99ae')); v('stenen', 'aantal', 3, 302, 370, 36, E(288, 372, 10, 7, '#8d99ae') + E(306, 364, 8, 6, '#8d99ae') + E(318, 378, 9, 6, '#8d99ae'));
  d('kristal', P('M368 376l3-24 9-9 9 11 1 22z', '#6fe0e0') + L('M380 343v33', I, 1.4)); v('kristal', 'kleur', 2, 379, 360, 36, P('M368 376l3-24 9-9 9 11 1 22z', '#ff8fc4') + L('M380 343v33', I, 1.4));
  d('sterretje', ''); v('sterretje', 'erbij', 3, 34, 266, 36, ster(34, 266, 1.6));
});

plaat('markt', 'Markt', (d, v) => {
  const luik = x => R(x, 134, 10, 30, '#3f8f8f');
  const vl = (x, y, k) => P(`M${x - 11} ${y}h22l-11 24z`, k);
  const appelkist = n => [[58, 204], [72, 201], [86, 204], [65, 194], [80, 193]].slice(0, n).map(p => appel(p[0], p[1], 1.1)).join('') + R(48, 206, 50, 30, '#b98a5a') + L('M48 216h50M48 226h50', '#8a5a33', 1.6);
  const bord = k => R(96, 256, 70, 34, k, 6) + appel(120, 275, 1.2, '#e2574c') + C(142, 274, 7.5, '#ff9f43');
  d('lucht', R(0, 0, 400, 400, '#cdeffd', 0, NS));
  d('wolk', wolk(62, 34, .9)); v('wolk', 'weg', 1, 62, 32, 40, '');
  d('schoorsteen', R(350, 24, 14, 50, '#a8553a') + R(347, 22, 20, 7, '#8a4630', 2)); v('schoorsteen', 'weg', 2, 357, 44, 36, '');
  d('huizen', R(-5, 96, 125, 164, '#ffd3a1') + P('M-12 98l70-50 70 50z', '#b5533c') + R(120, 116, 150, 144, '#f7b2a6') + P('M114 118h162l-18-36h-126z', '#6c7a96') +
    raam(142, 134, 24, 30) + raam(226, 134, 24, 30) + luik(132) + luik(166) + luik(216) +
    R(270, 84, 135, 176, '#bfe6c8') + P('M262 86l70-48 70 48z', '#c96a3b') + raam(290, 108, 28, 32) + raam(350, 108, 28, 32) + R(318, 200, 34, 60, '#7a4a25', 3) + C(345, 232, 2, '#ffd23f', NS) + C(335, 66, 9, '#fff'));
  d('luik', luik(250)); v('luik', 'weg', 2, 255, 149, 36, '');
  d('raamL', raam(8, 150, 22, 30)); v('raamL', 'kleur', 3, 20, 152, 36, raam(8, 150, 22, 30, '#ffd23f'));
  d('wolkje', ''); v('wolkje', 'erbij', 3, 276, 24, 36, wolk(276, 22, .5));
  d('bloembak', R(346, 142, 36, 9, '#b9793f', 2) + C(354, 138, 5, '#e2574c') + C(364, 137, 5, '#ffd23f') + C(374, 138, 5, '#e2574c')); v('bloembak', 'weg', 3, 364, 141, 36, '');
  d('vogel', vogel(196, 70, 1.2, '#3f51b5')); v('vogel', 'weg', 1, 196, 68, 36, '');
  d('slinger', L('M-5 80q150 40 300 16t110-16', I, 1.6) + vl(40, 91, '#e2574c') + vl(90, 100, '#ffd23f') + vl(140, 106, '#3fb8b0') + vl(240, 104, '#e2574c') + vl(340, 90, '#3fb8b0') + vl(385, 84, '#ffd23f'));
  d('vlaggetje', vl(290, 98, '#ffd23f')); v('vlaggetje', 'kleur', 3, 290, 106, 36, vl(290, 98, '#3f51b5'));
  d('grond', R(-5, 258, 410, 147, '#e9dcc3') + L('M-5 290h410M-5 330h410M-5 370h410M40 258v32M130 258v32M240 258v32M330 258v32M80 290v40M190 290v40M290 290v40M30 330v40M150 330v40M250 330v40M360 330v40', '#d4c3a3', 2));
  d('palen', L('M40 134v158M222 134v158', '#8a5a33', 6));
  d('verkoper', kind(150, 240, 1.3, { shirt: '#3fb8b0', haar: '#4a3b63', muts: '#e2574c' })); v('verkoper', 'kleur', 2, 150, 152, 36, kind(150, 240, 1.3, { shirt: '#3fb8b0', haar: '#4a3b63', muts: '#ffe066' }));
  d('luifel', P('M24 134l14-36h186l14 36z', '#fff') + P('M38 98h31l-7 36h-38zM100 98h31v36h-31zM162 98h31l7 36h-38z', '#e2574c') + P('M24 134q15 14 30 0q16 14 31 0q15 14 31 0q15 14 30 0q16 14 31 0q15 14 31 0q15 14 30 0', '#fff'));
  d('appels', appelkist(5)); v('appels', 'aantal', 3, 74, 202, 36, appelkist(4));
  d('kist2', [[116, 204], [130, 201], [144, 204], [123, 194], [137, 193]].map(p => C(p[0], p[1], 7, '#ff9f43')).join('') + R(106, 206, 50, 30, '#b98a5a') + L('M106 216h50M106 226h50', '#8a5a33', 1.6));
  d('pompoen', pompoen(192, 216, 1.2)); v('pompoen', 'groot', 1, 192, 214, 36, pompoen(192, 224, .7));
  d('tafel', R(30, 236, 202, 16, '#c99a4b', 3) + R(40, 252, 182, 46, '#fff3dd') + L('M70 252v46M100 252v46M160 252v46M190 252v46', '#e9dcc3', 2));
  d('bord', bord('#ffe066')); v('bord', 'kleur', 1, 131, 273, 42, bord('#2f5d8a'));
  d('ballon', ballon(300, 250, 1.5, '#e2574c')); v('ballon', 'kleur', 1, 300, 252, 36, ballon(300, 250, 1.5, '#ffe066'));
  d('kindje', kind(276, 384, 1.2, { shirt: '#ffb03b', haar: '#e8622c', broek: '#3f51b5' }) + L('M303 314L299 352', I, 1.6));
  d('embleem', hart(276, 344, .65, '#fff')); v('embleem', 'weg', 3, 276, 344, 36, '');
  d('hond', hond(352, 356, 1.15, '#c98a4b')); v('hond', 'spiegel', 1, 356, 354, 44, hond(360, 356, 1.15, '#c98a4b', 1));
  d('mand', mand(52, 346, 1.3)); v('mand', 'weg', 1, 52, 342, 42, '');
  d('pot', P('M176 372h28l-4 22h-20z', '#c96a3b')); d('bloem', bloem(190, 338, 1.8, '#ff9ed1')); v('bloem', 'kleur', 2, 190, 340, 36, bloem(190, 338, 1.8, '#5b3fa8'));
  d('duif', ''); v('duif', 'erbij', 2, 124, 378, 36, vogel(124, 376, 1.1, '#8d99ae') + L('M120 386v8M128 386v8', '#f39a1d', 2.2));
});
plaat('speeltuin', 'Speeltuin', (d, v) => {
  const vlieger = k => P('M292 28l22 30-22 38-22-38z', k) + L('M292 28v68M270 58h44', I, 1.8);
  const strik = (x, y) => P(`M${x} ${y}l-9-6v12zM${x} ${y}l9-6v12z`, '#ffd23f');
  const sport = ys => ys.map(y => L(`M30 ${y}h24`, '#8d99ae', 4)).join('');
  const wip = h => draai(110, 348, h, R(66, 343, 88, 9, '#3fb8b0', 4) + L('M74 343v-10h-8M146 343v-10h8', I, 2.6));
  const bank = k => R(316, 270, 60, 9, k, 3) + R(316, 286, 60, 9, k, 3) + L('M324 295v14M368 295v14', I, 3.4);
  d('lucht', R(0, 0, 400, 400, '#b9e6fa', 0, NS));
  d('zon', zon(50, 46, 1.3)); v('zon', 'weg', 1, 50, 46, 44, '');
  d('wolk', wolk(165, 40, 1)); v('wolk', 'weg', 1, 165, 38, 42, '');
  d('bosrand', struik(30, 168, 1.5, '#7cc254') + struik(120, 172, 1.4, '#6ab84a') + struik(215, 166, 1.6, '#7cc254') + struik(300, 172, 1.4, '#6ab84a') + struik(380, 168, 1.5, '#7cc254'));
  d('bloesem', ''); v('bloesem', 'erbij', 3, 30, 162, 36, C(15, 167, 5, '#fff') + C(31, 158, 5, '#fff') + C(46, 167, 5, '#fff') + C(15, 167, 1.6, '#ffb03b', NS) + C(31, 158, 1.6, '#ffb03b', NS) + C(46, 167, 1.6, '#ffb03b', NS));
  d('ballon', ''); v('ballon', 'erbij', 3, 374, 30, 36, ballon(374, 22, .7, '#7a4fd6'));
  d('gras', P('M-5 186h410v220H-5z', '#8fd163') + P('M-5 300q100-16 200-4t210-6v116H-5z', '#7cc254', NS));
  d('boom', boom(352, 258, 1.45, '#4fae5e'));
  d('touw', L('M292 96q20 18 30 22t10 30', I, 1.6)); d('vlieger', vlieger('#e2574c')); v('vlieger', 'kleur', 1, 292, 62, 40, vlieger('#ffe066'));
  d('strikjes', strik(312, 112) + strik(328, 126)); d('strik3', strik(333, 146)); v('strik3', 'weg', 3, 333, 146, 36, '');
  d('hek', R(-5, 180, 410, 6, '#f2dcae') + R(-5, 196, 410, 6, '#f2dcae') + [20, 60, 140, 180, 220, 260, 300, 340, 380].map(x => R(x - 5, 172, 10, 38, '#fff3dd', 2)).join(''));
  d('hekpaal', R(95, 172, 10, 38, '#fff3dd', 2)); v('hekpaal', 'weg', 2, 100, 190, 36, R(78, 180, 44, 6, '#f2dcae') + R(78, 196, 44, 6, '#f2dcae'));
  d('vogel', vogel(220, 160, 1.1, '#e2574c')); v('vogel', 'spiegel', 2, 220, 158, 36, vogel(220, 160, 1.1, '#e2574c', 1));
  d('glijbaan', L('M30 304V206M54 304V206', '#8d99ae', 5) + P('M26 196h46v12H26z', '#e2574c') + P('M70 198q30 10 44 60t40 46l-8 10q-34-6-48-52t-30-52z', '#ffb03b'));
  d('sporten', sport([226, 244, 262, 280])); v('sporten', 'aantal', 3, 42, 254, 36, sport([226, 253, 280]));
  d('schommel', L('M160 330l18-136M300 330l-18-136M172 194h116', '#3f51b5', 6) + L('M186 196v96M204 196v96M266 196v100M284 196v100', I, 1.8) + R(182, 290, 26, 7, '#8a5a33', 3));
  d('zitje', R(260, 295, 30, 11, '#8a5a33', 3)); v('zitje', 'kleur', 3, 275, 300, 36, R(260, 295, 30, 11, '#ffe066', 3));
  d('kind', kind(195, 322, .9, { shirt: '#ff7e4d', haar: '#4a3b63', broek: '#3f51b5' })); v('kind', 'weg', 1, 195, 290, 40, '');
  d('bank', bank('#b9793f')); v('bank', 'kleur', 2, 346, 286, 36, bank('#3f51b5'));
  d('wip', P('M98 366l12-20 12 20z', '#8d99ae') + wip(-14)); v('wip', 'spiegel', 1, 110, 342, 50, P('M98 366l12-20 12 20z', '#8d99ae') + wip(14));
  d('zandbak', P('M250 336h160v64H250z', '#f6dd9a') + P('M244 330h166v10H244zM244 330h10v74h-10z', '#c99a4b'));
  d('emmer', emmer(292, 362, 1.4, '#3f51b5')); v('emmer', 'kleur', 1, 292, 360, 36, emmer(292, 362, 1.4, '#ffe066'));
  d('taartje', ''); v('taartje', 'erbij', 2, 366, 370, 36, P('M348 382q2-22 18-22t18 22z', '#e8c777') + vlag(366, 362, .6, '#e2574c'));
  d('bal', bal(200, 372, 1.5, '#fff', '#3fb8b0')); v('bal', 'groot', 1, 200, 372, 36, bal(200, 378, .9, '#fff', '#3fb8b0'));
  d('bloem', bloem(26, 362, 1.3, '#fff')); v('bloem', 'kleur', 2, 26, 374, 36, bloem(26, 362, 1.3, '#e2574c'));
  d('grasjes', gras(150, 392) + gras(240, 320) + gras(70, 392, '#3f8f4f') + gras(140, 300) + gras(330, 326));
  d('vlinder', ''); v('vlinder', 'erbij', 3, 310, 216, 36, vlinder(310, 216, 1, '#ffb3e0'));
});

plaat('keuken', 'Keuken', (d, v) => {
  const klok = r => C(186, 56, r, '#fff') + C(186, 56, r, 'none', ' stroke="#3fb8b0" stroke-width="4"') + L(`M186 56v${-r * .6}M186 56h${r * .45}`, I, 2.6);
  const mok = (x, k) => L(`M${x + 11} 76q10 0 10 8t-10 8`, I, 2.6) + R(x - 11, 70, 22, 26, k, 3);
  const plant = s => op(124, 104, s, P('M-10 0h20l-3 14h-14z', '#c96a3b') + P('M0 0c-14-6-16-18-12-26 8 4 12 12 12 26 0-16 6-24 14-26 2 10-2 22-14 26z', '#3f9a59'));
  const pan = f => op(240, 208, 1, R(-18, -12, 36, 26, '#8d99ae', 4) + R(18, -6, 20, 6, '#4a3b63', 3) + R(-21, -17, 42, 7, '#6c7a96', 3) + C(0, -20, 4, '#4a3b63'), f);
  const stoom = xs => xs.map(x => L(`M${x} 182q-6-7 0-14t0-14`, '#7fa8bf', 4.4)).join('');
  const doek = k => R(226, 256, 28, 50, k, 2) + L('M226 270h28M226 292h28', '#e2574c', 3);
  const ketel = k => op(362, 212, 1, L('M-12-14q12-18 24 0', I, 3.4) + P('M16-6l14-8 2 5-12 10z', k) + P('M-18 12c-2-16 4-24 18-24s20 8 18 24z', k) + C(0, -14, 3.5, '#4a3b63'));
  const taart = n => R(296, 290, 52, 26, '#fff3dd', 3) + P('M296 296q7 10 13 0t13 0t13 0t13 0v-6h-52z', '#ff8fc4') + [308, 322, 336].slice(0, n).map(x => R(x - 2.5, 272, 5, 18, '#8fd3ff') + C(x, 268, 3.4, '#ffb03b')).join('');
  const fruit = extra => (extra ? P('M162 198q14 4 22-8q5 16-8 24q-9 3-14-16z', '#ffd23f') : '') + C(148, 210, 9, '#e2574c') + C(160, 204, 9, '#7cc254') + P('M134 212h48q-2 18-24 18t-24-18z', '#fff');
  d('muur', R(0, 0, 400, 400, '#fdf1d0', 0, NS));
  d('tegels', R(104, 150, 300, 80, '#dff1f7') + L('M104 170h300M104 190h300M104 210h300' + reeks(14, i => `M${124 + i * 20} 150v80`), '#b9dcea', 1.6));
  d('tegel', ''); v('tegel', 'erbij', 2, 314, 160, 36, R(304, 150, 20, 20, '#3fb8b0'));
  d('vloer', R(-5, 318, 410, 90, '#f2dcae') + reeks(11, i => R(i * 40 - 20 + (0), 318, 20, 22, '#c99a4b', 0, NS) + R(i * 40, 340, 20, 22, '#c99a4b', 0, NS) + R(i * 40 - 20, 362, 20, 22, '#c99a4b', 0, NS) + R(i * 40, 384, 20, 22, '#c99a4b', 0, NS)) + L('M-5 318h410'));
  d('raam', R(20, 22, 124, 96, '#fff') + R(28, 30, 108, 80, '#8fd3ff') + P('M28 110q30-30 60-10t48-4v14z', '#7cc254', NS));
  d('zon', zon(58, 60, .9)); v('zon', 'weg', 1, 58, 60, 36, '');
  d('raamlat', L('M82 30v80', '#fff', 6) + L('M82 30v80', I, 1) + R(14, 116, 136, 8, '#fff', 3));
  d('plant', plant(1.25)); v('plant', 'groot', 1, 124, 96, 36, plant(.7));
  d('klok', klok(24)); v('klok', 'groot', 1, 186, 56, 36, klok(14));
  d('plank', R(226, 96, 166, 8, '#b9793f', 2));
  d('koekjes', R(246, 58, 32, 38, '#bfe6ff', 5) + R(243, 50, 38, 10, '#e2574c', 3) + C(256, 78, 6, '#c98a4b') + C(268, 72, 6, '#c98a4b') + C(266, 86, 6, '#c98a4b')); v('koekjes', 'weg', 1, 262, 74, 36, '');
  d('mok1', mok(312, '#ffd23f')); d('mok2', mok(356, '#e2574c')); v('mok2', 'kleur', 2, 360, 82, 36, mok(356, '#3f51b5'));
  d('koelkast', R(8, 150, 96, 176, '#e8f4f8', 8) + L('M8 214h96') + P('M14 326h10v6h-10zM88 326h10v6h-10z', '#4a3b63') + L('M92 164v36', '#8d99ae', 5) + hart(36, 180, .8));
  d('magneet', ster(70, 186, 1, '#ffb03b')); v('magneet', 'weg', 3, 70, 186, 36, '');
  d('greep', L('M92 232v40', '#8d99ae', 5)); v('greep', 'weg', 3, 92, 256, 36, '');
  d('briefje', ''); v('briefje', 'erbij', 3, 24, 290, 36, R(14, 278, 22, 24, '#ffe066', 2) + L('M19 286h12M19 292h12M19 297h7', I, 1.4));
  d('kastjes', R(104, 232, 300, 12, '#c99a4b') + R(104, 244, 300, 76, '#7fc8c0') + L('M196 244v76M284 244v76M344 244v76') + C(184, 276, 4, '#fff3dd') + C(296, 262, 4, '#fff3dd') + C(356, 276, 4, '#fff3dd') +
    R(200, 248, 80, 68, '#e8f4f8', 4) + R(212, 264, 56, 30, '#4a3b63', 3) + L('M214 256h52', '#8d99ae', 4) + R(196, 226, 88, 8, '#4a3b63', 2));
  d('doek', doek('#fff')); v('doek', 'kleur', 1, 240, 284, 36, doek('#3f51b5'));
  d('stoom', stoom([230, 240, 250])); v('stoom', 'aantal', 3, 240, 166, 36, stoom([240]));
  d('pan', pan()); v('pan', 'spiegel', 2, 240, 206, 42, pan(1));
  d('ketel', ketel('#e2574c')); v('ketel', 'kleur', 1, 366, 210, 36, ketel('#ffe066'));
  d('fruit', fruit(0)); v('fruit', 'aantal', 2, 160, 212, 38, fruit(1));
  d('tafel', E(322, 322, 60, 11, '#b9793f') + L('M322 333v56M300 392h44', '#8a5a33', 6));
  d('taart', taart(3)); v('taart', 'aantal', 3, 322, 276, 36, taart(2));
  d('kat', kat(60, 364, 1.3, '#e08a3c')); v('kat', 'weg', 1, 66, 360, 42, '');
  d('muisje', ''); v('muisje', 'erbij', 3, 366, 374, 36, L('M355 380q-9-1-11 6', I, 1.8) + E(366, 379, 12, 7.5, '#c9cfe0') + C(372, 371, 4.5, '#f7b7b0') + oog(374, 378, 1.3) + C(378.500, 380, 1.3, '#f08f9a', NS));
  d('kruk', L('M146 352l-8 40M174 352l8 40M160 352v40', '#8a5a33', 5) + E(160, 350, 26, 8, '#e2574c'));
  v('kruk', 'groot', 2, 160, 366, 40, L('M152 368l-5 24M168 368l5 24M160 368v24', '#8a5a33', 5) + E(160, 368, 16, 6, '#e2574c'));
});
plaat('bos', 'Bos', (d, v) => {
  const huisje = k => R(326, 104, 34, 34, k, 3) + P('M320 106l23-20 23 20z', '#8a5a33') + C(343, 120, 6.5, '#4a3b63') + L('M343 132v8', I, 3);
  const bes = n => [[288, 360], [304, 352], [316, 366], [296, 374], [310, 380]].slice(0, n).map(p => C(p[0], p[1], 5, '#e2574c')).join('');
  d('lucht', R(0, 0, 400, 400, '#e3f4c8', 0, NS) + reeks(7, i => P(`M${i * 64 - 20} 240v-150q20-60 40 0v150z`, '#c5e3ae', NS)) + P('M110-5l-40 250h60l40-250z', '#fff', NS + ' fill-opacity=".25"'));
  d('grond', P('M-5 236q100-20 200-6t210-8v184H-5z', '#8fc46a') + P('M-5 330q120-22 240-6t170-10v92H-5z', '#7ab858', NS) + P('M170 400q0-60 40-110t20-60h24q14 30-14 70t-10 100z', '#e3cf9c'));
  d('dennen', den(180, 232, .9, '#3f9a70') + den(268, 236, 1.05, '#2f8f6b'));
  d('den', den(222, 226, 1.1, '#2f8f6b')); v('den', 'weg', 1, 222, 188, 46, '');
  d('boomL', P('M38 340q8-170 0-345h56q-8 175 4 345z', '#9a6338') + P('M92 96q40-6 84 2v14q-44-6-84 2z', '#9a6338') + L('M52 20q6 40 0 80M76 150q6 50 0 110M56 290q4 20 2 40', '#7a4a25', 2) + struik(6, 20, 1.6, '#4fae5e') + struik(110, 8, 1.7, '#3f9a59'));
  d('holte', E(66, 200, 14, 17, '#4a2f1c') + C(59.500, 197, 5.5, '#ffe066', NS) + C(72.500, 197, 5.5, '#ffe066', NS) + oog(59.500, 197, 1.8) + oog(72.500, 197, 1.8)); v('holte', 'weg', 3, 66, 200, 36, E(66, 200, 14, 17, '#4a2f1c'));
  d('uil', uil(140, 82, 1.2)); v('uil', 'weg', 1, 140, 80, 36, '');
  d('boomR', P('M318 310q8-150 0-315h50q-8 165 4 315z', '#8a5a33') + L('M332 20q6 30 0 60M352 170q6 50 0 110', '#6b4226', 2) + struik(380, 14, 1.7, '#4fae5e') + P('M320 60q-36-8-70 0v12q34-6 70 0z', '#8a5a33') + struik(300, 10, 1.3, '#3f9a59'));
  d('huisje', huisje('#e2574c')); v('huisje', 'kleur', 1, 343, 116, 36, huisje('#ffe066'));
  d('bloempje', ''); v('bloempje', 'erbij', 3, 378, 234, 36, bloem(380, 222, .9, '#fff'));
  d('bij', ''); v('bij', 'erbij', 3, 128, 158, 36, E(124, 152, 5, 6.5, '#fff') + E(132, 152, 5, 6.5, '#fff') + E(128, 160, 9.5, 7, '#ffd23f') + L('M125 154v12M131 154v12', I, 2.2));
  d('vogel', vogel(282, 46, 1, '#3f51b5')); v('vogel', 'spiegel', 2, 282, 44, 36, vogel(282, 46, 1, '#3f51b5', 1));
  d('vlinder', vlinder(210, 50, 1.2, '#ffb03b')); v('vlinder', 'kleur', 2, 210, 50, 36, vlinder(210, 50, 1.2, '#7a4fd6'));
  d('blad', ''); v('blad', 'erbij', 3, 304, 200, 36, P('M294 204q8-16 22-10q-6 16-22 10z', '#e8622c') + L('M296 203l16-8', I, 1.2));
  d('stronk', P('M128 290v-26q22-10 44 0v26z', '#b9793f') + E(150, 264, 22, 7, '#e8c98a'));
  d('eekhoorn', eekhoorn(148, 238, 1.3)); v('eekhoorn', 'spiegel', 2, 150, 238, 40, eekhoorn(153, 238, 1.3, 1));
  d('vos', vos(268, 284, 1.15)); v('vos', 'spiegel', 1, 268, 282, 50, vos(269, 284, 1.15, 1));
  d('konijn', konijn(366, 334, 1.1)); v('konijn', 'weg', 1, 368, 324, 40, '');
  d('slak', ''); v('slak', 'erbij', 2, 30, 272, 36, slak(28, 274, 1.1));
  d('paddo', paddenstoel(50, 362, 1.6, '#e2574c', 4)); v('paddo', 'kleur', 1, 50, 354, 36, paddenstoel(50, 362, 1.6, '#ffe066', 4));
  d('egel', egel(134, 352, 1.15)); v('egel', 'groot', 1, 138, 350, 40, egel(136, 358, .72));
  d('paddo2', paddenstoel(216, 366, 1.3, '#c98a4b', 3)); v('paddo2', 'groot', 2, 216, 362, 36, paddenstoel(216, 372, .8, '#c98a4b', 3));
  d('struik', struik(302, 368, 1.2, '#3f9a59')); d('bessen', bes(3)); v('bessen', 'aantal', 3, 302, 366, 36, bes(5));
  d('spin', ''); v('spin', 'erbij', 3, 22, 68, 36, L('M22 46v22', I, 1.2) + L('M12 70l-6-4M12 76h-7M12 80l-6 5M32 70l6-4M32 76h7M32 80l6 5', I, 1.6) + C(22, 75, 8, '#4a3b63'));
  d('grasjes', gras(96, 392, '#3f8f4f') + gras(180, 330, '#3f8f4f') + gras(350, 392, '#3f8f4f') + gras(250, 340, '#3f8f4f'));
});

plaat('winter', 'Winter', (d, v) => {
  const rook = n => [[343, 96, 7], [350, 78, 9], [342, 58, 11]].slice(0, n).map(p => C(p[0], p[1], p[2], '#f4f7fb')).join('');
  const vlok = (x, y, r) => dubbel(`M${x - r} ${y}h${2 * r}M${x - r / 2} ${(y - r * .87).toFixed(1)}l${r} ${(r * 1.74).toFixed(1)}M${x + r / 2} ${(y - r * .87).toFixed(1)}l${-r} ${(r * 1.74).toFixed(1)}`, '#fff', 3.4);
  const hoed = hoog => hoog ? R(184, 166, 32, 26, '#4a3b63', 3) + R(176, 190, 48, 7, '#4a3b63', 3) + R(184, 182, 32, 6, '#e2574c', 0) : P('M200 160l20 32h-40z', '#4a3b63') + R(176, 190, 48, 7, '#4a3b63', 3);
  const knoop = ys => ys.map(y => C(200, y, 7, '#4a3b63')).join('');
  const stap = n => [[176, 372], [190, 384], [206, 370], [220, 382]].slice(0, n).map(p => E(p[0], p[1], 5, 7, '#b4cbe3')).join('');
  const kindje = (muts, jas) => kind(48, 376, 1.4, { shirt: jas, haar: '#7a4a25', broek: '#4a3b63', muts }) + R(31, 310, 34, 9, '#ffd23f', 4);
  d('lucht', R(0, 0, 400, 400, '#a9d4f5', 0, NS));
  d('zon', C(58, 50, 22, '#fff6c9') + C(58, 50, 30, 'none', ' stroke="#fff6c9" stroke-width="3" stroke-opacity=".7"')); v('zon', 'weg', 1, 58, 50, 40, '');
  d('wolk', wolk(200, 40, .9)); v('wolk', 'weg', 1, 200, 38, 38, '');
  d('vlokken', [[110, 30], [280, 30], [380, 60], [140, 80], [262, 76], [18, 96], [390, 150], [96, 150], [250, 170], [170, 150]].map(p => C(p[0], p[1], 3, '#fff', NS)).join(''));
  d('vlok', ''); v('vlok', 'erbij', 3, 282, 24, 36, vlok(282, 24, 13));
  d('gans', vogel(228, 112, 1, '#fff')); v('gans', 'spiegel', 2, 228, 110, 36, vogel(228, 112, 1, '#fff', 1));
  d('heuvels', P('M-5 210q100-50 200-20t210-24v240H-5z', '#eef5fc') + P('M-5 280q110-30 220-8t190-12v146H-5z', '#fff'));
  d('rook', rook(3)); v('rook', 'aantal', 2, 345, 70, 36, rook(2));
  d('huis', R(336, 100, 14, 30, '#a8553a') + R(274, 136, 100, 64, '#e9b36a') + P('M264 140l60-46 60 46z', '#fff') + R(326, 162, 22, 38, '#8a5a33', 2) + C(342, 182, 2, '#ffd23f', NS) + R(332, 96, 22, 8, '#fff', 4));
  d('huisraam', raam(284, 150, 24, 24, '#ffe066')); v('huisraam', 'kleur', 3, 296, 162, 36, raam(284, 150, 24, 24, '#3f51b5'));
  d('dennen', den(52, 214, 1.2, '#2f8f6b') + P('M52 130l-10 14h20z', '#fff') + den(128, 212, 1.15, '#3f9a70') + P('M128 132l-9 13h18z', '#fff'));
  d('piek', ''); v('piek', 'erbij', 2, 128, 124, 36, ster(128, 124, 1.3));
  d('hek', R(270, 232, 136, 5, '#b9793f') + R(270, 246, 136, 5, '#b9793f') + [282, 318, 354, 390].map(x => R(x - 4, 224, 8, 34, '#c98a4b', 2) + P(`M${x - 6} 226q6-8 12 0z`, '#fff')).join(''));
  d('roodborst', vogel(370, 214, 1, '#e2574c')); v('roodborst', 'weg', 1, 370, 212, 36, '');
  d('bordje', ''); v('bordje', 'erbij', 3, 106, 220, 36, L('M106 220v14', '#8a5a33', 4) + R(94, 207, 24, 13, '#c98a4b', 2) + L('M99 213.500h14', '#fff3dd', 2));
  d('want', ''); v('want', 'erbij', 3, 272, 280, 36, P('M265 289v-12q0-7 7-7t7 7v2q5-3 7 0t-3 5l-4 3v2z', '#e2574c') + L('M265 286h14', '#fff', 2.4));
  d('pop', L('M178 244l-34-18M144 226l-6-10M222 244l34-18M256 226l8-8', '#8a5a33', 3.4) + C(200, 296, 36, '#fff') + C(200, 248, 26, '#fff') + C(200, 210, 19, '#fff') + oog(193, 206, 2.2) + oog(207, 206, 2.2) + P('M200 210l18 5-18 4z', '#ff9f43') + R(182, 226, 36, 8, '#3fb8b0', 4) + P('M206 232h10l2 20h-10z', '#3fb8b0'));
  d('hoed', hoed(1)); v('hoed', 'vorm', 2, 200, 178, 36, hoed(0));
  d('knopen', knoop([244, 262, 290])); v('knopen', 'aantal', 3, 200, 270, 36, knoop([244, 290]));
  d('kindje', kindje('#e2574c', '#3f51b5')); v('kindje', 'kleur', 1, 48, 332, 36, kindje('#e2574c', '#ff9ed1')); v('kindje', 'kleur', 2, 48, 278, 36, kindje('#ffe066', '#3f51b5'));
  d('touw', L('M74 340q14 16 22 12', I, 1.6)); d('slee', slee(126, 352, '#e2574c')); v('slee', 'kleur', 1, 125, 349, 40, slee(126, 352, '#ffe066'));
  d('stappen', stap(3)); v('stappen', 'aantal', 3, 198, 376, 36, stap(4));
  d('cadeau', cadeau(272, 366, '#7a4fd6')); v('cadeau', 'kleur', 1, 272, 364, 36, cadeau(272, 366, '#ffe066'));
  d('pinguin', pinguin(338, 318, 1.25)); v('pinguin', 'spiegel', 1, 342, 322, 44, pinguin(347, 318, 1.25, 1));
  d('sneeuwhoop', P('M360 400q4-22 24-22t22 22z', '#eef5fc') + P('M-5 400q10-16 30-12t20 12z', '#eef5fc'));
});
self.VERSCHIL_PLATEN = {
  platen: PLATEN,
  /* de tekening van een plaat als svg-tekst; actief = Set met de id's van de verschillen die in DEZE plaat zitten */
  teken(p, actief) {
    const alt = new Map();
    if (actief) for (const w of p.verschillen) if (actief.has(w.id)) alt.set(w.deel, w.alt);
    return `<g stroke="${I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">` + p.delen.map(dl => alt.has(dl[0]) ? alt.get(dl[0]) : dl[1]).join('') + '</g>';
  }
};
})();
