"""Postavičky: stanoviště fotografa (nastroje/stanoviste.py), trasy kočáru a veterána, data opičky a zaniklých staveb, místo vodníka a táboráku, průvodce."""
import importlib.util
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import shapely  # noqa: E402

from nastroje import postavicky_spolecne as ps, stanoviste  # noqa: E402

TAJNE = 'TAJNY-KLIC-123'


def data(i):
    f = ROOT / f'assets/doplnky/{i}.json'
    return json.loads(f.read_text(encoding='utf-8')) if f.is_file() else None


def odpoved():
    karta = lambda i, **k: {'id': i, 'catalogId': f'CAT{i}XYZ', 'title': f'Karta {i}', 'year': 1910, 'imageBlocked': False, 'poznamka': 'soukromá', **k}
    return {'mapyCzApiKey': TAJNE, 'cards': [karta('1'), karta('2', imageBlocked=True), karta('3', yearApprox=True), *[karta(str(i)) for i in range(10, 18)]],
            'stations': [{'name': 'Náves', 'lat': 49.9, 'lng': 14.58, 'cone': {'bearing': 370}, 'cardIds': ['1', '2', '3']},
                         {'name': 'Bez směru', 'lat': 49.9, 'lng': 14.59, 'cone': None, 'cardIds': ['1']},
                         {'name': 'Jen skrytá', 'lat': 49.91, 'lng': 14.58, 'cone': {'bearing': 5}, 'cardIds': ['2']},
                         {'name': 'Hodně', 'lat': 49.92, 'lng': 14.58, 'cone': {'bearing': 5}, 'cardIds': [str(i) for i in range(10, 18)]}],
            'singles': [{'label': 'Sám', 'lat': 49.93, 'lng': 14.58, 'cone': {'bearing': 90}, 'cardId': '1'}]}


class Stanoviste(unittest.TestCase):
    def test_vyber(self):
        """projdou jen místa se směrem a zobrazitelnou pohlednicí, nejvýš 5 pohlednic"""
        m = stanoviste.vyber(odpoved())
        self.assertEqual([q['nazev'] for q in m], ['Náves', 'Hodně', 'Sám'])
        self.assertEqual(m[0]['smer'], 10.0)
        self.assertEqual([p['cislo'] for p in m[0]['pohlednice']], ['CAT1XYZ', 'CAT3XYZ'])
        self.assertTrue(m[0]['pohlednice'][1]['asi']); self.assertNotIn('asi', m[0]['pohlednice'][0])
        self.assertEqual(len(m[1]['pohlednice']), 5)

    def test_nic_navic(self):
        """klíč map ani jiná pole odpovědi se do výstupu nedostanou"""
        txt = json.dumps(stanoviste.vyber(odpoved()), ensure_ascii=False)
        for s in ('mapyCzApiKey', TAJNE, 'imageBlocked', 'soukromá'): self.assertNotIn(s, txt)
        for q in stanoviste.vyber(odpoved()):
            self.assertEqual(set(q), {'nazev', 'lat', 'lon', 'smer', 'pohlednice'})
            for p in q['pohlednice']: self.assertLessEqual(set(p), {'cislo', 'nazev', 'rok', 'asi'})

    def test_adresa(self):
        with self.assertRaises(SystemExit): stanoviste.stahni('https://example.com', 'kamenice')

    def test_duvod(self):
        """mimo mapu, v domě, ve vodě, zakryté domem na straně kamery; volné místo projde"""
        dum, voda, u = [(shapely.box(0, 0, 10, 10), 8.0)], shapely.box(50, 0, 80, 20), lambda x, y: x < 1000
        d = lambda x, y: stanoviste.duvod(x, y, dum, [], voda, u)
        self.assertEqual([d(2000, 0), d(5, 5), d(60, 5), d(11.5, 11.5)], ['mimo mapu', 'v domě', 've vodě', 'zakryté'])
        self.assertIsNone(d(-5, -5))

    def test_soubor(self):
        d = data('fotograf')
        if d is None: self.skipTest('bez assets/doplnky/fotograf.json')
        txt = json.dumps(d)
        self.assertNotRegex(txt, re.compile('apikey|convex|imageBlocked', re.I)); self.assertGreater(len(d['stanoviste']), 5)
        for s in d['stanoviste']:
            self.assertLessEqual(set(s), {'nazev', 'lat', 'lon', 'smer', 'pohlednice'}); self.assertTrue(1 <= len(s['pohlednice']) <= 5)

    def test_ustup(self):
        """z vozovky a od zaparkovaného auta ustoupí o pár metrů, volné místo se nemění, z náměstí plného aut se nehne"""
        S = [(shapely.LineString([(-50, 0), (50, 0)]), 3.0)]
        x, y = ps.ustup((0, 1), S, [], [])
        self.assertTrue(3.7 < y < 5 and abs(x) < 2)
        self.assertEqual(ps.ustup((0, 10), S, [], []), (0, 10))
        self.assertGreater(abs(ps.ustup((0, 10), S, [(0, 10)], [])[1] - 10) + abs(ps.ustup((0, 10), S, [(0, 10)], [])[0]), 3)
        self.assertEqual(ps.ustup((0, 0), [(shapely.LineString([(-50, 0), (50, 0)]), 40.0)], [], []), (0, 0))


class Graf:
    """náhrada road_route.Graph: silnice po ose x s uzly po 10 m"""
    fails = 0

    def path(self, body):
        line, d = [body[0]], [0.0]
        for a, b in zip(body, body[1:]):
            n = max(1, round(abs(b[0] - a[0]) / 10))
            line += [(a[0] + (b[0] - a[0]) * i / n, 0.0) for i in range(1, n + 1)]
            d.append(d[-1] + abs(b[0] - a[0]))
        return line, d


class Trasy(unittest.TestCase):
    def test_okruh(self):
        """okruh se vrací na začátek, zastávky leží na trase ve správné vzdálenosti"""
        o = ps.trasa(Graf(), [(0.0, 0.0), (100.0, 0.0), (250.0, 0.0)])
        L = shapely.LineString(o['trasa'])
        self.assertEqual(len(o['zast']), 3)
        for z, x in zip(o['zast'], (0, 100, 250)): self.assertLess(abs(L.interpolate(z).x - x), 10.1)
        self.assertLess(shapely.Point(o['trasa'][0]).distance(shapely.Point(o['trasa'][-1])), 10.1)

    def test_data_mapy(self):
        """postavená mapa: kočár ani veterán nejedou přes dům"""
        f = ROOT / 'site/overlay.json'
        if not f.is_file() or not (ROOT / 'build/scene.json').is_file(): self.skipTest('mapa není postavená')
        P = json.loads(f.read_text(encoding='utf-8')).get('doplnky', {}); vl = ps.vlacek()
        import geo
        B = vl.budovy_xy(ROOT, lambda la, lo: geo.to_local(lo, la))
        for i in ('kocar', 'veteran'):
            if i in P: self.assertEqual(vl.pres_budovy(P[i]['data']['trasa'], B), [], i)


def hook(i):
    spec = importlib.util.spec_from_file_location(f'{i}_hook', ROOT / f'doplnky/{i}/overlay_hook.py')
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


class Mista(unittest.TestCase):
    def test_vodnik(self):
        """kámen musí stát na břehu a skok končit ve vodě"""
        h, V = hook('vodnik'), [shapely.box(0, 0, 50, 50)]
        self.assertIsNone(h.u_vody((50.5, 20), 180, V))
        self.assertIn('není voda', h.u_vody((50.5, 20), 0, V)); self.assertIn('na břehu', h.u_vody((25, 25), 180, V))

    def test_taborak(self):
        h, S, B = hook('taborak'), [(shapely.LineString([(-50, 0), (50, 0)]), 3.0)], [shapely.box(0, 20, 10, 30)]
        d = lambda p, T=(): h.chyba_mista(p, (5, 15), S, B, T)
        self.assertIsNone(d((-5, 12)))
        for p, T, s in (((5, 50), (), '30 m'), ((5, 5), (), 'silnici'), ((5, 18), (), 'zdi'), ((-5, 12), [[-5, 13, 0, 8]], 'stromem')): self.assertIn(s, d(p, T))

    def test_pruvodce(self):
        """položka dvakrát nebo bez názvu zastaví stavbu"""
        import tempfile
        h = hook('pruvodce')
        with tempfile.TemporaryDirectory() as td:
            f = Path(td) / 'p.json'
            for P, ok in (([{'id': 'a', 'nazev': 'A'}], 1), ([{'id': 'a', 'nazev': 'A'}, {'id': ['a', 'b'], 'nazev': 'B'}], 0), ([{'id': 'a'}], 0)):
                f.write_text(json.dumps({'oddily': [{'nazev': 'O', 'polozky': P}]}), encoding='utf-8')
                if ok: self.assertTrue(h.build_overlay({'data_file': f}))
                else:
                    with self.assertRaises(ValueError): h.build_overlay({'data_file': f})


class Data(unittest.TestCase):
    def test_opicka_napovedy(self):
        d = data('opicka')
        if d is None: self.skipTest('bez assets/doplnky/opicka.json')
        for s in d['stavby']:
            self.assertTrue(s.get('cast') and s.get('druh'), s['nazev']); self.assertNotIn(s['nazev'].lower(), s['druh'].lower())

    def test_opicka(self):
        d = data('opicka')
        if d is None: self.skipTest('bez assets/doplnky/opicka.json')
        for s in d['stavby']:
            self.assertNotRegex(s['nazev'].lower(), 'hrobka|hřbitov|kostel|kaple|zanikl'); self.assertGreater(s['h'], 2)
        self.assertGreaterEqual(len({s['nazev'] for s in d['stavby']}), 5)

    def test_zanikle(self):
        """každá stavba je označená jako zaniklá, půdorys jde proti směru hodin a odkazy vedou jen na https"""
        d = data('zanikle')
        if d is None: self.skipTest('bez assets/doplnky/zanikle.json')
        for s in d['stavby']:
            self.assertIn('zanikl', s['nazev']); self.assertTrue(shapely.Polygon([(lo, la) for la, lo in s['pudorys']]).exterior.is_ccw)
            self.assertGreater(s['hreben'], s['okap'])
            if 'odkaz' in s: self.assertTrue(s['odkaz']['url'].startswith('https://'))

    def test_zanikle_bez_oznaceni_neprojde(self):
        spec = importlib.util.spec_from_file_location('zanikle_hook', ROOT / 'doplnky/zanikle/overlay_hook.py')
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        import tempfile
        with tempfile.TemporaryDirectory() as td:
            f = Path(td) / 'zanikle.json'; f.write_text(json.dumps({'stavby': [{'nazev': 'Hostinec', 'pudorys': [[0, 0], [0, 1], [1, 1], [1, 0]], 'okap': 5, 'hreben': 8}]}), encoding='utf-8')
            cam = {'lon0': 0, 'lat0': 0, 'kx': 10, 'ky': 10, 'half': 100, 'grounds': [{'cx': 0, 'cy': 0}]}
            with self.assertRaises(ValueError): m.build_overlay({'cam': cam, 'data_file': f, 'site_dir': td, 'plugin_id': 'zanikle'})


if __name__ == '__main__':
    unittest.main()
