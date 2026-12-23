// Zelený dům s cukrárnou u silnice (vpředu nižší přístavek s prosklením a markýzou), za ním starší dům do L a spojovací trakt – podle fotek, ortofota a výšek 2025.
import { domy } from './_domy.js';
export default function (M, K) {
  const D = domy(M, K), F = D.ram([[-6.7, -15], [15, -15.7], [16, -5.5], [-16, 0], [-15.5, 15.4]]);   // s = sever, t = západ (silnice je na −t)
  const ZEL = '#8f9d7d', STR = '#5d423d', STR2 = '#735850', BEZ = '#eadfc6', LEM = '#3b2b27', RAM = '#f1ede2', KAM = '#b79a6c', DEH = '#a5a9ab';
  // rám dat je o ~6° pootočený: stavby v ose U
  const U = F.sub(0, 0, -6.5 * Math.PI / 180);
  const R = (G, s, t) => U.st(...F.xy(s, t));                                                // převod z rámu F
  const [a0, b0] = R(0, -0.9, -13.8), [a1, b1] = R(0, 15.6, -10.6), E = b0 - 0.05, W = R(0, 0.2, -4.6)[1];
  // --- zelený dům u silnice ---
  D.hmota(U, a0, a1, E, W, 3.9, ZEL, { sokl: KAM, soklH: 0.35 });
  const tr = (E + W) / 2, rez = [[E - 0.7, 3.65], [tr, 7.75], [W + 0.7, 3.65]];
  const hf = D.strecha(U, a0, a1, rez, STR, { zed: ZEL, od: 3.8, t0: E, t1: W, presah: 0.7, lem: LEM, hreben: '#4d3733', zlab: '#8c9094' });
  const o = { ram: RAM, lem: '#efe9da', lemS: 0.16, delS: 2 };
  D.okna(U, 'J', E, [a0 + 1.6, a0 + 4.0, a0 + 9.8, a0 + 12.4], 0.9, 1.2, 1.75, o); D.okno(U, 'J', E, a0 + 6.9, 0.05, 2.1, 2.4, { ...o, delS: 3 }); D.okno(U, 'J', E, a1 - 1.3, 0.9, 1.2, 1.75, o);
  for (const s of [a0 + 7.2, a0 + 10.6]) D.stresni(U, hf, s, 0.9, tr - 3.3, tr - 2.1);
  D.okno(U, 'V', a1, tr, 3.6, 1.0, 2.0, o); D.okno(U, 'V', a1, tr - 1.2, 1.0, 1.1, 1.3, o); K.box(U, a1, a1 + 0.35, tr - 0.8, tr + 0.8, 3.5, 4.5, '#3a3a3c');
  D.okna(U, 'Z', a0, [tr + 2.6], 4.2, 0.9, 1.0, o);
  K.box(U, a0 + 0.8, a0 + 6.6, tr + 1.0, W + 0.5, 3.8, 7.0, '#cbbf9f', { top: '#e3e7e8' });           // široký vikýř s plochou střechou do dvora
  D.okna(U, 'S', W + 0.5, [a0 + 2.2, a0 + 5.0], 4.9, 1.4, 1.4, o); D.okno(U, 'Z', a0 + 0.8, tr + 2.9, 4.9, 1.4, 1.4, o); D.komin(U, a0 + 1.6, tr - 0.2, 0.7, 0.7, 7.0, 8.7, '#a5694d');
  // --- přístavek cukrárny: prosklené průčelí, pruhovaná markýza, čtyři střešní okna ---
  const p0 = a0 - 5.7, pE = E - 1.35, pW = E + 5.4, pr = (pE + pW) / 2 + 0.2;
  D.hmota(U, p0, a0, pE, pW, 2.9, ZEL, { sokl: KAM, soklH: 0.4 });
  const hp = D.strecha(U, p0, a0 + 0.3, [[pE - 0.5, 2.8], [pr, 4.95], [pW + 0.4, 2.9]], '#6d4a43', { zed: ZEL, od: 2.8, t0: pE, t1: pW, presah: 0.35, lem: LEM, zlab: '#8c9094' });
  for (const s of [p0 + 1.4, p0 + 2.3, p0 + 3.8, p0 + 4.7]) D.stresni(U, hp, s, 0.7, pE + 0.6, pE + 1.7);
  D.okno(U, 'J', pE, p0 + 2.85, 0.35, 4.4, 2.2, { ram: '#f4f2ec', delS: 4, r: 0.14, sviti: 0.6 });
  for (let i = 0; i < 12; i++) K.quad('X', U, [p0 + 0.5 + i * 0.4, pE - 1.0, 2.25], [p0 + 0.9 + i * 0.4, pE - 1.0, 2.25], [p0 + 0.9 + i * 0.4, pE, 2.7], [p0 + 0.5 + i * 0.4, pE, 2.7], i % 2 ? '#c4855c' : '#f2ead8');
  D.okno(U, 'Z', p0, pr - 0.8, 0.5, 2.6, 2.0, { ram: '#f4f2ec', delS: 3, sviti: 0.6 });
  for (const s of [p0 + 0.9, p0 + 4.9]) { K.box(U, s - 0.6, s + 0.6, pE - 1.5, pE - 0.9, D.DNO, 0.55, '#3c4044'); K.box(U, s - 0.5, s + 0.5, pE - 1.4, pE - 1.0, 0.55, 1.2, '#b9a35e'); }
  // --- spojovací trakt s plochou střechou ---
  const q = (s, t) => U.st(...F.xy(s, t)), low = [[-1.6, 0.7], [-1.7, -0.4], [2.6, -0.9], [2.2, -4.2], [6.6, -4.3], [8.4, 14.7], [1.4, 15.7], [0.7, 7.9]].map(([s, t]) => q(s, t));
  K.hranol(U, low, D.DNO, 3.5, BEZ, { vicko: false }); D.atika(U, low, 3.5, 0.2, BEZ, DEH, '#7f8587');
  // --- starší dům: podélné křídlo a příčné křídlo na jihu ---
  const o2 = { ram: RAM, delS: 2 }, [x0, y0] = q(-15.8, 0.3), [x1, y1] = q(-9.0, 14.8), lx = [Math.min(x0, x1), Math.max(x0, x1)];
  const c1 = q(-11, 1.4), c2 = q(4.0, 8.2);
  D.hmota(U, c1[0], c2[0], c1[1], c2[1], 4.0, BEZ, { sokl: '#c49a6b', soklH: 0.4 });
  const cr = (c1[1] + c2[1]) / 2, h2 = D.strecha(U, c1[0] - 2.5, c2[0], [[c1[1] - 0.6, 3.75], [cr, 7.5], [c2[1] + 0.6, 3.75]], STR2, { zed: BEZ, od: 3.9, t0: c1[1], t1: c2[1], presah: 0.4, lem: LEM, hreben: '#5f4841' });
  const w0 = q(-16.0, 0)[0] + 0.1, w1 = w0 + 5.7, v0 = q(-13, -0.4)[1], v1 = q(-12.2, 15)[1], sm = (w0 + w1) / 2;
  D.hmota(U, w0, w1, v0, v1, 4.0, BEZ, { sokl: '#c49a6b', soklH: 0.4 });
  D.strecha(U.sub(0, 0, Math.PI / 2), v0, v1, [[-w1 - 0.6, 3.75], [-sm, 7.3], [-w0 + 0.6, 3.75]], STR2, { zed: BEZ, od: 3.9, t0: -w1, t1: -w0, presah: 0.5, lem: LEM, hreben: '#5f4841' });
  D.okna(U, 'J', c1[1], [c1[0] + 5.0, c1[0] + 8.0], 1.0, 1.4, 1.4, o2); D.obdl(U, 'J', c1[1], c1[0] + 1.4, c1[0] + 2.4, 0.1, 2.2, 0.05, '#4a2f26');
  for (const s of [c1[0] + 4, c1[0] + 8.5]) D.stresni(U, h2, s, 0.8, cr - 2.6, cr - 1.6);
  D.okna(U, 'Z', w0, [v0 + 2.2, v0 + 5.4, v0 + 8.8, v0 + 12.4], 1.1, 1.3, 1.35, o2); D.okno(U, 'J', v0, sm, 1.1, 1.4, 1.35, o2); D.okno(U, 'J', v0, sm, 4.4, 1.1, 1.2, o2); D.okno(U, 'S', v1, sm, 4.4, 1.1, 1.2, o2);
  D.komin(U, c1[0] + 6.5, cr + 0.6, 0.6, 0.6, 6.8, 8.5, '#a5694d');
}
