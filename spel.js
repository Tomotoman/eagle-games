/* Gedeelde bouwstenen voor nieuwe spellen. Zet in het spel, na platform.js:
     <script src="../platform.js" defer></script>
     <script src="../spel.js"></script>
   Daarna is er één globaal object: Spel. Een voorbeeld dat alles gebruikt staat in _sjabloon/index.html.
   De spellen van vóór dit bestand gebruiken het niet; die hebben hun eigen versie van deze dingen. */
(() => {
  'use strict';

  /* ---------- Bewaren ----------
     const opslag = Spel.opslag('mijnspel-v1', { geluid: true, beste: 0, namen: [] });
     opslag.waarde.beste = 12; opslag.bewaar();
     Bij het inlezen telt een bewaard veld alleen als het hetzelfde soort ding is als in de standaard
     (getal, tekst, ja/nee, lijst, object). Kapotte of oude inhoud geeft dus altijd gewoon de standaard.
     Lijsten en objecten moet het spel zelf nog op inhoud controleren. */
  const soort = v => Array.isArray(v) ? 'lijst' : v === null ? 'niets' : typeof v;
  const kopie = v => JSON.parse(JSON.stringify(v));
  function opslag(sleutel, standaard) {
    const waarde = kopie(standaard);
    try {
      const oud = JSON.parse(localStorage.getItem(sleutel) || 'null');
      if (soort(oud) === 'object') {
        for (const k of Object.keys(standaard)) {
          if (!(k in oud) || soort(oud[k]) !== soort(standaard[k])) continue;
          if (typeof oud[k] === 'number' && !Number.isFinite(oud[k])) continue;
          waarde[k] = oud[k];
        }
      }
    } catch (e) { /* onleesbaar of opslag uitgezet: de standaard blijft staan */ }
    return {
      waarde,
      bewaar() { try { localStorage.setItem(sleutel, JSON.stringify(waarde)); return true; } catch (e) { return false; } },
      wis() { for (const k of Object.keys(waarde)) delete waarde[k]; Object.assign(waarde, kopie(standaard)); return this.bewaar(); }
    };
  }

  /* ---------- Geluid ----------
     Spel.geluid.toon(660, 0.12);                 één piepje (frequentie in Hz, duur in seconden)
     Spel.geluid.reeks([523, 659, 784], 0.1);     een melodietje
     Spel.geluid.aan = false;                     uitzetten (bewaar die keuze zelf in je opslag)
     toon en reeks geven true terug als er echt iets klonk (niet als de app uit beeld is of nog niemand tikte).
     De AudioContext ontstaat pas bij de eerste echte tik of toets, dus nooit een waarschuwing bij het laden. */
  let ac = null, aangeraakt = false;
  const wek = () => {
    aangeraakt = true;
    /* Bij een vinger telt pointerdown nog niet als "de speler deed iets"; dan zou de browser waarschuwen. Even wachten dus. */
    const ua = navigator.userActivation;
    if (!ac && ua && !ua.hasBeenActive) return;
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { try { ac = new AC(); } catch (e) { ac = null; } } }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  };
  addEventListener('pointerdown', wek, true);
  addEventListener('pointerup', wek, true);
  addEventListener('keydown', wek, true);
  const geluid = {
    aan: true,
    toon(hz, duur = 0.12, vorm = 'sine', sterkte = 0.18, over = 0) {
      if (!this.aan || !aangeraakt || document.hidden) return false;
      wek();
      if (!ac) return false;
      try {
        const t = ac.currentTime + over, o = ac.createOscillator(), g = ac.createGain();
        o.type = vorm; o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(sterkte, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
        o.connect(g).connect(ac.destination);
        o.start(t); o.stop(t + duur + 0.03);
        return true;
      } catch (e) { return false; /* geluid is nooit belangrijk genoeg om het spel te laten vallen */ }
    },
    reeks(tonen, duur = 0.11, vorm = 'triangle') { return tonen.map((hz, i) => this.toon(hz, duur * 1.4, vorm, 0.18, i * duur)).some(Boolean); }
  };

  /* ---------- Schermen ----------
     In de pagina: <section data-scherm="start">, <section data-scherm="spelen">, ...
     Spel.toon('spelen') laat er precies één zien. Daarna reageren tikken een halve seconde niet,
     zodat een dubbele tik niet meteen een knop raakt die op dezelfde plek verschijnt.
     Opent of sluit je een eigen venster (pauze, "weet je het zeker?"), roep dan zelf Spel.slot() aan:
     dat geeft hetzelfde slot zonder van scherm te wisselen. */
  let slotTot = 0, huidig = null;
  const opSlot = () => performance.now() < slotTot;
  const luisteraars = [];
  function toon(naam) {
    const alle = document.querySelectorAll('[data-scherm]');
    let gevonden = null;
    alle.forEach(s => { const dit = s.dataset.scherm === naam; s.hidden = !dit; if (dit) gevonden = s; });
    if (!gevonden) throw new Error('Spel.toon: er is geen scherm "' + naam + '"');
    const vorig = huidig; huidig = naam;
    slotTot = performance.now() + 500;
    document.body.dataset.nu = naam;   // voor CSS: body[data-nu="spelen"] ...
    const kop = [...gevonden.querySelectorAll('h1,h2,[autofocus]')].find(k => !k.closest('[hidden]'));
    if (kop) { if (!kop.hasAttribute('tabindex')) kop.tabIndex = -1; kop.focus({ preventScroll: true }); }
    luisteraars.forEach(f => f(naam, vorig));
    return gevonden;
  }

  /* ---------- Tikken ----------
     Spel.tik(knop, () => ...) of Spel.tik('#opnieuw', () => ...)
     Werkt met vinger, muis en toetsenbord (Enter en spatie), ook als er nog een andere vinger op het scherm ligt,
     en houdt rekening met het slot na een schermwissel. Gebruik dit in plaats van onclick. */
  function tik(doel, doe) {
    const el = typeof doel === 'string' ? document.querySelector(doel) : doel;
    if (!el) throw new Error('Spel.tik: element niet gevonden: ' + doel);
    let start = null;
    el.addEventListener('pointerdown', e => { if (e.button) return; start = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointerup', e => {
      if (!start || start.id !== e.pointerId) return;
      const ver = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 24;
      start = null;
      if (ver || opSlot() || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      doe(e);
    });
    el.addEventListener('pointercancel', () => { start = null; });
    el.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.repeat || opSlot() || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      doe(e);
    });
    el.addEventListener('click', e => e.preventDefault()); // de tik is al afgehandeld; voorkomt een dubbele actie
    return el;
  }

  /* ---------- Pauzelipje ----------
     Spel.pauzelipje(() => openPauze(), { label: 'Pauze', kleur: '#ffd34d', inkt: '#19203f' })
     Een lipje aan de bovenrand, direct rechts naast het huisje. Geeft de knop terug;
     zet knop.hidden = true op schermen waar hij niet hoort. */
  const PICTO = {
    pauze: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>',
    menu: '<path d="M5 7h14M5 12h14M5 17h14" stroke-width="2.8"/>',
    kruis: '<path d="M6 6l12 12M18 6 6 18" stroke-width="3"/>'
  };
  function pauzelipje(doe, o = {}) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'spel-lipje';
    b.setAttribute('aria-label', o.label || 'Pauze');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">' + (PICTO[o.picto] || PICTO.pauze) + '</svg>';
    b.style.cssText = 'position:fixed;top:0;left:calc(50% + 40px);z-index:2147482000;width:72px;height:38px;padding:0;border:0;cursor:pointer;' +
      'display:grid;place-items:center;border-radius:0 0 18px 18px;touch-action:manipulation;-webkit-tap-highlight-color:transparent;' +
      'background:' + (o.kleur || '#ffd34d') + ';color:' + (o.inkt || '#19203f') + ';box-shadow:0 3px 0 rgba(0,0,0,.22)';
    document.body.appendChild(b);
    tik(b, doe);
    return b;
  }

  /* ---------- Achtergrond ----------
     Spel.opAchtergrond(() => pauzeer())   wordt aangeroepen zodra het tabblad of de app uit beeld gaat.
     Gebruik dit om te pauzeren, niet om te bewaren: bewaar meteen bij elke wijziging. */
  function opAchtergrond(doe) {
    document.addEventListener('visibilitychange', () => { if (document.hidden) doe(); });
    addEventListener('pagehide', () => doe());
  }

  /* ---------- Speelvlak ----------
     Zet op het speelvlak class="spel-vlak": geen tekstselectie, geen lang-indrukken-menu, geen zoomen of scrollen met de vinger.
     De pagina zelf zoomt nergens mee (geen knijpen, geen dubbeltik-zoom); scrollen in een lijst blijft gewoon werken. */
  const stijl = document.createElement('style');
  stijl.textContent = 'html,body{touch-action:pan-x pan-y}html{-webkit-text-size-adjust:100%}' +
    '[hidden]{display:none!important}' +
    '.spel-vlak{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
    '.spel-lipje:focus-visible{outline:3px solid currentColor;outline-offset:-5px}';
  document.head.appendChild(stijl);
  addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.spel-vlak')) e.preventDefault(); });

  const rustig = matchMedia('(prefers-reduced-motion: reduce)');

  self.Spel = {
    opslag, geluid, toon, tik, pauzelipje, opAchtergrond,
    bijSchermwissel(f) { luisteraars.push(f); },
    get scherm() { return huidig; },
    get opSlot() { return opSlot(); },
    slot(ms = 500) { slotTot = Math.max(slotTot, performance.now() + ms); },   // na het openen of sluiten van een eigen venster
    get rustig() { return rustig.matches; },        // true = de speler wil weinig beweging: animaties overslaan
    kies(lijst) { return lijst[Math.floor(Math.random() * lijst.length)]; },
    schud(lijst) { const a = lijst.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  };
})();
