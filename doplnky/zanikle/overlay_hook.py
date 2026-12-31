"""Zaniklé stavby (doplněk): půdorysy z assets/doplnky/zanikle.json do světových metrů, stromy před stavbou do vlastního souboru.

Stavba: nazev, pudorys [[lat, lon], …] proti směru hodin, okap a hreben (m nad zemí), strecha valbova|sedlova|plocha (valbová a sedlová
jen u čtyřúhelníku), okna {index stěny: {osy: [0–1], patra: [výška středu], dvere: [0–1]}}, kominy [0–1 po hřebeni], hvezda [index stěny, 0–1, výška],
text, odkaz, drobne, ukazka (jméno v adrese ?jméno=1)."""
from __future__ import annotations

import json
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    if raw.get('enabled', True) is False: return False
    import shapely
    from nastroje import postavicky_spolecne as ps
    cam, half, out = ctx['cam'], float(ctx['cam']['half']), []
    for s in raw.get('stavby') or []:
        P = [((lo - cam['lon0']) * cam['kx'], (la - cam['lat0']) * cam['ky']) for la, lo in s['pudorys']]
        g = shapely.Polygon(P)
        if not g.is_valid or len(P) < 3 or 'zanikl' not in s['nazev'].lower():
            raise ValueError(f'zanikle: {s["nazev"]}: vadný půdorys nebo v názvu chybí „zaniklý“')
        if not g.exterior.is_ccw: raise ValueError(f'zanikle: {s["nazev"]}: půdorys má jít proti směru hodin')
        if not any(abs(g.centroid.x - q['cx']) <= half and abs(g.centroid.y - q['cy']) <= half for q in cam['grounds']):
            print(f'zanikle: {s["nazev"]} leží mimo mapu'); continue
        d = {k: s[k] for k in ('nazev', 'okap', 'hreben', 'strecha', 'okna', 'kominy', 'hvezda', 'text', 'odkaz', 'drobne', 'ukazka') if k in s}
        if d.get('strecha', 'plocha') != 'plocha' and len(P) != 4: d['strecha'] = 'plocha'
        T = ps.stromy_pred([(g.centroid.x, g.centroid.y), *P], 50)
        out.append({**d, 'p': [[round(x, 1), round(y, 1)] for x, y in P], 'stromy': ps.zapis_stromy(ctx, f'stromy_{len(out)}', T)})
        print(f'zanikle: {s["nazev"]}, {g.area:.0f} m², {len(T)} stromů před stavbou')
    return {'stavby': out} if out else False
