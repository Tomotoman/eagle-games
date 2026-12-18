/* De lijst met alles wat op het platform staat. Het startscherm en de offline-opslag lezen allebei dit bestand.
   Nieuwe app toevoegen: zet hem in een eigen map, voeg hieronder een blok toe, en verhoog VERSIE.
   - soort:     'spel' of 'app' (bepaalt onder welk kopje de tegel komt)
   - start:     de pagina die opent
   - tegel:     plaatje op de tegel (svg of png, vierkant)
   - bestanden: alles wat de app nodig heeft om zonder internet te werken */
self.VERSIE = '2';
self.APPS = [
  {
    id: 'toetsenheld',
    naam: 'Toetsenheld',
    tekst: 'Leer keyboard spelen, stap voor stap.',
    soort: 'spel',
    start: 'toetsenheld/index.html',
    tegel: 'toetsenheld/tegel.svg',
    kleur: '#19203f',
    bestanden: ['toetsenheld/index.html', 'toetsenheld/tegel.svg']
  },
  {
    id: 'tekenschool',
    naam: 'Tekenschool',
    tekst: 'Teken een dier na op papier.',
    soort: 'spel',
    start: 'tekenschool/index.html',
    tegel: 'tekenschool/tegel.svg',
    kleur: '#ff5d7a',
    bestanden: ['tekenschool/index.html', 'tekenschool/lessen.js', 'tekenschool/tegel.svg']
  },
  {
    id: 'letterrad',
    naam: 'Letterrad',
    tekst: 'Draai een letter en roep als eerste een woord.',
    soort: 'spel',
    start: 'letterrad/index.html',
    tegel: 'letterrad/tegel.svg',
    kleur: '#ff7a5c',
    bestanden: ['letterrad/index.html', 'letterrad/tegel.svg']
  },
  {
    id: 'paren',
    naam: 'Paren zoeken',
    tekst: 'Draai twee kaarten om en vind dezelfde plaatjes.',
    soort: 'spel',
    start: 'paren/index.html',
    tegel: 'paren/tegel.svg',
    kleur: '#14564d',
    bestanden: ['paren/index.html', 'paren/plaatjes.js', 'paren/tegel.svg']
  }
];
