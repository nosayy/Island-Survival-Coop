# Android — aktuálny testovací zoznam

**Aktualizované:** 2026-12-18  
**Účel:** iba fyzické testy hlavnej hry na Android mobile/tablete. Nezapisovať sem vývojovú históriu, CI logy ani testy Engine Labu.

## Pravidlá
- [ ] = čaká na fyzický test používateľa.
- **PASS** označiť iba po osobnom vyskúšaní na zariadení.
- CI, automatické browser testy a screenshoty nenahrádzajú Android test.
- Pri chybe zapísať zariadenie, verziu hry, kroky, očakávanie a skutočný výsledok.

## Potvrdené
- [x] **Mapa objavovania — základný test:** používateľ potvrdil „mapa funguje“ (2026-12-18).
  - Testovaná verzia: https://nosayy.github.io/Island-Survival-Coop/?v=exploration-fog-1
  - Toto potvrdenie neznamená, že boli overené všetky body nižšie.
- [x] **Engine Lab — 10 pripravených scenárov:** používateľ potvrdil PASS. Tieto testy sú uzavreté a nepatria do akceptácie hlavnej hry.

## Hlavná hra — otvorené overenie

### 1. Spustenie a ovládanie
- [ ] Hra sa spoľahlivo spustí a zobrazí ostrov, hráča a HUD.
- [ ] Joystick, kontextová akcia, šprint, plíženie a úskok fungujú dotykom.
- [ ] Inventár, crafting, mapa a ostatné UI správne blokujú pohyb; po zatvorení UI sa pohyb obnoví.
- [ ] Portrait aj landscape zachovajú čitateľné rozloženie a funkčné ovládanie.

### 2. Zber, inventár, hotbar a crafting
- [ ] Zber surovín rešpektuje dosah a kapacitu; predmety sa pri plnom batohu nestratia.
- [ ] Inventár a presun predmetov sa pohodlne ovládajú prstom.
- [ ] Päťslotový hotbar, použitie jedla a uloženie priradení fungujú.
- [ ] Základný crafting a úvodný tutoriál sa dajú dokončiť bez zaseknutia alebo straty surovín.

### 3. Štartovací ostrov a jeho obsah
- [ ] Krabia pasca sa dá správne umiestniť, nastražiť, vyzdvihnúť a jej stav sa uloží.
- [ ] Landmarky sa dajú nájsť a preskúmať; odmeny sa nedajú opakovane vyzdvihnúť.
- [ ] Jaskyňa, mapová fľaša, skrytá skrýša a kufor fungujú podľa poradia objavovania.
- [ ] Ohnisko, palivo, zhasínanie, varenie a teplotný účinok fungujú v reálnej hre.

### 4. Stavanie a plť
- [ ] Build Mode zastaví pohyb hráča a umožní bezpečné umiestnenie stavieb v dosahu.
- [ ] Podlahy, steny, dvere a strechy rešpektujú kolízie, materiály a uloženie.
- [ ] Plť sa dá vyrobiť, umiestniť, nastúpiť na ňu, plaviť sa, pristáť a bezpečne sa vrátiť.
- [ ] Stav plte a postup medzi ostrovmi sa zachová po uložení a načítaní.

### 5. Mapa a objavovanie
- [ ] Nová hra odhalí iba okolie štartu; nepreskúmaný terén a landmarky zostanú skryté.
- [ ] Pohyb postupne odhaľuje blízke dlaždice a už preskúmaný terén zostáva na mape.
- [ ] Preskúmaná mapa sa zachová po manuálnom/autosave a reload-e.
- [ ] Starší save v12 sa načíta bez straty existujúceho postupu.
- [ ] Mapová indícia z fľaše neprezrádza iné skryté miesta.
- [ ] Pan/zoom, zatvorenie mapy a čitateľnosť fungujú v portrait aj landscape.

### 6. Ukladanie a návrat
- [ ] Po reload-e sa obnoví hráč, inventár, hotbar, landmarky, stavby, pasce, plť a tutoriál.
- [ ] Prepnutie do inej aplikácie bezpečne uloží/pozastaví hru.
- [ ] Po návrate sa čas strávený na pozadí nepripočíta a hra pokračuje správne.

### 7. Vizuál a výkon
- [ ] Hráč, zdroje, landmarky a stavby sú čitateľné pri bežnom zoome.
- [ ] Nový PlayerRig: samostatné pózy E/SE/S/SW/W/NW/N/NE sú čitateľné; tvár a batoh sa zobrazujú na správnej strane; otočenie počas chôdze je plynulé.
- [ ] Overiť státie, chôdzu, beh, plíženie, zmenu smeru o 180°, rýchle diagonálne zmeny, teleport a pohyb na plti.
- [ ] Texty, tlačidlá a dotykové ciele sa neprekrývajú.
- [ ] Pinch zoom a viacdotykové ovládanie nespôsobujú nechcený pohyb ani skok kamery.
- [ ] Hra zostáva plynulá pri pohybe, otvorení mapy a zmene orientácie.
- [ ] Pri dlhšom hraní nie je neprimerané zahrievanie ani rýchle vybíjanie.
- [ ] Debug panel neukazuje opakované chyby.

## Záznam chyby
Pri novom probléme doplň:
- Dátum a Android zariadenie:
- URL/verzia hry:
- Sekcia a presný krok:
- Očakávaný výsledok:
- Skutočný výsledok:
- Dá sa chyba zopakovať?:
- Screenshot alebo krátky záznam (ak je užitočný):

## Mimo tohto zoznamu
Engine Lab má samostatný dokument `ENGINE_LAB_PLAN.md`. Jeho 10 používateľom potvrdených scenárov sa nepovažuje za Android akceptáciu hlavnej hry. Historický detail starých Android checklistov je zachovaný v `archive/2026-12-18/android-checklist-history.md`.
