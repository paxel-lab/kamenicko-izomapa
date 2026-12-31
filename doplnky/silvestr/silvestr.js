// Doplněk „Silvestrovský ohňostroj“: jen v zimním zobrazení, 31. 12. a první dvě hodiny Nového roku (pražský čas).
// Kde a kdy rachejtle vyletí, určují hodiny, takže všichni návštěvníci vidí totéž. Ukázka kdykoli: ?silvestr (nebo ?silvestr=8, počet ran za 4 s).
(() => {
  const ID = 'silvestr', Izo = window.Izomapa;
  if (!Izo) return;

  // ---------- kdy a kolik ----------
  const SLOT = 4, NA_MISTO = 3;                                          // s; nejvýš ran z jednoho odpaliště za okno
  const praha = (ms) => { const s = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague', dateStyle: 'short', timeStyle: 'short' }).format(new Date(ms)); return [s.slice(5, 10), +s.slice(11, 13) * 60 + +s.slice(14, 16)]; };
  function hustota(md, min) {                                            // ran za 4 s na celé mapě
    if (md === '12-31') return min < 480 ? 0 : min < 1020 ? 1.5 : min < 1260 ? 4 : min < 1425 ? 8 : 14;
    if (md === '01-01') return min < 15 ? 48 : min < 30 ? 24 : min < 60 ? 8 : min < 120 ? 2 : 0;
    return 0;
  }
  const los = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const DRUHU = 4, BAREV = 6;                                            // 0 koule, 1 prstenec, 2 zlatá vrba, 3 dvoubarevná koule
  function rany(slot, pocet, mist) {                                     // rachejtle vypuštěné v jednom čtyřsekundovém okně
    const p = mist ? Math.min(0.95, pocet / mist) : 0, out = [];
    for (let i = 0; i < mist; i++) {
      const r = los((slot % 1000003) * 1009 + i + 1);
      if (r() >= p) continue;
      out.push({ i, t0: slot * SLOT + r() * SLOT, druh: Math.floor(r() * DRUHU), b1: Math.floor(r() * BAREV), b2: Math.floor(r() * BAREV), H: 75 + r() * 50, R: 26 + r() * 18, dx: (r() - 0.5) * 40, sx: (r() - 0.5) * 110, sy: (r() - 0.5) * 110, v: Math.floor(r() * 4) });
    }
    return out;
  }

  // ---------- jiskry: směry připravené předem, 4 varianty na druh ----------
  const NOC = ['255,84,70', '255,206,72', '92,190,255', '120,255,120', '255,120,226', '190,140,255'], DEN = ['206,30,24', '224,120,0', '20,96,200', '20,140,50', '200,24,140', '110,50,200'];
  const TVAR = Array.from({ length: DRUHU }, (_, d) => Array.from({ length: 4 }, (_, v) => {
    const r = los(d * 10 + v + 7), n = d === 1 ? 30 : d === 2 ? 40 : 54, S = [];
    for (let k = 0; k < n; k++) {
      const u = r() * Math.PI * 2;
      if (d === 1) { const a = k / n * Math.PI * 2, s = 0.35 + v * 0.15; S.push([Math.cos(a), Math.sin(a) * s + Math.cos(a) * 0.25, 1, 0]); continue; }
      const z = r() * 2 - 1, q = Math.sqrt(1 - z * z), h = d === 3 && k % 3 === 0 ? 0.5 : 0.85 + r() * 0.15;
      S.push([Math.cos(u) * q * h, Math.sin(u) * q * h, 0.7 + r() * 0.3, d === 3 && k % 3 === 0 ? 1 : 0]);
    }
    return S;
  }));
  const STOUPA = 1.5, HORI = [2.1, 2.0, 3.1, 2.3];

  function kresli(ctx, v, ted, q, m, mh) {                               // m, mh = bodů obrazovky na metr vodorovně a svisle
    const a0 = ted - q.t0; if (a0 < 0 || a0 > STOUPA + HORI[q.druh]) return;
    const R = Math.max(22 + q.R * 0.4, Math.min(330, q.R * m)), H = Math.max(q.H * mh, R * 2.1);
    const X = v.ox + q.ix * v.sx, Y = v.oy + q.iy * v.sx, VX = X + (q.dx / 40) * R * 0.8, VY = Y - H;
    if (VX < -R * 2 || VX > v.cw + R * 2 || Y < -R || VY > v.ch + R * 2) return;
    const noc = v.night > 0.3, P = noc ? NOC : DEN, px = Math.max(1, Math.round(Math.max(1.6 * (v.dpr || 1), R / 26))), bod = (x, y, s) => ctx.fillRect(Math.round(x / px) * px, Math.round(y / px) * px, s, s);
    ctx.globalCompositeOperation = noc ? 'lighter' : 'source-over';
    if (a0 < STOUPA) {                                                   // let vzhůru s ocasem jisker
      for (let k = 0; k < 9; k++) {
        const u = Math.max(0, a0 - k * 0.045) / STOUPA, w = 1 - (1 - u) * (1 - u);
        ctx.globalAlpha = (1 - k / 9) * (noc ? 0.95 : 0.8); ctx.fillStyle = k ? (noc ? 'rgb(255,190,90)' : 'rgb(190,90,20)') : (noc ? 'rgb(255,250,220)' : 'rgb(120,40,20)');
        bod(X + (VX - X) * w, Y + (VY - Y) * w, px);
      }
      return;
    }
    const a = a0 - STOUPA, D = HORI[q.druh], z = a / D, c1 = q.druh === 2 ? P[1] : P[q.b1], c2 = P[q.b2];
    if (noc && a < 0.9) {                                                // záblesk na obloze a odlesk na sněhu
      const s = (1 - a / 0.9) * Math.min(1, v.night) * Math.min(1, 0.4 + 40 / R);
      ctx.fillStyle = `rgb(${c1})`;
      for (const [r, g] of [[1.5, 0.05], [1.05, 0.07], [0.6, 0.1]]) {
        ctx.globalAlpha = s * g * 1.4; ctx.beginPath(); ctx.arc(VX, VY, R * r, 0, 7); ctx.fill();
        ctx.globalAlpha = s * g; ctx.beginPath(); ctx.ellipse(X, Y, R * r * 1.5, R * r * 0.75, 0, 0, 7); ctx.fill();
      }
    } else if (!noc) {                                                   // ve dne je vidět hlavně obláček kouře
      ctx.fillStyle = 'rgb(96,100,116)';
      for (let k = 0; k < 7; k++) { const u = k * 2.4 + q.v; ctx.globalAlpha = 0.17 * (1 - z); ctx.beginPath(); ctx.arc(VX + Math.cos(u) * R * 0.4 * (0.5 + z), VY + Math.sin(u) * R * 0.32 * (0.5 + z), R * (0.2 + 0.2 * z), 0, 7); ctx.fill(); }
    }
    const S = TVAR[q.druh][q.v], krok = v.eco || R < 34 ? 2 : 1, stop = q.druh === 2 ? 5 : R < 34 ? 2 : 3, pad = q.druh === 2 ? 0.75 : 0.3, blik = Math.floor(ted * 12);
    for (let e = stop - 1; e >= 0; e--) {
      const u = a - e * (q.druh === 2 ? 0.1 : 0.06); if (u < 0) continue;
      const f = (1 - Math.exp(-3.4 * u)) * R, g = pad * R * (u / D) * (u / D), al = Math.max(0, 1 - z * z) * (1 - e / stop);
      for (let k = 0; k < S.length; k += krok) {
        const s = S[k]; if (z > 0.55 && (k + blik) % 3 === 0) continue;   // ke konci třpyt
        ctx.globalAlpha = al * s[2]; ctx.fillStyle = noc && e === 0 && z < 0.12 ? 'rgb(255,255,240)' : `rgb(${s[3] ? c2 : c1})`;
        bod(VX + s[0] * f, VY + s[1] * f + g, px);
      }
    }
  }

  window.IzoSilvestr = { praha, hustota, rany, SLOT };                   // pro testy
  Izo.registerPlugin(ID, {
    onInit() {
      const M = Izo.getPluginData(ID)?.odpaliste || [], ukazka = new URLSearchParams(location.search).get('silvestr'), zkus = ukazka === null ? 0 : +ukazka || 48;
      const okna = new Map(), pocet = (slot) => zkus || hustota(...praha(slot * SLOT * 1000));
      // zblízka je v záběru jen pár odpališť, proto se tam střílí častěji: k ranám viditelným zdálky přibudou další
      const okno = (slot, hustsi) => {
        let q = okna.get(slot); if (q) return q;
        q = rany(slot, pocet(slot) * hustsi, M.length * NA_MISTO);
        for (const o of q) { const [ox, oy] = M[Math.floor(o.i / NA_MISTO)], x = ox + o.sx, y = oy + o.sy, i = Izo.toImg(x, y, Izo.gz(x, y)); o.ix = i[0]; o.iy = i[1]; }
        for (const s of okna.keys()) if (s < slot - 3) okna.delete(s);
        okna.set(slot, q); return q;
      };
      // večer 31. 12. se mapa sama setmí, když si návštěvník denní dobu nikdy nezvolil
      let zvolil = true; try { zvolil = localStorage.getItem('izo-realtime') !== null; } catch {}
      const [md, min] = praha(Date.now());
      if (!zvolil && Izo.getEnvironment().night === 0 && (zkus || (md === '12-31' && min >= 990) || (md === '01-01' && min < 420))) Izo.setEnvironment({ night: 1 });
      const strili = () => pocet(Math.floor(Date.now() / 1000 / SLOT)) > 0;
      Izo.getLib?.('postavicky')?.nahlas?.({                               // průvodce „Kdo tu žije“
        id: ID, jeTu: (v) => v.snowy && strili(), stav: () => (strili() ? 'Je vidět v zimním zobrazení' : null), env: () => (strili() ? { season: 'winter' } : null), kde: () => M.map(([x, y]) => ({ x, y, h: 20 })),
      });
      Izo.onFrame((ctx, v) => {
        if (!v.snowy) return;
        const ted = Date.now() / 1000, n = Math.floor(ted / SLOT), O = Izo.toImg(0, 0, 0), m = v.sx / Izo.getCam().mpp, mh = Math.abs(Izo.toImg(0, 0, 1)[1] - O[1]) * v.sx;
        const hustsi = Math.max(1, Math.min(9, 4500 * m / v.cw));
        ctx.save();
        for (let s = n - 2; s <= n; s++) for (const q of okno(s, hustsi)) kresli(ctx, v, ted, q, m, mh);
        ctx.restore();
      }, { layer: 'sky' });
    },
  });
})();
