/* Activiteitenrad: het rekenwerk zonder scherm. Werkt in de pagina en in Node (voor de controle).
   Leest ActLijst (lijst.js) en zet één globaal object neer: ActKern.

   DE LIJST
   De beginlijst (ActLijst.BASIS) wordt nooit bewaard. Bewaard wordt alleen wat ouders veranderden ("aanp"):
     soortWijzig { id: { naam, kleur, picto, uit, weg } }   veranderingen aan een soort uit de beginlijst
     soortEigen  [ { id, naam, kleur, picto, uit } ]         zelf gemaakte soorten
     actWijzig   { id: { t, w, s, uit, weg } }               veranderingen aan een activiteit uit de beginlijst
     actEigen    [ { id, soort, t, w, s, uit } ]             zelf gemaakte activiteiten
   bouw(BASIS, aanp) legt die twee over elkaar. Een grotere beginlijst in een latere versie komt er dus vanzelf bij,
   en "alles terugzetten" is niets anders dan aanp leegmaken. */
(() => {
  'use strict';
  const L = self.ActLijst;
  const MAX_TEKST = 60, MAX_NAAM = 24, MAX_SOORTEN = 16, MAX_PER_SOORT = 60, MAX_RECENT = 12;
  const WAAR = ['', 'i', 'u'], WIE = ['', 'a', 's'];
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const heeft = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  /* Tekst van een mens netjes maken: stuurtekens weg, witruimte samengevoegd, niet te lang. Geeft '' bij onzin. */
  /* De verbinder (U+200D) blijft alleen staan waar hij twee plaatjes tot één plaatje maakt (een gezin, een vlag).
     Los in gewone tekst is hij onzichtbaar en zou "Knutselen" twee keer kunnen bestaan; daar gaat hij weg. */
  const PLAATJE = /^\p{Extended_Pictographic}$/u, VOOR_VERBINDER = /^[\p{Extended_Pictographic}\ufe0f\u{1f3fb}-\u{1f3ff}]$/u;
  function verbinders(tekens) {   // tekens: lijst van hele tekens (Array.from)
    return tekens.filter((t, i) => t !== '\u200d' || (i > 0 && VOOR_VERBINDER.test(tekens[i - 1]) && i + 1 < tekens.length && PLAATJE.test(tekens[i + 1])));
  }
  function schoon(v, max) {
    if (typeof v !== 'string') return '';
    const s = v.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200c\u200e\u200f\u2028-\u202f\u2060\ufeff]/g, ' ');
    const net = verbinders(Array.from(s)).join('').replace(/\s+/g, ' ').trim();
    return verbinders(Array.from(net).slice(0, max)).join('').trim();
  }
  const zelfde = (a, b) => a.toLocaleLowerCase('nl') === b.toLocaleLowerCase('nl');
  const EIGEN = /^eigen-[1-9]\d{0,8}$/;

  function leeg() { return { teller: 0, soortWijzig: {}, soortEigen: [], actWijzig: {}, actEigen: [] }; }

  /* Maakt van wat er bewaard was (mogelijk oud, kapot of met de hand veranderd) altijd een nette aanp. */
  function schoonAanp(ruw, basis = L.BASIS) {
    const a = leeg();
    if (!isObj(ruw)) return a;
    const basisSoort = new Map(basis.map(s => [s.id, s]));
    const basisAct = new Map(); basis.forEach(s => s.acts.forEach(x => basisAct.set(x.id, x)));
    const gezien = new Set();
    let hoogste = 0;
    const telId = id => { hoogste = Math.max(hoogste, Number(id.slice(6))); };

    if (isObj(ruw.soortWijzig)) for (const id of Object.keys(ruw.soortWijzig)) {
      const w = ruw.soortWijzig[id]; if (!basisSoort.has(id) || !isObj(w)) continue;
      const n = {};
      if (w.weg === true) n.weg = true;
      else {
        const naam = schoon(w.naam, MAX_NAAM); if (naam) n.naam = naam;
        if (typeof w.kleur === 'string' && heeft(L.KLEUREN, w.kleur)) n.kleur = w.kleur;
        if (typeof w.picto === 'string' && heeft(L.PICTO, w.picto)) n.picto = w.picto;
        if (w.uit === true) n.uit = true;
      }
      if (Object.keys(n).length) a.soortWijzig[id] = n;
    }
    if (Array.isArray(ruw.soortEigen)) for (const e of ruw.soortEigen) {
      if (!isObj(e) || typeof e.id !== 'string' || !EIGEN.test(e.id) || gezien.has(e.id)) continue;
      const naam = schoon(e.naam, MAX_NAAM); if (!naam) continue;
      if (a.soortEigen.length >= MAX_SOORTEN) break;
      gezien.add(e.id); telId(e.id);
      a.soortEigen.push({ id: e.id, naam,
        kleur: typeof e.kleur === 'string' && heeft(L.KLEUREN, e.kleur) ? e.kleur : Object.keys(L.KLEUREN)[0],
        picto: typeof e.picto === 'string' && heeft(L.PICTO, e.picto) ? e.picto : 'ster',
        uit: e.uit === true });
    }
    if (isObj(ruw.actWijzig)) for (const id of Object.keys(ruw.actWijzig)) {
      const w = ruw.actWijzig[id]; if (!basisAct.has(id) || !isObj(w)) continue;
      const n = {};
      if (w.weg === true) n.weg = true;
      else {
        const t = schoon(w.t, MAX_TEKST); if (t) n.t = t;
        if (WAAR.includes(w.w)) n.w = w.w;
        if (WIE.includes(w.s)) n.s = w.s;
        if (w.uit === true) n.uit = true;
      }
      if (Object.keys(n).length) a.actWijzig[id] = n;
    }
    const bestaat = id => (basisSoort.has(id) && !(a.soortWijzig[id] || {}).weg) || a.soortEigen.some(s => s.id === id);
    const perSoort = new Map();
    if (Array.isArray(ruw.actEigen)) for (const e of ruw.actEigen) {
      if (!isObj(e) || typeof e.id !== 'string' || !EIGEN.test(e.id) || gezien.has(e.id)) continue;
      if (typeof e.soort !== 'string' || !bestaat(e.soort)) continue;
      const t = schoon(e.t, MAX_TEKST); if (!t) continue;
      const n = perSoort.get(e.soort) || 0; if (n >= MAX_PER_SOORT) continue;
      perSoort.set(e.soort, n + 1);
      gezien.add(e.id); telId(e.id);
      a.actEigen.push({ id: e.id, soort: e.soort, t, w: WAAR.includes(e.w) ? e.w : '', s: WIE.includes(e.s) ? e.s : '', uit: e.uit === true });
    }
    const teller = Number.isInteger(ruw.teller) && ruw.teller > 0 && ruw.teller < 1e9 ? ruw.teller : 0;
    a.teller = Math.max(teller, hoogste);
    return a;
  }

  /* De lijst zoals hij nu is: [{ id, naam, kleur, picto, aan, eigen, acts: [{ id, t, w, s, aan, eigen }] }] */
  function bouw(basis, ruw) {
    const a = schoonAanp(ruw, basis);
    const soorten = [];
    for (const b of basis) {
      const w = a.soortWijzig[b.id] || {};
      if (w.weg) continue;
      const acts = [];
      for (const x of b.acts) {
        const v = a.actWijzig[x.id] || {};
        if (v.weg) continue;
        acts.push({ id: x.id, t: v.t || x.t, w: heeft(v, 'w') ? v.w : x.w, s: heeft(v, 's') ? v.s : x.s, aan: !v.uit, eigen: false });
      }
      soorten.push({ id: b.id, naam: w.naam || b.naam, kleur: w.kleur || b.kleur, picto: w.picto || b.picto, aan: !w.uit, eigen: false, acts });
    }
    for (const e of a.soortEigen) soorten.push({ id: e.id, naam: e.naam, kleur: e.kleur, picto: e.picto, aan: !e.uit, eigen: true, acts: [] });
    const op = new Map(soorten.map(s => [s.id, s]));
    for (const e of a.actEigen) { const s = op.get(e.soort); if (s) s.acts.push({ id: e.id, t: e.t, w: e.w, s: e.s, aan: !e.uit, eigen: true }); }
    return soorten;
  }

  /* Wat er nu op het rad mag: alleen soorten die aan staan, met alleen activiteiten die aan staan
     (en bij "buiten kan niet" geen buiten-activiteiten). Een soort waar niets van overblijft doet niet mee. */
  function bruikbaar(soorten, buitenUit) {
    const uit = [];
    for (const s of soorten) {
      if (!s.aan) continue;
      const acts = s.acts.filter(x => x.aan && !(buitenUit && x.w === 'u'));
      if (acts.length) uit.push({ id: s.id, naam: s.naam, kleur: s.kleur, picto: s.picto, acts });
    }
    return uit;
  }

  /* ---------- Veranderen (de ouderhoek). Elke functie geeft { ok: true, ... } of { ok: false, fout }.
     fout: 'leeg' (geen tekst), 'dubbel' (bestaat al), 'vol' (er kan er geen meer bij), 'weg' (bestaat niet). ---------- */
  function metNette(aanp, basis, doe) {
    const a = schoonAanp(aanp, basis);
    const r = doe(a, bouw(basis, a));
    if (r.ok) { for (const k of Object.keys(aanp)) delete aanp[k]; Object.assign(aanp, schoonAanp(a, basis)); }
    return r;
  }
  const snoei = (kaart, id) => { if (kaart[id] && !Object.keys(kaart[id]).length) delete kaart[id]; };

  function soortNieuw(aanp, basis, v) {
    return metNette(aanp, basis, (a, nu) => {
      const naam = schoon(v && v.naam, MAX_NAAM);
      if (!naam) return { ok: false, fout: 'leeg' };
      if (nu.some(s => zelfde(s.naam, naam))) return { ok: false, fout: 'dubbel' };
      if (nu.length >= MAX_SOORTEN) return { ok: false, fout: 'vol' };
      const id = 'eigen-' + (++a.teller);
      a.soortEigen.push({ id, naam, kleur: v.kleur, picto: v.picto, uit: false });
      return { ok: true, id };
    });
  }
  /* v mag bevatten: naam, kleur, picto, aan */
  function soortZet(aanp, basis, id, v) {
    return metNette(aanp, basis, (a, nu) => {
      const s = nu.find(x => x.id === id); if (!s) return { ok: false, fout: 'weg' };
      const n = { naam: s.naam, kleur: s.kleur, picto: s.picto, aan: s.aan };
      if (heeft(v, 'naam')) {
        n.naam = schoon(v.naam, MAX_NAAM);
        if (!n.naam) return { ok: false, fout: 'leeg' };
        if (nu.some(x => x.id !== id && zelfde(x.naam, n.naam))) return { ok: false, fout: 'dubbel' };
      }
      if (heeft(v, 'kleur') && heeft(L.KLEUREN, v.kleur)) n.kleur = v.kleur;
      if (heeft(v, 'picto') && heeft(L.PICTO, v.picto)) n.picto = v.picto;
      if (heeft(v, 'aan')) n.aan = !!v.aan;
      if (s.eigen) Object.assign(a.soortEigen.find(x => x.id === id), { naam: n.naam, kleur: n.kleur, picto: n.picto, uit: !n.aan });
      else {
        const b = basis.find(x => x.id === id), w = {};
        if (n.naam !== b.naam) w.naam = n.naam;
        if (n.kleur !== b.kleur) w.kleur = n.kleur;
        if (n.picto !== b.picto) w.picto = n.picto;
        if (!n.aan) w.uit = true;
        a.soortWijzig[id] = w; snoei(a.soortWijzig, id);
      }
      return { ok: true, id };
    });
  }
  function soortWeg(aanp, basis, id) {
    return metNette(aanp, basis, (a, nu) => {
      const s = nu.find(x => x.id === id); if (!s) return { ok: false, fout: 'weg' };
      a.actEigen = a.actEigen.filter(x => x.soort !== id);
      if (s.eigen) a.soortEigen = a.soortEigen.filter(x => x.id !== id);
      else {
        a.soortWijzig[id] = { weg: true };
        for (const x of basis.find(b => b.id === id).acts) delete a.actWijzig[x.id];
      }
      return { ok: true };
    });
  }
  function actNieuw(aanp, basis, soortId, v) {
    return metNette(aanp, basis, (a, nu) => {
      const s = nu.find(x => x.id === soortId); if (!s) return { ok: false, fout: 'weg' };
      const t = schoon(v && v.t, MAX_TEKST);
      if (!t) return { ok: false, fout: 'leeg' };
      if (s.acts.some(x => zelfde(x.t, t))) return { ok: false, fout: 'dubbel' };
      if (s.acts.length >= MAX_PER_SOORT) return { ok: false, fout: 'vol' };
      const id = 'eigen-' + (++a.teller);
      a.actEigen.push({ id, soort: soortId, t, w: WAAR.includes(v.w) ? v.w : '', s: WIE.includes(v.s) ? v.s : '', uit: false });
      return { ok: true, id };
    });
  }
  /* v mag bevatten: t, w, s, aan */
  function actZet(aanp, basis, id, v) {
    return metNette(aanp, basis, (a, nu) => {
      const s = nu.find(x => x.acts.some(y => y.id === id)); if (!s) return { ok: false, fout: 'weg' };
      const x = s.acts.find(y => y.id === id);
      const n = { t: x.t, w: x.w, s: x.s, aan: x.aan };
      if (heeft(v, 't')) {
        n.t = schoon(v.t, MAX_TEKST);
        if (!n.t) return { ok: false, fout: 'leeg' };
        if (s.acts.some(y => y.id !== id && zelfde(y.t, n.t))) return { ok: false, fout: 'dubbel' };
      }
      if (heeft(v, 'w') && WAAR.includes(v.w)) n.w = v.w;
      if (heeft(v, 's') && WIE.includes(v.s)) n.s = v.s;
      if (heeft(v, 'aan')) n.aan = !!v.aan;
      if (x.eigen) Object.assign(a.actEigen.find(y => y.id === id), { t: n.t, w: n.w, s: n.s, uit: !n.aan });
      else {
        let b = null; for (const bs of basis) b = b || bs.acts.find(y => y.id === id);
        const w = {};
        if (n.t !== b.t) w.t = n.t;
        if (n.w !== b.w) w.w = n.w;
        if (n.s !== b.s) w.s = n.s;
        if (!n.aan) w.uit = true;
        a.actWijzig[id] = w; snoei(a.actWijzig, id);
      }
      return { ok: true, id };
    });
  }
  function actWeg(aanp, basis, id) {
    return metNette(aanp, basis, (a, nu) => {
      const s = nu.find(x => x.acts.some(y => y.id === id)); if (!s) return { ok: false, fout: 'weg' };
      if (s.acts.find(y => y.id === id).eigen) a.actEigen = a.actEigen.filter(y => y.id !== id);
      else a.actWijzig[id] = { weg: true };
      return { ok: true };
    });
  }

  /* ---------- Kiezen ----------
     recent = ids, de nieuwste eerst. De allerlaatste krijgt gewicht 0 (komt niet twee keer achter elkaar),
     wat kort geleden was krijgt een klein gewicht dat langzaam teruggroeit. Is er niets anders, dan telt alles gewoon mee. */
  function gewichten(ids, recent) {
    const g = ids.map(id => {
      const i = Array.isArray(recent) ? recent.indexOf(id) : -1;
      return i < 0 ? 1 : i === 0 ? 0 : Math.min(0.8, 0.1 + 0.07 * i);
    });
    return g.some(x => x > 0) ? g : ids.map(() => 1);
  }
  function kiesGewogen(gew, rnd = Math.random) {
    let som = 0; for (const x of gew) som += Math.max(0, x);
    if (!(som > 0)) return Math.floor(rnd() * gew.length);
    let r = rnd() * som, laatste = 0;
    for (let i = 0; i < gew.length; i++) { const x = Math.max(0, gew[i]); if (x <= 0) continue; laatste = i; if (r < x) return i; r -= x; }
    return laatste;
  }
  function schud(lijst, rnd = Math.random) {
    const a = lijst.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* Maakt een rad van de dingen met de gegeven gewichten.
     - Hooguit `max` verschillende dingen. Past alles erop, dan staat alles erop (ook wat gewicht 0 heeft:
       dat is te zien, maar kan niet winnen). Zijn er meer, dan loot het gewicht welke erop komen.
     - Twee of drie dingen worden herhaald (ABAB, ABCABC) zodat het rad minstens vier vakjes heeft.
     Geeft { vakken: [index in items, ...], gew: [gewicht per vakje] }. Eén ding geeft één vakje. */
  function maakRad(aantal, gew, max, rnd = Math.random) {
    const alle = []; for (let i = 0; i < aantal; i++) alle.push(i);
    let kand = alle.filter(i => gew[i] > 0);
    const allesNul = !kand.length; if (allesNul) kand = alle;
    let gekozen = [];
    if (aantal <= max) gekozen = alle;
    else if (kand.length <= max) gekozen = kand;
    else {
      const over = kand.slice(), g = over.map(i => gew[i]);
      while (gekozen.length < max) { const k = kiesGewogen(g, rnd); gekozen.push(over[k]); over.splice(k, 1); g.splice(k, 1); }
    }
    gekozen = schud(gekozen, rnd);
    let vakken = gekozen;
    if (gekozen.length === 2 || gekozen.length === 3) vakken = gekozen.concat(gekozen);
    const keer = vakken.length / gekozen.length;
    return { vakken, gew: vakken.map(i => (allesNul ? 1 : Math.max(0, gew[i])) / keer) };
  }

  /* ---------- Hoeken ----------
     Het rad draait met de klok mee bij een grotere hoek (graden). De wijzer staat bovenaan.
     Vakje i ligt, als het rad op 0 staat, van i*360/n tot (i+1)*360/n graden, met de klok mee gemeten vanaf boven. */
  function vakOnderWijzer(hoek, n) {
    if (!(n > 0)) return -1;
    const a = (((-hoek) % 360) + 360) % 360;
    return Math.min(n - 1, Math.floor(a / (360 / n)));
  }
  /* De hoek waar het rad moet stoppen om vakje `vak` aan te wijzen: minstens `rondjes` hele rondjes verder dan `start`
     in de draairichting (1 = met de klok mee, -1 = tegen de klok in). `plek` (0..1) is de plek binnen het vakje. */
  function doelHoek(start, n, vak, richting, rondjes, plek) {
    const stuk = 360 / n, basis = -(vak + Math.min(0.9, Math.max(0.1, plek))) * stuk;
    if (richting >= 0) return basis + 360 * Math.ceil((start + rondjes * 360 - basis) / 360);
    return basis + 360 * Math.floor((start - rondjes * 360 - basis) / 360);
  }
  /* Uitlopen: begint snel en komt langzaam tot stilstand. x en uitkomst lopen van 0 tot 1. */
  function uitloop(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3.4); }

  /* ---------- Tekst in een taartpunt ----------
     Het rad is 200 breed (straal 100). De tekst loopt van de naaf naar de rand, rechts uitgelijnd tegen de rand.
     meet(tekst) geeft de breedte bij lettergrootte 1. Geeft { fs, regels: [{ tekst, y, x }], afgekort }: elke regel eindigt op x. */
  const R_BINNEN = 33, R_BUITEN = 84;
  function ruimte(n, fs, aantal) {
    const tan = Math.tan(Math.PI / Math.max(2.2, n)), lh = fs * 1.1, uit = [];
    for (let i = 0; i < aantal; i++) {
      const y = (i - (aantal - 1) / 2) * lh, half = Math.abs(y) + fs * 0.62;
      const begin = Math.max(R_BINNEN, half / tan);
      const eind = Math.min(R_BUITEN, Math.sqrt(Math.max(0, 87.5 * 87.5 - half * half)));   // blijft binnen de ronde rand
      uit.push({ y, x: eind, lengte: eind - begin });
    }
    return uit;
  }
  function pasTekst(tekst, n, meet) {
    const woorden = tekst.split(' ').filter(Boolean);
    const maten = [13, 11.5, 10, 9, 8.2, 7.5, 6.9, 6.3, 5.8, 5.3, 4.9, 4.5];
    const vul = (fs, plek) => {
      const regels = []; let i = 0;
      for (const p of plek) {
        if (i >= woorden.length) break;
        let zin = woorden[i];
        if (meet(zin) * fs > p.lengte) return null;
        i++;
        while (i < woorden.length && meet(zin + ' ' + woorden[i]) * fs <= p.lengte) zin += ' ' + woorden[i++];
        regels.push({ tekst: zin, y: p.y, x: p.x });
      }
      return i >= woorden.length ? regels : null;
    };
    /* De grootste letter die past wint, maar liever hooguit drie regels als de letter daar niet veel kleiner van wordt. */
    let eerste = null;
    for (const fs of maten) {
      if (eerste && fs < eerste.fs * 0.8) break;
      for (let aantal = 1; aantal <= 5; aantal++) {
        const plek = ruimte(n, fs, aantal);
        if (plek.some(p => p.lengte < fs * 2)) break;
        const regels = vul(fs, plek);
        if (!regels || regels.length !== aantal) continue;
        if (aantal <= 3) return { fs, regels, afgekort: false };
        if (!eerste) eerste = { fs, regels, afgekort: false };
        break;
      }
    }
    if (eerste) return eerste;
    /* Past niet: de kleinste letter, zoveel regels als er kunnen, en de rest afkorten met drie puntjes. */
    const fs = maten[maten.length - 1];
    let aantal = 1; while (aantal < 5 && !ruimte(n, fs, aantal + 1).some(p => p.lengte < fs * 2)) aantal++;
    const plek = ruimte(n, fs, aantal), regels = [];
    let rest = Array.from(woorden.join(' '));
    for (let r = 0; r < plek.length && rest.length; r++) {
      const laatste = r === plek.length - 1;
      let k = rest.length;
      const past = k => meet(rest.slice(0, k).join('').trim() + (laatste && k < rest.length ? '…' : '')) * fs <= plek[r].lengte;
      while (k > 1 && !past(k)) k--;
      if (!laatste && k < rest.length) { const spatie = rest.slice(0, k + 1).lastIndexOf(' '); if (spatie > 0) k = spatie; }
      const stuk = rest.slice(0, k).join('').trim(); rest = Array.from(rest.slice(k).join('').trim());
      regels.push({ tekst: stuk + (laatste && rest.length ? '…' : ''), y: plek[r].y, x: plek[r].x });
    }
    return { fs, regels, afgekort: true };
  }

  self.ActKern = {
    MAX_TEKST, MAX_NAAM, MAX_SOORTEN, MAX_PER_SOORT, MAX_RECENT, R_BINNEN, R_BUITEN,
    schoon, zelfde, leeg, schoonAanp, bouw, bruikbaar,
    soortNieuw, soortZet, soortWeg, actNieuw, actZet, actWeg,
    gewichten, kiesGewogen, schud, maakRad, vakOnderWijzer, doelHoek, uitloop, pasTekst
  };
})();
