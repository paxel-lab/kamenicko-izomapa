// Vila s valbovou břidlicovou střechou, zelenými okenicemi, jižní lodžií s terasou a prosklenou verandou – podle fotky, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), S0 = -4.5, S1 = 8.6, T0 = -5.7, T1 = 8.0, F = D.ram([[S0, T0], [S1, T0], [S1, T1], [S0, T1]]);   // s = sever, t = západ
  const ZED = '#efe7d4', STR = '#4b5263', MED = '#7fb09c', OK = '#25392f', RAM = '#f4f0e4', SOKL = '#b9b09d', H = 7.9;
  const o = { ram: RAM, okenice: OK, delS: 2, delV: 2, r: 0.09 };
  D.hmota(F, S0, S1, T0, T1, H, ZED, { sokl: SOKL });
  const P = [[S0, T0], [S1, T0], [S1, T1], [S0, T1]];
  K.rimsa(F, P, H - 0.45, 0.4, 0.25, '#e2d6bd'); K.rimsa(F, P, H - 0.08, 0.14, 0.66, MED);
  K.mansarda(F, S0, S1, T0, T1, H, 0.6, 1.0, 4.6, STR, { presah: 0.65 });
  const cs = (S0 + S1) / 2, ct = (T0 + T1) / 2, hw = (S1 - S0) / 2 - 1, pl = (d) => H + 0.6 + 4.6 * (1 - d / hw);      // d = vzdálenost od hřebene
  const okn = (str, u, d0, d1, w, sklo) => {                                                                          // střešní okna podle strany
    const Pt = (x, d) => str === 'S' ? [x, ct + 0.3 + d, pl(d) + 0.12] : str === 'J' ? [x, ct - 0.3 - d, pl(d) + 0.12] : str === 'Z' ? [cs - d, x, pl(d) + 0.12] : [cs + d, x, pl(d) + 0.12];
    K.quad('X', F, Pt(u - w / 2, d1), Pt(u + w / 2, d1), Pt(u + w / 2, d0), Pt(u - w / 2, d0), sklo || '#9fb4c0', [0.25, 1, 0, 0]);
  };
  okn('Z', 1.7, 2.4, 4.9, 4.2, '#bcd3d6'); okn('J', 1.8, 2.6, 4.6, 3.5, '#bcd3d6');
  for (const u of [4.6, 1.0]) okn('S', u, 3.4, 4.5, 0.8); for (const u of [4.8, 4.0, 0.6, -0.2]) okn('V', u, 3.6, 4.7, 0.6);
  D.komin(F, 1.9, 2.4, 1.0, 1.0, 12.4, 14.6, '#c9a878', MED); D.komin(F, 1.9, 0.2, 1.0, 1.0, 12.4, 14.6, '#c9a878', MED);
  // západ: dvě malá a jedno větší okno s okenicemi v patře, okna v přízemí
  D.okno(F, 'S', T1, 5.3, 5.2, 0.8, 1.15, { ...o, delS: 1 }); D.okno(F, 'S', T1, 3.1, 5.2, 0.8, 1.15, { ...o, delS: 1 }); D.okno(F, 'S', T1, -1.4, 4.9, 1.35, 1.7, o);
  D.okno(F, 'S', T1, -1.4, 0.9, 1.6, 1.9, o); D.okno(F, 'S', T1, 3.4, 1.0, 1.35, 1.7, o);
  // sever
  D.okno(F, 'V', S1, 6.3, 4.9, 1.1, 1.5, o); D.okno(F, 'V', S1, 2.9, 4.2, 1.0, 2.4, o); D.okno(F, 'V', S1, -2.6, 4.9, 1.1, 1.5, o); D.okno(F, 'V', S1, 6.3, 1.0, 1.1, 1.5, o);
  K.box(F, S1, 12.6, 0.8, 3.2, 2.75, 3.05, MED); D.sloupky(F, [[12.3, 1.0], [12.3, 3.0]], 0.2, D.DNO, 2.8, '#5f8f7d');
  // jih: okna patra a lodžie se sloupy a terasou nahoře
  D.okna(F, 'Z', S0, [-3.4, 0.0, 4.6], 4.9, 1.3, 1.9, o); D.okna(F, 'Z', S0, [-3.4, -0.6], 0.5, 1.5, 2.4, o);
  K.box(F, -8.6, S0, 1.1, T1, 3.7, 4.15, ZED, { top: '#cfc3ad' }); K.box(F, -8.6, S0, 1.1, T1, D.DNO, 0.15, SOKL, { top: '#d9cdb8' });
  D.sloupky(F, [[-8.3, 1.4], [-8.3, 3.5], [-8.3, 5.6], [-8.3, 7.7], [-6.3, 7.7], [-6.3, 1.4]], 0.5, 0, 3.7, ZED);
  for (const [a, b] of [[[-8.5, 7.9], [-8.5, 1.2]], [[-4.6, 7.9], [-8.5, 7.9]], [[-8.5, 1.2], [-4.6, 1.2]]]) K.balustrada(F, a, b, 4.15, 0.85, '#3b4a43', { krok: 0.6 });
  // východ: nízká prosklená veranda s měděnou střechou
  D.hmota(F, -3.7, 7.6, -8.3, T0, 0.7, ZED); K.box(F, -3.6, 7.5, -8.2, T0, 0.7, 2.7, '#4a6460'); K.box(F, -3.9, 7.8, -8.6, T0, 2.7, 3.05, MED);
  D.okna(F, 'J', -8.2, [-2.5, 0.0, 2.5, 5.0], 0.8, 2.0, 1.8, { ram: '#6f9e8c', delS: 3 }); D.okno(F, 'Z', -3.6, -6.9, 0.8, 2.1, 1.8, { ram: '#6f9e8c', delS: 3 });
  D.okna(F, 'J', T0, [-2.4, 2.0, 6.2], 4.9, 1.3, 1.6, o);
}
