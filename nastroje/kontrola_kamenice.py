# Automatická kontrola budov Kamenice: co mapa opravdu kreslí (build/**/scene.json) proti datům ČÚZK (povrch DMP OK minus terén
# DMR 5G, RÚIAN, ortofoto). Spouštět z kořene repa po prep.py všech čtverců:
#   python nastroje/kontrola_kamenice.py            jen kontrola -> build/kontrola/neshody.csv, souhrn.json
#   python nastroje/kontrola_kamenice.py --oprav    jisté neshody navíc zapíše do assets/auto_upresneni.json (přidává k dřívějším)
# assets/upresneni.json a dominanty mají přednost, ručně upravené stavby se vynechávají (nastroje/rucni_stavby.py).
import csv, glob, json, math, os, subprocess, sys, urllib.parse
sys.path.insert(0, '.')
import numpy as np, shapely

AUTO = 'assets/auto_upresneni.json'
VYSKA, ZEM, PREKRYV, CHYBI = 1.5, 1.2, 0.7, 0.1      # m rozdílu, m nad terénem, podíl zdvojení, podíl překryvu chybějící stavby
# prohlédnuto okem na ortofotu a vyřazeno z automatických oprav: id -> důvod (v CSV zůstává jako nejisté)
VYNECH = {'ruian-150648511': 'obrys leží zčásti na sousední velké bílé hale'}
# nejisté případy potvrzené okem na ortofotu (druhý zdroj k měření): id -> co je vidět
POTVRZENO = {
    'e5d3f7e8-4767-4d48-81c9-75734b4ed7e7': 'staveniště po demolici',
    '312764a4-04d1-46b8-86d7-0619d4494c16': 'na místě je jen betonová plocha',
    '368ecf9f-4722-4e63-a060-58e8af30f443': 'odkrytá zemina',
    '6a16210b-3f6b-497f-9184-6c266ba32d46': 'suť po demolici',
    '393e1776-9aca-4b64-9145-43f4d7a3b0d5': 'prázdná plocha',
    'ruian-152791574': 'dům do L na ortofotu',
    '87627db1-1719-4a52-bf29-3087c5d0731b': 'nízká dlouhá hala bez stromů',
    '59319bae-3ca5-4bf1-9621-9b107f8ff230': 'nízká dlouhá stavba bez stromů',
    '135e67de-4461-4919-905d-e79ebcdb94bd': 'nízký dům s valbovou střechou bez stromů'
}
URL = 'https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/Prohlizeci_sluzba_nad_daty_RUIAN/MapServer/3/query?'


# ---------------- rozhodování (bez dat, testuje tests/test_kontrola_kamenice.py) ----------------
def vyska(z):
    """z: kreslena, r (tvar), med, p90, spolehlive, stromy, rucni -> None nebo (jisté?, naměřená výška, rozdíl)"""
    if z['rucni'] or z['med'] is None: return None
    m = z['med'] if z['r'] == 'flat' else max(z['p90'], z['med'] + 1)      # prep.py: šikmá střecha má vršek v p90
    d = z['kreslena'] - m
    if abs(d) <= VYSKA: return None
    return bool(z['spolehlive'] and not z['stromy']), round(m, 1), round(d, 1)


def hreben(h):
    """nejvyšší převýšení hřebene nad okapem u domu vysokého h: zeď aspoň 2,4 m, střecha aspoň 0,8 m"""
    return round(max(0.8, h - 2.4), 1)


def strecha(z):
    """z: r, tvar (změřený nebo None), orto ('plocha' | 'sikma' | None), stromy, rucni -> None nebo (jisté?, tvar)"""
    if z['rucni'] or not z['tvar'] or (z['r'] == 'flat') == (z['tvar'] == 'flat'): return None
    return z['orto'] == ('plocha' if z['tvar'] == 'flat' else 'sikma') and not z['stromy'], z['tvar']


def zborena(z):
    """z: nizko (podíl půdorysu pod 1,2 m), ruian (podíl krytý RÚIAN), prazdno (ortofoto), stromy, rucni -> None nebo jisté?"""
    if z['rucni'] or z['nizko'] is None or z['nizko'] < 0.9: return None
    return z['ruian'] < 0.1 and z['prazdno'] and not z['stromy']


def chybejici(z):
    """z: plocha, med, prekryv (s mapou), strecha_orto, stromy -> None nebo jisté?"""
    if z['plocha'] < 25 or z['prekryv'] >= CHYBI or z['med'] is None or not 2 <= z['med'] <= 15: return None
    return z['strecha_orto'] and not z['stromy']


def sluc(auto, up):
    """automatické opravy pod ručními: upresneni.json má vždy přednost (stejné pravidlo jako prep.py)"""
    out = {**auto, **up}
    out['b'] = {k: {**auto.get('b', {}).get(k, {}), **up.get('b', {}).get(k, {})} for k in {**auto.get('b', {}), **up.get('b', {})}}
    rucni = set(up.get('b', {})) | {q['id'] for q in up.get('custom_bld', [])}
    out['skryt_budovy'] = up.get('skryt_budovy', []) + [k for k in auto.get('skryt_budovy', []) if k not in rucni and k not in up.get('skryt_budovy', [])]
    out['custom_bld'] = up.get('custom_bld', []) + [q for q in auto.get('custom_bld', []) if q['id'] not in rucni]
    return out


# ---------------- data ----------------
def nacti_ruian():
    """[(polygon lon/lat, atributy)] stavebních objektů v mapě; stránkuje resultOffset, odpovědi v build/ruian_kontrola/"""
    import geo
    D = 'build/ruian_kontrola'; os.makedirs(D, exist_ok=True)
    X0, Y0, X1, Y1 = geo.extent(geo.MARGIN); (lo0, la0), (lo1, la1) = geo.to_lonlat(X0, Y0), geo.to_lonlat(X1, Y1)
    out, od = {}, 0
    while True:
        f = f'{D}/{od}.json'
        if not os.path.exists(f):
            q = urllib.parse.urlencode({'geometry': f'{lo0},{la0},{lo1},{la1}', 'geometryType': 'esriGeometryEnvelope', 'inSR': 4326, 'outSR': 4326,
                'spatialRel': 'esriSpatialRelIntersects', 'outFields': 'kod,cisladomovni,dokonceni,pocetpodlazi,zpusobvyuzitikod',
                'orderByFields': 'objectid', 'resultOffset': od, 'resultRecordCount': 1000, 'f': 'json'})
            subprocess.run(['curl', '-sf', '--retry', '3', '--retry-delay', '10', '-m', '120', '-A', 'izomapa-kontrola/1.0', '-o', f + '.tmp', URL + q], check=True)
            j = json.load(open(f + '.tmp', encoding='utf-8'))
            if 'features' not in j: sys.exit(f'RÚIAN nevrátil data: {str(j)[:300]}')
            os.replace(f + '.tmp', f)
        F = json.load(open(f, encoding='utf-8'))['features']
        for o in F:
            g = o.get('geometry')
            if g and g.get('rings'): out[o['attributes']['kod']] = (shapely.make_valid(shapely.Polygon(g['rings'][0], g['rings'][1:])), o['attributes'])
        if not F: return list(out.values())
        od += len(F)


def nacti_mapu(koren='build'):
    """vlastní budovy všech čtverců tak, jak se kreslí: {oid: záznam s půdorysem lon/lat}; díly jedné budovy se spojí, rozhoduje největší"""
    import geo
    from nastroje import rucni_stavby as rs
    out = {}
    up = json.load(open('assets/upresneni.json', encoding='utf-8'))
    rucni = set(up['b']) | {q['id'] for q in up.get('custom_bld', [])} | {f'up-roof-{i}' for i in range(len(up.get('roofs', [])))}
    for c in sorted(geo.CHUNKS):
        s, info = rs.ctverec(koren, c); sx, sy = geo.chunk_center(c); S = {b['id']: b for b in s['buildings']}
        rucni |= {o for co in rs.STAVBY.values() if (o := rs.najdi(info, co, c, s))}
        for b in info['buildings']:
            q = S.get(b['id'])
            if not q: continue
            r = np.array(q['p'], float) + (sx, sy); p = shapely.make_valid(shapely.Polygon(np.column_stack(geo.to_lonlat(r[:, 0], r[:, 1]))))
            a = abs(shapely.Polygon(r).area); d = out.setdefault(b['oid'], {'oid': b['oid'], 'plocha': 0, 'casti': [], 'ctverec': f'{c[0]},{c[1]}', 'max': 0})
            d['casti'].append(p); d['plocha'] += a
            if a > d['max']:
                v = q['e'] - q['g'] + (q['rh'] if q['r'] != 'flat' else 0)
                d.update(max=a, r=q['r'], kreslena=round(v, 2), okap=round(q['e'] - q['g'], 2), rh=q['rh'], cls=b['cls'], nazev=b['name'], adr=b.get('addr'),
                         lat=b['lat'], lon=b['lon'], dom=bool(q.get('dn') or q.get('lm')))
    for d in out.values(): d['rucni'] = d['oid'] in rucni or d['dom']; d['poly'] = shapely.union_all(d['casti'])
    return out


class Orto:
    """ortofoto po 0,4 m (build/orto04/, stažené nastroje/strechy.py)"""
    def __init__(self):
        from nastroje import strechy
        self.s = strechy

    def pixely(self, poly_local, okraj=0.0):
        """(barvy, x, y) pixelů uvnitř polygonu v místních metrech"""
        s = self.s; p = shapely.buffer(poly_local, okraj) if okraj else poly_local
        if p.is_empty: return np.zeros((0, 3)), np.zeros(0), np.zeros(0)
        x0, y0, x1, y1 = p.bounds; c0, r0 = int((x0 - s.X0) / s.M), int((s.Y1 - y1) / s.M); c1, r1 = int((x1 - s.X0) / s.M) + 1, int((s.Y1 - y0) / s.M) + 1
        c0, r0, c1, r1 = max(c0, 0), max(r0, 0), min(c1, s.W), min(r1, s.H)
        if c1 <= c0 or r1 <= r0: return np.zeros((0, 3)), np.zeros(0), np.zeros(0)
        a = s.crop(c0, r0, c1, r1).astype(float); X, Y = np.meshgrid(s.X0 + (np.arange(c0, c1) + .5) * s.M, s.Y1 - (np.arange(r0, r1) + .5) * s.M)
        m = shapely.contains_xy(p, X, Y); return a[m], X[m], Y[m]

    @staticmethod
    def zelen(px):
        return float(((px[:, 1] > px[:, 0] + 5) & (px[:, 1] > px[:, 2] + 5)).mean()) if len(px) else 1.0

    def tvar(self, poly):
        """'sikma' = dvě různě osvětlené poloviny podél jedné z os, 'plocha' = všude stejná, None = nejde poznat (stín, zeleň, málo pixelů)"""
        px, x, y = self.pixely(poly, -0.6)
        if len(px) < 60 or self.zelen(px) > 0.15: return None
        L = px.mean(1); o = list(poly.minimum_rotated_rectangle.exterior.coords); e = np.subtract(o[1], o[0]); e = e / (np.hypot(*e) or 1)
        kontr = 0
        for n in (e, (-e[1], e[0])):
            t = (x - poly.centroid.x) * n[0] + (y - poly.centroid.y) * n[1]; a, b = L[t > .5], L[t < -.5]
            if min(len(a), len(b)) < 20: return None
            kontr = max(kontr, abs(np.median(a) - np.median(b)))
        return 'sikma' if kontr >= 14 else 'plocha' if kontr <= 6 and np.percentile(L, 80) - np.percentile(L, 20) < 30 else None

    def prazdno(self, poly):
        """na místě stavby není střecha: tráva, nebo stejný povrch jako okolí"""
        a, *_ = self.pixely(poly); b, *_ = self.pixely(shapely.difference(shapely.buffer(poly, 5), shapely.buffer(poly, 1)))
        if len(a) < 20 or len(b) < 20: return False
        return self.zelen(a) > 0.5 or float(np.abs(np.median(a, 0) - np.median(b, 0)).max()) < 12

    def strecha(self, poly):
        a, *_ = self.pixely(poly, -0.4); return len(a) >= 40 and self.zelen(a) < 0.15


def zmer(P):
    """jako _zmer, výsledek pro stejné půdorysy a posuny zůstává v build/kontrola/ (opakovaná kontrola po opravách)"""
    import hashlib, pickle
    h = hashlib.sha256(open('build/dmpok/posuny.json', 'rb').read()); [h.update(w) for w in shapely.to_wkb(P)]
    f = f'build/kontrola/mereni_{h.hexdigest()[:16]}.pkl'; os.makedirs('build/kontrola', exist_ok=True)
    if not os.path.exists(f):
        r = _zmer(P)
        with open(f + '.tmp', 'wb') as w: pickle.dump(r, w)
        os.replace(f + '.tmp', f)
    with open(f, 'rb') as r: return pickle.load(r)


class Koruny:
    """dmpok.Koruny s maskami korun uloženými v build/kontrola/koruny/ (počítat je u každé budovy znovu trvá minuty)"""
    def __init__(self):
        from nastroje import dmpok
        self.k = dmpok.Koruny(); self.pamet = {}; self.puvodni = self.k.maska; self.k.maska = self.maska; self.zelen = self.k.zelen
        os.makedirs('build/kontrola/koruny', exist_ok=True)

    def maska(self, tx, ty):
        if (tx, ty) not in self.pamet:
            f = f'build/kontrola/koruny/{tx}_{ty}.npz'
            if not os.path.exists(f):
                a = self.puvodni(tx, ty)
                if a is None: return None
                np.savez(f, a=np.packbits(a), t=a.shape)
            with np.load(f) as z: self.pamet[(tx, ty)] = (z['a'], tuple(z['t']))
        a, t = self.pamet[(tx, ty)]; return np.unpackbits(a, count=int(np.prod(t))).reshape(t).astype(bool)


def _zmer(P):
    """pro půdorysy v EPSG:5514: {index: (výšky pixelů DMP OK nad terénem opravené o posun, souřadnice pixelů)}"""
    from nastroje import dmpok
    POS = json.load(open('build/dmpok/posuny.json')); K = shapely.difference(shapely.buffer(P, 14), shapely.buffer(P, 1)); A, Z = {}, {}
    for f in sorted(glob.glob('build/dmpok/*.tif')):
        n = os.path.basename(f)[:-4]; r = dmpok.rastr(f); R, X0, Y0, px = r; ext = shapely.box(X0, Y0 - R.shape[0] * px, X0 + R.shape[1] * px, Y0)
        zem = dmpok.laz(f'build/dmr/{n}.laz'); pi, ti = shapely.STRtree(shapely.points(zem[:, :2])).query(K, predicate='contains')
        q = np.argsort(pi, kind='stable'); pi, ti = pi[q], ti[q]; u, st = np.unique(pi, return_index=True)
        for k, t in zip(u, np.split(ti, st[1:])): Z.setdefault(int(k), []).append(zem[t, 2])
        for k in shapely.STRtree(P).query(ext):
            o = dmpok.pixely(r, P[k])
            if len(o): o[:, 2] -= POS.get(n, dmpok.POSUN_VYCHOZI); A.setdefault(int(k), []).append(o)
    out = {}
    for k, a in A.items():
        if k not in Z: continue
        a = np.vstack(a); out[k] = (a[:, 2] - float(np.median(np.concatenate(Z[k]))), a)
    return out


def stat(h):
    """(medián, p90, podíl pod 1,2 m) jako dmp_vysky.py: jen pixely nad 1,5 m, když jich je aspoň pětina"""
    n = float((h < ZEM).mean()); s = h[h > 1.5] if (h > 1.5).mean() >= 0.2 else h
    return round(float(np.median(s)), 1), round(float(np.percentile(s, 90)), 1), round(n, 2)


# ---------------- kontrola ----------------
def kontrola(koren='build'):
    import geo
    from pyproj import Transformer
    from nastroje import ruian, tvary_strech as ts
    T = Transformer.from_crs(4326, 5514, always_xy=True)
    kr = lambda g: shapely.make_valid(shapely.transform(g, lambda c: np.column_stack(T.transform(c[:, 0], c[:, 1]))))
    mi = lambda g: shapely.make_valid(shapely.transform(g, lambda c: np.column_stack(geo.to_local(c[:, 0], c[:, 1]))))
    M = list(nacti_mapu(koren).values()); RU = nacti_ruian()
    DMP = json.load(open('assets/dmp_vysky.json')); VSE = json.load(open('build/dmp_vysky.json')); TV = json.load(open('assets/tvary_strech.json'))
    pm, pr = kr(np.array([d['poly'] for d in M])), kr(np.array([g for g, _ in RU])); H = zmer(np.concatenate([pm, pr])); lm, lr = mi(np.array([d['poly'] for d in M])), mi(np.array([g for g, _ in RU]))
    tr, tm = shapely.STRtree(pr), shapely.STRtree(pm); O, K, N = Orto(), Koruny(), []
    zelen = lambda k: K.zelen(H[k][1][:, :2])
    def pridej(druh, jiste, vel, d, popis, oprava, **x):
        N.append({'druh': druh, 'jiste': (bool(jiste) or d['oid'] in POTVRZENO) and d['oid'] not in VYNECH, 'skore': round(vel * d['plocha'], 1), 'velikost': vel, 'id': d['oid'], 'lat': round(d['lat'], 6), 'lon': round(d['lon'], 6),
                  'plocha': round(d['plocha']), 'ctverec': d['ctverec'], 'nazev': d.get('nazev') or ' '.join(map(str, (d.get('adr') or [])[:1])), 'popis': popis, 'oprava': oprava, **x})
    pocty = {'budov': len(M), 'bez_mereni': 0, 'nad1': 0, 'nad2': 0, 'porovnano': 0, 'tvar_zmeren': sum(d['oid'] in TV for d in M)}
    for i, d in enumerate(M):
        if d['oid'] not in DMP and not d['rucni'] and not d['oid'].startswith('ruian-'): pocty['bez_mereni'] += 1
        v = VSE.get(d['oid']); h = stat(H[i][0]) if i in H else None; ok = d['oid'] in DMP
        # výška: spolehlivé měření z dmp_vysky.py, jinak vlastní (to je vždy nejisté)
        med, p90 = DMP[d['oid']] if ok else (h[0], h[1]) if h else (None, None)
        if med is not None and ok and not d['rucni']:
            m = med if d['r'] == 'flat' else max(p90, med + 1); pocty['porovnano'] += 1; e = abs(d['kreslena'] - m); pocty['nad1'] += e > 1; pocty['nad2'] += e > 2
        strom = None; je_strom = lambda: zelen(i) if i in H else True
        q = vyska({**d, 'med': med, 'p90': p90, 'spolehlive': ok and p90 - med <= 4, 'stromy': False}) if med is None or med >= 1.5 else None
        if q:
            strom = je_strom() if q[0] and (v or [0] * 10)[9] != 'laser' else strom
            pridej('vyska', q[0] and not strom, abs(q[2]), d, f"kreslí {d['kreslena']} m, změřeno {q[1]} m (medián {med}, p90 {p90})", {'h': q[1], **({} if d['r'] == 'flat' else {'rh': hreben(q[1]), 'r': d['r']})}, tvar=d['r'], okap=d['okap'], rh=d['rh'])
        t = TV.get(d['oid']); q = strecha({**d, 'tvar': t and t[0], 'orto': None, 'stromy': False})
        if q:
            ot = O.tvar(lm[i]); q = strecha({**d, 'tvar': t[0], 'orto': ot, 'stromy': je_strom() if strom is None else strom})
            pridej('strecha', q[0], 2.0, d, f"kreslí {d['r']}, změřeno {t[0]} (sklon {t[1]}°), ortofoto {ot or 'nejisté'}", {'r': t[0]})
        if h and h[2] >= 0.9 and not d['rucni']:
            kr_ = sum(shapely.area(shapely.intersection(pm[i], pr[j])) for j in tr.query(pm[i])) / max(pm[i].area, 1)
            q = zborena({'rucni': False, 'nizko': h[2], 'ruian': kr_, 'prazdno': O.prazdno(lm[i]), 'stromy': False})
            pridej('zborena', q, d['kreslena'], d, f"povrch do {ZEM} m na {h[2]:.0%} půdorysu, RÚIAN kryje {kr_:.0%}", {'skryt': d['oid']})
        for j in tm.query(pm[i]):                                      # zdvojená: menší z dvojice
            if j == i or (pm[j].area, j) <= (pm[i].area, i) or d['rucni']: continue
            if (a := shapely.area(shapely.intersection(pm[i], pm[j])) / max(pm[i].area, 1)) > PREKRYV:
                pridej('zdvojena', d['kreslena'] <= M[j]['kreslena'] + VYSKA, d['kreslena'], d, f"{a:.0%} půdorysu leží v budově {M[j]['oid']}", {'skryt': d['oid']}); break
    X0, Y0, X1, Y1 = geo.extent(0); T_ = Transformer.from_crs(5514, 4326, always_xy=True)
    for j, (g, at) in enumerate(RU):
        k = len(M) + j; c = lr[j].centroid
        if k not in H or not (X0 < c.x < X1 and Y0 < c.y < Y1) or geo.chunk_of(c.x, c.y) not in geo.CHUNKS: continue
        ar = pr[j].area; prekr = shapely.area(shapely.intersection(pr[j], shapely.union_all(pm[tm.query(pr[j])]))) / max(ar, 1); med, p90, _ = stat(H[k][0])
        if ar < 25 or prekr >= CHYBI: continue
        q = chybejici({'plocha': ar, 'med': med, 'prekryv': prekr, 'strecha_orto': O.strecha(lr[j]), 'stromy': zelen(k) or p90 - med > 4})
        if q is None: continue
        poly = max(shapely.get_parts(g), key=lambda q_: q_.area) if g.geom_type != 'Polygon' else g; ll = poly.simplify(2e-6)
        h, xyz = H[k]; t = ts.tvar(pr[j], np.column_stack([xyz[:, :2], h]), 0.0)[0] if pr[j].geom_type == 'Polygon' else None
        r = 'flat' if ar > 650 else t or ('flat' if p90 - med < 0.6 else 'gabled'); barva = None; px, *_ = O.pixely(lr[j], -0.4); barva = O.s.roof_color(px) if len(px) >= 20 else None
        c5 = O.s.tone({'x': barva}).get('x') if barva else None
        zapis = {'id': f"ruian-{at['kod']}", 'poly': [[round(la, 7), round(lo, 7)] for lo, la in list(ll.exterior.coords)[:-1]], 'h': med if r == 'flat' else round(max(p90, med + 1), 1), 'r': r,
                 **({} if r == 'flat' else {'rh': hreben(max(p90, med + 1))}), 'cls': ruian.trida(at.get('zpusobvyuzitikod')) or 'service', **({'rc': c5} if c5 else {})}
        ch = geo.chunk_of(c.x, c.y)
        pridej('chybejici', q, zapis['h'], {'oid': zapis['id'], 'plocha': ar, 'lat': g.centroid.y, 'lon': g.centroid.x, 'ctverec': f'{ch[0]},{ch[1]}', 'nazev': None}, f"RÚIAN {at['kod']}, {ar:.0f} m², povrch {med} m (p90 {p90}), překryv s mapou {prekr:.0%}", {'custom_bld': zapis})
    N.sort(key=lambda z: -z['skore']); return N, pocty


def zapis_opravy(N):
    """jisté neshody -> assets/auto_upresneni.json; vrací počty nových oprav podle druhu"""
    A = json.load(open(AUTO, encoding='utf-8')) if os.path.exists(AUTO) else {}
    for k, v in (('b', {}), ('skryt_budovy', []), ('custom_bld', []), ('duvody', {})): A.setdefault(k, v)
    st = {}
    for z in N:
        if not z['jiste']: continue
        o, i = z['oprava'], z['id']
        if 'skryt' in o:
            if i in A['skryt_budovy']: continue
            A['skryt_budovy'].append(i)
        elif 'custom_bld' in o:
            if any(q['id'] == i for q in A['custom_bld']): continue
            A['custom_bld'].append(o['custom_bld'])
        else:
            if all(A['b'].get(i, {}).get(k) == v for k, v in o.items()): continue
            A['b'].setdefault(i, {}).update(o)
        A['duvody'].setdefault(i, []).append(f"{z['druh']}: {z['popis']}"); st[z['druh']] = st.get(z['druh'], 0) + 1
    json.dump(A, open(AUTO, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1); return st


if __name__ == '__main__':
    N, P = kontrola(); os.makedirs('build/kontrola', exist_ok=True)
    with open('build/kontrola/neshody.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f, delimiter=';'); K = ['druh', 'jiste', 'skore', 'velikost', 'id', 'lat', 'lon', 'plocha', 'ctverec', 'nazev', 'popis']; w.writerow(K)
        w.writerows([[('ano' if z[k] else 'nejistá') if k == 'jiste' else z[k] for k in K] for z in N])
    json.dump(N, open('build/kontrola/neshody.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    S = {}
    for z in N: S.setdefault(z['druh'], [0, 0])[not z['jiste']] += 1
    P['neshody'] = {k: {'jiste': a, 'nejiste': b} for k, (a, b) in S.items()}; json.dump(P, open('build/kontrola/souhrn.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(P, ensure_ascii=False, indent=1))
    if '--oprav' in sys.argv: print('opraveno:', zapis_opravy(N))
