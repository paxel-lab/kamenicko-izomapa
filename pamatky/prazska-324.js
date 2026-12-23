// Vila s polovalbovou střechou a příčným štítem k silnici – podle fotek (nová tmavá krytina z roku 2026) a výšek z roku 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-4.3, -4.7], [6.5, -4.7], [6.6, 5.9], [-4.3, 5.9]]);   // s = jihovýchod, t = severovýchod (k silnici)
  const ZED = '#f3f0e6', STR = '#54423c', LEM = '#3c2f2a', RAM = '#5a3d28', SOKL = '#a9a093', DR = '#5b4030';
  const S0 = -4.35, S1 = 6.55, T0 = -4.7, T1 = 5.9, tr = 0.6, HR = 9.2, k = 0.87;
  D.hmota(F, S0, S1, T0, T1, 4.5, ZED, { sokl: SOKL });
  const rez = [[T0 - 0.55, HR - k * (tr - T0 + 0.55)], [tr, HR], [T1 + 0.55, HR - k * (T1 + 0.55 - tr)]];
  const hf = D.strecha(F, S0, S1, rez, STR, { zed: ZED, od: 4.4, t0: T0, t1: T1, presah: 0.5, lem: LEM, hreben: '#46362f', valbaZ: [7.2, 1.7], valbaV: [7.2, 1.7] });
  // příčný štít k silnici
  const G = F.sub(1.3, 0, 0); K.box(G, -2.5, 2.5, 1.5, T1 + 0.25, 3, 5.75, ZED); K.box(G, -2.5, 2.5, T1 - 0.5, T1 + 0.25, D.DNO, 5.75, ZED);
  D.strecha(G.sub(0, 0, Math.PI / 2), 1.0, T1 + 0.25, [[-3.0, 5.6], [0, 8.35], [3.0, 5.6]], STR, { zed: ZED, od: 5.7, t0: -2.5, t1: 2.5, presah: 0.45, lem: LEM, hreben: '#46362f' });
  D.okno(G, 'S', T1 + 0.25, 0, 4.7, 1.3, 1.3, { ram: RAM, delS: 2 }); D.okno(G, 'S', T1 + 0.25, 0, 1.2, 1.4, 1.5, { ram: RAM, delS: 2 });
  D.okna(F, 'S', T1, [5.2, -2.8], 1.2, 1.1, 1.5, { ram: RAM, delS: 2 });
  // štítové strany
  D.okna(F, 'V', S1, [-0.9, 1.0], 5.0, 0.8, 1.2, { ram: RAM, delS: 1 }); D.okna(F, 'V', S1, [-2.6, 2.6], 1.2, 1.2, 1.4, { ram: RAM, delS: 2 });
  D.okna(F, 'Z', S0, [-0.9, 1.9], 5.0, 1.0, 1.2, { ram: RAM, delS: 2 }); D.okno(F, 'Z', S0, -3.6, 1.3, 0.9, 1.2, { ram: RAM });
  // severozápadní přístavek s terasou a cihlovou zídkou
  D.hmota(F, -6.6, S0, -2.6, 3.5, 2.9, '#e4ddcc'); K.deska(F, [[-6.6, -2.6], [S0, -2.6], [S0, 3.5], [-6.6, 3.5]], 2.95, '#9d978c');
  K.box(F, -6.7, -6.45, -2.7, 3.6, 2.6, 3.75, '#b5aa97'); K.box(F, -6.7, S0, -2.7, -2.45, 2.6, 3.75, '#b5aa97'); K.box(F, -6.7, S0, 3.35, 3.6, 2.6, 3.75, '#b5aa97');
  D.okno(F, 'Z', -6.6, 0.4, 0.3, 4.4, 2.0, { ram: '#efece4', delS: 5, delV: 1 });
  // zahradní strana (jihozápad): zádveří se stříškou, okna, krytá pergola
  D.hmota(F, -3.5, 0.95, -5.9, T0, 3.0, ZED); D.pult(F, -3.8, 1.25, -6.35, -4.6, 3.0, 4.5, 0.14, STR, LEM);
  D.obdl(F, 'J', -5.9, -1.6, -0.6, 0.05, 2.1, 0.06, DR); D.okna(F, 'J', -5.9, [-2.6, 0.2], 1.1, 0.7, 1.0, { ram: RAM, delS: 1 });
  D.pult(F, -2.2, 0.1, -7.1, -5.9, 2.35, 2.75, 0.12, STR, LEM); D.sloupky(F, [[-2.05, -6.95], [-0.05, -6.95]], 0.14, D.DNO, 2.4, DR);
  D.okno(F, 'J', T0, 3.8, 1.0, 1.4, 1.4, { ram: RAM, delS: 2 });
  D.pult(F, 2.4, 6.6, -8.0, T0, 2.4, 3.0, 0.14, STR, DR); D.sloupky(F, [[2.6, -7.8], [4.5, -7.8], [6.4, -7.8]], 0.18, D.DNO, 2.45, DR);
  for (const s of [-1.75, 2.3]) D.stresni(F, hf, s, 0.8, -3.6, -2.5);
  D.komin(F, -0.5, 0.9, 1.0, 0.6, 8.2, 10.2, '#b9835a');
}
