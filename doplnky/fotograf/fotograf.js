// Doplněk „Fotograf se stativem“: každý den stojí na jiném místě, odkud vznikla stará pohlednice, a míří původním směrem. Občas zaleze
// pod černou plachtu a jednou za 20 s slabě blikne blesk (ne při prefers-reduced-motion). Ve dne a ne v dešti.
// ?fotograf=1 dnešní stanoviště kdykoli, ?fotograf=<číslo od 2> stanoviště s tím pořadím. Data stáhne z vlastního webu mapy.
(() => {
  const ID = 'fotograf', Izo = window.Izomapa;
  if (!Izo) return;
  const R = 10, KOLO = 20, POD = 11, BLESK = 17.4;                        // s: délka kola, kdy zaleze pod plachtu, kdy blikne
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D?.n) return;
      const { K } = P;
      P.prepinac('l-postavicky', 'Postavičky');
      const kresba = (pod, zima, u, noc) => P.zeSkladu(`fot${pod ? 1 : 0}${zima ? 'Z' : ''}`, u, R, noc, () => {
        const DR = '#a8703c', TM = '#6a4424', SAKO = zima ? '#4a3a30' : '#7a6446', D = [];
        D.push(K(1.08, 0, 0.62, 0.09, 0.09, 1.3, TM, 0.3), K(0.42, 0.34, 0.62, 0.09, 0.09, 1.3, TM, -0.22), K(0.42, -0.34, 0.62, 0.09, 0.09, 1.3, TM, -0.22), K(0.7, 0, 1.27, 0.4, 0.4, 0.07, TM));
        D.push(K(0.55, 0, 1.56, 0.12, 0.56, 0.54, DR), K(0.76, 0, 1.55, 0.32, 0.42, 0.42, '#2c2226'), K(0.95, 0, 1.56, 0.1, 0.5, 0.48, DR), K(1.06, 0, 1.58, 0.16, 0.2, 0.2, '#d2a84c'));
        for (const z of [-1, 1]) D.push(K(-0.35, z * 0.13, 0.45, 0.2, 0.18, 0.9, '#3c3630'), K(-0.28, z * 0.13, 0.06, 0.34, 0.18, 0.12, '#1e1a18'));
        if (pod) D.push(K(-0.2, 0, 1.12, 0.36, 0.5, 0.6, SAKO, -0.5), K(0.2, 0, 1.55, 0.74, 0.62, 0.6, '#1a1a20'), K(0.05, 0, 1.2, 0.42, 0.64, 0.34, '#1a1a20'));
        else D.push(K(-0.35, 0, 1.22, 0.32, 0.48, 0.7, SAKO), K(-0.18, 0, 1.3, 0.04, 0.14, 0.44, '#f0ece0'), K(-0.35, 0, 1.75, 0.27, 0.27, 0.3, '#e8b48c'), K(-0.21, 0, 1.68, 0.05, 0.2, 0.06, '#4a2e1c'), K(-0.33, 0, 1.93, 0.5, 0.5, 0.06, '#c8b078'), K(-0.35, 0, 2.02, 0.3, 0.3, 0.14, '#c8b078'), K(-0.1, 0.3, 1.42, 0.56, 0.13, 0.13, SAKO, 0.1), K(0.5, 0, 1.86, 0.3, 0.6, 0.08, '#1a1a20'));
        D.push(K(-0.15, -0.42, pod ? 1.75 : 1.5, 0.12, 0.12, 0.7, SAKO, -0.1), K(-0.15, -0.46, pod ? 2.25 : 2.0, 0.05, 0.05, 0.5, TM), K(-0.1, -0.46, pod ? 2.5 : 2.25, 0.12, 0.42, 0.1, '#b8b8b4'));   // pravá ruka s lištou blesku
        return D;
      });
      const q = P.ukazka(ID), cislo = Math.floor(Number(q)), ukaz = q !== null, klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let S = null, den = null, kreslen = null, vystredit = ukaz, zkus = 0;
      const nacti = (d) => {                                              // stanoviště dne: jeden malý soubor
        den = d; S = null; const k = ukaz && cislo >= 2 ? (cislo - 1) % D.n : P.losDne(d, D.n, 7);
        return fetch(`doplnky/${ID}/den_${k}.json?${D.otisk}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((s) => {
          if (den !== d) return;
          const [x, y] = s.xy; S = { ...s, x, y, z: api.gz(x, y), u: (90 - s.smer) * Math.PI / 180, karta: s.pohlednice[Math.floor(d / D.n) % s.pohlednice.length], p: api.toImg(x, y, api.gz(x, y)) };
          api.addTrees(s.stromy); if (vystredit) { vystredit = false; P.vystred(x, y); }
        }).catch(() => { den = null; zkus = performance.now() + 30000; });
      };
      if (ukaz) nacti(P.praha().den);
      const kdy = P.pravidla([{ ok: P.veDne, text: 'Přijde ve dne', env: { night: 0 } }, { ok: (v) => !P.vDesti(v), text: 'V dešti nefotí', env: { weather: 'clear' } }], ukaz);
      P.nahlas({ id: ID, ...kdy, prepinac: 'l-postavicky', kde: async () => { const c = P.praha(); if (den !== c.den || !S) await nacti(c.den); return S && { x: S.x, y: S.y, h: 1 }; }, kresba: () => kresba(false, false, -Math.PI / 2, 0).c });
      api.onFrame((ctx, v) => {
        kreslen = null;
        if (v.sx < P.MIN || !P.zapnuto('l-postavicky') || !kdy.jeTu(v)) return;
        const c = P.praha(); if (den !== c.den) { if (performance.now() > zkus) nacti(c.den); return; }
        if (!S || !v.vis(S.p[0], S.p[1], 60)) return;
        const t = c.sec % KOLO, b = v.sx / api.getCam().mpp, X = v.ox + S.p[0] * v.sx, Y = v.oy + S.p[1] * v.sx;
        P.kresli(ctx, kresba(t > POD && t < 19, v.snowy, S.u, v.night), S.x, S.y, S.z, v);
        kreslen = [X, Y - 5 * v.sx, 9 * v.sx];
        if (!klid && t > BLESK && t < BLESK + 0.22 && !api.occluded(S.x, S.y, S.z + 2.4)) {   // jedno slabé bliknutí
          const [fx, fy] = api.toImg(S.x + Math.sin(S.u) * 0.46, S.y - Math.cos(S.u) * 0.46, S.z + 2.6), r = 2.2 * b, g = ctx.createRadialGradient(v.ox + fx * v.sx, v.oy + fy * v.sx, 0, v.ox + fx * v.sx, v.oy + fy * v.sx, r);
          g.addColorStop(0, 'rgba(255,250,225,.75)'); g.addColorStop(1, 'rgba(255,250,225,0)'); ctx.fillStyle = g; ctx.fillRect(v.ox + fx * v.sx - r, v.oy + fy * v.sx - r, 2 * r, 2 * r);
        }
      }, { layer: 'world' });
      P.klikaci((X, Y) => P.blizko(kreslen, X, Y), () => {
        const k = S.karta, rok = k.rok ? ` (${k.asi ? 'asi ' : ''}${k.rok})` : '', text = [`${k.nazev || 'Pohlednice'}${rok}`];
        if (S.nazev && S.nazev !== k.nazev) text.unshift(S.nazev);
        return { nadpis: 'Odsud se fotilo', text, odkaz: /^https:\/\//.test(D.vizitka) ? { text: 'Zobrazit pohlednici', url: D.vizitka + encodeURIComponent(k.cislo) } : null };
      });
      window.IzoFotograf = { get S() { return S; } };
    },
  });
})();
