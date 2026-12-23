"""Obnova jízdních řádů v živé mapě: stáhne GTFS dopravce, přepočítá site/mhd.json (mhd.py), zkontroluje ho a nahraje JEN tento soubor.

python nastroje/obnov_jizdni_rady.py                 stáhnout, zkontrolovat, nahrát, ověřit na živé mapě
python nastroje/obnov_jizdni_rady.py --bez-nahrani   totéž bez nahrání (zkouška; site/mhd.json zůstane původní)
python nastroje/obnov_jizdni_rady.py --zip soubor    místo stahování vzít tento GTFS

Spouští ho naplánovaná úloha Windows „Izomapa Kamenice - jizdni rady“ jednou za 14 dní (PID vydává řády na 14 dní).
Když cokoli nesedí, zůstane v mapě dosavadní jízdní řád, důvod je v build/obnova_mhd.log a na obrazovce se ukáže zpráva.
Přístupy: rclone (vzdálené úložiště izo) a ~/.config/izomapa/cloudflare.env jako u nahrat.sh; nic tajného se nevypisuje.
"""
import csv, datetime, glob, io, json, os, shutil, subprocess, sys, time, urllib.request, zipfile

KOREN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG, WEB, ZIP = 'build/obnova_mhd.log', 'site/mhd.json', 'build/gtfs.zip'
HOST, CIL = 'izo.mapovna.app', 'izo:mapovna-izomapa/mhd.json'
TICHO = {'creationflags': getattr(subprocess, 'CREATE_NO_WINDOW', 0), 'stdin': subprocess.DEVNULL}


def log(*a):
    t = time.strftime('%Y-%m-%d %H:%M:%S ') + ' '.join(map(str, a))
    if sys.stdout: print(t, flush=True)
    with open(LOG, 'a', encoding='utf-8') as f: f.write(t + '\n')


def konec_platnosti(cesta, dnes):
    """Poslední den platnosti GTFS (RRRRMMDD); ValueError, když je soubor vadný nebo řád brzy končí."""
    try:
        with zipfile.ZipFile(cesta) as z:
            if vadny := z.testzip(): raise ValueError(f'poškozený soubor {vadny}')
            for n in ('routes.txt', 'trips.txt', 'stop_times.txt', 'stops.txt', 'shapes.txt'): z.getinfo(n)
            r = next(csv.DictReader(io.TextIOWrapper(z.open('feed_info.txt'), encoding='utf-8-sig')))
    except (zipfile.BadZipFile, KeyError, StopIteration) as e: raise ValueError(f'vadný GTFS: {e!r}') from e
    do = datetime.datetime.strptime(r['feed_end_date'], '%Y%m%d').date()
    if (do - dnes).days < 7: raise ValueError(f'stažený řád platí jen do {do}')
    return do


def zkontroluj(novy, stary, dnes):
    """Chyby nového mhd.json proti dosavadnímu (prázdný seznam = v pořádku)."""
    ch, L = [], lambda m: {r[0] for r in m['routes'] if r[1] == 3}
    if chybi := L(stary) - L(novy):
        if len(chybi) > max(1, len(L(stary)) // 3): ch.append('zmizely linky ' + ', '.join(sorted(chybi)))
    if len(novy['trips']) < 0.5 * len(stary['trips']): ch.append(f"spojů jen {len(novy['trips'])} místo {len(stary['trips'])}")
    if len(novy.get('stops', [])) < 0.7 * len(stary.get('stops', [])): ch.append('chybí zastávky')
    # v každém z příštích sedmi dnů musí něco jezdit
    for k in range(7):
        d = dnes + datetime.timedelta(k); n = int(d.strftime('%Y%m%d'))
        jede = {i for i, (dny, od, do, pridat, zrusit) in novy['services'].items() if n not in zrusit and (n in pridat or (dny[d.weekday()] and od <= n <= do))}
        if not any(t[2] in jede for t in novy['trips']): ch.append(f'{d} nejede žádný spoj'); break
    return ch


def zprava(text):
    if os.name == 'nt': subprocess.run(['msg.exe', os.environ.get('USERNAME', '*'), text], check=False, capture_output=True, **TICHO)


def rclone():
    c = shutil.which('rclone') or next(iter(sorted(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Rclone*\*\rclone.exe')), reverse=True)), None)
    if not c: raise RuntimeError('rclone nenalezen')
    return c


def vycisti():
    env = dict(q.strip().split('=', 1) for q in open(os.path.expanduser('~/.config/izomapa/cloudflare.env'), encoding='utf-8') if '=' in q and not q.lstrip().startswith('#'))
    q = {k.strip(): v.strip().strip('"\'') for k, v in env.items()}
    r = urllib.request.Request(f"https://api.cloudflare.com/client/v4/zones/{q['CF_ZONE_ID']}/purge_cache", json.dumps({'hosts': [HOST]}).encode(),
                               {'Authorization': 'Bearer ' + q['CF_PURGE_TOKEN'], 'Content-Type': 'application/json'})
    if not json.load(urllib.request.urlopen(r, timeout=30)).get('success'): raise RuntimeError('mezipaměť se nevyčistila')


def main(arg):
    os.chdir(KOREN); os.makedirs('build', exist_ok=True)
    zkouska, dnes = '--bez-nahrani' in arg, datetime.date.today()
    zaloha, tmp, stary_zip = 'build/mhd_predchozi.json', ZIP + '.nove', ZIP + '.zaloha'
    puvodni = open(WEB, 'rb').read(); nahrano = False
    try:
        if '--zip' in arg: shutil.copyfile(arg[arg.index('--zip') + 1], tmp)
        else:
            url = json.load(open('mesto.json', encoding='utf-8'))['mhd']['gtfs']
            for pokus in range(3):
                if subprocess.run(['curl', '-fsSL', '-m', '300', '-o', tmp, url], **TICHO).returncode == 0: break
                time.sleep(20)
            else: raise RuntimeError('jízdní řád se nepodařilo stáhnout')
        do = konec_platnosti(tmp, dnes)
        if os.path.exists(ZIP): os.replace(ZIP, stary_zip)
        os.replace(tmp, ZIP); os.utime(ZIP)
        r = subprocess.run([os.path.join(os.path.dirname(sys.executable), 'python.exe' if os.name == 'nt' else 'python'), '-W', 'ignore', 'mhd.py'],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1'}, timeout=900, creationflags=TICHO['creationflags'])
        if r.returncode: raise RuntimeError('mhd.py: ' + (r.stderr or r.stdout)[-300:])
        nova = open(WEB, 'rb').read(); m = json.loads(nova)
        if ch := zkontroluj(m, json.loads(puvodni), dnes): raise ValueError('; '.join(ch))
        log(f"nový řád platí do {do}, linek {len(m['routes'])}, spojů {len(m['trips'])}, zastávek {len(m['stops'])}")
        if zkouska: log('zkouška, nic se nenahrává'); return 0
        open(zaloha, 'wb').write(puvodni)
        subprocess.run([rclone(), 'copyto', WEB, CIL, '--s3-no-check-bucket', '--checksum', '--header-upload', 'Cache-Control: public, max-age=600'], check=True, capture_output=True, timeout=300, **TICHO)
        nahrano = True
        vycisti(); time.sleep(5)
        zive = urllib.request.urlopen(urllib.request.Request(f'https://{HOST}/mhd.json?t={int(time.time())}', headers={'User-Agent': 'izomapa-obnova/1.0'}), timeout=60).read()
        if zive != nova: raise RuntimeError('na živé mapě je jiný soubor než nahraný')
        log('nahráno a ověřeno na živé mapě'); return 0
    except Exception as e:
        log('CHYBA:', f'{type(e).__name__}: {e}'[:500])
        if not zkouska: zprava('Izomapa: jizdni rady se nepodarilo obnovit. Napis o tom Claudovi, podrobnosti jsou v build/obnova_mhd.log.')
        return 1
    finally:
        if not nahrano:                                      # bez nahrání zůstane v počítači totéž, co je na webu
            open(WEB, 'wb').write(puvodni)
            if os.path.exists(stary_zip): os.replace(stary_zip, ZIP)
        for f in (tmp, stary_zip):
            if os.path.exists(f): os.remove(f)


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
