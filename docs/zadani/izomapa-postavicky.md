# Izomapa Kamenice – pohyblivé postavičky a zajímavosti (zadání pro Claude Code)

Stav k 31. 12. 2026, vychází z `main` 45a39be. Zadání je úplné samo o sobě. Běží **lokálně na Pavlově notebooku**
ve složce `Documents\Vibecoding\Mapovna.app\izomapa-v2` (jen tam jsou stažená data mapy). Tento soubor je dočasný:
před otevřením PR ho z větve smaž.

**Cíl:** oživit mapu drobnostmi pro pobavení a zajímavost: baronův kočár, fotograf se stativem, opička na útěku,
ptáci a rybáři, zaniklý hostinec Hvězda jako průhledná stavba s veteránem. **Čtverce se nepřekreslují.** Všechno se kreslí v prohlížeči přes hotové dlaždice.

## 0. Jak pracovat

- Projdi P0 → P6 v kuse. Vratné volby rozhodni sám a zapiš je do popisu PR. Pavel potvrzuje najednou až na konci (oddíl 4).
- Zastav se dřív jen tehdy, když: složka má necommitnuté změny, chybí přihlášení, něco by stálo peníze, nebo by byl
  potřeba nový render dlaždic.
- Když jeden doplněk nejde dokončit, dodělej ostatní a v PR napiš proč.
- Začátek: v `izomapa-v2` ověř `git status`, `git fetch origin`, přepni na `claude/izomapa-postavicky`. Nový worktree
  nezakládej, neměl by data. Složek `izomapa` a `izomapa-i5a` se nedotýkej.
- `CLAUDE.md` platí. Python z `.venv/Scripts/python`, vždy `PYTHONUTF8=1`.

## 1. Závazná pravidla

1. **Žádný render.** Nespouštěj `postav.sh`, `render*.sh`, `stavba_kamenice.sh`. Stačí `overlay.py` a `build_html.py`.
   Na konci dolož porovnáním, že se `site/tiles` nezměnily.
2. **Hostinec Hvězda (Olešovice čp. 7) už nestojí, byl zbourán.** Nikde ho neukazuj jako dnešní stavbu. Jediná výjimka
   je průhledná připomínka z P6, vždy s označením „zaniklý“. Zámeček Hvězda je jiný objekt, nezaměňuj je.
3. **Mapa ukazuje dnešek.** Historické postavy musí být označené jako ilustrační (okénko po kliknutí i popis mapy).
4. **Nic si nevymýšlej.** Do textů jen údaje z tohoto zadání. Hlavně netvrď, že v Opičárně žily opice, ani čím a kudy
   baron skutečně jezdil: není to doložené.
5. U hrobky a na hřbitovech žádné žertovné postavičky.
6. Kód města patří do vlastních složek `doplnky/<id>/` a `assets/doplnky/`. Do `web/js/`, `prep.py` a `render.html` nesahej.
7. Repozitář je veřejný: žádné klíče, žádné obrázky pohlednic, žádná neveřejná data sbírky.
8. Všichni návštěvníci vidí totéž: poloha a los jen z pražského času a data, ne z `Math.random()`.
9. Výkon: při oddálení nic nekreslit ani nepočítat; rozpočet +2 ms JS na snímek za všechny nové doplňky dohromady.

## 2. Co už v kódu je (převezmi, nepiš znovu)

| Potřeba | Vzor |
|---|---|
| jízda po silnicích přes zastávky podle času | `doplnky/vlacek` (`overlay_hook.py`: `postav`, `pres_budovy`; `vlacek.js`: `at`, `sNow`) |
| kresba z kvádrů, zvíře s klusem ve 4 fázích, saně | `doplnky/santa/santa.js` (`K`, `kresba`, `sob`, `sane`) |
| zakrytí domy a stromy | `Izomapa.drawOccluded`, `Izomapa.occluded`, `Izomapa.zakryto` |
| postava chodce | `Izomapa.drawPerson` |
| výška střechy v bodě | `Izomapa.budova(x, y)` (jen z načtených čtverců) |
| okénko po kliknutí, i na telefonu | `vlacek.js` (`onMapClick`) |
| vlastní přepínač ve Vrstvách | `doplnky/trasy_kct/trasy_kct.js` (kolem ř. 49) |
| kostra doplňku a sdílené knihovny | `priklady/doplnek_vzor/README.md` |

Stromy u cest a zakrytí ověř v prohlížeči. Objemná data (stromy) dávej po čtvercích jako `doplnky/pole`, ne do `overlay.json`.

## 3. Postup

### P0 – Zaniklý hostinec Hvězda

- V `assets/dominanty.json` přejmenuj `name` „Hostinec Hvězda“ na „Hostinec Hvězda (zaniklý)“. Položka nemá `spec`, `nazev`
  ani `typ`, takže se scéna ani popisky nezmění.
- Projdi místní `mista.json` (není v gitu) a `site/overlay*`: pokud někde vystupuje Hvězda jako dnešní dům, oprav to
  na „zaniklý“ a uveď v PR. Dům, který dnes na tom místě stojí, v mapě nech.
- Totéž zkontroluj u „Komín ve staré továrně nahoře“ (také zaniklý).

### P1 – Společný základ

Knihovna `knihovny/postavicky/postavicky.js` (`registerLib`), kterou použijí P2–P4 a P6:

- jeden přepínač ve Vrstvách **„Postavičky“**, výchozí zapnuto, vypne kočár, fotografa, opičku i veterána; vedle něj druhý přepínač **„Zaniklé stavby“** (P6), také výchozí zapnuto;
- okénko po kliknutí: nadpis, text, volitelně odkaz (`target="_blank" rel="noopener"`), drobný řádek „Ilustrační postava“;
- pražský čas a datum, los podle data, kresba z kvádrů.

Text vkládej přes `textContent`. Odkazy jen na `https://`. Do popisu mapy (`popis` v `mesto.json`) doplň, že postavičky,
ptáci a rybáři jsou ilustrační.

### P2 – Baronův kočár (`doplnky/kocar`)

- Otevřený kočár se dvěma koňmi, vpředu kočí, vzadu pán v cylindru. Oblečení zhruba kolem roku 1900. Podobu konkrétní osoby
  nenapodobuj. Měřítko jako vozidla mapy; koně klusají, na zastávce stojí.
- **V zimním zobrazení** místo kočáru saně tažené koňmi (ne Santovy červené).
- **Okruh:** zámek Kamenice (49.898284, 14.584056) → u hrobky (49.898210, 14.572169) → zámek Olešovice (49.905314, 14.589501)
  → zámek Štiřín (49.916550, 14.599168) → zpět. Body posuň na nejbližší sjízdnou silnici, ověř na ortofotu ČÚZK.
  Když k hrobce silnice nevede, zastávku vynech. Trasu nevymýšlej rovnou čarou přes pole.
- Rychlost asi 10–12 km/h, na zastávce 60 s, okruh se opakuje celý den. Jen ve dne; v dešti nejezdí. Jezdí ve všech obdobích.
- Drží se vpravo, auta ho mohou míjet (srážky neřeš).
- Klik: nadpis **„Baron Ringhoffer na projížďce“**, text: „Emanuel Ringhoffer (1848–1923) sídlil na zámku Kamenice
  a od roku 1873 byl zdejším poštmistrem.“ Odkaz „Příběh Ringhofferů“ → `https://kamenice.pohlednice.app/pribehy/ringhofferove`.
- Ukázka kdykoli (i v noci a v dešti): `?kocar=1`, mapa se na něj vystředí.

### P3 – Fotograf se stativem (`doplnky/fotograf`)

- Stojí na skutečném stanovišti, odkud vznikla pohlednice ze sbírky, a míří původním směrem. **Každý den jiné stanoviště.**
  Dřevěný přístroj na stativu, fotograf občas zaleze pod černou plachtu, asi jednou za 20 s slabě blikne blesk
  (jedno bliknutí, žádné stroboskopické efekty; při `prefers-reduced-motion` bez blesku).
- **Data:** `nastroje/stanoviste.py` je při stavbě jednou stáhne z veřejného dotazu Convexu `publicSite:mapData`
  (`POST <adresa Convexu>/api/query`, tělo `{"path": "publicSite:mapData", "args": {"slug": "kamenice"}, "format": "json"}`, bez přihlášení).
  Adresa Convexu je veřejná hodnota `NEXT_PUBLIC_CONVEX_URL` aplikace; předej ji parametrem nebo proměnnou prostředí,
  do repa ji nepiš. Prohlížeč návštěvníka se na Convex neptá.
- Dotaz vrací `stations` (`name`, `lat`, `lng`, `cone`, `cardIds`), `singles`, `cards` (`id`, `catalogId`, `title`, `year`,
  `yearApprox`, `imageBlocked`). **Odpověď obsahuje i `mapyCzApiKey`: nikam ji neukládej ani nevypisuj celou.**
- Do `assets/doplnky/fotograf.json` zapiš jen: název stanoviště, poloha, směr, a u nejvýš 5 pohlednic katalogové číslo,
  název a rok. Vynech stanoviště bez směru, mimo mapu a taková, kde by dnes stál v domě, ve vodě nebo úplně zakrytý.
  Pohlednice s `imageBlocked: true` vynech; stanoviště bez zbylé pohlednice taky.
- Klik: nadpis „Odsud se fotilo“, název stanoviště, dnešní pohlednice (název, rok; přibližný rok se slovem „asi“) a odkaz na
  vizitku `https://kamenice.pohlednice.app/p/<catalogId>` (tvar adresy ověř na jedné vizitce). Obrázek nevkládej.
- Ve dne a za každého počasí kromě deště. Ukázka: `?fotograf=1` (dnešní), `?fotograf=<číslo>` (jiné stanoviště).
- Když dotaz nejde spustit, doplněk nech hotový a vypnutý a napiš Pavlovi jeden konkrétní krok, který chybí.

### P4 – Opička na útěku (`doplnky/opicka`)

- Malá hnědá opička každý den sedí na střeše jiné stavby; občas se podrbe, zamává nebo přejde po hřebeni.
- **Jen veřejné a známé stavby**, ručně vypsané v `assets/doplnky/opicka.json` podle `assets/dominanty.json`: Opičárna, zámky Kamenice,
  Olešovice a Štiřín, obecní úřad, škola Kamenice, obě nákupní střediska, hostinec Nová Hospoda, skautská klubovna,
  rozhledny Ládví a Vlková. **Ne** soukromé domy, kostely, hrobka, hřbitov ani zaniklé stavby.
- Musí být z pohledu mapy vidět. Výšku ber z klikací vrstvy; u modelů z `pamatky/` ověř každé místo snímkem a případně
  ulož ruční bod a výšku. Které stavby nevyjdou, vynech a napiš do PR.
- Klik: nadpis „Našli jste ji!“, text „Opička utekla z Opičárny. Zítra bude na jiné střeše.“ Drobný poskok jako odměna.
- Bez ukládání čehokoli v prohlížeči. V noci spí (stočená). Ukázka: `?opicka=1`, `?opicka=<pořadí stavby>`.

### P5 – Ptáci a rybáři (hotové doplňky)

- `assets/doplnky/ptaci.json` = `{"vynechat": [[49.910128, 14.600058]]}`. Ukázku z `priklady/` **nekopíruj celou**, je v ní kolonie racků z Máchova jezera.
  Volavky jen pokud `nastroje/rakosi.py` proběhne bez potíží; jinak bez nich.
- `assets/doplnky/rybari.json` = `{"pocet": {"breh": 8, "lodky": 1, "led": 4}, "vynechat": [[49.910128, 14.600058]]}`. Pavlovi vypiš, na kterých vodách se objevili,
  ať může některou vynechat (`vynechat`).
- Vynechaný bod je koupaliště Struhařov.

### P6 – Zaniklý hostinec Hvězda a veterán (`doplnky/zanikle`, `doplnky/veteran`)

**Průhledná stavba**

- Kreslí se v prohlížeči jako „duch“ domu: průsvitné světlé stěny a střecha (krytí zhruba 35–50 %), zřetelný čárkovaný obrys,
  naznačená okna a dveře. Na první pohled musí být jasné, že to není dnešní dům. Dlaždice ani dnešní zástavba pod ní se nemění
  a zůstávají přes ni vidět. V noci slabě světélkuje obrys. Funguje ve všech ročních obdobích.
- Kresbu připrav jednou do paměti (jako `kresba` v `santa.js`), ne každý snímek. Stromy a domy před ní ji zakryjí.
- Obecný formát v `assets/doplnky/zanikle.json`: seznam staveb s názvem, půdorysem, výškou, střechou, textem a odkazem,
  aby šlo později přidat další zaniklé stavby bez nového kódu.
- **Poloha:** bod 49.905338, 14.590429 (křižovatka benešovské a štiřínské silnice) je jen orientační. Půdorys urči z archivních
  leteckých snímků nebo starší katastrální mapy ČÚZK, **ne** z Google, Apple ani Mapy.cz. Zapiš, z čeho vyšel.
- **Podoba:** podle Pavlových pohlednic hostince ve složce `fotky/hostinec-hvezda/` (do gitu nepatří). Když složka chybí,
  udělej jen jednoduchou hmotu domu podle půdorysu, nic nedomýšlej, a na konci Pavla o pohlednice požádej.
- Když dnes na místě vede silnice nebo stojí jiný dům, stavbu přesto ukaž na původním místě; v PR přilož snímek.
- Klik na stavbu (i přes dnešní dům pod ní): nadpis **„Hostinec Hvězda (zaniklý)“**, text: „Hostinec v Olešovicích čp. 7 stál
  na křižovatce do roku 1983. Jeho nájemce František Bautz ho na svých pohlednicích nazýval ‚Středisko automobilistů‘.“
  Místo „Ilustrační postava“ drobný řádek „Dnes už nestojí, podoba je přibližná“. Odkaz na
  `https://kamenice.pohlednice.app/pribehy/hostinec-hvezda` jen když stránka veřejně existuje, jinak bez odkazu.
- V hledání, popiscích ani seznamu dominant se jako dnešní místo neobjeví. Ukázka: `?hvezda=1`.

**Veterán**

- Otevřený automobil zhruba z let 1905–1914, řidič v čepici s brýlemi, spolujezdkyně v klobouku se závojem.
  Obecný tvar, bez značky a znaku. Vlastní kresba, ne upravené dnešní auto.
- Přijede po silnici od Nové Hospody (49.910602, 14.584094), u Hvězdy na 60–90 s zastaví na kraji mimo jízdní pruh, zakouří z výfuku,
  zatroubí (jen obláček „tú“, bez zvuku) a vrátí se. Jízda se opakuje asi po 15 minutách; rychlost 20–25 km/h.
- Jen ve dne, ne v dešti ani v zimním zobrazení. S kočárem se nesmí potkat na stejném místě zastávky.
- Když je vypnutá vrstva „Zaniklé stavby“, veterán jen projíždí a u Hvězdy nezastavuje.
- Klik: nadpis „Výletníci v automobilu“, text „Mířili na Hvězdu, ‚Středisko automobilistů‘.“ Ukázka: `?veteran=1`.

## 4. Kontrola a jediné schválení

1. Testy: vlastní pro trasu kočáru, los podle data (stejný den = stejný výsledek, následující den jiný), výběr stanovišť
   (P3), klik na zaniklou stavbu a to, že se do výstupu nedostane `mapyCzApiKey`. Pak `sh tests/run.sh` a `ruff check .`.
2. V prohlížeči ověř každý doplněk: zblízka, za domem a za stromem, v zimě, v noci, v dešti, vypnutý přepínač, šířka 390 px,
   vložený v `<iframe>`. Kočár projeď celý okruh (zrychleně) a zkontroluj, že nejede přes domy.
3. `node nastroje/vykon.mjs` s doplňky a bez nich.
4. Do `README.md` forku přidej krátký oddíl (co to je, ukázky `?kocar`, `?fotograf`, `?opicka`, `?hvezda`, `?veteran`, jak obnovit stanoviště).
   Smaž toto zadání, pushni a otevři PR do `main` forku (ne do upstreamu).
5. Spusť `npm run nahled`, dej Pavlovi odkazy na jednotlivé ukázky a snímky. Zkouška nahrání: `./nahrat.sh -n`, vypiš počty změn;
   dlaždice mezi nimi být nesmí.
6. Zeptej se **jednou**: „Zveřejnit postavičky na izo.mapovna.app a sloučit PR?“ (ano / ne / ano kromě…). Ať přitom potvrdí i texty okének.
   Po „ano“: `./nahrat.sh`, kontrola živé mapy, sloučení PR. Když kontrola selže, vrať předchozí `site` bez doplňků a PR neslučuj.

## 5. Mimo rozsah

Poštovní vůz, další zaniklé stavby, vodník, táborák, Rallye, „Najdeš to?“, traktory, duchové, změny v aplikaci pohlednice / Mapovna, nový render.
