// Zámek Olešovice: žlutá budova s červenohnědou mansardovou střechou a vikýři, nižší spojovací křídlo, východní věžička nad vysokým suterénem a schodiště – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-20.6, -12.4], [-4.4, -11.4], [-20.6, 7.6]], 0.1);   // s = východoseverovýchod, t = severoseverozápad
  const ZL = '#e6b857', ZL2 = '#d9a849', SOKL = '#a08c7c', KAM = '#8f8a82', STR = '#8a574c', STR2 = '#7e5047', LEM = '#a8332c', RAM = '#5a3428', SK = '#46525a', CIH = '#96614c', HL = '#4c4642', ZLB = '#8c9296';
  const o = { ram: RAM, delS: 2, delV: 1, r: 0.1, sklo: SK };
  const telo = (P, h, sh, sc = KAM, r = 0) => { K.hranol(F, P, D.DNO, h, ZL, { vicko: false }); K.hranol(F, K.odsad(K.ccw(P), 0.08), D.DNO, sh, sc, { vicko: false }); K.rimsa(F, P, h - 0.3 - r, 0.3, r ? 0.12 : 0.25, ZL2); };
  const ob = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  // okna s tmavým parapetem
  const okna = (str, poz, us, h, w, v, x = {}) => { D.okna(F, str, poz, us, h, w, v, { ...o, ...x }); for (const u of us) D.obdl(F, str, poz, u - w / 2 - 0.12, u + w / 2 + 0.12, h - 0.2, h, 0.16, RAM); };
  // mansarda s červeným lemem v místě zlomu
  const man = (a, b, c, d, h, v1, k, v2, x = {}) => { K.mansarda(F, a, b, c, d, h, v1, k, v2, STR, { presah: 0.5, horni: STR2, ...x }); K.rimsa(F, ob(a + k, b - k, c + k, d - k), h + v1 - 0.28, 0.3, 0.12, LEM); };
  // --- hlavní budova: dvě patra a mansarda ---
  const H = 7.0;
  telo(ob(-20.6, -4.4, -11.4, 2.4), H, 0.75); telo(ob(-20.6, -12.4, -12.4, 7.6), H, 0.75); telo(ob(-14.8, -11.2, 2.4, 9.6), H, 0.75);
  man(-20.6, -4.4, -11.4, 2.4, H, 3.0, 1.0, 4.3); man(-20.6, -12.4, -12.4, 7.6, H, 3.0, 1.0, 3.0, { hornio: { osa: 't' } }); man(-14.8, -11.2, 1.5, 9.6, H, 3.0, 0.7, 1.6, { hornio: { osa: 't' } });
  // jižní průčelí: pětidílné pásy oken na nároží, dál dvojice
  for (const h of [1.15, 4.35]) { okna('J', -12.4, [-18.5, -17.5, -16.5, -15.5, -14.5], h, 0.72, 1.75, { delS: 1 }); D.obdl(F, 'J', -12.4, -19.0, -14.0, h - 0.22, h, 0.18, RAM); okna('J', -11.4, h > 2 ? [-11.4, -9.6, -7.5, -5.7] : [-11.4, -9.6], h, 0.85, 1.75); }
  okna('J', -11.4, [-7.0], 1.15, 1.7, 1.75, { delS: 3 }); okna('J', -12.4, [-18.5, -14.8], 0.1, 0.9, 0.42, { ram: '#d8d4ca' }); okna('J', -11.4, [-10.5, -7], 0.1, 0.9, 0.42, { ram: '#d8d4ca' });
  // západní průčelí
  for (const h of [1.15, 4.35]) okna('Z', -20.6, h > 2 ? [-9.8, -8.7, -5.2, -1.6, 2.0, 5.4] : [-9.2, -5.2, -1.6, 2.0, 5.4], h, 0.85, 1.75);
  for (const t of [-9, -2, 4]) D.obdl(F, 'Z', -20.6, t - 0.45, t + 0.45, 0.12, 0.55, 0.12, '#4a4a48');
  // severní strana (fotky ji neukazují: jen rytmus oken)
  for (const h of [1.15, 4.35]) { okna('S', 7.6, [-18.6, -16.4], h, 0.85, 1.75); okna('S', 9.6, [-13], h, 0.85, 1.75); okna('S', 2.4, [-9.4, -6.6], h, 0.85, 1.75); okna('V', -4.4, [0.6], h, 0.85, 1.75); okna('V', -11.2, [4.4, 7.4], h, 0.85, 1.75); }
  // vikýře v mansardě
  const vik = (E, w, n, h0) => { K.box(E, -w / 2 - 0.18, w / 2 + 0.18, 0, 1.6, h0, h0 + 1.65, LEM); D.okno(E, 'J', 0, 0, h0 + 0.3, w, 1.15, { ram: '#4c3a34', delS: n, delV: 1, r: 0.09, sklo: SK }); D.pult(E, -w / 2 - 0.32, w / 2 + 0.32, -0.22, 1.75, h0 + 1.62, h0 + 1.95, 0.1, STR2, LEM); };
  const Vh = H + 0.75; vik(F.sub(-16.5, -12.2), 2.5, 3, Vh); vik(F.sub(-10.4, -11.2), 1.3, 2, Vh); vik(F.sub(-6.6, -11.2), 1.1, 2, Vh);
  for (const [t, w] of [[-9.2, 1.4], [-5.0, 1.4], [-1.2, 1.4], [2.4, 1.4], [5.4, 1.1]]) vik(F.sub(-20.4, t, -Math.PI / 2), w, 2, Vh);
  D.komin(F, -14.6, -4.6, 2.6, 0.9, 12.6, 15.5, CIH, HL); D.komin(F, -11.6, -2.6, 0.8, 0.8, 12.4, 14.6, CIH, HL); K.valec(F, -5.6, -5.4, 0.2, 9.5, 13.2, 8, '#d2d6d8'); K.valec(F, -12.8, -4.6, 0.05, 14, 18, 4, '#6a6c6e');
  // --- vstupní sloupový přístřešek s dvoustupňovou stříškou ---
  { const P = ob(-4.9, -1.5, -14.8, -11.2); K.box(F, -5.1, -1.3, -15, -10.4, D.DNO, 0.35, '#b1aca2'); D.sloupky(F, [[-4.7, -14.6], [-1.7, -14.6], [-4.7, -11.8]], 0.42, 0.35, 2.9, ZL); K.box(F, -4.9, -1.5, -14.8, -14.4, 2.6, 3.1, ZL); K.box(F, -4.9, -4.5, -14.8, -11.2, 2.6, 3.1, ZL); K.box(F, -1.9, -1.5, -14.8, -10.4, 2.6, 3.1, ZL);
    D.obdl(F, 'J', -10.4, -4.0, -2.2, 0.35, 2.6, 0.06, '#4a3a33'); K.mansarda(F, -4.9, -1.5, -14.8, -11.2, 3.1, 0.75, 0.65, 0.75, STR, { presah: 0.45, horni: STR2, hornio: { osa: 't' } }); K.rimsa(F, K.odsad(P, -0.65), 3.65, 0.2, 0.1, LEM); D.pult(F, -1.6, 1.2, -12.0, -10.3, 3.1, 3.9, 0.12, STR, LEM); K.box(F, -1.5, 1.1, -11.7, -10.4, D.DNO, 3.1, ZL); okna('J', -11.7, [-0.2], 1.1, 1.0, 1.4); }
  // --- nižší spojovací křídlo ---
  const h2 = 6.2;
  telo(ob(-4.4, 9.2, -10.4, -1.4), h2, 0.7); man(-5.4, 9.2, -10.4, -1.4, h2, 1.1, 0.75, 3.4);
  okna('J', -10.4, [-2.6, 1.0, 3.0], 3.7, 0.85, 1.6); okna('J', -10.4, [2.0], 1.1, 0.85, 1.4);
  // jižní rizalit s vikýřkem se štítem
  telo(ob(3.8, 9.2, -11.4, -8), h2, 0.7, SOKL); man(3.8, 9.2, -11.4, -3, h2, 1.1, 0.75, 2.6, { hornio: { osa: 't' } });
  okna('J', -11.4, [5.4, 7.6], 3.7, 0.95, 1.7); okna('J', -11.4, [5.4, 7.6], 0.9, 0.9, 0.9); okna('S', -1.4, [-2.4, 0.4], 3.7, 0.85, 1.6); okna('S', -1.4, [-2.4, 0.4], 1.1, 0.85, 1.5);
  K.vikyr(F, 6.5, -11.2, Math.PI, 1.7, 2.6, h2 + 0.1, 1.55, ZL, STR2, { ram: RAM });
  for (const [s, t, a, h] of [[-3.0, -6.2, 0.8, 11.8], [1.2, -5.7, 1.0, 12.2], [3.0, -5.6, 1.0, 12.8], [4.3, -4.0, 0.7, 12.0]]) D.komin(F, s, t, a, 0.7, 9.6, h, CIH, HL);
  // --- východní křídlo: valbová střecha, vysoký suterén ---
  const SU = 2.2, h3 = 6.6;
  telo(ob(3.4, 15.9, -7.7, 3.2), h3, SU, SOKL, 0.45); telo(ob(3.4, 14.0, 3.0, 9.4), h3, 1.6, SOKL, 0.45); K.valba(F, 3.4, 15.9, -7.7, 3.4, h3, 4.4, STR, { presah: 0.5, osa: 't' }); K.valba(F, 3.4, 14, -3, 9.4, h3, 4.4, STR2, { presah: 0.5, osa: 't', valba: [0, true], stit: false });
  okna('Z', 3.4, [1.6, 4.4, 7.4], 3.4, 0.9, 1.7); okna('V', 15.9, [2.4], 3.4, 0.7, 1.9); okna('V', 14, [4.4, 7.4], 3.4, 0.85, 1.9);
  K.box(F, 13.9, 16.6, 1.2, 4.7, D.DNO, 4.6, ZL); D.pult(F, 13.8, 16.9, 1.0, 5.1, 4.6, 4.9, 0.14, STR2, LEM); D.komin(F, 9.8, 6.6, 0.8, 1.8, 9.6, 12.0, CIH, HL); D.komin(F, 13.2, 3.4, 0.7, 0.7, 7.5, 10.6, CIH, HL);
  // severní přízemní část
  telo(ob(3.4, 14, 9.4, 15), 3.7, 0.9, SOKL, 0.45); K.sedlo(F, 3.2, 14.2, 9.4, 15, 3.7, 3.3, STR2, { osa: 't', presah: 0.5, stit: ZL }); okna('Z', 3.4, [11, 13.4], 1.4, 0.85, 1.4); okna('V', 14, [11, 13.4], 1.4, 0.85, 1.4); okna('S', 15, [6.6, 10.6], 1.4, 0.85, 1.4);
  // --- východní věžička ---
  { const P = ob(14.6, 19.4, -4.8, 1.2), hv = 8.6; K.hranol(F, P, D.DNO, hv, ZL, { vicko: false }); K.hranol(F, K.odsad(P, 0.1), D.DNO, SU, SOKL, { vicko: false }); K.rimsa(F, P, 6.15, 0.35, 0.25, ZL2); K.rimsa(F, P, 6.5, 0.1, 0.32, LEM); K.rimsa(F, P, SU - 0.1, 0.14, 0.14, ZLB);
    K.mansarda(F, 14.6, 19.4, -4.8, 1.2, hv, 0.75, 0.75, 1.9, STR, { presah: 0.65, horni: STR2, hornio: { osa: 't' } }); K.rimsa(F, K.odsad(P, -0.72), hv + 0.5, 0.3, 0.12, LEM); okna('V', 19.4, [-2.9, -1.0], 3.2, 0.85, 2.1, { delV: 2 }); okna('V', 19.4, [-1.9], 7.0, 1.8, 1.15, { delS: 3 }); okna('V', 19.4, [-2.9, -1.0], 0.8, 0.95, 0.95);
    K.valec(F, 17, -1.8, 0.05, 11, 14.4, 4, '#6a6c6e'); K.valec(F, 9.6, -2.2, 0.05, 10.8, 14, 4, '#6a6c6e'); }
  // --- terasa a schodiště k východnímu vchodu ---
  K.box(F, 9.2, 15.9, -10.8, -7.7, D.DNO, SU, SOKL, { top: '#a9a49a' }); D.obdl(F, 'J', -7.7, 11.6, 13.7, SU, SU + 2.7, 0.07, '#43302a'); for (const x of [12.1, 12.65, 13.2]) D.obdl(F, 'J', -7.7, x - 0.18, x + 0.18, SU + 0.2, SU + 2.5, 0.1, '#5c4a42');
  for (const h of [0.45, 0.95]) K.tram(F, [9.3, -10.7, SU + h], [15.2, -10.7, SU + h], 0.08, 0.08, '#4c433e'); for (let s = 9.4; s < 15.3; s += 1.15) K.box(F, s - 0.05, s + 0.05, -10.75, -10.65, SU, SU + 0.98, '#4c433e');
  K.box(F, 15.3, 15.9, -10.9, -10.3, SU, SU + 1.0, ZL, { top: SOKL }); K.box(F, 15.3, 15.9, -8.2, -7.6, SU, SU + 1.0, ZL, { top: SOKL });
  const n = 11, hz = Math.max(-0.4, K.vyskaF(F, 20.6, -9.3)); for (let i = 0; i < n; i++) { const a = 15.9 + i * 0.42, h = hz + (SU - hz) * (n - i) / (n + 1); K.box(F, a, a + 0.42, -10.3, -8.3, D.DNO, h, '#b0a89c'); }
  for (let j = 0; j < 3; j++) { const a = 15.9 + j * 1.55, h = hz + (SU - hz) * (1 - j / 3) - 0.1; for (const [p, q] of [[-10.9, -10.3], [-8.3, -7.7]]) { K.box(F, a, a + 1.55, p, q, D.DNO, h, SOKL, { top: '#b7a493' }); if (j) K.box(F, a + 0.5, a + 1.0, p + 0.1, q - 0.1, h, h + 0.4, '#b9703f', { top: '#7fa04a' }); } }
}
