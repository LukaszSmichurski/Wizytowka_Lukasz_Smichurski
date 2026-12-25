// Pico-DualCore-Synth w przeglądarce: pętla audio z SilnikAudio.cpp, obsługa z Kontroler.cpp, ekran z Ekran.cpp
(function (P) {
  const root = document.getElementById('instrument');
  if (!root) return;

  // Odpowiednik rdzenia 1. Ta sama arytmetyka: licznik fazy, całkowity okres, maszyna stanów ADSR.
  const RDZEN1 = `
  registerProcessor('silnik', class extends AudioWorkletProcessor {
    constructor() {
      super();
      this.s = { on: false, freq: 261, bend: 0, wave: 0, release: 0.4 };
      this.stan = 'IDLE'; this.env = 0; this.faza = 0; this.pomin = 0; this.i = 0; this.bufor = new Float32Array(128);
      this.port.onmessage = (e) => Object.assign(this.s, e.data);
    }
    process(_, [out]) {
      const s = this.s, A = 10000, fs = sampleRate;
      const atak = 1 / (fs * 0.02), opad = 0.5 / (fs * 0.1), wybrzm = 0.5 / (fs * s.release);
      for (let n = 0; n < out[0].length; n++) {
        if (s.on) { if (this.stan === 'IDLE' || this.stan === 'RELEASE') this.stan = 'ATTACK'; }
        else if (this.stan !== 'IDLE') this.stan = 'RELEASE';
        if (this.stan === 'ATTACK') { this.env += atak; if (this.env >= 1) { this.env = 1; this.stan = 'DECAY'; } }
        else if (this.stan === 'DECAY') { this.env -= opad; if (this.env <= 0.5) { this.env = 0.5; this.stan = 'SUSTAIN'; } }
        else if (this.stan === 'RELEASE') { this.env -= wybrzm; if (this.env <= 0) { this.env = 0; this.stan = 'IDLE'; } }
        const okres = Math.floor(fs / Math.max(20, s.freq + s.bend)), pol = Math.floor(okres / 2);
        let x = 0;
        if (this.stan !== 'IDLE') {
          if (++this.faza >= okres) this.faza = 0;
          const f = this.faza;
          if (s.wave === 0) x = f < pol ? A : -A;
          else if (s.wave === 1) x = -A + 2 * A * f / okres;
          else if (s.wave === 2) x = 3 * (f < pol ? -A + 2 * A * f / pol : A - 2 * A * (f - pol) / (okres - pol));
          else x = (Math.random() * 2 - 1) * A;
        } else this.faza = 0;
        x *= this.env;
        if (++this.pomin >= 4) {
          this.pomin = 0; this.bufor[this.i++] = Math.max(-1, Math.min(1, x / A));
          if (this.i === 128) { this.i = 0; this.port.postMessage(this.bufor); }
        }
        for (const k of out) k[n] = x / 32768;
      }
      return true;
    }
  });`;

  const NUTY = { 1: ['C', 261], 2: ['C#', 277], 3: ['D', 293], A: ['D#', 311], 4: ['E', 329], 5: ['F', 349], 6: ['F#', 369], B: ['G', 392], 7: ['G#', 415], 8: ['A', 440], 9: ['A#', 466], C: ['H', 493] };
  const FALE = ['KWADRATOWA', 'PILOKSZTALT.', 'TROJKATNA', 'SZUM'];
  const st = { fala: 1, oktawa: 0, tryb: 0, bend: 0, release: 0.4, klawisz: null };
  P.scope = new Float32Array(128);
  P.glosnosc = 0;

  const ekran = document.getElementById('oled').getContext('2d');
  const pokretlo = document.getElementById('potencjometr');
  const trybOpis = document.getElementById('pot-opis');
  const info = document.getElementById('instrument-info');
  const przyciski = {};
  root.querySelectorAll('[data-klawisz]').forEach((b) => { przyciski[b.dataset.klawisz] = b; });

  let ac, wezel, start;
  function silnik() {
    if (start) { if (ac && ac.state === 'suspended') ac.resume(); return start; }
    start = (async () => {
      ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
      ac.resume();
      const url = URL.createObjectURL(new Blob([RDZEN1], { type: 'text/javascript' }));
      await ac.audioWorklet.addModule(url);
      wezel = new AudioWorkletNode(ac, 'silnik', { numberOfInputs: 0, outputChannelCount: [2] });
      wezel.port.onmessage = (e) => { P.scope = e.data; };
      const gl = ac.createGain(); gl.gain.value = 0.32;
      wezel.connect(gl).connect(ac.destination);
      wyslij();
    })().catch(() => { info.textContent = 'Ta przeglądarka nie pozwala uruchomić dźwięku.'; });
    return start;
  }
  function wyslij() {
    if (!wezel) return;
    const n = st.klawisz && NUTY[st.klawisz];
    const m = { on: !!n, wave: st.fala, bend: st.bend, release: st.release };
    if (n) m.freq = st.oktawa >= 0 ? n[1] << st.oktawa : n[1] >> -st.oktawa;
    wezel.port.postMessage(m);
  }
  function opiszPokretlo() {
    const strojenie = st.tryb === 0;
    pokretlo.value = strojenie ? Math.round((st.bend + 150) / 3) : Math.round((st.release - 0.1) / 0.019);
    const w = strojenie ? `${st.bend > 0 ? '+' : ''}${st.bend} Hz` : `${st.release.toFixed(1).replace('.', ',')} s`;
    trybOpis.textContent = `${strojenie ? 'Strojenie' : 'Wybrzmienie'} ${w}`;
    pokretlo.setAttribute('aria-valuetext', trybOpis.textContent);
  }
  function wcisnij(k) {
    silnik();
    if (przyciski[k]) przyciski[k].classList.add('jest');
    if (NUTY[k]) st.klawisz = k;
    else if (k === '*') st.fala = (st.fala + 1) % 4;
    else if (k === '0') { st.tryb = 1 - st.tryb; opiszPokretlo(); }
    else if (k === '#') st.oktawa = Math.max(-2, st.oktawa - 1);
    else if (k === 'D') st.oktawa = Math.min(2, st.oktawa + 1);
    wyslij();
  }
  function pusc(k) {
    if (przyciski[k]) przyciski[k].classList.remove('jest');
    if (st.klawisz === k) { st.klawisz = null; wyslij(); }
  }

  for (const [k, b] of Object.entries(przyciski)) {
    b.addEventListener('pointerdown', (e) => { if (e.button) return; stopMelodia(); b.setPointerCapture(e.pointerId); wcisnij(k); });
    for (const z of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(z, () => pusc(k));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); stopMelodia(); wcisnij(k); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') pusc(k); });
    b.addEventListener('blur', () => pusc(k));
  }

  // Klawisze komputera działają dopiero po pierwszym użyciu instrumentu i tylko gdy go widać
  let widac = false;
  new IntersectionObserver(([e]) => { widac = e.isIntersecting; if (!widac) { stopMelodia(); Object.keys(przyciski).forEach(pusc); } }).observe(root);
  const zKlawiatury = (e) => { const k = e.key.toUpperCase(); return przyciski[k] ? k : null; };
  document.addEventListener('keydown', (e) => {
    const k = zKlawiatury(e);
    if (!k || !start || !widac || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    stopMelodia(); wcisnij(k);
  });
  document.addEventListener('keyup', (e) => { const k = zKlawiatury(e); if (k) pusc(k); });
  window.addEventListener('blur', () => Object.keys(przyciski).forEach(pusc));

  pokretlo.addEventListener('input', () => {
    if (st.tryb === 0) st.bend = pokretlo.value * 3 - 150; else st.release = 0.1 + pokretlo.value * 0.019;
    opiszPokretlo(); wyslij();
  });

  // Krótka sekwencja dla tych, którzy wolą posłuchać
  const graj = document.getElementById('zagraj');
  let zegar = 0, gra = false;
  function stopMelodia() {
    if (!gra) return;
    gra = false; clearTimeout(zegar); Object.keys(przyciski).forEach(pusc);
    graj.lastChild.textContent = ' Zagraj przykład'; graj.firstElementChild.className = 'fa-solid fa-play';
  }
  graj.addEventListener('click', async () => {
    if (gra) return stopMelodia();
    gra = true; graj.lastChild.textContent = ' Zatrzymaj'; graj.firstElementChild.className = 'fa-solid fa-stop';
    await silnik();
    if (!wezel) return stopMelodia();
    const nuty = '8 1 4 8 4 1 5 8 1 8 5 8 1 4 B 4 1 4 B C 3 B 3 C 8'.split(' ');
    let i = 0;
    (function krok() {
      if (!gra) return;
      if (i >= nuty.length) return stopMelodia();
      const k = nuty[i++]; wcisnij(k);
      zegar = setTimeout(() => { pusc(k); zegar = setTimeout(krok, 50); }, i === nuty.length ? 650 : 150);
    })();
  });

  P.gdyWidac(root, () => {
    const c = ekran;
    let szczyt = 0; for (const v of P.scope) szczyt = Math.max(szczyt, Math.abs(v));
    P.glosnosc += (szczyt - P.glosnosc) * (szczyt > P.glosnosc ? 0.35 : 0.06);
    c.fillStyle = '#04080c'; c.fillRect(0, 0, 128, 64);
    c.fillStyle = '#d9f6ff';
    P.pisz(c, 'FALA:', 0, 0, 1); P.pisz(c, 'POTENCJOMETR:', 50, 0, 1);
    P.pisz(c, FALE[st.fala], 0, 9, 1);
    if (st.tryb) P.pisz(c, 'WYBRZMIENIE', 62, 9, 1); else P.pisz(c, 'STROJENIE', 74, 9, 1);
    P.pisz(c, 'NUTA: ' + (st.klawisz ? NUTY[st.klawisz][0] + (4 + st.oktawa) : '-'), 0, 20, 2);
    let py = null;
    for (let x = 0; x < 128; x++) {
      const y = Math.round(49 - P.scope[x] * 14);
      const a = py === null ? y : Math.min(py, y), b = py === null ? y : Math.max(py, y);
      c.fillRect(x, a, 1, b - a + 1); py = y;
    }
  });

  // Ta sama fala narysowana na zdjęciu oryginału, widoczna tylko podczas grania
  const fala = document.getElementById('fala-synth');
  P.gdyWidac(fala, () => {
    const { ctx, w, h } = P.ostro(fala), g = P.glosnosc;
    ctx.clearRect(0, 0, w, h);
    if (g < 0.01) return;
    const moc = Math.min(1, g * 2.5);
    ctx.fillStyle = `rgba(6,13,24,${0.55 * moc})`; ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#b2f0ff';
    ctx.beginPath();
    for (let i = 0; i < 128; i++) ctx.lineTo(i / 127 * w, h * 0.48 - P.scope[i] * h * 0.26);
    for (const [gr, al] of [[14, 0.14], [6, 0.3], [2.5, 1]]) { ctx.lineWidth = gr; ctx.globalAlpha = al * moc; ctx.stroke(); }
    ctx.globalAlpha = 1;
  });
  opiszPokretlo();
})(window.Portfolio);
