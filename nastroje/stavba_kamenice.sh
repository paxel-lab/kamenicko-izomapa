#!/bin/sh
# totéž co ./postav.sh render, jen s ručně daným počtem souběžných čtverců (na notebooku málo volné paměti):
#   sh nastroje/stavba_kamenice.sh 1
set -e
cd "$(dirname "$0")/.."
. .venv/Scripts/activate; export PYTHONUTF8=1
# výšky stromů podle povrchu 2025, hned po nastroje/stromy_orto.py (sh nastroje/stavba_kamenice.sh 1 stromy = stromy hledat znovu)
if [ "$2" = stromy ] || [ ! -f assets/stromy_orto.json ]; then python nastroje/stromy_orto.py; fi
python nastroje/stromy_vysky.py
mkdir -p site/tiles
./render_par.sh "${1:-1}"
./vanoce.sh > /dev/null
for s in summer autumn winter spring; do node render.mjs mpp=0.2 dir=build season=$s alpha=1 stromy=site/stromy > /dev/null; done
python preview.py; python overlay.py; python mhd.py; python set_status.py hotovo; python build_html.py; python compose.py summer 8; python nastroje/plakat.py
