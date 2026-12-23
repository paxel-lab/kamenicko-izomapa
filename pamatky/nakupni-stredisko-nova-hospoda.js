// Nákupní středisko Nová Hospoda (Pražská 400) s čerpací stanicí KM-PRONA – podle vlastních fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), S0 = -19.7, S1 = 19.8, T0 = -1.7, T1 = 10.7, F = D.ram([[S0, T0], [S1, T0], [0, -8]]);          // s = jihovýchod, t = severovýchod; průčelí na −t
  const ZL = '#edc453', STR = '#4a4b50', LEM = '#2f3034', KAM = '#c2a878', RAM = '#f3f1ea', MOD = '#2a6fc0', DR = '#5a3a30', H = 4.7, tr = 4.5, HR = 9.0, k = (HR - H) / (tr - T0);
  D.hmota(F, S0, S1, T0, T1, H, ZL, { sokl: KAM, soklH: 0.75 }); D.hmota(F, 5.6, S1, T1, 14.1, 3.2, ZL);
  const rez = [[T0 - 0.7, H - 0.7 * k], [tr, HR], [T1 + 0.6, HR - k * (T1 + 0.6 - tr)]];
  const hf = D.strecha(F, S0, S1, rez, STR, { zed: ZL, od: H - 0.6, t0: T0, t1: T1, presah: 0.4, lem: LEM, hreben: '#3d3e42' });
  D.pult(F, 5.4, S1 + 0.4, T1 + 0.5, 14.6, hf(T1 + 0.5) - 0.15, 2.6, 0.14, STR, LEM);
  // výlohy a vstupy
  const v = { ram: RAM, delS: 3, sviti: 0.6 };
  D.okna(F, 'J', T0, [-16.6, -12.6, -8.6, -4.6], 0.8, 3.1, 1.9, v); D.okna(F, 'J', T0, [2.6, 7.6, 16.8], 0.8, 3.1, 1.9, v); D.okna(F, 'J', T0, [-1.2, 11.2, 13.8], 0.1, 2.0, 2.6, { ...v, delS: 2 });
  D.obdl(F, 'J', T0, -18, -5, 3.1, 4.0, 0.06, '#e9b03c'); D.obdl(F, 'J', T0, 9.4, 15.2, 3.05, 4.0, 0.06, '#e9edf2');
  for (let i = 0; i < 14; i++) D.obdl(F, 'J', T0, -17.2 + i * 0.85 + (i > 8 ? 0.6 : 0), -16.7 + i * 0.85 + (i > 8 ? 0.6 : 0), 3.3, 3.8, 0.1, MOD); for (let i = 0; i < 8; i++) D.obdl(F, 'J', T0, 9.8 + i * 0.62, 10.2 + i * 0.62, 3.3, 3.8, 0.1, MOD);
  D.obdl(F, 'J', T0, 0.2, 5.0, 0.7, 4.0, 0.02, '#c9cbcc'); D.okno(F, 'J', T0, 2.6, 0.8, 3.1, 1.9, v);
  // vikýře se sedlovou stříškou a dřevěným štítkem
  const vik = (s, str) => {
    const z = str === 'J' ? -1 : 1, tv = str === 'J' ? T0 + 0.7 : T1 - 0.6, h = hf(tv), G = F.sub(s, tv, z < 0 ? Math.PI : 0);
    K.box(G, -1.15, 1.15, -3.0, 0, h - 0.4, h + 1.35, DR); D.okno(G, 'S', 0, 0, h + 0.05, 1.8, 1.15, { ram: RAM, delS: 2 });
    K.sedlo(G, -1.15, 1.15, -4.4, 0.1, h + 1.35, 0.95, STR, { osa: 't', presah: 0.25, stit: DR });
  };
  for (const s of [-13.6, 11.6]) vik(s, 'J'); for (const s of [-17.2, -13.2, -9.4, -5.4, 1.6, 8.2, 12.2, 17.0]) vik(s, 'S');
  for (const s of [-10.4, -8.9, -2.4, -0.9, 6.0, 7.5, 16.4]) D.stresni(F, hf, s, 0.8, 0.4, 1.6);
  D.komin(F, -7, tr + 0.4, 0.6, 0.6, 8.6, 9.9, '#8b8781');
  // štít k severozápadu
  D.okna(F, 'Z', S0, [tr - 0.7, tr + 0.7], 7.0, 0.55, 0.7, { ram: RAM, delS: 1 }); D.okno(F, 'Z', S0, tr + 0.4, 4.6, 3.6, 1.35, { ram: RAM, delS: 3 }); D.okna(F, 'V', S1, [tr - 0.7, tr + 0.7], 7.0, 0.55, 0.7, { ram: RAM, delS: 1 }); D.okno(F, 'V', S1, tr, 4.6, 3.6, 1.35, { ram: RAM, delS: 3 });
  // restaurace Nový Přístav: nízký přístavek před štítem
  D.hmota(F, -25.6, S0, -0.4, 11.2, 3.3, '#d9d2c2'); K.box(F, -25.9, S0, -0.7, 11.4, 3.3, 3.55, '#c8bda8');
  D.okna(F, 'Z', -25.6, [1.8, 5.4, 9.0], 0.3, 3.2, 2.2, { ram: '#3b69b0', delS: 3, sviti: 0.6 }); D.okno(F, 'J', -0.4, -22.7, 0.3, 4.6, 2.2, { ram: '#3b69b0', delS: 3, sviti: 0.6 });
  D.obdl(F, 'Z', -25.6, 0.2, 10.4, 2.55, 3.3, 0.12, '#a52a44'); D.obdl(F, 'J', -0.4, -25.3, -20.2, 2.55, 3.3, 0.12, '#a52a44'); D.obdl(F, 'J', -0.4, -24.2, -21.2, 2.7, 3.15, 0.16, '#f0e6d2');
  // zadní trakt s parkovištěm na střeše
  D.hmota(F, -24.4, -3.2, 11.4, 24.0, 3.55, ZL, { top: '#b5b1a7' }); for (const [a, b] of [[[-24.3, 24], [-3.2, 24]], [[-3.2, 24], [-3.2, 12]], [[-24.3, 11.6], [-24.3, 24]]]) K.balustrada(F, a, b, 3.55, 0.9, '#dfe3e6', { krok: 1.5, sokl: false });
  // --- čerpací stanice: modrý lem, dva sloupy s bílými pylony a táhly, stojany ---
  const C0 = -1.5, C1 = 9.9, B0 = -12.0, B1 = -4.2, HS = 5.0;
  K.box(F, C0, C1, B0, B1, HS - 0.75, HS, MOD, { top: '#d9dbda', dno: true }); K.box(F, C0 + 0.05, C1 - 0.05, B0 - 0.06, B0, HS - 0.18, HS + 0.02, '#8fc0ea'); D.napis(F, 'J', B0 - 0.06, 1.0, HS - 0.68, 'KM-PRONA', 0.55, '#ffffff', { k: 0.05, aw: [0.5, 1, 0, 0] });
  D.pult(F, C0 + 1, C1 - 1, B1, T0, HS - 0.4, HS - 0.75, 0.06, '#cfdbe2', '#9fb0ba');
  for (const s of [1.6, 6.8]) {
    K.valec(F, s, -8.1, 0.32, D.DNO, HS, 8, '#8fa9c4'); K.valec(F, s, -8.1, 0.16, HS, HS + 2.1, 6, '#f2f3f3');
    for (const [a, b] of [[-2.4, -3.4], [2.4, -3.4], [-2.4, 3.4], [2.4, 3.4]]) K.tram(F, [s, -8.1, HS + 2.05], [s + a, -8.1 + b, HS + 0.05], 0.09, 0.09, '#eef0f0');
    K.box(F, s - 0.9, s + 0.9, -8.9, -7.3, D.DNO, 0.2, '#d2cfc6'); K.box(F, s - 1.55, s - 0.9, -8.5, -7.7, 0.1, 1.75, '#e9eced'); K.box(F, s - 1.58, s - 0.88, -8.53, -7.67, 1.45, 1.8, MOD); K.box(F, s + 0.9, s + 1.55, -8.5, -7.7, 0.1, 1.75, '#e9eced');
  }
}
