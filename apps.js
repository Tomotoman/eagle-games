/* De lijst met alles wat op het platform staat. Het startscherm en de offline-opslag lezen allebei dit bestand.
   Nieuwe app toevoegen: zet hem in een eigen map, voeg hieronder een blok toe, en verhoog VERSIE.
   - soort:     'leren', 'samen', 'puzzel', 'maken' of 'app' (bepaalt onder welk kopje de tegel komt; de kopjes staan in index.html)
   - start:     de pagina die opent
   - tegel:     plaatje op de tegel (svg of png, vierkant)
   - bestanden: alles wat de app nodig heeft om zonder internet te werken */
self.VERSIE = '6';
self.APPS = [
  {
    id: 'toetsenheld',
    naam: 'Toetsenheld',
    tekst: 'Leer keyboard spelen, stap voor stap.',
    soort: 'leren',
    start: 'toetsenheld/index.html',
    tegel: 'toetsenheld/tegel.svg',
    kleur: '#19203f',
    bestanden: ['toetsenheld/index.html', 'toetsenheld/tegel.svg']
  },
  {
    id: 'tekenschool',
    naam: 'Tekenschool',
    tekst: 'Teken een dier na op papier.',
    soort: 'maken',
    start: 'tekenschool/index.html',
    tegel: 'tekenschool/tegel.svg',
    kleur: '#ff5d7a',
    bestanden: ['tekenschool/index.html', 'tekenschool/lessen.js', 'tekenschool/tegel.svg']
  },
  {
    id: 'letterrad',
    naam: 'Letterrad',
    tekst: 'Draai een letter en roep als eerste een woord.',
    soort: 'samen',
    start: 'letterrad/index.html',
    tegel: 'letterrad/tegel.svg',
    kleur: '#ff7a5c',
    bestanden: ['letterrad/index.html', 'letterrad/tegel.svg']
  },
  {
    id: 'paren',
    naam: 'Paren zoeken',
    tekst: 'Draai twee kaarten om en vind dezelfde plaatjes.',
    soort: 'samen',
    start: 'paren/index.html',
    tegel: 'paren/tegel.svg',
    kleur: '#14564d',
    bestanden: ['paren/index.html', 'paren/plaatjes.js', 'paren/tegel.svg']
  },
  {
    id: 'rekenraket',
    naam: 'Rekenraket',
    tekst: 'Reken sommen en vlieg van planeet naar planeet.',
    soort: 'leren',
    start: 'rekenraket/index.html',
    tegel: 'rekenraket/tegel.svg',
    kleur: '#3a2590',
    bestanden: ['rekenraket/index.html', 'rekenraket/sommen.js', 'rekenraket/tegel.svg']
  },
  {
    id: 'kaatsen',
    naam: 'Kaatsen',
    tekst: 'Sla de bal terug, met twee aan één tablet.',
    soort: 'samen',
    start: 'kaatsen/index.html',
    tegel: 'kaatsen/tegel.svg',
    kleur: '#16b3c7',
    bestanden: ['kaatsen/index.html', 'kaatsen/tegel.svg']
  },
  {
    id: 'blokkenregen',
    naam: 'Blokkenregen',
    tekst: 'Draai de vallende blokken en maak rijen vol.',
    soort: 'puzzel',
    start: 'blokkenregen/index.html',
    tegel: 'blokkenregen/tegel.svg',
    kleur: '#17324a',
    bestanden: ['blokkenregen/index.html', 'blokkenregen/tegel.svg']
  },
  {
    id: 'speurneus',
    naam: 'Speurneus',
    tekst: 'Los het raadsel op met de aanwijzingen.',
    soort: 'puzzel',
    start: 'speurneus/index.html',
    tegel: 'speurneus/tegel.svg',
    kleur: '#2c2043',
    bestanden: ['speurneus/index.html', 'speurneus/puzzels.js', 'speurneus/tegel.svg']
  },
  {
    id: 'boterkaas',
    naam: 'Boter, kaas en eieren',
    tekst: 'Drie op een rij, samen of tegen de tablet.',
    soort: 'samen',
    start: 'boterkaas/index.html',
    tegel: 'boterkaas/tegel.svg',
    kleur: '#f6efdc',
    bestanden: ['boterkaas/index.html', 'boterkaas/tegel.svg']
  },
  {
    id: 'zeeslag',
    naam: 'Zeeslag',
    tekst: 'Verstop je boten en vind die van de ander.',
    soort: 'samen',
    start: 'zeeslag/index.html',
    tegel: 'zeeslag/tegel.svg',
    kleur: '#16324f',
    bestanden: ['zeeslag/index.html', 'zeeslag/tegel.svg']
  },
  {
    id: 'verschillen',
    naam: 'Zoek de verschillen',
    tekst: 'Twee platen: wat is er anders?',
    soort: 'puzzel',
    start: 'verschillen/index.html',
    tegel: 'verschillen/tegel.svg',
    kleur: '#f7a81b',
    bestanden: ['verschillen/index.html', 'verschillen/platen.js', 'verschillen/tegel.svg']
  },
  {
    id: 'kleurplaat',
    naam: 'Kleurplaat',
    tekst: 'Tik een vlak en kleur de plaat in.',
    soort: 'maken',
    start: 'kleurplaat/index.html',
    tegel: 'kleurplaat/tegel.svg',
    kleur: '#5b6cf0',
    bestanden: ['kleurplaat/index.html', 'kleurplaat/platen.js', 'kleurplaat/tegel.svg']
  },
  {
    id: 'nummerkleuren',
    naam: 'Kleuren op nummer',
    tekst: 'Elk nummer is een kleur. Wat komt eruit?',
    soort: 'maken',
    start: 'nummerkleuren/index.html',
    tegel: 'nummerkleuren/tegel.svg',
    kleur: '#2e3d36',
    bestanden: ['nummerkleuren/index.html', 'nummerkleuren/platen.js', 'nummerkleuren/tegel.svg']
  },
  {
    id: 'activiteiten',
    naam: 'Activiteitenrad',
    tekst: 'Draai het rad: wat ga je doen zonder scherm?',
    soort: 'app',
    start: 'activiteiten/index.html',
    tegel: 'activiteiten/tegel.svg',
    kleur: '#0e4a5a',
    bestanden: ['activiteiten/index.html', 'activiteiten/lijst.js', 'activiteiten/kern.js', 'activiteiten/tegel.svg']
  }
];
