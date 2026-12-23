// Rodinný dům se sedlovou střechou a krytou terasou na jihozápadě – podle projektových pohledů a fotek.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-7.1, -3.7], [7.1, -3.7], [7.1, 3.7], [-7.1, 3.7]]);
  const ZED = '#f0e4c4', TAS = '#b8432f', TAS2 = '#c65a40', DR = '#a86f3c', RAM = '#a57c4e', SOKL = '#b9b2a4';
  const tr = -0.24, HR = 7.82, W0 = -7.1, W1 = 7.1, T0 = -3.72, T1 = 3.72;
  const rez = [[T0 - 0.6, HR - 1.03 * (tr - T0 + 0.6)], [tr, HR], [T1 + 0.6, HR - 0.95 * (T1 + 0.6 - tr)]];
  D.hmota(F, W0, W1, T0, T1, 4.0, ZED, { sokl: SOKL, soklH: 0.25 });
  const hf = D.strecha(F, W0, W1, rez, TAS, { zed: ZED, od: 3.9, t0: T0, t1: T1, presah: 0.35, lem: '#8f3526', hreben: '#9c3a29', zlab: '#7a3a28' });
  // krytá terasa: nižší pultová střecha, dřevěné sloupky a trámy, žlutá výplň v boku
  D.pult(F, W0 - 0.35, 1.05, -7.0, T0 + 0.05, 2.5, 4.15, 0.16, TAS2, DR);
  D.sloupky(F, [[-6.75, -6.45], [-2.1, -6.45], [0.85, -6.45]], 0.22, D.DNO, 2.65, DR);
  K.box(F, W0 - 0.05, 1.0, -6.58, -6.36, 2.42, 2.66, DR);
  K.tri('X', F, [W0 + 0.02, T0, 2.6], [W0 + 0.02, -6.4, 2.6], [W0 + 0.02, T0, 4.05], '#e3b45a');
  K.box(F, W0 - 0.3, 7.6, -7.4, T0, D.DNO, 0.06, '#cfc4b2');                         // dlážděná terasa
  // jih
  D.okno(F, 'J', T0, -3.8, 0.1, 2.95, 2.2, { ram: RAM, delS: 3 }); D.okno(F, 'J', T0, -1.0, 0.9, 1.95, 1.4, { ram: RAM, delS: 2 });
  D.okno(F, 'J', T0, 2.6, 0.05, 1.0, 2.25, { ram: '#9a6a3a', delS: 1, delV: 2 });
  // západ
  D.okno(F, 'Z', W0, -0.24, 3.0, 1.55, 2.35, { ram: RAM, delS: 2 }); D.okno(F, 'Z', W0, 0.13, 0.55, 2.3, 1.75, { ram: '#6b563f', delS: 1 }); D.okno(F, 'Z', W0, -2.27, 1.05, 1.25, 1.25, { ram: RAM, delS: 2 });
  // východ a sever
  D.okna(F, 'V', W1, [-1.05, 0.55], 3.7, 1.4, 1.4, { ram: RAM, delS: 2 }); D.okno(F, 'V', W1, -2.0, 1.1, 0.7, 0.8, { ram: RAM, delS: 1, lem: '#e6c368', lemS: 0.28 }); D.okno(F, 'V', W1, 1.2, 0.9, 1.4, 1.4, { ram: RAM, delS: 2 });
  D.okna(F, 'S', T1, [-0.6, -2.5], 1.55, 0.75, 0.75, { ram: RAM, delS: 1 });
  for (const [s, w, d] of [[-5.25, 0.55, 0.6], [-0.57, 0.8, 0.9], [2.4, 0.6, 0.65], [5.25, 0.55, 0.6]]) D.stresni(F, hf, s, w, -2.9 - d / 2, -2.9 + d / 2 + 0.15);
  for (const s of [-0.9, 1.8, 5.2]) D.stresni(F, hf, s, 0.7, 2.6, 3.3);
  D.komin(F, -6.33, -1.0, 0.5, 0.5, 5.5, 8.7, '#e6dcc6');
}
