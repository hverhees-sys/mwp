/* De zingende heek: de rode knop bedient de SoundCloud-speler, en de vis volgt wat de speler echt doet.
   Wie op play drukt in de speler zelf, krijgt dus ook een zingende vis. */
(() => {
  const BRON = 'https://w.soundcloud.com';
  const doos = document.getElementById('zingvis'), knop = document.getElementById('visknop');
  const stand = document.getElementById('visstand'), speler = document.getElementById('soundcloud');
  let klaar = false, wacht = false, zingt = false, hulp;

  const zeg = (method, value) => speler.contentWindow.postMessage(JSON.stringify({ method, value }), BRON);
  const luister = () => ['play', 'pause', 'finish'].forEach((x) => zeg('addEventListener', x));
  const zet = (aan, tekst) => {
    zingt = aan; clearTimeout(hulp);
    doos.classList.toggle('zingt', aan);
    knop.setAttribute('aria-pressed', aan);
    knop.setAttribute('aria-label', aan ? 'Laat de heek zwijgen' : 'Laat de heek zingen');
    stand.textContent = tekst;
  };

  addEventListener('message', (e) => {
    if (e.origin !== BRON || e.source !== speler.contentWindow) return;
    let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (m.method === 'ready') { klaar = true; luister(); if (wacht) { wacht = false; zeg('play'); } }
    if (m.method === 'play') zet(true, 'SoundCloud speelt nu: Koen Meloen met Heek Duif Lam');
    if (m.method === 'pause') zet(false, 'SoundCloud staat op pauze. Duif en lam zijn je dankbaar.');
    if (m.method === 'finish') zet(false, 'Afgelopen. Nog een keer? Duif en lam zeggen van niet.');
  });

  knop.addEventListener('click', () => {
    if (zingt) { zeg('pause'); return; }
    speler.loading = 'eager';
    if (klaar) zeg('play'); else wacht = true;
    stand.textContent = 'De heek schraapt zijn keel';
    clearTimeout(hulp);
    hulp = setTimeout(() => { stand.textContent = 'Hoor je niets? Druk dan op play in de speler hieronder.'; }, 5000);
  });
})();
