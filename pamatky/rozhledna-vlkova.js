// Rozhledna Vlková: tmavě hnědá dřevěná věž s obytným domkem, kolem ochoz s tesaným zábradlím pod taškovou stříškou, podezdívka ze žulových kvádrů – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-8, -4.2], [8, 4.2], [8, -4.2], [-8, 4.2]], 0);   // s = severovýchod (domek), t = severozápad; věž na jihozápadním konci
  const v = [[-8, -4.2], [8, 4.2], [8, -4.2], [-8, 4.2]].map(([s, t]) => K.vyskaF(F, s, t)), P = Math.max(...v) + 1.3;                               // podlaha ochozu nad nejvyšším rohem
  const DR = '#5c352c', DR2 = '#472a25', TR = '#74382f', TAS = '#cc6b45', TAS2 = '#b85c3b', KAM = '#a49782', CIH = '#8a4f3f', RAM = '#b56a42', SK = '#46525a', PODL = '#7a5a44';
  const S0 = -8.0, S1 = 8.0, T0 = -4.3, T1 = 4.3, a0 = -6.0, a1 = 6.0, b0 = -2.9, b1 = 2.9;
  const G = F.sub(0, 0, 0, P);
  // --- podezdívka z kvádrů ---
  K.box(G, S0, S1, T0, T1, -5, 0, KAM, { top: PODL }); K.box(G, S0 - 0.06, S1 + 0.06, T0 - 0.06, T1 + 0.06, -0.22, -0.02, '#b8ab96');
  const kv = ['#b3a58d', '#93866f', '#ac9a80', '#9c9180', '#857a69'];
  for (const [str, p, u0, u1] of [['J', T0, S0, S1], ['S', T1, S0, S1], ['Z', S0, T0, T1], ['V', S1, T0, T1]]) for (let r = 0; r < 6; r++) for (let u = u0 + (r % 2) * 0.45, i = 0; u < u1 - 0.5; i++) { const w = 0.7 + K.hash(i + r * 7, p + r) * 0.8, e = Math.min(u + w, u1); D.obdl(G, str, p, u + 0.05, e - 0.05, -0.27 - (r + 1) * 0.55, -0.3 - r * 0.55, 0.03, kv[Math.floor(K.hash(i * 3 + r, p * 2 + 1) * 5)]); u = e; }
  D.obdl(G, 'Z', S0, -2.6 + 0.0, -1.5, -2.6, -0.45, 0.06, '#3f352d'); D.obdl(G, 'Z', S0, -2.8, -1.3, -0.5, -0.28, 0.09, '#c0b29a');
  // --- přízemí za ochozem ---
  K.box(G, a0, a1, b0, b1, 0, 3.3, CIH); for (const [str, p, us] of [['J', b0, [-4, -1.2, 1.8, 4.6]], ['S', b1, [-4, -1.2, 1.8, 4.6]], ['Z', a0, [-1.2, 1.2]], ['V', a1, [-1.9, 1.9]]]) D.okna(G, str, p, us, 0.9, 0.75, 1.2, { ram: DR, delS: 2, r: 0.08, sklo: SK });
  D.obdl(G, 'V', a1, -0.6, 0.6, 0, 2.2, 0.06, '#b5713c');
  // --- ochoz: sloupky, zábradlí s kříži, vaznice ---
  const strana = (A, B, n, vyn) => { const p = (k, h) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, h];
    for (let i = 0; i <= n; i++) K.tram(G, p(i / n, 0), p(i / n, 2.75), 0.18, 0.18, TR);
    for (let i = 0; i < n; i++) { if (i === vyn) continue; const x = i / n, y = (i + 1) / n, m = (x + y) / 2; K.tram(G, p(x, 1.0), p(y, 1.0), 0.13, 0.12, TR); K.tram(G, p(x, 0.2), p(y, 0.2), 0.11, 0.1, TR); K.tram(G, p(x, 0.2), p(m, 1.0), 0.09, 0.09, TR); K.tram(G, p(m, 1.0), p(y, 0.2), 0.09, 0.09, TR); }
    K.tram(G, p(0, 2.3), p(1, 2.3), 0.12, 0.12, TR); K.tram(G, p(0, 2.75), p(1, 2.75), 0.2, 0.2, TR); };
  const e = 0.2; strana([S0 + e, T0 + e], [S1 - e, T0 + e], 6); strana([S0 + e, T1 - e], [S1 - e, T1 - e], 6); strana([S0 + e, T0 + e], [S0 + e, T1 - e], 4); strana([S1 - e, T0 + e], [S1 - e, T1 - e], 3, 1);
  // stříška ochozu
  { const p = 0.75, h0 = 2.65, h1 = 4.25, O = [[S0 - p, T0 - p], [S1 + p, T0 - p], [S1 + p, T1 + p], [S0 - p, T1 + p]], I = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], aw = [1, G.P(0, 0, h1)[1], G.P(0, 0, h0)[1], 0];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.quad('R', G, [...O[i], h0], [...O[j], h0], [...I[j], h1], [...I[i], h1], TAS, aw); K.quad('X', G, [...O[i], h0 - 0.18], [...O[j], h0 - 0.18], [...O[j], h0], [...O[i], h0], DR); K.tram(G, [...O[i], h0 + 0.05], [...I[i], h1 + 0.05], 0.24, 0.16, TAS2); } }
  // svislé laťování
  const late = (E, str, p, u0, u1, h0, h1, kol = 0.5) => { for (let u = u0 + kol / 2; u < u1; u += kol) D.obdl(E, str, p, u - 0.05, u + 0.05, h0, h1, 0.03, DR2); };
  // --- domek: dřevěné patro se sedlovou střechou, hřeben podél s ---
  const c0 = -0.6, HD = 6.1; K.box(G, c0, a1, b0, b1, 3.3, HD, DR);
  late(G, 'J', b0, c0, a1, 3.9, HD - 0.2); late(G, 'S', b1, c0, a1, 3.9, HD - 0.2); late(G, 'V', a1, b0, b1, 3.9, HD - 0.2);
  D.strecha(G, c0, a1, [[-3.9, 5.1], [0, 9.0], [3.9, 5.1]], TAS, { presah: 1.0, zed: DR, t0: b0, t1: b1, od: 3.3, hreben: TAS2, lem: DR2 });
  for (const z of [-1, 1]) K.tram(G, [a1, z * 2.8, 5.0], [a1 + 0.95, z * 2.8, 6.1], 0.14, 0.14, DR2);
  const oz = { ram: RAM, delS: 1, r: 0.13, sklo: SK }; D.okna(G, 'V', a1, [-1.7, 1.7], 4.6, 0.8, 1.2, oz); D.okna(G, 'J', b0, [1.6, 4.4], 4.3, 0.75, 1.0, oz); D.okna(G, 'S', b1, [1.6, 4.4], 4.3, 0.75, 1.0, oz);
  // --- věž: mírně se zužuje, nahoře řada okének ---
  const vz = 3.0, cs = -3.0, HV = 11.9, r0 = vz, r1 = vz - 0.22, roh = (r, h) => [[cs - r, -r, h], [cs + r, -r, h], [cs + r, r, h], [cs - r, r, h]], R0 = roh(r0, 3.2), R1 = roh(r1, HV);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.quad('X', G, R0[i], R0[j], R1[j], R1[i], DR); const n = 12, m = (a, b, k) => a.map((q, x) => q + (b[x] - q) * k), nx = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], od = (q, d) => [q[0] + nx[0] * d, q[1] + nx[1] * d, q[2]];
    for (let k = 0; k <= n; k++) { const x = Math.min(0.985, Math.max(0.015, k / n)), w = 0.009; K.quad('X', G, od(m(R0[i], R0[j], x - w), 0.03), od(m(R0[i], R0[j], x + w), 0.03), od(m(R1[i], R1[j], x + w), 0.03), od(m(R1[i], R1[j], x - w), 0.03), DR2); } }
  const vo = (str, u, h, w, vv, o) => { const r = r0 + (r1 - r0) * (h - 3.2) / (HV - 3.2) + 0.03, x = str === 'J' || str === 'S'; D.okno(G, str, str === 'J' ? -r : str === 'S' ? r : str === 'Z' ? cs - r : cs + r, x ? cs + u : u, h, w, vv, o); };
  vo('Z', -0.3, 7.4, 1.0, 1.05, oz); for (const s of ['J', 'S']) { vo(s, 0.2, 5.0, 0.75, 1.2, oz); vo(s, 0.2, 8.2, 0.75, 1.1, oz); }
  for (const s of ['J', 'S', 'Z']) { for (const u of [-2.0, -0.7, 0.7, 2.0]) vo(s, u, 10.75, 1.0, 0.8, { ram: s === 'Z' && u > -1 && u < 2 ? RAM : DR2, delS: 1, r: 0.09, sklo: s === 'Z' && u > -1 && u < 2 ? SK : '#54322a', sviti: s === 'Z' ? 0.6 : 0 }); }
  // střecha věže s malou nástavbou a komínem
  K.valba(G, cs - r1, cs + r1, -r1, r1, HV + 0.35, 1.75, TAS, { presah: 0.9 }); { const q = r1 + 0.88; for (const [x0, x1, y0, y1] of [[-q, q, -q, -q + 0.1], [-q, q, q - 0.1, q], [-q, -q + 0.1, -q, q], [q - 0.1, q, -q, q]]) K.box(G, cs + x0, cs + x1, y0, y1, HV - 0.42, HV - 0.18, DR2); }
  K.box(G, cs - 1.0, cs + 1.0, -1.0, 1.0, HV + 1.0, HV + 2.05, DR); for (const s of ['J', 'S', 'Z']) for (const u of [-0.45, 0.45]) { const x = s === 'Z'; D.okno(G, s, x ? cs - 1 : s === 'J' ? -1 : 1, x ? u : cs + u, HV + 1.4, 0.7, 0.5, { ram: DR2, delS: 1, r: 0.07, sklo: '#9fb0b8', sviti: 0.6 }); }
  K.valba(G, cs - 1, cs + 1, -1, 1, HV + 2.1, 0.75, TAS, { presah: 0.55 }); K.valec(G, cs, 0, 0.04, HV + 2.8, HV + 4.4, 4, '#6a6c6e'); D.komin(G, cs + 2.1, 0.9, 0.85, 0.85, HV, HV + 3.4, '#a55a48', '#4a4440');
  // --- kamenné schody k domku na severovýchodní straně ---
  const hz = K.vyskaF(F, 11.6, 0) - P, n = 9; for (let i = 0; i < n; i++) K.box(G, S1 + i * 0.4, S1 + (i + 1) * 0.4, -1.1, 1.1, -5, hz * (i + 0.6) / n, '#a69b8a');
  for (const z of [-1, 1]) { K.tram(G, [S1, z * 1.3, -0.05], [S1 + n * 0.4, z * 1.3, hz + 0.15], 0.4, 0.5, '#b0a590'); K.box(G, S1 + n * 0.4 - 0.1, S1 + n * 0.4 + 0.6, z * 1.3 - 0.35, z * 1.3 + 0.35, -5, hz + 1.1, KAM, { top: '#c0b5a2' }); }
}
