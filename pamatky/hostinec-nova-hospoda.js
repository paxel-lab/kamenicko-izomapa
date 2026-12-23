// Hostinec Nová Hospoda (1781): dlouhý přízemní dům u silnice, bílé pole s nápisem, vikýře, štít s nápisem HOSTINEC – podle fotek a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), S0 = -19.5, S1 = 19.8, T0 = -8.1, T1 = 1.6, F = D.ram([[S0, T0], [S1, T0], [S1, T1], [S0, T1]]);   // s = jihovýchod, t = severovýchod; silnice na −t
  const OKR = '#cf9742', BILA = '#f0ebdd', SOKL = '#8d6b49', STR = '#9c5f46', LEM = '#6d3a28', NAP = '#5a2f27', RAM = '#f4efe2', H = 4.5, tr = -3.1, HR = 8.5;
  D.hmota(F, S0, S1, T0, T1, H, OKR, { sokl: SOKL, soklH: 0.95 });
  const k = (HR - H) / (tr - T0), rez = [[T0 - 0.35, H - 0.35 * k], [tr, HR], [T1 + 0.35, H - 0.35 * k]];
  const hf = D.strecha(F, S0, S1, rez, STR, { zed: BILA, od: H - 0.9, t0: T0, t1: T1, presah: 0.12, lem: LEM, hreben: '#94533a', zlab: '#7c8084' });
  D.obdl(F, 'J', T0, S0, S1, 2.95, H, 0.03, BILA); D.obdl(F, 'J', T0, 9.6, S1, 2.8, H - 1.0, 0.03, BILA);        // bílý pás pod okapem, u štítu širší
  D.napis(F, 'J', T0, 11.2, 2.98, 'HOSTINEC', 1.0, NAP); D.napis(F, 'J', T0, -12.6, 3.12, 'BOWLING BAR', 0.8, NAP);
  // silniční průčelí
  const o = { ram: RAM, lem: RAM, lemS: 0.16, delS: 2, sklo: '#3a3f42' };
  D.okno(F, 'J', T0, 17.0, 1.1, 1.35, 1.5, o); D.okno(F, 'J', T0, 12.6, 1.1, 1.1, 1.4, o); D.okno(F, 'J', T0, 9.4, 1.0, 1.1, 1.5, o); D.okno(F, 'J', T0, 8.0, 0.2, 1.0, 2.3, { ...o, sklo: '#d9d4c6', delS: 1 }); D.okno(F, 'J', T0, 5.2, 1.0, 2.2, 1.45, { ...o, delS: 3 });
  D.obdl(F, 'J', T0, 1.0, 2.8, 0.2, 2.4, 0.05, '#5b3f30'); D.pult(F, 0.8, 3.0, T0 - 0.95, T0, 2.35, 3.0, 0.08, '#2f6b4c', '#23533a');
  D.okna(F, 'J', T0, [-1.6, -5.4, -9.2, -13.0, -16.8], 1.0, 1.3, 1.75, o);
  // vikýře k silnici
  for (const s of [3.3, 7.8, 12.3]) {
    const tv = -6.9, a = 0.95; K.box(F, s - a, s + a, tv, tr - 0.6, hf(tv) - 0.3, 6.95, '#c9964f'); D.okno(F, 'J', tv, s, 5.75, 1.25, 1.05, { ram: RAM, delS: 2 });
    K.valba(F, s - a, s + a, tv, tr + 0.4, 6.95, 0.75, STR, { presah: 0.28, valba: [0.9, 0.9] });
  }
  D.komin(F, S1 - 0.5, tr, 0.9, 0.9, 7.6, 9.4, '#9a4b36'); D.komin(F, 14.5, tr + 1.6, 0.6, 0.9, 6.8, 9.3, '#9a4b36'); D.komin(F, -10, tr - 0.2, 0.5, 0.5, 8.0, 9.2, '#4a4540');
  // štít k jihovýchodu: nápis, dvě okna, markýza, předzahrádka
  D.napis(F, 'V', S1, T0 + 1.45, 4.1, 'HOSTINEC', 1.0, NAP); D.obdl(F, 'V', S1, T0, T1, H - 0.8, H, 0.02, BILA);
  D.okna(F, 'V', S1, [tr - 1.05, tr + 1.05], 5.35, 1.0, 1.3, { ram: '#3f5f8e', lem: '#d9a441', lemS: 0.2, delS: 2 }); D.okna(F, 'V', S1, [tr - 1.9, tr + 1.7], 1.0, 1.2, 1.6, o);
  const V = F.sub(0, 0, Math.PI / 2); D.pult(V, T0 + 0.4, T1 - 1.2, -S1 - 2.6, -S1, 2.6, 3.35, 0.08, '#4a302a', '#efe9dc');
  K.box(F, S1, S1 + 5.0, T0 + 0.8, T1 - 0.5, D.DNO, 0.35, '#8f8a80', { top: '#a79b86' });
  for (const [a, b] of [[[S1 + 4.9, T0 + 0.9], [S1 + 4.9, T1 - 0.6]], [[S1, T0 + 0.9], [S1 + 4.9, T0 + 0.9]], [[S1 + 4.9, T1 - 0.6], [S1 + 0.8, T1 - 0.6]]]) K.balustrada(F, a, b, 0.35, 1.0, '#5b3c28', { krok: 1.2 });
  for (const t of [-5.8, -3.2, -0.8]) for (const s of [S1 + 1.6, S1 + 3.6]) K.box(F, s - 0.4, s + 0.4, t - 0.7, t + 0.7, 0.95, 1.1, '#8a5a36');
  // dvorní křídlo s valbou, přístavky s plochou střechou, trakt bowlingu na severozápadě
  D.hmota(F, 0.6, 9.0, T1, 4.7, 4.5, OKR); D.strecha(F.sub(0, 0, Math.PI / 2), -2.5, 4.7, [[-9.4, 4.2], [-4.8, 8.0], [-0.2, 4.2]], STR, { presah: 0.35, lem: LEM, valbaV: [4.201, 3.6], hreben: '#94533a' });
  D.hmota(F, -19.8, 0.5, T1, 8.0, 4.1, '#d8c7a1'); K.box(F, -20.0, 0.7, T1 + 0.1, 8.2, 4.1, 4.3, '#c9cbca');
  D.hmota(F, 9.0, 14.0, T1, 4.7, 3.4, '#e6e0d2'); K.box(F, 9.0, 14.2, T1, 4.9, 3.4, 3.6, '#d5d6d4');
  D.hmota(F, -24.2, S0, -7.6, 3.2, 4.3, OKR, { sokl: SOKL, soklH: 1.4 }); K.box(F, -24.5, S0, -7.9, 3.4, 4.3, 4.55, '#d5d6d4'); D.okna(F, 'J', -7.6, [-21.9], 2.0, 1.4, 1.2, o);
}
