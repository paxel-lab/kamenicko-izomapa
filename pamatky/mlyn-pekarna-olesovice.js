// Mlýn (pekárna) Olešovice: vysoká zděná budova s okrovým podkrovím a čtyřmi vikýři, po stranách nízká křídla s oranžovou taškou – podle fotky před zřícením střechy, obrys a výšky z dat ČÚZK.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-22, -3.4], [-8, -5.4], [8, -5.5]], 0.1);   // s = jihojihovýchod, t = východoseverovýchod; 'J' = strana k louce a cestě
  const OK = '#d9a048', CER = '#bf4a34', TAS = '#cd7046', TAS2 = '#bd663c', OM = '#e4d8b6', OM2 = '#bcb39c', CIH = '#a9694c', CIH2 = '#8f5440', RAM = '#e9e4d8', RAMT = '#5c4636', SK = '#39434a', SOKL = '#8d8272', PL = '#8e979b';
  const A = -8.4, B = 8.9, T0 = -5.6, T1 = 5.6, H = 7.2, V = 4.3;
  // --- hlavní budova: opadaná omítka na cihlách, od okapu okrová nadezdívka a štíty ---
  K.box(F, A, B, T0, T1, D.DNO, H, OM, { top: TAS }); K.box(F, A - 0.06, B + 0.06, T0 - 0.06, T1 + 0.06, D.DNO, 0.5, SOKL);
  K.box(F, A - 0.05, B + 0.05, T0 - 0.05, T0 + 1, 3.95, H, OM); D.obdl(F, 'J', T0 - 0.05, A, B, 5.7, H, 0.03, CIH); D.obdl(F, 'S', T1, A, B, 5.7, H, 0.03, CIH);
  // cihly prosvítající pod omítkou (nepravidelné plochy)
  for (const [a, b, c, d] of [[-8.4, -7.7, 0.5, 5.8], [-7.7, -5.4, 4.9, 5.8], [-6.3, -4.6, 0.6, 2.2], [-3.4, -1.0, 4.6, 5.8], [-2.8, -1.9, 1.0, 3.2], [0.8, 3.2, 5.0, 5.8], [2.0, 4.6, 0.5, 1.5], [5.2, 6.6, 4.4, 5.8], [7.9, 8.9, 0.5, 5.8]]) D.obdl(F, 'J', T0 - 0.05, a, b, c, d, 0.035, CIH);
  for (const [a, b, c, d] of [[-8, -5, 4.6, 5.8], [-1, 1.6, 3.6, 5.8], [5, 8.6, 0.6, 2.6]]) D.obdl(F, 'S', T1, a, b, c, d, 0.035, CIH);
  const us = [-6.2, -2.4, 1.4, 5.2], ot = { ram: RAMT, delS: 2, delV: 2, r: 0.09, sklo: SK, lem: CIH2, lemS: 0.14, sviti: 0 };
  for (const [s, p] of [['J', T0 - 0.05], ['S', T1]]) { D.okna(F, s, p, us, 1.2, 1.0, 1.8, ot); D.okna(F, s, p, us, 4.4, 1.0, 1.6, ot); }
  // okrové štíty s červeným lemem
  for (const [s, str, z] of [[A, 'Z', -1], [B, 'V', 1]]) {
    const q = s + z * 0.05; K.quad('X', F, [q, T0, 3.9], [q, T1, 3.9], [q, T1, H + 0.35], [q, T0, H + 0.35], OK); K.tri('X', F, [q, T0, H + 0.35], [q, T1, H + 0.35], [q, 0, H + V + 0.25], OK);
    for (const t of [T0, T1]) K.tram(F, [q, t, H + 0.4], [q, 0, H + V + 0.38], 0.32, 0.26, CER);
    for (const [u, h, w] of [[z * -0.6, 7.6, 1.2], [-4.0, 4.9, 0.7], [4.0, 4.9, 0.7]]) { D.okno(F, str, q, u, h, w, 1.25, { ram: RAM, delS: w > 1 ? 2 : 1, r: 0.09, sklo: SK, sviti: 0 }); D.obdl(F, str, q, u - w / 2 - 0.12, u + w / 2 + 0.12, h + 1.25, h + 1.65, 0.08, CER); }
  }
  D.okno(F, 'Z', A - 0.05, -4.7, 1.2, 0.9, 1.8, ot);
  K.sedlo(F, A, B, T0, T1, H + 0.1, V, TAS, { presah: 0.12, stit: false }); K.tram(F, [A, 0, H + V + 0.14], [B, 0, H + V + 0.14], 0.28, 0.18, TAS2);
  for (const t of [T0 - 0.18, T1 + 0.18]) K.box(F, A - 0.1, B + 0.1, t - 0.12, t + 0.12, H - 0.12, H + 0.06, '#5a5650');
  // čtyři vikýře (na straně z fotky) se štítkem a červeným překladem
  for (const u of us) {
    const E = F.sub(u + 0.2, T0), h = H + 0.1; K.box(E, -0.8, 0.8, -0.02, 3.0, h, h + 1.75, OK); D.okno(E, 'J', -0.02, 0, h + 0.2, 0.8, 1.2, { ram: RAM, delS: 2, r: 0.08, sklo: SK, sviti: 0 }); D.obdl(E, 'J', -0.02, -0.52, 0.52, h + 1.4, h + 1.75, 0.07, CER);
    K.sedlo(E, -0.8, 0.8, -0.05, 3.8, h + 1.75, 0.7, TAS, { osa: 't', presah: 0.12, stit: OK }); for (const z of [-1, 1]) K.tram(E, [z * 0.92, -0.2, h + 1.7], [0, -0.2, h + 2.52], 0.16, 0.16, CER); K.box(E, -0.22, 0.22, -0.2, 0.7, h + 2.42, h + 2.54, PL);
  }
  K.tram(F, [A + 0.15, T0 - 0.2, 0.2], [A + 0.15, T0 - 0.2, H], 0.12, 0.12, '#6d4a3c');
  // --- nízká křídla: opadaná omítka, sedlová střecha z oranžové tašky ---
  const kr = (F0, s0, s1, t0, t1, h, v, konec, dz = 0) => {
    const F = F0.sub(0, 0, 0, dz);
    K.box(F, s0, s1, t0, t1, D.DNO, h, OM); K.box(F, s0 - 0.05, s1 + 0.05, t0 - 0.05, t1 + 0.05, D.DNO, 0.45, SOKL); const tm = (t0 + t1) / 2, n = Math.max(3, Math.round((s1 - s0) / 3.2));
    const q0 = 0.65 * v / ((t1 - t0) / 2); D.strecha(F, s0, s1, [[t0 - 0.65, h - q0], [tm, h + v], [t1 + 0.65, h - q0]], TAS, { presah: 0.65, zed: OM2, t0, t1, hreben: TAS2, lem: '#4c3d32' });
    for (let i = 0; i < n; i++) { const u = s0 + (i + 0.5) * (s1 - s0) / n; for (const [s, p] of [['J', t0], ['S', t1]]) { D.okno(F, s, p, u, 1.1, 1.35, 1.55, { ram: RAMT, delS: 2, delV: 2, r: 0.09, sklo: '#2e3438', sviti: 0 }); if (K.hash(u, p) < 0.6) D.obdl(F, s, p, u + 0.9, u + 1.6, 0.5, 1.6 + K.hash(p, u) * 1.6, 0.03, OM2); if (K.hash(u, p + 3) < 0.45) D.obdl(F, s, p, u - 1.1, u + 0.7, 2.95, h - 0.1, 0.03, OK); } }
    const q = konec < 0 ? s0 : s1, str = konec < 0 ? 'Z' : 'V'; for (const t of [t0 + 1.2, t1 - 1.2]) D.okno(F, str, q, t, 1.2, 0.9, 1.3, { ram: RAMT, delS: 2, r: 0.09, sklo: '#2e3438', sviti: 0 });
    for (const t of [t0 + 0.1, t1 - 0.1]) K.tram(F, [q, t, h - 1.0], [q + konec * 0.6, t, h - 0.1], 0.16, 0.16, '#4c3d32'); return tm;
  };
  const tm = kr(F, -23.8, A + 0.7, -3.5, 2.7, 4.1, 2.2, -1); kr(F, B - 0.7, 23.9, -3.9, 3.8, 3.7, 2.5, 1, Math.max(0, K.vyskaF(F, 23, -4) - 0.35));   // jihovýchodní křídlo stojí výš ve svahu
  K.box(F, -24.3, -23.7, tm - 0.9, tm + 0.9, D.DNO, 5.6, '#6e4436'); K.box(F, -24.0, -22.8, tm - 0.65, tm + 0.65, 5.4, 7.5, CIH, { top: '#5a4a42' });
  // --- zřícená kůlna z cihel před domem ---
  const Z = F.sub(-9.5, -11.2, 0, K.vyskaF(F, -9.5, -11.2)); K.box(Z, -2.6, 2.6, -1.6, 1.6, -1.5, 1.7, '#c3a878', { top: '#4a423b' }); D.obdl(Z, 'J', -1.6, -2.6, 0.2, 0, 0.9, 0.03, CIH); D.obdl(Z, 'J', -1.6, 0.6, 2.6, 0.8, 1.7, 0.03, OK);
  for (let i = 0; i < 13; i++) { const u = -2.8 + i * 0.46, r = K.hash(i, 4) - 0.5; K.tram(Z, [u, -2.0 + r * 0.5, 1.75 + K.hash(i, 9) * 0.3], [u + r, 1.9, 2.05 + K.hash(i, 2) * 0.35], 0.34, 0.09, i % 3 ? '#564a41' : '#7a5a48'); }
}
