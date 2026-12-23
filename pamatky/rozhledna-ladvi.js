// Rozhledna Ládví: bílý ocelový tubus s točitým schodištěm, vyhlídková plošina se stříškou, nahoře červenobílý koš s anténami – podle fotky a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[4.4, 2], [7, -1.7], [-5, 0]], 0.05), G = F.sub(4.4, 2.0);                               // s = severovýchod, t = severozápad
  const B = '#eef0ec', S = '#cfd4d0', C = '#c8323a', OC = '#aeb6b4', HN = '#6a4327', KAM = '#a79a86';
  const kruh = (r, h, col, tl = 0.07, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; K.tram(G, [Math.cos(a) * r, Math.sin(a) * r, h], [Math.cos(b) * r, Math.sin(b) * r, h], tl, tl, col); } };
  const tyce = (r0, r1, h0, h1, n, col, tl = 0.07) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; K.tram(G, [Math.cos(a) * r0, Math.sin(a) * r0, h0], [Math.cos(a) * r1, Math.sin(a) * r1, h1], tl, tl, col); } };
  K.valec(G, 0, 0, 2.0, D.DNO, 0.25, 14, KAM); K.valec(G, 0, 0, 1.02, 0, 26.8, 14, B);
  // točité schodiště: stupně a zábradlí
  const st = 104, ot = 4.35, z1 = 26.4, uh = (i) => i / st * ot * 6.2832 - 0.6;
  for (let i = 0; i < st; i++) {
    const a = uh(i), b = uh(i + 1), h = 0.3 + (z1 - 0.3) * i / st, h2 = 0.3 + (z1 - 0.3) * (i + 1) / st, p = (r, x) => [Math.cos(x) * r, Math.sin(x) * r];
    K.quad('X', G, [...p(1.0, a), h], [...p(2.15, a), h], [...p(2.15, b), h], [...p(1.0, b), h], S); K.quad('X', G, [...p(2.15, a), h - 0.2], [...p(2.15, b), h2 - 0.2], [...p(2.15, b), h2 + 0.08], [...p(2.15, a), h + 0.08], B);
    K.tram(G, [...p(2.15, a), h + 1.05], [...p(2.15, b), h2 + 1.05], 0.08, 0.08, B); if (i % 2 === 0) K.tram(G, [...p(2.15, a), h], [...p(2.15, a), h + 1.05], 0.05, 0.05, S);
  }
  // vyhlídková plošina s červenou konstrukcí a stříškou
  K.jehlan(G, 0, 0, 1.0, 2.35, 26.0, 26.9, 14, S, { buf: 'X' }); K.valec(G, 0, 0, 2.45, 26.9, 27.1, 16, B); kruh(2.4, 28.15, B); kruh(2.4, 27.6, S, 0.05); tyce(2.4, 2.4, 27.1, 28.15, 16, B, 0.06);
  K.valec(G, 0, 0, 0.98, 27.1, 28.6, 14, B); K.valec(G, 0, 0, 0.98, 28.6, 30.5, 14, C); tyce(2.4, 2.4, 27.1, 30.4, 8, C, 0.1); tyce(1.0, 2.4, 29.2, 30.4, 8, C, 0.08); K.jehlan(G, 0, 0, 2.65, 0.8, 30.4, 30.95, 16, B, { buf: 'X' }); kruh(2.62, 30.42, C, 0.1);
  // horní tubus, anténní koš
  K.valec(G, 0, 0, 0.62, 30.9, 33.2, 10, B); K.valec(G, 0, 0, 0.6, 33.2, 34.6, 10, C); K.valec(G, 0, 0, 0.5, 34.6, 38.5, 8, B); K.valec(G, 0, 0, 0.32, 38.5, 40.4, 8, C);
  for (let i = 0; i < 8; i++) { const a = i / 24 * 6.28 + 0.4, b = (i + 1) / 24 * 6.28 + 0.4; K.quad('X', G, [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 32.2], [Math.cos(a) * 1.6, Math.sin(a) * 1.6, 32.2], [Math.cos(b) * 1.6, Math.sin(b) * 1.6, 32.2], [Math.cos(b) * 0.6, Math.sin(b) * 0.6, 32.2], S); }
  for (const [h, r, c] of [[35.2, 1.5, B], [36.2, 1.95, B], [37.2, 1.95, B], [38.3, 1.8, C], [39.3, 1.75, C]]) kruh(r, h, c, 0.12);
  K.jehlan(G, 0, 0, 0.5, 1.95, 34.9, 36.2, 12, OC, { buf: 'X' }); K.valec(G, 0, 0, 1.75, 38.15, 38.3, 12, OC); tyce(1.95, 1.75, 36.2, 39.3, 8, B, 0.08);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + 0.3, E = G.sub(Math.cos(a) * 2.05, Math.sin(a) * 2.05, a); K.box(E, -0.1, 0.12, -0.17, 0.17, i % 2 ? 36.0 : 38.0, i % 2 ? 38.2 : 40.2, '#f6f7f5'); }
  for (const [s, t, v] of [[0, 0, 42.4], [0.9, 0.5, 41.4], [-0.9, -0.4, 41.2]]) K.valec(G, s, t, 0.06, 39.3, v, 5, s ? B : C);
  // dřevěná pokladna se sedlovou střechou
  const P = F.sub(7.0, -1.7, 31 * Math.PI / 180); K.box(P, -1.7, 1.7, -1.6, 1.6, D.DNO, 0.4, KAM); K.box(P, -1.55, 1.55, -1.45, 1.45, 0.4, 2.5, HN);
  for (let i = 0; i < 6; i++) for (const t of [-1.48, 1.48]) K.box(P, -1.5 + i * 0.52, -1.42 + i * 0.52, t - 0.02, t + 0.02, 0.4, 2.5, '#51331d');
  K.sedlo(P, -1.55, 1.55, -1.45, 1.45, 2.5, 1.5, '#5a3e2b', { osa: 't', presah: 0.35, stit: HN }); D.obdl(P, 'J', -1.45, -0.45, 0.45, 0.4, 2.2, 0.06, '#4a2d19'); D.obdl(P, 'J', -1.45, 0.65, 1.3, 1.3, 2.0, 0.06, '#e3e3da'); D.okno(P, 'Z', -1.55, 0, 1.2, 1.1, 0.9, { ram: '#8a5c36' });
  // technický domek: bílé zdi se zelenými nárožími, tmavá střecha
  const T = F.sub(-5.2, 0, 30 * Math.PI / 180); K.box(T, -3.2, 3.2, -3.0, 3.0, D.DNO, 2.5, '#e9ece8');
  for (const s of [-3.2, 3.2]) for (const t of [-3.0, 3.0]) K.box(T, s - 0.14, s + 0.14, t - 0.14, t + 0.14, D.DNO, 2.5, '#3f7a5c'); K.sedlo(T, -3.2, 3.2, -3.0, 3.0, 2.5, 1.25, '#4a4c50', { presah: 0.35, stit: '#e9ece8' });
  D.obdl(T, 'J', -3.0, -0.6, 0.5, 0.1, 2.1, 0.05, '#3f7a5c'); D.okno(T, 'Z', -3.2, 0, 1.1, 1.0, 0.8, { ram: '#3f7a5c' });
}
