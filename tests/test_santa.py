import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('santa_hook', ROOT / 'doplnky/santa/overlay_hook.py')
hook = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hook)


class Santa(unittest.TestCase):
    CAM = {'lon0': 14.5, 'lat0': 49.9, 'kx': 71700.0, 'ky': 110574.0, 'half': 1150.0, 'grounds': [{'cx': 0.0, 'cy': 0.0}]}

    def test_strom_mimo_mapu_se_vynecha(self):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / 'santa.json'
            f.write_text(json.dumps({'stromy': [[49.9, 14.5], [50.5, 14.5]]}), encoding='utf-8')
            self.assertEqual(hook.build_overlay({'cam': self.CAM, 'data_file': f}), {'stromy': [[0.0, 0.0]]})

    def test_bez_souboru_se_nezapne(self):
        self.assertIs(hook.build_overlay({'cam': self.CAM, 'data_file': Path('neni.json')}), False)


if __name__ == '__main__':
    unittest.main()
