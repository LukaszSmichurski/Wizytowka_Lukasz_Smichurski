// Demo normalizacji do bazy 100: ten sam wzór co w app.py, dane przykładowe
(function (P) {
  const svg = document.getElementById('wykres');
  if (!svg) return;
  const suwak = document.getElementById('poczatek'), opis = document.getElementById('poczatek-opis');
  const legenda = document.getElementById('wykres-legenda'), dymek = document.getElementById('wykres-dymek');
  const N = 60;
  const los = (z) => () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
  const seria = (ziarno, start, trend, zm) => { const r = los(ziarno); let v = start; return Array.from({ length: N }, () => { const x = v; v *= 1 + trend + (r() + r() + r() - 1.5) * zm; return x; }); };
  const S = [
    { nazwa: 'Aktywo A', kolor: '#3987e5', p: seria(11, 1240, 0.011, 0.085) },
    { nazwa: 'Aktywo B', kolor: '#199e70', p: seria(29, 86, 0.006, 0.05) },
    { nazwa: 'Aktywo C', kolor: '#c98500', p: seria(47, 410, 0.002, 0.10) },
  ];
  let start = 0, baza = true, mieszaj = 1, kursor = null;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, rodzic) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); rodzic.append(e); return e; };
  const zl = (v) => v.toLocaleString('pl-PL', { maximumFractionDigits: v < 200 ? 1 : 0 });

  const pozycje = S.map((s) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="kreska" style="background:${s.kolor}"></span>${s.nazwa} <strong></strong>`;
    legenda.append(li); return li.querySelector('strong');
  });

  function rysuj() {
    const w = svg.clientWidth, h = svg.clientHeight, L = 46, R = 78, T = 14, B = 26;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.replaceChildren();
    const norm = S.map((s) => s.p.map((v) => v / s.p[start] * 100));
    const zakres = (d) => { const f = d.flatMap((a) => a.slice(start)); const lo = Math.min(...f), hi = Math.max(...f), m = (hi - lo) * 0.08; return [lo - m, hi + m]; };
    const [n0, n1] = zakres(norm), c0 = 0, c1 = Math.max(...S.flatMap((s) => s.p)) * 1.06;
    const x = (i) => L + (w - L - R) * i / (N - 1);
    const yn = (v) => h - B - (h - T - B) * (v - n0) / (n1 - n0), yc = (v) => h - B - (h - T - B) * (v - c0) / (c1 - c0);
    const [lo, hi, y] = baza ? [n0, n1, yn] : [c0, c1, yc];
    const krok = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((k) => (hi - lo) / k <= 5) || 1000;
    for (let v = Math.ceil(lo / krok) * krok; v <= hi; v += krok) {
      const o = baza && v === 100;
      el('line', { x1: L, x2: w - R, y1: y(v), y2: y(v), stroke: o ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.12)', 'stroke-width': 1 }, svg);
      el('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'os' }, svg).textContent = zl(v);
    }
    for (let i = 0; i < N; i += 12) el('text', { x: x(i), y: h - 6, 'text-anchor': i ? 'middle' : 'start', class: 'os' }, svg).textContent = `rok ${i / 12 + 1}`;
    if (baza && start) el('line', { x1: x(start), x2: x(start), y1: T, y2: h - B, stroke: 'rgba(255,255,255,.5)' }, svg);
    const etykiety = [];
    S.forEach((s, j) => {
      const yy = (i) => yc(s.p[i]) + (yn(norm[j][i]) - yc(s.p[i])) * mieszaj;
      const od = mieszaj > 0.5 ? start : 0;
      el('path', { d: s.p.map((_, i) => i >= od ? `${i === od ? 'M' : 'L'}${x(i).toFixed(1)} ${yy(i).toFixed(1)}` : '').join(''), fill: 'none', stroke: s.kolor, 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
      etykiety.push({ y: yy(N - 1), t: s.nazwa });
      if (kursor !== null && kursor >= od) el('circle', { cx: x(kursor), cy: yy(kursor), r: 5, fill: s.kolor, stroke: '#0b1626', 'stroke-width': 2 }, svg);
      const z = (s.p[N - 1] / s.p[start] - 1) * 100;
      pozycje[j].textContent = `${z >= 0 ? '+' : '−'}${zl(Math.abs(z))}%`;
    });
    etykiety.sort((a, b) => a.y - b.y).forEach((e, i, a) => { if (i) e.y = Math.max(e.y, a[i - 1].y + 15); });
    etykiety.forEach((e) => { el('text', { x: w - R + 8, y: e.y + 4, class: 'nazwa' }, svg).textContent = e.t; });
    if (kursor !== null && kursor >= (baza ? start : 0)) {
      const l = el('line', { x1: x(kursor), x2: x(kursor), y1: T, y2: h - B, stroke: 'rgba(255,255,255,.35)' }, svg); svg.prepend(l);
      dymek.hidden = false;
      dymek.innerHTML = `<b>Rok ${Math.floor(kursor / 12) + 1}, miesiąc ${kursor % 12 + 1}</b>` + S.map((s, j) => `<span><i class="kreska" style="background:${s.kolor}"></i>${s.nazwa}<em>${zl(baza ? norm[j][kursor] : s.p[kursor])}</em></span>`).join('');
      dymek.style.left = `${Math.min(Math.max(x(kursor) + 12, 0), w - 190)}px`;
      if (x(kursor) + 200 > w) dymek.style.left = `${x(kursor) - 186}px`;
    } else dymek.hidden = true;
  }
  const ruch = (e) => { const r = svg.getBoundingClientRect(); kursor = Math.max(0, Math.min(N - 1, Math.round((e.clientX - r.left - 46) / (r.width - 124) * (N - 1)))); rysuj(); };
  svg.addEventListener('pointermove', ruch); svg.addEventListener('pointerdown', ruch);
  svg.addEventListener('pointerleave', () => { kursor = null; rysuj(); });

  suwak.addEventListener('input', () => {
    start = +suwak.value; opis.textContent = start ? `rok ${Math.floor(start / 12) + 1}, miesiąc ${start % 12 + 1}` : 'od początku';
    suwak.setAttribute('aria-valuetext', opis.textContent); rysuj();
  });
  document.querySelectorAll('[name=skala]').forEach((r) => r.addEventListener('change', () => {
    baza = r.value === 'baza'; suwak.disabled = !baza;
    const cel = baza ? 1 : 0, od = mieszaj, t0 = performance.now();
    if (P.malyRuch) { mieszaj = cel; return rysuj(); }
    (function k(t) { const u = Math.min(1, Math.max(0, (t - t0) / 600)); mieszaj = od + (cel - od) * (1 - (1 - u) ** 3); rysuj(); if (u < 1) requestAnimationFrame(k); })(t0);
  }));
  new ResizeObserver(rysuj).observe(svg);
})(window.Portfolio);
