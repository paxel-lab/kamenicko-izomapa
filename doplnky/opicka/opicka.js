// Doplněk „Opička na útěku“: každý den sedí na střeše jiné známé stavby (seznam v assets/doplnky/opicka.json, los podle pražského data).
// Občas se podrbe, zamává nebo přejde po hřebeni, v noci spí stočená. Klik: okénko a radostný poskok, nic se neukládá.
// ?opicka=1 dnešní střecha, ?opicka=<číslo od 2> stavba s tím pořadím v seznamu (o jednu víc, než jich je = první).
(() => {
  const ID = 'opicka', Izo = window.Izomapa;
  if (!Izo) return;
  const R = 10, VETSI = 1.9, KEKAMERE = -Math.PI * 0.75;                  // zvětšení proti skutečnosti, ať jde najít
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D?.stavby?.length) return;
      const { K } = P, n = D.stavby.length;
      P.prepinac('l-postavicky', 'Postavičky');
      const kresba = (poza, u, noc) => {
        const q = P.zeSkladu(`opice${poza}`, u, R, noc, () => {
          const H = '#7a4c2a', T = '#5e3820', S = '#e0b088', O = '#1e1614', D = [];
          if (poza === 'spi') return [K(0, 0, 0.2, 0.7, 0.62, 0.36, H), K(0.24, 0.12, 0.34, 0.32, 0.36, 0.28, H), K(0.4, 0.12, 0.32, 0.06, 0.24, 0.16, S), K(-0.1, -0.34, 0.12, 0.7, 0.1, 0.1, T), K(0.3, -0.26, 0.12, 0.1, 0.3, 0.1, T)];
          if (poza[0] === 'j') {                                          // chůze po čtyřech, 2 fáze
            const f = poza === 'j1' ? 0.45 : -0.45;
            D.push(K(0, 0, 0.5, 0.66, 0.32, 0.32, H), K(0.46, 0, 0.74, 0.32, 0.36, 0.34, H), K(0.63, 0, 0.71, 0.06, 0.26, 0.22, S), K(0.67, 0.07, 0.77, 0.03, 0.06, 0.06, O), K(0.67, -0.07, 0.77, 0.03, 0.06, 0.06, O), K(0.44, 0.22, 0.78, 0.1, 0.1, 0.14, S), K(0.44, -0.22, 0.78, 0.1, 0.1, 0.14, S));
            for (const [x, y, a] of [[0.24, 0.11, f], [0.24, -0.11, -f], [-0.24, 0.11, -f], [-0.24, -0.11, f]]) D.push(K(x + Math.sin(a) * 0.18, y, 0.2, 0.11, 0.11, 0.42, T, a));
            return [...D, K(-0.42, 0, 0.72, 0.09, 0.09, 0.5, T, 0.35), K(-0.42, 0, 1.0, 0.26, 0.09, 0.09, T)];
          }
          D.push(K(0, 0, 0.36, 0.36, 0.4, 0.56, H), K(0.18, 0, 0.36, 0.05, 0.26, 0.4, S), K(0.02, 0, 0.82, 0.36, 0.4, 0.38, H), K(0.21, 0, 0.78, 0.06, 0.3, 0.24, S), K(0.25, 0.08, 0.84, 0.03, 0.07, 0.08, O), K(0.25, -0.08, 0.84, 0.03, 0.07, 0.08, O), K(0.25, 0, 0.71, 0.03, 0.12, 0.04, O));
          for (const z of [-1, 1]) D.push(K(0, z * 0.25, 0.86, 0.1, 0.12, 0.17, S), K(0.22, z * 0.2, 0.12, 0.44, 0.13, 0.14, T));
          D.push(K(-0.28, 0.12, 0.3, 0.09, 0.09, 0.66, T, 0.35), K(-0.42, 0.12, 0.66, 0.24, 0.09, 0.09, T), K(0.12, 0.26, 0.4, 0.3, 0.1, 0.12, T, -0.5));   // ocas, levá ruka
          if (poza === 'm1') D.push(K(0.04, -0.3, 0.86, 0.11, 0.11, 0.6, T), K(0.04, -0.3, 1.18, 0.13, 0.13, 0.12, S));
          else if (poza === 'm2') D.push(K(0.04, -0.34, 0.72, 0.11, 0.24, 0.11, T), K(0.04, -0.48, 0.92, 0.11, 0.11, 0.42, T), K(0.04, -0.5, 1.14, 0.13, 0.13, 0.12, S));
          else if (poza === 'd1' || poza === 'd2') D.push(K(0.04, -0.29, 0.68, 0.11, 0.11, 0.4, T), K(0.04, -0.2, poza === 'd1' ? 1.0 : 1.08, 0.12, 0.22, 0.1, T));
          else D.push(K(0.12, -0.26, 0.4, 0.3, 0.1, 0.12, T, -0.5));
          return D;
        });
        return { ...q, R: R / VETSI };
      };
      // co dělá v čase t (s): kolo 40 s
      const dej = (t) => { t %= 40; const f = Math.floor(t * 4) % 2; if (t < 10) return ['sedi', 0]; if (t < 14) return [f ? 'd1' : 'd2', 0]; if (t < 20) return ['sedi', 0]; if (t < 24) return [f ? 'm1' : 'm2', 0]; if (t < 27) return ['sedi', 0]; const c = (t - 27) / 13; return [f ? 'j1' : 'j2', c < 0.25 ? c * 4 : c < 0.75 ? 2 - c * 4 : c * 4 - 4, c < 0.25 || c >= 0.75 ? 1 : -1]; };
      const q = P.ukazka(ID), cislo = Math.floor(Number(q)), ukaz = q !== null;
      let kreslen = null, vystredit = ukaz, skok = -1e9, S = null, sk = -1;
      const dnes = () => { const k = ukaz && cislo >= 2 ? (cislo - 1) % n : P.losDne(P.praha().den, n, 3); if (k !== sk) { sk = k; S = { ...D.stavby[k] }; S.g = api.gz(S.x, S.y); } return S; };
      const spi = (v) => v.night > 0.7;
      P.nahlas({ id: ID, ...P.pravidla([]), je: (v) => (spi(v) ? 'Právě spí' : null), prepinac: 'l-postavicky', kresba: () => kresba('m1', KEKAMERE, 0).c,
        kde: () => { const s = dnes(), h = s.h ?? api.budova(s.x, s.y); return { x: s.x, y: s.y, h: h || 6 }; },
        napovedy: () => { const s = dnes(); return [s.cast && `Dnes hledejte v části obce ${s.cast}.`, s.druh && `Sedí na střeše. Druh stavby: ${s.druh}.`].filter(Boolean); } });
      api.onFrame((ctx, v) => {
        kreslen = null;
        if (vystredit) { const s = dnes(); vystredit = false; P.vystred(s.x, s.y, s.h || 6); }
        if (v.sx < P.MIN || !P.zapnuto('l-postavicky')) return;
        const s = dnes(), h = s.h ?? api.budova(s.x, s.y); if (!h) return;   // data čtverce se ještě stahují
        let p = api.toImg(s.x, s.y, s.g + h); if (!v.vis(p[0], p[1], 60)) return;
        const ms = performance.now() - skok, vys = ms < 1500 ? Math.abs(Math.sin(ms / 500 * Math.PI)) * 1.5 : 0; let [poza, posun, smer] = spi(v) ? ['spi', 0] : dej(P.praha().sec);
        if (vys) { poza = 'm1'; posun = 0; } else if (!s.chuze && poza[0] === 'j') { poza = 'sedi'; posun = 0; }
        const a = (s.a || 0) * Math.PI / 180, x = s.x + Math.cos(a) * posun * (s.chuze || 0), y = s.y + Math.sin(a) * posun * (s.chuze || 0), z = s.g + h + vys;
        P.kresli(ctx, kresba(poza, poza[0] === 'j' ? a + (smer < 0 ? Math.PI : 0) : KEKAMERE, v.night), x, y, z, v, false);   // sedí nahoře: dům pod ní ji nezakrývá
        p = api.toImg(x, y, z); kreslen = [v.ox + p[0] * v.sx, v.oy + (p[1] - 4) * v.sx, 10 * v.sx];
      }, { layer: 'world', priority: -5 });
      P.klikaci((X, Y) => P.blizko(kreslen, X, Y), () => { skok = performance.now(); return { nadpis: D.nadpis || 'Našli jste ji!', text: D.text || '', drobne: 'Ilustrační postava' }; });
      window.IzoOpicka = { dnes, dej };
    },
  });
})();
