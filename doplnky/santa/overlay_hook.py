"""Vánoce na mapě (doplněk): polohy vánočních stromů z assets/doplnky/santa.json ve světových metrech, body mimo mapu vynechá."""
from __future__ import annotations

import json
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file():
        return False
    cam, half = ctx['cam'], float(ctx['cam']['half'])
    stromy = []
    for lat, lon in json.loads(f.read_text(encoding='utf-8')).get('stromy') or []:
        x, y = (float(lon) - cam['lon0']) * cam['kx'], (float(lat) - cam['lat0']) * cam['ky']
        if any(abs(x - g['cx']) <= half and abs(y - g['cy']) <= half for g in cam['grounds']):
            stromy.append([round(x, 1), round(y, 1)])
        else:
            print(f'Varování: vánoční strom {lat}, {lon} leží mimo mapu.')
    return {'stromy': stromy}
