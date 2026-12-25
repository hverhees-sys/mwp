/* De lamtest: drie vragen, negen antwoorden, één uitslag. */
(() => {
  const $ = (id) => document.getElementById(id);
  const doos = $('lamtest'), teller = $('lamteller'), vraag = $('lamvraag'), antwoorden = $('lamantwoorden');
  const reactie = $('lamreactie'), verder = $('lamverder'), stempel = $('lamstempel');
  const VRAGEN = [
    ['Hoeveel lammeren zie je op het plaatje?', [
      ['Eén', 'Dat zeggen ze allemaal.'],
      ['Twee', 'Welke van de twee stelde de vraag?'],
      ['Ze bewegen', 'Het lam staat stil. Al de hele avond.']]],
    ['Zeg drie keer snel achter elkaar: heek, duif, lam. Wat kwam eruit?', [
      ['Heek, duif, lam', 'Knap. Je hebt duidelijk geoefend.'],
      ['Heef, duik, lam', 'Dichtbij genoeg. We rekenen hem goed.'],
      ['Een liedje', 'Dan stond je bij de heek. Dat is hierboven.']]],
    ['Waarom doe je deze test?', [
      ['Voor een vriend', 'Die vriend staat achter je en knikt.'],
      ['Ik ben broodnuchter', 'Broodnuchtere mensen vullen dit niet in.'],
      ['Welke test?', 'Precies.']]],
  ];
  const ROMEINS = ['I', 'II', 'III'];
  let nr = 0, ronde = 0;

  const stand = (n) => { doos.classList.remove('stand0', 'stand1', 'stand2', 'stand3'); doos.classList.add(`stand${n}`); };
  const toon = () => {
    const [tekst, keuzes] = VRAGEN[nr];
    stand(nr);
    teller.textContent = `Vraag ${ROMEINS[nr]} van III`; vraag.textContent = tekst;
    reactie.textContent = ''; verder.hidden = true; stempel.hidden = true;
    antwoorden.replaceChildren(...keuzes.map(([keuze, antwoord]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = keuze;
      b.addEventListener('click', () => {
        for (const k of antwoorden.children) { k.disabled = true; k.setAttribute('aria-pressed', k === b); }
        reactie.textContent = antwoord;
        verder.textContent = nr < 2 ? 'Volgende vraag' : 'Naar de uitslag'; verder.hidden = false; verder.focus({ preventScroll: true });
      });
      return b;
    }));
  };
  const uitslag = () => {
    ronde++; stand(3); antwoorden.replaceChildren();
    teller.textContent = 'De uitslag';
    vraag.textContent = ronde === 1 ? 'Je bent lam' : 'Nog steeds lam';
    reactie.textContent = ronde === 1
      ? 'Je scoorde XIV op een schaal van I tot III. Advies van de deskundige: een glas water, je bed, en de auto blijft staan.'
      : 'Opnieuw doen helpt niet. Het lam is er zelf ook even bij gaan liggen.';
    stempel.hidden = false; verder.textContent = 'Nog een keer, nu eerlijk'; verder.hidden = false;
  };
  verder.addEventListener('click', () => {
    if (doos.classList.contains('stand3')) { nr = 0; toon(); } else if (nr < 2) { nr++; toon(); } else uitslag();
  });
  toon();
})();
