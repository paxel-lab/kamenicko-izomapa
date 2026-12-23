// Rodinný dům s polovalbou, kamenným soklem a krytou jižní verandou – podle dvou fotek, ortofota a výšek z roku 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-5.9, -5.1], [3.3, -5.1], [5.9, 5.1], [-5.9, 5.1]]);     // s = sever, t = západ
  const ZED = '#e9dcc2', STR = '#57504f', LEM = '#3a3130', RAM = '#5b4232', KAM = '#b79a8a', HR = 8.7, k = 0.86;
  D.hmota(F, -5.9, 3.3, -5.1, 5.1, 4.7, ZED, { sokl: KAM, soklH: 0.95 }); D.hmota(F, 3.0, 5.9, -0.9, 5.1, 4.7, ZED, { sokl: KAM, soklH: 0.95 });
  // hlavní střecha podél t (východ–západ), na východě polovalba, na západě plná valba
  const G = F.sub(0, 0, Math.PI / 2), rez = [[-3.3 - 0.6, HR - k * (1.3 + 3.9)], [1.3, HR], [5.9 + 0.6, HR - k * (6.5 - 1.3)]];   // t' = −s
  const eav = rez[0][1];
  const hf = D.strecha(G, -5.1, 5.1, rez, STR, { zed: ZED, od: 4.6, t0: -3.3, t1: 5.9, presah: 0.55, lem: LEM, hreben: '#4a4443', valbaZ: [7.2, 1.4], valbaV: [eav + 0.001, 4.2] });
  D.strecha(F, 0.5, 5.9, [[-1.45, 4.25], [2.1, 7.45], [5.7, 4.25]], STR, { zed: ZED, od: 4.2, t0: -0.9, t1: 5.1, presah: 0.45, lem: LEM, hreben: '#4a4443' });
  D.komin(F, -0.6, -1.4, 0.6, 0.9, 7.6, 9.4, '#c9b79e');
  D.stresni(G, hf, -0.6, 0.8, 3.6, 4.7); D.stresni(G, hf, 2.2, 0.8, 3.6, 4.7);
  // východní štít
  const o = { ram: RAM, delS: 2, sklo: '#4d7f9c' };
  D.okna(F, 'J', -5.1, [-3.9, 1.0], 1.75, 1.5, 1.35, o); D.okno(F, 'J', -5.1, -1.35, 4.9, 1.6, 1.25, { ...o, delS: 3 });
  // jižní veranda: pultová střecha na kamenných pilířích
  const J = F.sub(0, 0, -Math.PI / 2);                                                       // s' = −t, t' = s
  D.pult(J, -4.6, 2.5, -10.1, -5.85, 3.05, 4.55, 0.16, STR, LEM); K.box(F, -9.9, -5.9, -2.3, 4.4, D.DNO, 0.55, KAM, { top: '#c8b8a8' });
  D.sloupky(F, [[-9.6, -2.0], [-9.6, 1.1], [-9.6, 4.1]], 0.5, 0.5, 3.1, KAM); K.box(F, -9.8, -9.4, -2.3, 4.4, 2.85, 3.1, '#6b4a34');
  D.okna(F, 'Z', -5.9, [-3.6], 1.75, 1.3, 1.35, o); D.okno(F, 'Z', -5.9, 0.2, 0.6, 1.1, 2.1, { ram: RAM, sklo: '#6b4a34', delS: 1 }); D.okno(F, 'Z', -5.9, 2.7, 1.5, 1.6, 1.4, o);
  // západ a sever
  D.okna(F, 'S', 5.1, [-3.2, 0.6, 4.0], 1.75, 1.4, 1.35, o); D.okno(F, 'V', 5.9, 2.1, 1.75, 1.4, 1.35, o); D.okno(F, 'V', 5.9, 2.1, 4.9, 1.0, 1.1, o);
  // zádveří na severu
  D.hmota(F, 3.3, 5.0, -3.4, -0.9, 3.0, ZED, { sokl: KAM, soklH: 0.9 }); K.box(F, 3.2, 5.4, -3.7, -0.8, 3.0, 3.3, STR); D.obdl(F, 'V', 5.0, -2.7, -1.6, 0.4, 2.6, 0.05, '#5a3c28');
}
