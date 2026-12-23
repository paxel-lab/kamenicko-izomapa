// Mlýn (pekárna) Olešovice: hlavní budova je ruina bez střechy, po stranách nízká křídla s oranžovou taškou – zdi podle fotky, dnešní stav podle ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-22, -3.4], [-8, -5.4], [8, -5.5]], 0.1);   // s = jihojihovýchod, t = východoseverovýchod; 'J' = strana k louce a cestě
  const OK = '#d9a048', CER = '#bf4a34', TAS = '#cd7046', TAS2 = '#bd663c', OM = '#e4d8b6', OM2 = '#bcb39c', CIH = '#a9694c', CIH2 = '#8f5440', RAM = '#e9e4d8', RAMT = '#5c4636', SK = '#39434a', SOKL = '#8d8272';
  const A = -8.4, B = 8.9, T0 = -5.6, T1 = 5.6;
  // --- hlavní budova: ruina bez střechy, obvodové zdi s vydrolenou korunou, uvnitř zbytky stropů ---
  const TL = 0.55, ZDI = '#b9836a', PRACH = '#8d8073', hr = (z) => (u) => Math.max(...z.filter(([x]) => x <= u).slice(-1).map((q) => q[1]));
  K.box(F, A + 0.3, B - 0.3, T0 + 0.3, T1 - 0.3, D.DNO, 0.25, SOKL, { top: '#4d463d' });
  // zeď po kusech s nestejnou výškou: spodní část omítka, od hz výš okr nebo cihla
  const zed = (str, h, hz, nahore) => { const x = str === 'J' || str === 'S', u0 = x ? A : T0, u1 = x ? B : T1, n = Math.round((u1 - u0) / 0.72), w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) { const u = u0 + i * w, v = h(u + w / 2) + (K.hash(i * 1.7, u0 + u1 + (str === 'S' ? 5 : 0)) - 0.5) * 0.7, q = str === 'J' ? [u, u + w, T0, T0 + TL] : str === 'S' ? [u, u + w, T1 - TL, T1] : str === 'Z' ? [A, A + TL, u, u + w] : [B - TL, B, u, u + w];
      K.box(F, ...q, D.DNO, Math.min(v, hz), OM, { top: ZDI }); if (v > hz) K.box(F, ...q, hz, v, nahore, { top: ZDI });
      const vn = str === 'J' ? ['S', T0 + TL] : str === 'S' ? ['J', T1 - TL] : str === 'Z' ? ['V', A + TL] : ['Z', B - TL]; D.obdl(F, ...vn, u, u + w, 0.25, v, 0.02, K.hash(i, u0) < 0.7 ? CIH2 : '#9b6450'); } };
  zed('J', hr([[-99, 7.6], [-4.8, 7.1], [0.8, 6.8], [4.4, 7.2]]), 5.7, CIH); zed('S', hr([[-99, 7.9], [4.2, 7.0], [7, 6.5]]), 5.7, CIH);
  zed('Z', hr([[-99, 7.7], [-3.4, 8.3], [1.8, 7.8]]), 3.9, OK); zed('V', hr([[-99, 5.9], [-2, 5.3], [2.6, 5.7]]), 3.9, OK);
  // cihly prosvítající pod omítkou (nepravidelné plochy)
  for (const [a, b, c, d] of [[-8.4, -7.7, 0.5, 5.7], [-7.7, -5.4, 4.9, 5.7], [-6.3, -4.6, 0.6, 2.2], [-3.4, -1.0, 4.6, 5.7], [-2.8, -1.9, 1.0, 3.2], [0.8, 3.2, 5.0, 5.7], [2.0, 4.6, 0.5, 1.5], [5.2, 6.6, 4.4, 5.7], [7.9, 8.9, 0.5, 5.7]]) D.obdl(F, 'J', T0, a, b, c, d, 0.035, CIH);
  for (const [a, b, c, d] of [[-8, -5, 4.6, 5.7], [-1, 1.6, 3.6, 5.7], [5, 8.6, 0.6, 2.6]]) D.obdl(F, 'S', T1, a, b, c, d, 0.035, CIH);
  const us = [-6.2, -2.4, 1.4, 5.2], ot = { ram: RAMT, delS: 1, r: 0.09, sklo: '#22211f', lem: CIH2, lemS: 0.14, sviti: 0 };
  for (const [s, p] of [['J', T0], ['S', T1]]) { D.okna(F, s, p, us, 1.2, 1.0, 1.8, ot); D.okna(F, s, p, us, 4.3, 1.0, 1.5, ot); }
  for (const u of [-4.0, 4.0]) { D.okno(F, 'Z', A, u, 4.9, 0.7, 1.25, { ram: RAM, delS: 1, r: 0.09, sklo: '#22211f', sviti: 0 }); D.obdl(F, 'Z', A, u - 0.47, u + 0.47, 6.15, 6.55, 0.08, CER); }
  D.okno(F, 'Z', A, -4.7, 1.2, 0.9, 1.8, ot);
  // zbytky stropů: na severozápadě pod korunou zdí, na jihovýchodě o patro níž, uprostřed propadlé až dolů
  const i0 = A + TL, i1 = B - TL, j0 = T0 + TL, j1 = T1 - TL, ram = (x0, y0, h0, x1, y1, h1, w = 0.22, c = '#cfc6b4') => K.tram(F, [x0, y0, h0], [x1, y1, h1], w, w, c);
  K.box(F, i0, -4.4, j0, j1, 5.9, 6.15, PRACH); K.box(F, -4.4, -2.6, 0.6, j1, 5.9, 6.15, PRACH); K.box(F, 3.2, i1, j0, j1, 3.7, 3.95, '#7c6e60'); K.box(F, 2.4, 3.2, 1.2, j1, 3.7, 3.95, PRACH);
  K.box(F, 3.0, 3.3, 0.8, j1, 3.9, 6.6, ZDI); K.box(F, -5.8, -5.5, 0.2, j1, 6.1, 7.3, ZDI);
  for (const [x, y, r, h, c] of [[5.0, -1.6, 1.5, 0.9, '#b8633f'], [-3.4, -0.2, 1.2, 0.8, '#bdab84'], [6.8, 3.0, 1.3, 0.6, '#b0a392'], [-6.6, 3.2, 1.0, 0.6, '#b9ad9c']]) K.jehlan(F, x, y, r, 0.25, x > 0 ? 3.95 : 6.15, (x > 0 ? 3.95 : 6.15) + h, 6, c, { buf: 'X', vicko: true });
  K.jehlan(F, 0.4, -2.2, 2.4, 0.6, 0.25, 1.7, 7, '#6d6054', { buf: 'X', vicko: true }); K.jehlan(F, 1.0, 3.0, 1.6, 0.4, 0.25, 1.3, 6, '#7c7064', { buf: 'X', vicko: true });
  ram(i0, -3.0, 7.3, -4.9, -4.3, 6.3); ram(i0, -2.0, 7.2, -4.6, -2.5, 6.4); ram(-6.6, -0.9, 6.5, -4.2, -2.0, 6.6); ram(-5.4, -5.0, 6.6, -3.0, -1.0, 6.7); ram(-4.0, 0.0, 6.6, -0.4, 1.4, 5.2); ram(-6.4, 4.6, 7.4, -4.4, 0.8, 6.4); ram(-2.6, 2.4, 6.1, -0.2, -1.8, 1.2, 0.2, '#6b5a4a');
  ram(5.0, 0.9, 5.2, i1, 1.0, 5.0); ram(6.0, -1.2, 4.3, 8.0, 1.6, 5.1); ram(4.4, 2.6, 4.2, 6.0, -2.4, 4.7); ram(7.6, -4.4, 4.1, 5.0, -0.6, 4.6, 0.2, '#6b5a4a'); ram(2.6, 1.0, 4.0, 0.8, -1.6, 1.4, 0.2, '#6b5a4a');
  K.tram(F, [A + 0.15, T0 - 0.08, 0.2], [A + 0.15, T0 - 0.08, 7.0], 0.12, 0.12, '#6d4a3c');
  // --- nízká křídla: opadaná omítka, sedlová střecha z oranžové tašky ---
  const kr = (F0, s0, s1, t0, t1, h, v, konec, dz = 0) => {
    const F = F0.sub(0, 0, 0, dz);
    K.box(F, konec < 0 ? s0 : s0 - 0.75, konec < 0 ? s1 + 0.75 : s1, t0, t1, D.DNO, h, OM); K.box(F, s0 - 0.05, s1 + 0.05, t0 - 0.05, t1 + 0.05, D.DNO, 0.45, SOKL); const tm = (t0 + t1) / 2, n = Math.max(3, Math.round((s1 - s0) / 3.2));
    const q0 = 0.65 * v / ((t1 - t0) / 2); D.strecha(F, s0, s1, [[t0 - 0.65, h - q0], [tm, h + v], [t1 + 0.65, h - q0]], TAS, { presah: 0.65, zed: OM2, t0, t1, hreben: TAS2, lem: '#4c3d32' });
    for (let i = 0; i < n; i++) { const u = s0 + (i + 0.5) * (s1 - s0) / n; for (const [s, p] of [['J', t0], ['S', t1]]) { D.okno(F, s, p, u, 1.1, 1.35, 1.55, { ram: RAMT, delS: 2, delV: 2, r: 0.09, sklo: '#2e3438', sviti: 0 }); if (K.hash(u, p) < 0.6) D.obdl(F, s, p, u + 0.9, u + 1.6, 0.5, 1.6 + K.hash(p, u) * 1.6, 0.03, OM2); if (K.hash(u, p + 3) < 0.45) D.obdl(F, s, p, u - 1.1, u + 0.7, 2.95, h - 0.1, 0.03, OK); } }
    const q = konec < 0 ? s0 : s1, str = konec < 0 ? 'Z' : 'V'; for (const t of [t0 + 1.2, t1 - 1.2]) D.okno(F, str, q, t, 1.2, 0.9, 1.3, { ram: RAMT, delS: 2, r: 0.09, sklo: '#2e3438', sviti: 0 });
    for (const t of [t0 + 0.1, t1 - 0.1]) K.tram(F, [q, t, h - 1.0], [q + konec * 0.6, t, h - 0.1], 0.16, 0.16, '#4c3d32'); return tm;
  };
  const tm = kr(F, -23.8, A - 0.7, -3.5, 2.7, 4.1, 2.2, -1); kr(F, B + 0.7, 23.9, -3.9, 3.8, 3.7, 2.5, 1, Math.max(0, K.vyskaF(F, 23, -4) - 0.35));   // jihovýchodní křídlo stojí výš ve svahu
  K.box(F, -24.3, -23.7, tm - 0.9, tm + 0.9, D.DNO, 5.6, '#6e4436'); K.box(F, -24.0, -22.8, tm - 0.65, tm + 0.65, 5.4, 7.5, CIH, { top: '#5a4a42' });
  // --- zřícená kůlna z cihel před domem ---
  const Z = F.sub(-9.5, -11.2, 0, K.vyskaF(F, -9.5, -11.2)); K.box(Z, -2.6, 2.6, -1.6, 1.6, -1.5, 1.7, '#c3a878', { top: '#4a423b' }); D.obdl(Z, 'J', -1.6, -2.6, 0.2, 0, 0.9, 0.03, CIH); D.obdl(Z, 'J', -1.6, 0.6, 2.6, 0.8, 1.7, 0.03, OK);
  for (let i = 0; i < 13; i++) { const u = -2.8 + i * 0.46, r = K.hash(i, 4) - 0.5; K.tram(Z, [u, -2.0 + r * 0.5, 1.75 + K.hash(i, 9) * 0.3], [u + r, 1.9, 2.05 + K.hash(i, 2) * 0.35], 0.34, 0.09, i % 3 ? '#564a41' : '#7a5a48'); }
}
