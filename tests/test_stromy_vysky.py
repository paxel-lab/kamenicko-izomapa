# výšky stromů z povrchu DMP OK (nastroje/stromy_vysky.py)
import os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from nastroje.stromy_vysky import STIHLY, vyska


class StromyVysky(unittest.TestCase):
    def test_mlady_strom_misto_stareho(self):
        self.assertEqual(vyska([7.0, 7.5, 8.0, 8.0, 8.0, 8.0], 3.5, 18.0), 8.0)

    def test_bez_mereni_zustane(self):
        self.assertEqual(vyska([], 3, 12.3), 12.3); self.assertEqual(vyska([5.0, np.nan, np.nan, np.nan, 6.0], 3, 12.3), 12.3)   # budova přes korunu = NaN

    def test_povrch_pod_2_m_je_maly_strom(self):
        for r in (1.5, 3, 6): self.assertTrue(2 <= vyska([0.3] * 9, r, 15.0) <= 3)

    def test_ulomek_velke_koruny(self):
        self.assertAlmostEqual(vyska([23.0] * 9, 1.6, 8.0), STIHLY * 1.6, 1); self.assertEqual(vyska([23.0] * 9, 4.2, 8.0), 23.0)


if __name__ == '__main__': unittest.main()
