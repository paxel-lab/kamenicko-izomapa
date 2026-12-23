  // skutečné autobusy PID (mesto.json "autobusy_zive"): api/autobusy (functions/api/autobusy.js) říká, který vůz právě jede který spoj
  // a jestli je kloubový. Spoj se pozná podle linky a času výjezdu, u dvou stejných (oba směry naráz) podle skutečné polohy vozu.
  // Vůz jednou přiřazený spoji už zůstane; bez odpovědi nebo bez známého druhu se kreslí standardní autobus.
  const BUSY = { voz: new Map(), t: -1e9, wait: 60e3, load: false };
  function busyPrirad(zive, act) {                          // [[linka, výjezd, lat, lon, číslo, druh]] -> BUSY.voz: spoj -> { cislo, druh }
    const kand = new Map();                                 // "linka|výjezd" -> [[spoj, x, y]]
    for (const [i, el, ceka] of act) {
      const trip = MHD.trips[i], [line, typ] = MHD.routes[trip[0]];
      if (typ !== 3) continue;
      const k = `${line}|${trip[3]}`, o = mhdPos(trip, ceka ? 0 : el);
      if (!kand.has(k)) kand.set(k, []);
      kand.get(k).push([i, o.x, o.y]);
    }
    const dvojice = [];
    for (const [n, [line, start, lat, lon]] of zive.entries()) {
      const x = (lon - cam.lon0) * cam.kx, y = (lat - cam.lat0) * cam.ky;
      for (const [i, a, b] of kand.get(`${line}|${start}`) || []) dvojice.push([Math.hypot(a - x, b - y), i, n]);
    }
    const spoje = new Set(), vozy = new Set();
    for (const [, i, n] of dvojice.sort((p, q) => p[0] - q[0])) {
      if (spoje.has(i) || vozy.has(n)) continue;
      spoje.add(i); vozy.add(n);
      const stary = BUSY.voz.get(i), cislo = zive[n][4];
      BUSY.voz.set(i, { cislo, druh: zive[n][5] || (stary?.cislo === cislo ? stary.druh : null) });
    }
  }
  async function busyLoad(now) {
    if (BUSY.load || document.hidden || !MHD.on || now - BUSY.t < BUSY.wait) return;
    BUSY.load = true; BUSY.t = now;
    try {
      const linky = [...new Set(MHD.routes.filter((r) => r[1] === 3).map((r) => r[0]))].slice(0, 40);
      const r = await fetch('api/autobusy?linky=' + encodeURIComponent(linky.join(',')), { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(r.status);
      const jede = new Set(MHD.act.map((a) => a[0]));
      for (const i of BUSY.voz.keys()) if (!jede.has(i)) BUSY.voz.delete(i);   // spoj dojel: další den ho jede jiný vůz
      busyPrirad((await r.json()).v || [], MHD.act);
      BUSY.wait = 60e3;
    } catch { BUSY.wait = Math.min(BUSY.wait * 2, 900e3); } finally { BUSY.load = false; }
  }
  // kloubový autobus 18 m: přední díl jede po trase, zadní je zavěšený na jeho konci (kloub) a míří od místa, kudy právě jede jeho záď.
  // Díly tak drží u sebe i v ostré zatáčce. Kreslí se vzdálenější díl první. lane = posun do jízdního pruhu jako v drawVehicle.
  const KLOUB = { p: 10.8, z: 7.2 };
  function kloubDily(o, misto) {                             // misto(off) = poloha na trase o off m před středem vozu; null = stojí ve frontě, rovně
    const T = KLOUB.p + KLOUB.z, smer = (q) => { const L = Math.hypot(q.dx, q.dy) || 1; return [q.dx / L, q.dy / L]; };
    const bod = (off) => {
      const q = misto ? misto(off) : o, [ux, uy] = smer(q), d = misto ? 0 : off;
      return { q, ux, uy, x: q.x + ux * d + uy * 1.6, y: q.y + uy * d - ux * 1.6 };
    };
    const a = bod((T - KLOUB.p) / 2), kx = a.x - a.ux * KLOUB.p / 2, ky = a.y - a.uy * KLOUB.p / 2, c = bod(-T / 2);
    let vx = kx - c.x, vy = ky - c.y; const L = Math.hypot(vx, vy);
    if (L < 1 || (vx * a.ux + vy * a.uy) / L < 0.1) { vx = a.ux; vy = a.uy; } else { vx /= L; vy /= L; }   // otočka na místě: raději rovně
    return [{ ...a.q, x: a.x, y: a.y, dx: a.ux, dy: a.uy, lane: 0 }, { ...c.q, x: kx - vx * KLOUB.z / 2, y: ky - vy * KLOUB.z / 2, dx: vx, dy: vy, lane: 0, z: (a.q.z + c.q.z) / 2 }];
  }
  function drawKloub(o, misto, sx, ox, oy, night) {
    const parts = kloubDily(o, misto).map((p, i) => [p, i]).sort((a, b) => (b[0].x + b[0].y) - (a[0].x + a[0].y));
    let any = false;
    for (const [p, i] of parts) if (drawVehicle(p, i ? KLOUB.z : KLOUB.p, 2.5, `kloub|${i}`, sx, ox, oy, night, true, i ? 2 : 1)) any = true;
    return any;
  }
