// Doplněk „Výletníci v automobilu“: otevřený automobil zhruba z let 1905–1914 (vlastní kresba bez značky) vyjede jednou za 15 minut
// od hostince Nová Hospoda ke zbouranému hostinci Hvězda, na kraji zastaví, zakouří, zatroubí (obláček „tú“) a vrátí se.
// Ve dne, ne v dešti ani v zimním zobrazení. Bez vrstvy „Zaniklé stavby“ u Hvězdy nezastavuje. ?veteran=1 ho ukáže vždy.
(() => {
  const ID = 'veteran', Izo = window.Izomapa;
  if (!Izo) return;
  const R = 10, PRUH = 1.7, KRAJ = 4.6, RAMPA = 16;                       // m vpravo od osy: v pruhu, na kraji; délka zajetí na kraj
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D?.trasa || D.trasa.length < 2) return;
      const { K, kolo } = P;
      P.prepinac('l-postavicky', 'Postavičky');
      // jedno kolo začíná a končí stáním u startu (na zpáteční cestě vpravo u hostince), trasa se proto počítá od startu
      const T = P.trasa(D.trasa), sS = T.sTras(D.start), sC = T.sTras(D.cil), rel = (((sC - sS) % T.L) + T.L) % T.L, v0 = (D.rychlost ?? 22) / 3.6, per = (D.perioda_min ?? 15) * 60;
      const PLAN = [P.plan(T.L, [], v0, per), P.plan(T.L, [[rel, D.stani_s ?? 75]], v0, per)];
      const uCile = (s) => Math.max(0, 1 - Math.abs(s - rel) / RAMPA), uStartu = (s) => Math.max(0, 1 - Math.min(s, T.L - s) / RAMPA), hladce = (x) => x * x * (3 - 2 * x);
      const auto = (u, noc) => P.zeSkladu('veteran', u, R, noc, () => {
        const L = '#7e2a26', M = '#c9a24a', C = '#2a2624', S = '#5a3424', D = [];
        for (const z of [-1, 1]) D.push(...kolo(1.15, z * 0.72, 0.43, '#d8c8a0'), ...kolo(-1.1, z * 0.72, 0.43, '#d8c8a0'), K(1.15, z * 0.76, 0.93, 0.95, 0.26, 0.06, L), K(-1.1, z * 0.76, 0.93, 0.95, 0.26, 0.06, L), K(0, z * 0.72, 0.42, 1.2, 0.26, 0.07, C));
        D.push(K(0, 0, 0.58, 3.1, 0.9, 0.16, C), K(1.1, 0, 0.95, 1.0, 0.72, 0.6, L), K(1.63, 0, 0.93, 0.1, 0.76, 0.7, M), K(-0.55, 0, 0.88, 2.3, 1.16, 0.46, L), K(-0.55, 0, 1.12, 2.32, 1.2, 0.05, M));
        D.push(K(-0.2, 0, 1.25, 0.5, 1.0, 0.2, S), K(-0.47, 0, 1.5, 0.16, 1.04, 0.62, S), K(-1.25, 0, 1.25, 0.5, 1.0, 0.2, S), K(-1.56, 0, 1.5, 0.18, 1.1, 0.66, S));
        D.push(K(0.56, 0, 1.45, 0.07, 1.06, 0.1, M), K(0.56, 0.5, 1.7, 0.06, 0.06, 0.6, M), K(0.56, -0.5, 1.7, 0.06, 0.06, 0.6, M), K(0.56, 0, 2.0, 0.06, 1.06, 0.07, M));   // rám čelního skla
        for (const z of [-1, 1]) D.push(K(1.7, z * 0.46, 1.05, 0.2, 0.24, 0.26, '#f0dc9a'));                    // svítilny
        D.push(K(0.3, -0.28, 1.55, 0.05, 0.36, 0.36, C, 0.5), K(0.62, -0.68, 1.3, 0.4, 0.12, 0.12, M));       // volant vpravo, houkačka
        D.push(K(-0.2, -0.28, 1.68, 0.36, 0.42, 0.66, '#8a7a5c'), K(0.08, -0.28, 1.75, 0.5, 0.36, 0.13, '#8a7a5c'), K(-0.17, -0.28, 2.17, 0.27, 0.27, 0.3, '#e8b48c'), K(-0.03, -0.28, 2.2, 0.06, 0.29, 0.1, '#26262a'), K(-0.16, -0.28, 2.36, 0.36, 0.36, 0.11, '#6a5a40'));   // řidič: čepice, brýle
        D.push(K(-0.2, 0.28, 1.66, 0.36, 0.42, 0.62, '#e8dcc8'), K(0.05, 0.28, 1.4, 0.45, 0.4, 0.16, '#e8dcc8'), K(-0.17, 0.28, 2.13, 0.26, 0.26, 0.3, '#f0c09a'), K(-0.17, 0.28, 2.33, 0.6, 0.6, 0.08, '#b98a9c'), K(-0.17, 0.28, 2.43, 0.32, 0.32, 0.14, '#b98a9c'), K(-0.36, 0.28, 2.02, 0.08, 0.36, 0.6, '#efe6ea'));   // spolujezdkyně: klobouk, závoj
        return D;
      });
      const ukaz = P.ukazka(ID) !== null, t0 = ukaz ? P.praha().sec : 0, posun = ukaz ? Math.max(0, rel / v0 - 12) : 0;   // ukázka začne 12 s před příjezdem do cíle
      let kreslen = null, vystredit = ukaz;
      const stav = () => { const zan = P.zapnuto('l-zanikle'), k = P.kde(PLAN[zan ? 1 : 0], P.praha().sec - t0 + posun), bok = PRUH + (KRAJ - PRUH) * hladce(Math.max(zan ? uCile(k.s) : 0, uStartu(k.s))); return { ...k, bok, vCili: !k.jede && Math.abs(k.s - rel) < 1 }; };
      const kdy = P.pravidla([{ ok: (v) => !v.snowy, text: 'V zimě nejezdí', env: { season: 'summer' } }, { ok: P.veDne, text: 'Vyjedou ve dne', env: { night: 0 } }, { ok: (v) => !P.vDesti(v), text: 'V dešti nejezdí', env: { weather: 'clear' } }], ukaz);
      P.nahlas({ id: ID, ...kdy, prepinac: 'l-postavicky', jede: true, kde: () => { const k = stav(), m = T.at(sS + k.s, k.bok); return { x: m.x, y: m.y, h: 1 }; }, kresba: () => auto(-Math.PI / 2, 0).c });
      const tu = (ctx, X, Y, m) => {                                      // obláček „tú“
        const w = 3.0 * m, h = 1.7 * m; ctx.fillStyle = '#fbf8ee'; ctx.strokeStyle = '#26242a'; ctx.lineWidth = Math.max(1, m * 0.12);
        ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + 0.5 * m, Y - 0.9 * m); ctx.lineTo(X + w, Y - 0.9 * m); ctx.lineTo(X + w, Y - 0.9 * m - h); ctx.lineTo(X - 0.2 * m, Y - 0.9 * m - h); ctx.lineTo(X - 0.2 * m, Y - 0.9 * m); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#26242a'; ctx.font = `bold ${Math.max(9, Math.round(1.35 * m))}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('tú', X + w / 2 - 0.1 * m, Y - 0.9 * m - h / 2);
      };
      api.onFrame((ctx, v, t) => {
        kreslen = null;
        if (vystredit) { vystredit = false; const m = T.at(sC, KRAJ); P.vystred(m.x, m.y); }
        if (v.sx < P.MIN || !P.zapnuto('l-postavicky') || !kdy.jeTu(v)) return;
        const k = stav(), m = T.at(sS + k.s, k.bok), z = api.gz(m.x, m.y), [ix, iy] = api.toImg(m.x, m.y, z);
        if (!v.vis(ix, iy, 120)) return;
        P.kresli(ctx, auto(m.u, v.night), m.x, m.y, z, v);
        const X = v.ox + ix * v.sx, Y = v.oy + iy * v.sx, b = v.sx / api.getCam().mpp; kreslen = [X, Y - 5 * v.sx, 13 * v.sx];   // b = bodů obrazovky na metr
        if (api.occluded(m.x, m.y, z + 1.2)) return;
        if (k.jede || k.vCili && (k.st < 14 || k.st % 25 < 7)) {          // kouř z výfuku: pár šedých obláčků za autem
          const [zx, zy] = api.toImg(m.x - Math.cos(m.u) * 1.9, m.y - Math.sin(m.u) * 1.9, z + 0.4);
          for (let i = 0; i < 4; i++) { const f = (t * 0.7 + i / 4) % 1; ctx.fillStyle = `rgba(150,148,146,${(0.42 * (1 - f)).toFixed(2)})`; ctx.beginPath(); ctx.arc(v.ox + zx * v.sx - f * 0.9 * b, v.oy + zy * v.sx - f * 1.7 * b, (0.16 + f * 0.4) * b, 0, 7); ctx.fill(); }
        }
        if (k.vCili && k.st > 3 && (k.st - 3) % 24 < 2.4) tu(ctx, X + 0.6 * b, Y - 2.2 * b, Math.max(b, 7));
      }, { layer: 'world' });
      P.klikaci((X, Y) => P.blizko(kreslen, X, Y), () => ({ nadpis: D.nadpis || 'Výletníci v automobilu', text: D.text }));
      window.IzoVeteran = { T, sS, rel, PLAN, stav };
    },
  });
})();
