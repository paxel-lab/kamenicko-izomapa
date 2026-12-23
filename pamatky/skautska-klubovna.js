// Skautská klubovna, Jílovská 1097 – podle výkresů fasád a řezu (2017) a Pavlových fotek.
// Dřevěná stavba s pultovou střechou (vysoká k jihu, klesá k severu) mezi dvěma 20' lodními kontejnery, na jihu dřevěná terasa.
export default function (M, K) {
  const F = K.ramec(M.ram.x, M.ram.y, M.g, M.ram.a + (Math.cos(M.ram.a) < 0 ? Math.PI : 0));   // s = východ, t = sever
  const DREVO = '#a0714f', DREVO_S = '#a8937b', KONT = '#42695d', KONT_T = '#2d4d45', LEM = '#55595d', FOLIE = '#8d9196';
  const SKLO = '#2c3f4c', RAM = '#4a675f', PRKNO = '#b98a5e', PASEK = '#8f5f3e', PATKY = '#b2583c';
  // výkres: ±0 = terasa, terén −0,5 m; jih 4,82 m, sever 2,75 m; jádro 7,6 × 5,5 m; kontejnery 6,06 × 2,44 × 2,59 m
  const JV = [[-6.5, -5.3], [6.9, -5.3], [-6.5, -2.2], [6.9, -2.2]].map(([s, t]) => K.vyskaF(F, s, t));
  const Z = Math.max(0.5, Math.max(...JV) + 0.38), S0 = -3.8, S1 = 3.8, T0 = -2.15, T1 = 3.35, HJ = Z + 4.82, HS = Z + 2.75;
  const hs = (t) => HJ + (HS - HJ) * (t - T0) / (T1 - T0);                      // spodek střechy nad t
  const odstin = (i, k = 0.13) => 1 - k / 2 + k * K.hash(i * 1.7, 3.1);
  // svislá prkna: pásy po ~0,4 m s mírně různým odstínem
  const prkna = (A, B, h0, h1a, h1b, col, seed) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / 0.4);
    for (let i = 0; i < n; i++) {
      const P = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], u0 = i / n, u1 = (i + 1) / n;
      K.quad('X', F, [...P(u0), h0], [...P(u1), h0], [...P(u1), h1a + (h1b - h1a) * u1], [...P(u0), h1a + (h1b - h1a) * u0], K.sv(col, odstin(i + seed)));
    }
  };
  // ---- jádro ----
  K.box(F, S0 + 0.3, S1 - 0.3, T0 + 0.3, T1 - 0.3, K.dno, Z, '#4a4038');           // stín pod podlahou
  prkna([S0, T0], [S1, T0], Z - 0.1, HJ, HJ, DREVO, 0);
  prkna([S1, T0], [S1, T1], Z - 0.1, HJ, HS, K.sv(DREVO, 0.98), 40);
  prkna([S1, T1], [S0, T1], Z - 0.1, HS, HS, DREVO_S, 80);
  prkna([S0, T1], [S0, T0], Z - 0.1, HS, HJ, DREVO, 120);
  // pultová střecha s plechovým lemem
  const p = 0.22, tl = 0.24, R = (s, t, d = 0) => [s, t, hs(t) + d], a = [S0 - p, S1 + p, T0 - 0.35, T1 + 0.3];
  K.quad('R', F, R(a[0], a[2], tl), R(a[1], a[2], tl), R(a[1], a[3], tl), R(a[0], a[3], tl), FOLIE);
  for (const [q, w] of [[[a[0], a[2]], [a[1], a[2]]], [[a[1], a[2]], [a[1], a[3]]], [[a[1], a[3]], [a[0], a[3]]], [[a[0], a[3]], [a[0], a[2]]]])
    K.quad('X', F, R(...q), R(...w), R(...w, tl), R(...q, tl), LEM);
  // prosklení k terase (3,7 × 2,35 m, dělení 0,95 / 1,8 / 0,95) a pásové okno nad ním (3,7 × 0,6 m)
  const okno = (s0, s1, h0, h1, t, sviti) => K.quad('X', F, [s0, t, h0], [s1, t, h0], [s1, t, h1], [s0, t, h1], SKLO, [sviti, 1, 0, 0]);
  for (const [h0, h1, dil] of [[Z, Z + 2.35, [-1.85, -0.9, 0, 0.9, 1.85]], [Z + 3.55, Z + 4.15, [-1.85, -0.9, 0.9, 1.85]]]) {
    K.box(F, -1.97, 1.97, T0 - 0.08, T0, h0 - 0.06, h1 + 0.12, RAM);
    for (let i = 0; i + 1 < dil.length; i++) okno(dil[i] + 0.07, dil[i + 1] - 0.07, h0 + 0.08, h1 - 0.04, T0 - 0.1, 0.6);
  }
  // tři kopulové světlíky na střeše
  for (const s of [-1.6, 0.05, 1.7]) {
    const t = 1.45, G = F.sub(s, t);
    K.box(G, -0.48, 0.48, -0.44, 0.44, hs(t) - 0.1, hs(t) + tl + 0.28, '#6d7175');
    K.kupole(G, 0, 0, 0.42, hs(t) + tl + 0.28, 0.24, '#cfe0ea', { n: 8, m: 3, buf: 'X' });
  }
  // nerezový komín u západní stěny
  K.valec(F, S0 + 0.45, T0 + 0.95, 0.17, hs(T0 + 0.95), HJ + 1.1, 8, '#d3d8da');
  K.valec(F, S0 + 0.45, T0 + 0.95, 0.27, HJ + 1.15, HJ + 1.25, 8, '#8f9599');

  // ---- kontejnery ----
  const kontejner = (s0, s1, vych) => {
    const t0 = -3.3, t1 = 2.76, h0 = Z, h1 = Z + 2.59, sm = (s0 + s1) / 2;
    for (const s of [s0 + 0.2, s1 - 0.2]) for (const t of [t0 + 0.3, 0, t1 - 0.3]) K.valec(F, s, t, 0.17, K.dno, h0, 7, PATKY);   // patky
    K.box(F, s0, s1, t0, t1, h0, h1, KONT_T);
    const vlna = (A, B, n, seed) => {                                             // trapézový plech
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], o = [d[1] * 0.04, -d[0] * 0.04];
      for (let i = 0; i < n; i++) {
        const u0 = 0.15 + (L - 0.3) * i / n, u1 = u0 + (L - 0.3) / n * 0.62, q = (u) => [A[0] + d[0] * u + o[0], A[1] + d[1] * u + o[1]];
        K.quad('X', F, [...q(u0), h0 + 0.16], [...q(u1), h0 + 0.16], [...q(u1), h1 - 0.14], [...q(u0), h1 - 0.14], K.sv(KONT, odstin(i + seed, 0.1)));
      }
    };
    vlna([s1, t0], [s1, t1], 10, 5); vlna([s0, t1], [s0, t0], 10, 25); vlna([s1, t1], [s0, t1], 4, 45);
    if (vych) {                                                                    // východní: dřevěné průčelí se vstupními dveřmi
      K.box(F, s0 + 0.12, s1 - 0.12, t0 - 0.06, t0, h0, h1 - 0.1, PASEK);
      K.box(F, sm - 0.35, sm + 0.65, t0 - 0.1, t0, h0, h0 + 2.1, '#6f3d24');
      K.quad('X', F, [sm + 0.02, t0 - 0.12, h0 + 0.7], [sm + 0.28, t0 - 0.12, h0 + 0.7], [sm + 0.28, t0 - 0.12, h0 + 1.8], [sm + 0.02, t0 - 0.12, h0 + 1.8], '#d9dfe0', [0.7, 1, 0, 0]);
      K.box(F, sm - 0.15, sm + 0.5, t1, t1 + 0.07, h0 + 1.05, h0 + 2.2, '#c9a45c');   // okénko na severu
      K.quad('X', F, [sm + 0.4, t1 + 0.09, h0 + 1.17], [sm - 0.05, t1 + 0.09, h0 + 1.17], [sm - 0.05, t1 + 0.09, h0 + 2.08], [sm + 0.4, t1 + 0.09, h0 + 2.08], SKLO, [0.4, 1, 0, 0]);
    } else {                                                                       // západní: vrata kontejneru se závorami
      vlna([s0, t0], [sm - 0.03, t0], 3, 60); vlna([sm + 0.03, t0], [s1, t0], 3, 70);
      for (const s of [s0 + 0.45, sm - 0.25, sm + 0.25, s1 - 0.45]) K.box(F, s - 0.04, s + 0.04, t0 - 0.12, t0, h0 + 0.1, h1 - 0.1, '#5f8379');
    }
    // stříška: světlá krytina, dřevěný lem, přesah nad terasu
    K.box(F, s0 - (vych ? -0.02 : 0.2), s1 + (vych ? 0.2 : -0.02), t0 - 0.4, t1 + 0.15, h1 + 0.02, h1 + 0.24, PASEK, { top: '#c9cbc8' });
  };
  kontejner(-6.27, -3.83, false); kontejner(3.83, 6.27, true);

  // ---- terasa ----
  const D0 = -6.6, D1 = 6.9, TD = -5.35, nd = 30;
  K.box(F, D0 + 0.1, D1 - 0.1, TD + 0.12, -3.32, K.dno, Z - 0.16, '#3b352f');
  for (let i = 0; i < nd; i++) {                                                   // prkna kolmo k průčelí
    const s0 = D0 + (D1 - D0) * i / nd, s1 = D0 + (D1 - D0) * (i + 1) / nd, sm = (s0 + s1) / 2;
    K.box(F, s0, s1, TD, Math.abs(sm) < 3.83 ? T0 - 0.02 : -3.32, Z - 0.16, Z, K.sv(PRKNO, odstin(i + 200, 0.16)));
  }
  K.box(F, 2.6, 7.35, TD - 0.55, TD, K.dno, Z - 0.2, K.sv(PRKNO, 0.82), { top: K.sv(PRKNO, 0.94) });   // schod na jihovýchodě
}
