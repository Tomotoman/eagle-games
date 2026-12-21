# Eagle Games

Een eigen spelletjesplatform voor een gezin: een installeerbare web-app (PWA) op GitHub Pages, gebruikt op een Samsung Android-tablet en op telefoons, door kinderen van ongeveer 5 tot 10 jaar en hun ouders. Alles wat de speler ziet is in het Nederlands.

## Opbouw

- `index.html` is het startscherm. Het leest `apps.js` en toont per `soort` een kopje met tegels.
- `apps.js` is de enige lijst van spellen. Het startscherm en `sw.js` lezen hem allebei. Bij elke wijziging aan de lijst: `VERSIE` verhogen.
- `sw.js` bewaart alles uit `apps.js` voor gebruik zonder internet. Een nieuwe versie verschijnt op een toestel bij de tweede keer openen.
- `platform.js` zit in elk spel: zet de offline-opslag aan en toont het huisje terug naar het startscherm.
- `spel.js` bevat gedeelde bouwstenen voor nieuwe spellen (`Spel.opslag`, `Spel.geluid`, `Spel.toon`, `Spel.tik`, `Spel.slot`, `Spel.pauzelipje`, `Spel.opAchtergrond`). De uitleg staat bovenaan elk onderdeel in het bestand.
- `_sjabloon/` is het startpunt voor een nieuw spel. Het staat niet in `apps.js`.
- Elk spel staat in een eigen map: `index.html` (CSS en JS in de pagina zelf), eventueel een databestand `.js`, en `tegel.svg`.
- `BACKLOG.md` bevat de ideeën die nog niet gebouwd zijn.

De spellen van vóór `spel.js` (toetsenheld, tekenschool, letterrad, paren, rekenraket, kaatsen, blokkenregen, speurneus, boterkaas, verschillen, zeeslag, kleurplaat) hebben elk hun eigen versie van die bouwstenen. Bouw ze niet om zonder dat erom gevraagd is.

## Een nieuw spel maken

1. Kopieer `_sjabloon/` naar een nieuwe map (korte naam, kleine letters, geen spaties).
2. Vervang het voorbeeldspel, kies eigen kleuren en een eigen lettertype, teken een eigen `tegel.svg`.
3. Voeg een blok toe in `apps.js` (met alle bestanden van het spel in `bestanden`) en verhoog `VERSIE`.
4. Haal het idee uit `BACKLOG.md` en zet de naam bij "Staat er al".
5. Bekijk het op 1280x800, 800x1280, 375x812 en 812x375.

Lokaal bekijken: `node tools/server.mjs` en open http://127.0.0.1:4173. De service worker toont lokaal snel een oude versie; test in een nieuw browserprofiel of meld hem eerst af.

## Regels voor elk spel

Techniek
- Eén pagina per spel, geen frameworks, geen build-stap, geen netwerk-aanroepen. Het werkt volledig zonder internet.
- Een lettertype van Google Fonts mag, met systeemlettertypen als terugval. Het spel past en ziet er ook zonder dat lettertype goed uit.
- Bewaren in `localStorage` onder `<map>-v1`, via `Spel.opslag`. Kapotte of oude inhoud geeft nooit een fout of een vastgelopen spel.
- Geluid alleen zelf gemaakt via `Spel.geluid`, met een aan/uit-knop.
- Klokken en spelverloop lopen op echte tijd (niet op het aantal beeldjes) en staan stil bij pauze en als de app op de achtergrond staat. Uitzondering: een wekker of zandloper voor iets buiten het scherm loopt door op de echte klok.
- Geen `alert()`, `confirm()` of `prompt()`; gebruik een eigen venster. Roep bij het openen en sluiten `Spel.slot()` aan, en zet een knop die iets weggooit nooit op de plek van de knop die het venster opent.

Scherm
- Het huisje staat bovenaan in het midden (64x34px). Die plek blijft op elke schermbreedte vrij.
- Een pauze- of menuknop die tijdens het spelen in beeld is, is een lipje direct rechts naast het huisje (`Spel.pauzelipje`). Niet in of naast het speelveld.
- Werkt liggend en staand, op tablet en telefoon, zonder horizontaal scrollen. Het speelveld is zo groot mogelijk.
- Een lijst die kan scrollen begint onder het huisje (eigen bak met `top:44px`), zodat er niets onder het huisje door schuift.
- Tekst wordt nergens afgekapt en valt nooit buiten een knop.

Bediening
- Voor vingers gemaakt: knoppen minstens 56px hoog (telefoon: 48px), niets dat alleen met een muisaanwijzer werkt.
- Tikken via `Spel.tik` (pointer events): een tik telt ook als er nog een vinger op het scherm ligt, en vlak na een schermwissel reageren knoppen een halve seconde niet.
- Speelvlakken krijgen `class="spel-vlak"`: geen tekstselectie, geen lang-indrukken-menu, geen zoomen van de pagina.
- Ook met het toetsenbord te spelen, met zichtbare focus en zinnige `aria-label`s.
- Respecteer `prefers-reduced-motion` (`Spel.rustig`).

Inhoud
- Kindvriendelijk: geen straf bij een fout, geen enge dingen, korte zinnen die een kind van 7 kan lezen.
- Eigen ontwerp: eigen naam, eigen uiterlijk, eigen tekeningen. Bekende merkspellen bouwen we als eigen spel in hetzelfde genre; noem geen merknamen in de pagina.
- Elk spel heeft een eigen kleurenpalet en lettertype, anders dan de andere spellen.
- Geen emoji als illustratie; teken met SVG of canvas.
- Inhoud die een generator maakt (puzzels, sommen) wordt machinaal gecontroleerd met een aparte, los geschreven controle.

## Werkwijze

- Tijdelijke bestanden (testscripts, schermafbeeldingen) horen niet in de projectmap.
- Commits gaan met het noreply-adres van GitHub dat in de git-instellingen van deze map staat, nooit met een privé-adres.
- Na `git push` op `main` staat de wijziging binnen ongeveer een minuut op https://tomotoman.github.io/eagle-games/.
