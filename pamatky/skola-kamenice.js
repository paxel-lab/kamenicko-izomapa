// Škola Kamenice: stará budova s valbovou střechou a štítkem, novější trakt s tmavým nástavbovým patrem, tělocvična – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-33, -11.6], [2.6, -11.5], [31.3, -11.1], [31.3, 1]], 0);                               // s = východ-jihovýchod, t = sever-severovýchod
  const BEZ = '#e3dab4', CIH = '#c97a50', STR = '#b98d80', LEM = '#8d5f52', TM = '#5b5149', SV = '#e9dfd0', BET = '#cfd0cc', ATI = '#7b7f80', RAM = '#f6f5f0', HNED = '#7d3f2c', RT = '#3a4348';
  // --- stará budova ---
  const S0 = 2.7, S1 = 31.3, T0 = -11.5, T1 = 0.6, H = 10.9, P = [[S0, T0], [S1, T0], [S1, T1], [S0, T1]];
  K.hranol(F, P, D.DNO, 3.0, CIH, { vicko: false }); K.hranol(F, P, 3.0, H, BEZ, { vicko: false }); K.rimsa(F, P, 2.95, 0.22, 0.1, '#efe7cc'); K.rimsa(F, P, H - 0.45, 0.45, 0.4, '#efe7cc');
  K.valba(F, S0, S1, T0, T1, H, 5.7, STR, { presah: 0.6, valba: [5.6, 5.6] }); K.rimsa(F, P, H - 0.1, 0.14, 0.62, '#8f4a40');
  const w = { ram: RAM, delV: 2, delS: 3, r: 0.12 }, ax = [5.3, 10.0, 14.7, 19.4, 24.1, 28.7];
  D.okna(F, 'J', T0, ax, 0.75, 2.5, 1.5, w); D.okna(F, 'J', T0, ax, 4.0, 2.6, 2.2, w); D.okna(F, 'J', T0, ax, 7.6, 2.6, 2.2, w);
  D.okna(F, 'V', S1, [-8.8, -4.6], 4.0, 2.2, 2.2, w); D.okna(F, 'V', S1, [-8.8, -4.6], 7.6, 2.2, 2.2, w); D.okna(F, 'S', T1, [10.0, 19.4], 7.6, 2.0, 2.2, w); D.okna(F, 'S', T1, [10.0, 19.4], 4.0, 2.0, 2.2, w);
  const G = F.sub(19.2, 0, 0); K.sedlo(G, -3.5, 3.5, T0 - 0.35, -5.6, H, 5.0, STR, { osa: 't', presah: 0.25, stit: BEZ }); K.quad('X', G, [-3.4, T0 - 0.4, H - 0.05], [3.4, T0 - 0.4, H - 0.05], [0, T0 - 0.4, H + 4.75], [0, T0 - 0.4, H + 4.75], BEZ);   // štítek nad průčelím
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283, q = (x) => [Math.cos(x) * 0.75, T0 - 0.46, H + 1.75 + Math.sin(x) * 0.75]; K.tri('X', G, [0, T0 - 0.46, H + 1.75], q(a), q(b), RT); }
  for (const s of [9.0, 25.5]) K.box(F, s - 0.4, s + 0.4, -9.3, -8.7, H + 1.9, H + 2.8, '#6b4a42');
  D.komin(F, 24, -5.0, 1.0, 0.8, 15, 17.8, '#8d5a48');
  for (const [a, b, c, h] of [[3.1, 8.3, 3.4, 12.0], [12.4, 18.8, 4.6, 11.9], [20.2, 28.4, 4.1, 12.2]]) { K.box(F, a, b, T1 - 1, c, D.DNO, h - 0.3, BEZ); K.valba(F, a, b, T1 - 3.5, c, h - 0.3, 1.4, STR, { presah: 0.3, valba: [2, 2] }); D.okna(F, 'S', c, [(a + b) / 2], 4.2, 1.8, 2.0, w); D.okna(F, 'S', c, [(a + b) / 2], 7.8, 1.8, 2.0, w); }
  K.box(F, S1, 33.7, -7.4, 1.4, D.DNO, 3.6, BEZ, { top: '#a9acaa' });
  // --- novější trakt: dvě světlá podlaží a tmavé patro ---
  const A = -33.4, B = S0, N = 11.8; K.box(F, A, B, T0, N, D.DNO, 8.9, SV); K.box(F, A - 0.1, B, T0 - 0.55, N + 0.1, 8.7, 12.6, TM); D.atika(F, [[A - 0.1, T0 - 0.55], [B, T0 - 0.55], [B, N + 0.1], [A - 0.1, N + 0.1]], 12.7, 0.35, TM, BET, ATI);
  for (let i = 0; i < 4; i++) K.box(F, A - 0.13, B + 0.02, T0 - 0.58, T0 - 0.55, 9.3 + i * 0.9, 9.36 + i * 0.9, '#4e453e');
  const tm = { ram: RT, r: 0.09, delS: 2, sklo: '#4a5a66' }; D.okna(F, 'J', T0 - 0.55, [-28.9, -23.7, -18.9, -14.9, -10.3, -5.9, -1.3], 9.7, 3.1, 2.2, tm); D.obdl(F, 'J', T0 - 0.55, -33, -31.2, 9.6, 12.0, 0.05, '#2b2c2d');
  D.okna(F, 'Z', A - 0.1, [-8.4, -4.4, -0.4, 3.6, 7.6], 9.7, 2.6, 2.2, tm);
  const hn = { ram: HNED, delS: 2, delV: 2, r: 0.16 }; for (const u of [-31.2, -27.4, -23.4, -19.6, -14.4]) { D.okno(F, 'J', T0, u, 0.9, 3.1, 2.3, hn); D.okno(F, 'J', T0, u, 5.1, 3.1, 2.3, hn); }
  for (const u of [-8.4, -3.4, 1.6, 6.6]) { D.okno(F, 'Z', A, u, 0.9, 3.0, 2.3, hn); D.okno(F, 'Z', A, u, 5.1, 3.0, 2.3, hn); }
  K.box(F, -11.6, B, T0 - 0.9, T0, D.DNO, 8.7, '#a9583f'); K.box(F, -10.8, 1.9, T0 - 1.6, T0 - 0.9, 3.2, 4.8, '#33383b'); D.okno(F, 'J', T0 - 0.9, -4.45, 4.95, 12.0, 3.0, { ram: '#2f3437', delS: 8, sklo: '#51626d', sviti: 0.5 }); D.okno(F, 'J', T0 - 0.9, -4.45, 0.15, 12.0, 3.0, { ram: '#2f3437', delS: 6, sklo: '#2b353b', sviti: 0.6 });
  K.box(F, -13.5, 2.4, T0 - 4.4, T0 - 0.9, D.DNO, 0.3, '#b7afa3');
  // tělocvična na severu, technika na střeše
  K.box(F, A, -11.4, 0.6, 20.4, D.DNO, 17.2, SV); D.atika(F, [[A, 0.6], [-11.4, 0.6], [-11.4, 20.4], [A, 20.4]], 17.3, 0.35, SV, BET, ATI); D.okna(F, 'V', -11.4, [4, 8.5, 13, 17.5], 13.6, 3.0, 2.0, tm); D.okna(F, 'S', 20.4, [-29, -24, -19, -14.5], 9.0, 3.2, 3.6, tm);
  D.okna(F, 'J', 0.6, [-29.4, -24.6, -19.8, -15.0], 14.2, 3.2, 1.6, tm);
  K.box(F, -23.6, -20.2, -6.8, -3.4, 12.8, 14.6, '#c3c7c9'); K.valec(F, -5.6, -1.8, 0.8, 12.8, 13.9, 8, '#aab0b2'); K.valec(F, -2.7, -1.4, 0.4, 12.8, 13.6, 7, '#aab0b2'); K.box(F, -32.6, -31.6, 7, 14.5, 17.4, 18.3, '#b7bcbe');
  // betonový přístřešek nad venkovním hledištěm
  const L = [[-20, -23.2], [-15.6, -23.4], [-11.5, -25.0], [-8.2, -27.6], [-6.0, -30.6]].map(([s, t]) => [s, t, K.vyskaF(F, s, t)]), wd = 1.5;
  L.forEach(([s, t], i) => {
    const pr = L[Math.max(0, i - 1)], ne = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(ne[0] - pr[0], ne[1] - pr[1]); L[i].n = [-(ne[1] - pr[1]) / l, (ne[0] - pr[0]) / l];
    K.box(F, s - 0.2, s + 0.2, t - 0.2, t + 0.2, L[i][2] - 1, L[0][2] + 3.0, '#a9a69c');
  });
  const hz = L[0][2] + 3.0; for (let i = 0; i + 1 < L.length; i++) { const p = (q, k) => [q[0] + q.n[0] * wd * k, q[1] + q.n[1] * wd * k]; for (const h of [hz, hz + 0.22]) K.quad('X', F, [...p(L[i], -1), h], [...p(L[i + 1], -1), h], [...p(L[i + 1], 1), h], [...p(L[i], 1), h], '#c7c6bf'); for (const k of [-1, 1]) K.quad('X', F, [...p(L[i], k), hz], [...p(L[i + 1], k), hz], [...p(L[i + 1], k), hz + 0.22], [...p(L[i], k), hz + 0.22], '#8f8d84'); }
}
