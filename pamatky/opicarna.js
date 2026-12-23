// Opičárna (novogotický pavilon u zámku Kamenice): osmiboká věž s hrotitými okny a cimbuřím, domek se stupňovitým štítem, zeď s branou – podle fotek a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-3, -5], [6, 1]], 0), Z0 = -4.2;                             // s = východ-jihovýchod, t = sever-severovýchod (k silnici)
  const ZED = '#e0c78f', RIM = '#c9ac72', SOKL = '#8f8878', PRK = '#6a5242', SKLO = '#33302e', KAM = '#9a8a78', STR = '#4b4644';
  // --- věž ---
  const cs = -3.3, ct = 1.9, R = 3.35, G = F.sub(cs, ct), n = 8, v = (r, i) => [Math.cos((i + 0.5) * Math.PI / 4) * r, Math.sin((i + 0.5) * Math.PI / 4) * r];
  const O = (r) => Array.from({ length: n }, (_, i) => v(r, i));
  K.hranol(G, O(R + 0.18), Z0, -0.3, SOKL, { vicko: SOKL }); K.hranol(G, O(R), -0.4, 8.35, ZED, { vicko: '#5d5852' });
  K.rimsa(G, O(R), 3.55, 0.32, 0.2, RIM, { top: '#8a8272' }); K.rimsa(G, O(R), 7.9, 0.4, 0.22, RIM);
  for (let i = 0; i < n; i++) {
    const A = v(R, i), B = v(R, (i + 1) % n), L = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]);
    K.okna(G, A, B, { pocet: 1, sirka: 1.25, rady: [[4.35, 6.0]], oblouk: 'lom', sklo: i % 3 === 1 ? SKLO : PRK, ram: RIM, ramS: 0.13, pricle: '#8d7a62', sviti: 0 });
    K.okna(G, A, B, { pocet: 1, sirka: 0.55, rady: [[0.7, 2.7]], sklo: SKLO, ram: RIM, ramS: 0.1, sviti: 0 });
    const E = G.sub(A[0], A[1], a); for (let k = 0; k < 7; k++) K.box(E, 0.2 + k * 0.36, 0.38 + k * 0.36, -0.14, 0, 3.22, 3.56, RIM);      // obloučkový vlys
    for (let k = 0; k < 3; k++) K.box(E, L * (k + 0.5) / 3 - 0.27, L * (k + 0.5) / 3 + 0.27, -0.12, 0.28, 8.3, 8.85, ZED);                   // cimbuří
    const H = G.sub(A[0], A[1], a - Math.PI / 8); K.box(H, -0.2, 0.2, -0.16, 0.24, -0.3, 9.25, RIM);                                          // nárožní lizény zakončené pilířkem
  }
  // --- domek ---
  const s0 = -0.6, s1 = 6.6, t0 = -0.1, t1 = 5.0, h = 5.3;
  K.box(F, s0, s1, t0, t1, -0.3, h, ZED, { top: STR }); K.box(F, s0, s1 + 0.12, t0 - 0.1, t1 + 0.12, Z0, -0.3, SOKL);
  const P = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]]; K.rimsa(F, P, 3.55, 0.28, 0.14, RIM);
  K.sedlo(F, s0 + 0.5, s1 - 0.2, t0 + 0.2, t1 - 0.2, h, 1.3, STR, { presah: 0.1, stit: ZED });
  K.stit(F, [s1, t0], [s1, t1], h, 1.75, ZED, 'stupne', { n: 5, tl: 0.35, od: -0.3, lem: RIM });
  for (const t of [t0 + 0.2, t1 - 0.2]) K.box(F, s1 - 0.35, s1 + 0.15, t - 0.28, t + 0.28, h - 0.2, h + 0.75, RIM);
  D.okna(F, 'V', s1, [2.05, 2.85], 4.25, 0.5, 1.1, { ram: RIM, sklo: SKLO, delS: 1, sviti: 0 });
  for (const [str, poz] of [['S', t1], ['J', t0]]) { D.okna(F, str, poz, [2.0, 4.8], 0.7, 0.55, 2.0, { ram: RIM, sklo: SKLO, delS: 1, sviti: 0 }); D.okna(F, str, poz, [1.7, 2.3, 4.5, 5.1], 4.3, 0.4, 0.75, { ram: RIM, sklo: SKLO, delS: 1, sviti: 0 }); }
  D.cimburi(F, [s0 + 0.8, t1 - 0.25], [s1 - 0.6, t1 - 0.25], h, 0.45, 0.55, 0.45, 0.3, ZED); D.cimburi(F, [s0 + 0.8, t0], [s1 - 0.6, t0], h, 0.45, 0.55, 0.45, 0.3, ZED);
  // --- zeď s hrotitou bránou stoupající od věže k jihu, nahoře terasa se zábradlím ---
  const Q = F.sub(-3.0, -1.2, -Math.PI / 2 - 0.12), w = 0.45;                                                               // s = od věže k jihu
  K.box(Q, 0, 1.5, -w, w, Z0, 3.6, ZED, { top: RIM }); K.box(Q, 3.3, 4.7, -w, w, Z0, 3.6, ZED, { top: RIM }); K.box(Q, 1.4, 3.4, -w, w, 2.9, 3.6, ZED, { top: RIM });
  for (const k of [-1, 1]) K.profil(Q, k < 0 ? [1.5, -w] : [3.3, w], k < 0 ? [3.3, -w] : [1.5, w], [[0, 1.5], [0.18, 2.2], [0.5, 2.7], [0.9, 2.95], [0, 2.95]], 0.12, RIM), K.profil(Q, k < 0 ? [1.5, -w] : [3.3, w], k < 0 ? [3.3, -w] : [1.5, w], [[1.8, 1.5], [1.62, 2.2], [1.3, 2.7], [0.9, 2.95], [1.8, 2.95]], 0.12, RIM);
  K.balustrada(Q, [0.1, 0], [4.6, 0], 3.6, 0.8, '#6e5a4c', { krok: 0.45, sokl: false });
  K.profil(Q, [4.7, w], [8.6, w], [[0, Z0], [3.9, Z0], [3.9, 1.6], [0, 3.4]], 0.8, KAM, { od: -0.8 });
}
