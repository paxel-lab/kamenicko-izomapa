"""Veterán (doplněk): trasa po silnici tam a zpět přes body z assets/doplnky/veteran.json (nastroje/postavicky_spolecne.py).

trasa: body cesty tam, `start` a `cil` jsou místa stání [lat, lon] (stojí vpravo na kraji), jede se vždy až na konec trasy a zpět."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    seg = Path('data_all/segment.parquet')
    if raw.get('enabled', True) is False or len(raw.get('trasa') or []) < 2: return False
    if not seg.is_file():
        print('veteran: chybí data_all/segment.parquet (silnice), doplněk se vypíná')
        return False
    import geo
    import road_route
    import shapely
    from nastroje import postavicky_spolecne as ps
    loc = lambda q: tuple(float(v) for v in geo.to_local(q[1], q[0]))
    graf = road_route.Graph(str(seg))
    tam = ps.trasa(graf, [loc(q) for q in raw['trasa']], okruh=False)['trasa']
    ps.kontrola('veteran', graf, tam)
    osa = shapely.LineString(tam)
    cil, start = (float(osa.project(shapely.Point(loc(raw[k])))) for k in ('cil', 'start'))
    print(f'veteran: {osa.length:.0f} m tam, cíl na {cil:.0f} m, start na {start:.0f} m')
    return {'trasa': tam + tam[-2::-1], 'cil': round(cil, 1), 'start': round(2 * osa.length - start, 1),
            **{k: raw[k] for k in ('nadpis', 'text', 'rychlost', 'stani_s', 'perioda_min') if k in raw}}
