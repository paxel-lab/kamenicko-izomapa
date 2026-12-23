// Školka Kamenice: modrá patrová budova s mírnou plechovou střechou, na východě zaoblené přízemí z bílých cihel s terasou, na západě kulatá okna – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-15.9, 3.1], [-15.9, -8.4], [14.9, -8.4], [14.9, 3.1]], 0.1);   // s = východ, t = sever
  const MO = '#5fa9d6', MO2 = '#4f97c6', BC = '#dcdad2', BC2 = '#c4c2ba', SED = '#76828c', STR = '#a3adb3', OK = '#d9c39a', SK = '#46545e', TM = '#4d5b68', CER = '#c2434a', H = 7.2;
  const T0 = -8.4, T1 = 3.1, A = -15.0, B = 14.4;
  // --- hlavní budova, patro o něco kratší než přízemí ---
  K.box(F, A, B, T0, T1, D.DNO, H, MO); K.box(F, A - 0.05, B + 0.05, T0 - 0.05, T1 + 0.05, D.DNO, 0.35, SED);
  D.strecha(F, A, B, [[T0 - 0.8, H - 0.12], [-2.4, H + 0.55], [T1 + 0.6, H - 0.12]], STR, { presah: 1.5, zed: MO, t0: T0, t1: T1, od: H - 0.4, tl: 0.2, lem: '#6d7779', hreben: '#93a0a6' });
  // východní přízemí: zaoblené nároží z bílých cihel, nad ním terasa se zábradlím
  { const P = [[13.0, T0], [14.9, T0], [15.7, -8.0], [16.3, -7.0], [16.4, -2], [16.2, 1.9], [15.8, 2.7], [14.9, T1], [13.0, T1]]; K.hranol(F, P, D.DNO, 3.5, BC, { vicko: '#a9a49b' }); K.hranol(F, K.odsad(P, 0.05), D.DNO, 0.35, SED, { vicko: false });
    for (let i = 1; i < 7; i++) for (let h = 0.65; h < 3.4; h += 0.45) { const a = P[i], b = P[i + 1], n = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(...n), q = (p) => [p[0] + n[0] / l * 0.03, p[1] + n[1] / l * 0.03]; K.quad('X', F, [...q(a), h], [...q(b), h], [...q(b), h + 0.07], [...q(a), h + 0.07], BC2); }
    for (let i = 1; i < 7; i++) { const a = P[i], b = P[i + 1]; K.tram(F, [...a, 4.5], [...b, 4.5], 0.1, 0.1, '#8c979d'); K.quad('X', F, [...a, 3.6], [...b, 3.6], [...b, 4.35], [...a, 4.35], '#66757f'); K.tram(F, [...a, 3.5], [...a, 4.5], 0.08, 0.08, '#8c979d'); }
    D.obdl(F, 'V', 16.38, -6.4, -3.8, 1.4, 2.3, 0.06, BC2); D.okno(F, 'V', 16.38, -5.1, 1.5, 2.2, 0.7, { ram: OK, delS: 3, r: 0.1, sklo: SK }); D.okno(F, 'V', 16.33, 0.2, 1.4, 1.0, 0.8, { ram: OK, delS: 1, sklo: SK }); }
  D.okno(F, 'V', B, -5.4, 3.7, 3.0, 2.4, { ram: OK, delS: 4, delV: 2, r: 0.1, sklo: SK }); D.obdl(F, 'V', B, -1.6, 1.4, 4.2, 6.1, 0.06, TM); for (let h = 4.4; h < 6; h += 0.35) D.obdl(F, 'V', B, -1.6, 1.4, h, h + 0.1, 0.08, '#7e8b96');
  // západní přízemí do mělkého hrotu, kulatá okna, balkon s plným zábradlím
  { const P = [[-14, T0], [-15.9, T0], [-17.2, -2.2], [-15.9, T1], [-14, T1]]; K.hranol(F, P, D.DNO, 3.5, MO2, { vicko: '#8d9499' }); K.hranol(F, K.odsad(K.ccw(P), 0.05), D.DNO, 0.35, SED, { vicko: false });
    for (const [a, b] of [[P[1], P[2]], [P[2], P[3]]]) { K.quad('X', F, [a[0] - 0.06, a[1], 3.3], [b[0] - 0.06, b[1], 3.3], [b[0] - 0.06, b[1], 4.5], [a[0] - 0.06, a[1], 4.5], TM); K.quad('X', F, [a[0] + 0.1, a[1], 3.3], [b[0] + 0.1, b[1], 3.3], [b[0] + 0.1, b[1], 4.5], [a[0] + 0.1, a[1], 4.5], TM); }
    for (const [u, r] of [[-7.2, 0.5], [-5.9, 0.5], [-3.6, 0.62], [0.6, 0.5]]) { const s = u < -2.2 ? -15.9 - 1.3 * (u - T0) / 6.2 : -17.2 + 1.3 * (u + 2.2) / 5.3; for (const [q, d, c] of [[r, 0.05, '#e8e6df'], [r - 0.13, 0.08, SK]]) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, b = (i + 1) / 10 * 6.2832, k = u < -2.2 ? -0.21 : 0.245, p = (x) => [s - d + Math.cos(x) * q * k, u + Math.cos(x) * q, 2.0 + Math.sin(x) * q]; K.tri('X', F, [s - d, u, 2.0], p(a), p(b), c); } } }
  D.okna(F, 'Z', A, [-5.6, 0.4], 3.9, 2.4, 2.1, { ram: OK, delS: 3, delV: 2, r: 0.1, sklo: SK });
  // --- jižní průčelí do zahrady ---
  const v = { ram: OK, delS: 3, delV: 4, r: 0.09, sklo: SK };
  for (const h of [0.95, 4.35]) { D.okna(F, 'J', T0, [-13.2, -10.6, 10.0, 12.6], h, 1.8, 2.1, v); D.okna(F, 'J', T0, [-6.8, 6.0], h + 0.9, 1.9, 1.1, { ...v, delV: 2 }); D.okna(F, 'J', T0, [-3.0, 2.4], h + 0.9, 3.0, 1.1, { ...v, delS: 4, delV: 2 }); }
  for (const u of [-10.6, 10.0]) D.obdl(F, 'J', T0, u - 0.9, u + 0.9, 4.35, 6.45, 0.09, '#8e9aa2'); for (const u of [-7.6, 5.0]) { K.box(F, u - 1.5, u + 1.5, T0 - 1.2, T0, D.DNO, 0.4, '#a58f73'); D.pult(F, u - 0.7, u + 0.7, T0 - 4.6, T0 - 1.2, K.vyskaF(F, u, T0 - 4.6) + 0.05, 0.36, 0.08, '#b09a7c'); for (const z of [-0.75, 0.75]) K.tram(F, [u + z, T0 - 4.6, K.vyskaF(F, u, T0 - 4.6) + 0.9], [u + z, T0 - 1.2, 1.25], 0.07, 0.07, '#9aa3a8'); }
  D.napis(F, 'J', T0, 7.0, 3.3, 'MATERSKA SKOLA', 0.62, '#f4f3ee', { k: 0.1 });
  // --- severní přístavek se vstupem ---
  K.box(F, -1.6, 5.3, T1 - 0.1, 7.2, D.DNO, 6.9, MO); D.pult(F, -2.0, 5.8, T1 - 0.4, 7.7, H + 0.15, 6.9, 0.18, STR, '#6d7779'); K.box(F, -5.8, -1.6, T1, 6.7, D.DNO, 3.2, BC, { top: '#d9dcdc' }); K.box(F, 5.3, 6.6, T1, 6.3, D.DNO, 3.0, MO2, { top: STR });
  D.okna(F, 'S', 7.2, [0.2, 3.4], 4.3, 1.5, 1.5, v); D.obdl(F, 'S', 7.2, 0.8, 2.8, 0.1, 2.5, 0.06, '#8a969e'); D.okna(F, 'S', T1, [-13, -10, -7.4, 8.4, 11.4], 4.3, 1.6, 1.5, { ...v, delV: 2 }); D.okna(F, 'S', T1, [-13, -10, -7.4, 8.4, 11.4], 1.1, 1.6, 1.4, { ...v, delV: 2 });
  K.box(F, -0.6, 0.6, -5.9, -5.0, H, 9.0, '#ecebe6', { top: '#8a8f92' }); K.box(F, -0.63, 0.63, -5.93, -4.97, 8.0, 8.5, CER); K.valec(F, 2.4, -2.4, 0.05, H + 0.5, 9.6, 4, '#7a7d80'); K.tram(F, [1.7, -2.4, 9.4], [3.1, -2.4, 9.4], 0.07, 0.07, '#7a7d80');
}
