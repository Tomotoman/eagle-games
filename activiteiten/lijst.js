/* Activiteitenrad: de beginlijst, de kleuren en de plaatjes.
   Wordt gelezen door index.html en door de controle (in Node). Zet alles in één globaal object: ActLijst.

   REGELS VOOR DE BEGINLIJST
   - Elke soort en elke activiteit heeft een eigen id. Verander een id nooit en gebruik een oud id niet opnieuw:
     de aanpassingen van ouders (uitgezet, herschreven, weggehaald) hangen aan dat id.
   - Nieuwe activiteiten krijgen een nieuw nummer achteraan. Ze verschijnen dan vanzelf op elk toestel,
     zonder dat eigen aanpassingen verdwijnen.
   - Een activiteit is één regel: 'id|waar|wie|tekst'
       waar: i = binnen, u = buiten, leeg = maakt niet uit
       wie:  a = alleen, s = samen, leeg = maakt niet uit
   - Hooguit 60 tekens, zonder scherm, zonder geld, zonder gevaar, met spullen die in huis zijn. */
(() => {
  'use strict';

  /* Felle kleuren waar donkere inkt goed op te lezen is. */
  const KLEUREN = {
    koraal: '#ff7a66', oranje: '#ffa24a', geel: '#ffd23f', limoen: '#b9dd4f', groen: '#5fcf8d', zee: '#46cfc9',
    lucht: '#6cb8ff', blauw: '#8f9dff', paars: '#c596ff', roze: '#ff8fc4', zand: '#dda774', grijs: '#b8c4d6'
  };
  const KLEURNAAM = {
    koraal: 'Koraalrood', oranje: 'Oranje', geel: 'Geel', limoen: 'Lichtgroen', groen: 'Groen', zee: 'Zeegroen',
    lucht: 'Lichtblauw', blauw: 'Blauw', paars: 'Paars', roze: 'Roze', zand: 'Zandbruin', grijs: 'Grijs'
  };

  /* Plaatjes op een vlak van 48 bij 48. De omlijsting (lijnkleur, lijndikte, witte vulling) zet de pagina erbij.
     Open lijnen krijgen fill="none"; stipjes krijgen class="stip" (gevuld met inkt). */
  const PICTO = {
    schaar: '<path fill="none" d="M18 31 35 6M30 31 13 6"/><circle cx="14" cy="36" r="6.5"/><circle cx="34" cy="36" r="6.5"/>',
    potlood: '<path d="M8 40l3-12L31 8l9 9-20 20z"/><path fill="none" d="M11 28l9 9M26 13l9 9"/>',
    puzzel: '<path d="M10 16h9a5 5 0 1 1 10 0h9v9a5 5 0 1 0 0 10v8H10v-9a5 5 0 1 1 0-10z"/>',
    boom: '<path fill="none" d="M24 44V28M13 44h22"/><path d="M24 5c8 0 14 6 14 13s-6 13-14 13-14-6-14-13S16 5 24 5z"/><path fill="none" d="M24 31v-9l5-5"/>',
    beer: '<circle cx="11" cy="13" r="6"/><circle cx="37" cy="13" r="6"/><circle cx="24" cy="26" r="15"/><circle class="stip" cx="18.5" cy="23" r="2"/><circle class="stip" cx="29.5" cy="23" r="2"/><path fill="none" d="M20 31q4 4 8 0"/>',
    blokken: '<rect x="5" y="26" width="17" height="17" rx="2.5"/><rect x="26" y="26" width="17" height="17" rx="2.5"/><rect x="15.5" y="6" width="17" height="17" rx="2.5"/>',
    bal: '<circle cx="24" cy="24" r="18"/><path fill="none" d="M8 16q16 9 32 0M8 32q16-9 32 0"/>',
    boek: '<path d="M24 12C19 8 12 8 5 10v29c7-2 14-2 19 2 5-4 12-4 19-2V10c-7-2-14-2-19 2z"/><path fill="none" d="M24 12v29"/>',
    huis: '<path d="M10 21v21h28V21L24 8z"/><path fill="none" d="M5 24 24 7l19 17"/><path class="stip" d="M24 37c-7-4.5-6-10-2.5-10 1.7 0 2.5 1.8 2.5 1.8s.8-1.8 2.5-1.8c3.5 0 4.5 5.5-2.5 10z"/>',
    samen: '<path d="M4 42v-7a10.5 10.5 0 0 1 21 0v7zM23 42v-7a10.5 10.5 0 0 1 21 0v7z"/><circle cx="14.5" cy="13" r="7"/><circle cx="33.5" cy="13" r="7"/>',
    noot: '<path fill="none" d="M18 36V11l21-5v26"/><path fill="none" d="M18 19l21-5"/><circle cx="12.5" cy="36" r="5.5"/><circle cx="33.5" cy="32" r="5.5"/>',
    ster: '<path d="M24 4l5.9 12.6 13.7 1.7-10.1 9.4 2.7 13.6L24 34.5l-12.2 6.8 2.7-13.6L4.4 18.3l13.7-1.7z"/>',
    hart: '<path d="M24 42C7 30 4 21 7 14c3-7 13-7 17 1 4-8 14-8 17-1 3 7 0 16-17 28z"/>',
    bloem: '<path fill="none" d="M24 30v15M24 40q8-1 10-8"/><circle cx="24" cy="8" r="5.5"/><circle cx="33.5" cy="15" r="5.5"/><circle cx="30" cy="26" r="5.5"/><circle cx="18" cy="26" r="5.5"/><circle cx="14.5" cy="15" r="5.5"/><circle class="stip" cx="24" cy="18" r="4.5"/>',
    muts: '<path d="M14 30C6 29 4 19 11 16c0-8 9-10 13-5 4-5 13-3 13 5 7 3 5 13-3 14v13H14z"/><path fill="none" d="M14 36h20"/>',
    vlieger: '<path d="M24 4l13 16-13 20-13-20z"/><path fill="none" d="M11 20h26M24 4v36M24 40q-7 2-3 6"/>',
    dobbel: '<rect x="7" y="7" width="34" height="34" rx="7"/><circle class="stip" cx="16.5" cy="16.5" r="2.8"/><circle class="stip" cx="31.5" cy="31.5" r="2.8"/><circle class="stip" cx="24" cy="24" r="2.8"/><circle class="stip" cx="31.5" cy="16.5" r="2.8"/><circle class="stip" cx="16.5" cy="31.5" r="2.8"/>',
    zon: '<path fill="none" d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/><circle cx="24" cy="24" r="9"/>'
  };
  const PICTONAAM = {
    schaar: 'Schaar', potlood: 'Potlood', puzzel: 'Puzzelstuk', boom: 'Boom', beer: 'Knuffelbeer', blokken: 'Blokken',
    bal: 'Bal', boek: 'Boek', huis: 'Huis met hart', samen: 'Twee mensen', noot: 'Muzieknoot', ster: 'Ster', hart: 'Hart',
    bloem: 'Bloem', muts: 'Koksmuts', vlieger: 'Vlieger', dobbel: 'Dobbelsteen', zon: 'Zon'
  };

  const RUW = [
    { id: 'kn', naam: 'Knutselen', kleur: 'koraal', picto: 'schaar', acts: [
      'kn01|i|a|Vouw een vliegtuigje en kijk hoe ver het vliegt',
      'kn02|i|a|Maak een masker van karton',
      'kn03|i|a|Knutsel een robot van lege doosjes en wc-rolletjes',
      'kn04|i|a|Maak een kaart voor iemand die je lief vindt',
      'kn05|i|a|Vouw een bootje van papier',
      'kn06|i|a|Maak een slinger voor in je kamer',
      'kn07|i|a|Vouw een blaadje dubbel en knip er een ster uit',
      'kn08|i|a|Maak een verrekijker van twee wc-rolletjes',
      'kn09|i|a|Maak een kroon van papier en versier hem',
      'kn10|i|a|Plak een dier van gescheurde stukjes papier',
      'kn11|i|a|Maak een boekenlegger voor in je boek',
      'kn12|i|a|Bouw een knikkerbaan van wc-rolletjes en plakband',
      'kn13|i|a|Maak een handpop van een oude sok',
      'kn14|i|a|Maak een huisje van een schoenendoos',
      'kn15|i|a|Maak een armband van papier of touw'
    ] },
    { id: 'te', naam: 'Tekenen en kleuren', kleur: 'geel', picto: 'potlood', acts: [
      'te01|i|a|Teken je droomhuis',
      'te02|i|a|Teken een dier dat nog niet bestaat',
      'te03|i|a|Teken jezelf als superheld',
      'te04|i|a|Maak een stripverhaal van vier plaatjes',
      'te05|i|a|Teken een schatkaart van je huis',
      'te06|i|a|Teken wat je uit het raam ziet',
      'te07|i|a|Trek je hand om op papier en maak er een dier van',
      'te08|i|a|Teken een lief monster met zeven ogen',
      'te09|i|a|Maak een tekening met alleen maar rondjes',
      'te10|i|a|Teken je lievelingseten',
      'te11|i|a|Teken een poes met je andere hand',
      'te12|i|a|Kleur een heel blad vol met strepen en vakjes',
      'te13|i|a|Teken je familie als dieren',
      'te14|i|a|Ontwerp je eigen vlag',
      'te15|i|s|Teken een doolhof en laat iemand de weg zoeken'
    ] },
    { id: 'pu', naam: 'Puzzelen en spelletjes', kleur: 'paars', picto: 'puzzel', acts: [
      'pu01|i|a|Maak een legpuzzel',
      'pu02|i||Leg kaartjes omgekeerd neer en zoek de paren',
      'pu03|i|a|Bouw een kaartenhuis van speelkaarten',
      'pu04|i|s|Doe een bordspel met iemand uit huis',
      'pu05|i|a|Leg alle speelkaarten op kleur en op nummer',
      'pu06|i|a|Knip een tekening in stukken en puzzel hem weer heel',
      'pu07|i|s|Speel woord raden: de ander raadt jouw letters',
      'pu08|i|s|Speel boter, kaas en eieren op papier',
      'pu09|i|s|Verstop een knuffel en laat iemand zoeken met warm en koud',
      'pu10|i|a|Bedenk een geheimschrift en schrijf een briefje',
      'pu11||s|Speel: ik zie, ik zie wat jij niet ziet',
      'pu12|i|s|Speel een potje kwartet of een ander kaartspel',
      'pu13|i|a|Maak een woordzoeker voor iemand anders',
      'pu14|i|s|Speel een potje dammen of ganzenbord',
      'pu15|i|a|Zoek in huis tien dingen die rood zijn'
    ] },
    { id: 'bu', naam: 'Buiten spelen', kleur: 'groen', picto: 'boom', acts: [
      'bu01|u|a|Zoek buiten vijf verschillende blaadjes',
      'bu02|u||Teken met stoepkrijt een hinkelbaan en hinkel hem',
      'bu03|u|a|Spring touwtje en tel hoe vaak het lukt',
      'bu04|u|a|Stuiter een bal twintig keer zonder te missen',
      'bu05|u|a|Zoek drie kleine beestjes en kijk wat ze doen',
      'bu06|u||Maak buiten een parcours en ren het rond',
      'bu07|u|s|Speel buiten verstoppertje met iemand',
      'bu08|u|a|Kijk naar de wolken en zoek er dieren in',
      'bu09|u|a|Bouw een torentje van steentjes en takjes',
      'bu10|u|s|Doe een wedstrijdje: wie springt het verst?',
      'bu11|u|a|Gooi een bal omhoog en vang hem tien keer',
      'bu12|u|a|Verzamel mooie steentjes en leg ze op een rij',
      'bu13|u|a|Maak met stoepkrijt een tekening zo groot als jezelf',
      'bu14|u|a|Luister buiten een minuut: welke geluiden hoor je?',
      'bu15|u|a|Ren drie rondjes en doe daarna tien sprongen'
    ] },
    { id: 'ka', naam: 'Op je kamer', kleur: 'lucht', picto: 'beer', acts: [
      'ka01|i||Bouw een hut van dekens en kussens',
      'ka02|i|a|Speel schooltje met je knuffels',
      'ka03|i|a|Zet al je knuffels op een rij van klein naar groot',
      'ka04|i||Speel winkeltje met spullen uit je kamer',
      'ka05|i|a|Maak een dierentuin van je knuffels',
      'ka06|i|a|Verkleed je als iemand anders',
      'ka07|i|a|Speel dokter: je knuffels zijn ziek',
      'ka08|i|a|Maak een tentoonstelling van je mooiste spullen',
      'ka09|i|a|Maak een weg voor je auto\'s door je hele kamer',
      'ka10|i|a|Bedenk een toneelstukje met je poppen of knuffels',
      'ka11|i|a|Zoek speelgoed waar je lang niet mee speelde',
      'ka12|i|a|Geef een feestje voor je knuffels',
      'ka13|i|a|Maak een geheime schatkist van een doosje',
      'ka14|i|a|Speel dat je kamer een ruimteschip is',
      'ka15|i|a|Maak in een hoekje een fijn leesplekje'
    ] },
    { id: 'bo', naam: 'Bouwen', kleur: 'oranje', picto: 'blokken', acts: [
      'bo01|i|a|Bouw de hoogste toren die je kunt maken',
      'bo02|i|a|Bouw een brug waar een auto onderdoor kan',
      'bo03|i|a|Bouw een kasteel van blokken',
      'bo04|i|a|Bouw een huis voor een knuffel',
      'bo05|i|a|Zet blokjes op een rij en laat ze omvallen als domino',
      'bo06|i|a|Bouw een dier van blokjes',
      'bo07|i|a|Bouw een garage voor je auto\'s',
      'bo08|i|a|Bouw een stad met straten en huizen',
      'bo09|i|a|Bouw iets met precies twintig blokjes',
      'bo10|i|a|Bouw een raket en tel af',
      'bo11|i|a|Bouw een toren van plastic bekers',
      'bo12|i|a|Bouw een doolhof voor een knikker',
      'bo13|i|a|Bouw een schip en bedenk waar het naartoe vaart',
      'bo14|i|a|Bouw een boerderij met stallen voor de dieren',
      'bo15|i|a|Bouw iets met je ogen dicht en kijk wat het wordt'
    ] },
    { id: 'be', naam: 'Bewegen', kleur: 'zee', picto: 'bal', acts: [
      'be01||a|Spring twintig keer als een kikker',
      'be02||a|Dans en zing er zelf een liedje bij',
      'be03||a|Loop als vijf verschillende dieren door de kamer',
      'be04|i||Speel dat de vloer lava is en loop over kussens',
      'be05||a|Sta zo lang als je kunt op één been',
      'be06|i||Houd een ballon in de lucht zonder dat hij valt',
      'be07|i|a|Kruip onder de tafel door zonder iets aan te raken',
      'be08||a|Doe tien keer: handen omhoog, tenen aanraken',
      'be09||a|Hinkel van de ene kant naar de andere kant',
      'be10|i|a|Gooi opgerolde sokken in de wasmand',
      'be11||a|Sta een minuut zo stil als een standbeeld',
      'be12|i|a|Leg een touw op de grond en loop er precies overheen',
      'be13|i|a|Rol als een boomstam over de grond',
      'be14||a|Bedenk een dansje met vier bewegingen',
      'be15|i|a|Spring twintig keer over een kussen heen en weer'
    ] },
    { id: 'le', naam: 'Lezen en luisteren', kleur: 'roze', picto: 'boek', acts: [
      'le01|i|a|Lees een boek in een hut of onder een deken',
      'le02|i|a|Lees een verhaal voor aan je knuffels',
      'le03|i|a|Zoek het mooiste plaatje in een boek en teken het na',
      'le04||a|Lees een stripboek',
      'le05||s|Vraag iemand om je een verhaal voor te lezen',
      'le06||a|Bedenk een nieuw einde voor een verhaal dat je kent',
      'le07||a|Lees tien bladzijden in je lievelingsboek',
      'le08||s|Vraag iemand om een verhaal van vroeger te vertellen',
      'le09|i|a|Zoek een boek dat je lang niet hebt gelezen',
      'le10|i|a|Schrijf of teken zelf een klein boekje',
      'le11||s|Lees een mop of een raadsel voor aan iemand',
      'le12||a|Zoek in een boek het langste woord',
      'le13||s|Vertel iemand wat er in je boek gebeurt',
      'le14||a|Kijk in een prentenboek en verzin zelf het verhaal',
      'le15||a|Lees een kwartier op een plek waar je nooit leest'
    ] },
    { id: 'he', naam: 'Helpen in huis', kleur: 'zand', picto: 'huis', acts: [
      'he01|i|a|Zet de stoelen netjes aan de tafel',
      'he02|i|a|Ruim tien dingen op in je kamer',
      'he03||a|Geef de planten water',
      'he04|i|a|Zoek bij alle sokken de goede andere sok',
      'he05|i|a|Vouw de handdoeken op',
      'he06|i|a|Zet alle schoenen netjes op een rij',
      'he07|i|a|Stof een kast af met een doekje',
      'he08|i|s|Vraag wie je kunt helpen met een klusje',
      'he09|i|a|Maak je bed op',
      'he10|i|a|Leg de kussens op de bank weer mooi neer',
      'he11|i|a|Veeg de vloer met stoffer en blik',
      'he12|i|a|Zet alle boeken recht in de kast',
      'he13|i|a|Probeer al je stiften: welke doen het nog?',
      'he14|i|a|Maak de tafel schoon met een natte doek',
      'he15|i|a|Breng de was naar de wasmand',
      'he16|i|a|Verras iemand: ruim stiekem iets voor hem of haar op'
    ] },
    { id: 'sa', naam: 'Samen met iemand', kleur: 'blauw', picto: 'samen', acts: [
      'sa01|i|s|Speel verstoppertje in huis',
      'sa02||s|Beeld een dier uit en laat de ander raden',
      'sa03||s|Vertel samen een verhaal: om de beurt één zin',
      'sa04||s|Doe een klapspelletje met je handen',
      'sa05||s|Schrijf een letter op iemands rug: welke is het?',
      'sa06||s|Kijk elkaar aan: wie moet er het eerst lachen?',
      'sa07|i|s|Zit rug aan rug en sta samen op zonder handen',
      'sa08|i|s|Teken samen één tekening: om de beurt een stukje',
      'sa09|i|s|Speel restaurantje en maak een menukaart',
      'sa10||s|Speel steen, papier, schaar tot iemand vijf keer wint',
      'sa11||s|Speel spiegel: doe alles na wat de ander doet',
      'sa12||s|Speel commando pinkelen',
      'sa13||s|Bedenk samen een geheime handdruk',
      'sa14|i|s|Vraag iemand om je een nieuw kaartspel te leren',
      'sa15||s|Speel: ik ga op reis en ik neem mee'
    ] }
  ];

  const BASIS = RUW.map(s => ({
    id: s.id, naam: s.naam, kleur: s.kleur, picto: s.picto,
    acts: s.acts.map(regel => {
      const d = regel.split('|');
      return { id: d[0], w: d[1], s: d[2], t: d.slice(3).join('|') };
    })
  }));

  self.ActLijst = { KLEUREN, KLEURNAAM, PICTO, PICTONAAM, BASIS };
})();
