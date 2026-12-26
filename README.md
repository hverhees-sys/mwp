# Mien Wien Plien

Een kerstkaart met sneeuw en een satirische wijnkoperij. Alles in de map `public` is de website, bedoeld voor https://mienwienplien.com.

## Zo werkt het

- `public/index.html` bevat alle tekst, `public/stijl.css` de vormgeving en `public/sneeuw.js` de sneeuw en de zwaaiknop.
- De foto bestaat uit twee lagen in `public/img/`: `wijngaard.webp` (alles behalve de lucht) en `patron.webp` (El Patron los). Daardoor valt de sneeuw ook tussen de wijnrank en El Patron door.
- `public/og.jpg` is het plaatje dat verschijnt als je de link deelt.
- De zingende heek (`public/zingvis.js`) bedient de SoundCloud-speler eronder. De speler staat direct op de pagina. Zijn bek volgt de golfvorm die SoundCloud bij het nummer meegeeft. `_headers` staat alleen w.soundcloud.com (speler) en wave.sndcdn.com (golfvorm) toe als bron van buiten.
- De duivenjacht (`public/duivenjacht.js`) schiet kurken. De duif ontwijkt ze altijd en wordt nooit geraakt. Het schietgeluid wordt in de browser berekend, er is geen geluidsbestand.
- De lamtest (`public/lamtest.js`) bevat de vragen, de reacties en de uitslag, die altijd hetzelfde is.
- `public/personeelsfist.html` is met opzet lelijk en heeft een eigen stylesheet. De foto's staan in `public/img/fist/`. Zoekmachines slaan deze pagina over.
- De site heeft geen build-stap. `wrangler.jsonc` vertelt Cloudflare dat de map `public` de site is. De naam daarin moet gelijk zijn aan de naam van de Worker.

## Domein en e-mail

- Het domein is tijdelijk: automatisch verlengen hoort uit te staan.
- Op de site staat elpatron@mienwienplien.com. Dat adres ontvangt pas post als Email Routing in Cloudflare aanstaat.

## Lettertypen

Grenze, Grenze Gotisch en Comic Neue, SIL Open Font License (zie `public/fonts/`).
