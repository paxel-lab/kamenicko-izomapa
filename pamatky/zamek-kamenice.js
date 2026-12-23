// Zámek Kamenice: novogotická přestavba s věží s cimbuřím, středními rizality s atikou, portálem a arkádami na západě – podle fotek, pohlednic a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-24, -11], [-25, 9], [19, 12], [19, -9]], 0.1), U = F.sub(-2.3, 0.1, 4.3 * Math.PI / 180);   // U: s = východ, t = sever, osa budovy
  const ZED = '#ecd08f', OKR = '#cf9f50', STR = '#b0614a', SOKL = '#9c927f', RAM = '#5c5248', SK = '#3b444c', S0 = -22.5, S1 = 21.8, T0 = -10.3, T1 = 10.4, H = 12.6;
  const w1 = { ram: RAM, delS: 2, delV: 2, r: 0.11, lem: OKR, lemS: 0.24, sklo: SK };
  // okna jednoho průčelí: přízemí, patro, dvojice půdních okének; nadokenní římsy
  const osy = (str, poz, us, o = {}) => us.forEach((u) => {
    if (!o.bezPrizemi) D.okno(U, str, poz, u, 1.3, 1.45, 2.3, w1); D.okno(U, str, poz, u, 5.9, 1.45, 2.5, w1);
    if (!o.bezPudy) for (const d of [-0.38, 0.38]) D.okno(U, str, poz, u + d, 10.0, 0.5, 1.0, { ram: OKR, delS: 1, r: 0.05, sklo: SK, lem: OKR, lemS: 0.12, sviti: 0 });
    for (const h of [4.0, 8.85]) D.obdl(U, str, poz, u - 1.25, u + 1.25, h, h + 0.22, 0.14, OKR);
  });
  const P = [[S0, T0], [S1, T0], [S1, T1], [S0, T1]];
  K.hranol(U, P, D.DNO, H, ZED, { vicko: false }); K.hranol(U, K.odsad(P, 0.1), D.DNO, 0.7, SOKL, { vicko: false });
  K.rimsa(U, P, 5.05, 0.25, 0.14, OKR); K.rimsa(U, P, 11.55, 0.2, 0.12, OKR); K.rimsa(U, P, H - 0.5, 0.5, 0.45, OKR);
  for (const e of K.hrany(U, P)) { const G = U.sub(e.A[0], e.A[1], Math.atan2(e.B[1] - e.A[1], e.B[0] - e.A[0])); for (let u = 0.3; u < e.L - 0.3; u += 0.62) K.box(G, u, u + 0.3, -0.13, 0, 11.75, 12.1, OKR); }   // obloučkový vlys
  K.valba(U, S0, S1, T0, T1, H, 3.6, STR, { presah: 0.5, valba: [10, 10] });
  // střední rizalit severního a jižního průčelí s atikou a zuby
  const riz = (str, a, b, us) => {
    const z = str === 'S' ? 1 : -1, tv = str === 'S' ? T1 + 1.1 : T0 - 1.1, t0 = Math.min(tv, tv - z * 1.7), t1 = Math.max(tv, tv - z * 1.7);
    K.box(U, a, b, t0, t1, D.DNO, 13.6, ZED, { top: STR }); if (z < 0) K.sedlo(U, a + 0.4, b - 0.4, tv + 0.5, -1, 13.3, 2.9, STR, { osa: 't', presah: 0, valba: [0, 3] }); else K.quad('R', U, [a, tv - 1.2, 13.55], [b, tv - 1.2, 13.55], [b, 3.2, 14.9], [a, 3.2, 14.9], STR); K.box(U, a - 0.1, b + 0.1, t0 - 0.1, t1 + 0.1, D.DNO, 0.7, SOKL); K.box(U, a - 0.14, b + 0.14, t0 - 0.14, t1 + 0.14, 5.05, 5.3, OKR);
    osy(str, tv, us, { bezPudy: 1 }); us.forEach((u) => { for (const d of [-0.45, 0.45]) D.okno(U, str, tv, u + d, 10.2, 0.65, 1.5, { ram: OKR, delS: 1, r: 0.06, sklo: SK, lem: OKR, lemS: 0.14, sviti: 0 }); });
    K.box(U, a - 0.15, b + 0.15, t0 - 0.15, t1 + 0.15, 13.0, 13.35, OKR); const y = z > 0 ? tv - 0.35 : tv; D.cimburi(U, [a + 0.9, y], [b - 0.9, y], 13.6, 0.55, 0.6, 0.45, 0.35, ZED);
    for (const s of [a + 0.3, b - 0.3]) { K.box(U, s - 0.45, s + 0.45, y - 0.15, y + 0.6, D.DNO + 3, 15.0, ZED); K.box(U, s - 0.55, s + 0.55, y - 0.25, y + 0.7, 15.0, 15.25, OKR); }
  };
  riz('S', -7.4, 6.0, [-5.4, -2.3, 0.9, 4.0]); riz('J', -6.2, 7.2, [-4.2, -1.1, 2.1, 5.2]);
  osy('S', T1, [-20.2, -16.9, -13.6, -10.3, 9.0, 12.2, 15.4, 18.8]); osy('J', T0, [-20.2, -16.4, -12.6, -8.8, 10.0, 13.6, 17.4]);
  // portál na severu: hrotité oblouky, nahoře balkon s cimbuřím
  const pt = T1 + 1.1, ps = -0.7; for (const s of [ps - 2.6, ps + 2.6]) K.box(U, s - 0.55, s + 0.55, pt, pt + 3.6, D.DNO, 5.2, ZED); K.box(U, ps - 3.15, ps + 3.15, pt, pt + 3.6, 4.1, 5.3, ZED, { top: '#a59c8a' }); K.box(U, ps - 3.3, ps + 3.3, pt, pt + 3.75, 5.1, 5.35, OKR);
  D.obdl(U, 'S', pt, ps - 1.2, ps + 1.2, 0.2, 3.6, 0.08, '#4a3526'); D.cimburi(U, [ps - 3.0, pt + 3.25], [ps + 3.0, pt + 3.25], 5.35, 0.8, 0.6, 0.45, 0.35, '#8d8574'); for (const s of [ps - 3.1, ps + 2.75]) D.cimburi(U, [s + 0.35, pt + 0.2], [s + 0.35, pt + 3.2], 5.35, 0.8, 0.6, 0.45, 0.35, '#8d8574');
  // západní průčelí: arkády v přízemí, střední štítový rizalit s trojdílným oknem
  const ark = { sirka: 2.3, rady: [[0.7, 3.1]], oblouk: 'lom', sklo: '#3a322a', ram: OKR, ramS: 0.28, parapet: false, sviti: 0.2 };
  const W0 = S0 - 0.7; K.box(U, W0, S0 + 2, -3.6, 3.6, D.DNO, 13.2, ZED); K.box(U, W0 - 0.1, S0, -3.7, 3.7, 5.05, 5.3, OKR);
  K.okna(U, [S0, T1], [S0, T0], { ...ark, pocet: 2, pozice: [2.2, 5.0] }); K.okna(U, [S0, T1], [S0, T0], { ...ark, pocet: 2, pozice: [15.8, 18.6] }); K.okna(U, [W0, 3.6], [W0, -3.6], { ...ark, pocet: 1, sirka: 3.2 });
  osy('Z', S0, [-8.3, -5.4, 5.4, 8.3], { bezPrizemi: 1 }); D.okna(U, 'Z', W0, [-1.0, 1.0], 5.9, 1.3, 2.5, w1); D.okna(U, 'Z', W0, [-1.45, 0, 1.45], 10.0, 0.95, 2.3, { ...w1, delS: 1, lemS: 0.16 });
  K.stit(U, [W0, 3.6], [W0, -3.6], 13.0, 1.5, ZED, 'stupne', { n: 3, tl: 0.45, od: -0.4, lem: OKR }); for (const t of [-3.4, 3.4]) { K.box(U, W0 - 0.12, W0 + 0.8, t - 0.45, t + 0.45, 0.7, 15.0, ZED); K.box(U, W0 - 0.22, W0 + 0.9, t - 0.55, t + 0.55, 15.0, 15.25, OKR); }
  // --- věž na východě ---
  const V = U.sub(22.2, 0.7), a = 2.95, HV = 24.6; K.box(V, -a, a, -a, a, D.DNO, HV, ZED); K.box(V, -a - 0.1, a + 0.1, -a - 0.1, a + 0.1, D.DNO, 0.7, SOKL);
  const VP = [[-a, -a], [a, -a], [a, a], [-a, a]]; for (const h of [5.05, 11.6, 17.2]) K.rimsa(V, VP, h, 0.24, 0.13, OKR);
  for (let i = 0; i < 4; i++) {
    const E = V.sub(0, 0, i * Math.PI / 2); for (const h of [13.6, 18.9]) for (const d of [-0.55, 0.55]) D.okno(E, 'J', -a, d, h, 0.8, 1.7, { ram: OKR, delS: 1, r: 0.06, sklo: SK, lem: OKR, lemS: 0.16, sviti: 0 });
    D.okna(E, 'J', -a, [-0.7, 0.7], 5.9, 1.0, 2.3, { ...w1, delS: 1 });
    for (let k = 0; k < 8; k++) K.box(E, -a - 0.1 + k * 0.82, -a + 0.22 + k * 0.82, -a - 0.45, -a, 22.4, 24.2, OKR);                       // krakorce pod ochozem
    D.cimburi(E, [-a - 0.1, -a - 0.45], [a + 0.1, -a - 0.45], 25.6, 0.75, 0.7, 0.5, 0.35, ZED); K.box(E, a - 0.15, a + 0.65, -a - 0.65, -a + 0.15, 22.6, 27.4, OKR);
  }
  K.box(V, -a - 0.45, a + 0.45, -a - 0.45, a + 0.45, 24.1, 25.6, ZED, { top: '#8f8578' }); K.valec(V, 0, 0, 0.07, 25.6, 30.4, 5, '#5b5b58');
  // nižší jihovýchodní přístavek
  K.box(U, 21.3, 26.6, -13.8, -7.4, D.DNO, 8.0, '#e4e0d6'); K.valba(U, 21.3, 26.6, -13.8, -7.4, 8.0, 1.6, STR, { presah: 0.3, osa: 't', valba: [2.4, 2.4] }); D.okna(U, 'J', -13.8, [22.8, 25.1], 4.8, 1.1, 1.8, { ram: RAM, delS: 2 }); D.okna(U, 'V', 26.6, [-12, -9.3], 4.8, 1.1, 1.8, { ram: RAM, delS: 2 });
  for (const [s, t] of [[-12, 0.8], [-3, -0.9], [6, 0.9], [13, -0.8]]) D.komin(U, s, t, 1.6, 0.8, 14.8, 17.6, '#c9a46a');
}
