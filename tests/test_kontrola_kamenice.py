# rozhodování automatické kontroly Kamenice: jistý, nejistý a ručně upravený případ každé neshody
import os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from nastroje import kontrola_kamenice as k
from nastroje.dmpok_tfw import tfw

V = {'kreslena': 9.0, 'r': 'flat', 'med': 6.0, 'p90': 6.2, 'spolehlive': True, 'stromy': False, 'rucni': False}
S = {'r': 'flat', 'tvar': 'gabled', 'orto': 'sikma', 'stromy': False, 'rucni': False}
Z = {'nizko': 0.95, 'ruian': 0.0, 'prazdno': True, 'stromy': False, 'rucni': False}
P = {'r': 'gabled', 'tvar': None, 'roviny': 0.4, 'strme': 0.1, 'lis': 0.6, 'stromy': 0.0, 'rucni': False}
C = {'plocha': 60, 'med': 4.0, 'prekryv': 0.0, 'strecha_orto': True, 'stromy': False}


class Kontrola(unittest.TestCase):
    def test_vyska(self):
        self.assertEqual(k.vyska(V), (True, 6.0, 3.0))
        self.assertFalse(k.vyska({**V, 'stromy': True})[0]); self.assertFalse(k.vyska({**V, 'spolehlive': False})[0])
        self.assertIsNone(k.vyska({**V, 'rucni': True})); self.assertIsNone(k.vyska({**V, 'kreslena': 7.5})); self.assertIsNone(k.vyska({**V, 'med': None}))
        self.assertIsNone(k.vyska({**V, 'r': 'gabled', 'p90': 8.0}))                     # šikmá se měří u hřebene

    def test_hreben(self):
        self.assertEqual(k.hreben(5.0), 2.6); self.assertEqual(k.hreben(2.5), 0.8)

    def test_strecha(self):
        self.assertEqual(k.strecha(S), (True, 'gabled')); self.assertEqual(k.strecha({**S, 'r': 'hipped', 'tvar': 'flat', 'orto': 'plocha'}), (True, 'flat'))
        self.assertFalse(k.strecha({**S, 'orto': None})[0]); self.assertFalse(k.strecha({**S, 'orto': 'plocha'})[0]); self.assertFalse(k.strecha({**S, 'stromy': True})[0])
        self.assertIsNone(k.strecha({**S, 'rucni': True})); self.assertIsNone(k.strecha({**S, 'r': 'hipped'}))   # sedlo proti valbě se neřeší

    def mrizka(self, h):
        """střecha 12 × 10 m po 0,5 m; h(x, y) -> výška"""
        x, y = (v.ravel() for v in np.meshgrid(np.arange(0, 12, .5), np.arange(0, 10, .5))); return x, y, np.broadcast_to(h(x, y), x.shape).astype(float)

    def svetlo(self, L):
        x, y = (v.ravel() for v in np.meshgrid(np.arange(-6, 6, .4), np.arange(-5, 5, .4))); return k.osvetleni(L(x, y) + np.random.default_rng(0).normal(0, 3, x.shape), x, y, (1, 0), (0, 0))

    def test_plocha_v_jedne_vysce(self):
        (r, st), l = k.roviny(*self.mrizka(lambda x, y: 4.0)), self.svetlo(lambda x, y: 150.0 + 0 * x)
        self.assertGreater(r, 0.95); self.assertEqual(k.plocha_strecha({**P, 'roviny': r, 'strme': st, 'lis': l}), (True, 'flat'))

    def test_plocha_ve_dvou_vyskach_s_panely(self):
        # jako Jílovská 1811: dvě úrovně, na jedné polovině řady tmavých panelů
        r, st = k.roviny(*self.mrizka(lambda x, y: np.where(x < 8, 5.0, 3.0))); l = self.svetlo(lambda x, y: np.where((y < 0) & ((x // 1.2) % 3 == 0), 70.0, 170.0))
        self.assertEqual(k.plocha_strecha({**P, 'roviny': r, 'strme': st, 'lis': l}), (True, 'flat'))

    def test_sedlova(self):
        r, st = k.roviny(*self.mrizka(lambda x, y: 3 + 0.7 * (5 - np.abs(y - 5)))); l = self.svetlo(lambda x, y: np.where(y < 0, 160.0, 90.0))
        self.assertLess(r, 0.15); self.assertGreater(l, k.LIS_SIKMA); self.assertIsNone(k.plocha_strecha({**P, 'roviny': r, 'strme': st, 'lis': l}))
        self.assertEqual(k.plocha_strecha({**P, 'r': 'flat', 'roviny': 0.02, 'lis': l}), (True, 'gabled'))      # opačný směr

    def test_dum_pod_stromem(self):
        x, y, h = self.mrizka(lambda x, y: 4.0); self.assertIsNone(k.roviny(x, y, h, x < 11))                   # skoro celá střecha pod korunou
        self.assertEqual(k.plocha_strecha({**P, 'stromy': 0.3}), (False, 'flat')); self.assertIsNone(k.plocha_strecha({**P, 'roviny': None}))

    def test_plocha_nejista_a_rucni(self):
        self.assertFalse(k.plocha_strecha({**P, 'strme': 0.6})[0])                     # zčásti plochá, zčásti šikmá
        self.assertFalse(k.plocha_strecha({**P, 'lis': 3.0})[0]); self.assertFalse(k.plocha_strecha({**P, 'lis': None})[0])
        self.assertIsNone(k.plocha_strecha({**P, 'rucni': True})); self.assertIsNone(k.plocha_strecha({**P, 'tvar': 'gabled'})); self.assertIsNone(k.plocha_strecha({**P, 'r': 'flat'}))

    def test_zborena(self):
        self.assertTrue(k.zborena(Z)); self.assertIsNone(k.zborena({**Z, 'rucni': True})); self.assertIsNone(k.zborena({**Z, 'nizko': 0.5}))
        for x in ({'ruian': 1.0}, {'prazdno': False}, {'stromy': True}): self.assertFalse(k.zborena({**Z, **x}))

    def test_chybejici(self):
        self.assertTrue(k.chybejici(C)); self.assertFalse(k.chybejici({**C, 'stromy': True})); self.assertFalse(k.chybejici({**C, 'strecha_orto': False}))
        for x in ({'plocha': 20}, {'prekryv': 0.3}, {'med': 0.4}, {'med': 20}): self.assertIsNone(k.chybejici({**C, **x}))

    def test_rucni_ma_prednost(self):
        s = k.sluc({'b': {'a': {'h': 5, 'r': 'flat'}, 'x': {'h': 3}}, 'skryt_budovy': ['a', 'y'], 'custom_bld': [{'id': 'r1'}, {'id': 'hala', 'h': 1}], 'duvody': {}},
                   {'b': {'a': {'h': 9}}, 'custom_bld': [{'id': 'hala', 'h': 11}], 'stada': [1]})
        self.assertEqual(s['b'], {'a': {'h': 9, 'r': 'flat'}, 'x': {'h': 3}}); self.assertEqual(s['skryt_budovy'], ['y'])
        self.assertEqual(s['custom_bld'], [{'id': 'hala', 'h': 11}, {'id': 'r1'}]); self.assertEqual(s['stada'], [1])

    def test_tfw(self):
        t = {33550: (0.5, 0.5, 0), 33922: (0, 0, 0, -730000.0, -1062000.0, 0)}
        self.assertEqual(tfw(t), [0.5, 0, 0, -0.5, -729999.75, -1062000.25]); self.assertEqual(tfw({**t, 34735: (1, 1, 0, 1, 1025, 0, 1, 2)})[4:], [-730000.0, -1062000.0])


if __name__ == '__main__': unittest.main()
