# Izomapa Kamenice – ploché střechy a dvě opravy (zadání pro Claude Code)

Stav k 23. 12. 2026. Navazuje na aktualizaci sloučenou v PR #7. Běží lokálně na Pavlově notebooku ve složce
`Mapovna.app/izomapa-v2`. Soubor je dočasný, před otevřením PR ho z větve smaž.

## Jak pracovat

- Pracuj v kuse bez průběžných otázek. Pavel potvrzuje **jen jednou na konci**: zveřejnění mapy a sloučení PR.
- Dřív se zeptej jen tehdy, když chybí přihlášení, nejde zachovat ruční úprava, nebo krok třikrát selhal.
- Začni kontrolou `git status`. Necommitnuté změny zachovej a zapiš. Pak `git fetch origin` a přepni na větev
  `claude/izomapa-ploche-strechy`.
- Složky `izomapa` a `izomapa-i5a` jen číst. Ruční úpravy (`dominanty.json`, `upresneni.json`, `custom_models.js`) se nesmí změnit.
- Data znovu nestahuj, vše potřebné je v `build/` a `data*/`. Do gitu žádná data, fotky ani klíče.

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

## P3 – Render a jediné schválení

1. `./postav.sh render` (kreslí jen změněné čtverce), `python nastroje/plakat.py`, znovu celou kontrolu.
2. **Brána:** Jílovská 1811 je plochá, obě stavby z P1 odpovídají popisu, ručně upravené stavby beze změny, žádná nová jistá neshoda
   výšky, testy projdou.
3. Obnov `build/prehled/index.html`: obě stavby z P1, Jílovská 1811, 20 nejviditelnějších změněných střech (stará | nová | ortofoto),
   počty oprav a naměřená přesnost, nejvýš 5 sporných.
4. Před nahráním odlož kopii dnešního `site/` do `build/zaloha_site/`, ať jde mapa vrátit.
5. Smaž toto zadání, doplň README, otevři PR do `main` forku a zeptej se jednou: „Zveřejnit a sloučit?“
   Po „ano“ `./nahrat.sh`, ověření živé mapy a sloučení. Když ověření selže, vrať zálohu a PR neslučuj.

## Mimo rozsah

Kreslení solárních panelů, změny stromů, detailní rozlišení, nové modely památek, nové stažení dat.
