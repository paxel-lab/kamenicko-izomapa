// Kostel sv. Františka Serafínského (Kamenice): bílý barokní kostelík s věží a měděnou bání, severní kaplí s volutovým štítem a válcovou schodišťovou věžičkou – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-11, -5.3], [-11, 1.2], [6.6, 1.2], [6.6, -7.6]], 0.1);   // s = východ (závěr), t = sever
  const BI = '#eee6d8', OK = '#e3cfa4', KAM = '#b7a98f', BR = '#5d666d', BR2 = '#525b62', ME = '#6f9a93', ME2 = '#547a76', ZL = '#d2a94a', DR = '#6b4632', SK = '#4a4f52', PI = '#c08a5c';
  const sokl = (P) => K.hranol(F, K.odsad(K.ccw(P), 0.08), D.DNO, 0.4, KAM, { vicko: false }), ob = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  const okno = (str, p, u, h, w, v, x = {}) => { D.obdl(F, str, p, u - w / 2 - 0.2, u + w / 2 + 0.2, h - 0.2, h + v + 0.2, 0.05, x.lem || PI); D.obdl(F, str, p, u - w / 2, u + w / 2, h, h + v, 0.08, x.sklo || SK, x.aw || [0.4, 1, 0, 0]); D.obdl(F, str, p, u - 0.04, u + 0.04, h, h + v, 0.1, DR); };
  // --- loď a závěr pod jednou břidlicovou střechou ---
  const H = 4.3, L = [[-5, -7.0], [6.8, -7.0], [6.8, -5.4], [11.3, -5.4], [12.5, -3.8], [12.4, -0.4], [10.8, 1.2], [-5, 1.2]]; K.hranol(F, L, D.DNO, H, BI, { vicko: false }); sokl(L); K.rimsa(F, L, H - 0.35, 0.35, 0.22, OK);
  const R = [[-5.2, -7.6], [7.0, -7.6], [7.3, -6.0], [11.5, -6.0], [13.0, -4.1], [13.0, -0.1], [11.2, 1.8], [-5.2, 1.8]], h0 = [-5.2, -2.6, 8.4], h1 = [7.6, -2.1, 8.4];
  const pl = (a, b, ...top) => { if (top.length === 2) K.quad('R', F, [...a, H], [...b, H], top[1], top[0], BR); else K.tri('R', F, [...a, H], [...b, H], top[0], BR); };
  pl(R[0], R[1], h0, h1); for (let i = 1; i < 6; i++) pl(R[i], R[i + 1], h1); pl(R[6], R[7], h1, h0); K.tram(F, h0, h1, 0.25, 0.18, BR2);
  for (const u of [-2.6, 2.6, 5.2]) okno('J', -7.0, u, 1.9, 0.85, 1.5); D.obdl(F, 'J', -7.0, -0.9, 0.7, 0.1, 2.5, 0.06, OK); D.obdl(F, 'J', -7.0, -0.65, 0.45, 0.1, 2.3, 0.09, DR); okno('J', -5.4, 9.2, 1.9, 0.85, 1.5); okno('S', 1.2, 8.8, 1.9, 0.85, 1.5); okno('V', 12.45, -2.1, 2.0, 0.9, 1.4);
  // --- severní kaple s volutovým štítem ---
  const k0 = -4.6, k1 = 1.6, tk = 7.2, Hk = 4.9, KP = ob(k0, k1, 0, tk); K.hranol(F, KP, D.DNO, Hk, BI, { vicko: false }); sokl(KP); K.rimsa(F, KP, Hk - 0.35, 0.35, 0.25, OK);
  D.strecha(F, -2.4, tk, [[-k1 - 0.35, Hk], [1.5, 8.0], [-k0 + 0.35, Hk]], BR, { osa: 't', presah: 0, tl: 0.1, hreben: BR2 });
  { const c = (k0 + k1) / 2, prof = [[0, 0], [0.1, 0.7], [0.45, 0.95], [0.85, 1.0], [1.2, 1.4], [1.35, 2.0], [1.45, 2.75], [1.7, 2.95], [2.2, 3.1], [2.6, 3.5], [3.1, 3.65], [3.6, 3.5], [4.0, 3.1], [4.5, 2.95], [4.75, 2.75], [4.85, 2.0], [5.0, 1.4], [5.35, 1.0], [5.75, 0.95], [6.1, 0.7], [6.2, 0]].map(([u, h]) => [u, Hk + h]);
    K.profil(F, [k1, tk - 0.35], [k0, tk - 0.35], prof, 0.45, BI); K.lem(F, [k1, tk - 0.3], [k0, tk - 0.3], prof, OK, 0.2, 0.6);
    D.obdl(F, 'S', tk, c - 2.35, c + 2.35, 0.8, 4.2, 0.05, OK); D.obdl(F, 'S', tk, c - 2.2, c + 2.2, 0.95, 4.05, 0.07, '#f1ece1'); for (const u of [k0 + 0.3, k1 - 0.3]) for (let h = 0.45; h < 4.4; h += 0.5) D.obdl(F, 'S', tk, u - 0.3, u + 0.3, h, h + 0.42, 0.06, OK);
    D.obdl(F, 'S', tk + 0.1, c - 0.5, c + 0.5, 5.75, 7.1, 0.06, PI); D.obdl(F, 'S', tk + 0.1, c - 0.3, c + 0.3, 5.9, 6.95, 0.09, SK); }
  okno('Z', k0, 4.4, 1.7, 0.75, 1.7); okno('V', k1, 5.8, 1.7, 0.75, 1.7);
  // sakristie
  K.hranol(F, ob(1.6, 6.6, 1, 4.3), D.DNO, 3.0, BI, { vicko: false }); sokl(ob(1.6, 6.6, 1, 4.3)); D.pult(F.sub(0, 0, Math.PI), -6.9, -1.6, -4.7, -1.1, 2.95, 4.2, 0.12, BR); okno('S', 4.3, 4.2, 1.2, 0.8, 1.2);
  // --- věž s měděnou bání ---
  const v0 = -11.4, v1 = -5.2, w0 = -5.2, w1 = 1.0, HV = 11.8, VP = ob(v0, v1, w0, w1), cs = (v0 + v1) / 2, ct = (w0 + w1) / 2; K.hranol(F, VP, D.DNO, HV, BI, { vicko: false }); sokl(VP); K.rimsa(F, VP, HV - 0.45, 0.45, 0.4, OK); K.rimsa(F, VP, 6.4, 0.25, 0.12, OK);
  for (const [str, p, q] of [['J', w0, cs], ['S', w1, cs], ['Z', v0, ct], ['V', v1, ct]]) {
    for (const z of [-1, 1]) D.obdl(F, str, p, q + z * 2.8 - 0.3, q + z * 2.8 + 0.3, 0.4, HV - 0.45, 0.04, OK);
    okno(str, p, q, 8.2, 1.1, 1.7, { sklo: DR, aw: [0, 0, 0, 0] }); for (let i = 0; i < 5; i++) D.obdl(F, str, p, q - 0.5, q + 0.5, 8.35 + i * 0.32, 8.42 + i * 0.32, 0.11, '#94694c');
    if (str === 'J' || str === 'S') { D.obdl(F, str, p, q - 0.35, q + 0.35, 9.9, 10.3, 0.05, PI); }
  }
  okno('Z', v0, ct, 4.3, 0.8, 0.9); okno('S', w1, cs - 1.2, 4.3, 0.7, 0.8); D.obdl(F, 'Z', v0, ct - 0.95, ct + 0.95, 0.1, 2.8, 0.05, OK); D.obdl(F, 'Z', v0, ct - 0.7, ct + 0.7, 0.1, 2.55, 0.08, DR); okno('J', w0, cs, 4.3, 0.7, 0.8);
  { const q = Math.SQRT2, r = 3.1 + 0.55, Hb = HV + 4; let a = [r, HV]; for (const b of [[2.6, HV + 0.9], [1.75, HV + 1.9], [1.2, HV + 3.0], [0.95, HV + 4.0]]) { K.jehlan(F, cs, ct, a[0] * q, b[0] * q, a[1], b[1], 4, ME); a = b; }
    K.jehlan(F, cs, ct, 1.3, 1.3, Hb, Hb + 0.15, 8, ME2, { vicko: true }); K.jehlan(F, cs, ct, 0.85, 0.85, Hb + 0.1, Hb + 0.9, 8, ME2); K.jehlan(F, cs, ct, 1.25, 1.1, Hb + 0.9, Hb + 1.1, 8, ME2); K.jehlan(F, cs, ct, 1.1, 0.12, Hb + 1.1, Hb + 2.0, 8, ME); K.koule(F, cs, ct, Hb + 2.0, 0.24, ZL); K.kriz(F, cs, ct, Hb + 2.4, 1.1, ZL); }
  // --- válcová schodišťová věžička v koutě ---
  { const s = -5.9, t = 2.1; K.valec(F, s, t, 1.35, D.DNO, 5.9, 14, BI); K.valec(F, s, t, 1.42, D.DNO, 0.4, 14, KAM); K.valec(F, s, t, 1.55, 5.75, 6.0, 14, OK); K.kupole(F, s, t, 1.5, 6.0, 1.25, BR2); K.koule(F, s, t, 7.2, 0.16, BR2); D.obdl(F, 'S', t + 1.35, s - 0.3, s + 0.3, 4.6, 5.3, 0.04, PI); D.obdl(F, 'S', t + 1.35, s - 0.18, s + 0.18, 4.72, 5.18, 0.07, SK); }
}
