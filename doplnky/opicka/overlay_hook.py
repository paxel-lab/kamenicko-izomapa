"""Opička (doplněk): místa na střechách z assets/doplnky/opicka.json do světových metrů.

Stavba: nazev, lat, lon bodu na střeše, h = výška střechy v tom bodě nad terénem (bez ní ji prohlížeč vezme z klikací vrstvy),
a = směr hřebene ve stupních od východu, chuze = kolik metrů na každou stranu smí přejít, cast (část obce) a druh (druh stavby) = nápovědy v průvodci."""
from __future__ import annotations

import json
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    cam, half, out = ctx['cam'], float(ctx['cam']['half']), []
    if raw.get('enabled', True) is False: return False
    for s in raw.get('stavby') or []:
        x, y = (s['lon'] - cam['lon0']) * cam['kx'], (s['lat'] - cam['lat0']) * cam['ky']
        if any(abs(x - g['cx']) <= half and abs(y - g['cy']) <= half for g in cam['grounds']):
            out.append({'nazev': s['nazev'], 'x': round(x, 1), 'y': round(y, 1), **{k: s[k] for k in ('h', 'a', 'chuze', 'cast', 'druh') if k in s}})
        else: print(f'opicka: {s["nazev"]} leží mimo mapu')
    return {'stavby': out, **{k: raw[k] for k in ('nadpis', 'text') if k in raw}} if out else False
