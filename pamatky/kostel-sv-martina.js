// Kostel sv. Martina, Kostelec u Křížků: románské jádro s kamennou apsidou, loď s polokruhovými okny, věž se čtyřmi štítky a červenou špicí – podle fotek a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-12.4, -7.5], [3, -7.5], [12, -4], [-12.4, 4.5]], 0.1), Z0 = -4;                          // s = východ, t = sever
  const ZED = '#e6d9ad', LIZ = '#f1ead2', SOKL = '#b3a68a', STR = '#6e5850', TAS = '#c15a3c', CER = '#cc5a4a', KAM = '#a98c66', MED = '#74a58f', SK = '#3a4044', TMD = '#6b4526';
  const S0 = -12.4, S1 = 3.4, T0 = -7.4, T1 = 4.5, H = 9.4, HR = 12.9, tr = (T0 + T1) / 2;
  // --- loď ---
  K.box(F, S0, S1, T0, T1, Z0, H, ZED); K.box(F, S0 - 0.12, S1, T0 - 0.12, T1 + 0.12, Z0, 0.8, SOKL);
  K.sedlo(F, S0 + 0.3, S1, T0, T1, H, HR - H, STR, { presah: 0.35, stit: ZED });
  for (const [A, B] of [[[S0, T0], [S1, T0]], [[S1, T1], [S0, T1]]]) {
    K.pilastry(F, A, B, [0.45, 5.4, 10.5, 15.4], 0.75, 0.16, 0.8, H, LIZ); const j = A[1] === T0;
    K.okna(F, A, B, { pozice: [2.9, 7.95, 12.95], pocet: 3, sirka: 1.45, rady: [[4.2, 6.6]], oblouk: 'pul', sklo: SK, ram: LIZ, ramS: 0.2, pricle: '#8b8f8c', sviti: 0.3 });
    if (!j) K.okna(F, A, B, { pozice: [12.95], pocet: 1, sirka: 1.3, rady: [[0.3, 2.3]], oblouk: 'pul', sklo: TMD, ram: LIZ, ramS: 0.25, parapet: false, sviti: 0 });
    const G = F.sub(A[0], A[1], Math.atan2(B[1] - A[1], B[0] - A[0])); for (let i = 0; i < 26; i++) K.box(G, 0.3 + i * 0.6, 0.6 + i * 0.6, -0.14, 0, H - 0.75, H - 0.4, LIZ);   // zubořez pod římsou
    K.box(G, 0, S1 - S0, -0.3, 0, H - 0.35, H - 0.02, LIZ);
  }
  // západní štít s nárožními pilíři a křížem
  K.profil(F, [S0, T1 + 0.1], [S0, T0 - 0.1], [[0, H - 0.3], [0, H + 0.5], [6.05, HR + 0.75], [12.1, H + 0.5], [12.1, H - 0.3]], 0.6, ZED, { od: -0.5 });
  K.lem(F, [S0, T1 + 0.1], [S0, T0 - 0.1], [[0, H + 0.5], [6.05, HR + 0.75], [12.1, H + 0.5]], TAS, 0.2, 0.9, -0.65);
  for (const t of [T0 + 0.35, T1 - 0.35]) K.box(F, S0 - 0.35, S0 + 0.55, t - 0.55, t + 0.55, Z0, H + 0.75, LIZ, { top: TAS });
  K.kriz(F, S0 + 0.1, tr, HR + 0.9, 1.5, '#3d3a36');
  K.okna(F, [S0, T1], [S0, T0], { pocet: 1, sirka: 1.5, rady: [[7.0, 8.6]], oblouk: 'pul', sklo: SK, ram: LIZ, ramS: 0.2, sviti: 0.3 }); K.dvere(F, [S0, T1], [S0, T0], 5.95, 1.8, 2.7, { oblouk: 'pul', barva: TMD, ram: LIZ });
  // --- kněžiště a dvojitá apsida ---
  K.box(F, S1, 8.2, T0 + 0.1, 0, Z0, H, ZED); K.box(F, S1, 8.2, T0, 0, Z0, 0.8, SOKL);
  K.okna(F, [S1, T0 + 0.1], [8.2, T0 + 0.1], { pocet: 1, sirka: 1.2, rady: [[4.2, 6.4]], oblouk: 'pul', sklo: SK, ram: LIZ, ramS: 0.2, sviti: 0.3 });
  const at = (T0 + 0.1) / 2, r = -at; K.sedlo(F, S1, 8.2, T0 + 0.1, 0, H, 2.5, TAS, { presah: 0.35, stit: ZED });
  K.valec(F, 8.2, at, r, Z0, H, 18, ZED, { vicko: false }); K.valec(F, 8.2, at, r + 0.12, H - 0.45, H, 18, LIZ, { vicko: false }); K.jehlan(F, 8.2, at, r + 0.4, 0, H - 0.05, H + 2.5, 18, TAS, { aw: [1, 0, 0, 0] });
  K.valec(F, 10.1, at, 2.75, Z0, 6.4, 16, KAM, { vicko: false }); for (let i = 0; i < 7; i++) K.valec(F, 10.1, at, 2.77, 0.3 + i * 0.9, 0.38 + i * 0.9, 16, '#8f7552', { vicko: false });
  K.valec(F, 10.1, at, 2.9, 6.1, 6.5, 16, LIZ, { vicko: false }); K.jehlan(F, 10.1, at, 3.1, 0.6, 6.45, 8.3, 16, TAS, { aw: [1, 0, 0, 0] });
  // sanktusník: kamenná lucerna s měděnou stříškou
  K.valec(F, 7.2, at + 0.4, 0.85, H + 1, 13.0, 8, '#cbb58d'); K.valec(F, 7.2, at + 0.4, 1.0, 12.9, 13.15, 8, LIZ); K.jehlan(F, 7.2, at + 0.4, 1.15, 0.05, 13.1, 14.7, 8, MED); K.valec(F, 7.2, at + 0.4, 0.06, 14.6, 15.7, 5, '#4a4a46');
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 8 * 0, G = F.sub(7.2, at + 0.4, a); K.quad('X', G, [0.84, -0.2, 11.9], [0.84, 0.2, 11.9], [0.84, 0.2, 12.7], [0.84, -0.2, 12.7], '#4a4238'); }
  // --- věž na severovýchodě ---
  const cs = 7.7, ct = 2.75, a = 2.85, G = F.sub(cs, ct), HV = 13.4;
  K.box(G, -a, a, -a, a, Z0, HV, ZED); K.box(G, -a - 0.12, a + 0.12, -a - 0.12, a + 0.12, Z0, 0.8, SOKL);
  for (const s of [-1, 1]) for (const t of [-1, 1]) K.box(G, s * a - 0.42 + s * -0.3, s * a + 0.42 + s * -0.3, t * a - 0.42 + t * -0.3, t * a + 0.42 + t * -0.3, 0.8, HV, LIZ);
  for (let i = 0; i < 4; i++) {                                                              // čtyři štítky s římsou, zvukové okno
    const E = G.sub(0, 0, i * Math.PI / 2); K.tri('X', E, [-a, -a - 0.02, HV], [a, -a - 0.02, HV], [0, -a - 0.02, HV + 1.9], ZED);
    K.lem(E, [-a - 0.25, -a], [a + 0.25, -a], [[0, HV - 0.25], [a + 0.25, HV + 1.9], [2 * a + 0.5, HV - 0.25]], LIZ, 0.26, 0.42, -0.05);
    K.okna(E, [-a, -a], [a, -a], { pocet: 1, sirka: 1.05, rady: [[10.6, 12.2]], oblouk: 'pul', sklo: '#4b3b2c', ram: LIZ, ramS: 0.18, sviti: 0 }); K.okna(E, [-a, -a], [a, -a], { pocet: 1, sirka: 0.7, rady: [[6.0, 7.2]], oblouk: 'pul', sklo: SK, ram: LIZ, ramS: 0.14, sviti: 0 });
    // střecha: ze sedélek štítků se prohnutě zvedá štíhlá osmiboká špice
    const q = a + 0.35, L = [-q, -q, HV - 0.05], R = [q, -q, HV - 0.05], V = [0, -q, HV + 2.15], h = HV + 3.3, m = [0, -1.75, h], l = [-1.25, -1.25, h], r2 = [1.25, -1.25, h], sp = [0, 0, HV + 10];
    K.quad('R', E, L, V, m, l, CER); K.quad('R', E, V, R, r2, m, CER); K.tri('R', E, l, m, sp, CER); K.tri('R', E, m, r2, sp, CER);
  }
  K.koule(G, 0, 0, HV + 9.9, 0.3, '#3f3d3a'); K.kriz(G, 0, 0, HV + 10.4, 1.7, '#3f3d3a');
  D.obdl(F, 'V', cs + a, 2.2, 3.3, 0.2, 2.4, 0.1, TMD);
  // sakristie s pultovou stříškou v koutě mezi lodí a věží
  K.box(F, 0.4, 5.0, T1, 7.4, Z0, 2.9, ZED); const J = F.sub(0, 0, 0); D.pult(J, 0.1, 5.2, T1, 7.8, 5.2, 2.8, 0.14, TAS, '#8b3f2b'); for (const s of [0.4, 5.0]) K.tri('X', F, [s, T1, 2.8], [s, 7.4, 2.8], [s, T1, 5.1], ZED); D.okno(F, 'S', 7.4, 2.6, 1.2, 0.8, 0.9, { ram: LIZ });
}
