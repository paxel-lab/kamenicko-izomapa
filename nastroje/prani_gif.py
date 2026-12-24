"""Animované přáníčko: snímky z `node nastroje/prani.mjs --snimky <slug>` složí do build/prani/<slug>.gif (12,5 snímku za sekundu).

Spuštění: .venv/bin/python nastroje/prani_gif.py <slug> [šířka]
"""
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

slug, sirka = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 800
soubory = sorted(Path('build/prani', slug).glob('*.png'))
F = [Image.open(f).convert('RGB').resize((sirka, round(sirka * 630 / 1200)), Image.LANCZOS) for f in soubory]
# společná paleta, aby barvy mezi snímky neblikaly; váha = odmocnina z četnosti, jinak noční obloha vytlačí barvy stromečku a obličejů
pocty: Counter = Counter()
for i in range(6):
    pocty.update((r >> 2 << 2, g >> 2 << 2, b >> 2 << 2) for r, g, b in F[i * len(F) // 6].get_flattened_data())
body = [c for c, n in pocty.items() for _ in range(min(40, round(n ** 0.5)))]
vzorek = Image.new('RGB', (len(body), 1))
vzorek.putdata(body)
paleta = vzorek.quantize(255, method=Image.Quantize.MEDIANCUT, kmeans=3)
G = [f.quantize(palette=paleta, dither=Image.Dither.NONE) for f in F]
cil = Path('build/prani', f'{slug}.gif')
G[0].save(cil, save_all=True, append_images=G[1:], duration=80, loop=0, optimize=False, disposal=1)
print(cil, len(G), 'snímků', cil.stat().st_size // 1024, 'kB')
