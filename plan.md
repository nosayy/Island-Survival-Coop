# Archipelago Survival — aktuálny plán

**Stav k:** 2026-12-18  
**Zdroj dizajnu:** [GAME_DESIGN_DOCUMENT.md](GAME_DESIGN_DOCUMENT.md)  
**Pravidlo:** tento súbor obsahuje iba aktuálny stav, priority a odovzdanie práce. História zmien patrí do Git commitov a archívu.

## Projekt v jednej vete
2.5D izometrická survival-exploration hra o objavovaní živého prírodného súostrovia; Android mobil/tablet je primárna platforma, renderer zostáva Canvas2D + natívne ES moduly.

## Aktuálny míľnik
**M1 → M2: dokončiť štartovací ostrov a otvoriť funkčné objavovanie súostrovia.**

M1 ani M2 zatiaľ neoznačovať za dokončené. Starý gap audit z 2026-12-16 je historický a musí sa zopakovať podľa aktuálneho GDD a kódu.

## Overené výsledky
- [x] Nový prírodný smer hry bol schválený a zapísaný do GDD.
- [x] Mapa hlavnej hry má lokálne odhaľovanie preskúmaného terénu.
- [x] Preskúmané dlaždice sa ukladajú v save schéme v13; staršie saves majú migračnú vetvu.
- [x] Automatické CI: 443/443 testov úspešných, Node.js 24, workflow #1784, commit `7f3f29f`.
- [x] GitHub Pages deploy pre fog-of-war: workflow #1524, commit `1a9df58`.
- [x] Používateľ fyzicky potvrdil: „mapa funguje“. Platí iba základný Android smoke test mapy.
- [x] Engine Lab: používateľ potvrdil PASS pre 10 pripravených ekologických/stealth scenárov. Je to samostatný prototyp, nie akceptácia hlavnej hry.

## Aktuálne priority
1. **Zopakovať M1/M2 audit podľa aktuálneho GDD a zdrojového kódu.**
   - Skontrolovať reálne implementované systémy, save/load, hlavné herné slučky a aktuálne testy.
   - Výstup: krátky zoznam skutočných blokátorov, rozdelený na M1, M2 a odložené.
   - Starý `M1_M2_GAP_AUDIT.md` nepoužívať ako aktuálny stav bez opätovného overenia.
2. **Uzavrieť M1 — štartovací ostrov.**
   - Akceptácia zahŕňa hrateľný začiatok, zber, inventár/crafting, tábor a survival základ, landmarky, mapu, save/resume a fyzické Android overenie.
3. **Dokončiť M2 — plť a objavovanie druhého ostrova.**
   - Overiť plavbu, pristátie, návrat, odlišnosť ostrova, navigáciu a uloženie postupu.
4. **Až potom integrovať M3 — živý ekosystém do hlavnej hry.**
   - Engine Lab prototyp sa automaticky nepovažuje za produkčnú integráciu.

## Vizuálna parita Lab → hlavná hra

- [x] Prvý pilot: hlavná hra používa existujúci PlayerRig z Engine Labu; chôdza, beh a plíženie sa odvodzujú z pohybu bez zmeny save schémy.
- [x] Oprava cyklu krokov: fáza sa odvíja od prejdenej vzdialenosti a idle/pohyb sa plynulo mieša — CI #1806 PASS.
- [x] Prvá 8-smerová revízia: samostatné profily E/SE/S/SW/W/NW/N/NE, smerové vrstvenie batohu/tváre/končatín a uhlové vyhladzovanie otáčania.
- [x] 8-smerové regresné testy: 445/445 úspešných — CI #1813, Node.js 24.
- [ ] Fyzicky overiť na Androide všetkých 8 smerov a plynulé otočenie počas chôdze.
- [ ] Fyzicky overiť chôdzu, beh, zastavenie, plíženie a všetkých 8 smerov na Androide.
- [ ] Potvrdiť GitHub Pages deploy aktuálnej 8-smerovej opravy.
- [ ] Fyzicky overiť na Androide smerovanie, veľkosť, animácie a čitateľnosť postavy pri bežnom zoome.
- Ďalšie prvky prenášať jednotlivo. Neprenášať celý Lab renderer ani nemeníť hernú logiku pri vizuálnom pilote.

## Ďalšie míľniky
- **M3:** stabilná fauna a ekologické vzťahy v hlavnej hre.
- **M4:** hlbšie prežitie, počasie, únava, zranenia a rybolov.
- **M5:** ďalšie ostrovy a dlhodobý obsah.
- **M6:** kooperácia až po stabilnom singleplayeri, ukladaní a synchronizácii.

## Hranice rozsahu
- Nezačínať nové zvieratá, izolované AI scenáre ani veľké vedľajšie systémy pred stabilizáciou M1/M2.
- Sci-fi ostrovy, technologické monštrá, EMP, mechanickí bossovia a futuristická ponorka nie sú súčasťou aktívnej vízie.
- Engine Lab je oddelené technické laboratórium. Jeho úlohy a výsledky neoznačovať ako hotový gameplay hlavnej hry.

## Pravidlá práce
- Pred úpravou prečítať celý relevantný súbor a pomenovať presný subsystém + dôvod zmeny.
- Najprv pochopiť príčinu, nie vrstviť rýchle záplaty. Po troch neúspešných pokusoch rovnakého typu zastaviť a preveriť koreň problému.
- Každá zmena má mať regresné testy a aktualizovaný plán, ak mení stav alebo priority.
- Node/CI a browser testy nie sú fyzické Android potvrdenie.
- Android PASS označí iba používateľ po reálnom teste.
- Pri vývoji používať dodané vizuálne referencie a záväzné štandardy v `VISUAL_ART_STANDARD.md`.

## Kde čo nájdeš
- Čo má hra byť: `GAME_DESIGN_DOCUMENT.md`.
- Čo robiť ďalej: tento súbor.
- Čo fyzicky otestovať na Androide: `planandroid.md`.
- Engine Lab: `ENGINE_LAB_PLAN.md` — iba pri práci na laboratóriu.
- Ostatné technické a výskumné dokumenty sú referencie, nie ďalšie hlavné plány.
