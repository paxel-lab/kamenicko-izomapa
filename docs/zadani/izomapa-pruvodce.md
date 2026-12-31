# Izomapa Kamenice – průvodce „Kdo tu žije“, vodník a táborák (zadání pro Claude Code)

Stav k 31. 12. 2026, vychází z `main` d6d4a0c (postavičky jsou hotové). Zadání je úplné samo o sobě. Běží **lokálně na Pavlově notebooku**
ve složce `Documents\Vibecoding\Mapovna.app\izomapa-v2`. Tento soubor je dočasný: před otevřením PR ho z větve smaž.

**Cíl:** návštěvník se dozví, že v mapě něco žije, a snadno to najde. K tomu dvě nové postavičky: vodník a skauti u táboráku.

## 0. Pravidla

- Projdi G1 → G3 v kuse, Pavel potvrzuje jednou na konci. Zastav se jen při neuložených změnách ve složce, chybějícím přihlášení,
  nebo kdyby byl potřeba render. Nový worktree nezakládej (neměl by data).
- **Žádný render.** Stačí `overlay.py` a `build_html.py`. Dolož, že se `site/tiles` nezměnily.
- Do `web/js/`, `web/app.html`, `web/css/`, `prep.py` ani `render.html` nesahej: průvodce je doplněk a prvky do stránky si přidá sám.
- Použij knihovnu `knihovny/postavicky` (los, čas, kresba, okénko, přepínače, `vystred`, `ukazka`), nic z ní nepiš podruhé.
- Všichni vidí totéž (pražský čas), nic se neukládá do prohlížeče, při oddálení se nic nekreslí ani nepočítá.
- Texty jen podle tohoto zadání. Netvrď, že vodník je místní pověst, ani že v Opičárně žily opice.
- Hostinec Hvězda je zaniklý, vždy ho tak označ.

## 1. Postup

### G1 – Vodník (`doplnky/vodnik`)

- Zelený kabát s mokrým šosem, ze kterého kape, vysoký klobouk s pentlí, fajfka. Vlastní pohádková kresba, žádná známá filmová
  ani ilustrátorská postava. Sedí na hrázi **Hamerského rybníka** (u zámku Kamenice), houpe nohama, bafá, občas skočí do vody
  (šplouchnutí a kruhy) a za chvíli se vynoří.
- Místo na hrázi urči z dat mapy (`data_all/water.parquet`) a ortofota ČÚZK, ulož do `assets/doplnky/vodnik.json`. Orientačně: pohled od
  Hamerského rybníka na zámek vznikl kolem 49.9001, 14.5848. Když rybníků v okolí vychází víc a název v datech není,
  vyber podle polohy a v závěrečné otázce ukaž Pavlovi snímek s místem.
- Nesedí na rybáři, ptácích ani na silnici. Musí být z pohledu mapy vidět, ne za stromem.
- **Jen za soumraku** (večer i ráno): meze `view.night` zvol podle `applyTime` tak, aby odpovídaly „zlaté hodince“ až začátku tmy.
  V dešti ano, má rád vodu. V zimě kouká z díry v ledu.
- Klik: nadpis „Vodník“, text „Vylézá jen za soumraku. Ve dne spí na dně.“ Ukázka `?vodnik=1` kdykoli.

### G2 – Skauti u táboráku (`doplnky/taborak`)

- Na volném místě do 30 m od skautské klubovny (49.898681, 14.580174), ne na silnici, pod korunami ani na sousední zahradě: oheň
  s plápolajícím světlem a jiskrami, kolem na kládách 2 vedoucí a 4–5 dětí, jeden s kytarou, jeden opéká buřt.
- Obecné skautské oblečení (béžová košile, šátek). Bez znaku, čísla oddílu a jmen.
- **Od jara do podzimu večer a v noci**, ne v dešti. Kolem 23. h pražského času při „skutečném čase“ zůstanou jen žhavé uhlíky.
  Přes den je vidět jen ohniště. **V zimě ve dne** místo toho staví sněhuláka.
- Klik: nadpis „Skauti u táboráku“, text „Večer se u klubovny opéká a zpívá.“ V zimě „Skauti staví sněhuláka“. Ukázka `?taborak=1`, `?taborak=zima`.
- Opička může mít klubovnu jako dnešní střechu; nesmí se překrývat.

Oba doplňky patří pod přepínač „Postavičky“.

### G3 – Průvodce „Kdo tu žije“ (`doplnky/pruvodce`)

**Vstup, který nejde přehlédnout**

- Na mapě stálé tlačítko s ikonou opičky a textem **„Kdo tu žije?“**. Na počítači i na telefonu (390 px), nepřekrývá
  hledání, spodní lištu, minimapu ani okénka. Dotyková plocha aspoň 44 px.
- Po otevření mapy se u něj jednou ukáže bublina: **„V mapě to žije! Potkáte barona v kočáře, fotografa i opičku na útěku.“**
  Zmizí po 10 s, křížkem nebo prvním klepnutím do mapy. Neukazuj ji, když odkaz vede na konkrétní místo nebo ukázku.
- Stejný odkaz přidej do okna nápovědy „O mapě“ (`#helpDlg`) jako oddíl „Kdo tu žije“, hned za úvodní popis.

**Seznam**

Panel (na telefonu zdola, dá se zavřít křížkem i Escapem, ovladatelný klávesnicí) se třemi oddíly. U každé položky malá kresba
z téhož modelu, název, jedna věta, **stav právě teď** a tlačítko.

| Oddíl | Položka | Věta | Kdy |
|---|---|---|---|
| Z historie | Baronův kočár | Baron Ringhoffer objíždí zámky Kamenice, Olešovice a Štiřín. V zimě na saních. | ve dne, ne v dešti |
| Z historie | Fotograf se stativem | Stojí tam, odkud vznikla stará pohlednice. Každý den jinde. | ve dne, ne v dešti |
| Z historie | Hostinec Hvězda (zaniklý) | Průhledný dům připomíná hostinec, který už nestojí. | vždy |
| Z historie | Výletníci v automobilu | Jezdí z Nové Hospody ke Hvězdě. | ve dne, ne v zimě ani v dešti |
| Hledejte | Opička na útěku | Každý den sedí na jiné známé střeše. Najdete ji? | vždy, v noci spí |
| Hledejte | Vodník | Vylézá na hráz jen za soumraku. | soumrak |
| Kolem vody a ohně | Skauti u klubovny | Večer opékají buřty, v zimě staví sněhuláka. | podle G2 |
| Kolem vody a ohně | Rybáři a ptáci | Na rybnících, v zimě na ledu. | podle doplňků |
| Podle data | Vánoce a Silvestr | Stromečky a Santa v prosinci, ohňostroj na Silvestra. | jen v sezóně, jinak věta „Přijďte v prosinci“ |

- **Stav** počítej z téže podmínky, podle které se postava kreslí (ať se nerozejdou): „Právě je v mapě“, „Přijde za soumraku“,
  „Vyjede ve dne“, „V dešti nejezdí“. Každý doplněk k tomu do knihovny nahlásí funkce `jeTu(view)` a `kde()`.
- **Tlačítko „Ukázat“** mapu vystředí a přiblíží na postavu a panel zavře (u kočáru a automobilu na jejich okamžitou polohu).
- Když tam postava teď není: **„Přepnout a ukázat“** nastaví přes `Izomapa.setEnvironment` potřebnou dobu, počasí nebo období
  a vystředí. Vedle se objeví „Zpět na skutečný čas“, který vrátí předchozí nastavení.
- **Opička nemá „Ukázat“, ale „Napovědět“:** první klepnutí řekne část obce, druhé druh stavby, třetí ji ukáže.
  Část obce ber z dat mapy nebo ji dopiš do `opicka.json`.
- Vypnutý přepínač „Postavičky“ nebo „Zaniklé stavby“ se při „Ukázat“ zase zapne.
- Pod seznamem: „Postavičky jsou ilustrační, mapa jinak ukazuje dnešní Kamenici.“
- Seznam ať vzniká z registrace doplňků, ne natvrdo podle Kamenice: co není zapnuté, v něm není.
- Přímý odkaz `?pruvodce=1` panel rovnou otevře.

**Texty jinde**

- `mesto.json` `popis`: na konec místo dosavadní věty o postavičkách „V mapě potkáte barona v kočáře, fotografa se stativem i opičku
  na útěku; postavičky, ptáci a rybáři jsou jen ilustrační.“ Ověř, že se vejde do náhledu sdílení a není useknutá.
- `README.md`: doplň vodníka, táborák a průvodce; u veterána oprav „z první republiky“ na „z počátku 20. století“.

## 2. Kontrola a jediné schválení

1. Testy: podmínky vodníka a táboráku (den, soumrak, noc, déšť, zima), stav v průvodci souhlasí s kreslením, nápovědy opičky, vrácení
   nastavení po „Zpět na skutečný čas“. Pak `sh tests/run.sh` a `ruff check .`.
2. V prohlížeči: každé „Ukázat“ opravdu skončí na viditelné postavě, a to ve dne, v noci, v zimě i v dešti; šířka 390 px a 1440 px;
   vložené v `<iframe>`; ovládání klávesnicí; `node nastroje/vykon.mjs` s doplňky a bez nich.
3. Smaž zadání, otevři PR do `main` forku (ne do upstreamu). `npm run nahled` a odkazy na ukázky, `./nahrat.sh -n` (dlaždice nesmí být mezi změnami).
4. Zeptej se **jednou**: „Zveřejnit na izo.mapovna.app a sloučit PR?“ Přilož snímek vodníka, táboráku, tlačítka a otevřeného seznamu.
   Po „ano“: `./nahrat.sh`, kontrola živé mapy, sloučení.
   Nakonec Pavlovi připomeň, že teď může sloučit i PR s texty stránky „Kamenice aktuálně“ v repozitáři aplikace.

## 3. Mimo rozsah

Hra „Najdeš to?“, Rallye, poštovní vůz, zvuky, změny v aplikaci pohlednice / Mapovna, nový render.
