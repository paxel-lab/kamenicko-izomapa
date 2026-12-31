// Doplněk „Vodník“: za soumraku sedí na hrázi rybníka, houpe nohama, bafá z dýmky a ze šosu mu kape. Jednou za minutu skočí do vody,
// na hladině mu zůstane plavat klobouk a za chvíli vyleze zpátky. V zimě kouká z díry v ledu. V dešti mu je dobře, ve dne tu není.
// ?vodnik=1 ukáže ho kdykoli. Kdy co dělá, určují hodiny, takže všichni vidí totéž.
(() => {
  const ID = 'vodnik', Izo = window.Izomapa;
  if (!Izo) return;
  const R = 15, ZV = 1.7, SEDI = 0.55;                                     // bodů kresby na metr, zvětšení postavy, výška kamene (m)
  const KOLO = 60, SKOK = 40, DOPAD = 41.2, HLAVA = 47, VYLEZ = 53, DAL = 2.6;   // s v kole: skok, dopad, vynoření, výlez; m od kamene do vody
  const KABAT = '#4fae4a', TMAVY = '#2f7a3c', PLET = '#e2efb4', VLAS = '#a4c840', KLOB = '#3a7a4a', PENTLE = '#ffd23a', KALH = '#c8503c', BOTA = '#5a3a28';
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D) return;
      const { K } = P, klid = matchMedia('(prefers-reduced-motion: reduce)').matches, ukaz = P.ukazka(ID) !== null;
      P.prepinac('l-postavicky', 'Postavičky');
      const klobouk = (h, s = 0) => [K(s - 0.03, 0, h, 0.46, 0.5, 0.05, KLOB), K(s, 0, h + 0.09, 0.36, 0.36, 0.14, PENTLE), K(s, 0, h + 0.3, 0.33, 0.33, 0.38, KLOB), K(s + 0.02, 0.19, h + 0.12, 0.16, 0.05, 0.2, PENTLE)];
      const hlava = (h, s = 0) => [K(s, 0, h + 0.03, 0.34, 0.36, 0.46, PLET), K(s - 0.13, 0, h - 0.04, 0.22, 0.5, 0.54, VLAS), K(s + 0.14, 0, h - 0.18, 0.1, 0.26, 0.12, VLAS), K(s + 0.18, 0.09, h + 0.05, 0.04, 0.08, 0.09, '#1a2018'), K(s + 0.18, -0.09, h + 0.05, 0.04, 0.08, 0.09, '#1a2018'), K(s + 0.2, 0, h - 0.03, 0.08, 0.08, 0.1, '#c8d890'), ...klobouk(h + 0.29, s)];
      const dymka = (h) => [K(0.32, -0.08, h - 0.13, 0.3, 0.05, 0.05, '#6a4424'), K(0.46, -0.08, h - 0.1, 0.1, 0.1, 0.14, '#8a4a24')];
      const sos = [K(-0.24, 0, -0.1, 0.1, 0.44, 0.44, TMAVY), K(-0.2, 0.3, -0.16, 0.28, 0.07, 0.42, TMAVY)];                          // mokrý šos visí přes kámen
      // sedí na kameni (h = 0 je sedák), k = poloha nohou 0–2
      const vsede = (k) => {
        const Q = [K(0, 0, -0.28, 0.75, 0.95, 0.5, '#8d8b84'), K(0, 0, 0.42, 0.32, 0.46, 0.64, KABAT), K(0.17, 0, 0.44, 0.03, 0.12, 0.5, '#e6e2c8'), K(0.18, 0.12, 0.4, 0.03, 0.05, 0.05, PENTLE), K(0.18, 0.12, 0.55, 0.03, 0.05, 0.05, PENTLE), ...sos, ...hlava(0.94), ...dymka(0.94)];
        for (const z of [-1, 1]) { const u = (k - 1) * z * 0.35; Q.push(K(0.24, z * 0.13, 0.1, 0.5, 0.18, 0.18, KALH), K(0.48 + u * 0.24, z * 0.13, -0.15, 0.15, 0.16, 0.46, KALH, -u), K(0.55 + u * 0.46, z * 0.13, -0.4, 0.28, 0.17, 0.13, BOTA, -u)); }
        Q.push(K(0.12, 0.27, 0.42, 0.18, 0.13, 0.5, KABAT, 0.3), K(0.16, -0.27, 0.5, 0.42, 0.13, 0.14, KABAT, 0.5), K(0.36, -0.22, 0.66, 0.12, 0.12, 0.12, PLET));
        return Q;
      };
      const veSkoku = () => [K(0, 0, 0.95, 0.32, 0.46, 0.64, KABAT), K(-0.26, 0, 0.6, 0.32, 0.46, 0.1, TMAVY, -0.5), ...[-1, 1].flatMap((z) => [K(0.12, z * 0.13, 0.5, 0.2, 0.18, 0.4, KALH, 0.5), K(0, z * 0.13, 0.24, 0.3, 0.17, 0.13, BOTA), K(0.05, z * 0.38, 1.3, 0.14, 0.4, 0.14, KABAT)]), ...hlava(1.48)];
      const nadHladinou = (Q, dolu) => Q.map((q) => { const o = q.h - dolu - q.dh / 2, v = q.h - dolu + q.dh / 2; return v <= 0.02 ? null : { ...q, h: (Math.max(0, o) + v) / 2, dh: v - Math.max(0, o) }; }).filter(Boolean);   // spodek je pod vodou
      const veVode = (k, zima) => nadHladinou([K(0, 0, 0, 0.32, 0.62, 0.4, KABAT), ...hlava(0.42), ...(zima ? dymka(0.42) : [])], 0.02 + k * 0.07);
      const U = D.smer * Math.PI / 180, KAMERE = -0.75 * Math.PI, vpred = (m) => [D.x + Math.cos(U) * m, D.y + Math.sin(U) * m], zK = api.gz(D.x, D.y), voda = vpred(DAL), zV = api.gz(...voda), dira = vpred(2);
      const q = (klic, u, noc, dily) => { const k = P.zeSkladu(`vod${klic}`, u, R, noc, dily); return { ...k, R: R / ZV }; };
      const pStred = api.toImg(D.x, D.y, zK), pravidla = P.pravidla([{ ok: P.soumrak, text: 'Přijde za soumraku', env: { night: 0.42 } }], ukaz);
      P.nahlas({ id: ID, ...pravidla, prepinac: 'l-postavicky', kde: () => ({ x: D.x, y: D.y, h: 1.2 }), kresba: () => P.zeSkladu('vodI', KAMERE, R, 0, () => vsede(1)).c });
      const stromy = P.stromy(ID, D.stromy);
      let kreslen = null, vystredit = ukaz;

      // co právě dělá: { stav, x, y, z, t: sekundy ve stavu }
      function ted(sec, zima) {
        const t = sec % KOLO, [vx, vy] = voda;
        if (zima) return { stav: 'led', x: dira[0], y: dira[1], z: api.gz(...dira), t };
        if (klid || t < SKOK || t >= VYLEZ) return { stav: 'sedi', x: D.x, y: D.y, z: zK + SEDI, t };
        if (t < DOPAD) { const f = (t - SKOK) / (DOPAD - SKOK), [x, y] = vpred(DAL * f); return { stav: 'skok', x, y, z: zK + SEDI + (zV - zK - SEDI) * f + 3 * f * (1 - f), t: t - SKOK }; }
        if (t < HLAVA) return { stav: 'podvodou', x: vx, y: vy, z: zV, t: t - DOPAD };
        const f = Math.min(1, (t - HLAVA) / (VYLEZ - HLAVA)), [x, y] = vpred(DAL - (DAL - 0.9) * f);
        return { stav: 'hlava', x, y, z: zV, t: t - HLAVA };
      }
      const bod = (v, x, y, z) => { const [ix, iy] = api.toImg(x, y, z); return [v.ox + ix * v.sx, v.oy + iy * v.sx]; };
      const kruh = (ctx, [X, Y], r, b, a) => { if (a <= 0) return; ctx.globalAlpha = a; ctx.lineWidth = Math.max(1, b * 0.07); ctx.strokeStyle = '#d6ecf2'; ctx.beginPath(); ctx.ellipse(X, Y, r * b, r * b / 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; };
      const bodka = (ctx, X, Y, s, barva, a) => { ctx.globalAlpha = a; ctx.fillStyle = barva; ctx.fillRect(Math.round(X - s / 2), Math.round(Y - s / 2), Math.max(1, Math.round(s)), Math.max(1, Math.round(s))); ctx.globalAlpha = 1; };

      api.onFrame((ctx, v) => {
        kreslen = null;
        if (vystredit) { vystredit = false; P.vystred(D.x, D.y, 1); }
        if (v.sx < P.MIN || !P.zapnuto('l-postavicky') || !pravidla.jeTu(v) || !v.vis(pStred[0], pStred[1], 80)) return;
        stromy();
        const sec = P.praha().sec, S = ted(sec, v.snowy), b = v.sx / api.getCam().mpp, vidno = (h) => !api.occluded(S.x, S.y, S.z + h), hladina = bod(v, S.x, S.y, S.z);
        if (S.stav === 'sedi') {
          const k = klid ? 1 : [0, 1, 2, 1][Math.floor(sec / 0.45) % 4];
          P.kresli(ctx, q(`S${k}`, U, v.night, () => vsede(k)), S.x, S.y, S.z, v);
          if (vidno(1)) {
            const c = Math.cos(U), s = Math.sin(U), misto = (a, l, h) => bod(v, S.x + (c * a - s * l) * ZV, S.y + (s * a + c * l) * ZV, S.z + h * ZV);
            for (let i = 0; i < 3; i++) { const f = (sec / 2.7 + i / 3) % 1, [X, Y] = misto(0.46, -0.05, 1 + f * 0.9); bodka(ctx, X + Math.sin(f * 5 + i) * b * 0.12, Y, b * (0.12 + f * 0.16), '#dfe4e6', 0.6 * (1 - f)); }   // kouř z dýmky
            const f = (sec % 1.3) / 1.3, [X, Y] = misto(-0.2, 0.33, -0.38 - f * f * 0.45); bodka(ctx, X, Y, b * 0.09, '#a9dcec', 0.95);   // kapka ze šosu
          }
          if (sec % KOLO >= VYLEZ && sec % KOLO < VYLEZ + 2 && !v.snowy) for (const o of [0, 0.5]) kruh(ctx, bod(v, ...vpred(0.9), zV), 0.4 + (sec % KOLO - VYLEZ + o) * 0.6, b, 0.6 - (sec % KOLO - VYLEZ) * 0.3);
        } else if (S.stav === 'skok') P.kresli(ctx, q('J', U, v.night, veSkoku), S.x, S.y, S.z, v);
        else if (S.stav === 'podvodou') {                                  // šplouchnutí, kruhy, bubliny a plovoucí klobouk
          if (vidno(0.3)) for (const o of [0, 0.45, 0.9]) kruh(ctx, hladina, 0.3 + (S.t - o) * 0.75, b, S.t > o ? 0.85 - (S.t - o) * 0.3 : 0);
          P.kresli(ctx, q(`K${Math.floor(S.t * 1.5) % 2}`, U, v.night, () => klobouk(0.03 + (Math.floor(S.t * 1.5) % 2) * 0.04)), S.x, S.y, S.z, v);
          if (vidno(0.3)) {
            if (S.t < 0.8) for (let i = 0; i < 9; i++) { const a = i * 0.7, f = S.t / 0.8; bodka(ctx, hladina[0] + Math.cos(a) * f * b * 1.3, hladina[1] + Math.sin(a) * f * b * 0.5 - Math.sin(f * Math.PI) * b * (0.9 + (i % 3) * 0.35), b * 0.14, '#e4f5f8', 1 - f * 0.6); }
            for (let i = 0; i < 3; i++) { const f = (S.t / 1.4 + i / 3) % 1; bodka(ctx, hladina[0] + (i - 1) * b * 0.35 - b * 0.7, hladina[1] + b * (0.3 - f * 0.2), b * 0.11, '#dff2f6', 0.8 * (1 - f)); }
          }
        } else {                                                            // hlava ve vodě nebo v díře v ledu
          if (vidno(0.3)) {
            if (S.stav === 'led') { ctx.beginPath(); ctx.ellipse(hladina[0], hladina[1], b * 1.15, b * 0.58, 0, 0, Math.PI * 2); ctx.fillStyle = '#16323f'; ctx.fill(); ctx.lineWidth = Math.max(1, b * 0.12); ctx.strokeStyle = '#eef6fa'; ctx.stroke(); }
            else for (const o of [0, 0.5]) { const f = (S.t / 1.6 + o) % 1; kruh(ctx, hladina, 0.45 + f * 0.8, b, 0.6 * (1 - f)); }
          }
          const k = klid ? 0 : [0, 1, 2, 1][Math.floor(sec / 0.6) % 4];
          P.kresli(ctx, q(`H${k}${v.snowy ? 'Z' : ''}`, S.stav === 'hlava' ? U + Math.PI : U, v.night, () => veVode(k, v.snowy)), S.x, S.y, S.z, v);
        }
        const h = bod(v, S.x, S.y, S.z + (S.stav === 'sedi' || S.stav === 'skok' ? 0.9 : 0.4)); kreslen = [...h, 1.5 * b];
      }, { layer: 'world' });
      P.klikaci((X, Y) => P.blizko(kreslen, X, Y), () => ({ nadpis: D.nadpis, text: D.text }));
      window.IzoVodnik = { ted, get kreslen() { return kreslen; } };
    },
  });
})();
