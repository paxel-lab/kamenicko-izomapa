# rozhodování automatické kontroly Kamenice: jistý, nejistý a ručně upravený případ každé neshody
import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from nastroje import kontrola_kamenice as k
from nastroje.dmpok_tfw import tfw

V = {'kreslena': 9.0, 'r': 'flat', 'med': 6.0, 'p90': 6.2, 'spolehlive': True, 'stromy': False, 'rucni': False}
S = {'r': 'flat', 'tvar': 'gabled', 'orto': 'sikma', 'stromy': False, 'rucni': False}
Z = {'nizko': 0.95, 'ruian': 0.0, 'prazdno': True, 'stromy': False, 'rucni': False}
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
