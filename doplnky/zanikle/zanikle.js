// Doplněk „Zaniklé stavby“: průhledné připomínky zbouraných domů na původním místě. Světlé průsvitné stěny a střecha s čárkovaným obrysem,
// dlaždice ani dnešní domy pod nimi se nemění a jsou skrz vidět. Kresba se připraví jednou; stromy a domy před stavbou ji zakryjí,
// jen čárkovaný obrys přes ně slabě prosvítá, aby šla stavba najít i za korunami. V noci obrys světélkuje.
(() => {
  const ID = 'zanikle', Izo = window.Izomapa;
  if (!Izo) return;
  const KAM = [-0.6124, -0.6124, 0.5], Q = 3, KRYTI = 0.46;               // Q = bodů kresby na bod mapy
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D?.stavby?.length) return;
      P.prepinac('l-zanikle', 'Zaniklé stavby');
      const mezi = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
      function priprav(s) {
        const p = s.p, n = p.length, z = Math.max(...p.map(([x, y]) => api.gz(x, y))), zd = Math.min(...p.map(([x, y]) => api.gz(x, y))), dole = p.map(([x, y]) => [x, y, zd]), okap = p.map(([x, y]) => [x, y, z + s.okap]);
        const plochy = p.map((_, i) => ({ q: [dole[i], dole[(i + 1) % n], okap[(i + 1) % n], okap[i]], col: '#fbf4e2', stena: i })); let hreben = null;
        if (s.strecha === 'valbova' || s.strecha === 'sedlova') {
          const d = (i) => Math.hypot(p[(i + 1) % 4][0] - p[i][0], p[(i + 1) % 4][1] - p[i][1]), o = d(0) >= d(1) ? 0 : 1, [A, B, C, E] = [0, 1, 2, 3].map((i) => okap[(i + o) % 4]);   // A–B delší strana
          const m1 = mezi(A, E, 0.5), m2 = mezi(B, C, 0.5), L = Math.max(d(0), d(1)), v = s.strecha === 'valbova' ? Math.min(0.49, Math.min(d(0), d(1)) / 2 / L) : 0;
          hreben = [mezi(m1, m2, v), mezi(m1, m2, 1 - v)].map((q) => [q[0], q[1], z + s.hreben]); const [H, J] = hreben;
          plochy.push({ q: [A, B, J, H], col: '#f0c9b4' }, { q: [C, E, H, J], col: '#f0c9b4' }, { q: [B, C, J], col: '#e6bba6' }, { q: [E, A, H], col: '#e6bba6' });
        } else plochy.push({ q: okap, col: '#e8d8c8' });
        const T = (q) => api.toImg(q[0], q[1], q[2]), normala = (q) => { const [a, b, c] = q, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; };
        const videt = plochy.filter((f) => normala(f.q).reduce((c, v, i) => c + v * KAM[i], 0) > 0), vse = [...dole, ...okap, ...(hreben || [])].map(T);
        const x0 = Math.min(...vse.map((q) => q[0])) - 4, y0 = Math.min(...vse.map((q) => q[1])) - 10, w = Math.max(...vse.map((q) => q[0])) + 4 - x0, h = Math.max(...vse.map((q) => q[1])) + 4 - y0;
        const platno = () => { const c = document.createElement('canvas'); c.width = Math.ceil(w * Q); c.height = Math.ceil(h * Q); const g = c.getContext('2d'); g.scale(Q, Q); g.translate(-x0, -y0); return [c, g]; };
        const cesta = (g, q) => { g.beginPath(); q.map(T).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
        const [telo, g] = platno(), [obrys, o] = platno();
        for (const f of videt) { g.globalAlpha = KRYTI; g.fillStyle = f.col; cesta(g, f.q); g.fill(); }
        const naStene = (i, a, v) => { const q = mezi(dole[i], dole[(i + 1) % n], a); return [q[0], q[1], z + v]; }, delka = (i) => Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]);
        const obdelnik = (i, a, v, sir, vys, col) => { const e = sir / 2 / delka(i); g.fillStyle = col; cesta(g, [naStene(i, a - e, v - vys / 2), naStene(i, a + e, v - vys / 2), naStene(i, a + e, v + vys / 2), naStene(i, a - e, v + vys / 2)]); g.fill(); };
        for (const f of videt) {
          const k = f.stena === undefined ? null : s.okna?.[f.stena]; g.globalAlpha = 0.5;
          if (k) { for (const v of k.patra) for (const a of k.osy) obdelnik(f.stena, a, v, 1.1, 1.6, '#4a5568'); for (const a of k.dvere || []) obdelnik(f.stena, a, 1.2, 1.4, 2.4, '#5a4030'); }
          if (s.hvezda && s.hvezda[0] === f.stena) { const [x, y] = T(naStene(...s.hvezda)); g.strokeStyle = '#4a5568'; g.lineWidth = 0.7; for (let a = 0; a < 4; a++) { const r = a % 2 ? 1.8 : 2.8, c = Math.cos(a * Math.PI / 4) * r, d = Math.sin(a * Math.PI / 4) * r; g.beginPath(); g.moveTo(x - c, y - d); g.lineTo(x + c, y + d); g.stroke(); } }
        }
        if (hreben) for (const a of s.kominy || []) { const q = mezi(...hreben, a), [x, y] = T(q), v = y - T([q[0], q[1], q[2] + 1.3])[1]; g.globalAlpha = KRYTI + 0.1; g.fillStyle = '#e8dccb'; g.fillRect(x - 2.4, y - v, 4.8, v + 2); g.fillStyle = '#b9a898'; g.fillRect(x - 2.9, y - v - 1, 5.8, 1.6); }
        o.lineJoin = 'round'; o.lineCap = 'butt';
        for (const [sir, col, cary] of [[2.2, 'rgba(40,44,60,.55)', []], [1.3, '#ffffff', [5, 3]]]) { o.lineWidth = sir; o.strokeStyle = col; o.setLineDash(cary); for (const f of videt) { cesta(o, f.q); o.stroke(); } }
        const [cx, cy] = [0, 1].map((i) => p.reduce((a, q) => a + q[i], 0) / n);
        return { s, telo, obrys, x0, y0, w, h, cx, cy, z, videt: videt.map((f) => f.q.map(T)), ukaz: !!s.ukazka && P.ukazka(s.ukazka) !== null };
      }
      const S = D.stavby.map(priprav), nahled = S.find((q) => q.ukaz); let kresleno = [], vystredit = !!nahled, V = null;
      // Ořez stromy je drahý (desítky korun před stavbou), proto se dělá jednou do plátna q.hotovo a znovu jen po změně měřítka, období nebo
      // načtených stromů; při plynulém přibližování se hotové plátno zatím jen natáhne. drawOccluded kreslí do plátna mapy: jeho kus se
      // na okamžik odloží, vyčistí, stavba se do něj oříznutá nakreslí, zkopíruje a původní obsah se vrátí (velká stavba po dílech).
      let verze = 0, obdobi = null; const zmena = () => { verze++; for (const s of [1, 3, 8]) setTimeout(() => verze++, s * 1000); }, odklad = document.createElement('canvas');
      api.onChunkData(zmena);
      const nahledStavby = () => { const q = S[0], c = document.createElement('canvas'); c.width = q.telo.width; c.height = q.telo.height; const g = c.getContext('2d'); g.drawImage(q.telo, 0, 0); g.drawImage(q.obrys, 0, 0); return c; };
      P.nahlas({ id: ID, ...P.pravidla([]), prepinac: 'l-zanikle', kde: () => ({ x: S[0].cx, y: S[0].cy, h: 5, nad: 8 }), kresba: nahledStavby });
      const orez = (ctx, q, sx) => {
        const W = Math.round(q.w * sx), H = Math.round(q.h * sx), M = ctx.getTransform(), k = M.a || 1, cw = ctx.canvas.width, ch = ctx.canvas.height;
        const c = q.hotovo || (q.hotovo = document.createElement('canvas')), g = c.getContext('2d'), o = odklad.getContext('2d'); c.width = Math.ceil(W * k); c.height = Math.ceil(H * k);
        ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        for (let y = 0; y < c.height; y += ch) for (let x = 0; x < c.width; x += cw) {
          const w = Math.min(cw, c.width - x), h = Math.min(ch, c.height - y); odklad.width = w; odklad.height = h; o.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, w, h);
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.setTransform(k, 0, 0, k, 0, 0);
          api.drawOccluded(q.telo, q.x0, q.y0, q.w, q.h, q.cx, q.cy, q.z, { sx, ox: -q.x0 * sx - x / k, oy: -q.y0 * sx - y / k });
          g.drawImage(ctx.canvas, 0, 0, w, h, x, y, w, h);
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.drawImage(odklad, 0, 0);
        }
        ctx.restore();
      };
      const pripraveno = (ctx, q, v, ted) => {
        if (q.sx !== v.sx) { q.sx = v.sx; q.od = ted; }                    // měřítko se právě mění
        const obd = api.getEnvironment().season; if (obd !== obdobi) { obdobi = obd; zmena(); }   // kresby stromů nového období se teprve stahují
        const klic = `${v.sx}|${obd}|${verze}`;
        if (q.klic !== klic && (!q.hotovo || ted - q.od > 200)) { orez(ctx, q, v.sx); q.klic = klic; }
      };
      const stahni = (q, k) => { q.stazeno = true; fetch(`doplnky/${ID}/stromy_${k}.json?${q.s.stromy}`).then((r) => (r.ok ? r.json() : [])).then((l) => { api.addTrees(l); zmena(); }).catch(() => {}); };
      api.onFrame((ctx, v, t) => {
        kresleno = []; V = v;
        if (vystredit) { vystredit = false; P.vystred(nahled.cx, nahled.cy, 5); }
        if (v.sx < P.MIN || !P.zapnuto('l-zanikle')) return;
        S.forEach((q, k) => {
          if (!v.vis(q.x0 + q.w / 2, q.y0 + q.h / 2, q.w)) return;
          if (!q.stazeno) stahni(q, k);
          const X = Math.round(v.ox + q.x0 * v.sx), Y = Math.round(v.oy + q.y0 * v.sx), W = Math.round(q.w * v.sx), H = Math.round(q.h * v.sx);
          ctx.imageSmoothingEnabled = true;
          pripraveno(ctx, q, v, performance.now()); ctx.globalAlpha = 1 - 0.62 * v.night; ctx.drawImage(q.hotovo, X, Y, W, H);
          ctx.globalAlpha = 0.45 + 0.1 * v.night; ctx.drawImage(q.obrys, X, Y, W, H);
          if (v.night > 0.3) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = v.night * (0.3 + 0.08 * Math.sin(t * 1.2)); ctx.drawImage(q.obrys, X - 1, Y - 1, W + 2, H + 2); ctx.globalCompositeOperation = 'source-over'; }
          ctx.globalAlpha = 1; kresleno.push(q);
        });
      }, { layer: 'world', priority: 10 });                               // pod postavičkami
      const uvnitr = (x, y, M) => { let c = false; for (let i = 0, j = M.length - 1; i < M.length; j = i++) if ((M[i][1] > y) !== (M[j][1] > y) && x < (M[j][0] - M[i][0]) * (y - M[i][1]) / (M[j][1] - M[i][1]) + M[i][0]) c = !c; return c; };
      const pod = (X, Y) => { if (!V) return null; const x = (X - V.ox) / V.sx, y = (Y - V.oy) / V.sx; return kresleno.find((q) => q.videt.some((f) => uvnitr(x, y, f))) || null; };
      let posledni = null;
      P.klikaci((X, Y) => !!(posledni = pod(X, Y)), () => ({ nadpis: posledni.s.nazev, text: posledni.s.text, odkaz: posledni.s.odkaz, drobne: posledni.s.drobne || 'Dnes už nestojí, podoba je přibližná' }), 4);
      window.IzoZanikle = { S, pod };
    },
  });
})();
