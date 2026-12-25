/* De duivenjacht. Het geweer schiet kurken en de duif ontwijkt ze altijd: winnen kan niet, en hem raken ook niet. */
(() => {
  const $ = (id) => document.getElementById(id);
  const veld = $('jachtveld'), vlucht = $('duifvlucht'), kant = $('duifkant'), geweer = $('geweer'), kurk = $('kurk');
  const praat = $('praat'), vorm = $('praatvorm'), tekst = $('praattekst'), knop = $('schiet');
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');
  const TOTAAL = 14, ROMEINS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];
  const DICHTBIJ = ['Mis.', 'Het lam schiet beter.', 'Ik voelde de wind.', 'Bijna. Voor een beginner.', 'Ik spaar ze, die kurken.', 'Nog eentje?', 'Je knijpt je ogen dicht.'];
  const VERAF = ['Waar mik je op?', 'Ik zit hier, hoor.', 'Dat was de buurman.'];

  const duif = { x: 420, y: 170, kijk: 1, t: 0, ontwijk: null };
  let hoek = 0, over = TOTAAL, beurt = 0, schot = null, praatTot = 0, klaar = false, zichtbaar = false, vorig = 0;

  /* Geluid in 8-bits stijl, ter plekke berekend: ruis met een zakkende klok en vijftien volumestappen. */
  const geluid = (() => {
    let ctx, aan = true; const klaarliggend = {};
    const stil = (x) => Math.round(15 * x) / 15;
    const recept = {
      knal: [.42, (d, sr) => {
        let l = 1, fase = 0, toon = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / sr;
          fase += (700 + 10500 * Math.exp(-t * 9)) / sr;
          while (fase >= 1) { fase -= 1; l = (l >> 1) | (((l ^ (l >> 1)) & 1) << 14); }
          toon += (70 + 760 * Math.exp(-t * 34)) / sr;
          d[i] = ((l & 1 ? .62 : -.62) + (toon % 1 < .5 ? .38 : -.38) * Math.exp(-t * 18)) * stil(Math.exp(-t * 9.5));
        }
      }],
      sof: [1.02, (d, sr) => {                        // kurken op
        let i = 0, fase = 0;
        for (const [hz, duur] of [[659, .11], [587, .11], [494, .11], [0, .06], [392, .16], [330, .42]]) {
          const n = Math.round(duur * sr);
          for (let k = 0; k < n && i < d.length; k++, i++) {
            const t = k / sr; fase += hz * (duur > .4 ? 1 + .012 * Math.sin(t * 40) : 1) / sr;
            d[i] = hz ? (fase % 1 < .25 ? .6 : -.2) * stil(Math.exp(-t * (duur > .4 ? 5 : 9))) : 0;
          }
        }
      }],
    };
    // Als gewone audio afgespeeld (een wav in het geheugen), want een iPhone op stil dempt Web Audio wel en gewone audio niet.
    const SR = 32000;
    const wav = (naam) => {
      if (klaarliggend[naam]) return klaarliggend[naam];
      const [duur, vul] = recept[naam], d = new Float32Array(Math.round(duur * SR)); vul(d, SR);
      const b = new Uint8Array(44 + d.length * 2), v = new DataView(b.buffer);
      const zet = (plek, s) => { for (let k = 0; k < s.length; k++) b[plek + k] = s.charCodeAt(k); };
      zet(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); zet(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); zet(36, 'data'); v.setUint32(40, d.length * 2, true);
      for (let k = 0; k < d.length; k++) v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, d[k] * .92)) * 32767, true);
      let s = ''; for (let k = 0; k < b.length; k += 8192) s += String.fromCharCode(...b.subarray(k, k + 8192));
      return (klaarliggend[naam] = 'data:audio/wav;base64,' + btoa(s));
    };
    const viaWebAudio = (naam) => {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = ctx || new AC(); if (ctx.state !== 'running') ctx.resume();
      const [duur, vul] = recept[naam], b = ctx.createBuffer(1, Math.round(duur * ctx.sampleRate), ctx.sampleRate), bron = ctx.createBufferSource();
      vul(b.getChannelData(0), ctx.sampleRate); bron.buffer = b; bron.connect(ctx.destination); bron.start();
    };
    const el = new Audio(); el.preload = 'auto'; let geladen = '';
    const laad = (naam) => { if (geladen !== naam) { el.src = wav(naam); geladen = naam; } };
    return {
      klaarzetten() { laad('knal'); },
      speel(naam) {
        if (!aan) return;
        laad(naam);                                    // steeds hetzelfde element: na de eerste klik mag dat ook zonder klik spelen
        try { el.currentTime = 0; } catch { /* nog niet geladen */ }
        el.volume = .8;
        const p = el.play(); if (p) p.catch((f) => { if (f.name !== 'AbortError') viaWebAudio(naam); });
      },
      wissel() { aan = !aan; if (!aan) el.pause(); return aan; },
    };
  })();

  const rand = () => { const r = veld.getBoundingClientRect(); return Math.min(1000, 560 * r.width / Math.max(1, r.height)) / 2; };
  const punt = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(veld.getScreenCTM().inverse());
  const mik = (x, y) => { hoek = Math.max(-72, Math.min(72, Math.atan2(x - 500, 590 - y) * 180 / Math.PI)); };
  const loop = () => { const a = hoek * Math.PI / 180; return { x: 500 + Math.sin(a) * 262, y: 590 - Math.cos(a) * 262 }; };

  const zegt = (zin, duur = 1900) => {
    tekst.textContent = zin;
    const b = Math.max(110, tekst.getComputedTextLength() + 44), h = 58, l = -b / 2;
    praat.dataset.b = b;
    vorm.setAttribute('d', `M${l + 16} ${-h}H${-l - 16}Q${-l} ${-h} ${-l} ${16 - h}V-16Q${-l} 0 ${-l - 16} 0H14L0 24L-12 0H${l + 16}Q${l} 0 ${l} -16V${16 - h}Q${l} ${-h} ${l + 16} ${-h}z`);
    tekst.setAttribute('y', -19);
    praatTot = performance.now() + duur;
  };
  const meld = (zin) => { $('jachtstand').textContent = zin; };

  const veer = () => {
    if (rustig.matches) return;
    for (let i = 0; i < 3; i++) {
      const v = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      v.setAttribute('d', 'M0 0C10 -12 26 -14 38 -8C28 4 12 8 0 0z');
      $('veren').append(v);
      const x = duif.x + i * 26 - 26, y = duif.y + 10;
      v.animate([
        { transform: `translate(${x}px,${y}px) rotate(${i * 70}deg)`, opacity: 1 },
        { transform: `translate(${x + 34}px,${y + 90}px) rotate(${i * 70 + 60}deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${x - 12}px,${y + 190}px) rotate(${i * 70 - 30}deg)`, opacity: 0 },
      ], { duration: 1700 + i * 200, easing: 'ease-in-out' }).onfinish = () => v.remove();
    }
  };

  const schiet = (x, y) => {
    if (klaar || schot) return;
    mik(x, y);
    const m = loop();
    const raakt = Math.hypot(x - duif.x, y - duif.y) < 130;
    schot = { x0: m.x, y0: m.y, x1: x, y1: y, t: 0, raakt };
    over--; beurt++;
    geluid.speel('knal');
    $('stand').textContent = `Duif ${beurt}, jij 0`;
    $('lading').setAttribute('opacity', 0);
    if (!rustig.matches) {
      $('terugslag').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(34px)' }, { transform: 'translateY(0)' }], { duration: 320, easing: 'ease-out' });
    }
    $('wolk').animate([{ opacity: 1, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.05)', offset: .35 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 620, easing: 'ease-out' });
    if (raakt) duif.ontwijk = { soort: beurt % 3, t: 0 };
    meld(over > 1 ? `Mis. Nog ${ROMEINS[over]} kurken.` : over === 1 ? 'Mis. Nog één kurk.' : 'Mis. Dat was de laatste kurk.');
  };

  const einde = () => {
    klaar = true; hoek = 0;
    geluid.speel('sof');
    zegt('Kurken op? Typisch.', 1e9);
    meld('De kurken zijn out of stock. De duif is er nog.');
    knop.textContent = 'Herladen';
  };
  const opnieuw = () => {
    klaar = false; over = TOTAAL; beurt = 0; praatTot = 0;
    $('stand').textContent = 'Duif 0, jij 0'; meld('Nog XIV kurken.'); knop.textContent = 'Schiet';
    $('lading').setAttribute('opacity', 1); geluid.klaarzetten();
  };

  const stap = (dt) => {
    const breed = rand();
    duif.t += dt;
    if (klaar) {                                    // hij komt pesten: boven de lege loop
      duif.x += (500 - duif.x) * Math.min(1, dt * 2.4); duif.y += (262 - duif.y) * Math.min(1, dt * 2.4);
    } else {
      if (!rustig.matches) duif.x += duif.kijk * (70 + breed * .23) * dt; else duif.x = 500;
      if (duif.x > 500 + breed - 20) duif.kijk = -1;
      if (duif.x < 500 - breed + 20) duif.kijk = 1;
      duif.y += (172 + Math.sin(duif.t * 1.7) * 46 - duif.y) * Math.min(1, dt * 3);
    }
    let dx = 0, dy = 0, draai = 0;
    if (duif.ontwijk) {
      const o = duif.ontwijk; o.t += dt / .75;
      const s = Math.sin(Math.PI * Math.min(1, o.t));
      if (o.soort === 0) { dy = -120 * s; draai = -18 * s; }
      if (o.soort === 1) { dy = 118 * s; draai = 26 * s; }
      if (o.soort === 2) { dy = -86 * s; dx = duif.kijk * 60 * s; draai = rustig.matches ? 0 : -360 * Math.min(1, o.t); }
      if (o.t >= 1) duif.ontwijk = null;
    }
    const X = duif.x + dx, Y = duif.y + dy;
    vlucht.setAttribute('transform', `translate(${X.toFixed(1)} ${Y.toFixed(1)})`);
    kant.setAttribute('transform', `scale(${-duif.kijk} 1) rotate(${draai.toFixed(1)})`);
    geweer.setAttribute('transform', `translate(500 590) rotate(${hoek.toFixed(1)})`);

    if (schot) {
      schot.t += dt / .24;
      const t = schot.t, x = schot.x0 + (schot.x1 - schot.x0) * t, y = schot.y0 + (schot.y1 - schot.y0) * t + (t > 1 ? 150 * (t - 1) ** 2 : 0);
      kurk.setAttribute('opacity', t < 3 ? 1 : 0);
      kurk.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(hoek + t * 260).toFixed(0)}) scale(${Math.max(.45, 1.25 - t * .3).toFixed(2)})`);
      if (t > 1 && !schot.gezegd) {
        schot.gezegd = true;
        const lijst = schot.raakt ? DICHTBIJ : VERAF; zegt(lijst[beurt % lijst.length]);
        if (schot.raakt) veer();
      }
      if (t > 3.2) { schot = null; kurk.setAttribute('opacity', 0); if (over > 0) $('lading').setAttribute('opacity', 1); else einde(); }
    }
    const aan = performance.now() < praatTot;
    praat.setAttribute('opacity', aan ? 1 : 0);
    if (aan) {
      const half = (+praat.dataset.b || 120) / 2 + 8;
      const px = Math.max(500 - breed + half, Math.min(500 + breed - half, X));
      praat.setAttribute('transform', `translate(${px.toFixed(1)} ${Math.max(70, Y - 122).toFixed(1)})`);
    }
  };

  const lus = (ms) => {
    if (!zichtbaar) { vorig = 0; return; }
    if (vorig) stap(Math.min(.05, (ms - vorig) / 1000));
    vorig = ms; requestAnimationFrame(lus);
  };
  new IntersectionObserver(([e]) => { const was = zichtbaar; zichtbaar = e.isIntersecting; if (zichtbaar && !was) geluid.klaarzetten(); if (zichtbaar && !was) requestAnimationFrame(lus); }).observe(veld);

  veld.addEventListener('pointermove', (e) => { if (!klaar && !schot) { const p = punt(e); mik(p.x, p.y); } });
  veld.addEventListener('click', (e) => { const p = punt(e); schiet(p.x, p.y); });
  $('jachtgeluid').addEventListener('click', (e) => {
    const aan = geluid.wissel();
    e.currentTarget.setAttribute('aria-pressed', aan);
  });
  knop.addEventListener('click', () => { if (klaar) opnieuw(); else schiet(duif.x, duif.y); });
})();
