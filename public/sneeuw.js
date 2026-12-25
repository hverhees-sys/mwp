/* Sneeuw in drie lagen: achter de wijnrank, tussen rank en El Patron, en vlak voor de lens.
   Elke vlok maakt per lus een heel aantal rondjes, dus de beweging loopt naadloos rond. */
(() => {
  const LUS = 14;
  const kaart = document.getElementById('kaart');
  const stil = matchMedia('(prefers-reduced-motion: reduce)');
  let zaad = 20261225;
  const r = () => { zaad = (zaad * 1664525 + 1013904223) >>> 0; return zaad / 4294967296; };

  const dot = (zacht) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    v.addColorStop(0, '#fff'); v.addColorStop(zacht, 'rgba(255,255,255,.92)'); v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v; g.fillRect(0, 0, 64, 64); return c;
  };
  const kristal = (soort) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); g.translate(64, 64); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -56);
      const t = soort === 0 ? [[-24, 15], [-40, 13]] : soort === 1 ? [[-34, 20]] : [[-18, 10], [-31, 15], [-45, 9]];
      for (const [y, l] of t) { g.moveTo(-l, y - l * .8); g.lineTo(0, y); g.lineTo(l, y - l * .8); }
      g.stroke(); g.rotate(Math.PI / 3);
    }
    return c;
  };
  const scherp = dot(.55), wazig = dot(.12), kristallen = [kristal(0), kristal(1), kristal(2)];

  const lagen = [
    { el: '.achter', n: 130, maat: [2.2, 5], rond: [1, 2], alfa: [.55, .95], kr: 0 },
    { el: '.midden', n: 100, maat: [4, 8], rond: [2, 2], alfa: [.75, 1], kr: .14 },
    { el: '.voor', n: 58, maat: [7, 15], rond: [2, 4], alfa: [.7, .95], kr: .42 },
  ].map((l) => {
    const el = kaart.querySelector(l.el);
    const tussen = ([a, b]) => a + (b - a) * r();
    const vlokken = Array.from({ length: l.n }, () => {
      const isKr = r() < l.kr;
      // De voorste vlokken laten de baan voor het gezicht vrij: de grijns blijft in beeld
      let x = r(); if (l.el === '.voor') { x *= .87; if (x > .27) x += .13; }
      return {
        x, y: r(), s: tussen(l.maat) * (isKr ? 2.1 : 1), k: Math.round(tussen(l.rond)), a: tussen(l.alfa),
        zw: 10 + 26 * r(), f: r() * 6.283, m: 1 + Math.floor(r() * 3), d: Math.round(r() * 4 - 2),
        beeld: isKr ? kristallen[Math.floor(r() * 3)] : (l.el === '.voor' && r() < .4 ? wazig : scherp), kr: isKr,
      };
    });
    return { el, g: el.getContext('2d'), vlokken };
  });

  let b = 0, h = 0, dpr = 1;
  const meet = () => {
    b = kaart.clientWidth; h = kaart.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    for (const l of lagen) { l.el.width = Math.round(b * dpr); l.el.height = Math.round(h * dpr); }
  };
  const teken = (t) => {
    const p = t / LUS, schaal = Math.max(.72, Math.min(1.5, b / 1200)), deel = Math.max(.5, Math.min(1, b / 1100));
    for (const l of lagen) {
      const g = l.g; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, b, h);
      const n = Math.round(l.vlokken.length * deel);
      for (let i = 0; i < n; i++) {
        const v = l.vlokken[i], s = v.s * schaal, rand = 50;
        const y = ((v.y + v.k * p) % 1) * (h + rand * 2) - rand;
        const x = v.x * (b + 60) - 30 + Math.sin(6.283185 * v.m * p + v.f) * v.zw * schaal;
        g.globalAlpha = v.a;
        if (v.kr) { g.save(); g.translate(x, y); g.rotate(6.283185 * v.d * p + v.f); g.drawImage(v.beeld, -s, -s, s * 2, s * 2); g.restore(); }
        else g.drawImage(v.beeld, x - s, y - s, s * 2, s * 2);
      }
    }
  };
  window.kaartKlok = (t) => { stop = true; teken(t); };   // voor het filmen van de kaart

  let stop = false, zichtbaar = true;
  const lus = (ms) => { if (stop || stil.matches) return; if (zichtbaar) teken((ms / 1000) % LUS); requestAnimationFrame(lus); };
  meet(); teken(3);
  requestAnimationFrame(lus);
  new ResizeObserver(() => { meet(); teken((performance.now() / 1000) % LUS); }).observe(kaart);
  new IntersectionObserver(([e]) => { zichtbaar = e.isIntersecting; }).observe(kaart);
  stil.addEventListener('change', () => requestAnimationFrame(lus));

  /* Zwaaien */
  const knop = document.getElementById('zwaai'), stand = document.getElementById('zwaaistand');
  if (!knop) return;
  let keer = 0, pauze;
  const reacties = {
    1: 'Je zwaait. El Patron heeft je gezien.', 2: 'Twee keer. Mooie pols.', 3: 'Drie keer. Je bestelling is hiermee geplaatst.',
    5: 'Vijf keer. Je bent nu vaste klant.', 8: 'Acht keer. We overwegen te leveren.', 14: 'XIV keer. Je krijgt je eigen bord.',
  };
  knop.addEventListener('click', () => {
    keer++;
    stand.textContent = reacties[keer] || `${keer} keer gezwaaid. Blijven zwaaien.`;
    if (!stil.matches) knop.querySelector('svg').animate(
      [0, 22, -16, 20, -12, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 620, easing: 'ease-in-out' });
    clearTimeout(pauze);
    pauze = setTimeout(() => { stand.textContent = 'Je bent gestopt met zwaaien. Je garantie vervalt.'; }, 5000);
  });
})();
