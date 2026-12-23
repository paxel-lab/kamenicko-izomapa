# Výšky stromů z assets/stromy_orto.json podle povrchu DMP OK (snímky 2025) místo laseru DMP 1G (Kamenice 2010): kde se staré stromy
# nahradily mladými, dával laser strom víc než dvakrát vyšší. Výška = 95. percentil (DMP OK − DMR 5G − posun listu) v koruně bez budov.
# Stromy nepřidává ani neubírá; kde DMP OK chybí, výška zůstane. Koruna v mapě má šířku ze snímku (prep.py, 8. pole stromu).
#   python nastroje/stromy_vysky.py     hned po nastroje/stromy_orto.py (sdílený nástroj se nemění); opakované spuštění nic nezkazí
# 6. číslo stromu je původní výška: podle ní prep.py nechává volnou vozovku, takže se množina stromů nezmění
# -> assets/stromy_orto.json a build/kontrola/stromy_vysky.json (souhrn: počet změn, medián před a po)
import glob, json, os, sys
sys.path.insert(0, '.')
import numpy as np
F, SOUHRN = 'assets/stromy_orto.json', 'build/kontrola/stromy_vysky.json'
PERC, NEJMIN, NEJVIC, STIHLY, MIN_PX = 95, 2.0, 40.0, 7.0, 5      # percentil, malý strom, strop, nejvyšší výška / poloměr koruny, nejméně pixelů


def vyska(dz, r, puvodni):
    """výška stromu z výšek pixelů koruny dz (m nad terénem, bez budov a bez posunu); r poloměr koruny ze snímku.
    Úzká koruna vedle vzrostlého stromu je jen úlomek jeho koruny: výška nejvýš STIHLY × r. Málo pixelů = zůstane původní. Povrch pod 2 m (řídká nebo mladá koruna, kterou DMP OK vyhladil) = malý strom 2–3 m podle koruny"""
    dz = np.asarray(dz, float); dz = dz[np.isfinite(dz)]
    if len(dz) < MIN_PX: return puvodni
    h = float(np.percentile(dz, PERC))
    return round(float(np.clip(1.4 + 0.5 * r, 2, 3)) if h < NEJMIN else min(h, NEJVIC, max(STIHLY * r, 6)), 1)


def zmer(vstup):
    """list DMP OK -> {index stromu: výšky pixelů v koruně nad terénem}"""
    f, idx, X, Y, r = vstup
    import shapely
    from PIL import Image, ImageDraw
    from scipy.spatial import cKDTree
    from nastroje import dmpok
    n = os.path.basename(f)[:-4]; R, X0, Y0, px = dmpok.rastr(f); zem = dmpok.laz(f'build/dmr/{n}.laz'); kd = cKDTree(zem[:, :2])
    po = json.load(open('build/dmpok/posuny.json')).get(n, dmpok.POSUN_VYCHOZI)
    im = Image.new('1', (R.shape[1], R.shape[0])); d = ImageDraw.Draw(im); P = budovy(); ext = shapely.box(X0, Y0 - R.shape[0] * px, X0 + R.shape[1] * px, Y0)
    for k in shapely.STRtree(P).query(ext):
        for q in shapely.get_parts(P[k]):
            if q.geom_type == 'Polygon': d.polygon([((x - X0) / px, (Y0 - y) / px) for x, y in q.exterior.coords], fill=1)
    R[np.asarray(im)] = np.nan
    vzd, kz = kd.query(np.c_[X, Y], k=4, distance_upper_bound=15); out = {}
    for i, x, y, rr, v, k in zip(idx, X, Y, np.maximum(r, 1.0), vzd, kz):
        ok = np.isfinite(v)
        if not ok.any(): continue
        z = float(np.average(zem[k[ok], 2], weights=1 / (v[ok] + 0.5)))
        c0, c1, r0, r1 = int((x - rr - X0) / px), int((x + rr - X0) / px) + 1, int((Y0 - y - rr) / px), int((Y0 - y + rr) / px) + 1
        c0, r0 = max(c0, 0), max(r0, 0); a = R[r0:r1, c0:c1]
        if not a.size: continue
        yy, xx = np.mgrid[r0:r0 + a.shape[0], c0:c0 + a.shape[1]]
        out[int(i)] = a[np.hypot(X0 + (xx + .5) * px - x, Y0 - (yy + .5) * px - y) <= rr] - z - po
    return out


def budovy():
    """půdorysy budov z dat i RÚIAN v EPSG:5514 s okapem 1 m (posun snímku a přesah střechy)"""
    import shapely, pyarrow.parquet as pq
    from pyproj import Transformer
    T = Transformer.from_crs(4326, 5514, always_xy=True)
    g = [shapely.from_wkb(w) for w in pq.read_table('data_all/building.parquet', columns=['geometry'])['geometry'].to_pylist()]
    for f in glob.glob('build/ruian_kontrola/*.json'):
        g += [shapely.Polygon(o['geometry']['rings'][0]) for o in json.load(open(f, encoding='utf-8'))['features'] if (o.get('geometry') or {}).get('rings')]
    return shapely.buffer(shapely.make_valid(shapely.transform(np.array(g), lambda c: np.column_stack(T.transform(c[:, 0], c[:, 1])))), 1.0)


def main():
    from multiprocessing import Pool
    from PIL import Image
    from pyproj import Transformer
    S = json.load(open(F, encoding='utf-8')); a = np.array([q[:5] for q in S], float).reshape(-1, 5)
    X, Y = Transformer.from_crs(4326, 5514, always_xy=True).transform(a[:, 1], a[:, 0]); prace = []
    for f in sorted(glob.glob('build/dmpok/*.tif')):
        with open(f[:-3] + 'tfw') as w: t = [float(v) for v in w]
        with Image.open(f) as im: w, h = im.size
        x0, y1 = t[4] - t[0] / 2, t[5] - t[3] / 2; k = np.nonzero((X >= x0) & (X < x0 + w * t[0]) & (Y <= y1) & (Y > y1 - h * t[0]))[0]
        if len(k): prace.append((f, k, X[k], Y[k], a[k, 4]))
    if not prace: sys.exit('chybí build/dmpok/*.tif, spusť dmp_fetch.py a dmp_vysky.py')
    D = {}
    with Pool(min(4, os.cpu_count() or 1)) as p:
        for o in p.imap_unordered(zmer, sorted(prace, key=lambda q: -len(q[1]))): D.update(o)
    pred = a[:, 2].copy(); po = pred.copy(); mereno = np.zeros(len(a), bool)
    for i, dz in D.items():
        mereno[i] = np.isfinite(dz).sum() >= MIN_PX; po[i] = vyska(dz, a[i, 4], pred[i])
    for q, h in zip(S, po): q[5:] = [q[5] if len(q) > 5 else q[2]]; q[2] = float(h)
    with open(F + '.tmp', 'w') as w: json.dump(S, w, separators=(',', ':'))
    os.replace(F + '.tmp', F); zm = np.abs(po - pred) > 0.5; os.makedirs(os.path.dirname(SOUHRN), exist_ok=True)
    s = {'stromu': len(S), 'mereno': int(mereno.sum()), 'zmeneno': int(zm.sum()), 'nizsi': int((po < pred - 0.5).sum()), 'vyssi': int((po > pred + 0.5).sum()),
         'pres_polovinu_nizsi': int((po < pred / 2).sum()), 'malych': int((mereno & (po <= 3)).sum()), 'median_pred': round(float(np.median(pred)), 1), 'median_po': round(float(np.median(po)), 1)}
    if zm.any() or not os.path.exists(SOUHRN): json.dump(s, open(SOUHRN, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(s, ensure_ascii=False))


if __name__ == '__main__': main()
