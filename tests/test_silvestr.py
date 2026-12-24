import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('silvestr_hook', ROOT / 'doplnky/silvestr/overlay_hook.py')
hook = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hook)


class Silvestr(unittest.TestCase):
    def test_jedno_misto_na_pole_s_domy_a_ne_v_dome(self):
        domy = [(x, y) for x in (20, 60, 100) for y in (20, 60, 100)] + [(1000, 1000)]
        out = hook.odpaliste(domy)
        self.assertEqual(len(out), 1, 'samota ohňostroj nemá')
        self.assertGreater(min(((out[0][0] - x) ** 2 + (out[0][1] - y) ** 2) ** 0.5 for x, y in domy), 15)

    def test_bez_souboru_se_nezapne(self):
        self.assertIs(hook.build_overlay({'data_file': Path('neni.json')}), False)


if __name__ == '__main__':
    unittest.main()
