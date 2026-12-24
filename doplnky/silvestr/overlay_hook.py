"""Silvestrovský ohňostroj (doplněk): odpaliště v zástavbě ze scén čtverců, v každém poli s domy jedno místo co nejdál od domů."""
from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path
from typing import Any

POLE = 300.0      # m, strana pole
DOMU = 5          # nejméně domů v poli


def odpaliste(domy: list[tuple[float, float]]) -> list[list[int]]:
    """Středy domů [x, y] -> místa odpalu [x, y] v celých metrech."""
    pole: dict[tuple[int, int], list[tuple[float, float]]] = defaultdict(list)
    for x, y in domy:
        pole[int(x // POLE), int(y // POLE)].append((x, y))
    out = []
    for (i, j), v in sorted(pole.items()):
        if len(v) < DOMU:
            continue
        sx, sy = sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)
        # do 60 m od těžiště domů, ať rachejtle letí z vesnice a ne z pole za ní
        body = [(sx + a * 12, sy + b * 12) for a in range(-5, 6) for b in range(-5, 6)]
        x, y = max(body, key=lambda q: min((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 for p in v))
        out.append([round(x), round(y)])
    return out


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    if not ctx['data_file'].is_file():
        return False
    import geo
    domy = []
    for c in geo.CHUNKS:
        f = Path(geo.chunk_dir(c), 'scene.json')
        if not f.is_file():
            continue
        s = json.loads(f.read_text(encoding='utf-8'))
        cx, cy = s['center']
        for b in s['buildings']:
            x, y = sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p'])
            if abs(x) <= s['half'] and abs(y) <= s['half']:      # pás sousedů patří sousednímu čtverci
                domy.append((x + cx, y + cy))
    return {'odpaliste': odpaliste(domy)}
