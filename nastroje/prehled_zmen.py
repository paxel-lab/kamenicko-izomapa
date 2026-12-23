# Přehled před / po ke schválení: build/prehled/index.html + obrázky (bez internetu, jedním kliknutím).
#   python nastroje/prehled_zmen.py <složka build staré mapy>      po renderu a kontrola_kamenice.py
# Texty „Rozhodl jsem sám“ a „Nepovedlo se“ a doporučení bere z build/kontrola/poznamky.json, položky „tvoje oko“ z build/kontrola/oko.json.
import html, io, json, math, os, sys, urllib.request
sys.path.insert(0, '.')
import numpy as np, geo
from PIL import Image, ImageDraw
from pyproj import Transformer
from nastroje import kontrola_kamenice as kk, rucni_stavby as rs
D = 'build/prehled'; STARE = sys.argv[1] if len(sys.argv) > 1 else '../izomapa/build'
T = Transformer.from_crs(4326, 5514, always_xy=True)


def vyrez(koren, lat, lon, r, out, w=460):
    """výřez letních dlaždic kolem bodu (jako nastroje/vyrez_orto.py, jen s volitelnou složkou)"""
    x, y = (float(v) for v in geo.to_local(lon, lat)); c = geo.chunk_of(x, y); d = koren if c == (0, 0) else f'{koren}/c{c[0]}_{c[1]}'
    info = json.load(open(f'{d}/tiles_summer/info.json')); im = geo.Image2D(info); t = info['tile']; sc = scena(d); NE = sc['n'] + 2 * sc['ms']; RE = sc['half'] + sc['ms'] * sc['step']
    gi, gj = int(round((RE - (y - sc['center'][1])) / sc['step'])), int(round((x - sc['center'][0] + RE) / sc['step']))
    cx, cy, _ = im.px(x, y, sc['hext'][gi * NE + gj] if 0 <= gi < NE and 0 <= gj < NE else 0); h = r / info['mpp']; cy -= 12
    x0, y0, x1, y1 = int(cx - h * 1.25), int(cy - h), int(cx + h * 1.25), int(cy + h); can = Image.new('RGB', (x1 - x0, y1 - y0), (40, 40, 48))
    for a in range(x0 // t, x1 // t + 1):
        for b in range(y0 // t, y1 // t + 1):
            f = f'{d}/tiles_summer/{a}_{b}.png'
            if os.path.exists(f): q = Image.open(f).convert('RGBA'); can.paste(q, (a * t - x0, b * t - y0), q)
    can.resize((w, round(w * can.height / can.width)), Image.LANCZOS).save(out, quality=88)


_sc = {}
def scena(d):
    if d not in _sc: s = json.load(open(f'{d}/scene.json', encoding='utf-8')); _sc[d] = {k: s[k] for k in ('n', 'ms', 'half', 'step', 'center', 'hext')}
    return _sc[d]


def orto(lat, lon, r, out, w=368):
    if os.path.exists(out): return
    X, Y = T.transform(lon, lat)
    u = ('https://ags.cuzk.gov.cz/arcgis1/services/ORTOFOTO/MapServer/WMSServer?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=0&STYLES=&CRS=EPSG:5514'
         f'&BBOX={X-r},{Y-r},{X+r},{Y+r}&WIDTH={w}&HEIGHT={w}&FORMAT=image/jpeg')
    im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'izomapa-vyrez/1.0'}), timeout=60).read())).convert('RGB')
    g = ImageDraw.Draw(im); m = w / 2; g.ellipse((m - 7, m - 7, m + 7, m + 7), outline=(255, 40, 40), width=2); im.save(out, quality=88)


def trojice(n, lat, lon, plocha, popis, doporuceni=''):
    r = min(60, max(18, math.sqrt(plocha) * 1.3 + 8)); r = float(r)
    for k, ko in (('stara', STARE), ('nova', 'build')): vyrez(ko, lat, lon, r, f'{D}/{n}_{k}.jpg')
    try: orto(lat, lon, r, f'{D}/{n}_orto.jpg')
    except Exception as e: print('ortofoto', n, e)
    o = ''.join(f'<figure><img src="{n}_{k}.jpg" loading="lazy" alt=""><figcaption>{t}</figcaption></figure>' for k, t in (('stara', 'stará mapa'), ('nova', 'nová mapa'), ('orto', 'ortofoto')) if os.path.exists(f'{D}/{n}_{k}.jpg'))
    return f'<section><h3>{html.escape(popis)}</h3><div class="t">{o}</div>{"<p><b>Doporučuju:</b> " + html.escape(doporuceni) + "</p>" if doporuceni else ""}</section>'


def cisla(M, dmp):
    n1 = n2 = p = 0
    for d in M.values():
        if d['rucni'] or d['oid'] not in dmp: continue
        med, p90 = dmp[d['oid']]; e = abs(d['kreslena'] - (med if d['r'] == 'flat' else max(p90, med + 1))); p += 1; n1 += e > 1; n2 += e > 2
    return n1, n2, p


TVARY = {'flat': 'plochá', 'gabled': 'sedlová', 'hipped': 'valbová'}
if __name__ == '__main__':
    os.makedirs(D, exist_ok=True); nac = lambda f, v: json.load(open(f, encoding='utf-8')) if os.path.exists(f) else v
    A, B = kk.nacti_mapu(STARE), kk.nacti_mapu(); dmp, sdmp = nac('assets/dmp_vysky.json', {}), nac('build/stare/dmp_vysky.json', {}); P = nac('build/kontrola/poznamky.json', {})
    au = nac(kk.AUTO, {}); dv = au.get('duvody', {}); druhy = {}
    for v in dv.values():
        for x in v: druhy[x.split(':')[0]] = druhy.get(x.split(':')[0], 0) + 1
    tv = nac('assets/tvary_strech.json', {}); a1, a2, ap = cisla(A, dmp); b1, b2, bp = cisla(B, dmp)
    R = [('Budov v mapě', len(A), len(B)), ('Budov bez použitelného měření výšky', sum(k not in sdmp and not A[k]['rucni'] for k in A), sum(k not in dmp and not k.startswith('ruian-') and not B[k]['rucni'] for k in B)),
         (f'Výška vedle o víc než 1 m (z {bp} změřených)', a1, b1), ('Výška vedle o víc než 2 m', a2, b2), ('Budov se změřeným tvarem střechy', P.get('tvary_pred', 448), sum(k in tv for k in B))]
    nz = {'vyska': 'výška', 'strecha': 'tvar střechy', 'zborena': 'zbořená (skryta)', 'chybejici': 'chybějící (doplněna)', 'zdvojena': 'zdvojená (skryta)'}
    out = ['<h1>Izomapa Kamenice: před a po</h1><table><tr><th></th><th>před</th><th>po</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td><td><b>{c}</b></td></tr>' for a, b, c in R) + '</table>',
           '<p>Automatické opravy: ' + (', '.join(f'{nz.get(k, k)} {v}×' for k, v in sorted(druhy.items())) or 'žádné') + '.</p>', '<h2>Ručně upravené stavby (nesmí se změnit)</h2>']
    S = rs.snimek('build'); stare = nac(rs.PREDLOHA, {}); vid = set()
    for i, n in enumerate(rs.STAVBY):
        z = next(iter(S[n].values())); oid = z['oid']; stejne = not rs.rozdily(stare.get(n), S[n]); d = B.get(oid)
        if oid in vid: continue
        vid.add(oid); out.append(trojice(f'rucni{i}', d['lat'], d['lon'], d['plocha'], f"{n}: {'tvar, výška i barvy beze změny' if stejne else 'POZOR, liší se'}"))
    zm = []
    for k in set(A) | set(B):
        a, b = A.get(k), B.get(k); d = b or a
        if d['rucni']: continue
        if not a: s, t = d['plocha'] * b['kreslena'], f"doplněná budova, výška {b['kreslena']:.1f} m"
        elif not b: s, t = d['plocha'] * a['kreslena'], 'skrytá budova'
        else:
            dh = b['kreslena'] - a['kreslena']; tz = (a['r'] == 'flat') != (b['r'] == 'flat'); s = d['plocha'] * (abs(dh) + 2 * tz)
            t = f"výška {a['kreslena']:.1f} → {b['kreslena']:.1f} m" + (f", střecha {TVARY.get(a['r'], a['r'])} → {TVARY.get(b['r'], b['r'])}" if a['r'] != b['r'] else '')
        zm.append((s, k, d, t))
    zm.sort(key=lambda q: -q[0]); out.append('<h2>20 nejviditelnějších změn</h2>')
    for i, (s, k, d, t) in enumerate(zm[:20]):
        jm = d.get('nazev') or ', '.join(map(str, (d.get('adr') or [])[:1])) or 'budova'
        out.append(trojice(f'zmena{i}', d['lat'], d['lon'], d['plocha'], f"{i + 1}. {jm} ({d['plocha']:.0f} m²): {t}"))
    ok = nac('build/kontrola/oko.json', [])[:10]; out.append(f'<h2>Potřebuju tvoje oko ({len(ok)})</h2>' + ('' if ok else '<p>Nic.</p>'))
    out += [trojice(f'oko{i}', z['lat'], z['lon'], z['plocha'], f"{i + 1}. {z['popis']}", z.get('doporuceni', '')) for i, z in enumerate(ok)]
    for h, k in (('Rozhodl jsem sám', 'rozhodl'), ('Nepovedlo se', 'nepovedlo')): out.append(f'<h2>{h}</h2><ul>' + ''.join(f'<li>{html.escape(x)}</li>' for x in P.get(k, [])) + '</ul>')
    css = 'body{font:16px/1.5 system-ui,sans-serif;max-width:1340px;margin:0 auto;padding:16px;background:#fbfaf6;color:#222}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px 12px;text-align:left}.t{display:flex;flex-wrap:wrap;gap:8px}figure{margin:0}figure img{height:368px;max-width:100%;display:block}figcaption{font-size:14px;color:#555}h2{margin-top:40px;border-top:2px solid #ddd;padding-top:16px}'
    open(f'{D}/index.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Izomapa: před a po</title><style>{css}</style>{"".join(out)}</html>')
    print(json.dumps(R, ensure_ascii=False), druhy, 'změněných budov', sum(q[0] > d_ for q in zm for d_ in [q[2]['plocha'] * 0.5])); print(f'{D}/index.html')
