"""Táborák (doplněk): ohniště u klubovny z assets/doplnky/taborak.json do světových metrů a stromy, které skauty mohou zakrýt.

lat, lon = střed ohniště, klubovna = [lat, lon] (ohniště smí být nejvýš 30 m od ní)."""
from __future__ import annotations

import json
import math
from typing import Any

KRUH = 3.6                                          # m od ohně: tak daleko sahají klády a lidé na nich


def chyba_mista(p, klubovna, silnice, domy, stromy):
    """None, když se ohniště vejde: do 30 m od klubovny, mimo vozovku, dům a kmeny; jinak důvod. silnice [(LineString, půl šířky)], domy [Polygon], stromy [[x, y, …]]"""
    import shapely
    q = shapely.Point(p)
    if math.dist(p, klubovna) > 30: return 'ohniště je dál než 30 m od klubovny'
    if any(l.distance(q) < w + KRUH for l, w in silnice): return 'ohniště je na silnici'
    if any(d.distance(q) < KRUH for d in domy): return 'ohniště je u zdi domu'
    if any(math.dist(p, t[:2]) < KRUH for t in stromy): return 'ohniště je pod stromem'
    return None


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    if raw.get('enabled', True) is False or 'lat' not in raw: return False
    from nastroje import postavicky_spolecne as ps
    cam = ctx['cam']; xy = lambda la, lo: ((lo - cam['lon0']) * cam['kx'], (la - cam['lat0']) * cam['ky'])
    p = xy(raw['lat'], raw['lon']); T = ps.stromy_pred([p], 30.0); [(silnice, _, domy)] = ps.okoli([p])
    chyba = chyba_mista(p, xy(*raw['klubovna']), silnice, domy, T)
    if chyba: raise ValueError(f'taborak: {chyba}')
    return {'x': round(p[0], 1), 'y': round(p[1], 1), **{k: raw[k] for k in ('nadpis', 'text', 'zima')}, 'stromy': ps.zapis_stromy(ctx, 'stromy', T)}
