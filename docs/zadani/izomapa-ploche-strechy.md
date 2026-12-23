# Izomapa Kamenice – balík úprav: ploché střechy, stromy a modely staveb (zadání pro Claude Code)

Stav k 23. 12. 2026. Navazuje na aktualizaci sloučenou v PR #7. Běží lokálně na Pavlově notebooku ve složce
`Mapovna.app/izomapa-v2`. Soubor je dočasný, před otevřením PR ho z větve smaž.

## Jak pracovat

- Pracuj v kuse bez průběžných otázek. Pavel potvrzuje jen **modely staveb** (P4, najednou) a na konci **zveřejnění a sloučení** (P5).
- Dřív se zeptej jen tehdy, když chybí přihlášení, nejde zachovat ruční úprava, nebo krok třikrát selhal.
- Začni kontrolou `git status`. Necommitnuté změny zachovej a zapiš. Pak `git fetch origin` a přepni na větev
  `claude/izomapa-ploche-strechy`.
- Složky `izomapa` a `izomapa-i5a` jen číst. Dosavadní ruční úpravy v `dominanty.json`,
  `upresneni.json` a `custom_models.js` se nesmí změnit; nové položky pro nové stavby přidávat smíš.
- Data znovu nestahuj, vše potřebné je v `build/` a `data*/`. Do gitu žádná data, fotky ani klíče.
- Průběh zapisuj do `build/balik_stav.json`, po přerušení pokračuj od posledního hotového kroku.

## P1 – Dvě stavby, které Pavel posoudil

**1. Hlavní 86 a 87 (49.91884, 14.58095) – v mapě je jen jižní část domu.**
Mapa kreslí čp. 87 (`32dfe01b-…`, 164 m², výška 12,9 m, valbová střecha). RÚIAN má hned u něj na severu ještě čp. 86
(kód 16267478, 195 m², tvar L, povrch 9,9 m, p90 12,5 m). Na ortofotu jde střecha souvisle přes čp. 87 i přilehlou část čp. 86.
- Doplň chybějící severní část do `assets/auto_upresneni.json` podle obrysu RÚIAN čp. 86, výška a barva střechy podle čp. 87.
- Severní úzké křídlo čp. 86 je pod stromy: doplň ho jen tehdy, když tam střechu potvrdí povrch nebo ortofoto.
- Dům má působit jako jedna stavba s navazující střechou. Karta čp. 87 s adresou musí zůstat.

**2. Dvůr u Benešovské (49.892521, 14.617839) – v mapě je dům navíc.**
Ve skutečnosti je tu dvůr a vedle něj dům s oranžovou střechou. Dům v mapě správně je (`2dc869a2-…`, 5,1 m) a **zůstane**.
Přes dvůr je ale nakreslená ještě druhá stavba `185fb65e-05cc-4e72-b157-0e2e5b9025fc` (tvar L, 9,5 m odhadem, zelená střecha podle
barvy trávy). Povrch je na 91 % jejího půdorysu v úrovni terénu.
- Skryj **jen** `185fb65e-…` (`skryt_budovy` v `auto_upresneni.json`, důvod „dvůr, potvrzeno na ortofotu“).
- Ověř, že oranžový dům i sousední Benešovská 142 a 143 zůstaly.

Oba případy vyřaď ze seznamu sporných. Zbylé dva (49.894042, 14.58421 a 49.8827, 14.610807) nech beze změny.

## P2 – Ploché střechy, které kontrola nevidí

**Příčina:** `kontrola_kamenice.py` porovnává tvar střechy jen u budov z `assets/tvary_strech.json`. Obytných domů se šikmou
střechou bez změřeného tvaru je 1 463 z 2 114; šikmou mají jen podle obecného pravidla.

**Vzorový případ:** Jílovská 1811 (`bc79536b-…`, 49.892366, 14.558505). Na ortofotu plochá střecha ve dvou výškách se solárními
panely, medián povrchu 4,6 m, p90 5,4 m. Mapa kreslí sedlovou.

1. Do kontroly přidej neshodu **`plocha_strecha`** pro všechny budovy kreslené se šikmou střechou, které nemají změřený tvar.
   Rozhoduj ze dvou nezávislých zdrojů:
   - **povrch DMP OK:** podíl plochy ve vodorovných rovinách (sklon do 6°), i když jsou roviny ve více výškách; okraj půdorysu
     a pixely se stromy vynech,
   - **ortofoto:** dvě různě osvětlené poloviny znamenají šikmou střechu; solární panely, světlíky a atiky nesmí samy o sobě
     rozhodnout pro šikmou.
2. **Prahy nenastavuj odhadem.** Vylaď je na budovách se změřeným tvarem (1 646): rozděl je na ladicí a ověřovací část.
   Jistý případ „plochá“ musí mít na ověřovací části přesnost aspoň 95 %. Výsledek zapiš do přehledu.
3. **Jisté** (oba zdroje říkají plochá, bez stromů) oprav sám v `auto_upresneni.json`: `r: "flat"`, `h` podle mediánu povrchu.
4. **Nejisté** (jen jeden zdroj, nebo částečně stromy): nejvýš 60 nejviditelnějších posuď na ortofotu a oprav jen zřejmé.
   Kde se nedá rozhodnout, nech šikmou. Pavlovi předlož nejvýš 5 případů.
5. Stejně projdi opačný směr: budovy kreslené ploché, kde oba zdroje říkají šikmá.
6. Testy: plochá v jedné výšce, plochá ve dvou výškách s panely, sedlová, dům pod stromem, ručně upravená budova.

## P3 – Výšky stromů podle roku 2025

**Příčina:** `nastroje/stromy_orto.py` bere polohu stromů ze snímku 2025, ale výšku z laseru DMP 1G (Kamenice 2010). Kde se mezitím
staré stromy nahradily mladými, je v mapě strom víc než dvakrát vyšší. Doložené v aleji u Jílovské 1097: v mapě 15–19 m,
povrch 2025 minus terén asi 7–9 m.

1. Vlastní skript `nastroje/stromy_vysky.py` (sdílený nástroj neměň): každému stromu v `assets/stromy_orto.json` dej výšku z DMP OK −
   DMR 5G − posun listu v koruně (vysoký percentil, pixely budov vynech). Kde DMP OK chybí, výška zůstane.
2. Strom vidět na snímku, ale s povrchem pod 2 m, nech jako malý (2–3 m). Les neměň, stromy nepřidávej ani neubírej.
3. Šířka koruny ať odpovídá snímku. Do přehledu dej počet změněných stromů, medián před a po a výřez aleje.
4. Zařaď skript do `nastroje/stavba_kamenice.sh` hned po `stromy_orto.py`, ať se změna při další stavbě neztratí. Test.

## P4 – Vlastní modely staveb

**Modely už jsou hotové, znovu je nemodeluj.** Na této větvi je v `pamatky/` 18 staveb ze `seznam.json`: klubovna, 6 domů, cukrárna,
hostinec, obě nákupní střediska, úřad, škola, opičárna, zámky Kamenice a Štiřín, kostel sv. Martina a rozhledna Ládví.
Úkolem je je zapojit, zkontrolovat a předložit Pavlovi. Pavel návrhy viděl 23. 12. a nemá k nim
připomínky; schválení v dashboardu ale udělá sám, neklikej za něj.
- Modely nahrazují dosavadní `spec` zámku, úřadu, hostince a obou středisek. Položky v `dominanty.json` nech beze změny, ale ověř,
  že se stavba ani její části (`urad-hala`, `urad-kridlo`, `up-roof-0`) nekreslí dvakrát.
- **Opičárna je v pohledu mapy celá za stromy.** Pavel 23. 12. souhlasil: skryj těchto 15 stromů (metry od středu rámu
  v `pamatky/opicarna.json`, východ/sever): −15,0/−6,9 · −15,0/−14,9 · −23,4/−34,2 · −29,6/−28,4 · −23,2/−29,8 · −22,3/−31,1 · −34,2/−25,9 · −28,2/−23,0 · −20,7/−22,6 · −32,6/−17,8 · −30,7/−17,9 · −20,8/−16,5 · −23,5/−12,9 · −19,5/−3,9 · −14,9/−1,9.
- Nově modeluj jen složky ve `fotky/`, které přibyly později. Škola Sulice a školka Želivec jsou mimo mapu, přeskoč je.
- Snímky obrazovky z Google Street View ve složkách (`Snímek obrazovky…`, `benzinka01–04`, `hostinec01`) jako předlohu nepoužívej.
- Adresa střediska Nová Hospoda je v datech Pražská 400, v poznámce je 440. Pavel potvrdil 400, dej ji do karty.

1. Postup podle `pamatky/README.md` a `pamatky/ZADANI_MODELARE.md`. Fotky jsou Pavlovy vlastní, další z internetu nehledej.
   Nejdůležitější je jižní a západní strana, mapa se dívá od jihozápadu. Co na fotkách není vidět, nevymýšlej a napiš to do přehledu.
2. Rozlišení mapy je základní (0,2 m/px): důležitá je silueta, střecha, barvy a rytmus oken, ne detaily pod 30 cm.
3. **Skautská klubovna, Jílovská 1097** (`ruian-119055988`): **model už je hotový**, `pamatky/skautska-klubovna.js` a `.json`
   (podle výkresů a fotek, vyzkoušený v náhledu v létě i v zimě). Nemodeluj ji znovu.
   - Do `dominanty.json` jen název „Skautská klubovna“ a typ „klubovna“ na kartu. Zkontroluj obrys při najetí myší a v noci okna.
   - **Výhled:** skryj jen stromy, které ji v pohledu mapy zakrývají nebo stojí na terase, stejným způsobem jako u hrobky
     (`assets/custom_prep.py`, `HOOK == 'cemetery'`). V náhledu jich bylo 8; poloha v metrech od 49.898681, 14.580174
     (východ, sever): −7,0/−5,5 · −2,6/−5,5 · 3,2/−5,5 · −16,0/−5,8 · −10,8/−12,4 · −16,0/−14,6 · −18,8/−19,1 · −10,2/−19,6.
     Mladá alej na východ (po P3 asi 7–9 m), stromy u silnice a za klubovnou **zůstanou**.
   - Udělej z kódu hrobky společnou funkci pro víc staveb a do přehledu napiš, kolik stromů je skrytých.
4. Snímky před a po a dashboard `npm run pamatky`. **Schvaluje jen Pavel.** Do mapy jdou jen schválené modely.
5. Schválené `pamatky/<slug>.js` a `.json` commitni (uprav `.gitignore`), fotky a podklady nikdy.

## P5 – Render a zveřejnění celého balíku najednou

Render se dělá **až na konci pro všechno společně**. Zkušební výřezy a náhledy průběžně v pořádku, nic nenahrávej.

1. P1, P2 a P3 dokonči bez čekání. U P4 připrav modely a **jednou** Pavla požádej, ať je v dashboardu schválí nebo vrátí s komentářem.
   Ptej se až tehdy, když jsou hotové všechny. Nabídni mu, že může přidat další složky s fotkami.
2. Teprve až Pavel napíše, že je balík úplný: `pamatky/render_mapa.sh` a `./postav.sh render` (jen změněné čtverce),
   `python nastroje/plakat.py`, znovu celá kontrola.
3. **Brána:** Jílovská 1811 je plochá, stavby z P1 odpovídají popisu, klubovna je v mapě vidět, dříve ručně upravené stavby jsou
   beze změny, žádná nová jistá neshoda výšky, testy projdou.
4. Obnov `build/prehled/index.html`: stavby z P1, Jílovská 1811, 20 nejviditelnějších změněných střech, alej před a po, všechny nové
   modely, počty oprav a naměřená přesnost, nejvýš 5 sporných.
5. Před nahráním odlož kopii dnešního `site/` do `build/zaloha_site/`, ať jde mapa vrátit.
6. Smaž toto zadání, doplň README, otevři PR do `main` forku a zeptej se jednou: „Zveřejnit a sloučit?“
   Po „ano“ `./nahrat.sh`, ověření živé mapy a sloučení. Když ověření selže, vrať zálohu a PR neslučuj.

## Mimo rozsah

Kreslení solárních panelů, detailní rozlišení, nové stažení dat, modely staveb bez Pavlových fotek.
