// Rozpoznawanie słów: dopasowanie do wzorców przeniesione z speechrecog2.ino
// (algorytm: Peter Balch, GPL; wzorce polskich słów: Łukasz Śmichurski)
(function (P) {
  const slowa = document.getElementById('slowa');
  if (!slowa) return;
  const SEG = 13, PASMA = 5, SUB = 4, MAXPRZES = 6;
  const W = P.wzorce.map((w) => ({ slowo: w.slowo, sr: w.dane.filter((_, i) => i % 2 === 0), od: w.dane.filter((_, i) => i % 2 === 1) }));

  function przesun(zr, shift) {
    const cel = new Array(SEG * PASMA), n = SUB * (SEG - 1);
    if (!shift) for (let i = 0; i < cel.length; i++) cel[i] = zr[i];
    else for (let s = 0; s < SEG; s++) {
      let i = shift * (SEG - 1);
      const j = Math.trunc(-i / n); i = Math.abs(i) % n;
      const k = shift < 0 ? j + 1 : j - 1;
      for (let b = 0; b < PASMA; b++) {
        let m = s + j >= 0 && s + j < SEG ? Math.trunc(zr[(s + j) * PASMA + b] * (n - i) / n) : 0;
        if (s + k >= 0 && s + k < SEG) m += Math.trunc(zr[(s + k) * PASMA + b] * i / n);
        cel[s * PASMA + b] = m;
      }
    }
    const suma = Math.max(1, cel.reduce((a, b) => a + b, 0)), i = 50 * SEG * (PASMA - 1);
    return cel.map((v) => Math.trunc(i * v / suma));
  }
  function odleglosc(u, w) {
    let d = 0;
    for (let i = 0; i < u.length; i++) d = Math.min(10000, d + Math.trunc((i < PASMA ? 2 : 1) * Math.abs(u[i] - w.sr[i]) * 1000 / (50 + w.od[i])));
    return d;
  }
  function rozpoznaj(nagranie) {
    const wersje = []; for (let s = -MAXPRZES; s <= MAXPRZES; s++) wersje.push(przesun(nagranie, s));
    const wyn = W.map((w) => Math.min(...wersje.map((v) => odleglosc(v, w))));
    return { wyn, naj: wyn.indexOf(Math.min(...wyn)) };
  }
  P.rozpoznaj = rozpoznaj; P.W = W;

  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const nagraj = (w, sila) => w.sr.map((m, i) => Math.max(0, Math.round(m + gauss() * sila * w.od[i] / 100)));
  P.nagraj = nagraj;

  const oled = document.getElementById('mowa-oled').getContext('2d');
  const suwak = document.getElementById('zaklocenia'), wynik = document.getElementById('mowa-wynik'), ranking = document.getElementById('ranking');
  const NAZWY = ['przejścia przez 0', '150 Hz', '356 Hz', '843 Hz', '2000 Hz'];
  const RAMPA = ['#10243f', '#184f95', '#2a78d6', '#6da7ec', '#cde2fb'];
  const kolor = (v) => {
    const u = Math.min(1, v) * (RAMPA.length - 1), i = Math.min(RAMPA.length - 2, u | 0), f = u - i;
    const c = (h) => [1, 3, 5].map((k) => parseInt(h.substr(k, 2), 16)); const a = c(RAMPA[i]), b = c(RAMPA[i + 1]);
    return `rgb(${a.map((x, k) => Math.round(x + (b[k] - x) * f)).join()})`;
  };
  function ekran(a, b) {
    oled.fillStyle = '#04080c'; oled.fillRect(0, 0, 128, 64); oled.fillStyle = '#d9f6ff';
    P.pisz(oled, a, 0, 8, 2); if (b) P.pisz(oled, b, 0, 40, 2);
  }
  function mapa(id, dane, ile) {
    const { ctx, w, h } = P.ostro(document.getElementById(id));
    ctx.clearRect(0, 0, w, h);
    const cw = w / SEG, ch = h / PASMA;
    for (let s = 0; s < SEG; s++) for (let b = 0; b < PASMA; b++) {
      ctx.fillStyle = s < ile ? kolor(Math.sqrt(dane[s * PASMA + b] / 200)) : '#0b1a2e';
      ctx.fillRect(s * cw + 1, (PASMA - 1 - b) * ch + 1, cw - 2, ch - 2);
    }
  }
  document.getElementById('pasma').innerHTML = [...NAZWY].reverse().map((n) => `<span>${n}</span>`).join('');

  const wiersze = W.map((w) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${w.slowo}</span><i><b></b></i><em></em>`; ranking.append(li);
    return li;
  });
  let wybrane = 0, przebieg = 0, stan = null;
  function pokazRanking(r) {
    const max = Math.max(...r.wyn);
    wiersze.forEach((li, i) => { li.className = i === r.naj ? 'naj' : ''; li.querySelector('b').style.width = `${Math.max(2, r.wyn[i] / max * 100)}%`; li.querySelector('em').textContent = r.wyn[i]; });
  }
  function powiedz(i) {
    wybrane = i; const id = ++przebieg;
    przyciski.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const u = nagraj(W[i], +suwak.value), r = rozpoznaj(u);
    const koniec = () => {
      stan = { u, r }; mapa('mapa-nagranie', u, SEG); mapa('mapa-wzorzec', W[r.naj].sr, SEG);
      pokazRanking(r); ekran('Wynik:', '-' + W[r.naj].slowo);
      const ok = r.naj === i;
      wynik.className = ok ? 'dobrze' : 'zle';
      wynik.textContent = ok ? `Rozpoznane: ${W[i].slowo}` : `Pomyłka: ${W[i].slowo} odczytane jako ${W[r.naj].slowo}`;
    };
    if (P.malyRuch) return koniec();
    ekran('Slucham...'); wynik.className = ''; wynik.textContent = 'Słucham…';
    let s = 0;
    (function krok() { if (id !== przebieg) return; mapa('mapa-nagranie', u, ++s); if (s < SEG) setTimeout(krok, 50); else koniec(); })();
  }
  const przyciski = W.map((w, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = w.slowo; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => powiedz(i)); slowa.append(b); return b;
  });
  const opisz = () => { const v = +suwak.value; suwak.setAttribute('aria-valuetext', document.getElementById('zaklocenia-opis').textContent = v < 0.5 ? 'cisza' : v <= 1.5 ? 'jak w treningu' : v <= 4 ? 'głośno' : 'bardzo głośno'); };
  suwak.addEventListener('input', opisz); suwak.addEventListener('change', () => powiedz(wybrane)); opisz();
  new ResizeObserver(() => { if (stan) { mapa('mapa-nagranie', stan.u, SEG); mapa('mapa-wzorzec', W[stan.r.naj].sr, SEG); } }).observe(document.getElementById('mapa-nagranie'));
  ekran('-Powiedz', '-wyraz');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); powiedz(0); } }, { threshold: 0.4 }).observe(document.getElementById('mapa-nagranie'));

  const film = document.getElementById('film');
  document.getElementById('pokaz-film').addEventListener('click', () => { film.showModal(); film.querySelector('video').play().catch(() => {}); });
  film.addEventListener('close', () => film.querySelector('video').pause());
  film.addEventListener('click', (e) => { if (e.target === film) film.close(); });
})(window.Portfolio);
