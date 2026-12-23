import copy, datetime, io, os, sys, unittest, zipfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from nastroje.obnov_jizdni_rady import konec_platnosti, zkontroluj

DNES = datetime.date(2027, 1, 5)
RAD = {'routes': [[str(n), 3] for n in range(330, 337)], 'services': {'a': [[1] * 7, 20270105, 20270118, [], []]},
       'trips': [[0, 0, 'a', 100]] * 100, 'stops': [[0, 0, 0, 3]] * 40}


def gtfs(do, bez=()):
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w') as z:
        for n in ('routes', 'trips', 'stop_times', 'stops', 'shapes'):
            if n not in bez: z.writestr(n + '.txt', 'x\n')
        z.writestr('feed_info.txt', '\ufefffeed_start_date,feed_end_date\n20270105,%s\n' % do)
    return b.getvalue()


class Obnova(unittest.TestCase):
    def _konec(self, data):
        return konec_platnosti(io.BytesIO(data), DNES)

    def test_platnost(self):
        self.assertEqual(self._konec(gtfs('20270118')), datetime.date(2027, 1, 18))
        for d in (gtfs('20270108'), gtfs('20270118', ['trips']), b'<html>vypadek</html>', gtfs('20270118')[:-60]):
            with self.assertRaises(ValueError): self._konec(d)

    def test_obsah(self):
        self.assertEqual(zkontroluj(RAD, RAD, DNES), [])
        for uprava in (lambda m: m.update(trips=m['trips'][:20]), lambda m: m.update(stops=[]), lambda m: m.update(routes=m['routes'][:3]),
                       lambda m: m['services'].update(a=[[1] * 7, 20261110, 20261123, [], []]), lambda m: m['services']['a'][4].append(20270107)):
            m = copy.deepcopy(RAD); uprava(m); self.assertTrue(zkontroluj(m, RAD, DNES))

    def test_jedna_linka_smi_zmizet(self):
        m = copy.deepcopy(RAD); m['routes'].pop(); self.assertEqual(zkontroluj(m, RAD, DNES), [])


if __name__ == '__main__': unittest.main()
