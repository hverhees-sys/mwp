/* De zingende heek: de rode knop bedient de SoundCloud-speler, en de vis volgt wat de speler echt doet.
   Wie op play drukt in de speler zelf, krijgt dus ook een zingende vis. */
(() => {
  const BRON = 'https://w.soundcloud.com';
  const doos = document.getElementById('zingvis'), knop = document.getElementById('visknop');
  const stand = document.getElementById('visstand'), speler = document.getElementById('soundcloud');
  let klaar = false, wacht = false, zingt = false, hulp;

  const zeg = (method, value) => speler.contentWindow.postMessage(JSON.stringify({ method, value }), BRON);
  const luister = () => { ['play', 'pause', 'finish', 'playProgress', 'seek'].forEach((x) => zeg('addEventListener', x)); zeg('getCurrentSound'); };

  /* Meezingen: SoundCloud geeft bij elk nummer een golfvorm mee, het volume in 1800 stapjes. De bek volgt dat volume,
     vergeleken met wat er vlak ervoor en erna klinkt. Zonder golfvorm zingt de vis met de vaste beweging uit stijl.css. */
  const kaak = doos.querySelector('.kaak'), kop = doos.querySelector('.kop');
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');
  let bek = null, lengte = 0, positie = 0, sinds = 0, open = 0, knik = 0, loopt = false;

  const verwerk = (s) => {
    const n = s.length, top = [...s].sort((a, b) => a - b)[Math.floor(n * .95)] || 1, w = 9;
    return s.map((v, i) => {
      let laag = Infinity, hoog = 0;
      for (let k = Math.max(0, i - w); k <= Math.min(n - 1, i + w); k++) { laag = Math.min(laag, s[k]); hoog = Math.max(hoog, s[k]); }
      if (v < top * .12) return 0;                                   // stil stuk: bek dicht
      return hoog - laag < top * .04 ? .35 : (v - laag) / (hoog - laag);
    });
  };
  const haalGolf = async (geluid) => {
    if (bek || !geluid || !geluid.waveform_url) return;
    lengte = geluid.duration || geluid.full_duration || 0;
    try {
      const u = new URL(geluid.waveform_url.replace(/\.png$/, '.json'));
      if (u.protocol !== 'https:' || u.hostname !== 'wave.sndcdn.com') return;
      const golf = await (await fetch(u)).json();
      if (Array.isArray(golf.samples) && golf.samples.length > 100 && lengte) { bek = verwerk(golf.samples); if (zingt) zingMee(); }
    } catch { /* dan de vaste beweging */ }
  };
  const beweeg = (nu) => {
    if (!zingt || !bek) { loopt = false; doos.classList.remove('meezingen'); kaak.style.transform = kop.style.transform = ''; return; }
    const ms = positie + (nu - sinds), plek = ms / lengte * bek.length, i = Math.max(0, Math.min(bek.length - 1, Math.floor(plek)));
    const doel = bek[i] + ((bek[i + 1] ?? bek[i]) - bek[i]) * (plek - i);
    open += (doel - open) * (doel > open ? .55 : .38);
    knik += (doel - knik) * .09;
    kaak.style.transform = `rotate(${(-48 * open).toFixed(1)}deg)`;
    kop.style.transform = `rotate(${(1 + 11 * knik).toFixed(1)}deg)`;
    if (location.hash === '#meet') stand.textContent = `golf ${bek.length} lengte ${Math.round(lengte)} positie ${Math.round(ms)} bek ${open.toFixed(2)}`;
    requestAnimationFrame(beweeg);
  };
  const zingMee = () => { if (loopt || !bek || rustig.matches) return; loopt = true; doos.classList.add('meezingen'); requestAnimationFrame(beweeg); };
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
    if (m.method === 'getCurrentSound') haalGolf(m.value);
    if (['play', 'playProgress', 'seek'].includes(m.method) && m.value && typeof m.value.currentPosition === 'number') { positie = m.value.currentPosition; sinds = performance.now(); }
    if (location.hash === '#meet' && !bek) knop.title = `${knop.title} ${m.method}:${JSON.stringify(m.value || '').slice(0, 160)}`;
    if (m.method === 'play') { zet(true, 'SoundCloud speelt nu: Koen Meloen met Heek Duif Lam'); if (bek) zingMee(); else zeg('getCurrentSound'); }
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
