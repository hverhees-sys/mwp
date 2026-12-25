/* De jukebox: na een kurk laadt de SoundCloud-speler. De speler meldt zelf wanneer hij speelt of stopt. */
(() => {
  const doos = document.getElementById('jukebox'), knop = document.getElementById('kurkknop');
  const stand = document.getElementById('jukeboxstand'), plek = document.getElementById('speler');
  const BRON = 'https://w.soundcloud.com';
  const NUMMER = 'https://soundcloud.com/hverhees/koen-meloen-heek-duif-lam';
  let speler;
  const zeg = (method, value) => speler && speler.contentWindow.postMessage(JSON.stringify({ method, value }), BRON);
  const speelt = (ja, tekst) => { doos.classList.toggle('speelt', ja); stand.textContent = tekst; };

  addEventListener('message', (e) => {
    if (!speler || e.origin !== BRON || e.source !== speler.contentWindow) return;
    let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (m.method === 'ready') { ['play', 'pause', 'finish'].forEach((x) => zeg('addEventListener', x)); zeg('play'); }
    if (m.method === 'play') speelt(true, 'Je hoort Koen Meloen met Heek Duif Lam. Verzoekjes worden beleefd genegeerd.');
    if (m.method === 'pause') speelt(false, 'Stilte in de kelder.');
    if (m.method === 'finish') speelt(false, 'Dat was de hele collectie. Nog een kurk?');
  });

  const laad = () => {
    speler = document.createElement('iframe');
    speler.title = 'Koen Meloen - Heek Duif Lam op SoundCloud';
    speler.allow = 'autoplay';
    speler.src = `${BRON}/player/?url=${encodeURIComponent(NUMMER)}&color=%23c8102e&auto_play=true&show_artwork=false&show_comments=false&show_reposts=false&hide_related=true&visual=false`;
    plek.append(speler);
    stand.textContent = 'De kurk is geaccepteerd. Hoor je niets, druk dan op play in de jukebox.';
    knop.textContent = 'Gooi er nog een kurk in';
  };

  knop.addEventListener('click', () => {
    if (speler) { zeg('seekTo', 0); zeg('play'); return; }
    laad();
  });
})();
