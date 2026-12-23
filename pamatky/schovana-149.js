// Starší rodinný dům se strmou střechou, dvěma vikýři k jihu a přístavky s plochou střechou – podle fotek a výšek z roku 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-5, -5.3], [5, -5.3], [6.7, 5.3], [-6.8, 5]]);
  const ZED = '#e0cb9a', ZEDZ = '#cdb88e', STR = '#6c6b69', RAM = '#3f4e63', SOKL = '#8d8577', DEH = '#6f6c68', T0 = -5.3, tr = -1.8, HR = 7.5;
  // přístavky s plochou střechou na severu a východě, garáž
  D.hmota(F, -6.8, 0.6, 0.4, 5.0, 2.6, ZEDZ); K.box(F, -6.95, 0.75, 0.3, 5.15, 2.6, 2.78, DEH);
  D.hmota(F, 1.7, 6.75, -0.2, 5.3, 3.3, ZED); K.box(F, 1.6, 6.95, -0.3, 5.45, 3.3, 3.5, DEH);
  D.hmota(F, 5.0, 6.8, -2.1, 0, 2.7, ZED); K.box(F, 4.9, 7.2, -2.7, 0.1, 2.7, 2.86, '#8b8781');
  D.hmota(F, 7.4, 12.0, -0.6, 5.4, 2.6, ZED); K.box(F, 7.2, 12.2, -0.9, 5.6, 2.6, 2.8, '#c9c6c0');
  D.obdl(F, 'J', -0.6, 8.2, 11.2, 0.05, 2.15, 0.05, '#4b3527');
  // hlavní dům
  const rez = [[T0 - 0.45, 3.75], [tr, HR], [4.2, 2.95]];
  D.hmota(F, -5, 5, T0, 3.4, 3.2, ZED, { sokl: SOKL, soklH: 0.35 });
  D.strecha(F, -5, 5, rez, STR, { zed: ZED, od: 3.1, t0: T0, t1: 3.6, presah: 0.3, lem: '#4b3a30', hreben: '#5a5957' });
  K.quad('X', F, [-5.02, T0, 0.3], [-5.02, 3.4, 0.3], [-5.02, 3.4, 3.2], [-5.02, T0, 3.2], ZEDZ);          // oprýskaný západní štít
  for (const s of [-2.35, 2.35]) {                                                                         // vikýře s pultovou stříškou
    K.box(F, s - 1.05, s + 1.05, T0 + 0.55, tr - 0.5, 4.2, 5.95, '#b9ab8c'); D.okno(F, 'J', T0 + 0.55, s, 4.55, 1.35, 1.2, { ram: RAM, delS: 2 });
    D.pult(F, s - 1.3, s + 1.3, T0 + 0.15, tr - 0.2, 5.95, 6.55, 0.14, '#625f5c', '#443931');
  }
  D.okna(F, 'J', T0, [-2.7, 2.5], 1.1, 1.35, 1.35, { ram: RAM, delS: 2, lem: '#ead9b0', lemS: 0.12 });
  D.okno(F, 'Z', -5.02, -1.8, 5.2, 0.6, 0.7, { ram: '#5b5148', delS: 1 }); D.obdl(F, 'Z', -5.02, -0.2, 0.7, 0.1, 1.9, 0.05, '#5b4a3c');
  D.okno(F, 'V', 5, -1.6, 3.9, 0.9, 1.9, { ram: RAM, delS: 1 }); D.okno(F, 'V', 5, -3.8, 1.1, 1.1, 1.3, { ram: RAM, delS: 2 }); D.obdl(F, 'J', -2.1, 5.4, 6.3, 0.1, 2.1, 0.05, '#4b2f22');
  K.box(F, 5.05, 6.8, -2.05, -1.95, 2.86, 3.7, '#d9c79c');                                                 // zábradlí balkonu
  D.komin(F, 0.5, -1.5, 0.6, 0.5, 6.8, 8.3, '#b8b0a2'); K.box(F, 0.1, 0.9, -1.95, -1.05, 7.2, 7.62, '#9a4636');
}
