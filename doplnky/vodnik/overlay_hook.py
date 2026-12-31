"""Vodník (doplněk): místo na hrázi z assets/doplnky/vodnik.json do světových metrů a stromy, které ho mohou zakrýt.

lat, lon = kámen na břehu, smer = kam sedí čelem, tedy k vodě (stupně od východu proti směru hodin: 90 sever, 180 západ)."""
from __future__ import annotations

import json
import math
from typing import Any

SKOK = 2.6                                          # m od kamene, kam skáče (stejně vodnik.js)


def u_vody(p, smer, voda):
    """None, když kámen stojí na břehu (do 3 m od vody) a skok ve směru končí ve vodě; jinak důvod"""
    import shapely
    a = math.radians(smer); q = shapely.Point(p[0] + SKOK * math.cos(a), p[1] + SKOK * math.sin(a)); s = shapely.Point(p)
    V = [v for v in voda if v.distance(q) == 0]
    if not V: return 've směru pohledu není voda'
    return None if V[0].exterior.distance(s) <= 3 else 'kámen není na břehu'


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    if raw.get('enabled', True) is False or 'lat' not in raw: return False
    from nastroje import postavicky_spolecne as ps, vody
    cam = ctx['cam']; x, y = (raw['lon'] - cam['lon0']) * cam['kx'], (raw['lat'] - cam['lat0']) * cam['ky']
    chyba = u_vody((x, y), raw['smer'], vody.vody(0.1))
    if chyba: raise ValueError(f'vodnik: {chyba}')
    T = ps.stromy_pred([(x, y)], 30.0)
    return {'x': round(x, 1), 'y': round(y, 1), 'smer': raw['smer'], 'nadpis': raw['nadpis'], 'text': raw['text'], 'stromy': ps.zapis_stromy(ctx, 'stromy', T)}
