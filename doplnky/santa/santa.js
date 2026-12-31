// Doplněk „Vánoce na mapě“: jen v zimním zobrazení. Od 1. 12. do 6. 1. rozsvícené vánoční stromy na místech
// z assets/doplnky/santa.json a výzdoba asi na třetině osobních aut a dodávek, celý 24. 12. (pražský čas) navíc Santa Claus na saních
// se soby. Kresby se skládají z kvádrů do malých obrázků v prohlížeči, dlaždice mapy se nemění.
(() => {
  const ID = 'santa', Izo = window.Izomapa;
  if (!Izo) return;

  // ---------- kdy ----------
  const dnesPraha = (ms) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(new Date(ms)).slice(5);   // MM-DD
  const jeSanta = (md) => md === '12-24';
  const jeVyzdoba = (md) => md >= '12-01' || md <= '01-06';

  // ---------- trasa Santy: všichni návštěvníci vidí v tutéž chvíli totéž ----------
  const OKNO = 180, LET = 156;                                           // každé 3 minuty jeden let, 24 s pauza
  const los = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // m = [x0, y0, x1, y1] mapa, stromy = body, nad kterými prolétá; vrací body po stejné vzdálenosti
  function trasa(n, m, stromy) {
    const r = los(n + 1), cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2, u = r() * Math.PI * 2, dx = Math.cos(u), dy = Math.sin(u);
    const kraj = Math.min((m[2] - m[0]) / 2 / Math.max(1e-6, Math.abs(dx)), (m[3] - m[1]) / 2 / Math.max(1e-6, Math.abs(dy))) + 700;
    const body = [...stromy].map((p) => [r(), p]).sort((a, b) => a[0] - b[0]).slice(0, 4).map((q) => q[1]).sort((a, b) => (a[0] - b[0]) * dx + (a[1] - b[1]) * dy);
    const P = [[cx - dx * kraj, cy - dy * kraj]];
    for (const p of body) { const q = P[P.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 500) P.push(p); }   // blízké body by dělaly ostré zatáčky
    P.push([cx + dx * kraj, cy + dy * kraj]);
    const husta = [], at = (i) => P[Math.max(0, Math.min(P.length - 1, i))];
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 60; k++) {   // Catmullova-Romova křivka
      const t = k / 60, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      husta.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
    husta.push(P[P.length - 1]);
    const L = [0]; for (let i = 1; i < husta.length; i++) L.push(L[i - 1] + Math.hypot(husta[i][0] - husta[i - 1][0], husta[i][1] - husta[i - 1][1]));
    return { p: husta, L, delka: L[L.length - 1] };
  }
  function naTrase(T, s) {                                               // bod a směr ve vzdálenosti s; mimo konce rovně dál
    const n = T.L.length; let a = 0, b = n - 1;
    while (b - a > 1) { const c = (a + b) >> 1; if (T.L[c] <= s) a = c; else b = c; }
    const p = T.p[a], q = T.p[b], d = T.L[b] - T.L[a] || 1, t = (s - T.L[a]) / d;
    return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, u: Math.atan2(q[1] - p[1], q[0] - p[0]) };
  }

  // ---------- kresby z kvádrů ----------
  const ND = 32, KAM = [-0.6124, -0.6124, 0.5], SL = [0.41, -0.6, 0.69];   // směrů; ke kameře (jihozápad); ke slunci
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  // kvádr: střed [s vpřed, t doleva, h nahoru], rozměry [ds, dt, dh] v m, sklon = natočení nahoru kolem příčné osy
  const K = (s, t, h, ds, dt, dh, col, sklon = 0, sviti = false) => ({ s, t, h, ds, dt, dh, col: rgb(col), sklon, sviti });
  function kresba(dily, k, R, obrys = true) {                            // R = obrázkových bodů na metr; vrací { c, x0, y0 } vůči počátku modelu
    const u = k / ND * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u), O = Izo.toImg(0, 0, 0), X = Izo.toImg(1, 0, 0), Y = Izo.toImg(0, 1, 0), H = Izo.toImg(0, 0, 1);
    const zv = R / Math.hypot(X[0] - O[0], Y[0] - O[0]) , osa = (A) => [(A[0] - O[0]) * zv, (A[1] - O[1]) * zv], ex = osa(X), ey = osa(Y), eh = osa(H);
    const svet = (s, t, h) => [s * cu - t * su, s * su + t * cu, h], obr = (w) => [w[0] * ex[0] + w[1] * ey[0] + w[2] * eh[0], w[0] * ex[1] + w[1] * ey[1] + w[2] * eh[1]];
    const steny = [];
    for (const d of dily) {
      const c = Math.cos(d.sklon), s = Math.sin(d.sklon), E = [svet(d.ds / 2 * c, 0, d.ds / 2 * s), svet(0, d.dt / 2, 0), svet(-d.dh / 2 * s, 0, d.dh / 2 * c)], S = svet(d.s, d.t, d.h);
      for (let i = 0; i < 3; i++) for (const z of [-1, 1]) {
        const n = E[i].map((v) => v * z), l = Math.hypot(...n) || 1, ke = (n[0] * KAM[0] + n[1] * KAM[1] + n[2] * KAM[2]) / l;
        if (ke <= 0.01) continue;
        const a = E[(i + 1) % 3], b = E[(i + 2) % 3], p0 = [0, 1, 2].map((j) => S[j] + n[j] - a[j] - b[j]);
        const jas = d.sviti ? 1 : 0.62 + 0.42 * Math.max(0, (n[0] * SL[0] + n[1] * SL[1] + n[2] * SL[2]) / l);
        steny.push({ o: obr(p0), a: obr(a.map((v) => 2 * v)), b: obr(b.map((v) => 2 * v)), z: p0.reduce((q, v, j) => q + v * KAM[j], 0), za: 2 * a.reduce((q, v, j) => q + v * KAM[j], 0), zb: 2 * b.reduce((q, v, j) => q + v * KAM[j], 0), col: d.col.map((v) => Math.min(255, v * jas)) });
      }
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const f of steny) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = f.o[0] + i * f.a[0] + j * f.b[0], y = f.o[1] + i * f.a[1] + j * f.b[1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2;
    const w = Math.ceil(x1) + 3 - x0, h = Math.ceil(y1) + 3 - y0, zb = new Float32Array(w * h).fill(-1e9), im = new ImageData(w, h), D = im.data;
    for (const f of steny) {
      const det = f.a[0] * f.b[1] - f.a[1] * f.b[0]; if (Math.abs(det) < 1e-6) continue;
      const xs = [0, f.a[0], f.b[0], f.a[0] + f.b[0]].map((v) => v + f.o[0] - x0), ys = [0, f.a[1], f.b[1], f.a[1] + f.b[1]].map((v) => v + f.o[1] - y0);
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(h - 1, Math.max(...ys)); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(w - 1, Math.max(...xs)); x++) {
        const px = x + 0.5 + x0 - f.o[0], py = y + 0.5 + y0 - f.o[1], p = (px * f.b[1] - py * f.b[0]) / det, q = (f.a[0] * py - f.a[1] * px) / det;
        if (p < -0.02 || p > 1.02 || q < -0.02 || q > 1.02) continue;
        const z = f.z + p * f.za + q * f.zb, i = y * w + x;
        if (z > zb[i]) { zb[i] = z; D[i * 4] = f.col[0]; D[i * 4 + 1] = f.col[1]; D[i * 4 + 2] = f.col[2]; D[i * 4 + 3] = 255; }
      }
    }
    if (obrys) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {   // tmavý obrys jako u domů a stromů mapy
      const i = y * w + x; if (zb[i] > -1e9) continue;
      if ((x && zb[i - 1] > -1e9) || (x < w - 1 && zb[i + 1] > -1e9) || (y && zb[i - w] > -1e9) || (y < h - 1 && zb[i + w] > -1e9)) { D[i * 4] = 30; D[i * 4 + 1] = 22; D[i * 4 + 2] = 28; D[i * 4 + 3] = 235; }
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0);
    return { c, x0, y0 };
  }
  const smer = (u) => ((Math.round(u / (Math.PI * 2) * ND) % ND) + ND) % ND;

  const RS = 13, SKLAD = new Map();
  const zeSkladu = (klic, f) => { let q = SKLAD.get(klic); if (!q) SKLAD.set(klic, q = f()); return q; };
  function sob(k, faze, rudolf) {                                        // klus: nohy ve 4 fázích
    return zeSkladu(`s${k}|${faze}|${rudolf}`, () => {
      const HN = '#8c5a34', SV = '#a87448', TM = '#5a3822', PA = '#e2cda0', v = Math.sin(faze * Math.PI / 2) * 0.75, c = Math.cos(faze * Math.PI / 2) * 0.75, D = [];
      D.push(K(0, 0, 1.2, 1.35, 0.5, 0.52, HN), K(0.42, 0, 1.22, 0.5, 0.56, 0.6, SV), K(-0.72, 0, 1.38, 0.18, 0.2, 0.24, '#f2ece0'));
      D.push(K(0.2, 0, 1.22, 0.14, 0.6, 0.66, '#c8261e'), K(0.2, 0, 1.56, 0.2, 0.14, 0.1, '#f4c542'));
      D.push(K(0.82, 0, 1.66, 0.62, 0.28, 0.3, SV, 0.95), K(1.14, 0, 2.0, 0.52, 0.3, 0.3, HN, -0.2));
      D.push(rudolf ? K(1.45, 0, 1.94, 0.24, 0.24, 0.24, '#ff2a1a', 0, true) : K(1.42, 0, 1.94, 0.12, 0.2, 0.16, '#2a1a14'));
      for (const z of [-1, 1]) D.push(K(0.96, z * 0.26, 2.42, 0.1, 0.1, 0.62, PA, 0.35), K(1.12, z * 0.36, 2.58, 0.36, 0.1, 0.1, PA, 0.5), K(0.8, z * 0.4, 2.72, 0.34, 0.1, 0.1, PA, 0.9), K(0.98, z * 0.22, 2.1, 0.1, 0.18, 0.12, TM));
      for (const [s, t, a] of [[0.5, 0.17, v], [0.5, -0.17, c], [-0.52, 0.17, -c], [-0.52, -0.17, -v]]) D.push(K(s + Math.sin(a) * 0.42, t, 0.98 - Math.cos(a) * 0.42, 0.16, 0.15, 0.86, TM, a));
      return kresba(D, k, RS);
    });
  }
  function sane(k, mava) {
    return zeSkladu(`z${k}|${mava}`, () => {
      const CE = '#c4211c', CT = '#97150f', ZL = '#f2c23c', BI = '#f6f3ec', D = [];
      for (const z of [-1, 1]) D.push(K(0, z * 0.55, 0.1, 2.7, 0.1, 0.1, ZL), K(1.5, z * 0.55, 0.32, 0.6, 0.1, 0.1, ZL, 0.9), K(0.7, z * 0.55, 0.3, 0.1, 0.1, 0.4, ZL), K(-0.7, z * 0.55, 0.3, 0.1, 0.1, 0.4, ZL));
      D.push(K(-0.1, 0, 0.72, 2.3, 1.3, 0.46, CE), K(-1.15, 0, 1.3, 0.22, 1.3, 1.1, CE, 0.2), K(1.06, 0, 1.12, 0.2, 1.3, 0.62, CE, -0.35), K(-1.26, 0, 1.88, 0.3, 1.4, 0.12, ZL), K(1.15, 0, 1.46, 0.28, 1.4, 0.12, ZL));
      for (const z of [-1, 1]) D.push(K(-0.1, z * 0.63, 1.0, 2.1, 0.1, 0.3, CT), K(-0.1, z * 0.66, 1.18, 2.2, 0.12, 0.1, ZL));
      D.push(K(-0.72, 0, 1.6, 0.8, 1.06, 1.15, '#8a6238'), K(-0.72, 0, 2.25, 0.5, 0.6, 0.24, '#9c7244'), K(-0.6, 0.3, 2.42, 0.34, 0.34, 0.3, '#2f8f4a'), K(-0.86, -0.24, 2.44, 0.38, 0.34, 0.34, '#2f6fc0'), K(-0.5, -0.3, 2.3, 0.28, 0.28, 0.3, '#e8b62c'));
      D.push(K(0.22, 0, 1.5, 0.62, 0.8, 0.9, '#d42a22'), K(0.22, 0, 1.36, 0.66, 0.84, 0.13, '#1c1a1c'), K(0.55, 0, 1.36, 0.06, 0.2, 0.18, ZL), K(0.22, 0, 1.08, 0.66, 0.84, 0.12, BI));
      D.push(K(0.26, 0, 2.16, 0.46, 0.48, 0.44, '#eab894'), K(0.42, 0, 2.0, 0.26, 0.54, 0.46, BI), K(0.5, 0, 2.2, 0.1, 0.12, 0.1, '#e07a60'), K(0.24, 0, 2.42, 0.56, 0.6, 0.14, BI), K(0.2, 0, 2.6, 0.44, 0.46, 0.28, '#d42a22'), K(0.06, 0, 2.8, 0.34, 0.28, 0.2, '#d42a22'), K(-0.14, 0, 2.86, 0.2, 0.2, 0.2, BI));
      D.push(K(0.52, 0.4, 1.62, 0.66, 0.2, 0.2, '#d42a22', -0.1), K(0.88, 0.4, 1.58, 0.16, 0.22, 0.22, BI));   // levá ruka drží opratě
      if (mava) D.push(K(0.3, -0.5, 2.1, 0.2, 0.2, 0.74, '#d42a22', 0.1), K(0.26, -0.5, 2.54, 0.22, 0.22, 0.2, BI)); else D.push(K(0.44, -0.56, 2.0, 0.2, 0.2, 0.7, '#d42a22', -0.5), K(0.64, -0.56, 2.38, 0.22, 0.22, 0.2, BI));
      return kresba(D, k, RS);
    });
  }

  // ---------- vánoční strom: pixelová kresba 1 bod = 1 bod mapy, 4 fáze blikání, 5 stupňů tmy ----------
  const SW = 40, SH = 62, BARVY = ['#ff4a3a', '#ffd23a', '#4ab8ff', '#7dff6a', '#ff7ae0'];
  function strom(faze, tma) {
    return zeSkladu(`t${faze}|${tma}`, () => {
      const c = document.createElement('canvas'); c.width = SW; c.height = SH;
      const g = c.getContext('2d'), r = los(77), cx = SW / 2, tm = 1 - tma * 0.11, B = (x, y, w, h, col, sv) => { const q = rgb(col), f = sv ? 1 : tm; g.fillStyle = `rgb(${q.map((v) => Math.round(v * f))})`; g.fillRect(x, y, w, h); };
      B(cx - 2, SH - 8, 4, 6, '#5a3a24');
      for (const [x, w, h, a, b] of [[cx - 12, 7, 5, '#c8302a', '#f4d25a'], [cx + 5, 6, 6, '#2f6fc0', '#f2f2f2'], [cx - 4, 5, 4, '#e8b62c', '#c8302a']]) { B(x, SH - 2 - h, w, h, a); B(x + (w >> 1), SH - 2 - h, 1, h, b); B(x, SH - 3 - h, w, 1, b); }
      const sirka = (y) => { const p = y / 44, patro = (p * 5) % 1; return Math.max(0, 1 + p * 13 * (0.72 + 0.42 * patro)); }, svetla = [];
      for (let y = 0; y < 45; y++) {
        const w = Math.round(sirka(y)), Y = 9 + y, spodek = sirka(y + 1) < sirka(y) - 1;
        B(cx - w - 1, Y, 2 * w + 2, 1, '#16301f');
        for (let x = -w; x < w; x++) { const n = r(), sv = x < -w * 0.25; B(cx + x, Y, 1, 1, spodek ? (n < 0.55 ? '#e6eef4' : '#2c6a3c') : n < 0.09 ? '#dfe9ee' : n < 0.4 ? (sv ? '#3f8a4c' : '#24583a') : sv ? '#347a44' : '#1e4c32'); }
        if (y > 3 && y % 4 === 1) for (let x = -w + 2 + (y % 8 > 3 ? 2 : 0); x < w - 1; x += 5) svetla.push([cx + x, Y]);
      }
      svetla.forEach(([x, y], i) => {
        const on = (i + faze) % 4 !== 0, col = BARVY[(i * 3) % BARVY.length];
        if (on && tma > 0) { g.globalAlpha = 0.1 + tma * 0.07; B(x - 2, y - 1, 5, 3, col, true); B(x - 1, y - 2, 3, 5, col, true); g.globalAlpha = 1; }
        g.globalAlpha = on ? 1 : 0.4; B(x, y, 2, 2, col, true); g.globalAlpha = 1;
        if (on) B(x, y, 1, 1, '#fffbe6', true);
      });
      const h = faze % 2 ? '#fff6b0' : '#ffd83a';
      for (const [x, y, w, v] of [[-1, 0, 2, 10], [-5, 4, 10, 2], [-3, 2, 6, 6]]) B(cx + x, y, w, v, x === -3 ? '#ffd83a' : h, true);
      return c;
    });
  }
  let ZARE = null;
  const zare = () => {                                                   // teplé světlo na sněhu, stupňovité jako zbytek mapy
    if (ZARE) return ZARE;
    ZARE = document.createElement('canvas'); ZARE.width = 80; ZARE.height = 80; const g = ZARE.getContext('2d');
    for (let i = 8; i > 0; i--) { g.fillStyle = 'rgba(255,190,90,0.09)'; g.beginPath(); g.arc(40, 40, i * 5, 0, 7); g.fill(); }
    return ZARE;
  };
  function kresliStromy(ctx, v, t, stromy) {
    const f = Math.max(1, 17 / (SH * v.sx)), tma = Math.min(4, Math.round(v.night * 4)), z = zare();   // zdálky aspoň 17 bodů, ať jsou stromy k nalezení
    stromy.forEach((S, i) => {
      if (!v.vis(S.p[0], S.p[1], 120)) return;
      const w = SW * f, h = SH * f, X = v.ox + S.p[0] * v.sx, Y = v.oy + S.p[1] * v.sx;
      if (v.night > 0.15) { const q = 150 * f * v.sx; ctx.globalAlpha = Math.min(1, v.night) * (0.85 + 0.15 * Math.sin(t * 2 + i)); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(z, X - q / 2, Y - q / 4, q, q / 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      const im = strom((Math.floor(t * 1.6) + i) % 4, tma);
      if (f > 1.01) ctx.drawImage(im, Math.round(X - w * v.sx / 2), Math.round(Y - (h - 2 * f) * v.sx), Math.round(w * v.sx), Math.round(h * v.sx));
      else Izo.drawBehind(im, S.p[0] - w / 2, S.p[1] - h + 3, w, h, S.x, S.y, S.z, v);
    });
  }

  // ---------- postavičky z přáníčka: ?postavy=lat,lon v odkazu (nastroje/prani.mjs), dva dospělí a dvě děti mávají ----------
  const RODINA = [
    { c: '#2f5fa8', sala: '#1f2f58', cepice: '#26345a', vlasy: '#5a3a22', nohy: '#2c3040' },
    { c: '#c8302a', sala: '#7a1c3a', cepice: '#e0629a', vlasy: '#8a5a2c', nohy: '#3a2c44', dlouhe: true },
    { c: '#2f9a4a', sala: '#1f6a34', cepice: '#ffb52e', vlasy: '#6a4426', nohy: '#2f4a7a', dite: 0 },
    { c: '#f08a24', sala: '#b04a14', cepice: '#2f7fd0', vlasy: '#a8743a', nohy: '#4a3a2c', dite: 2 },
  ], PW = 15, PH = 25;
  function postavicka(k, mava, tma) {
    return zeSkladu(`p${k}|${mava}|${tma}`, () => {
      const o = RODINA[k], g = Array.from({ length: PH }, () => Array(PW).fill(null)), d = o.dite === undefined ? 0 : 5 + o.dite, y0 = 2 + d, R = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
      const pas = d ? 15 + Math.ceil(o.dite / 2) : 14, bota = PH - 2, KUZE = '#f0bf98';
      R(6, y0 - 1, 3, 1, '#ffffff'); R(5, y0, 5, 2, o.cepice); R(5, y0 + 2, 5, 1, '#ffffff');       // čepice s bambulí
      R(5, y0 + 3, 5, 4, KUZE); g[y0 + 4][6] = g[y0 + 4][8] = '#2a1c18'; g[y0 + 6][7] = '#c04a3a'; g[y0 + 5][5] = g[y0 + 5][9] = '#ee9a80';
      if (o.dlouhe) { R(4, y0 + 2, 1, 7, o.vlasy); R(10, y0 + 2, 1, 7, o.vlasy); } else { g[y0 + 3][5] = g[y0 + 3][9] = o.vlasy; }
      const tr = y0 + 8; R(4, tr, 7, pas + 3 - tr, o.c); R(5, y0 + 7, 5, 2, o.sala); R(8, y0 + 9, 2, 2, o.sala);
      if (o.dlouhe) R(4, pas + 3, 7, 2, o.c);
      R(5, pas + (o.dlouhe ? 5 : 3), 2, bota - pas - 3, o.nohy); R(8, pas + (o.dlouhe ? 5 : 3), 2, bota - pas - 3, o.nohy); R(4, bota, 3, 1, '#241c1c'); R(8, bota, 3, 1, '#241c1c');
      R(3, tr + 1, 1, 4, o.c); R(3, tr + 5, 1, 1, o.sala);
      if (mava) { R(11, tr, 1, 2, o.c); R(12, tr - 3, 1, 4, o.c); R(mava === 1 ? 12 : 13, tr - 5, 1, 2, o.sala); } else { R(11, tr + 1, 1, 4, o.c); R(11, tr + 5, 1, 1, o.sala); }
      const c = document.createElement('canvas'); c.width = PW; c.height = PH; const q = c.getContext('2d'), tm = 1 - tma * 0.07;
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        const b = g[y][x]; if (b) { q.fillStyle = `rgb(${rgb(b).map((v) => Math.round(v * tm))})`; q.fillRect(x, y, 1, 1); continue; }
        if (g[y][x - 1] || g[y][x + 1] || g[y - 1]?.[x] || g[y + 1]?.[x]) { q.fillStyle = 'rgba(24,20,30,0.9)'; q.fillRect(x, y, 1, 1); }
      }
      return c;
    });
  }
  function kresliPostavy(ctx, v, t, P) {
    const f = 0.95, w = PW * f, h = PH * f, tma = Math.min(4, Math.round(v.night * 4));   // 1 bod kresby = 1 bod mapy, asi dvakrát větší než chodci, ať je poznat
    if (v.sx < 0.5 || !v.vis(P.p[0], P.p[1], 120)) return;
    const X = v.ox + P.p[0] * v.sx, Y = v.oy + P.p[1] * v.sx;
    if (v.night > 0.15) { const q = 90 * v.sx; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, v.night); ctx.drawImage(zare(), X - q / 2, Y - q / 4, q, q / 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    [[0, -22, 0], [1, 22, 0], [2, -7, 2], [3, 8, 3]].forEach(([k, dx, dy]) => {
      const m = Math.floor(t * 2.5 + k * 1.7), mava = (Math.floor(t / 3) + k) % 4 < 2 || k === 1 ? 1 + m % 2 : 0;
      ctx.fillStyle = 'rgba(16,20,40,0.28)'; ctx.beginPath(); ctx.ellipse(X + dx * v.sx, Y + dy * v.sx, 5 * v.sx, 2 * v.sx, 0, 0, 7); ctx.fill();
      ctx.drawImage(postavicka(k, mava, tma), Math.round(X + (dx - w / 2) * v.sx), Math.round(Y + (dy - h + 1.5) * v.sx), Math.round(w * v.sx), Math.round(h * v.sx));
    });
  }

  // ---------- vyzdobená auta ----------
  const RA = 10, AUTA = new WeakMap(), PODIL = 0.35;
  let vyzd = 0;
  function ozdoba(druh, dodavka, k, faze) {
    return zeSkladu(`a${druh}|${dodavka}|${k}|${faze}`, () => {
      const D = [], st = dodavka ? 2.4 : 1.5, l = dodavka ? 2.6 : 2.0, w = dodavka ? 1.0 : 0.88, sv = (i) => BARVY[(i + faze) % BARVY.length];
      if (druh === 0) {                                                  // stromeček na střeše, špičkou dozadu
        for (const [s, q, c] of [[0.95, 0.95, '#2f7a42'], [0.35, 0.78, '#286b3a'], [-0.25, 0.6, '#2f7a42'], [-0.8, 0.4, '#286b3a'], [-1.25, 0.2, '#2f7a42']]) D.push(K(s, 0, st + 0.12 + q * 0.3, 0.6, q, q * 0.6, c));
        D.push(K(1.4, 0, st + 0.38, 0.36, 0.16, 0.16, '#6a4428'), K(0.6, 0, st + 0.42, 0.1, 1.0, 0.66, '#d8c9a0'), K(-0.5, 0, st + 0.3, 0.1, 0.66, 0.46, '#d8c9a0'));
      } else if (druh === 1) {                                           // světýlka po obvodu a věnec vpředu
        const N = 7; for (let i = 0; i < N; i++) for (const z of [-1, 1]) D.push(K(-l + 0.2 + i * (2 * l - 0.4) / (N - 1), z * w, 0.95, 0.24, 0.12, 0.24, sv(i + (z > 0 ? 2 : 0)), 0, true));
        for (const z of [-1, 0, 1]) { D.push(K(-l * 0.45, z * w * 0.8, st + 0.08, 0.22, 0.22, 0.2, sv(z + 3), 0, true), K(l * 0.18, z * w * 0.8, st + 0.08, 0.22, 0.22, 0.2, sv(z + 5), 0, true)); }
        D.push(K(l + 0.1, 0, 0.62, 0.12, 0.6, 0.5, '#2f7a42'), K(l + 0.16, 0, 0.62, 0.12, 0.24, 0.2, '#d42a22'));
      } else {                                                           // parohy a červený nos
        for (const z of [-1, 1]) D.push(K(0.2, z * w * 0.75, st + 0.42, 0.14, 0.14, 0.8, '#a9793f'), K(0.2, z * w * 1.05, st + 0.6, 0.14, 0.42, 0.14, '#a9793f'), K(0.2, z * w * 0.5, st + 0.76, 0.14, 0.34, 0.14, '#a9793f'));
        D.push(K(l + 0.14, 0, 0.62, 0.3, 0.42, 0.4, '#ff2a1a', 0, true));
      }
      return kresba(D, k, RA, druh !== 1);
    });
  }
  function kresliAuta(ctx, v, t) {
    if (v.sx < 0.3) return;                                              // menší než pár bodů
    const M = Izo.getCam().mpp * RA, faze = Math.floor(t * 2.5) % 5;     // M = obrázkových bodů kresby na bod mapy
    for (const a of Izo.auta()) {
      if (a.typ !== 'car' && a.typ !== 'van') continue;
      let d = AUTA.get(a.id); if (d === undefined) AUTA.set(a.id, d = Math.random() < PODIL ? vyzd++ % 3 : -1);
      if (d < 0) continue;
      const q = ozdoba(d, a.typ === 'van', smer(Math.atan2(a.fy, a.fx)), d === 1 ? faze : 0), [ix, iy] = Izo.toImg(a.x, a.y, a.z);
      Izo.drawBehind(q.c, ix + q.x0 / M, iy + q.y0 / M, q.c.width / M, q.c.height / M, a.x, a.y, a.z, v);
    }
  }

  // ---------- Santa ----------
  const VYSKA = 75, RADY = [2.5, 4.9, 7.3, 9.7], SANE = 12.6, TXT = 'Santa Claus · veze dárky';
  const letS = (ms, T) => { const s = (ms / 1000) % OKNO; return s > LET ? null : s / LET * T.delka; };
  let T = null, Tn = -1, sleduj = false, stred = null, nad = false;
  const $ = (id) => document.getElementById(id);
  function konecSledovani() { if (!sleduj) return; sleduj = false; if ($('followTxt').textContent === TXT) $('follow').hidden = true; }
  function kresliSantu(ctx, v, t, meze, stromy) {
    const n = Math.floor(Date.now() / 1000 / OKNO); if (n !== Tn) { Tn = n; T = trasa(n, meze, stromy); }
    const s0 = letS(Date.now(), T); stred = null;
    if (s0 === null) { konecSledovani(); return; }
    const zakl = 1 / Izo.getCam().mpp * v.sx, m = Math.max(6.5, Math.min(44, zakl * 1.7)), Q = m / zakl;   // m = bodů obrazovky na metr modelu; zdálky zvětšený
    const misto = (zpet, bok = 0) => {
      const p = naTrase(T, s0 - zpet * Q), x = p.x - Math.sin(p.u) * bok * Q, y = p.y + Math.cos(p.u) * bok * Q, h = VYSKA + Math.sin(t * 1.3 - zpet * 0.25) * 0.35 * Q, g = zem(x, y), i = Izo.toImg(x, y, g + h);
      return { x, y, g, u: p.u, X: v.ox + i[0] * v.sx, Y: v.oy + i[1] * v.sx };
    };
    const S = misto(SANE), al = Math.max(0, Math.min(1, s0 / 250, (T.delka - s0 + SANE * Q) / 250));
    if (sleduj) { if ($('followTxt').textContent !== TXT || $('follow').hidden) sleduj = false; else { const i = Izo.toImg(S.x, S.y, S.g + VYSKA); Izo.panTo(i[0], i[1], undefined, false); } }
    if (S.X < -500 || S.Y < -500 || S.X > v.cw + 500 || S.Y > v.ch + 700) return;
    stred = [S.X, S.Y - m, 6 * m];
    ctx.globalAlpha = al * 0.2; ctx.fillStyle = '#101828';                // stíny na zemi
    for (const [z, b, r] of [[0, 0, 0.9], ...RADY.flatMap((q) => [[q, 0.6, 0.9], [q, -0.6, 0.9]]), [SANE, 0, 1.7]]) { const p = misto(z, b), i = Izo.toImg(p.x, p.y, p.g); ctx.beginPath(); ctx.ellipse(v.ox + i[0] * v.sx, v.oy + i[1] * v.sx, r * m, r * m * 0.5, 0, 0, 7); ctx.fill(); }
    const N = v.eco ? 60 : 160, zn = Math.floor(t * (N / 5));                  // zlatá stopa: jiskry zůstávají na místě a padají
    for (let k = 0; k < N; k++) {
      const i = zn - k, r = los(i), vek = (t * (N / 5) - i) / N, p = misto(SANE + 1.2 + vek * vek * 26, (r() - 0.5) * 1.6), q = Math.max(1, Math.round((r() * 0.17 + 0.13) * m * (1 - vek * 0.6)));
      if (r() < 0.25 && zn % 3 === 0) continue;                          // třpyt
      ctx.globalAlpha = al * (1 - vek) * 0.95; ctx.fillStyle = r() < 0.6 ? '#ffd84a' : r() < 0.6 ? '#fff6cf' : '#ffa93a';
      ctx.fillRect(Math.round(p.X + (r() - 0.5) * m), Math.round(p.Y + (vek * 3.2 + r() * 0.8) * m), q, q);
    }
    ctx.globalAlpha = al;
    const kon = [[0, 0], ...RADY.flatMap((q) => [[q, 0.62], [q, -0.62]])].map(([z, b], i) => ({ ...misto(z, b), i }));
    const cum = (p, s, h) => { const i = Izo.toImg(p.x + Math.cos(p.u) * s * Q, p.y + Math.sin(p.u) * s * Q, 0), o = Izo.toImg(p.x, p.y, 0), H = Izo.toImg(0, 0, 1)[1] - Izo.toImg(0, 0, 0)[1]; return [p.X + (i[0] - o[0]) * v.sx, p.Y + (i[1] - o[1]) * v.sx + H * h * Q * v.sx]; };
    const oprate = () => { ctx.strokeStyle = '#8a1d16'; ctx.lineWidth = Math.max(1, m * 0.07); ctx.beginPath(); for (const b of [0.62, -0.62]) { ctx.moveTo(...cum({ ...misto(SANE, b) }, 1.2, 1.5)); for (let i = RADY.length - 1; i >= 0; i--) ctx.lineTo(...cum(misto(RADY[i], b), 0.2, 1.5)); ctx.lineTo(...cum(kon[0], 0.2, 1.5)); } ctx.stroke(); };
    const kv = (q, X, Y) => { const f = m / RS; ctx.drawImage(q.c, Math.round(X + q.x0 * f), Math.round(Y + q.y0 * f), Math.round(q.c.width * f), Math.round(q.c.height * f)); };
    const veci = [{ d: S.x + S.y, f: () => kv(sane(smer(S.u), Math.floor(t * 2.5) % 2), S.X, S.Y) }, ...kon.map((p) => ({ d: p.x + p.y, f: () => kv(sob(smer(p.u), (Math.floor(t * 9) + p.i * 3) % 4, p.i === 0), p.X, p.Y) }))].sort((a, b) => b.d - a.d);   // vzdálenější (k severovýchodu) dřív
    oprate(); for (const q of veci) q.f();
    const [nx, ny] = cum(kon[0], 1.45, 1.94), pul = 0.75 + 0.25 * Math.sin(t * 5);   // Rudolfův nos
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ff3a20';
    for (const [r, a] of [[1.5, 0.12], [0.9, 0.2], [0.45, 0.4]]) { ctx.globalAlpha = al * a * pul * (0.35 + 0.65 * v.night); ctx.beginPath(); ctx.arc(nx, ny, r * m, 0, 7); ctx.fill(); }
  }
  let meze = null;
  const zem = (x, y) => Izo.gz(Math.max(meze[0], Math.min(meze[2], x)), Math.max(meze[1], Math.min(meze[3], y)));   // za okrajem mapy výška jejího kraje

  window.IzoSanta = { dnesPraha, jeSanta, jeVyzdoba, trasa, naTrase, letS, OKNO, LET };   // pro testy
  Izo.registerPlugin(ID, {
    onInit() {
      const stromy = (Izo.getPluginData(ID)?.stromy || []).map(([x, y]) => { const z = Izo.gz(x, y); return { x, y, z, p: Izo.toImg(x, y, z) }; }), body = stromy.map((s) => [s.x, s.y]);
      meze = Izo.meze();
      const od = (new URLSearchParams(location.search).get('postavy') || '').split(',').map(Number); let postavy = null;
      if (od.length === 2 && od.every(Number.isFinite)) { const [x, y] = Izo.latLonToWorld(od[0], od[1]); if (x > meze[0] && x < meze[2] && y > meze[1] && y < meze[3]) postavy = { p: Izo.toImg(x, y, Izo.gz(x, y)) }; }
      let md = dnesPraha(Date.now()), kdy = 0;
      const den = () => { if (performance.now() - kdy > 5000) { kdy = performance.now(); md = dnesPraha(Date.now()); } return md; };   // stránka otevřená přes půlnoc
      Izo.onFrame((ctx, v, t) => { if (!v.snowy || !jeVyzdoba(den())) return; if ($('l-traffic').checked) kresliAuta(ctx, v, t); kresliStromy(ctx, v, t, stromy); if (postavy) kresliPostavy(ctx, v, t, postavy); }, { layer: 'world' });
      Izo.onFrame((ctx, v, t) => { if (!v.snowy || !jeSanta(den())) { stred = null; konecSledovani(); return; } kresliSantu(ctx, v, t, meze, body); }, { layer: 'sky' });
      Izo.getLib?.('postavicky')?.nahlas?.({                               // průvodce „Kdo tu žije“: rozsvícené stromy (jen v zimním zobrazení a v sezóně)
        id: ID, jeTu: (v) => v.snowy && jeVyzdoba(den()), stav: () => (jeVyzdoba(den()) ? 'Je vidět v zimním zobrazení' : null), env: () => (jeVyzdoba(den()) ? { season: 'winter' } : null),
        kde: () => stromy.map((s) => ({ x: s.x, y: s.y, h: 2, nad: 12 })), kresba: () => strom(0, 0),
      });
      const uSanty = (x, y) => stred && Math.hypot(x - stred[0], y - stred[1]) < Math.max(40, stred[2]);
      Izo.onMapClick((e) => {
        if (!uSanty(e.screenX, e.screenY)) return false;
        if (sleduj) { $('followStop').click(); return true; }
        if (!$('follow').hidden) $('followStop').click();                // sledované letadlo nebo spoj pustit
        $('followTxt').textContent = TXT; $('follow').hidden = false; sleduj = true; return true;
      }, { priority: 5 });
      $('followStop').addEventListener('click', () => { sleduj = false; });
      $('osd').addEventListener('pointermove', (e) => {
        const r = $('osd').getBoundingClientRect(), ted = !!uSanty(e.clientX - r.left, e.clientY - r.top);
        if (ted !== nad) { nad = ted; Izo.setCursor(ted ? 'pointer' : ''); }
        if (sleduj && e.buttons) konecSledovani();                       // tažení mapy sledování ukončí
      });
    },
  });
})();
