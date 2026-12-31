"""Stanoviště fotografů starých pohlednic pro doplněk fotograf -> assets/doplnky/fotograf.json.

  IZO_CONVEX_URL=https://….convex.cloud python nastroje/stanoviste.py      (nebo --url https://….convex.cloud)

Jeden veřejný dotaz publicSite:mapData bez přihlášení. Z odpovědi se bere jen název a poloha stanoviště, směr záběru a u nejvýš
5 pohlednic katalogové číslo, název a rok; nic jiného (ani klíč map, který odpověď obsahuje) se neukládá ani nevypisuje.
Vynechá stanoviště bez směru, mimo mapu, v domě, ve vodě, úplně zakrytá z pohledu mapy a bez zobrazitelné pohlednice."""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
NEJVYS = 5


def stahni(url: str, slug: str) -> dict:
    if not re.fullmatch(r'https://[a-z0-9.-]+\.convex\.cloud/?', url): raise SystemExit('Adresa má mít tvar https://….convex.cloud')
    telo = json.dumps({'path': 'publicSite:mapData', 'args': {'slug': slug}, 'format': 'json'}).encode()
    r = urllib.request.Request(url.rstrip('/') + '/api/query', data=telo, headers={'Content-Type': 'application/json', 'User-Agent': 'izomapa-stanoviste/1.0'})
    with urllib.request.urlopen(r, timeout=60) as f: d = json.load(f)
    if d.get('status') != 'success': raise SystemExit('Dotaz publicSite:mapData neproběhl.')
    return d['value']


def _text(s, n=140): return ' '.join(str(s or '').split())[:n]


def vyber(data: dict) -> list[dict]:
    """stanoviště se směrem a aspoň jednou zobrazitelnou pohlednicí; výstup se skládá z vyjmenovaných polí, nic se nekopíruje celé"""
    karty = {c['id']: c for c in data.get('cards') or [] if c.get('imageBlocked') is False and re.fullmatch(r'[A-Za-z0-9_-]{4,24}', str(c.get('catalogId') or ''))}
    mista: dict[tuple, dict] = {}
    zdroj = [(s.get('name'), s, s.get('cardIds') or []) for s in data.get('stations') or []]
    zdroj += [(s.get('label'), s, [s.get('cardId')]) for s in data.get('singles') or []]
    for nazev, s, ids in zdroj:
        smer = (s.get('cone') or {}).get('bearing')
        if smer is None or s.get('lat') is None or s.get('lng') is None: continue
        ids = [i for i in ids if i in karty]
        if not ids: continue
        klic = (round(float(s['lat']), 6), round(float(s['lng']), 6), round(float(smer) / 10))
        m = mista.setdefault(klic, {'nazev': _text(nazev), 'lat': klic[0], 'lon': klic[1], 'smer': round(float(smer) % 360, 1), 'pohlednice': []})
        for i in ids:
            c = karty[i]
            if len(m['pohlednice']) >= NEJVYS or any(q['cislo'] == c['catalogId'] for q in m['pohlednice']): continue
            q = {'cislo': c['catalogId'], 'nazev': _text(c.get('title'))}
            if c.get('year'): q['rok'] = int(c['year'])
            if c.get('year') and c.get('yearApprox'): q['asi'] = True
            m['pohlednice'].append(q)
    return list(mista.values())


def duvod(x: float, y: float, domy, stromy, voda, uvnitr) -> str | None:
    """proč stanoviště vynechat, nebo None; domy [(polygon, výška nad zemí)], stromy [[x, y, výška, jehličnan]] v okolí"""
    import shapely
    p = shapely.Point(x, y)
    if not uvnitr(x, y): return 'mimo mapu'
    if any(d.distance(p) < 0.8 for d, _ in domy): return 'v domě'
    if voda is not None and voda.distance(p) < 0.5: return 've vodě'
    # paprsek ke kameře (jihozápad, 30° nad obzor): na každých d metrů vodorovně stoupne o d·tan 30°
    def zakryto(h):
        for d in range(1, 46):
            q, v = shapely.Point(x - d * 0.7071, y - d * 0.7071), h + d * 0.577
            if any(b.contains(q) and v < vb for b, vb in domy): return True
            if any(t[2] * 0.3 < v < t[2] * 0.95 and math.hypot(t[0] - q.x, t[1] - q.y) < t[2] * (0.16 if t[3] else 0.24) for t in stromy): return True
        return False
    return 'zakryté' if all(zakryto(h) for h in (0.4, 1.2, 2.0)) else None


def main():
    import geo
    import shapely
    ap = argparse.ArgumentParser(); ap.add_argument('--url', default=os.environ.get('IZO_CONVEX_URL', '')); ap.add_argument('--slug', default='kamenice')
    a = ap.parse_args()
    if not a.url: raise SystemExit('Chybí adresa: IZO_CONVEX_URL=https://….convex.cloud nebo --url')
    M = vyber(stahni(a.url, a.slug)); print(f'{len(M)} stanovišť se směrem a pohlednicí')
    for m in M: m['xy'] = tuple(float(v) for v in geo.to_local(m['lon'], m['lat']))
    H, stred = geo.HALF, [geo.chunk_center(c) for c in geo.CHUNKS]
    uvnitr = lambda x, y: any(abs(x - cx) <= H - 5 and abs(y - cy) <= H - 5 for cx, cy in stred)
    domy, stromy = [], []
    for c in geo.CHUNKS:
        f = ROOT / geo.chunk_dir(c) / 'scene.json'
        if not f.is_file(): raise SystemExit(f'Chybí {f}, nejdřív postav mapu.')
        ox, oy = geo.chunk_center(c); s = json.loads(f.read_text(encoding='utf-8'))
        blizko = lambda x, y: any(abs(x + ox - m['xy'][0]) < 70 and abs(y + oy - m['xy'][1]) < 70 for m in M)
        for b in s['buildings']:
            if len(b['p']) > 2 and blizko(*b['p'][0]): domy.append((shapely.Polygon([(x + ox, y + oy) for x, y in b['p']]).buffer(0), b['e'] + (b.get('rh') or 0) / 2 - b['g']))
        stromy += [[t[0] + ox, t[1] + oy, t[3], t[4]] for t in s['trees'] if (len(t) < 6 or t[5] != 2) and t[3] > 3 and blizko(t[0], t[1])]
    from nastroje.vody import vody
    V = vody(0.02); voda = shapely.union_all(V) if V else None
    out, pryc = [], {}
    for m in M:
        x, y = m.pop('xy'); near = lambda q, r=70: abs(q[0] - x) < r and abs(q[1] - y) < r
        d = duvod(x, y, [(p, v) for p, v in domy if p.distance(shapely.Point(x, y)) < 50], [t for t in stromy if near(t)], voda, uvnitr)
        if d: pryc[d] = pryc.get(d, 0) + 1
        else: out.append(m)
    out.sort(key=lambda m: (m['lat'], m['lon'], m['smer']))
    cil = ROOT / 'assets/doplnky/fotograf.json'
    stare = json.loads(cil.read_text(encoding='utf-8')) if cil.is_file() else {}
    json.dump({'vizitka': stare.get('vizitka', f'https://{a.slug}.pohlednice.app/p/'), 'stanoviste': out}, open(cil, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    print(f'{len(out)} stanovišť -> {cil.name}; vynecháno: {pryc}')


if __name__ == '__main__':
    main()
