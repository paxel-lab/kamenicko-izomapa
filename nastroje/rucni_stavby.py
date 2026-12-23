# Hlídá ručně upravené stavby Kamenice: porovná jejich zápis ve scéně (tvar, výška, barvy, věže) s uloženou předlohou.
#   python nastroje/rucni_stavby.py uloz <složka build>    předloha -> build/stare/rucni.json
#   python nastroje/rucni_stavby.py                         porovná build/ s předlohou, rozdíly vypíše a skončí chybou
# Spouštět z kořene repa po prep.py všech čtverců.
import glob, json, math, os, sys
sys.path.insert(0, '.')
import geo

# název -> id budovy nebo (lat, lon) bodu; bod vezme budovu, která ho obsahuje, jinak nejbližší do 25 m
STAVBY = {
    'zámek Kamenice': (49.898284, 14.584056),
    'Ringhofferova hrobka': (49.8982096, 14.5721686),
    'obecní úřad': 'dominanta:Obecní úřad a kulturní centrum Kamenice',
    'obecní úřad – hala': 'urad-hala',
    'obecní úřad – křídlo': 'urad-kridlo',
    'vrátnice': (49.898683, 14.584478),
    'nákupní středisko Nová Hospoda': (49.91047103792415, 14.585161458630134),
    'hostinec Nová Hospoda': (49.91060248787995, 14.58409395810132),
    'nákupní středisko Kamenice': (49.9039813, 14.5859288),
    'bytový dům Nová Hospoda': 'c472adb7-97e8-4d94-9abe-38bc4cea7290',
    'přístřešek čerpací stanice': 'up-roof-0',
}
PREDLOHA = 'build/stare/rucni.json'


def ctverec(koren, c):
    d = koren if c == (0, 0) else f'{koren}/c{c[0]}_{c[1]}'
    return (json.load(open(f'{d}/{f}.json', encoding='utf-8')) for f in ('scene', 'info_src'))


def najdi(info, co, c=(0, 0), scena=None):
    """id budovy podle zápisu ve STAVBY (jen budovy čtverce), None když tu není"""
    if isinstance(co, str) and co.startswith('dominanta:'):        # podle názvu dominanty napárované ve scéně
        ids = {b.get('id') for b in scena['buildings'] if b.get('dn') == co[10:]}
        return next((b['oid'] for b in info['buildings'] if b['id'] in ids), None)
    if isinstance(co, str): return co if any(b['oid'] == co for b in info['buildings']) else None
    sx, sy = geo.chunk_center(c); x, y = geo.to_local(co[1], co[0]); x, y, nej = float(x) - sx, float(y) - sy, None   # souřadnice budov jsou od středu čtverce
    for b in info['buildings']:
        d = min(math.dist((x, y), p[:2]) for p in b['ring'])
        if geo_uvnitr(b['ring'], x, y): d = 0
        if d < 25 and (nej is None or d < nej[0]): nej = (d, b['oid'])
    return nej and nej[1]


def geo_uvnitr(r, x, y):
    c = False
    for a, b in zip(r, r[1:] + r[:1]):
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c


def snimek(koren):
    """{stavba: {čtverec: zápis}}; výšky se berou nad terénem budovy (g)"""
    out = {}
    for c in sorted(geo.CHUNKS):
        s, i = ctverec(koren, c)
        for n, co in STAVBY.items():
            oid = najdi(i, co, c, s)
            if not oid: continue
            info = [b for b in i['buildings'] if b['oid'] == oid]; ids = {b['id'] for b in info}
            out.setdefault(n, {})[f'{c[0]},{c[1]}'] = {'oid': oid, 'info': [{k: b.get(k) for k in ('name', 'h', 'roof', 'floors')} for b in info],
                                                       'scena': [{k: v for k, v in b.items() if k != 'id'} for b in s['buildings'] if b.get('id') in ids]}
    return out


def rozdily(a, b, kde=''):
    """seznam cest, kde se dva zápisy liší (čísla o víc než 0,05)"""
    if isinstance(a, dict) and isinstance(b, dict):
        return [r for k in sorted(set(a) | set(b)) for r in rozdily(a.get(k), b.get(k), f'{kde}.{k}')]
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        return [r for k, (x, y) in enumerate(zip(a, b)) for r in rozdily(x, y, f'{kde}[{k}]')]
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return [] if abs(a - b) <= 0.05 else [f'{kde}: {a} -> {b}']
    return [] if a == b else [f'{kde}: {str(a)[:90]} -> {str(b)[:90]}']


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'uloz':
        S = snimek(sys.argv[2]); os.makedirs(os.path.dirname(PREDLOHA), exist_ok=True)
        json.dump(S, open(PREDLOHA, 'w', encoding='utf-8'), ensure_ascii=False); print('uloženo', len(S), 'staveb z', len(STAVBY)); sys.exit()
    A, B = json.load(open(PREDLOHA, encoding='utf-8')), snimek('build'); st = 0
    for n in STAVBY:
        r = rozdily(A.get(n), B.get(n)) if n in A else ['chybí v předloze']
        print('OK ' if not r else 'LIŠÍ SE', n, *(['\n     ' + x for x in r[:12]])); st |= bool(r)
    sys.exit(st)
