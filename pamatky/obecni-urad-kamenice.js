// Obecní úřad a kulturní centrum Kamenice: sál s hodinami v průčelí, nízká spojovací část, úřední křídlo – podle vlastních fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-43.6, -21.4], [-15.5, -21.3], [-43.6, 21.3], [33.5, -21.3], [24.8, 16]], 0.05);        // s = východ-jihovýchod, t = sever-severovýchod
  const ZED = '#ece4d3', ATI = '#5d656b', DEH = '#b9bcbb', DEH2 = '#c4c6c4', SOKL = '#6d7073', RAM = '#4d4f52', HN = '#6b3f2a', FV = '#27374d';
  const o = { ram: RAM, r: 0.08, delS: 1 };
  // --- kulturní centrum: přízemní obvod a vyvýšený sál ---
  const P = [[-43.6, -21.4], [-15.5, -21.4], [-15.5, 21.4], [-43.6, 21.4]];
  K.hranol(F, P, D.DNO, 5.0, ZED, { vicko: false }); K.hranol(F, K.odsad(P, 0.05), D.DNO, 0.45, SOKL, { vicko: false }); D.atika(F, P, 4.75, 0.45, ZED, DEH, ATI);
  const Q = [[-37.2, -21.5], [-20.6, -21.5], [-20.6, 17.6], [-37.2, 17.6]];
  K.hranol(F, Q, 4.6, 10.0, ZED, { vicko: false }); D.atika(F, Q, 9.75, 0.4, ZED, DEH2, ATI); K.box(F, -37.2, -20.6, -21.52, -21.3, D.DNO, 10.1, ZED);
  for (let i = 0; i < 6; i++) {                                                             // pilíře a okna horního patra na dlouhých stranách
    const t = -18 + i * 6.4;
    for (const [str, poz, x] of [['Z', -37.2, -37.45], ['V', -20.6, -20.6]]) { K.box(F, x, x + 0.25, t - 3.4, t - 2.9, 5.0, 9.8, ZED); if (i < 6) D.okna(F, str, poz, [t - 1.6, t, t + 1.6], 6.3, 1.15, 1.75, o); }
    D.okna(F, 'Z', -43.6, [t - 2.0, t, t + 2.0], 1.7, 1.2, 1.55, o); if (i > 3) D.okna(F, 'V', -15.5, [t - 1, t + 1], 1.7, 1.2, 1.55, o);
  }
  D.obdl(F, 'Z', -43.6, 8.6, 9.7, 0.2, 2.5, 0.1, '#e8ecec'); D.obdl(F, 'Z', -43.6, -9.8, -8.7, 0.2, 2.5, 0.1, '#e8ecec');
  // průčelí: zapuštěné okno s velkými žlutými hodinami, dva plakáty, markýza, vchod a vývěsky
  const c = -28.9, f = -21.52, ZL = '#e8d21f';
  D.obdl(F, 'J', f, c - 2.5, c + 2.5, 5.5, 8.9, 0.02, '#cfc6b3'); D.okno(F, 'J', f, c, 5.8, 4.4, 2.8, { ram: HN, r: 0.16, delS: 3, sviti: 0.4 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = c + Math.cos(a) * 1.15, h = 7.2 + Math.sin(a) * 1.15; D.obdl(F, 'J', f, x - 0.19, x + 0.19, h - 0.19, h + 0.19, 0.12, ZL, [0.6, 1, 0, 0]); }
  D.obdl(F, 'J', f, c - 0.1, c + 0.1, 6.5, 8.0, 0.14, ZL, [0.6, 1, 0, 0]); D.obdl(F, 'J', f, c - 0.75, c + 0.35, 7.12, 7.3, 0.14, ZL, [0.6, 1, 0, 0]);
  D.obdl(F, 'J', f, c - 6.9, c - 3.8, 5.4, 9.1, 0.12, '#54595e'); D.obdl(F, 'J', f, c - 6.6, c - 4.1, 6.9, 7.6, 0.14, '#d9dcd9'); D.obdl(F, 'J', f, c - 6.6, c - 4.1, 5.8, 6.4, 0.14, '#b8bcb9');
  D.obdl(F, 'J', f, c + 4.2, c + 6.4, 5.1, 9.2, 0.12, '#2a74b8'); D.obdl(F, 'J', f, c + 4.4, c + 6.2, 8.2, 8.9, 0.14, '#f0df4a'); D.obdl(F, 'J', f, c + 4.5, c + 6.1, 6.6, 7.9, 0.14, '#7fb7dd');
  K.box(F, -37.0, -20.8, f - 1.7, f, 3.75, 4.15, ATI, { top: '#7a8288' }); D.okno(F, 'J', f, c, 0.1, 3.2, 3.3, { ram: HN, delS: 4, r: 0.14, sviti: 0.6 });
  for (const u of [c - 5.4, c + 5.4]) D.okno(F, 'J', f, u, 1.1, 4.6, 1.5, { ram: '#34373a', delS: 3, sklo: '#dfe3df', sviti: 0 });
  K.box(F, -36, -21.5, f - 4.6, f, D.DNO, 0.1, '#b9b3a6');
  // technika na střechách
  K.box(F, -36.2, -21.8, 18.1, 19.9, 5.0, 8.4, '#cdd2d4'); K.box(F, -41.2, -37.9, -15.6, -9.6, 5.0, 6.3, '#c6cccf'); K.box(F, -20.3, -19.6, 5, 8.4, 5.0, 6.2, '#c6cccf');
  // --- spojovací část ---
  const L = [[-15.5, -20.8], [-15.0, -11.8], [-13.2, -8.7], [-9.7, -5.8], [-5.7, -4.6], [-3.2, -4.5], [-3.2, -3.0], [22.5, -2.8], [16, 9.8], [-15.5, 9.6]];
  K.hranol(F, L, D.DNO, 5.0, ZED, { vicko: false }); D.atika(F, L, 4.75, 0.42, ZED, DEH, ATI);
  D.okna(F, 'J', -3.0, [0.2, 3.4, 6.6, 9.8, 13.0, 16.2, 19.2], 0.9, 2.0, 2.1, { ...o, delS: 2, sviti: 0.5 }); for (let i = 0; i < 12; i++) D.okno(F, 'S', 9.65, -13.6 + i * 2.35, 1.8, 1.25, 1.5, o);
  const fv = (s0, s1, t0, t1) => { for (let s = s0; s < s1 - 0.5; s += 1.15) K.quad('X', F, [s, t0, 5.1], [s + 1.05, t0, 5.1], [s + 1.05, t1, 5.45], [s, t1, 5.45], FV); };
  fv(-13, 14, 4.3, 6.0); fv(-13, 14, 6.4, 8.1); fv(-13, 5.5, -2.0, -0.4); fv(-13, 5.5, -0.1, 1.4);
  for (const [s, t, col] of [[-6.5, -9.6, '#33476f'], [0.4, -9, '#e6e7e4'], [7, -7, '#e6e7e4'], [12.6, -6.6, '#e6e7e4']]) { K.valec(F, s, t, 0.08, D.DNO, 2.4, 5, '#8a8d8f'); K.jehlan(F, s, t, 2.5, 0.1, 2.35, 3.1, 4, col, { buf: 'X' }); }   // slunečníky na předzahrádce
  // --- úřední křídlo ---
  const U = F.sub(29.1, -2.75, 31 * Math.PI / 180), W = [[-6.05, -18.5], [6.05, -18.5], [6.05, 18.5], [-6.05, 18.5]];       // s' = východ, t' = sever
  K.hranol(U, W, D.DNO, 8.2, ZED, { vicko: false }); K.hranol(U, K.odsad(W, 0.05), D.DNO, 0.5, SOKL, { vicko: false }); D.atika(U, W, 7.95, 0.4, ZED, DEH2, ATI);
  for (let i = 0; i < 14; i++) { const t = -15.6 + i * 2.35; if (t < 4.2) D.okno(U, 'Z', -6.05, t, 1.5, 1.4, 1.6, o); D.okno(U, 'Z', -6.05, t, 5.2, 1.4, 1.6, o); D.okna(U, 'V', 6.05, [t], 1.5, 1.3, 1.5, o); D.okno(U, 'V', 6.05, t, 5.2, 1.3, 1.5, o); }
  K.box(U, -5.9, 6.05, -21.2, -18.5, 3.3, 3.75, ATI); D.sloupky(U, [[-5.6, -20.9]], 0.3, D.DNO, 3.3, ATI); K.box(U, 5.6, 6.05, -21.2, -18.5, D.DNO, 3.3, ATI); D.okno(U, 'J', -18.5, -0.6, 0.15, 9.2, 2.9, { ram: '#3d4144', delS: 6, sviti: 0.6 }); D.okno(U, 'J', -18.5, 2.4, 5.1, 2.2, 1.7, { ...o, delS: 2 });
  for (let i = 0; i < 11; i++) { const t = -5.6 + i * 1.65; for (const [a, b] of [[-4.2, 3.4]]) if (!(i === 3 || i === 4)) K.quad('X', U, [a, t, 8.3], [b, t, 8.3], [b, t + 1.05, 8.62], [a, t + 1.05, 8.62], FV); else K.quad('X', U, [a, t, 8.3], [a + 4, t, 8.3], [a + 4, t + 1.05, 8.62], [a, t + 1.05, 8.62], FV); }
}
