// Školka Želivec: čtyři barevné přízemní pavilony do oblouku (žlutý, zelený, oranžový, modrý) s pultovými střechami a pásem oken nad chodbou – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-44, 13], [-20, 4], [15, -16], [44, 9]], 0.05), R = Math.PI / 180;   // t = ke dvoru a hřišti
  const PLE = '#dfe3e4', PLE2 = '#cdd3d5', LEM = '#a9b0b3', DRE = '#8a5a3c', SL = '#c4613e', RAM = '#f1efe9', SK = '#4a5862', SED = '#9c9a94';
  const BAR = { zl: ['#d3c04a', '#c0ad3d'], ze: ['#9fd0a0', '#8abd8d'], or: ['#e3a458', '#d29348'], mo: ['#8ab8da', '#6f9fc6'] };
  // nízké propojení mezi pavilony
  for (const [P, c] of [[[[-3.2, -13.2], [-3.2, -2.3], [-8.5, -1.9], [-12, -1.2], [-11, -13.4]], BAR.or], [[[-30.5, 0.2], [-25.2, -3.6], [-20.4, 3.4], [-19.4, 5.6], [-23.8, 8.8]], BAR.mo], [[[14.4, -14], [21, -11.2], [15.8, -1.4], [11, -3.4]], BAR.ze], [[[25.2, -1.4], [24.6, -2.4], [27.4, -6.0], [32.3, -2.1], [31.3, -0.8]], BAR.zl]]) { K.hranol(F, P, D.DNO, 3.1, c[0], { vicko: PLE2 }); K.hranol(F, K.odsad(K.ccw(P), 0.25), 3.0, 3.25, LEM, { vicko: PLE2 }); }
  // pavilon: rám s počátkem v levém rohu vnější (zahradní) strany, délka l, hloubka w, zlom střechy v hloubce z
  const pav = (s, t, uh, l, w, z, [c, c2], o = {}) => {
    const G = F.sub(s, t, uh * R), he = 3.9, hz = 5.3, hn = 4.0, hd = 3.1;
    K.box(G, 0, l, 0, w, D.DNO, hd, c); K.box(G, -0.05, l + 0.05, -0.05, w + 0.05, D.DNO, 0.4, SED);
    for (const x of [0, l]) { K.quad('X', G, [x, 0, hd], [x, z, hd], [x, z, hz], [x, 0, he], c); K.quad('X', G, [x, z, hd], [x, w, hd], [x, w, hd + 0.05], [x, z, hn], c); } K.quad('X', G, [0, 0, hd], [l, 0, hd], [l, 0, he], [0, 0, he], c); K.quad('X', G, [0, z, hd], [l, z, hd], [l, z, hz], [0, z, hz], c2);
    D.pult(G, -0.25, l + 0.25, -0.5, z + 0.3, he - 0.05, hz + 0.05, 0.18, PLE, LEM); D.pult(G, -0.15, l + 0.15, z + 0.02, w + 0.35, hn, hd - 0.02, 0.16, PLE2, LEM);
    // pás oken nad chodbou s klimatizacemi, velká okna do zahrady, menší do dvora
    const n = Math.floor(l / 3.4); for (let i = 0; i < n; i++) { const u = (i + 0.5) * l / n; D.okno(G, 'S', z, u, 4.4, 2.2, 0.62, { ram: RAM, delS: 4, r: 0.07, sklo: SK }); if (i % 2) K.box(G, u + 1.3, u + 1.95, z, z + 0.35, 4.35, 4.95, '#eceeed'); D.okno(G, 'J', 0, u, 0.9, 2.5, 2.1, { ram: RAM, delS: 3, delV: 2, r: 0.08, sklo: SK }); if (!o.pru || Math.abs(u - o.pru) > 2.4) { D.okno(G, 'S', w, u, 1.2, 1.3, 1.1, { ram: RAM, delS: 2, r: 0.08, sklo: SK }); } }
    // závětří u vchodu: dřevěný štít na červených sloupcích
    if (o.pru) { const u = o.pru; D.obdl(G, 'S', w, u - 0.55, u + 0.55, 0.1, 2.2, 0.06, '#eae6da'); D.pult(G, u - 1.9, u + 1.9, w, w + 2.4, 3.05, 2.75, 0.16, PLE2, DRE); K.box(G, u - 1.9, u + 1.9, w + 2.2, w + 2.38, 2.45, 2.78, DRE); D.sloupky(G, [[u - 1.6, w + 2.2], [u + 1.6, w + 2.2]], 0.18, D.DNO, 2.5, SL); }
    for (const x of ['Z', 'V']) if (!o[x]) D.okno(G, x, x === 'Z' ? 0 : l, z * 0.5, 1.0, 1.8, 1.7, { ram: RAM, delS: 2, delV: 2, r: 0.08, sklo: SK });
    return G;
  };
  pav(-44.3, 13.7, -51.7, 19.4, 13.2, 7.6, BAR.mo, { pru: 13.4, V: 1 }); pav(-28.0, -9.0, -18.9, 18.8, 13.0, 7.8, BAR.or, { pru: 12.2, Z: 1, V: 1 }); pav(-3.1, -19.5, 11, 18.9, 13.4, 8.0, BAR.ze, { pru: 11.0, Z: 1, V: 1 });
  // žlutý pavilon u parkoviště: na štítě sluníčko s hrochem, dvoje dveře
  const l = 21.2, G = pav(27.9, -3.6, 38.5, l, 12.8, 7.4, BAR.zl, { pru: 9.5, Z: 1, V: 1 }), O = '#e0803c'; K.box(G, 0, 3.2, 0, 2.5, D.DNO, 0, SED);
  for (const u of [3.0, 9.0]) { D.obdl(G, 'V', l, u - 0.75, u + 0.75, 0.05, 2.45, 0.04, '#e9cf52'); D.obdl(G, 'V', l, u - 0.55, u + 0.55, 0.1, 2.25, 0.07, '#efede6'); } for (const u of [6.0, 11.2]) D.okno(G, 'V', l, u, 1.1, 1.1, 1.2, { ram: RAM, delS: 1, r: 0.09, sklo: SK });
  { const u = 6.6, h = 3.7, p = (a, r) => [l + 0.06, u + Math.cos(a) * r, h + Math.sin(a) * r]; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + 0.16, r = Math.sin(a) > 0.3 ? 1.15 : Math.abs(Math.cos(a)) > 0.8 ? 2.4 : 1.7; K.tri('X', G, p(a - 0.16, 0.72), p(a + 0.16, 0.72), p(a, r), O); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832; K.tri('X', G, [l + 0.07, u, h], p(a, 0.62), p(b, 0.62), '#86a9bd'); } D.obdl(G, 'V', l, u - 0.4, u + 0.4, h - 0.42, h - 0.1, 0.09, '#a9c3cf'); }
}
