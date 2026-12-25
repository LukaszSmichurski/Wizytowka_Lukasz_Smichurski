// Tło: zdjęcie, na którym porusza się tylko woda, i oscyloskop rozpięty na linii horyzontu
(function (P) {
  const morze = document.getElementById('morze'), slad = document.getElementById('slad'), hero = document.getElementById('start');
  if (!morze || !hero) return;
  const W = 1200, H = 1600, HORYZONT = 766; // układ współrzędnych zdjęcia

  const tekst = hero.querySelector('.start__tekst > p'), akcje = hero.querySelector('.akcje');
  const miejsce = { y: 400, x: 0, luz: 60 };
  function zmierz() {
    const obok = innerWidth >= 1100;
    miejsce.luz = obok ? 100 : 58;
    miejsce.y = obok ? morze.clientHeight * 0.56 : akcje.getBoundingClientRect().bottom + scrollY + 92;
    const r = document.createRange(); r.selectNodeContents(hero.querySelector('h1'));
    miejsce.x = obok ? Math.max(tekst.getBoundingClientRect().right, r.getBoundingClientRect().right) + 14 : 0;   // linia nie wchodzi na tekst
  }
  zmierz();

  // Kursor (lub palec) podnosi falę; bez niego fala sama wędruje wzdłuż horyzontu
  const kursor = { x: 0.5, moc: 0, cel: 0, ruch: -1e9 };
  hero.addEventListener('pointermove', (e) => { kursor.px = e.clientX; kursor.ruch = performance.now(); });
  const ksztalt = [
    (f) => Math.sin(f * 6.2832),
    (f) => Math.max(-1, Math.min(1, Math.sin(f * 6.2832) * 6)),   // kwadratowa
    (f) => { const z = f % 1; return z < 0.92 ? z / 0.46 - 1 : 1 - (z - 0.92) / 0.04; }, // piłokształtna
    (f) => 1 - 4 * Math.abs((f % 1) - 0.5),                        // trójkątna
  ];

  function kadr() {
    const w = innerWidth, h = morze.clientHeight;
    // Horyzont wypada obok tekstu albo pod przyciskami, a skala jest najmniejszą, przy której zdjęcie wypełnia ekran
    const y = Math.min(h * 0.74, Math.max(h * 0.3, miejsce.y));
    const s = Math.max(w / W, y / HORYZONT, (h - y) / (H - HORYZONT)), oy = y - HORYZONT * s;
    const ox = w < 1000 ? Math.min(0, Math.max(w - W * s, w * 0.5 - 560 * s)) : Math.min(0, Math.max(w - W * s, (w - W * s) / 2));
    return { w, h, s, ox, oy };
  }

  // --- Maska wody: morze minus skały, narysowana w małej skali, żeby brzegi były miękkie ---
  function maska() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d'); x.scale(256 / W, 256 / H);
    const wielokat = (kolor, p) => { x.fillStyle = kolor; x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.fill(); };
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    wielokat('#fff', [[404, 772], [706, 772], [704, 812], [850, 838], [945, 842], [1010, 836], [1090, 838], [1078, 912], [1092, 968], [1200, 985], [1200, 1455], [1090, 1355], [950, 1318], [885, 1345], [750, 1325], [715, 1285], [600, 1185], [580, 1130], [470, 1075], [430, 1010], [385, 972], [325, 990], [190, 1050], [90, 1000], [180, 968], [250, 942], [425, 908], [430, 880], [416, 830]]);
    x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#000';
    for (const p of [[[636, 1165], [700, 1106], [790, 1092], [884, 1180], [862, 1224], [760, 1240], [690, 1218]], [[366, 965], [410, 934], [428, 950], [392, 973]], [[762, 888], [836, 882], [838, 902], [780, 902]], [[600, 1066], [640, 1066], [640, 1082], [600, 1082]], [[700, 1064], [742, 1064], [742, 1078], [700, 1078]]]) {
      wielokat('#000', p); x.closePath(); x.stroke();
    }
    return c;
  }

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
  uniform sampler2D foto, maska; uniform vec2 ekran, przes; uniform float skala, t, sila;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,ekran.y-gl_FragCoord.y);
    vec2 im=(px-przes)/skala, uv=im/vec2(1200.,1600.);
    vec2 e=vec2(1./256.);
    float m=(texture2D(maska,uv).r*2.+texture2D(maska,uv+e*vec2(1,0)).r+texture2D(maska,uv-e*vec2(1,0)).r+texture2D(maska,uv+e*vec2(0,1)).r+texture2D(maska,uv-e*vec2(0,1)).r)/6.;
    m=smoothstep(.35,1.,m);
    vec3 kol;
    if(m<.002){kol=texture2D(foto,uv).rgb;}
    else{
      float g=clamp((im.y-766.)/560.,0.,1.);                    // 0 na horyzoncie, 1 przy brzegu
      vec2 q=vec2((im.x-600.)/(60.+500.*g),6./(g+.12));
      float fala=sin(q.y*3.2+t*.9+n(q*1.5)*4.)*(.35+.65*g);
      float drg=n(im*vec2(.02,.05)+vec2(t*.35,-t*.6))-.5, drg2=n(im*vec2(.03,.04)+vec2(-t*.3,t*.4)+9.)-.5;
      float amp=(1.5+7.*g)*(1.+sila*.5);
      vec2 fal=vec2(drg*1.1,fala*.55+drg2)*amp;
      vec2 prad=vec2(-.25,1.)*(4.+20.*g);                       // powolny napływ do brzegu
      float f1=fract(t*.11),f2=fract(t*.11+.5);
      vec3 a=texture2D(foto,(im+(fal-prad*(f1-.5))*m)/vec2(1200.,1600.)).rgb;
      vec3 b=texture2D(foto,(im+(fal-prad*(f2-.5))*m)/vec2(1200.,1600.)).rgb;
      kol=mix(a,b,abs(f1*2.-1.));
      kol+=m*sila*vec3(.05,.16,.2)*(.35+.65*fala)*(1.-g*.6);
    }
    gl_FragColor=vec4(kol,1.);
  }`;

  let gl = null, U = {}, gotowe = false;
  function start(foto) {
    gl = morze.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const pr = gl.createProgram();
    for (const [typ, kod] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(typ); gl.shaderSource(s, kod); gl.compileShader(s); gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(pr, 'p')); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    [foto, maska()].forEach((zr, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, zr);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    });
    for (const u of ['foto', 'maska', 'ekran', 'przes', 'skala', 't', 'sila']) U[u] = gl.getUniformLocation(pr, u);
    gl.uniform1i(U.foto, 0); gl.uniform1i(U.maska, 1);
    morze.addEventListener('webglcontextlost', () => { gotowe = false; morze.classList.remove('gotowe'); });
    gotowe = true; rysujMorze(0); morze.classList.add('gotowe');
  }
  function rysujMorze(t) {
    if (!gotowe) return;
    const k = kadr(), d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(k.w * d), h = Math.round(k.h * d);
    if (morze.width !== w || morze.height !== h) { morze.width = w; morze.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.ekran, w, h); gl.uniform2f(U.przes, k.ox * d, k.oy * d);
    gl.uniform1f(U.skala, k.s * d); gl.uniform1f(U.t, t / 1000 % 3600); gl.uniform1f(U.sila, kursor.moc * 0.6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // --- Oscyloskop: wychodzi zza lewego klifu i biegnie wzdłuż horyzontu ---
  function rysujSlad(t) {
    const { ctx, w, h } = P.ostro(slad), k = kadr();
    ctx.clearRect(0, 0, w, h);
    const y0 = HORYZONT * k.s + k.oy, x0 = Math.max(0, 394 * k.s + k.ox, miejsce.x), x1 = w, N = 320;
    const swiezy = t - kursor.ruch < 1600 && kursor.px > x0;
    const cel = swiezy ? (kursor.px - x0) / (x1 - x0) : 0.42 + Math.sin(t / 2600) * 0.24;
    kursor.x += (cel - kursor.x) * 0.07; kursor.moc += ((swiezy ? 1 : 0.5) - kursor.moc) * 0.05;
    const gl = P.malyRuch ? 0.5 : kursor.moc, A = miejsce.luz * gl;
    const et = t / 3200, nr = Math.floor(et), mix = Math.min(1, Math.max(0, (et - nr - 0.7) / 0.3));
    const f1 = ksztalt[nr % 4], f2 = ksztalt[(nr + 1) % 4], fali = Math.max(3, (x1 - x0) / 95);
    const pkt = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, okno = Math.min(1, u * 9) * Math.min(1, (1 - u) * 4), d = (u - kursor.x) / 0.17;
      const f = u * fali - t / 900 + 1e4, v = f1(f) * (1 - mix) + f2(f) * mix;
      pkt.push([x0 + (x1 - x0) * u, y0 - (v * A * Math.exp(-d * d) + Math.sin(u * 26 - t / 620) * 2.5) * okno]);
    }
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(178,240,255,0)'); g.addColorStop(0.03, 'rgba(178,240,255,1)'); g.addColorStop(0.75, 'rgba(178,240,255,.85)'); g.addColorStop(1, 'rgba(178,240,255,0)');
    const linia = (odbicie) => { ctx.beginPath(); pkt.forEach(([x, y]) => ctx.lineTo(x, odbicie ? y0 + (y0 - y) * 0.45 + 10 : y)); };
    ctx.lineJoin = 'round'; ctx.strokeStyle = g;
    for (const [gr, al] of [[14, 0.10 + gl * 0.1], [6, 0.22 + gl * 0.15], [2, 0.95]]) { ctx.lineWidth = gr; ctx.globalAlpha = al; linia(false); ctx.stroke(); }
    if (gl > 0.02) { ctx.lineWidth = 3; ctx.globalAlpha = 0.22 * gl; linia(true); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }

  // --- Przyciemnienie tła rośnie, gdy zaczyna się treść ---
  const zaslona = document.getElementById('zaslona'), cien = document.querySelector('.cien');
  const scroll = () => {
    const u = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.75)));
    zaslona.style.opacity = u; cien.style.opacity = slad.style.opacity = 1 - u;
  };
  addEventListener('scroll', scroll, { passive: true }); scroll();

  const foto = new Image();
  foto.onload = () => { try { start(foto); } catch (e) { /* zostaje zwykłe zdjęcie z CSS */ } };
  foto.src = innerWidth < 1000 ? 'images/6-1080.webp' : 'images/6.webp';

  if (P.malyRuch) P.gdyWidac(hero, () => rysujSlad(0));
  else P.gdyWidac(hero, (t) => { rysujMorze(t); rysujSlad(t); });
  new ResizeObserver(zmierz).observe(hero);
  if (document.fonts) document.fonts.ready.then(zmierz);
  addEventListener('resize', () => { zmierz(); rysujMorze(performance.now()); rysujSlad(performance.now()); scroll(); });
})(window.Portfolio);
