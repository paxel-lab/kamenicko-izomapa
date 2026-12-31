"""Společné výpočty doplňků kocar, veteran, zanikle a fotograf: trasa po silnicích přes zadané body a stromy, které stojí před postavou.

Trasu hledá road_route.Graph (jako vláček), body se přichytí k silnici. Kontroly: rovné úseky mimo silnici a jízda přes domy."""
from __future__ import annotations

import hashlib
import importlib.util
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def vlacek():
    """hook doplňku vlacek (zjednoduš, pres_budovy, budovy_xy)"""
    spec = importlib.util.spec_from_file_location('_vlacek_hook', ROOT / 'doplnky/vlacek/overlay_hook.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def na_silnici(graf, p):
    """nejbližší bod silnice (na úsečce grafu, ne jen uzel) -> (x, y), vzdálenost"""
    best = (1e18, None)
    for a, sousede in enumerate(graf.adj):
        ax, ay = graf.xy[a]
        if abs(ax - p[0]) > 150 or abs(ay - p[1]) > 150: continue
        for b, _ in sousede:
            bx, by = graf.xy[b]; dx, dy = bx - ax, by - ay
            t = max(0.0, min(1.0, ((p[0] - ax) * dx + (p[1] - ay) * dy) / ((dx * dx + dy * dy) or 1)))
            q = (ax + dx * t, ay + dy * t); d = math.dist(q, p)
            if d < best[0]: best = (d, q)
    return best[1], best[0]


def trasa(graf, body, okruh=True):
    """body [(x, y)] -> {'trasa': [[x, y]], 'zast': [vzdálenost každého bodu po čáře]}; okruh se vrací na začátek"""
    vl = vlacek()
    line, dists = graf.path([*body, body[0]] if okruh else list(body))
    if len(line) > 2:                          # path() začíná v zadaném bodě, dál už jede po uzlech silnice
        d0 = math.dist(line[0], line[1]); line = line[1:]; dists = [max(0.0, x - d0) for x in dists]
    cum = [0.0]
    for a, b in zip(line, line[1:]): cum.append(cum[-1] + math.dist(a, b))
    keep = set(vl.zjednoduš(line))
    keep |= {min(range(len(cum)), key=lambda i: abs(cum[i] - d)) for d in dists}      # místa zastávek zůstanou přesně
    keep = [i for k, i in enumerate(sorted(keep))]
    out, zast_i = [], {}
    for i in keep:
        q = [round(float(line[i][0]), 1), round(float(line[i][1]), 1)]
        if not out or q != out[-1]: out.append(q)
        zast_i[i] = len(out) - 1
    c2 = [0.0]
    for a, b in zip(out, out[1:]): c2.append(c2[-1] + math.dist(a, b))
    zast = [round(c2[zast_i[min(keep, key=lambda i: abs(cum[i] - d))]], 1) for d in dists]
    return {'trasa': out, 'zast': zast[:len(body)]}


def kontrola(jmeno, graf, line):
    """vypíše rovné úseky mimo silnici a jízdu přes domy; vrátí počet nálezů"""
    import geo
    vl, n = vlacek(), graf.fails
    if graf.fails: print(f'{jmeno}: {graf.fails} úseků bez cesty po silnici')
    B = vl.budovy_xy(ROOT, lambda la, lo: geo.to_local(lo, la))
    for i, m in vl.pres_budovy(line, B) if B else []:
        n += 1; print(f'{jmeno}: trasa vede {m} m přes budovu č. {i}')
    return n


def stromy_pred(body, okruh=45.0):
    """stromy scén, které mohou zakrýt postavu v některém z bodů [(x, y)]: do `okruh` m na straně kamery (jihozápad);
    [x, y, z, výška, jehličnan, druh, …] ve světových metrech jako trees v datech čtverců"""
    import geo
    out = {}
    for c in geo.CHUNKS:
        ox, oy = geo.chunk_center(c)
        B = [(x - ox, y - oy) for x, y in body if abs(x - ox) < geo.HALF + okruh and abs(y - oy) < geo.HALF + okruh]
        f = ROOT / geo.chunk_dir(c) / 'scene.json'
        if not B or not f.is_file(): continue
        T = [t for t in json.loads(f.read_text(encoding='utf-8')).get('trees', []) if len(t) < 6 or t[5] != 2]
        bor = any(t[4] == 2 for t in T)
        for t in T:
            if abs(t[0]) > geo.HALF or abs(t[1]) > geo.HALF: continue
            for x, y in B:
                dx, dy = t[0] - x, t[1] - y
                if abs(dx) < okruh and abs(dy) < okruh and math.hypot(dx, dy) < okruh and dx + dy < 6:
                    q = [round(t[0] + ox, 2), round(t[1] + oy, 2), round(t[2], 1), t[3], 3 if bor and t[4] == 1 else t[4], t[5] if len(t) > 5 else 0, *t[6:8]]
                    out[(q[0], q[1])] = q
                    break
    return list(out.values())


def zapis_stromy(ctx, jmeno, stromy):
    """stromy do site/doplnky/<id>/<jmeno>.json (prohlížeč je stáhne až zblízka) -> otisk obsahu"""
    cil = Path(ctx['site_dir'], 'doplnky', ctx['plugin_id']); cil.mkdir(parents=True, exist_ok=True)
    txt = json.dumps(stromy, separators=(',', ':'))
    (cil / f'{jmeno}.json').write_text(txt, encoding='utf-8')
    return hashlib.md5(txt.encode()).hexdigest()[:8]


PUL_SILNICE = {'motorway': 6.5, 'trunk': 5.5, 'primary': 4.5, 'secondary': 4.2, 'tertiary': 3.8, 'residential': 3.2, 'unclassified': 3.2}


def ustup(p, silnice, auta, domy, nejvys=8.0):
    """nejbližší místo k bodu p, které není na vozovce, v zaparkovaném autě ani v domě; bez takového do `nejvys` m vrátí p.
    silnice [(LineString, půl šířky)], auta [(x, y)], domy [Polygon]"""
    import shapely
    def volno(x, y):
        q = shapely.Point(x, y)
        return all(l.distance(q) > w + 0.7 for l, w in silnice) and all(math.hypot(a - x, b - y) > 3.2 for a, b in auta) and all(d.distance(q) > 0.8 for d in domy)
    for i in range(int(nejvys / 0.5) + 1):
        for k in range(32 if i else 1):
            u = k * math.pi / 16; x, y = p[0] + i * 0.5 * math.cos(u), p[1] + i * 0.5 * math.sin(u)
            if volno(x, y): return x, y
    return p


def okoli(body, r=30.0):
    """silnice, zaparkovaná auta a domy do r m od každého bodu -> [(silnice, auta, domy)] pro ustup()"""
    import geo
    import shapely
    out = [([], [], []) for _ in body]
    for c in geo.CHUNKS:
        d = ROOT / geo.chunk_dir(c); ox, oy = geo.chunk_center(c)
        if not (d / 'scene.json').is_file() or not (d / 'info_src.json').is_file(): continue
        s = json.loads((d / 'scene.json').read_text(encoding='utf-8')); info = json.loads((d / 'info_src.json').read_text(encoding='utf-8'))
        S = [(shapely.LineString([(q[0] + ox, q[1] + oy) for q in w['p']]), PUL_SILNICE.get(w.get('c'), 2.6)) for w in info.get('roads', []) if len(w['p']) > 1]
        B = [shapely.Polygon([(x + ox, y + oy) for x, y in b['p']]).buffer(0) for b in s['buildings'] if len(b['p']) > 2]
        A = [(a[0] + ox, a[1] + oy) for a in s.get('cars', [])]
        for (x, y), (os, oa, ob) in zip(body, out):
            if abs(x - ox) > geo.HALF + r or abs(y - oy) > geo.HALF + r: continue
            q = shapely.Point(x, y).buffer(r)
            os += [w for w in S if w[0].intersects(q)]; ob += [b for b in B if b.intersects(q)]; oa += [a for a in A if math.dist(a, (x, y)) < r]
    return out
