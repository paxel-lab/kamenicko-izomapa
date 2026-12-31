"""Kočár (doplněk): okruh po silnicích přes zastávky z assets/doplnky/kocar.json (nastroje/postavicky_spolecne.py)."""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    seg = Path('data_all/segment.parquet')
    if raw.get('enabled', True) is False or len(raw.get('zastavky') or []) < 2: return False
    if not seg.is_file():
        print('kocar: chybí data_all/segment.parquet (silnice), doplněk se vypíná')
        return False
    import geo
    import road_route
    from nastroje import postavicky_spolecne as ps
    graf = road_route.Graph(str(seg))
    body = [tuple(float(v) for v in geo.to_local(z['lon'], z['lat'])) for z in raw['zastavky']]
    for z, p in zip(raw['zastavky'], body):
        d = ps.na_silnici(graf, p)[1]
        if d > 15: print(f'kocar: zastávka {z["nazev"]} je {d:.0f} m od silnice')
    t = ps.trasa(graf, body)
    ps.kontrola('kocar', graf, t['trasa'])
    print(f'kocar: okruh {sum(math.dist(a, b) for a, b in zip(t["trasa"], t["trasa"][1:])) / 1000:.1f} km, {len(body)} zastávky')
    return {**t, **{k: raw[k] for k in ('nadpis', 'text', 'odkaz', 'rychlost', 'stani_s') if k in raw}}
