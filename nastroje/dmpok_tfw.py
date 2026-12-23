# Snímky DMP OK od ČÚZK už nemají vedle sebe polohu (.tfw), je uložená uvnitř GeoTIFFu. dmp_vysky.py ji čeká vedle,
# proto se tu dopíše: python nastroje/dmpok_tfw.py  (po dmp_fetch.py, před dmp_vysky.py; hotové soubory nepřepisuje)
import glob, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None


def tfw(tagy):
    """šest řádků .tfw (velikost pixelu a STŘED levého horního pixelu) ze značek GeoTIFFu 33550 a 33922"""
    px, py = tagy[33550][:2]; i, j, _, x, y = tagy[33922][:5]
    geo = tagy.get(34735, ()); bod = any(geo[k] == 1025 and geo[k + 3] == 2 for k in range(4, len(geo) - 3, 4))   # 2 = souřadnice je střed pixelu
    p = 0 if bod else 0.5
    return [px, 0.0, 0.0, -py, x + (p - i) * px, y - (p - j) * py]


if __name__ == '__main__':
    n = 0
    for f in sorted(glob.glob('build/dmpok/*.tif')):
        if os.path.exists(f[:-3] + 'tfw'): continue
        with Image.open(f) as im: r = tfw(im.tag_v2)
        with open(f[:-3] + 'tfw', 'w') as w: w.write('\n'.join(f'{v:.6f}' for v in r) + '\n')
        n += 1
    print('doplněno .tfw:', n)
