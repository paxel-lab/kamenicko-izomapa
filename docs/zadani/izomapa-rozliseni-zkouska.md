# Izomapa Kamenice – zkouška detailního rozlišení (zadání pro Claude Code)

Stav k 31. 12. 2026. Zadání je úplné samo o sobě. Běží **lokálně na Pavlově notebooku** ve složce
`Documents\Vibecoding\Mapovna.app\izomapa-v2`. **Spouští se až po dokončení a sloučení zadání `izomapa-pruvodce`** (vodník, táborák, průvodce);
když sloučené není nebo ve složce běží jiná práce, zastav se a řekni to.

**Cíl:** ukázat Pavlovi vedle sebe, jak by jeho stavby vypadaly v detailním rozlišení (0,1 m/px) proti dnešnímu základnímu (0,2 m/px),
a změřit, co by přechod stál. **Nic se nezveřejňuje, celá mapa se nepřekresluje.**

## Pravidla

- Neměň `mesto.json` (`rozliseni`), `site/`, `build/c*/otisk_renderu` ani sdílený kód. Nespouštěj `postav.sh`, `render_par.sh`, `dzi.py`,
  `stavba_kamenice.sh` ani `nahrat.sh`.
- Kresli jen jednotlivé dlaždice do `build/zkouska_rozliseni/`: `node render.mjs dir=<scéna čtverce> out=build/zkouska_rozliseni/<…> mpp=0.1 season=… alpha=1 "tiles=…"`
  a totéž s `mpp=0.2`. Čísla dlaždic se u obou rozlišení liší. Scény čtverců ber hotové z `build/`; když chybí nebo neodpovídají dnešní živé mapě, řekni to.
- Po jednom renderu, nejdřív zkontroluj volnou paměť (pod 10 GB požádej o zavření programů).
- Aby bylo srovnání poctivé, použij stejnou paletu a kompresi, jakou dlaždice dostanou na webu (postup v `dzi.py`), ne surový render.

## Co vykreslit

Léto ve dne: zámek Kamenice, zámek Štiřín, kostel sv. Martina, skautská klubovna, Opičárna, nákupní středisko Nová Hospoda, jeden obyčejný rodinný dům
bez vlastního modelu a kus lesa s cestou. Navíc zámek Kamenice v zimě a v noci (`mode=lights` složený jako v prohlížeči).

## Přehled `build/zkouska_rozliseni/index.html` (otevře se dvojklikem, bez internetu)

1. Každé místo dvakrát vedle sebe, stejný výřez a stejná velikost na obrazovce: **při největším přiblížení** (s posuvným předělem)
   a **při běžném přiblížení**, kde se rozdíl nečeká. Základní zvětšuj stejně, jako to dělá živá mapa, nerozmazávej ho uměle.
2. U zámku Kamenice zkus i mobilní výřez 390 px.
3. **U každého vlastního modelu** krátce: co je v detailu vidět navíc a co na modelu chybí nebo vypadá hrubě (seznam úprav modelů,
   seřazený podle přínosu). Modely neupravuj.
4. **Změřené náklady** a z nich odhad pro celou mapu: čas renderu, velikost webu (dnešní `site/tiles` × poměr změřený na zkušebních dlaždicích, ne jen
   tabulkový odhad 2,7×), špička paměti, místo na disku, doba nahrání.
5. **Limit požadavků v Cloudflare** (`izomapa-rate-limit`, dnes 300 požadavků za 10 s z jedné IP, pak blokace 10 s): z živé mapy změř v prohlížeči,
   kolik požadavků na `izo.mapovna.app` udělá jeden návštěvník za nejrušnějších 10 s (otevření, rychlé přiblížení, přejezd na jiné místo; prázdná mezipaměť).
   Pro detailní rozlišení počet dopočítej podle velikosti dlaždic a přibylé úrovně přiblížení a napiš, že jde o odhad. Vyjde z toho, kolik lidí
   na jedné wifi (např. školní třída, 25 zařízení) se do limitu vejde, a navrhni novou hodnotu. Zátěžový test živé mapy nedělej.
   **Pravidlo v Cloudflare neměň**, Pavel ho zvedne až při přechodu na detailní rozlišení.
6. Doporučení ano / ne a pořadí kroků, kdyby Pavel souhlasil: úpravy modelů → ostatní čekající úpravy budov → jedno překreslení → kontrola → zvednutí limitu v Cloudflare → zveřejnění.

## Konec

Pavlovi dej odkaz na přehled a 3 nejvýmluvnější dvojice snímků. Zeptej se jen: „Líbí se ti detailní rozlišení natolik, aby se kvůli němu překreslila
celá mapa?“ Další krok nezačínej, zadání na něj vznikne zvlášť. Zkušební soubory jsou v `build/`, do gitu nepatří. PR se nezakládá.
