// Škola Sulice (v Želivci): nová žlutobílá budova a sportovní hala se spojovacím krčkem a zelenou střechou, starší škola s šedou valbou a růžovými pásy, tělocvična – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-55, 21], [30, 21], [-55, -21], [42, -18]], 0.05);   // s = východ, t = sever (parkoviště)
  const ZL = '#e8cf6c', BI = '#edeeec', SRB = '#c9cdcd', PL = '#e3e6e6', TM = '#4a5157', SK = '#4c5b66', BEZ = '#e0d3b2', RU = '#d9808a', STR = '#66717a', STR2 = '#59636c', SED = '#8b9195', VZ = '#aab2b6', TR = '#6f9a4c';
  const o = { ram: TM, delS: 1, r: 0.1, sklo: SK, sviti: undefined };
  // --- sportovní hala, pultová střecha stoupá k východu ---
  { const a = -55.8, b = -30.6, c = -21, d = 21.4, hz = 9.0, hv = 12.0, ex = (u) => hz + (hv - hz) * (u - a) / (b - a);
    K.box(F, a, b, c, d, D.DNO, hz, ZL); for (const [p, z] of [[c, 0], [d, 0]]) K.tri('X', F, [a, p, hz], [b, p, hz], [b, p, hv], ZL);
    D.obdl(F, 'Z', a, c, d, D.DNO, hz, 0.02, BI); D.obdl(F, 'V', b, c, d, D.DNO, hv, 0.02, BI);
    const p = 0.3, r = [[a - p, c - p, hz + 0.1], [b + p, c - p, hv + 0.1], [b + p, d + p, hv + 0.1], [a - p, d + p, hz + 0.1]]; K.quad('R', F, ...r.map((q) => [q[0], q[1], q[2] + 0.3]), PL); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.quad('X', F, r[i], r[j], [r[j][0], r[j][1], r[j][2] + 0.3], [r[i][0], r[i][1], r[i][2] + 0.3], SRB); }
    // solární panely (dvě pole s uličkou)
    for (const [s0, s1] of [[-54, -44], [-42.6, -32.6]]) for (let t = -18; t < 13; t += 5.2) for (let k = 0; k < 2; k++) { const u = s0 + k * 5.05, w = u + 4.85, y = (q) => ex(q) + 0.52; K.quad('X', F, [u, t, y(u)], [w, t, y(w)], [w, t + 4.9, y(w)], [u, t + 4.9, y(u)], '#2f3b4c', [0, 1, 0, 0]); for (const m of [1.63, 3.27]) K.quad('X', F, [u, t + m, y(u) + 0.02], [w, t + m, y(w) + 0.02], [w, t + m + 0.1, y(w) + 0.02], [u, t + m + 0.1, y(u) + 0.02], '#5a6878'); }
    for (let t = -18.5; t < 20; t += 3.0) D.okno(F, 'Z', a - 0.02, t, 5.6, 2.5, 1.9, { ...o, delS: 2 });
    for (const u of [-50.4, -42.6]) { D.obdl(F, 'J', c, u - 2, u + 2, 0.4, 8.0, 0.05, '#cfd4d4'); for (let i = 0; i < 6; i++) D.obdl(F, 'J', c, u - 2, u + 2, 0.4 + i * 1.3, 0.5 + i * 1.3, 0.07, '#a9b0b2'); }
    D.okna(F, 'J', c, [-34.2], 1.0, 1.5, 1.9, o); for (const h of [4.6, 8.2]) { D.okna(F, 'J', c, [-34.2], h, 1.5, 1.9, o); D.okna(F, 'S', d, [-36.4], h - 0.2, 1.5, 1.9, o); } D.okno(F, 'S', d, -36.4, 0.1, 1.6, 2.5, o); D.okno(F, 'S', d, -46, 4.4, 10.8, 1.2, { ...o, delS: 6 });
    for (const h of [1.2, 4.7, 8.3]) D.okna(F, 'V', b + 0.02, h < 4 ? [-19] : [-19, -13, -7, -1, 5, 16.5], h, 2.4, 1.8, { ...o, delS: 2 }); }
  // --- nová učebnová budova, na střeše vzduchotechnika ---
  { const a = -18.9, b = -0.4, c = -21.4, d = 21.1, h = 12.0; K.box(F, a, b, c, d, D.DNO, h - 0.06, ZL); D.obdl(F, 'Z', a, c, d, D.DNO, h, 0.02, BI); D.obdl(F, 'V', b, c, d, D.DNO, h, 0.02, BI);
    D.atika(F, [[a - 0.1, c - 0.1], [b + 0.1, c - 0.1], [b + 0.1, d + 0.1], [a - 0.1, d + 0.1]], h, 0.35, SRB, '#dfe2e1', SRB);
    for (const h0 of [1.2, 4.7, 8.3]) { D.okna(F, 'J', c, [-16.4, -12.8, -9.2, -3.4], h0, 1.9, 1.9, { ...o, delS: 2 }); D.okna(F, 'V', b + 0.02, h0 < 4 ? [-7, -3, 1, 5, 14, 18] : [-7, -3, 1, 5, 14.5, 18], h0, 2.4, 1.8, { ...o, delS: 2 }); if (h0 > 4) { D.okna(F, 'Z', a - 0.02, [-18.5, -13.5, -9.5, -5.5, -1.5, 2.5, 6, 16.5], h0, 2.4, 1.8, { ...o, delS: 2 }); D.okna(F, 'S', d, [-9.9], h0 - 0.1, 2.0, 1.9, { ...o, delS: 2 }); } }
    D.okna(F, 'S', d, [-3.2, -6.4, -9.7, -12.9, -16.2], 1.6, 2.1, 0.9, { ...o, delS: 2 });
    for (const [s, t, l, w, v] of [[-13, 11.5, 2.6, 4.6, 1.5], [-15, 3.4, 5.6, 1.7, 1.9], [-10.4, 1.4, 2.2, 4.2, 1.5], [-13.2, -5.5, 2.6, 5.4, 2.3], [-15.2, -12, 4.8, 2.4, 2.9], [-9.6, -9.2, 2.8, 2.2, 1.6], [-12.2, -17, 3.8, 3.0, 2.2], [-6.4, 7.6, 1.6, 1.6, 1.0]]) { K.box(F, s - l / 2, s + l / 2, t - w / 2, t + w / 2, h + 0.35, h + v, VZ, { top: '#c6cccd' }); K.box(F, s - l / 2 + 0.3, s - l / 2 + 0.9, t - w / 2 - 1.5, t - w / 2, h + 0.5, h + 1.1, '#bcc3c5'); }
    K.tram(F, [-13, -14, h + 1.4], [-13, 10, h + 1.4], 0.55, 0.5, '#bcc3c5');
    // ocelové únikové schodiště na východní straně
    for (const [x, y] of [[0.1, -19.6], [3.2, -19.6], [0.1, -11.4], [3.2, -11.4]]) K.box(F, x - 0.1, x + 0.1, y - 0.1, y + 0.1, D.DNO, 11.6, SED); for (const z of [3.5, 7.1, 10.6]) { K.box(F, 0, 3.3, -19.7, -18.0, z, z + 0.14, VZ); K.box(F, 0, 3.3, -13.0, -11.3, z, z + 0.14, VZ); for (const x of [0.1, 3.2]) K.tram(F, [x, -19.6, z + 1.05], [x, -11.4, z + 1.05], 0.07, 0.07, SED); K.tram(F, [2.4, -18.0, z], [2.4, -13.0, z - 1.8], 1.2, 0.14, VZ); K.tram(F, [0.8, -13.0, z - 1.8], [0.8, -18.0, z - 3.5], 1.2, 0.14, VZ); } }
  // --- vstupní krček a zelená střecha mezi budovami ---
  { const a = -30.6, b = -18.9; K.box(F, a, b, -17.7, 7.8, D.DNO, 4.3, BI); K.box(F, a, b, -17.4, 7.6, 4.3, 4.5, TR, { top: TR }); K.box(F, a, b, -20.3, -17.7, D.DNO, 4.4, BI, { top: '#c8cbc8' }); for (const h of [4.75, 5.3]) K.tram(F, [a, -20.2, h], [b, -20.2, h], 0.07, 0.07, SED); D.okna(F, 'J', -20.3, [-28.6, -25.6], 1.2, 2.4, 2.0, { ...o, delS: 2 }); D.okno(F, 'J', -20.3, -22, 0.3, 2.6, 3.0, { ...o, delS: 2 });
    for (const s of [-27.6, -21.9]) for (const t of [-13, -7, -1, 5]) K.valec(F, s, t, 0.75, 4.5, 4.95, 12, '#e7e9e6');
    K.box(F, a, b, 7.8, 9.0, D.DNO, 4, TM); D.okno(F, 'S', 9.0, -24.7, 0.2, 10.4, 3.2, { ...o, delS: 8 }); K.box(F, a, b, 7.8, 12.4, 3.9, 8.0, BI, { top: '#d7dada' }); D.okna(F, 'S', 12.4, [-28.9, -26.1, -23.3, -20.6], 5.2, 2.4, 1.8, { ...o, delS: 2 }); D.obdl(F, 'S', 12.4, -28.2, -21.2, 7.2, 7.9, 0.06, '#3d6fa8'); D.okna(F, 'J', 7.8, [-28.9, -26.1, -23.3, -20.6], 5.2, 2.4, 1.8, { ...o, delS: 2 }); }
  // --- krytý most ke starší škole ---
  K.box(F, -0.4, 11.8, 7.6, 11.4, 4.2, 7.7, SRB, { top: PL }); D.okno(F, 'S', 11.4, 5.6, 5.1, 10.2, 1.7, { ...o, delS: 8 }); D.okno(F, 'J', 7.6, 5.6, 5.1, 10.2, 1.7, { ...o, delS: 8 }); for (const t of [8, 11]) K.box(F, 5.3, 5.6, t - 0.15, t + 0.15, D.DNO, 4.2, SED);
  // --- starší škola: béžová s růžovými pásy, šedá valba se střešními okny ---
  { const h = 8.7, zed = (a, b, c, d) => { K.box(F, a, b, c, d, D.DNO, h, BEZ); K.box(F, a - 0.05, b + 0.05, c - 0.05, d + 0.05, D.DNO, 0.4, '#a8a196'); }; zed(11.8, 26.9, -17.9, 20.9); zed(20, 30.1, 11.8, 20.9); zed(24, 32.9, -17.9, -9);
    const w = { ram: '#f0eee6', delS: 2, r: 0.1, sklo: SK };
    const pas = (str, p, u0, u1, us) => { D.obdl(F, str, p, u0, u1, 5.15, 6.95, 0.025, RU); D.okna(F, str, p, us, 5.2, 2.2, 1.7, w); for (let i = 0; i < us.length; i++) if (i % 2) D.obdl(F, str, p, us[i] - 1.35, us[i] + 1.35, 1.35, 3.25, 0.025, RU); D.okna(F, str, p, us, 1.4, 2.2, 1.8, w); };
    pas('Z', 11.8, -17.4, 20.4, [-15.6, -12.4, -8.6, -5.4, -1.6, 1.6, 5.2, 14.2, 17.8]); pas('S', 20.9, 12.4, 29.6, [14.2, 17.4, 21, 24.4, 27.8]); pas('J', -17.9, 12.4, 32.4, [14.4, 17.8, 21.4, 25, 28.6]); pas('V', 26.9, -4, 11.4, [-1.6, 2.2, 6, 9.6]);
    K.valba(F, 11.8, 26.9, -17.9, 20.9, h, 3.2, STR, { osa: 't', presah: 0.7 }); K.valba(F, 14, 30.1, 11.8, 20.9, h, 2.2, STR2, { presah: 0.7 }); K.valba(F, 14, 32.9, -17.9, -9, h, 2.2, STR2, { presah: 0.7 });
    const Z = F.sub(0, 0, -Math.PI / 2), hf = (t) => h + 3.2 * (t - 11.8) / 7.55 + 0.02; for (const t of [-13.6, -12.4, -10, -8.8, -6.4, -5.2, -1.2, 0, 2.4, 3.6, 8, 9.2, 11.6, 12.8]) { D.stresni(Z, hf, -t, 0.8, 13.6, 14.9, { ram: '#4a5158', sklo: '#dfe6ea' }); if (t < 4) D.stresni(Z, hf, -t, 0.8, 16.2, 17.4, { ram: '#4a5158', sklo: '#dfe6ea' }); }
    K.box(F, 24.6, 27.4, -8.4, -5.6, D.DNO, 11.4, '#7b858c', { top: SED }); K.box(F, 26.9, 32.9, -9, -4.9, D.DNO, 7.6, BEZ, { top: SED });
    // tělocvična a venkovní pavilon
    K.box(F, 32.9, 42.3, -18.2, -2.9, D.DNO, 7.44, BEZ); D.atika(F, [[32.8, -18.3], [42.4, -18.3], [42.4, -2.8], [32.8, -2.8]], 7.5, 0.25, '#b9b19c', '#e2e4e1', '#c9c6ba'); D.okna(F, 'S', -2.9, [34.6, 37.6, 40.6], 2.6, 2.1, 3.6, { ...w, delV: 3 }); D.okna(F, 'V', 42.3, [-15, -11, -7], 2.6, 2.1, 3.6, { ...w, delV: 3 });
    K.box(F, 37.9, 56, 15.1, 21.5, D.DNO, 7.34, BEZ); D.atika(F, [[37.8, 15], [56.1, 15], [56.1, 21.6], [37.8, 21.6]], 7.4, 0.3, '#a59d8c', '#c3c3bd', '#8f897c'); for (const [str, p] of [['J', 15.1], ['S', 21.5]]) for (const h0 of [1.2, 4.6]) D.okna(F, str, p, [40, 43.6, 47, 50.4, 53.8], h0, 1.7, 1.7, w); for (const h0 of [1.2, 4.6]) D.okna(F, 'V', 56, [18.3], h0, 1.6, 1.7, w);
    for (let i = 0; i < 9; i++) K.box(F, 36.6, 37.8, 15.4 + i * 0.5, 15.9 + i * 0.5, 0.4 * i, 0.4 * i + 0.12, SED); K.box(F, 36.4, 37.9, 19.6, 21.4, 3.7, 3.85, SED); for (const t of [15.4, 21.3]) K.box(F, 36.4, 36.55, t, t + 0.15, D.DNO, 7.2, SED); K.box(F, 36.2, 37.9, 15.2, 21.6, 7.1, 7.25, VZ); }
}
