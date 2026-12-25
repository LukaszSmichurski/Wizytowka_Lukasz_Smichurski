// Narzędzia wspólne dla interaktywnych elementów portfolio
window.Portfolio = window.Portfolio || {};
(function (P) {
  P.malyRuch = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Czcionka 5x7 jak na ekranach OLED w projektach (kolumny, najmłodszy bit u góry)
  const Z = {
    A: '7C1211127C', B: '7F49494936', C: '3E41414122', D: '7F4141413E', E: '7F49494941', F: '7F09090901', G: '3E41415173',
    H: '7F0808087F', I: '00417F4100', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F021C027F', N: '7F0408107F',
    O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '2649494932', T: '03017F0103', U: '3F4040403F',
    V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0304780403', Z: '6159494D43',
    0: '3E5149453E', 1: '00427F4000', 2: '7249494946', 3: '2141494D33', 4: '1814127F10', 5: '2745454539', 6: '3C4A494931',
    7: '4121110907', 8: '3649494936', 9: '464949291E', '#': '147F147F14', ':': '0000140000', '-': '0808080808', '.': '0060600000', '!': '00005F0000',
    a: '2054547840', c: '3844444428', d: '384444287F', e: '3854545418', h: '7F08040478', i: '00447D4000', k: '7F10284400', l: '00417F4000', n: '7C08040478',
    o: '3844444438', r: '7C08040408', s: '4854545424', t: '043F444020', u: '3C4040207C', w: '3C4030403C', y: '0C5050503C', z: '4464544C44',
  };
  const PL = { Ą: 'A', Ć: 'C', Ę: 'E', Ł: 'L', Ń: 'N', Ó: 'O', Ś: 'S', Ź: 'Z', Ż: 'Z' };
  P.pisz = function (ctx, tekst, x, y, skala) {
    for (const zn of tekst) {
      const g = Z[PL[zn] || zn];
      if (g) for (let k = 0; k < 5; k++) {
        const kol = parseInt(g.substr(k * 2, 2), 16);
        for (let w = 0; w < 7; w++) if (kol >> w & 1) ctx.fillRect(x + k * skala, y + w * skala, skala, skala);
      }
      x += 6 * skala;
    }
  };

  // Uruchamia `klatka(czas)` tylko wtedy, gdy element jest na ekranie
  P.gdyWidac = function (el, klatka) {
    let id = 0;
    const petla = (t) => { id = requestAnimationFrame(petla); klatka(t); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !id) id = requestAnimationFrame(petla);
      if (!e.isIntersecting && id) { cancelAnimationFrame(id); id = 0; }
    }, { rootMargin: '80px' }).observe(el);
  };

  P.ostro = function (canvas) {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w, h };
  };
})(window.Portfolio);
