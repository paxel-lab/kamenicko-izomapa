# Izomapa Kamenice – aktualizace, nové změření budov a automatická kontrola (zadání pro Claude Code)

Stav k 23. 12. 2026. Zadání je úplné samo o sobě. Běží **lokálně na Pavlově notebooku** (Windows 11, Git Bash,
integrovaná grafika Intel, 32 GB RAM). Tento soubor je dočasný: před otevřením PR ho z větve smaž.

**Cíl:** převzít novou verzi nástroje izomapa, znovu změřit budovy podle aktuálních dat ČÚZK, automaticky najít
a opravit zbylé neshody a předložit Pavlovi **jeden přehled před / po k jednomu schválení**.

## 0. Jak pracovat: co nejvíc samostatně

Projdi A1 → A2 → A3 **v kuse, bez průběžných otázek**. Volby, které jdou snadno vrátit, rozhodni sám podle tohoto
zadání a zapiš je do přehledu (oddíl „Rozhodl jsem sám“). Neptej se na postup, pořadí, názvy, rozlišení ani na
jednotlivé budovy.

**Pavel potvrzuje jen dvě věci, najednou na konci (oddíl 4):** zveřejnění nové mapy a sloučení PR do `main`.

**Dřív se zastav a zeptej jen tehdy, když:**
1. by ses musel dotknout původní složky `izomapa` nebo `izomapa-i5a` jinak než čtením,
2. chybí přihlášení, heslo nebo klíč (nikdy je nečti do výpisu ani nezapisuj do repa),
3. ruční úprava budovy z oddílu 1 po sloučení nejde zachovat,
4. stejný krok selhal třikrát a náhradní cesta z tohoto zadání nepomohla,
5. by něco stálo peníze.

Když jeden krok čeká na odpověď, dodělej mezitím všechno, co na něm nezávisí.

**Pokračování po přerušení:** průběh zapisuj do `build/aktualizace_stav.json` (krok, stav, čas, výsledek). Po novém
spuštění hotové kroky ověř podle výstupu a přeskoč. Dlouhé kroky pouštěj na pozadí s logem do `build/`.

**Na začátku** jen oznam (nečekej na odpověď): odhad času, ať je notebook v zásuvce a neuspí se. Orientačně: celý
render 6 čtverců trval v listopadu asi 10 minut, nejdelší bude stahování (povrch ČÚZK asi 60 MB na list, 16 listů)
a hledání stromů.

## 1. Výchozí stav (ověřeno 23. 12. 2026)

- Fork stojí na upstreamu `3ffc9ab` (11. 11. 2026), upstream byl při přípravě na `5eec31a` (7. 12. 2026).
- Výšky budov jsou z laseru DMP 1G z roku 2010. Povrch DMP OK je pro Kamenici z roku 2025, terén DMR 5G z 2010.
- 4 872 budov; **1 317 bez použitelného měření** (516 rodinných domů), mají výšku z OSM nebo odhad.
  Směr hřebene je změřený u 448, barva střechy z ortofota u 3 524.
- Obytné domy proti povrchu 2025 (orientačně, střed budovy): výška vedle o víc než 1 m u 35 %, o víc než 2 m u 13 %.
- Živá mapa `https://izo.mapovna.app` odpovídá složce `izomapa/site` v notebooku.

**Ruční úpravy budov = nedotknutelné.** Jsou v této větvi (převzaté z `kamenice-rucni-upravy`):

| Stavba | Kde |
|---|---|
| zámek Kamenice (barvy, valba, věž s cimbuřím) | `dominanty.json` |
| Ringhofferova hrobka (vlastní model, `zrus_budovu`) | `dominanty.json`, `custom_models.js` |
| obecní úřad + doplněná hala `urad-hala` a křídlo `urad-kridlo` | `dominanty.json`, `upresneni.json` |
| vrátnice | `dominanty.json` |
| nákupní středisko Nová Hospoda | `dominanty.json` |
| hostinec Nová Hospoda | `dominanty.json` |
| nákupní středisko Kamenice | `dominanty.json` |
| bytový dům 49.901941, 14.582632 (`c472adb7-…`) | `upresneni.json` `b` |
| přístřešek 49.910381, 14.585062 (`up-roof-0`) | `upresneni.json` `roofs`, `b` |

Podporu mají v `prep.py` (`off` u věže, `zrus_budovu`, `win` u `custom_bld`) a v `render.html` (plochá střecha věže).
Automatika nesmí jejich tvar, výšku ani barvu změnit.

## 2. Pravidla

- **Pracuj v nové složce, původní nech být.** `izomapa` má neuložené změny a je to záloha živé mapy: žádný commit,
  checkout, mazání ani render v ní.
- `CLAUDE.md` izomapy platí, kromě jeho pokynů „zeptej se uživatele“: na ty odpovídá toto zadání.
- Úpravy města jen v `assets/`. Do sdíleného kódu (`prep.py`, `render.html`, `web/`) nesahej nad rámec sloučení a
  výše uvedené podpory a načtení automatických oprav (A3); nové skripty Kamenice dej do vlastních souborů v `nastroje/`.
- `mesto.json`: beze změny rozsahu, textů, MHD, potoků a letadel. Rozlišení zůstává základní. Nové doplňky
  (rallye, ptáci, rybáři, statistika, hlášení, sypače…) nezapínej.
- Zdroje jen ČÚZK, OSM/Overture a Pavlovy fotky. Nikdy Google, Apple ani Mapy.cz.
- Do gitu ne: `fotky/`, `podklady/`, `podklady-soukrome/`, `mista.json`, stažená data, `build/`, `site/`, klíče.
  Repozitář je veřejný.
- Žádné PR, issue ani zprávy autorovi izomapy. Do `main` nic bez schválení z oddílu 4.
- Souběžně render nejvýš 2 čtverce; při méně než 10 GB volné paměti 1.

## 3. Postup

### A1 – Aktualizace

1. V `Mapovna.app/izomapa`: `git fetch --multiple origin upstream` a `git worktree add ../izomapa-v2 claude/izomapa-aktualizace`
   (větev z `origin`). Další práce jen v `Mapovna.app/izomapa-v2`. Skripty `.sh` musí mít konce řádků LF.
2. Slouč `upstream/main`. Konflikt se čeká jen ve dvou souborech, vyřeš je takto:
   - `.gitignore`: vezmi upstream, ale z pravidel vyjmi soubory Kamenice, aby šly dál commitovat: `mesto.json`, `obce/`,
     `assets/dominanty.json`, `assets/upresneni.json`, `assets/custom_models.js`, `assets/custom_prep.py`,
     `assets/oblasti.json`, `assets/auto_upresneni.json` a později schválené modely v `pamatky/`. Ověř `git check-ignore`.
   - `web/app.html`: vezmi upstream a do patičky vrať odkaz „Zdrojový kód“ na
     `https://github.com/paxel-lab/kamenicko-izomapa` (AGPL-3.0), jako je dnes. Kredit izomapy a všechny zdroje dat zůstanou.
   - Jiný konflikt: zachovej funkci obou stran.
3. Z `izomapa` **zkopíruj** (ne přesuň, ne odkaz) `data/`, `data_all/`, `data_c*/`, `fotky/`, `podklady/`, `mista.json` (když je),
   vygenerované `assets/*.json` kromě výšek a z `build/` stažené podklady `dmp/`, `orto/`, `orto04/`, `ruian/`, `zabaged/`,
   masky a `gtfs.zip`.
   **Overture nestahuj znovu** (`fetch_data.py --vse` nespouštěj): změnila by se id budov a rozbily ruční úpravy. Kdyby nová
   verze bez nových dat nešla, stáhni je a id z `upresneni.json` převeď podle polohy a překryvu půdorysů (aspoň 70 %).
4. Prostředí: `py -3.14 -m venv .venv`, pak balíčky podle `setup.sh` ručně (`setup.sh` nespouštěj, vzal by Python 3.15).
   Vždy `PYTHONUTF8=1`. Ověř import `laspy`, `lazrs` a že Chromium kreslí na grafice, ne softwarově.
5. `sh tests/run.sh`. Test, který padá i na čistém upstreamu nebo jen kvůli Windows, zapiš a pokračuj.
6. **Brána A1:** `prep.py` projde pro všech 6 čtverců a všech 9 řádků tabulky z oddílu 1 je ve scéně
   se stejným tvarem, výškou a barvou jako předtím. Commit, push.

### A2 – Nové změření a render

1. Pořadí (ověř v hlavičkách skriptů, případně uprav): `dmp_fetch.py` → `dmp_vysky.py` → `nastroje/hrebeny.py` →
   `nastroje/tvary_strech.py` → `nastroje/strechy.py` → `nastroje/povrchy.py` → `nastroje/ruian.py` → `nastroje/stromy_orto.py` →
   `nastroje/pole_cesty.py` → `nastroje/hriste.py`. Staré `assets/dmp_vysky.json` před tím odlož, jinak se krok přeskočí.
   Při výpadku služby opakuj třikrát s prodlevou; nepovinný krok pak vynech a zapiš.
2. Zkušební čtverec **`0,1`** (Nová Hospoda, bytový dům): `prep.py` + render léta. Porovnej se starými dlaždicemi a výřezy si
   opravdu prohlédni. Čeká se: méně odhadnutých výšek, ploché střechy tam, kde jsou na ortofotu, stromy na skutečných místech,
   ruční úpravy beze změny, žádné díry ani švy. **Když je to v pořádku, pokračuj bez ptaní.** Když ne, oprav příčinu; krok,
   který výsledek prokazatelně zhoršuje, vypni a zapiš.
3. Celá mapa: `./postav.sh render` se souběhem podle paměti, pak `python nastroje/plakat.py`. Pět variant, šest čtverců.
4. **Brána A2:** v logu není `CHYBA`, budov bez měření je méně než 1 317, `navody/kontrola_mapy.md` prošlá. Commit, push.

### A3 – Automatická kontrola a opravy

Nový skript **`nastroje/kontrola_kamenice.py`** (opakovatelný, bez zásahu člověka). Pro každou budovu porovná, co mapa **opravdu
kreslí** (`info_src.json` / scéna), s daty ČÚZK:

- **výška:** nakreslená proti DMP OK − DMR 5G − posun listu (jako `dmp_vysky.py`),
- **střecha:** plochá / šikmá proti změřenému tvaru,
- **zbořená:** půdorys, kde je povrch v úrovni terénu a který není ani v RÚIAN,
- **chybějící:** budova v RÚIAN bez protějšku v mapě,
- **zdvojená:** dva půdorysy přes sebe z víc než 70 %.

Půdorysy RÚIAN (CC BY 4.0, stránkovat `resultOffset`):
`https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/Prohlizeci_sluzba_nad_daty_RUIAN/MapServer/3/query`
(`outFields=kod,cisladomovni,dokonceni,pocetpodlazi`, `outSR=4326`, `f=json`). Odpověď ukládej do `build/`.

Výstup `build/kontrola/neshody.csv` seřazený podle viditelnosti (velikost neshody × plocha; sever a východ budov není vidět).
Stavbu pod korunami (velký rozptyl povrchu, vegetace) označ jako **nejistou**, nikdy ji neopravuj automaticky.

**Jisté případy oprav sám**, do samostatného `assets/auto_upresneni.json` se stejnou strukturou jako `upresneni.json`,
u každé opravy s důvodem a naměřenou hodnotou:

| Neshoda | Podmínka | Oprava |
|---|---|---|
| výška | rozdíl > 1,5 m, měření spolehlivé, bez stromů | `h` podle měření |
| plochá / šikmá | tvar určený jistě a potvrzený na ortofotu | `r` nebo `rs` |
| zbořená | povrch < 1,2 m nad terénem na 90 % půdorysu **a** není v RÚIAN **a** prázdno na ortofotu | `skryt_budovy` |
| chybějící | v RÚIAN, ≥ 25 m², povrch 2–15 m, překryv s mapou < 10 %, střecha na ortofotu | `custom_bld`, id `ruian-<kod>` |
| zdvojená | překryv > 70 %, nejde o dominantu | `skryt_budovy` menší |

Automatické opravy načti v `assets/custom_prep.py`, nebo když hook přichází pozdě, malým obecným zásahem do `prep.py`
(sloučení obou souborů hned po načtení). **`upresneni.json` a dominanty mají vždy přednost**; budovy z tabulky v oddílu 1 vynech.

**Nejisté případy:** 40 nejviditelnějších dej agentům `kontrolor-budov` (nejvýš 3 souběžně, úspornější model), porovnají render
s ortofotem podle `navody/kontrola_budov.md`. Co dva zdroje potvrdí, oprav stejně jako jisté. Zbytek dej do přehledu jako
„Potřebuju tvoje oko“, **nejvýš 10 položek**, ostatní nech jen v CSV.

Pak přerenderuj změněné čtverce a kontrolu pusť znovu. Opakuj, dokud ubývá jistých neshod, nejvýš třikrát.
Na skript napiš testy (jistý, nejistý a ručně upravený případ).

**Brána A3:** žádná jistá neshoda výšky nad 1,5 m nezbývá, ručně upravené budovy jsou beze změny, testy projdou. Commit, push.

## 4. Jediné schválení

1. Připrav `build/prehled/index.html`, otevřený jedním kliknutím, bez internetu:
   - nahoře čísla před / po (budovy bez měření, výška vedle o víc než 1 a 2 m, změřené tvary střech, počet oprav podle druhu),
   - všech 9 ručně upravených staveb před / po,
   - 20 nejviditelnějších změn: stará mapa | nová mapa | ortofoto,
   - nejvýš 10 položek „Potřebuju tvoje oko“ s doporučením,
   - „Rozhodl jsem sám“ a „Nepovedlo se“.
2. Spusť náhled celé nové mapy na `http://localhost:8000`.
3. Ověř zálohu: `rclone check` složky `izomapa/site` proti živé mapě. Zkouška `./nahrat.sh -n`, vypiš počty nových, změněných
   a mazaných souborů.
4. Smaž toto zadání z větve, doplň stav do `README.md` forku a otevři PR do `main` forku (ne do upstreamu).
5. Zeptej se **jednou**: „Zveřejnit novou mapu a sloučit PR?“ (ano / ne / ano kromě…). Uveď přímo v otázce, že se přepíše
   `izo.mapovna.app`, že se nasadí i Worker letadel, pokud se jeho kód změnil, a že jde vše vrátit.

**Po „ano“ už bez dalších otázek:** `./nahrat.sh`, Worker `letadla/` (`npx wrangler deploy`; když není přihlášený, popiš jeden
krok `npx wrangler login`), ověření živé mapy (načtení, karta budovy, hledání, roční období, noc, autobusy, letadla, stránky
`mapovna.app/izomapa` a veřejná `/aktualne`, mobilní šířka), sloučení PR. Když ověření selže, vrať starou mapu ze `izomapa/site`
(stejným `nahrat.sh` s tou složkou), PR neslučuj a napiš proč.

Složky `izomapa` a `izomapa-i5a` nech na místě. Úklid jen navrhni.

## 5. Mimo rozsah

Detailní rozlišení, nové modely památek z fotek, rozpoznávání solárních panelů, nové doplňky, změny v aplikaci
Mapovna / pohlednice, překreslování generativní AI.
