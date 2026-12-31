"""Průvodce (doplněk): texty a pořadí seznamu „Kdo tu žije?“ z assets/doplnky/pruvodce.json. Jen je zkontroluje a předá prohlížeči."""
from __future__ import annotations

import json
from typing import Any


def build_overlay(ctx: dict[str, Any]) -> dict[str, Any] | bool:
    f = ctx['data_file']
    if not f.is_file(): return False
    raw = json.loads(f.read_text(encoding='utf-8'))
    if raw.get('enabled', True) is False or not raw.get('oddily'): return False
    videno = set()
    for p in (p for o in raw['oddily'] for p in o['polozky']):
        ids = p['id'] if isinstance(p['id'], list) else [p['id']]
        if not p.get('nazev') or videno & set(ids): raise ValueError(f'pruvodce: položka {ids} nemá název nebo je v seznamu dvakrát')
        videno |= set(ids)
    return {k: v for k, v in raw.items() if k != 'enabled'}
