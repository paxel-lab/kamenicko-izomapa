// Nákupní středisko Kamenice (Billa): zelená šindelová střecha, dva prosklené štíty k parkovišti – podle vlastních fotek z roku 2026, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-33.6, -11.5], [33.6, -11.4], [33.5, 11], [-27.7, 13.5]]);
  const ZED = '#d3cfc6', STR = '#4f6752', LEM = '#2f4636', RAM = '#f4f3ee', TM = '#2c2f33', ZL = '#f5c51d', S0 = -27.7, S1 = 33.6, T0 = -11.5, T1 = 13.5, tr = -0.7, HR = 9.5, e = 4.3, k = 0.49;
  D.hmota(F, S0, S1, T0, 11.0, 4.2, ZED, { sokl: '#b7b3aa', soklH: 0.3 }); D.hmota(F, S0, 27.5, 10.9, T1, 3.2, ZED); D.hmota(F, -33.6, S0 + 0.1, T0, -4.2, 4.2, ZED, { sokl: '#b7b3aa', soklH: 0.3 });
  const hj = (t) => HR - k * (tr - t);
  const hf = D.strecha(F, S0, S1, [[T0 - 0.9, hj(T0 - 0.9)], [tr, HR], [T1 + 0.4, 2.75]], STR, { zed: ZED, od: 3.0, t0: T0, t1: T1, presah: 0.9, lem: LEM, zlab: '#59645c', hreben: '#40604a', valbaZ: [7.2, 3.6], valbaV: [hj(T0 - 0.9) + 0.001, 10.2] });
  D.strecha(F, -33.6, -24.5, [[T0 - 0.9, hj(T0 - 0.9)], [-5.9, hj(-5.9)], [-2.6, 5.0]], STR, { presah: 0.7, lem: LEM, valbaZ: [5.001, 4.0] });
  // prosklené štíty k parkovišti
  for (const s of [-12.9, 12.85]) {
    const a = 4.1, tv = -13.45, G = F.sub(s, 0, 0);
    K.box(G, -a, a, tv, T0 + 1, D.DNO, 5.6, ZED); K.box(G, -a - 0.05, a + 0.05, tv - 0.05, T0, D.DNO, 0.3, '#b7b3aa');
    D.strecha(G.sub(0, 0, Math.PI / 2), tv, -4.5, [[-a - 0.6, 5.25], [0, 8.05], [a + 0.6, 5.25]], STR, { zed: ZED, od: 5.5, t0: -a, t1: a, presah: 0.5, lem: LEM, hreben: '#40604a' });
    for (const u of [-2.0, 0, 2.0]) { D.okno(G, 'J', tv, u, 0.35, 1.8, 2.3, { ram: RAM, delS: 2, delV: 2, sviti: 0.55 }); D.okno(G, 'J', tv, u, 3.45, 1.8, 1.7, { ram: RAM, delS: 2, delV: 2 }); }
    const okT = [[-2.85, 5.3], [2.85, 5.3], [0.45, 7.05], [-0.45, 7.05]]; K.quad('X', G, ...okT.map(([u, h]) => [u, tv - 0.05, h]), RAM);
    for (const [u0, u1, h0, h1] of [[-2.35, -1.1, 5.4, 5.75], [-1.0, -0.06, 5.4, 6.55], [0.06, 1.0, 5.4, 6.55], [1.1, 2.35, 5.4, 5.75]]) D.obdl(G, 'J', tv, u0, u1, h0, h1, 0.08, '#34424d', [0.5, 1, 0, 0]);
    D.obdl(G, 'Z', -a, tv + 0.3, tv + 1.5, 0.4, 2.6, 0.05, '#34424d');
  }
  // obchůdky a vstupy na jižní straně
  const v = { ram: RAM, delS: 2, sviti: 0.5 };
  D.okna(F, 'J', T0, [-31.4, -28.4, -25.4, -20.4], 1.5, 1.6, 1.3, v); D.okna(F, 'J', T0, [-6.4, -3.4, 3.2, 6.4, 18.8, 25.0, 27.6], 0.9, 1.9, 1.9, v); D.okna(F, 'J', T0, [-0.2, 21.8], 0.1, 1.5, 2.5, v); D.obdl(F, 'J', T0, 17.2, 18.0, 0.1, 2.4, 0.09, '#2d57b8');
  K.box(F, 28.9, 33.1, T0 - 0.2, T0, 1.0, 3.5, '#8f969b'); K.box(F, 28.8, 33.2, T0 - 0.24, T0 - 0.02, 3.42, 3.55, '#5d6469');                              // reklamní panel u nároží
  D.pult(F, -8.6, 8.5, T0 - 1.9, T0, 2.7, 3.35, 0.08, '#a9b7ba', '#6d7a7e'); D.sloupky(F, [-8.3, -4.2, 0, 4.2, 8.2].map((s) => [s, T0 - 1.75]), 0.14, D.DNO, 2.75, '#6d7a7e');   // prosklený přístřešek mezi štíty
  for (const s of [-0.9, 1.2]) { const tv = -10.6, G = F.sub(s, tv, Math.PI); K.box(G, -0.7, 0.7, -2.4, 0, 4.6, 5.9, ZED); D.okno(G, 'S', 0, 0, 5.0, 1.0, 0.85, { ram: RAM, delS: 2 }); K.sedlo(G, -0.7, 0.7, -3.4, 0.05, 5.9, 0.6, STR, { osa: 't', presah: 0.2, stit: ZED }); }
  for (const s of [-25.6, -24.2, -22.8, -21.4, -20.0, 5.0, 6.3, 19.4, 20.7, 23.6, 24.9, 26.2]) D.stresni(F, hf, s, 0.8, -9.9, -8.8);
  // vstup do Billy na východě: tmavá markýza, výlohy, žlutý nápis
  D.okna(F, 'V', S1, [-7.6, 5.6], 0.6, 5.4, 2.3, { ram: TM, delS: 3, sviti: 0.6 }); D.okno(F, 'V', S1, -1.0, 0.1, 5.4, 2.9, { ram: TM, delS: 4, sviti: 0.6 }); for (const u of [-7.6, 5.6]) D.obdl(F, 'V', S1, u - 2.5, u + 2.5, 2.5, 2.75, 0.1, ZL);
  K.box(F, S1, S1 + 3.1, -5.0, 3.4, 3.2, 3.75, TM); D.sloupky(F, [[S1 + 2.8, -4.7], [S1 + 2.8, 3.1]], 0.16, D.DNO, 3.2, TM); D.napis(F, 'V', S1 + 2.6, -3.6, 3.85, 'BILLA', 1.6, ZL, { aw: [0.6, 1, 0, 0] });
  // světlíky a větrání na severní střeše
  const vn = (s, t, w, h) => K.box(F, s - w, s + w, t - w, t + w, hf(t) - 0.4, hf(t) + h, '#c9cecb'); for (const s of [0, 4.5, 9, 13.5, 18, 22.5]) vn(s, 9.8, 0.55, 0.5); for (const [s, t] of [[-23, 2], [-12, 3.4], [-2.8, 4.6], [3.2, 3.6], [8, 3.4], [16, 4.8]]) vn(s, t, 0.35, 0.9);
  for (const [s, t] of [[-15.0, 6.6], [15.4, 6.6]]) { const G = F.sub(s, t, 0); K.sedlo(G, -1.7, 1.7, -2.6, 2.6, hf(t) + 0.2, 1.2, STR, { osa: 't', presah: 0.1, stit: ZED }); }
}
