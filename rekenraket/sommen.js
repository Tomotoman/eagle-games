/* Rekenraket: alle sommen en de rekenregels. Hier staat geen schermcode, alleen rekenen; daardoor is dit bestand los te testen.

   Een som is een vast object, gemaakt door maak(op, a, b, gat):
     op   'p' plus, 'm' min, 'k' keer, 'd' delen, 't' tellen, 's' splitsen, 'u' dubbelen, 'h' halveren
     a,b  de twee getallen van de HELE som (bij tellen: a = aantal, b = plaatje 0/1; bij splitsen: a = geheel, b = het deel dat je ziet)
     gat  0 = de uitkomst wordt gevraagd, 1 = het eerste getal ontbreekt, 2 = het tweede getal ontbreekt
     uit  de uitkomst van de hele som,  antw  het getal dat het kind moet geven
     k    de sleutel (bijv. "p7_5", "k3_7g2"); somVan(k) maakt er weer dezelfde som van
   Elk level heeft een eindige lijst met alle sommen die erbij horen (pool). Een ronde is een trekking daaruit. */
(function (root) {
'use strict';

const MAXLEN = 3;            // een antwoord heeft hooguit drie cijfers (100)
const RONDE = 10;            // sommen per ronde
const MAX_FLAUW = 2;         // hooguit zoveel "flauwe" sommen (+1, x1, 5 - 5 ...) per ronde

const heel = x => Number.isInteger(x) && x >= 0 && x <= 1000;

function maak(op, a, b, gat) {
  b = b || 0; gat = gat || 0;
  if (!heel(a) || !heel(b) || (gat !== 0 && gat !== 1 && gat !== 2)) return null;
  let uit, flauw = false;
  switch (op) {
    case 'p': uit = a + b; flauw = a <= 1 || b <= 1; break;
    case 'm': if (b > a) return null; uit = a - b; flauw = b <= 1 || a === b; break;
    case 'k': if (a < 1 || b < 1) return null; uit = a * b; flauw = a === 1 || b === 1; break;
    case 'd': if (b < 1 || a < 1 || a % b) return null; uit = a / b; flauw = b === 1 || a === b; break;
    case 't': if (gat || a < 1 || a > 20 || b > 1) return null; uit = a; break;
    case 's': if (gat || a < 1 || a > 20 || b > a) return null; uit = a - b; flauw = b === 0 || b === a; break;
    case 'u': if (gat || b || a < 1 || a > 50) return null; uit = a * 2; break;
    case 'h': if (gat || b || a < 2 || a > 100 || a % 2) return null; uit = a / 2; break;
    default: return null;
  }
  if (a > 100 || b > 100 || uit > 100) return null;
  const antw = gat === 1 ? a : gat === 2 ? b : uit;
  let kern;                                     // 3 + 4 en 4 + 3 hebben dezelfde kern: liever niet allebei in een ronde
  if (op === 'p' || op === 'k') kern = op + Math.min(a, b) + '_' + Math.max(a, b);
  else if (op === 't') kern = 't' + a;
  else if (op === 's') kern = 's' + a + '_' + Math.min(b, a - b);
  else kern = op + a + '_' + b;
  return Object.freeze({ k: op + a + '_' + b + (gat ? 'g' + gat : ''), kern, op, a, b, gat, uit, antw, flauw });
}

function somVan(k) {
  if (typeof k !== 'string') return null;
  const m = /^([pmkdtsuh])(\d{1,3})_(\d{1,3})(?:g([12]))?$/.exec(k);
  if (!m) return null;
  const s = maak(m[1], +m[2], +m[3], m[4] ? +m[4] : 0);
  return s && s.k === k ? s : null;             // ook "p07_5" valt zo af
}

/* ---------- schrijfwijze ---------- */
const TEKEN = { p: '+', m: '\u2212', k: '\u00d7', d: ':' };
/* De som als rijtje stukjes: {n: getal}, {o: teken}, {w: woorden} of {gat: true}. Met vol = true staat het antwoord erin. */
function stukjes(s, vol) {
  const g = (i, v) => (!vol && s.gat === i) ? { gat: true } : { n: v, antw: s.gat === i };
  switch (s.op) {
    case 't': return [{ w: 'Hoeveel?' }, vol ? { n: s.a, antw: true } : { gat: true }];
    case 's': return [{ n: s.a }, { o: '=' }, { n: s.b }, { o: '+' }, vol ? { n: s.uit, antw: true } : { gat: true }];
    case 'u': return [{ w: 'het dubbele van' }, { n: s.a }, { o: '=' }, vol ? { n: s.uit, antw: true } : { gat: true }];
    case 'h': return [{ w: 'de helft van' }, { n: s.a }, { o: '=' }, vol ? { n: s.uit, antw: true } : { gat: true }];
    default: return [g(1, s.a), { o: TEKEN[s.op] }, g(2, s.b), { o: '=' }, g(0, s.uit)];
  }
}
/* gewone tekst: "7 + 5 = 12", of met vol = false "7 + 5 = _" */
const telWoord = (s, n) => s.b ? (n === 1 ? 'ster' : 'sterren') : (n === 1 ? 'stip' : 'stippen');
function zin(s, vol) {
  if (s.op === 't') return vol !== false ? s.a + ' ' + telWoord(s, s.a) : 'Hoeveel ' + telWoord(s) + '?';
  return stukjes(s, vol !== false).map(x => x.gat ? '_' : x.w !== undefined ? x.w : x.o !== undefined ? x.o : x.n).join(' ');
}
/* voor de voorleeshulp */
function spreek(s) {
  const wat = { p: 'plus', m: 'min', k: 'keer', d: 'gedeeld door' }[s.op];
  if (s.op === 't') return 'Hoeveel ' + telWoord(s) + ' tel je?';
  if (s.op === 's') return s.a + ' splitsen: ' + s.b + ' en hoeveel?';
  if (s.op === 'u') return 'Wat is het dubbele van ' + s.a + '?';
  if (s.op === 'h') return 'Wat is de helft van ' + s.a + '?';
  if (s.gat === 1) return 'Hoeveel ' + wat + ' ' + s.b + ' is ' + s.uit + '?';
  if (s.gat === 2) return s.a + ' ' + wat + ' hoeveel is ' + s.uit + '?';
  return 'Hoeveel is ' + s.a + ' ' + wat + ' ' + s.b + '?';
}

/* ---------- invoer en nakijken ---------- */
/* Tekst uit het cijferblok naar een getal. Leeg, te lang of iets anders dan cijfers: null. "007" is gewoon 7. */
function leesGetal(invoer) {
  if (typeof invoer === 'number') return Number.isInteger(invoer) && invoer >= 0 && invoer <= 999 ? invoer : null;
  if (typeof invoer !== 'string') return null;
  const t = invoer.trim();
  if (!/^[0-9]+$/.test(t) || t.length > MAXLEN) return null;
  return Number(t);
}
function controleer(invoer, som) {
  const g = leesGetal(invoer);
  return g !== null && !!som && g === som.antw;
}
/* Een toets op het cijferblok: geeft de nieuwe invoer terug. Geen voorloopnullen, nooit langer dan MAXLEN. */
function typ(invoer, toets) {
  invoer = typeof invoer === 'string' && /^[0-9]*$/.test(invoer) ? invoer.slice(0, MAXLEN) : '';
  if (toets === 'wis') return invoer.slice(0, -1);
  if (typeof toets !== 'string' || !/^[0-9]$/.test(toets)) return invoer;
  if (invoer === '0') return toets;
  if (invoer.length >= MAXLEN) return invoer;
  return invoer + toets;
}

/* ---------- toeval ---------- */
function schud(lijst, rng) {
  rng = rng || Math.random;
  const a = lijst.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/* ---------- de levels ---------- */
const reeks = (van, tot, stap) => { const r = []; for (let x = van; x <= tot; x += (stap || 1)) r.push(x); return r; };
const tiental = x => x % 10 === 0;

/* b(voeg): voeg(groep, op, a, b, gat) zet een som in de lijst. Groepen worden in een ronde eerlijk afgewisseld.
   Bij een level: keuze = aantal meerkeuzeknoppen (0 = cijferblok), plek = hoe zwaar elke plek van het goede antwoord meeloot
   (uitgemeten per level, zodat het goede antwoord op elke plek ongeveer even vaak staat: bij "erbij" is de uitkomst vaak
   het grootste getal dat past, bij "eraf" vaak het kleinste), flauw = hooguit zoveel flauwe sommen per ronde. */
function bouw(fn) {
  return function () {
    const lijst = [], gezien = new Set();
    fn((g, op, a, b, gat) => {
      const s = maak(op, a, b, gat);
      if (!s || gezien.has(s.k)) return;
      gezien.add(s.k); lijst.push({ som: s, g });
    });
    return lijst;
  };
}
const tafel = n => bouw(v => { for (const a of reeks(1, 10)) v('k', 'k', a, n); });
/* Tafels door elkaar zijn een groep: zo is elke som even vaak aan de beurt. (Een groep per tafel gaf scheve rondes, omdat
   3 x 4 maar bij een van zijn twee tafels kan horen en de groepen dan ongelijk van grootte zijn.) */
const tafelMix = ns => bouw(v => { for (const n of ns) for (const a of reeks(1, 10)) { v('k', 'k', a, n); v('k', 'k', n, a); } });
const deelMix = ns => bouw(v => { for (const n of ns) for (const q of reeks(1, 10)) v('d' + n, 'd', q * n, n); });

const SOORTEN = [
  { id: 'tellen', naam: 'Tellen en splitsen', teken: '1 2 3', kleur: ['#ffd84a', '#e0a400'], levels: [
    { naam: 'Tellen tot 10', keuze: 3, bereik: 10, pool: bouw(v => { for (const n of reeks(1, 10)) { v('t', 't', n, 0); v('t', 't', n, 1); } }) },
    { naam: 'Tellen tot 20', keuze: 4, plek: [4, 3, 3, 2], bereik: 20, pool: bouw(v => { for (const n of reeks(8, 20)) v('t', 't', n, 0); }) },
    { naam: 'Splitsen tot 6', keuze: 3, plek: [2, 3, 4], steun: true, bereik: 6, pool: bouw(v => { for (const h of reeks(3, 6)) for (const d of reeks(0, h)) v('s' + h, 's', h, d); }) },
    { naam: 'Splitsen tot 10', keuze: 4, plek: [2, 3, 4, 4], steun: true, bereik: 10, pool: bouw(v => { for (const h of reeks(7, 10)) for (const d of reeks(0, h)) v('s' + h, 's', h, d); }) },
    { naam: 'Splitsen uit je hoofd', keuze: 0, bereik: 10, pool: bouw(v => { for (const h of reeks(5, 10)) for (const d of reeks(0, h)) v('s' + h, 's', h, d); }) }
  ] },
  { id: 'tot10', naam: 'Plus en min tot 10', teken: '+ \u2212', kleur: ['#ff9d5c', '#d9602a'], levels: [
    { naam: 'Erbij met stippen', keuze: 4, plek: [16, 8, 4, 1], steun: true, bereik: 10, pool: bouw(v => { for (const a of reeks(1, 9)) for (const b of reeks(1, 10 - a)) v('p', 'p', a, b); }) },
    { naam: 'Eraf met stippen', keuze: 4, plek: [2, 3, 6, 9], steun: true, bereik: 10, pool: bouw(v => { for (const a of reeks(2, 10)) for (const b of reeks(1, a)) v('m', 'm', a, b); }) },
    { naam: 'Erbij tot 10', keuze: 0, bereik: 10, pool: bouw(v => { for (const a of reeks(1, 9)) for (const b of reeks(1, 10 - a)) v('p', 'p', a, b); }) },
    { naam: 'Eraf tot 10', keuze: 0, bereik: 10, pool: bouw(v => { for (const a of reeks(2, 10)) for (const b of reeks(1, a)) v('m', 'm', a, b); }) },
    { naam: 'Erbij en eraf tot 10', keuze: 0, bereik: 10, pool: bouw(v => {
      for (const a of reeks(1, 9)) for (const b of reeks(1, 10 - a)) v('p', 'p', a, b);
      for (const a of reeks(2, 10)) for (const b of reeks(1, a)) v('m', 'm', a, b); }) }
  ] },
  { id: 'tot20', naam: 'Plus en min tot 20', teken: '+ \u2212', kleur: ['#ff6fa8', '#c93a78'], levels: [
    { naam: 'Erbij tot 20', keuze: 0, bereik: 20, pool: bouw(v => {
      for (const a of reeks(10, 19)) for (const b of reeks(1, 9)) if (a % 10 + b <= 10) { v('p', 'p', a, b); v('p', 'p', b, a); } }) },
    { naam: 'Eraf tot 20', keuze: 0, bereik: 20, pool: bouw(v => {
      for (const a of reeks(11, 20)) for (const b of reeks(1, a)) if (b % 10 <= a % 10) v('m', 'm', a, b); }) },
    { naam: 'Erbij over de 10', keuze: 0, bereik: 20, pool: bouw(v => { for (const a of reeks(2, 9)) for (const b of reeks(2, 9)) if (a + b >= 11) v('p', 'p', a, b); }) },
    { naam: 'Eraf over de 10', keuze: 0, bereik: 20, pool: bouw(v => { for (const a of reeks(11, 18)) for (const b of reeks(2, 9)) if (b > a % 10) v('m', 'm', a, b); }) },
    { naam: 'Alles tot 20', keuze: 0, bereik: 20, bron: [['tot20', 0], ['tot20', 1], ['tot20', 2], ['tot20', 3]] }
  ] },
  { id: 'tot100', naam: 'Plus en min tot 100', teken: '+ \u2212', kleur: ['#b28cff', '#7a4fe0'], levels: [
    { naam: 'Hele tientallen', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const a of reeks(10, 90, 10)) for (const b of reeks(10, 100 - a, 10)) v('p', 'p', a, b);
      for (const a of reeks(20, 100, 10)) for (const b of reeks(10, a, 10)) v('m', 'm', a, b); }) },
    { naam: 'Tiental en eenheden', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const t of reeks(10, 90, 10)) for (const e of reeks(1, 9)) { v('p', 'p', t, e); v('p', 'p', e, t); v('m', 'm', t + e, e); v('m', 'm', t + e, t); } }) },
    { naam: 'Tientallen erbij en eraf', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const a of reeks(11, 89)) if (!tiental(a)) for (const b of reeks(10, 80, 10)) if (a + b <= 99) v('p', 'p', a, b);
      for (const a of reeks(21, 99)) if (!tiental(a)) for (const b of reeks(10, 90, 10)) if (b < a) v('m', 'm', a, b); }) },
    { naam: 'Eenheden erbij en eraf', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const a of reeks(21, 98)) if (!tiental(a)) for (const b of reeks(2, 9)) { if (a % 10 + b <= 10) v('p', 'p', a, b); if (b <= a % 10) v('m', 'm', a, b); } }) },
    { naam: 'Over het tiental', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const a of reeks(12, 89)) if (!tiental(a)) for (const b of reeks(2, 9)) if (a % 10 + b > 10) v('p', 'p', a, b);
      for (const a of reeks(21, 100)) for (const b of reeks(2, 9)) if (b > a % 10) v('m', 'm', a, b); }) },
    { naam: 'Alles tot 100', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const a of reeks(11, 89)) if (!tiental(a)) for (const b of reeks(11, 100 - a)) if (!tiental(b)) v('p', 'p', a, b);
      for (const a of reeks(23, 100)) for (const b of reeks(11, a - 2)) if (!tiental(b)) v('m', 'm', a, b); }) }
  ] },
  { id: 'tafels', naam: 'Tafels', teken: '\u00d7', kleur: ['#3fe0b0', '#149a75'], levels:
    reeks(1, 10).map(n => ({ naam: 'Tafel van ' + n, keuze: 0, bereik: 100, vrij: true, alles: true, pool: tafel(n) })).concat([
      { naam: 'Tafels van 2, 5 en 10', keuze: 0, bereik: 100, nodig: 4, flauw: 1, pool: tafelMix([2, 5, 10]) },
      { naam: 'Tafels van 3, 4 en 6', keuze: 0, bereik: 100, nodig: 10, flauw: 1, pool: tafelMix([3, 4, 6]) },
      { naam: 'Tafels van 7, 8 en 9', keuze: 0, bereik: 100, nodig: 16, flauw: 1, pool: tafelMix([7, 8, 9]) },
      { naam: 'Alle tafels door elkaar', keuze: 0, bereik: 100, nodig: 22, flauw: 1, pool: tafelMix(reeks(2, 10)) }
    ]) },
  { id: 'deel', naam: 'Deeltafels', teken: ':', kleur: ['#58b7ff', '#1f78c9'], levels: [
    { naam: 'Delen door 2, 5 en 10', keuze: 0, bereik: 100, pool: deelMix([2, 5, 10]) },
    { naam: 'Delen door 3 en 4', keuze: 0, bereik: 100, pool: deelMix([3, 4]) },
    { naam: 'Delen door 6 en 7', keuze: 0, bereik: 100, pool: deelMix([6, 7]) },
    { naam: 'Delen door 8 en 9', keuze: 0, bereik: 100, pool: deelMix([8, 9]) },
    { naam: 'Alle deeltafels', keuze: 0, bereik: 100, pool: deelMix(reeks(2, 10)) }
  ] },
  { id: 'dubbel', naam: 'Dubbelen en halveren', teken: '2\u00d7', kleur: ['#ff8a80', '#d64a3d'], levels: [
    { naam: 'Dubbelen tot 20', keuze: 0, bereik: 20, pool: bouw(v => { for (const n of reeks(1, 10)) v('u', 'u', n); }) },
    { naam: 'Halveren tot 20', keuze: 0, bereik: 20, pool: bouw(v => { for (const n of reeks(2, 20, 2)) v('h', 'h', n); }) },
    { naam: 'Dubbel en helft tot 20', keuze: 0, bereik: 20, bron: [['dubbel', 0], ['dubbel', 1]] },
    { naam: 'Dubbelen tot 100', keuze: 0, bereik: 100, pool: bouw(v => { for (const n of reeks(11, 50)) v('u', 'u', n); }) },
    { naam: 'Halveren tot 100', keuze: 0, bereik: 100, pool: bouw(v => { for (const n of reeks(22, 100, 2)) v('h', 'h', n); }) },
    { naam: 'Dubbel en helft tot 100', keuze: 0, bereik: 100, bron: [['dubbel', 3], ['dubbel', 4]] }
  ] },
  { id: 'gat', naam: 'Welk getal mist?', teken: '?', kleur: ['#7ee0ff', '#2a9ec4'], levels: [
    { naam: 'Erbij tot 10', keuze: 0, bereik: 10, pool: bouw(v => { for (const a of reeks(1, 9)) for (const b of reeks(1, 10 - a)) v('p2', 'p', a, b, 2); }) },
    { naam: 'Erbij en eraf tot 10', keuze: 0, bereik: 10, pool: bouw(v => {
      for (const a of reeks(1, 9)) for (const b of reeks(1, 10 - a)) v('p1', 'p', a, b, 1);
      for (const a of reeks(3, 10)) for (const b of reeks(1, a - 1)) { v('m2', 'm', a, b, 2); v('m1', 'm', a, b, 1); } }) },
    { naam: 'Tot 20', keuze: 0, bereik: 20, pool: bouw(v => {
      for (const a of reeks(2, 18)) for (const b of reeks(2, 18)) if (a + b >= 11 && a + b <= 20) { v('p2', 'p', a, b, 2); v('p1', 'p', a, b, 1); }
      for (const a of reeks(11, 20)) for (const b of reeks(2, a - 2)) { v('m2', 'm', a, b, 2); v('m1', 'm', a, b, 1); } }) },
    { naam: 'Tafels', keuze: 0, bereik: 100, pool: bouw(v => { for (const a of reeks(2, 10)) for (const b of reeks(2, 10)) { v('k2', 'k', a, b, 2); v('k1', 'k', a, b, 1); } }) },
    { naam: 'Delen en tientallen', keuze: 0, bereik: 100, pool: bouw(v => {
      for (const b of reeks(2, 10)) for (const q of reeks(2, 10)) { v('d1', 'd', q * b, b, 1); v('d2', 'd', q * b, b, 2); }
      for (const a of reeks(10, 80, 10)) for (const b of reeks(10, 100 - a, 10)) v('p2', 'p', a, b, 2);
      for (const a of reeks(30, 100, 10)) for (const b of reeks(10, a - 10, 10)) v('m2', 'm', a, b, 2); }) }
  ] },
  { id: 'mix', naam: 'Gemengde uitdaging', teken: '+ \u00d7', kleur: ['#c5f26a', '#7fb51a'], levels: [
    { naam: 'Mix tot 10', keuze: 0, bereik: 10, bron: [['tot10', 4], ['tellen', 4], ['gat', 0]] },
    { naam: 'Mix tot 20', keuze: 0, bereik: 20, bron: [['tot20', 4], ['dubbel', 2], ['gat', 2]] },
    { naam: 'Mix met makkelijke tafels', keuze: 0, bereik: 100, bron: [['tafels', 10], ['tot100', 0], ['tot100', 1], ['tot20', 4], ['deel', 0]] },
    { naam: 'Mix tot 100', keuze: 0, bereik: 100, bron: [['tafels', 13], ['deel', 4], ['tot100', 3], ['tot100', 4], ['dubbel', 5]] },
    { naam: 'De grote uitdaging', keuze: 0, bereik: 100, bron: [['tafels', 13], ['deel', 4], ['tot100', 5], ['gat', 3], ['gat', 4], ['dubbel', 5]] }
  ] }
];
SOORTEN.forEach(s => s.levels.forEach((l, i) => { l.id = s.id + '/' + i; l.soort = s.id; l.nr = i; }));

function soortVan(id) { return SOORTEN.find(s => s.id === id) || null; }
function levelVan(soortId, nr) { const s = soortVan(soortId); return (s && s.levels[nr]) || null; }

/* alle sommen van een level: [{som, g}], eenmalig uitgerekend */
const klaar = new Map();
function pool(soortId, nr) {
  const l = levelVan(soortId, nr);
  if (!l) return [];
  if (klaar.has(l.id)) return klaar.get(l.id);
  let lijst;
  if (l.bron) {
    lijst = []; const gezien = new Set();
    for (const [sid, n] of l.bron) for (const p of pool(sid, n)) if (!gezien.has(p.som.k)) { gezien.add(p.som.k); lijst.push({ som: p.som, g: sid + n }); }
  } else lijst = l.pool();
  klaar.set(l.id, lijst);
  return lijst;
}

/* de meerkeuze van een som in zijn level */
function keuzesVoor(som, level) { return maakKeuzes(som, level.keuze, { grens: level.bereik, gewicht: level.plek }); }

/* ---------- een ronde trekken ----------
   Tien verschillende sommen uit het level. Groepen (plus en min, de soorten van een mix) komen om de beurt aan bod,
   hooguit MAX_FLAUW flauwe sommen (of 'flauw' van het level), en liever niet 3 + 4 naast 4 + 3. 'terug' zijn sleutels van sommen die eerder fout
   gingen: daarvan komen er hooguit drie als eerste in de ronde. */
function maakRonde(soortId, nr, opties) {
  opties = opties || {};
  const rng = opties.rng || Math.random, n = opties.n || RONDE, l = levelVan(soortId, nr);
  if (!l) return [];
  const alle = pool(soortId, nr);
  if (l.alles) return schud(alle.map(p => p.som), rng).slice(0, n);      // een hele tafel: precies die tien sommen
  const opKey = new Map(alle.map(p => [p.som.k, p.som]));
  const gekozen = [], keys = new Set(), kernen = new Set();
  let flauw = 0;
  const maxFlauw = Number.isInteger(l.flauw) ? l.flauw : MAX_FLAUW;
  const neem = s => { gekozen.push(s); keys.add(s.k); kernen.add(s.kern); if (s.flauw) flauw++; };
  if (Array.isArray(opties.terug)) {
    for (const k of schud(opties.terug, rng)) {
      if (gekozen.length >= Math.min(3, n)) break;
      const s = opKey.get(k);
      if (s && !keys.has(s.k) && !kernen.has(s.kern)) neem(s);
    }
  }
  const groepen = new Map();
  for (const p of schud(alle, rng)) { if (!groepen.has(p.g)) groepen.set(p.g, []); groepen.get(p.g).push(p.som); }
  const volgorde = schud(Array.from(groepen.keys()), rng);
  /* drie rondjes, steeds iets minder streng, zodat ook een klein level altijd aan tien sommen komt */
  for (const streng of [2, 1, 0]) {
    let gevonden = true;
    while (gekozen.length < n && gevonden) {
      gevonden = false;
      for (const g of volgorde) {
        if (gekozen.length >= n) break;
        const rij = groepen.get(g);
        const i = rij.findIndex(s => !keys.has(s.k) && (streng < 2 || !kernen.has(s.kern)) && (streng < 1 || !s.flauw || flauw < maxFlauw));
        if (i >= 0) { neem(rij[i]); rij.splice(i, 1); gevonden = true; }
      }
    }
  }
  return schud(gekozen, rng);
}

/* ---------- meerkeuze ----------
   n antwoorden waaronder het goede, oplopend gesorteerd. Eerst wordt geloot op welke plek het goede antwoord komt; daarna
   komen er precies zoveel kleinere en grotere foute antwoorden bij. Zo valt er aan de plek niets te raden. De foute zijn
   dichtbij of een bekende vergissing (verkeerd teken, een van de getallen uit de som), allemaal verschillend, nooit onder
   nul (bij tellen nooit onder 1) en nooit boven 'grens'. Er is altijd minstens een directe buur bij. */
function maakKeuzes(som, n, opties) {
  opties = opties || {};                              // grens: hoogste getal dat mag; gewicht: zie 'plek' bij de levels
  const rng = opties.rng || Math.random, goed = som.antw;
  n = Math.max(2, Math.min(6, n || 4));
  const onder = som.op === 't' ? Math.min(1, goed) : 0;
  const grens = Math.max(opties.grens || 0, goed, onder + n - 1);
  const { op, a, b, uit, gat } = som;
  let fout = [];
  if (gat) fout = [uit, gat === 1 ? b : a, uit + (gat === 1 ? b : a), Math.abs(uit - (gat === 1 ? b : a))];
  else if (op === 'p') fout = [Math.abs(a - b), a, b, uit - 10, uit + 10];
  else if (op === 'm') fout = [a + b, b, a, uit + 10, uit - 10];
  else if (op === 'k') fout = [a + b, (a + 1) * b, a * (b + 1), (a - 1) * b, a * (b - 1)];
  else if (op === 'd') fout = [a - b, b, uit + 2];
  else if (op === 's') fout = [a, b, a + b];
  else if (op === 'u') fout = [a, a + 2, a + 1, uit + 10, uit - 10];
  else if (op === 'h') fout = [a, a - 2, a * 2, uit + 5, uit - 5];
  const mag = x => Number.isInteger(x) && x >= onder && x <= grens && x !== goed;
  /* de plek: er moeten genoeg kleinere en genoeg grotere getallen bestaan */
  const plekken = [];
  for (let p = 0; p < n; p++) if (p <= goed - onder && n - 1 - p <= grens - goed) plekken.push(p);
  const gew = Array.isArray(opties.gewicht) ? opties.gewicht : [];
  const zwaar = p => gew[p] > 0 ? gew[p] : 1;
  let lot = rng() * plekken.reduce((som2, p) => som2 + zwaar(p), 0), plek = plekken[plekken.length - 1];
  for (const p of plekken) { lot -= zwaar(p); if (lot < 0) { plek = p; break; } }
  /* een kant vullen. r = -1 (kleiner) of 1 (groter). De buur staat vooraan, behalve als een bekende vergissing mag voorgaan. */
  const kant = (r, aantal, buurEerst) => {
    const lijst = [], erbij = x => { if (mag(x) && (x - goed) * r > 0 && !lijst.includes(x)) lijst.push(x); };
    const bekend = schud(fout.filter(x => mag(x) && (x - goed) * r > 0), rng);
    if (buurEerst || rng() < .5) { erbij(goed + r); erbij(bekend[0]); } else { erbij(bekend[0]); erbij(goed + r); }
    for (const x of schud([goed + 2 * r, goed + 3 * r], rng)) erbij(x);
    for (const x of bekend) erbij(x);
    for (let d = 4; lijst.length < aantal && d <= grens + n; d++) erbij(goed + d * r);
    return lijst.slice(0, aantal);
  };
  const lager = plek, hoger = n - 1 - plek;
  const buurKant = lager && hoger ? (rng() < .5 ? -1 : 1) : lager ? -1 : 1;
  return kant(-1, lager, buurKant === -1).concat([goed], kant(1, hoger, buurKant === 1)).sort((x, y) => x - y);
}

/* ---------- sterren en vrijspelen ---------- */
function sterrenVoor(eerstGoed, van) {
  van = van || RONDE;
  if (eerstGoed * 10 >= van * 9) return 3;
  if (eerstGoed * 10 >= van * 6) return 2;
  return 1;
}
/* sterren = de lijst met behaalde sterren (0 t/m 3) van elk level van deze soort */
function isOpen(soortId, nr, sterren) {
  const l = levelVan(soortId, nr);
  if (!l) return false;
  sterren = Array.isArray(sterren) ? sterren : [];
  if (nr === 0 || l.vrij) return true;
  if (l.nodig) return sterren.reduce((t, x) => t + (x || 0), 0) >= l.nodig;
  return (sterren[nr - 1] || 0) >= 2;
}
/* wat er nog moet gebeuren voor een dicht level, als zin voor het kind */
function watNodig(soortId, nr, sterren) {
  const s = soortVan(soortId), l = levelVan(soortId, nr);
  if (!l || isOpen(soortId, nr, sterren)) return '';
  if (l.nodig) {
    const heb = (sterren || []).reduce((t, x) => t + (x || 0), 0), nog = l.nodig - heb;
    return 'Haal nog ' + nog + (nog === 1 ? ' ster' : ' sterren') + ' bij de tafels.';
  }
  return 'Haal eerst 2 sterren bij \u201c' + s.levels[nr - 1].naam + '\u201d.';
}

root.REKEN = { MAXLEN, RONDE, MAX_FLAUW, SOORTEN, TEKEN, maak, somVan, stukjes, zin, spreek, leesGetal, controleer, typ, schud,
  soortVan, levelVan, pool, maakRonde, maakKeuzes, keuzesVoor, sterrenVoor, isOpen, watNodig };
})(typeof self !== 'undefined' ? self : globalThis);
