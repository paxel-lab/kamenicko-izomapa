// Přízemní rodinný dům s nesouměrnou sedlovou střechou a krytou terasou na jihu – podle fotek.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-5.7, -4.5], [5.7, -4.5], [5.7, 4.5], [-5.7, 4.5]]);
  const ZED = '#e9b95f', TAS = '#a94a40', DR = '#b98444', RAM = '#6f4527', SOKL = '#8c6a4c', S0 = -5.75, S1 = 5.75, T0 = -4.5, T1 = 4.5, tr = 1.0, HR = 6.5;
  const rez = [[T0 - 0.65, HR - 0.6 * (tr - T0 + 0.65)], [tr, HR], [T1 + 0.6, HR - 0.62 * (T1 + 0.6 - tr)]];
  D.hmota(F, S0, S1, T0, T1, 3.1, ZED, { sokl: SOKL, soklH: 0.2 });
  const hf = D.strecha(F, S0, S1, rez, TAS, { zed: ZED, od: 3.0, t0: T0, t1: T1, presah: 0.75, lem: DR, hreben: '#8d3b33', zlab: '#6d4030' });
  D.komin(F, 0, 1.5, 0.75, 0.5, 5.6, 7.3, '#a9674c');
  for (const s of [-2.4, 0, 2.6]) D.stresni(F, hf, s, 0.8, -1.9, -0.7);
  // terasa s plechovou stříškou na dřevěných sloupcích
  K.box(F, -6.7, 7.4, -8.6, T0, D.DNO, 0.06, '#d8cdbb');
  D.pult(F, -5.4, 1.4, -8.2, T0 - 0.3, 2.25, 2.62, 0.14, '#a5534a', DR);
  D.sloupky(F, [[-5.15, -7.9], [-2.0, -7.9], [1.15, -7.9]], 0.2, D.DNO, 2.3, DR); K.box(F, -5.3, 1.3, -8.0, -7.8, 2.08, 2.28, DR);
  K.valec(F, 0.3, -7.2, 0.12, 2.4, 3.3, 7, '#c9cdd0');
  D.okna(F, 'J', T0, [-4.2, 3.2, 5.0], 1.0, 0.9, 1.2, { ram: RAM }); D.okno(F, 'J', T0, -1.8, 0.1, 1.8, 2.1, { ram: RAM, delS: 2 }); D.okno(F, 'J', T0, 1.6, 0.1, 1.0, 2.1, { ram: RAM, sklo: '#5b3a24', delS: 1 });
  // západní štít: okno v podkroví, dveře na zahradu a okno
  D.okno(F, 'Z', S0, 1.0, 3.95, 2.1, 1.05, { ram: RAM, delS: 3 }); D.okno(F, 'Z', S0, 0.9, 0.95, 2.8, 1.2, { ram: RAM, delS: 3 }); D.okno(F, 'Z', S0, 0.9, 0.1, 0.9, 2.0, { ram: RAM, delS: 1 }); D.okno(F, 'Z', S0, -2.9, 0.95, 1.1, 1.2, { ram: RAM, delS: 2 });
  D.okno(F, 'V', S1, 1.0, 3.75, 2.2, 1.2, { ram: RAM, delS: 3 }); D.okno(F, 'V', S1, 1.1, 0.95, 1.5, 1.3, { ram: RAM, delS: 2 }); D.okna(F, 'V', S1, [-1.6, -3.0], 1.1, 0.5, 0.9, { ram: RAM, delS: 1 });
}
