"""Fotograf (doplněk): stanoviště z assets/doplnky/fotograf.json (nastroje/stanoviste.py) po jednom do site/doplnky/fotograf/den_<k>.json
i se stromy, které ho mohou zakrýt; do overlay.json jen počet a otisk, návštěvník stáhne jen dnešní."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    S = raw.get('stanoviste') or []
    if raw.get('enabled', True) is False or not S: return False
    from nastroje import postavicky_spolecne as ps
    cam = ctx['cam']
    xy = [((s['lon'] - cam['lon0']) * cam['kx'], (s['lat'] - cam['lat0']) * cam['ky']) for s in S]
    posun = [ps.ustup(p, *o) for p, o in zip(xy, ps.okoli(xy))]       # stanoviště na dnešní vozovce nebo v autě: pár metrů stranou
    stranou = sum(p != q for p, q in zip(xy, posun)); xy = posun
    stromy = ps.stromy_pred(xy)
    cil = Path(ctx['site_dir'], 'doplnky', ctx['plugin_id']); cil.mkdir(parents=True, exist_ok=True)
    otisk = hashlib.md5()
    for k, (s, (x, y)) in enumerate(zip(S, xy)):
        T = [t for t in stromy if abs(t[0] - x) < 45 and abs(t[1] - y) < 45 and t[0] - x + t[1] - y < 6]
        out = {'nazev': s.get('nazev', ''), 'xy': [round(x, 1), round(y, 1)], 'smer': s['smer'],
               'pohlednice': [{q: p[q] for q in ('cislo', 'nazev', 'rok', 'asi') if q in p} for p in s['pohlednice']], 'stromy': T}
        txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
        otisk.update(txt.encode()); (cil / f'den_{k}.json').write_text(txt, encoding='utf-8')
    for p in cil.glob('den_*.json'):                  # zbytky po delším seznamu
        if int(p.stem[4:]) >= len(S): p.unlink()
    print(f'fotograf: {len(S)} stanovišť, {stranou} posunuto na kraj vozovky')
    return {'n': len(S), 'otisk': otisk.hexdigest()[:8], 'vizitka': raw.get('vizitka', '')}
