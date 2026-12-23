// Zámek Štiřín: barokní trojkřídlo s mansardovou střechou, řadou vikýřů a dvouramenným schodištěm do zahrady – podle večerní fotky, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-25, -16], [25, -14.6], [13, 16], [-19, 16]], 0.1), U = F.sub(0, -10.4, 2.1 * Math.PI / 180);   // U: s = východ, t = sever, osa jižního křídla
  const ZL = '#edc878', BI = '#f6eed9', STR = '#c1603f', STR2 = '#b85a3c', SOKL = '#b7ab95', RAM = '#fbf9f2', SK = '#3f4a52', MED = '#7d8a86', H = 8.3;
  const o = { ram: RAM, delS: 2, delV: 3, r: 0.09, lem: BI, lemS: 0.2, sklo: SK, sviti: undefined };
  const telo = (G, a, b, c, d) => { const P = [[a, c], [b, c], [b, d], [a, d]]; K.hranol(G, P, D.DNO, H, ZL, { vicko: false }); K.hranol(G, K.odsad(P, 0.1), D.DNO, 0.6, SOKL, { vicko: false }); K.rimsa(G, P, 3.75, 0.28, 0.12, BI); K.rimsa(G, P, H - 0.55, 0.55, 0.45, BI); };
  // --- jižní křídlo ---
  const S0 = -25.4, S1 = 25.5, T0 = -5.3, T1 = 5.2; telo(U, S0, S1, T0, T1); K.mansarda(U, S0, S1, T0, T1, H, 3.0, 1.35, 2.6, STR, { presah: 0.5, horni: STR2 });
  const osy = [-23.6, -20.4, -17.5, -14.6, -11.7, 8.3, 11.2, 14.1, 17.0, 19.9, 23.4];
  D.okna(U, 'J', T0, osy, 1.15, 1.25, 1.8, o); D.okna(U, 'J', T0, osy, 4.75, 1.3, 2.3, o);
  for (let i = 0; i + 1 < osy.length; i++) if (i !== 4) { const u = (osy[i] + osy[i + 1]) / 2; D.obdl(U, 'J', T0, u - 0.3, u + 0.3, 4.05, H - 0.55, 0.06, BI); }
  for (const u of [S0 + 0.4, S1 - 0.4]) D.obdl(U, 'J', T0, u - 0.4, u + 0.4, 0.6, H - 0.55, 0.07, BI);
  // střední rizalit se třemi oblouky a nadokenní římsou
  const c = -1.7; D.obdl(U, 'J', T0, c - 5.6, c + 5.6, 4.05, H - 0.55, 0.05, BI); K.okna(U, [c - 5.6, T0 - 0.05], [c + 5.6, T0 - 0.05], { pocet: 3, pozice: [2.7, 5.6, 8.5], sirka: 1.6, rady: [[4.1, 6.3]], oblouk: 'pul', sklo: SK, ram: ZL, ramS: 0.2, pricle: RAM, parapet: false, sviti: 0.8 }); D.okna(U, 'J', T0 - 0.05, [c - 4.9, c + 4.9], 4.75, 1.2, 2.3, o);
  // vikýře se segmentovou stříškou
  const vik = (G, u, tv, z = 0) => { const E = G.sub(u, tv, z); K.box(E, -0.85, 0.85, 0, 1.6, H + 0.75, H + 2.45, BI); D.okno(E, 'J', 0, 0, H + 0.95, 1.05, 1.3, { ram: RAM, delS: 2, delV: 2, r: 0.08, sklo: SK }); K.hranol(E, [[-1.0, -0.15], [1.0, -0.15], [1.0, 1.7], [-1.0, 1.7]], H + 2.45, H + 2.62, MED); K.profil(E, [-0.95, -0.1], [0.95, -0.1], [[0, H + 2.6], [0.45, H + 2.85], [0.95, H + 2.95], [1.45, H + 2.85], [1.9, H + 2.6]], -1.6, MED); };
  for (const u of [-21.6, -15.8, -10.2, -4.6, 1.2, 6.9, 12.6, 21.2]) vik(U, u, T0 + 0.1); vik(U, S0 + 0.1, 0, -Math.PI / 2); vik(U, S1 - 0.1, 0, Math.PI / 2);
  D.okna(U, 'Z', S0, [-2.6, 2.4], 4.75, 1.3, 2.3, o); D.okna(U, 'Z', S0, [-2.6, 2.4], 1.15, 1.25, 1.8, o); D.okna(U, 'V', S1, [-2.6, 2.4], 4.75, 1.3, 2.3, o); D.okna(U, 'V', S1, [-2.6, 2.4], 1.15, 1.25, 1.8, o);
  // dvouramenné schodiště s balustrádou a terasou před hlavním sálem
  const tz = T0 - 3.0; K.box(U, c - 4.6, c + 4.6, tz, T0, D.DNO, 3.85, BI, { top: '#d7ccb6' }); K.okna(U, [c - 4.6, tz], [c + 4.6, tz], { pocet: 1, sirka: 3.4, rady: [[0.1, 1.2]], oblouk: 'pul', sklo: '#4a4036', ram: ZL, ramS: 0.3, parapet: false, sviti: 1 });
  K.balustrada(U, [c - 4.6, tz + 0.15], [c + 4.6, tz + 0.15], 3.85, 0.95, BI, { krok: 0.5 });
  for (const z of [-1, 1]) {
    const n = 14; for (let i = 0; i < n; i++) { const u0 = 4.6 + i * 0.52, h = 3.85 * (1 - (i + 1) / (n + 1)), od = 0.09 * i * i / 14, a = c + z * u0, b = c + z * (u0 + 0.52); K.box(U, Math.min(a, b), Math.max(a, b), tz - od, tz + 2.2 - od, D.DNO, h, '#dccfb6'); K.box(U, Math.min(a, b), Math.max(a, b), tz - od - 0.1, tz - od + 0.15, D.DNO, h + 0.95, BI); K.box(U, Math.min(a, b), Math.max(a, b), tz + 2.1 - od, tz + 2.3 - od, D.DNO, h + 0.95, BI); }
    const e = c + z * (4.6 + n * 0.52 + 0.2); K.box(U, e - 0.35, e + 0.35, tz - 1.6, tz - 0.9, D.DNO, 1.5, BI); K.koule(U, e, tz - 1.25, 1.5, 0.3, BI);
  }
  // --- západní a východní křídlo ke dvoru ---
  const kr = (a, b, t1) => { const G = F.sub((a + b) / 2, 0), h = (b - a) / 2; telo(G, -h, h, -6.5, t1); K.mansarda(G, -h, h, -6.5, t1, H, 2.6, 1.15, 1.7, STR, { presah: 0.45, horni: STR2, hornio: { osa: 't' } });
    for (let t = -2.4; t < t1 - 1; t += 3.1) for (const [s, p] of [['Z', -h], ['V', h]]) { D.okno(G, s, p, t, 4.75, 1.25, 2.2, o); D.okno(G, s, p, t, 1.15, 1.2, 1.7, o); } D.okna(G, 'S', t1, [-1.8, 1.8], 4.75, 1.25, 2.2, o); D.okna(G, 'S', t1, [-1.8, 1.8], 1.15, 1.2, 1.7, o); return G; };
  const GZ = kr(-20.1, -12.3, 16.4); kr(6.2, 14.2, 16.4); for (const t of [1, 8]) vik(GZ, -3.8, t, -Math.PI / 2); D.komin(GZ, 0.4, 7.4, 1.0, 1.4, 11.8, 14.4, '#e4d8bf');
  // sál vystupující do dvora
  const Q = [[-8.1, -6], [1.9, -6], [1.9, -1.8], [-0.6, 0.9], [-5.8, 0.9], [-8.1, -1.5]]; K.hranol(F, Q, D.DNO, H + 0.4, ZL, { vicko: false }); K.rimsa(F, Q, H - 0.15, 0.55, 0.4, BI);
  const A = K.odsad(K.ccw(Q), 0.45), top = [[-6.0, -6.4], [-0.2, -6.4], [-3.1, -4.4]]; for (let i = 0; i < A.length; i++) { const p = A[i], q = A[(i + 1) % A.length]; if (p[1] < -5.9 && q[1] < -5.9) continue; K.tri('R', F, [...p, H + 0.4], [...q, H + 0.4], [-3.1, -5.0, 13.3], STR); }
  D.okna(F, 'S', 0.9, [-3.2], 4.6, 1.5, 2.6, o); K.box(F, -5.6, -0.8, 0.9, 3.6, D.DNO, 3.9, BI, { top: '#d7ccb6' }); K.balustrada(F, [-5.5, 3.5], [-0.9, 3.5], 3.9, 0.9, BI, { krok: 0.5 }); D.obdl(F, 'S', 3.6, -4.2, -2.2, 0.1, 3.0, 0.05, '#5a4636');
  // nízké přístavky u západního a východního křídla
  K.box(F, -24.6, -20.1, -4.9, 16.4, D.DNO, 3.6, BI, { top: '#a7aaa6' }); D.okna(F, 'Z', -24.6, [-2.6, 0.8, 4.2, 7.6, 11.0, 14.4], 0.6, 2.2, 2.5, { ram: RAM, delS: 2, delV: 2, sklo: SK, sviti: 0.6 }); K.box(F, 14.2, 18.8, -4.6, 6.3, D.DNO, 6.4, ZL); D.pult(F.sub(0, 0, -Math.PI / 2), -6.6, 4.8, 14.1, 19.2, 8.2, 6.4, 0.14, STR); D.okna(F, 'V', 18.8, [-2, 1.4, 4.6], 3.8, 1.1, 1.7, o);
}
