// Doplněk „Baronův kočár“: otevřený kočár se dvěma koňmi (v zimním zobrazení saně) objíždí po silnicích okruh přes zámky.
// Ilustrační: poloha jen z pražského času, takže ho všichni vidí na stejném místě. Ve dne, ne v dešti. ?kocar=1 ho ukáže vždy.
(() => {
  const ID = 'kocar', Izo = window.Izomapa;
  if (!Izo) return;
  const R = 10, VPRAVO = 1.5;                                            // bodů kresby na metr; m vpravo od osy silnice
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D?.trasa || D.trasa.length < 2) return;
      const { K, kolo } = P;
      P.prepinac('l-postavicky', 'Postavičky');
      const T = P.trasa(D.trasa), pl = P.plan(T.L, D.zast.map((z) => [T.sTras(z), D.stani_s ?? 60]), (D.rychlost ?? 11) / 3.6);
      const kun = (s, t, f, srst, tmava, deka) => {                      // klus ve 4 fázích (f = 0–3), f = -1 stojí
        const a = f < 0 ? 0 : Math.sin(f * Math.PI / 2) * 0.6, b = f < 0 ? 0 : Math.cos(f * Math.PI / 2) * 0.6, h = f % 2 === 1 ? 0.05 : 0, D = [];
        D.push(K(s, t, 1.3 + h, 1.6, 0.55, 0.62, srst), K(s + 0.55, t, 1.36 + h, 0.55, 0.58, 0.7, srst), K(s - 0.6, t, 1.36 + h, 0.5, 0.58, 0.64, srst));
        D.push(K(s + 0.98, t, 1.86 + h, 0.8, 0.28, 0.36, srst, 0.95), K(s + 1.38, t, 2.14 + h, 0.6, 0.26, 0.28, srst, -0.5), K(s + 0.84, t, 2.0 + h, 0.8, 0.12, 0.16, tmava, 0.95));
        for (const z of [-1, 1]) D.push(K(s + 1.2, t + z * 0.09, 2.4 + h, 0.1, 0.08, 0.2, tmava));
        D.push(K(s - 0.95, t, 1.2 + h, 0.16, 0.16, 0.85, tmava, -0.25), K(s + 0.5, t, 1.4 + h, 0.12, 0.62, 0.74, '#2a2220'));
        if (deka) D.push(K(s - 0.25, t, 1.6 + h, 0.85, 0.62, 0.1, deka), K(s - 0.25, t, 1.35 + h, 0.85, 0.63, 0.4, deka));
        for (const [x, y, u] of [[0.6, 0.17, a], [0.6, -0.17, b], [-0.62, 0.17, -b], [-0.62, -0.17, -a]]) D.push(K(s + x + Math.sin(u) * 0.5, t + y, 0.56 - Math.abs(Math.sin(u)) * -0.06, 0.17, 0.15, 1.05, tmava, u));
        return D;
      };
      const lide = (zima) => [                                           // vpředu kočí, vzadu pán v cylindru
        K(0.25, 0, 1.78, 0.42, 0.5, 0.7, '#2c3a5c'), K(0.5, 0, 1.45, 0.5, 0.44, 0.2, '#22283a'), K(0.27, 0, 2.29, 0.28, 0.28, 0.3, '#e8b48c'), K(0.27, 0, 2.5, 0.42, 0.42, 0.08, '#2a2a30'), K(0.27, 0, 2.62, 0.28, 0.3, 0.2, '#2a2a30'),
        K(0.62, 0.22, 1.85, 0.5, 0.12, 0.12, '#2c3a5c'), K(0.62, -0.22, 1.85, 0.5, 0.12, 0.12, '#2c3a5c'), K(0.8, -0.4, 2.35, 0.06, 0.06, 1.1, '#6a4a2a', -0.4),
        K(-1.25, 0, 1.5, 0.42, 0.52, 0.72, '#4a443e'), K(-1.03, 0, 1.55, 0.05, 0.16, 0.5, '#f0ece0'), K(-0.95, 0, 1.2, 0.6, 0.5, 0.2, zima ? '#8a2f2a' : '#5c564e'), K(-1.23, 0, 2.03, 0.28, 0.28, 0.32, '#e8b48c'), K(-1.09, 0, 1.94, 0.06, 0.24, 0.1, '#a89a8a'),
        K(-1.23, 0, 2.23, 0.46, 0.46, 0.07, '#1c1c20'), K(-1.23, 0, 2.45, 0.3, 0.32, 0.4, '#1c1c20'),
      ];
      const kresba = (zima, f, u, noc) => P.zeSkladu(`kocar${zima ? 'Z' : ''}${f}`, u, R, noc, () => {
        const D = [], LAK = zima ? '#6e2430' : '#23402f', LEM = '#c9a24a', KU = '#7a2f28';
        const o = -1.3, pos = (q) => q.map((d) => ({ ...d, s: d.s + o }));    // vůz vzadu, koně vpředu, střed soupravy v počátku
        if (zima) for (const z of [-1, 1]) D.push(K(-0.4, z * 0.55, 0.1, 3.0, 0.1, 0.1, '#3a2a22'), K(1.3, z * 0.55, 0.33, 0.62, 0.1, 0.1, '#3a2a22', 0.9), K(0.4, z * 0.55, 0.36, 0.1, 0.1, 0.5, '#3a2a22'), K(-1.2, z * 0.55, 0.36, 0.1, 0.1, 0.5, '#3a2a22'));
        else for (const z of [-1, 1]) D.push(...kolo(0.62, z * 0.72, 0.42, '#8a5a2c'), ...kolo(-1.3, z * 0.72, 0.56, '#8a5a2c'));
        D.push(K(-0.75, 0, 0.78, 1.7, 1.2, 0.36, LAK), K(-1.5, 0, 1.2, 0.2, 1.2, 0.85, LAK, 0.15), K(-0.75, 0, 0.98, 1.72, 1.24, 0.06, LEM), K(-1.2, 0, 1.02, 0.6, 1.0, 0.2, KU), K(-1.36, 0, 1.3, 0.12, 1.0, 0.5, KU));
        for (const z of [-1, 1]) D.push(K(-1.1, z * 0.58, 1.15, 0.8, 0.08, 0.34, LAK));
        D.push(K(0.3, 0, 1.1, 0.7, 1.0, 0.5, LAK), K(0.75, 0, 0.95, 0.5, 0.9, 0.08, LAK, 0.4), K(1.2, 0, 0.75, 1.0, 0.1, 0.1, '#6a4a2a'));
        for (const z of [-1, 1]) D.push(K(0.55, z * 0.56, 1.45, 0.16, 0.14, 0.26, LEM));                      // lucerny
        return [...pos([...D, ...lide(zima)]), K(1.9, 0, 0.95, 2.9, 0.08, 0.08, '#6a4a2a'), ...kun(1.75, 0.48, f, '#7a4a2a', '#2e1e16', zima && '#7a2430'), ...kun(1.75, -0.48, f < 0 ? f : (f + 2) % 4, '#8a5834', '#33221a', zima && '#7a2430')];
      });
      const ukaz = P.ukazka(ID) !== null, t0 = ukaz ? P.praha().sec : 0, posun = ukaz ? pl.kf[1][0] + 40 : 0;   // ukázka začne u první zastávky, 20 s před odjezdem
      let kreslen = null, vystredit = ukaz;
      const stav = () => P.kde(pl, P.praha().sec - t0 + posun);
      const kdy = P.pravidla([{ ok: P.veDne, text: 'Vyjede ve dne', env: { night: 0 } }, { ok: (v) => !P.vDesti(v), text: 'V dešti nejezdí', env: { weather: 'clear' } }], ukaz);
      P.nahlas({ id: ID, ...kdy, prepinac: 'l-postavicky', jede: true, kde: () => { const m = T.at(stav().s, VPRAVO); return { x: m.x, y: m.y, h: 1 }; }, kresba: () => kresba(false, -1, -Math.PI / 2, 0).c });
      api.onFrame((ctx, v, t) => {
        kreslen = null;
        if (vystredit) { vystredit = false; const m = T.at(stav().s, VPRAVO); P.vystred(m.x, m.y); }
        if (v.sx < P.MIN || !P.zapnuto('l-postavicky') || !kdy.jeTu(v)) return;
        const k = stav(), m = T.at(k.s, VPRAVO), z = api.gz(m.x, m.y), [ix, iy] = api.toImg(m.x, m.y, z);
        if (!v.vis(ix, iy, 120)) return;
        P.kresli(ctx, kresba(v.snowy, k.jede ? Math.floor(t * 7) % 4 : -1, m.u, v.night), m.x, m.y, z, v);
        kreslen = [v.ox + ix * v.sx, v.oy + (iy - 6) * v.sx, 17 * v.sx];
      }, { layer: 'world' });
      P.klikaci((X, Y) => P.blizko(kreslen, X, Y), () => ({ nadpis: D.nadpis || 'Kočár na projížďce', text: D.text, odkaz: D.odkaz }));
      window.IzoKocar = { T, pl, stav, VPRAVO };                          // pro kontrolu trasy v prohlížeči
    },
  });
})();
