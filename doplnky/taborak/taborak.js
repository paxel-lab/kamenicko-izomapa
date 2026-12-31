// Doplněk „Skauti u táboráku“: od jara do podzimu večer sedí u klubovny kolem ohně dva vedoucí a pět dětí, jeden hraje na kytaru, jeden
// opéká buřt. Po 23. hodině (při skutečném čase) zůstanou jen uhlíky, ve dne a v dešti jen ohniště. V zimě ve dne staví sněhuláka.
// ?taborak=1 oheň kdykoli, ?taborak=zima sněhulák kdykoli. Postavy jsou obecné: béžová košile a šátek, žádný znak, číslo ani jméno.
(() => {
  const ID = 'taborak', Izo = window.Izomapa;
  if (!Izo) return;
  const R = 10, KRUH = 2.9, KOSILE = '#cdb98c', SATEK = '#8e3030', PLET = '#e8b48c', DREVO = '#6a4a2c', KURA = '#4a3422';
  const VLASY = ['#4a2e1c', '#c89a4c', '#2a2020', '#8a5a30', '#6a3a22', '#3a2a20', '#b8763c'], KALH = ['#4c5a3a', '#5a4c3a', '#3e4a5c', '#4c5a3a', '#6a5a44', '#3e4a5c', '#5a4c3a'];
  // kdo sedí u ohně: a = kde v kruhu (° od východu), dosp = vedoucí, co drží; směrem ke kameře (225°) je mezera, aby byl vidět oheň
  const KRUHEM = [{ a: 5, dosp: 1, co: 'kytara' }, { a: 45 }, { a: 85 }, { a: 125, dosp: 1 }, { a: 165 }, { a: 285 }, { a: 325, co: 'burt' }];
  const ZIMNI = [{ a: 100, r: 1.7, dosp: 1, co: 'hrnec' }, { a: 185, r: 1.6, co: 'plac' }, { a: 290, r: 1.6, co: 'plac' }, { a: 20, r: 3.3, co: 'koule' }, { a: 330, r: 3.9 }];
  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D) return;
      const { K } = P, klid = matchMedia('(prefers-reduced-motion: reduce)').matches, ukazka = P.ukazka(ID), ukaz = ukazka !== null;
      P.prepinac('l-postavicky', 'Postavičky');

      // ---------- modely ----------
      const hlava = (i, h, t, zima) => [K(0.02, t, h, 0.26, 0.26, 0.28, PLET), ...(zima ? [K(0, t, h + 0.17, 0.3, 0.3, 0.14, SATEK), K(0, t, h + 0.28, 0.12, 0.12, 0.1, '#f0ece0')] : [K(-0.03, t, h + 0.13, 0.28, 0.29, 0.12, VLASY[i % 7]), K(-0.12, t, h, 0.1, 0.28, 0.26, VLASY[i % 7])]), K(0.155, t + 0.06, h + 0.02, 0.02, 0.04, 0.05, '#2a2020'), K(0.155, t - 0.06, h + 0.02, 0.02, 0.04, 0.05, '#2a2020')];
      const vsede = (i, co, k) => {                                        // sedí na kládě vysoké 0,4 m čelem k ohni, k = 0/1 pohupuje se
        const t = (k - 0.5) * 0.08, Q = [K(0, 0, 0.7, 0.3, 0.42, 0.56, KOSILE), K(0.13, 0, 0.88, 0.1, 0.36, 0.12, SATEK), K(0.17, 0, 0.76, 0.05, 0.12, 0.2, SATEK), ...hlava(i, 1.14, t, false)];
        for (const z of [-1, 1]) Q.push(K(0.24, z * 0.12, 0.48, 0.46, 0.16, 0.16, KALH[i % 7]), K(0.44, z * 0.12, 0.22, 0.14, 0.15, 0.4, KALH[i % 7]), K(0.5, z * 0.12, 0.05, 0.27, 0.15, 0.1, '#33261c'));
        if (co === 'kytara') Q.push(K(0.28, -0.1, 0.7, 0.13, 0.5, 0.36, '#b8702c'), K(0.35, -0.08, 0.7, 0.02, 0.14, 0.14, '#3a2214'), K(0.28, 0.42, 0.8, 0.07, 0.66, 0.08, '#5a3a20'), K(0.28, 0.76, 0.82, 0.08, 0.14, 0.13, '#3a2214'), K(0.26, 0.4, 0.92, 0.36, 0.12, 0.12, KOSILE), K(0.4, -0.18, 0.86 - k * 0.14, 0.12, 0.12, 0.26, KOSILE), K(0.42, -0.14, 0.7 - k * 0.14, 0.1, 0.1, 0.1, PLET));
        else if (co === 'burt') Q.push(K(0.28, -0.2, 0.82, 0.44, 0.12, 0.12, KOSILE), K(0.28, 0.2, 0.8, 0.44, 0.12, 0.12, KOSILE), K(1.25, 0, 0.88, 1.7, 0.05, 0.05, KURA, 0.06), K(2.08, 0, 0.93, 0.34, 0.12, 0.12, '#b8452c', 0.06));
        else for (const z of [-1, 1]) Q.push(K(0.24, z * 0.24, 0.76 + (k ? 0.06 : 0), 0.4, 0.12, 0.12, KOSILE, -0.15), K(0.42, z * (0.1 + k * 0.08), 0.76, 0.1, 0.1, 0.1, PLET));
        return Q;
      };
      const BUNDY = ['#b0453a', '#3a6a9a', '#c89030', '#4a7a4a', '#7a4a8a'];
      const stoji = (i, co, k) => {                                        // v zimě: bunda, čepice, šátek
        const B = BUNDY[i % 5], Q = [K(0, 0, 0.98, 0.32, 0.46, 0.62, B), K(0.1, 0, 1.27, 0.2, 0.36, 0.12, SATEK), ...hlava(i, 1.46, 0, true)];
        for (const z of [-1, 1]) Q.push(K(co === 'koule' ? z * (k - 0.5) * 0.3 : 0, z * 0.12, 0.4, 0.18, 0.17, 0.6, KALH[i % 7]), K(0.05, z * 0.12, 0.06, 0.3, 0.18, 0.12, '#33261c'), K(0.3, z * 0.28, co === 'hrnec' ? 1.42 + k * 0.08 : 1.02 + (co === 'plac' ? z * (k - 0.5) * 0.24 : 0), 0.5, 0.13, 0.13, B, co === 'hrnec' ? 0.5 : 0), K(0.55, z * 0.28, co === 'hrnec' ? 1.56 + k * 0.08 : 1.02 + (co === 'plac' ? z * (k - 0.5) * 0.24 : 0), 0.12, 0.13, 0.13, '#f0ece0'));
        if (co === 'koule') Q.push(...koule(1.02, 0, 0.36, 0.7));
        return Q;
      };
      const snih = (...a) => ({ ...K(...a, '#ffffff'), col: [340, 345, 355] }), koule = (s, t, h, d) => [snih(s, t, h, d, d * 0.72, d * 0.72), snih(s, t, h, d * 0.72, d, d * 0.72), snih(s, t, h, d * 0.72, d * 0.72, d), snih(s, t, h, d * 0.88, d * 0.88, d * 0.5)];
      const snehulak = () => [...koule(0, 0, 0.5, 1.1), ...koule(0, 0, 1.25, 0.8), ...koule(0, 0, 1.82, 0.54), K(0.4, 0, 1.8, 0.3, 0.12, 0.12, '#ff8a28'), K(0.28, 0.14, 1.95, 0.06, 0.11, 0.11, '#22222a'), K(0.28, -0.14, 1.95, 0.06, 0.11, 0.11, '#22222a'),
        ...[1.12, 1.4].map((h) => K(0.42, 0, h, 0.06, 0.12, 0.12, '#22222a')), K(0, 0, 2.14, 0.44, 0.44, 0.06, '#3a5a8a'), K(0, 0, 2.28, 0.34, 0.34, 0.26, '#3a5a8a'), K(0, 0.6, 1.4, 0.05, 0.6, 0.05, KURA), K(0, -0.6, 1.4, 0.05, 0.6, 0.05, KURA)];
      const ohniste = (zar) => { const Q = [K(0, 0, 0.02, 1.1, 1.1, 0.06, zar ? '#3a2420' : '#4a4844')]; for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; Q.push(K(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.1, 0.26, 0.26, 0.2, i % 2 ? '#8d8b84' : '#a5a29a')); } Q.push(K(0, 0.08, 0.14, 0.9, 0.14, 0.14, KURA, 0.12), K(0.05, 0, 0.18, 0.14, 0.9, 0.14, zar ? '#5a2a1c' : DREVO), K(-0.12, -0.12, 0.24, 0.7, 0.13, 0.13, KURA, -0.2)); return Q; };
      const klada = () => [K(0, 0, 0.2, 0.4, 2.7, 0.32, KURA), K(0, 0, 0.34, 0.28, 2.7, 0.1, DREVO), K(0, 1.36, 0.2, 0.3, 0.04, 0.24, '#c8a06a'), K(0, -1.36, 0.2, 0.3, 0.04, 0.24, '#c8a06a')];

      // ---------- rozestavení: od vzdálenějších k bližším (kamera je na jihozápadě) ----------
      const vKruhu = (a, r) => { const u = a * Math.PI / 180, x = D.x + Math.cos(u) * r, y = D.y + Math.sin(u) * r; return { x, y, z: api.gz(x, y), u: u + Math.PI, hl: x + y }; };
      const odDalsich = (L) => L.sort((a, b) => b.hl - a.hl), STRED = { x: D.x, y: D.y, z: api.gz(D.x, D.y), hl: D.x + D.y }, KAMERE = -0.75 * Math.PI;
      const KLADY = [25, 125, 305].map((a) => ({ ...vKruhu(a, KRUH + 0.05), typ: 'klada', hl: vKruhu(a, KRUH).hl + 0.6 }));   // kláda patří za toho, kdo na ní sedí
      const LIDE = KRUHEM.map((o, i) => ({ ...o, ...vKruhu(o.a, KRUH), typ: 'sedi', i, zv: o.dosp ? 1.3 : 1.08 })), OHEN = { ...STRED, typ: 'ohen' };
      const VECER = odDalsich([...KLADY, ...LIDE, OHEN]), PRAZDNE = odDalsich([...KLADY, OHEN]), SNEHULAK = { ...STRED, typ: 'snehulak' };
      const ZIMA = odDalsich([SNEHULAK, ...ZIMNI.map((o, i) => ({ ...o, ...vKruhu(o.a, o.r), typ: 'stoji', i, zv: o.dosp ? 1.25 : 1 }))]);
      const q = (klic, u, noc, zv, dily) => { const k = P.zeSkladu(`tab${klic}`, u, R, noc, dily); return { ...k, R: R / zv }; };

      // ---------- kdy ----------
      const uhliky = (v) => { if (!v.realTime) return false; const h = P.praha().sec / 3600; return h >= 23 || h < 12; };
      const LETO = P.pravidla([{ ok: P.vecer, text: 'Přijdou večer', env: { night: 0.6 } }, { ok: (v) => !P.vDesti(v), text: 'V dešti oheň nehoří', env: { weather: 'clear' } }, { ok: (v) => !uhliky(v), text: 'Zůstaly žhavé uhlíky', env: { night: 0.6 } }], ukaz);
      const VZIME = P.pravidla([{ ok: P.veDne, text: 'Přijdou ve dne', env: { night: 0 } }, { ok: (v) => !P.vDesti(v), text: 'V dešti nestaví', env: { weather: 'clear' } }], ukaz);
      const zimni = (v) => (ukaz ? ukazka === 'zima' : v.snowy), kdy = (v) => (zimni(v) ? VZIME : LETO), jeTu = (v) => kdy(v).jeTu(v);
      P.nahlas({ id: ID, jeTu, stav: (v) => kdy(v).stav(v), env: (v) => kdy(v).env(v), prepinac: 'l-postavicky', kde: () => ({ x: D.x, y: D.y, h: 1 }), kresba: () => P.zeSkladu('tabI', KAMERE, R, 0, () => vsede(0, 'kytara', 0)).c });
      const pStred = api.toImg(D.x, D.y, STRED.z), stromy = P.stromy(ID, D.stromy);
      let kreslen = null, vystredit = ukaz, posledniZima = false;

      const bodka = (ctx, X, Y, w, h, barva, a) => { ctx.globalAlpha = a; ctx.fillStyle = barva; ctx.fillRect(Math.round(X - w / 2), Math.round(Y - h), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); ctx.globalAlpha = 1; };
      function plamen(ctx, X, Y, b, sec) {                                 // sloupky plamene po pěti barvách, jiskry stoupají
        const f = klid ? 0 : sec, u = Math.max(1, b * 0.16);
        for (const [barva, s, vys] of [['#c8371c', 5, 1.5], ['#f0701e', 4, 1.25], ['#ffae2c', 3, 0.9], ['#fff0a0', 1, 0.55]]) for (let i = -s; i <= s; i++) {
          const kraj = 1 - Math.abs(i) / (s + 1), chv = 0.72 + 0.28 * Math.sin(f * 9 + i * 1.9 + s) * Math.sin(f * 5.3 + i * 0.7);
          bodka(ctx, X + i * u * 0.8, Y - b * 0.1, u, vys * b * kraj * chv, barva, 0.92);
        }
        if (!klid) for (let i = 0; i < 7; i++) { const t = (sec / 1.9 + i * 0.37) % 1; bodka(ctx, X + Math.sin(i * 2.4 + t * 4) * b * (0.25 + t * 0.6), Y - b * (1 + t * 2.4), b * 0.09, b * 0.09, '#ffc24a', 1 - t); }
      }
      function zare(ctx, X, Y, r, a) {                                     // světlo na trávě kolem ohně
        const g = ctx.createRadialGradient(X, 0, 0, X, 0, r); g.addColorStop(0, `rgba(255,150,50,${a})`); g.addColorStop(0.45, `rgba(255,110,30,${a * 0.4})`); g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(0, Y); ctx.scale(1, 0.55); ctx.fillStyle = g; ctx.fillRect(X - r, -r, 2 * r, 2 * r); ctx.restore();
      }

      api.onFrame((ctx, v0) => {
        kreslen = null;
        if (vystredit) { vystredit = false; P.vystred(D.x, D.y, 1); }
        if (v0.sx < P.MIN || !P.zapnuto('l-postavicky') || !v0.vis(pStred[0], pStred[1], 80)) return;
        stromy();
        const v = { ...v0, realTime: !!api.getEnvironment().realTime }, zima = zimni(v), tu = jeTu(v), b = v.sx / api.getCam().mpp, sec = P.praha().sec;
        const X = v.ox + pStred[0] * v.sx, Y = v.oy + pStred[1] * v.sx, hori = !zima && tu, zhavi = !zima && !tu && P.vecer(v) && !P.vDesti(v) && uhliky(v), vidno = !api.occluded(D.x, D.y, STRED.z + 0.6);
        posledniZima = zima;
        const chveni = klid ? 1 : 0.9 + 0.1 * Math.sin(sec * 7.3) * Math.sin(sec * 3.1), noc = hori ? v.night * 0.45 : v.night;   // u ohně je světlo
        if (hori && vidno) zare(ctx, X, Y, 6.5 * b * chveni, 0.16 + 0.34 * v.night);
        else if (zhavi && vidno) zare(ctx, X, Y, 2.4 * b, 0.22);
        for (const o of zima ? (tu ? ZIMA : [SNEHULAK]) : tu ? VECER : PRAZDNE) {
          const k = klid || !o.a ? 0 : Math.floor(sec / (o.co === 'kytara' ? 0.3 : 0.8) + o.i * 0.37) % 2;
          if (o.typ === 'klada') P.kresli(ctx, q('L', o.u, noc, 1, klada), o.x, o.y, o.z, v);
          else if (o.typ === 'snehulak') P.kresli(ctx, q('N', KAMERE, v.night, 1.15, snehulak), o.x, o.y, o.z, v);
          else if (o.typ === 'sedi') P.kresli(ctx, q(`S${o.i}${k}`, o.u, noc, o.zv, () => vsede(o.i, o.co, k)), o.x, o.y, o.z, v);
          else if (o.typ === 'stoji') P.kresli(ctx, q(`Z${o.i}${k}`, o.u, v.night, o.zv, () => stoji(o.i, o.co, k)), o.x, o.y, o.z, v);
          else {
            const zar = hori || zhavi; P.kresli(ctx, q(zar ? 'OZ' : 'O', 0, noc, 1.1, () => ohniste(zar)), o.x, o.y, o.z, v);
            if (hori && vidno) plamen(ctx, X, Y, b, sec);
            else if (zhavi && vidno) for (let i = 0; i < 6; i++) bodka(ctx, X + (i % 3 - 1) * b * 0.3, Y - b * (0.12 + (i > 2 ? 0.14 : 0)), b * 0.18, b * 0.12, i % 2 ? '#ff7a2a' : '#e04a1c', klid ? 0.8 : 0.65 + 0.3 * Math.sin(sec * 2 + i * 1.7));
          }
        }
        if (!zima || tu) kreslen = [X, Y - 0.8 * b, 3.4 * b];               // samotný sněhulák v noci není ke kliknutí
      }, { layer: 'world' });
      P.klikaci((X, Y) => P.blizko(kreslen, X, Y), () => (posledniZima ? { nadpis: D.zima } : { nadpis: D.nadpis, text: D.text }));
      window.IzoTaborak = { jeTu, uhliky, zimni, get kreslen() { return kreslen; } };
    },
  });
})();
