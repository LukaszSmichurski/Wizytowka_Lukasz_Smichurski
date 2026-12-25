// Detekcja kolorów: kroki z main.py i util.py (HSV, maska, otwarcie 5x5, próg 1000 px) policzone w przeglądarce
(function (P) {
  const c = document.getElementById('kamera');
  if (!c) return;
  const W = 480, H = 300, N = W * H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const KOLORY = [['Czerwony', 0, '#ff0000'], ['Zielony', 60, '#00ff00'], ['Niebieski', 120, '#2f6bff'], ['Żółty', 30, '#ffff00']];
  const LIM = KOLORY.map(([, h]) => [Math.max(0, h - 10), Math.min(179, h + 10)]);
  const swiatlo = document.getElementById('swiatlo'), kamera = document.getElementById('wlacz-kamere'), info = document.getElementById('kolory-info');
  let widokMaski = false, wideo = null;

  const tlo = document.createElement('canvas'); tlo.width = W; tlo.height = H;
  { const x = tlo.getContext('2d'); const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#a9adb3'); g.addColorStop(1, '#74797f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '20,24,30'},.05)`; x.fillRect(Math.random() * W, Math.random() * H, 3, 2); } }

  const R = [
    { x: 92, y: 96, r: 40, k: ['#ff5a4a', '#d5120a'], f: 'kula' }, { x: 236, y: 84, r: 34, k: ['#3fd84a', '#0c9a1c'], f: 'klocek' },
    { x: 372, y: 196, r: 42, k: ['#4a62ff', '#1420c8'], f: 'kula' }, { x: 168, y: 214, r: 36, k: ['#ffee3a', '#dcc400'], f: 'gwiazda' },
    { x: 398, y: 74, r: 27, k: ['#ff9d3c', '#e07a10'], f: 'kula' }, { x: 278, y: 232, r: 25, k: ['#c765d8', '#8d2ba3'], f: 'klocek' },
  ].map((o, i) => ({ ...o, x0: o.x, y0: o.y, i }));
  let trzymany = null;
  const sciezka = (o) => {
    ctx.beginPath();
    if (o.f === 'kula') ctx.arc(o.x, o.y, o.r, 0, 7);
    else if (o.f === 'klocek') ctx.roundRect ? ctx.roundRect(o.x - o.r, o.y - o.r * 0.8, o.r * 2, o.r * 1.6, 7) : ctx.rect(o.x - o.r, o.y - o.r * 0.8, o.r * 2, o.r * 1.6);
    else for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? o.r * 0.55 : o.r * 1.12; ctx.lineTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); }
    ctx.closePath();
  };
  function scena(t) {
    ctx.drawImage(tlo, 0, 0);
    for (const o of R) {
      if (o !== trzymany && !P.malyRuch) { o.x = o.x0 + Math.sin(t / 1900 + o.i * 1.7) * 9; o.y = o.y0 + Math.cos(t / 2300 + o.i * 2.1) * 7; }
      const g = ctx.createRadialGradient(o.x - o.r * 0.35, o.y - o.r * 0.4, 2, o.x, o.y, o.r * 1.35); g.addColorStop(0, o.k[0]); g.addColorStop(1, o.k[1]);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; ctx.fillStyle = g; sciezka(o); ctx.fill(); ctx.restore();
    }
  }

  const klasa = new Uint8Array(N), a = new Uint8Array(N), b = new Uint8Array(N), odw = new Uint8Array(N), stos = new Int32Array(N);
  // Filtr 5x5 rozłożony na wiersze i kolumny: erozja = wszystkie sąsiednie, dylatacja = którykolwiek
  function filtr(we, wy, ile) {
    for (let y = 0; y < H; y++) { const w = y * W; let s = we[w] + we[w + 1]; for (let x = 0; x < W; x++) { if (x + 2 < W) s += we[w + x + 2]; if (x > 2) s -= we[w + x - 3]; odw[w + x] = s >= Math.min(ile, 5) ? 1 : 0; } }
    for (let x = 0; x < W; x++) { let s = odw[x] + odw[x + W]; for (let y = 0; y < H; y++) { if (y + 2 < H) s += odw[(y + 2) * W + x]; if (y > 2) s -= odw[(y - 3) * W + x]; wy[y * W + x] = s >= Math.min(ile, 5) ? 1 : 0; } }
  }
  function klatka(t) {
    const L = +swiatlo.value;
    if (wideo && wideo.readyState > 1) {
      const s = Math.max(W / wideo.videoWidth, H / wideo.videoHeight), vw = wideo.videoWidth * s, vh = wideo.videoHeight * s;
      ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(wideo, (W - vw) / 2, (H - vh) / 2, vw, vh); ctx.restore();
    } else scena(t);
    const im = ctx.getImageData(0, 0, W, H), d = im.data;
    let z = (t * 1000) >>> 0;
    for (let i = 0, p = 0; i < N; i++, p += 4) {
      z = (z * 1103515245 + 12345) >>> 0; const szum = wideo ? 0 : ((z >>> 16) % 25) - 12;
      const r = d[p] = Math.max(0, Math.min(255, d[p] * L + szum)), g = d[p + 1] = Math.max(0, Math.min(255, d[p + 1] * L + szum)), bl = d[p + 2] = Math.max(0, Math.min(255, d[p + 2] * L + szum));
      const V = Math.max(r, g, bl), m = V - Math.min(r, g, bl);
      let k = 0;
      if (V >= 100 && m * 255 >= 100 * V) {
        let h = V === r ? (g - bl) / m * 30 : V === g ? 60 + (bl - r) / m * 30 : 120 + (r - g) / m * 30;
        if (h < 0) h += 180; h = Math.round(h);
        for (let q = 0; q < 4; q++) if (h >= LIM[q][0] && h <= LIM[q][1]) { k = q + 1; break; }
      }
      klasa[i] = k;
    }
    const ramki = [];
    if (widokMaski) for (let p = 0; p < d.length; p += 4) d[p] = d[p + 1] = d[p + 2] = 10;
    for (let q = 1; q <= 4; q++) {
      let sa = false; for (let i = 0; i < N; i++) sa = (a[i] = klasa[i] === q ? 1 : 0) || sa;
      if (!sa) continue;
      filtr(a, b, 5); filtr(b, a, 1);
      if (widokMaski) { const kk = KOLORY[q - 1][2], rgb = [1, 3, 5].map((o) => parseInt(kk.substr(o, 2), 16)); for (let i = 0; i < N; i++) if (a[i]) { d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; } }
      for (let i = 0; i < N; i++) if (a[i]) {
        let n = 0, pole = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; stos[n++] = i; a[i] = 0;
        while (n) {
          const j = stos[--n], x = j % W, y = (j / W) | 0; pole++;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x && a[j - 1]) { a[j - 1] = 0; stos[n++] = j - 1; } if (x < W - 1 && a[j + 1]) { a[j + 1] = 0; stos[n++] = j + 1; }
          if (y && a[j - W]) { a[j - W] = 0; stos[n++] = j - W; } if (y < H - 1 && a[j + W]) { a[j + W] = 0; stos[n++] = j + W; }
        }
        if (pole > 1000) ramki.push([q - 1, x0, y0, x1 - x0, y1 - y0]);
      }
    }
    ctx.putImageData(im, 0, 0);
    ctx.font = '600 15px Inter, sans-serif'; ctx.lineWidth = 3;
    for (const [q, x, y, w, h] of ramki) {
      ctx.strokeStyle = KOLORY[q][2]; ctx.strokeRect(x, y, w, h);
      const tw = ctx.measureText(KOLORY[q][0]).width + 12, ty = Math.max(0, y - 22);
      ctx.fillStyle = '#06101c'; ctx.fillRect(x - 1.5, ty, tw, 21); ctx.fillStyle = '#fff'; ctx.fillText(KOLORY[q][0], x + 4.5, ty + 15.5);
    }
    P.ramki = ramki;
  }

  const poz = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  let dx = 0, dy = 0;
  c.addEventListener('pointerdown', (e) => {
    if (wideo) return; const [x, y] = poz(e);
    trzymany = [...R].reverse().find((o) => Math.hypot(o.x - x, o.y - y) < o.r * 1.2) || null;
    if (trzymany) { dx = trzymany.x - x; dy = trzymany.y - y; c.setPointerCapture(e.pointerId); c.classList.add('trzyma'); }
  });
  c.addEventListener('pointermove', (e) => { if (!trzymany) return; const [x, y] = poz(e); trzymany.x = trzymany.x0 = Math.max(20, Math.min(W - 20, x + dx)); trzymany.y = trzymany.y0 = Math.max(20, Math.min(H - 20, y + dy)); });
  for (const z of ['pointerup', 'pointercancel']) c.addEventListener(z, () => { trzymany = null; c.classList.remove('trzyma'); });
  c.addEventListener('touchstart', (e) => { if (trzymany) e.preventDefault(); }, { passive: false });

  document.querySelectorAll('[name=widok]').forEach((r) => r.addEventListener('change', () => { widokMaski = r.value === 'maska'; }));
  const OPIS = info.textContent;
  function wylacz() { if (wideo) { wideo.srcObject.getTracks().forEach((s) => s.stop()); wideo = null; } kamera.textContent = 'Użyj swojej kamery'; info.textContent = OPIS; }
  kamera.addEventListener('click', async () => {
    if (wideo) return wylacz();
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640 }, audio: false });
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = s; await v.play();
      wideo = v; kamera.textContent = 'Wyłącz kamerę'; info.textContent = 'Pokaż coś czerwonego, zielonego, niebieskiego lub żółtego. Obraz nie opuszcza Twojej przeglądarki.';
    } catch { info.textContent = 'Nie udało się włączyć kamery. Sprawdź, czy przeglądarka ma do niej dostęp.'; }
  });
  let ost = 0;
  P.gdyWidac(c, (t) => { if (t - ost < 40) return; ost = t; klatka(t); });
})(window.Portfolio);
