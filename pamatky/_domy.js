// Pomůcky pro modely běžných domů (rodinné domy, prodejny, úřady). Použití: import { domy } from './_domy.js'; const D = domy(M, K);
// Strany: 'J' (t = konst., jih), 'S', 'Z', 'V'; u = poloha podél strany (s u J a S, t u Z a V); h = výška nad podlahou přízemí.
export function domy(M, K) {
  const D = { DNO: -2.6 };
  // rám se s = k východu, t = k severu; počátek ve výšce h = průměr terénu mapy v rozích (podlaha přízemí)
  D.ram = (rohy, dh = 0.1) => {
    const F = K.ramec(M.ram.x, M.ram.y, M.g, M.ram.a + (Math.cos(M.ram.a) < 0 ? Math.PI : 0));
    const v = rohy.map(([s, t]) => K.vyskaF(F, s, t)), pr = v.reduce((a, b) => a + b, 0) / v.length;
    return F.sub(0, 0, 0, (pr + Math.max(...v)) / 2 + dh);
  };
  D.bod = (str, poz, u, h, k = 0) => str === 'J' ? [u, poz - k, h] : str === 'S' ? [u, poz + k, h] : str === 'Z' ? [poz - k, u, h] : [poz + k, u, h];
  D.obdl = (F, str, poz, u0, u1, h0, h1, k, col, aw) => K.quad('X', F, D.bod(str, poz, u0, h0, k), D.bod(str, poz, u1, h0, k), D.bod(str, poz, u1, h1, k), D.bod(str, poz, u0, h1, k), col, aw);
  // okno: u = střed, w × v; o.ram, o.r (šířka rámu), o.sklo, o.delS / o.delV (počet polí), o.lem (šambrána), o.sviti, o.okenice (barva)
  D.okno = (F, str, poz, u, h0, w, v, o = {}) => {
    const r = o.r ?? 0.1, a = u - w / 2, b = u + w / 2, h1 = h0 + v, sv = o.sviti ?? (K.hash(M.ram.x + u * 3.1, h0 + poz * 1.7) < 0.45 ? 0.55 : 0);
    if (o.lem) D.obdl(F, str, poz, a - (o.lemS ?? 0.18), b + (o.lemS ?? 0.18), h0 - (o.lemS ?? 0.18), h1 + (o.lemS ?? 0.18), 0.03, o.lem);
    D.obdl(F, str, poz, a, b, h0, h1, 0.05, o.ram || '#f2efe8');
    const n = o.delS ?? Math.max(1, Math.round(w / 0.75)), m = o.delV ?? 1, sw = (w - r * (n + 1)) / n, sh = (v - r * (m + 1)) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const x = a + r + i * (sw + r), y = h0 + r + j * (sh + r);
      D.obdl(F, str, poz, x, x + sw, y, y + sh, 0.07, o.sklo || '#34424d', [sv, 1, 0, 0]);
    }
    if (o.okenice) for (const [p, q] of [[a - 0.5, a - 0.04], [b + 0.04, b + 0.5]]) D.obdl(F, str, poz, p, q, h0, h1, 0.09, o.okenice);
  };
  D.okna = (F, str, poz, us, h0, w, v, o) => us.forEach((u) => D.okno(F, str, poz, u, h0, w, v, o));
  // kvádr zdiva se soklem
  D.hmota = (F, s0, s1, t0, t1, h1, col, o = {}) => {
    K.box(F, s0, s1, t0, t1, D.DNO, h1, col, { top: o.top });
    if (o.sokl) K.box(F, s0 - 0.05, s1 + 0.05, t0 - 0.05, t1 + 0.05, D.DNO, o.soklH ?? 0.4, o.sokl);
  };
  // rovina střechy: h(t) po lomené čáře [[t, h], ...]
  D.lom = (body) => (t) => { for (let i = 0; i + 1 < body.length; i++) if (t <= body[i + 1][0] || i + 2 === body.length) { const [a, p] = body[i], [b, q] = body[i + 1]; return p + (q - p) * (t - a) / (b - a); } };
  // střecha libovolného příčného řezu: rez = [[t, h], ...] od jihu k severu (spodní líc krytiny) nad s0..s1; zdi štítů do řezu;
  // o.valbaZ / o.valbaV = [výška začátku polovalby, odsazení hřebene]; o.presah (přes štít), o.tl, o.lem (barva hran), o.zed, o.osa 't'
  D.strecha = (F0, s0, s1, rez, col, o = {}) => {
    const F = o.osa === 't' ? F0.sub(0, 0, Math.PI / 2) : F0, p = o.presah ?? 0.45, tl = o.tl ?? 0.16, S0 = s0 - p, S1 = s1 + p;
    const ih = rez.reduce((b, q, i) => (q[1] > rez[b][1] ? i : b), 0), top = rez[ih][1], lem = o.lem || K.sv(col, 0.75), hf = D.lom(rez);
    const dno = Math.min(...rez.map((q) => q[1])), aw = [1, F.P(0, 0, top + tl)[1], F.P(0, 0, dno)[1], 0];
    const konec = (S, z, val) => {                                                  // hrana střechy na konci: s podle výšky
      if (!val) return () => S;
      const [hc, ods] = val; return (h) => h <= hc ? S : S + z * (ods + p) * (h - hc) / (top - hc);
    };
    const e0 = konec(S0, 1, o.valbaZ), e1 = konec(S1, -1, o.valbaV);
    const body = [];                                                              // řez doplněný o body, kde začíná polovalba
    for (let i = 0; i < rez.length; i++) {
      body.push(rez[i]);
      if (i + 1 < rez.length) {
        const [a, b] = [rez[i], rez[i + 1]], m = [o.valbaZ, o.valbaV].filter(Boolean).map((q) => q[0]).filter((h) => (h - a[1]) * (h - b[1]) < 0)
          .map((h) => [a[0] + (b[0] - a[0]) * (h - a[1]) / (b[1] - a[1]), h]).sort((x, y) => x[0] - y[0]);
        body.push(...m);
      }
    }
    for (let i = 0; i + 1 < body.length; i++) {
      const [ta, ha] = body[i], [tb, hb] = body[i + 1];
      K.quad('R', F, [e0(ha), ta, ha + tl], [e1(ha), ta, ha + tl], [e1(hb), tb, hb + tl], [e0(hb), tb, hb + tl], col, aw);
      for (const e of [e0, e1]) K.quad('X', F, [e(ha), ta, ha - 0.06], [e(hb), tb, hb - 0.06], [e(hb), tb, hb + tl], [e(ha), ta, ha + tl], lem);
    }
    for (const q of [rez[0], rez[rez.length - 1]]) K.quad('X', F, [S0, q[0], q[1] - 0.06], [S1, q[0], q[1] - 0.06], [S1, q[0], q[1] + tl], [S0, q[0], q[1] + tl], o.zlab || lem);
    for (const [val, e] of [[o.valbaZ, e0], [o.valbaV, e1]]) if (val) {
      const c = body.filter((q) => Math.abs(q[1] - val[0]) < 1e-6);
      if (c.length === 2) K.tri('R', F, [e(val[0]), c[0][0], val[0] + tl], [e(val[0]), c[1][0], val[0] + tl], [e(top), rez[ih][0], top + tl], o.barvaValby || col, aw);
    }
    if (o.zed) for (const [s, val] of [[s0, o.valbaZ], [s1, o.valbaV]]) {            // štítová zeď pod střechou
      const w0 = o.t0 ?? rez[0][0], w1 = o.t1 ?? rez[rez.length - 1][0], hz = o.od ?? 0, C = val ? val[0] : 1e9;
      const pts = [w0, ...body.map((q) => q[0]).filter((t) => t > w0 + 0.01 && t < w1 - 0.01), w1].map((t) => [t, Math.min(hf(t), C)]);
      for (let i = 0; i + 1 < pts.length; i++) K.quad('X', F, [s, pts[i][0], hz], [s, pts[i + 1][0], hz], [s, ...pts[i + 1]], [s, ...pts[i]], o.zed);
    }
    if (o.hreben) K.tram(F, [e0(top), rez[ih][0], top + tl + 0.02], [e1(top), rez[ih][0], top + tl + 0.02], 0.26, 0.16, o.hreben);
    return (t) => hf(t) + tl;
  };
  // střešní okno v rovině hf(t), střed s, od t0 do t1
  D.stresni = (F, hf, s, w, t0, t1, o = {}) => {
    for (const [d, k, c, aw] of [[0.09, 0.06, o.ram || '#4a4a4c', undefined], [0, 0.1, o.sklo || '#aebfca', [0.25, 1, 0, 0]]])
      K.quad('X', F, [s - w / 2 - d, t0 - d, hf(t0 - d) + k], [s + w / 2 + d, t0 - d, hf(t0 - d) + k], [s + w / 2 + d, t1 + d, hf(t1 + d) + k], [s - w / 2 - d, t1 + d, hf(t1 + d) + k], c, aw);
  };
  D.komin = (F, s, t, a, b, h0, h1, col, hlava = '#8c8880') => { K.box(F, s - a / 2, s + a / 2, t - b / 2, t + b / 2, h0, h1, col); K.box(F, s - a / 2 - 0.08, s + a / 2 + 0.08, t - b / 2 - 0.08, t + b / 2 + 0.08, h1, h1 + 0.14, hlava); };
  // rovná deska ve sklonu (přístřešek, pult): výšky v rozích jih/sever
  D.pult = (F, s0, s1, t0, t1, hj, hs, tl, col, lem) => {
    const c = [[s0, t0, hj], [s1, t0, hj], [s1, t1, hs], [s0, t1, hs]], up = c.map(([a, b, h]) => [a, b, h + tl]);
    K.quad('R', F, ...up, col); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.quad('X', F, c[i], c[j], up[j], up[i], lem || K.sv(col, 0.7)); }
  };
  D.sloupky = (F, body, w, h0, h1, col) => body.forEach(([s, t]) => K.box(F, s - w / 2, s + w / 2, t - w / 2, t + w / 2, h0, h1, col));
  // plochá střecha s atikou nad polygonem P
  D.atika = (F, P, h, v, zed, strecha, lem) => {
    const A = K.ccw(P), I = K.odsad(A, -0.3); K.deska(F, I, h, strecha, { buf: 'R' });
    A.forEach((a, i) => { const j = (i + 1) % A.length; K.quad('X', F, [...a, h - 0.02], [...A[j], h - 0.02], [...A[j], h + v], [...a, h + v], zed); K.quad('X', F, [...I[i], h], [...I[j], h], [...I[j], h + v], [...I[i], h + v], K.sv(zed, 0.85)); K.quad('X', F, [...a, h + v], [...A[j], h + v], [...I[j], h + v], [...I[i], h + v], lem); });
  };
  // cimbuří podél A -> B
  D.cimburi = (F, A, B, h, v, w, mez, tl, col) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]), G = F.sub(A[0], A[1], a), n = Math.max(1, Math.round((L + mez) / (w + mez))), k = (L - w) / Math.max(1, n - 1);
    for (let i = 0; i < n; i++) K.box(G, i * k, i * k + w, 0, tl, h, h + v, col);
  };
  // písmo z hranolků na zeď (velké nápisy): mřížka 5 × 7
  const PIS = { A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', E: '11111100001000011110100001000011111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', L: '10000100001000010000100001000011111', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', K: '10001100101010011000101001001010001', M: '10001110111010110001100011000110001', P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', W: '10001100011000110101101011101110001', V: '10001100011000110001100010101000100', G: '01111100001000010011100011000101111', Z: '11111000010001000100010001000011111', '-': '00000000000000011111000000000000000' };
  D.napis = (F, str, poz, u0, h0, text, v, col, o = {}) => {
    const q = v / 7, z = o.zrcadlo ? -1 : 1; let u = u0;
    for (const ch of text) {
      const g = PIS[ch]; if (g) for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r * 5 + c] === '1') {
        let e = c; while (e + 1 < 5 && g[r * 5 + e + 1] === '1') e++;
        D.obdl(F, str, poz, u + z * c * q, u + z * (e + 1) * q, h0 + (6 - r) * q, h0 + (7 - r) * q, o.k ?? 0.12, col, o.aw); c = e;
      }
      u += z * (g ? 6 : 3) * q;
    }
  };
  return D;
}
