// Knihovna „Postavičky“: společný základ doplňků kocar, fotograf, opicka, zanikle, veteran, vodnik, taborak a pruvodce. Přepínače „Postavičky“ a „Zaniklé stavby“
// ve Vrstvách, okénko po kliknutí, pražský čas a los podle data (všichni návštěvníci vidí totéž), jízda po trase se zastávkami
// a kresba z kvádrů (stejný postup jako doplnky/santa). Nic se neukládá, texty jdou do stránky jen přes textContent.
(() => {
  const Izo = window.Izomapa;
  if (!Izo) return;

  // ---------- pražský čas a los podle data ----------
  const FMT = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  let minuta = -1, zaklad = null;
  function praha(ms = Date.now()) {                                       // { den: číslo dne, sec: sekundy od půlnoci } v Praze; formát jen jednou za minutu
    const m = Math.floor(ms / 6e4);
    if (m !== minuta) {
      const [y, mo, d, h, mi, s] = FMT.format(new Date(m * 6e4)).match(/\d+/g).map(Number);
      minuta = m; zaklad = { den: Date.UTC(y, mo - 1, d) / 864e5, sec: h * 3600 + mi * 60 + s };
    }
    return { den: zaklad.den, sec: zaklad.sec + (ms - m * 6e4) / 1000 };
  }
  const los = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function poradi(kolo, n, sul) {                                         // zamíchané 0…n-1 pro jedno kolo; konec minulého kola se neopakuje hned na začátku dalšího
    const mich = (k) => { const r = los(k * 1009 + sul), P = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } return P; };
    const P = mich(kolo); if (n > 2 && P[0] === mich(kolo - 1)[n - 1]) [P[0], P[1]] = [P[1], P[0]];
    return P;
  }
  // které z n míst je na řadě v den d: stejný den = stejné místo, další den vždy jiné, za n dní se vystřídají všechna
  const losDne = (d, n, sul = 0) => (n < 3 ? ((d % n) + n) % n : poradi(Math.floor(d / n), n, sul)[((d % n) + n) % n]);

  // ---------- trasa: lomená čára po silnicích, na otočce se vozidlo otočí na místě obloukem (OT metrů „navíc“) ----------
  const OT = 7;
  function trasa(P, okruh = true) {
    const uhel = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), rozdil = (u, w) => Math.abs(Math.atan2(Math.sin(w - u), Math.cos(w - u)));
    const use = [[P[0]]], konce = [];
    for (let i = 1; i < P.length; i++) {
      const u = use[use.length - 1]; u.push(P[i]);
      if (i < P.length - 1 && rozdil(uhel(P[i - 1], P[i]), uhel(P[i], P[i + 1])) > 2.1) { konce.push(uhel(P[i - 1], P[i])); use.push([P[i]]); }
    }
    const posl = uhel(P[P.length - 2], P[P.length - 1]);
    konce.push(okruh && rozdil(posl, uhel(P[0], P[1])) > 2.1 ? posl : null);
    let s = 0, d = 0;
    const U = use.map((p, i) => {
      const c = [0]; for (let k = 1; k < p.length; k++) c.push(c[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
      const q = { p, c, L: c[c.length - 1], s, d, u: konce[i] }; s += q.L + (q.u === null ? 0 : OT); d += q.L; return q;
    });
    const L = s, bod = (q, x) => {
      x = Math.max(0, Math.min(q.L, x)); let a = 0, b = q.c.length - 1;
      while (b - a > 1) { const m = (a + b) >> 1; if (q.c[m] <= x) a = m; else b = m; }
      const f = (x - q.c[a]) / ((q.c[b] - q.c[a]) || 1); return [q.p[a][0] + (q.p[b][0] - q.p[a][0]) * f, q.p[a][1] + (q.p[b][1] - q.p[a][1]) * f];
    };
    const at = (x, bok = 0) => {                                          // bod a směr v místě x (m po trase i s otočkami), bok = metrů vpravo od osy
      x = ((x % L) + L) % L; let q = U[0]; for (const w of U) if (w.s <= x) q = w;
      const t = x - q.s; let p, u;
      if (t > q.L && q.u !== null) { p = q.p[q.p.length - 1]; u = q.u + Math.PI * Math.min(1, (t - q.L) / OT); } else { p = bod(q, t); const a = bod(q, t - 4), b = bod(q, t + 4); u = Math.atan2(b[1] - a[1], b[0] - a[0]); }
      return { x: p[0] + Math.sin(u) * bok, y: p[1] - Math.cos(u) * bok, u };
    };
    const sTras = (v) => { let q = U[0]; for (const w of U) if (w.d < v - 0.5) q = w; return q.s + (v - q.d); };   // vzdálenost po čáře -> místo na trase s otočkami
    return { L, at, sTras };
  }
  // časový plán jednoho kola: zastávky [místo na trase, sekund stání] od 0 do L; perioda delší než jízda = zbytek stojí na začátku
  function plan(L, zast, v, perioda = 0) {
    const Z = [...zast].sort((a, b) => a[0] - b[0]), kf = [[0, 0]]; let t = 0, s = 0;
    for (const [m, st] of Z) { t += (m - s) / v; s = m; kf.push([t, s]); if (st) { t += st; kf.push([t, s]); } }
    t += (L - s) / v; kf.push([t, L]);
    return { T: Math.max(t, perioda), kf };
  }
  function kde(pl, t) {                                                   // čas -> { s: místo na trase, jede, st: kolik sekund už stojí }
    t = ((t % pl.T) + pl.T) % pl.T; const K = pl.kf;
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i], f = (t - a[0]) / ((b[0] - a[0]) || 1); return { s: a[1] + (b[1] - a[1]) * f, jede: b[1] > a[1], st: b[1] > a[1] ? 0 : t - a[0] }; }
    return { s: K[K.length - 1][1], jede: false, st: t - K[K.length - 1][0] };
  }

  // ---------- kresba z kvádrů (jako doplnky/santa) ----------
  const ND = 32, KAM = [-0.6124, -0.6124, 0.5], SL = [0.41, -0.6, 0.69];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  // kvádr: střed [s vpřed, t doleva, h nahoru], rozměry [ds, dt, dh] v m, sklon = natočení nahoru kolem příčné osy
  const K = (s, t, h, ds, dt, dh, col, sklon = 0) => ({ s, t, h, ds, dt, dh, col: rgb(col), sklon });
  function kresba(dily, u, R, tma = 0) {                                  // u = směr (rad), R = bodů na metr, tma 0–5; vrací { c, x0, y0, R } vůči počátku modelu
    const cu = Math.cos(u), su = Math.sin(u), O = Izo.toImg(0, 0, 0), X = Izo.toImg(1, 0, 0), Y = Izo.toImg(0, 1, 0), H = Izo.toImg(0, 0, 1), tm = 1 - tma * 0.11;
    const zv = R / Math.hypot(X[0] - O[0], Y[0] - O[0]), osa = (A) => [(A[0] - O[0]) * zv, (A[1] - O[1]) * zv], ex = osa(X), ey = osa(Y), eh = osa(H);
    const svet = (s, t, h) => [s * cu - t * su, s * su + t * cu, h], obr = (w) => [w[0] * ex[0] + w[1] * ey[0] + w[2] * eh[0], w[0] * ex[1] + w[1] * ey[1] + w[2] * eh[1]], hl = (w) => w[0] * KAM[0] + w[1] * KAM[1] + w[2] * KAM[2];
    const steny = [];
    for (const d of dily) {
      const c = Math.cos(d.sklon), s = Math.sin(d.sklon), E = [svet(d.ds / 2 * c, 0, d.ds / 2 * s), svet(0, d.dt / 2, 0), svet(-d.dh / 2 * s, 0, d.dh / 2 * c)], S = svet(d.s, d.t, d.h);
      for (let i = 0; i < 3; i++) for (const z of [-1, 1]) {
        const n = E[i].map((v) => v * z), l = Math.hypot(...n) || 1; if (hl(n) / l <= 0.01) continue;
        const a = E[(i + 1) % 3].map((v) => 2 * v), b = E[(i + 2) % 3].map((v) => 2 * v), p0 = [0, 1, 2].map((j) => S[j] + n[j] - a[j] / 2 - b[j] / 2);
        const jas = tm * (0.62 + 0.42 * Math.max(0, (n[0] * SL[0] + n[1] * SL[1] + n[2] * SL[2]) / l));
        steny.push({ o: obr(p0), a: obr(a), b: obr(b), z: hl(p0), za: hl(a), zb: hl(b), col: d.col.map((v) => Math.min(255, v * jas)) });
      }
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const f of steny) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = f.o[0] + i * f.a[0] + j * f.b[0], y = f.o[1] + i * f.a[1] + j * f.b[1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2;
    const w = Math.ceil(x1) + 3 - x0, h = Math.ceil(y1) + 3 - y0, zb = new Float32Array(w * h).fill(-1e9), im = new ImageData(w, h), D = im.data;
    for (const f of steny) {
      const det = f.a[0] * f.b[1] - f.a[1] * f.b[0]; if (Math.abs(det) < 1e-6) continue;
      const xs = [0, f.a[0], f.b[0], f.a[0] + f.b[0]].map((v) => v + f.o[0] - x0), ys = [0, f.a[1], f.b[1], f.a[1] + f.b[1]].map((v) => v + f.o[1] - y0);
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(h - 1, Math.max(...ys)); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(w - 1, Math.max(...xs)); x++) {
        const px = x + 0.5 + x0 - f.o[0], py = y + 0.5 + y0 - f.o[1], p = (px * f.b[1] - py * f.b[0]) / det, q = (f.a[0] * py - f.a[1] * px) / det;
        if (p < -0.02 || p > 1.02 || q < -0.02 || q > 1.02) continue;
        const z = f.z + p * f.za + q * f.zb, i = y * w + x;
        if (z > zb[i]) { zb[i] = z; D[i * 4] = f.col[0]; D[i * 4 + 1] = f.col[1]; D[i * 4 + 2] = f.col[2]; D[i * 4 + 3] = 255; }
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {              // tmavý obrys jako u domů a stromů mapy
      const i = y * w + x; if (zb[i] > -1e9) continue;
      if ((x && zb[i - 1] > -1e9) || (x < w - 1 && zb[i + 1] > -1e9) || (y && zb[i - w] > -1e9) || (y < h - 1 && zb[i + w] > -1e9)) { D[i * 4] = 27; D[i * 4 + 1] = 25; D[i * 4 + 2] = 31; D[i * 4 + 3] = 235; }
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0);
    return { c, x0, y0, R };
  }
  const SKLAD = new Map(), smer = (u) => ((Math.round(u / (Math.PI * 2) * ND) % ND) + ND) % ND;
  // hotová kresba ze skladu: klíč, směr u (32 směrů), noc 0–1; dily() vrátí kvádry a volá se jen poprvé
  function zeSkladu(klic, u, R, noc, dily) {
    const k = smer(u), tma = Math.min(5, Math.round(noc * 5)), id = `${klic}|${k}|${tma}`; let q = SKLAD.get(id);
    if (!q) { if (SKLAD.size > 1500) SKLAD.clear(); SKLAD.set(id, q = kresba(dily(), k / ND * Math.PI * 2, R, tma)); }
    return q;
  }
  // nakreslí kresbu v bodě světa; zakryt = domy a stromy před bodem ji schovají
  function kresli(ctx, q, x, y, z, v, zakryt = true) {
    const M = Izo.getCam().mpp * q.R, [ix, iy] = Izo.toImg(x, y, z), a = ix + q.x0 / M, b = iy + q.y0 / M, w = q.c.width / M, h = q.c.height / M;
    if (zakryt) Izo.drawOccluded(q.c, a, b, w, h, x, y, z, v);
    else ctx.drawImage(q.c, Math.round(v.ox + a * v.sx), Math.round(v.oy + b * v.sx), Math.round(w * v.sx), Math.round(h * v.sx));
  }
  const kolo = (s, t, r, col = '#5a3a22') => [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4].map((a) => K(s, t, r, r * 2, 0.09, r * 0.82, col, a));   // osmihran ze čtyř kvádrů

  // ---------- přepínače ve Vrstvách ----------
  const $ = (id) => document.getElementById(id);
  function prepinac(id, text) {
    if ($(id)) return;
    const lab = document.createElement('label'), inp = document.createElement('input');
    inp.type = 'checkbox'; inp.id = id; inp.checked = true; inp.addEventListener('change', () => zavri());
    lab.append(inp, ` ${text}`);
    const pred = $('l-hover')?.closest('label'); if (pred) pred.before(lab); else document.querySelector('.layers')?.append(lab);
  }
  const zapnuto = (id) => { const e = $(id); return !e || e.checked; };

  // ---------- okénko po kliknutí a ruka nad postavou ----------
  let pop = null;
  const zavri = () => { if (pop) { pop.remove(); pop = null; } };
  // o = { nadpis, text, odkaz: { text, url }, drobne }; X, Y v mapě
  function okenko(o, X, Y) {
    zavri();
    const r = $('osd')?.getBoundingClientRect(); if (!r) return;
    pop = document.createElement('div'); pop.className = 'postavicky-okenko'; pop.setAttribute('role', 'status');
    pop.style.cssText = 'position:fixed;z-index:50;max-width:260px;padding:8px 10px;border-radius:6px;background:rgba(24,26,32,.94);color:#f2f2ee;font:13px/1.4 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.4)';
    if (matchMedia('(max-width: 640px)').matches) Object.assign(pop.style, { left: '8px', right: '8px', maxWidth: 'none', bottom: 'calc(72px + env(safe-area-inset-bottom, 0px))' });
    else { pop.style.left = `${Math.max(8, Math.min(r.left + X + 14, innerWidth - 276))}px`; pop.style.top = `${Math.max(8, Math.min(r.top + Y - 70, innerHeight - 190))}px`; }
    const radek = (t, css) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = css; pop.append(d); };
    radek(o.nadpis, 'font-weight:bold;padding-right:18px');
    for (const t of [].concat(o.text || [])) radek(t, 'margin-top:3px');
    if (o.odkaz && /^https:\/\//.test(o.odkaz.url || '')) {
      const a = document.createElement('a'); a.href = o.odkaz.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = o.odkaz.text; a.style.cssText = 'display:inline-block;margin-top:5px;color:#ffc078'; pop.append(a);
    }
    radek(o.drobne || 'Ilustrační postava', 'margin-top:5px;font-size:11px;opacity:.72');
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Zavřít');
    x.style.cssText = 'position:absolute;right:2px;top:0;width:28px;height:28px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer'; x.addEventListener('click', zavri); pop.append(x);
    document.body.append(pop);
  }
  const CILE = [];
  // trefa(X, Y) -> true, když je pod bodem obrazovky; klik() vrátí obsah okénka. priorita: postavy 5, stavba 4
  function klikaci(trefa, klik, priorita = 5) {
    CILE.push(trefa);
    Izo.onMapClick((e) => { zavri(); if (!trefa(e.screenX, e.screenY)) return false; okenko(klik(), e.screenX, e.screenY); return true; }, { priority: priorita });
    if (CILE.length > 1) return;
    $('osd')?.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = $('osd').getBoundingClientRect(); if (CILE.some((f) => f(e.clientX - r.left, e.clientY - r.top))) $('osd').style.cursor = 'pointer'; });
  }
  const blizko = (S, X, Y, r = 22) => !!S && Math.hypot(S[0] - X, S[1] - Y) < Math.max(r, S[2] || 0);

  // ---------- ukázky ?kocar=1 … a vystředění ----------
  const UKAZKY = new Set();                                              // ukázky použité v adrese (průvodce pak neotvírá bublinu)
  const ukazka = (jmeno) => { const q = new URLSearchParams(location.search).get(jmeno); if (q !== null) UKAZKY.add(jmeno); return q; };
  function vystred(x, y, h = 0) {                                          // mapa se přiblíží na postavu, jen jednou při otevření
    const [ix, iy] = Izo.toImg(x, y, Izo.gz(x, y) + h), sirka = $('osd')?.clientWidth || innerWidth;
    Izo.panTo(ix, iy, Math.max(Izo.getView().zoom, 1.5 * Izo.getCam().w / sirka), false);
  }
  const vDesti = (v) => v.weather === 'rain', veDne = (v) => v.night <= 0.45;
  const vecer = (v) => v.night >= 0.25, soumrak = (v) => vecer(v) && v.night < 0.7;   // soumrak: stejné meze jako tlačítko „Soumrak“ (applyTime), zlatá hodinka až začátek tmy

  // ---------- kdo tu žije: doplňky se hlásí průvodci (doplnky/pruvodce) ----------
  // Podmínky, za kterých se postava kreslí, jsou jen tady: [{ ok(view), text, env }]. Kreslení se ptá jeTu(view), průvodce navíc stav(view)
  // (text první nesplněné podmínky) a env(view) (co přepnout, aby přišla), takže se seznam s mapou nerozejde.
  const pravidla = (R, vzdy = false) => ({
    jeTu: (v) => vzdy || R.every((r) => r.ok(v)),
    stav: (v) => (vzdy ? null : R.find((r) => !r.ok(v))?.text ?? null),
    env: (v) => (vzdy ? {} : Object.assign({}, ...R.filter((r) => !r.ok(v)).map((r) => r.env))),
  });
  const OBYVATELE = new Map(), CEKA = [];
  // o = { id, jeTu(view), stav(view), env(view), kde(view) -> { x, y, h } nebo seznam kandidátů (i Promise), kresba() -> plátno, prepinac: id přepínače,
  //       jede: poloha se mění, je(view): vlastní text, když tu je, napovedy(): nápovědy místo „Ukázat“ }
  function nahlas(o) { OBYVATELE.set(o.id, o); for (const f of CEKA) f(o); }
  const priNahlaseni = (f) => { CEKA.push(f); for (const o of OBYVATELE.values()) f(o); };
  let posledni = {}, cil = null;
  const pohled = (env = {}) => { const e = { ...Izo.getEnvironment(), ...env }; if (env.night !== undefined) e.realTime = false; return { ...posledni, night: e.night || 0, season: e.season, weather: e.weather, snowy: e.season === 'winter', realTime: !!e.realTime }; };
  async function videt(L) {                                                // první kandidát, kterého nezakrývá dům ani strom
    for (const b of L.slice(0, 12)) {
      const z = Izo.gz(b.x, b.y), [ix, iy] = Izo.toImg(b.x, b.y, z);
      await Promise.all([Izo.nacti(ix - 80, iy - 80, ix + 80, iy + 80), b.pred?.()]);
      if (!Izo.occluded(b.x, b.y, z + (b.h || 0) + 0.4)) return b;
    }
    return L[0];
  }
  const zapni = (id) => { const e = id && $(id); if (e && !e.checked) { e.checked = true; e.dispatchEvent(new Event('change')); } };
  async function ukazNa(o) {                                               // vystředí mapu na postavu a na chvíli nad ní ukáže šipku
    zavri(); zapni(o.prepinac);
    let b = await o.kde(pohled()); if (Array.isArray(b)) b = await videt(b);
    if (!b) return false;
    vystred(b.x, b.y, b.h || 0); cil = { b, o, od: performance.now() };
    return true;
  }
  Izo.onFrame((ctx, v) => {
    posledni = v; if (!cil) return;
    const ms = performance.now() - cil.od; if (ms > 7000) { cil = null; return; }
    if (cil.o.jede) cil.b = cil.o.kde(v) || cil.b;
    const { x, y, h = 0, nad = 3 } = cil.b, [ix, iy] = Izo.toImg(x, y, Izo.gz(x, y) + h + nad), X = Math.round(v.ox + ix * v.sx), Y = Math.round(v.oy + iy * v.sx - 6 - 5 * Math.abs(Math.sin(ms / 260)));
    ctx.globalAlpha = Math.min(1, (7000 - ms) / 800); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#1b1920'; ctx.lineWidth = 2;
    ctx.beginPath(); for (const [i, [a, c]] of [[-4, -22], [4, -22], [4, -11], [10, -11], [0, 0], [-10, -11], [-4, -11]].entries()) (i ? ctx.lineTo(X + a, Y + c) : ctx.moveTo(X + a, Y + c));
    ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.globalAlpha = 1;
  }, { layer: 'top' });
  // stromy, které mohou postavu zakrýt (nastroje/postavicky_spolecne.zapis_stromy): stáhnou se jednou, až je místo vidět zblízka
  function stromy(id, otisk) { let q = null; return () => (q ||= !otisk ? Promise.resolve() : fetch(`doplnky/${id}/stromy.json?${otisk}`).then((r) => (r.ok ? r.json() : [])).then(Izo.addTrees).catch(() => {})); }
  const API = { praha, los, losDne, trasa, plan, kde, K, kolo, kresba, zeSkladu, kresli, prepinac, zapnuto, okenko, zavri, klikaci, blizko, ukazka, UKAZKY, vystred, vDesti, veDne, vecer, soumrak, pravidla, nahlas, priNahlaseni, OBYVATELE, pohled, ukazNa, stromy, OT, MIN: 0.3 };
  Izo.registerLib('postavicky', API);
  window.IzoPostavicky = API;                                              // pro testy
})();
