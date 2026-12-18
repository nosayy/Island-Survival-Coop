## 13. Prírodný smer a čitateľnosť objavovania — 2026-12-18

Aktívny kreatívny smer hry je prírodný, mierne štylizovaný realizmus. Vizuály majú podporovať orientáciu, pozorovanie a objavovanie, nie futuristický sci-fi motív.

- Biomy musia byť čitateľné podľa siluety terénu, vegetácie, farieb, materiálov a orientačných bodov; nie iba podľa farebného filtra.
- Landmarky musia mať odlišnú siluetu a byť čitateľné z bežného herného zoomu bez trvalých veľkých menoviek.
- Neznáme územie na mape nesmie zobrazovať detaily, landmarky ani zdroje, ktoré hráč ešte neobjavil.
- Objavené miesta a vlastné mapové značky majú mať konzistentné symboly a kontrast pre deň aj noc.
- Zvieratá musia byť rozpoznateľné podľa siluety a pózy; ich animácie a správanie musia pomáhať hráčovi čítať PATROL, ALERT, FLEE, TRACK a CHASE.
- Futuristické monštrá, technologické zariadenia a sci-fi boss art nie sú súčasťou aktívnej vízie, pokiaľ používateľ výslovne neschváli samostatnú výnimku.

Tento dodatok nemení izometrickú geometriu, vrstvenie, tiene, svetlo, cache ani ostatné už schválené vizuálne pravidlá.

---

# VIZUÁLNY A TECHNICKÝ ŠTANDARD 2.5D — PROJEKT OSTROV

**Stav:** záväzný cieľový štandard a pracovné pravidlá; nejde o tvrdenie, že súčasné assety alebo systémy už štandard spĺňajú.
**Rozsah:** celý svet hry — mapy, terén, príroda, suroviny, predmety, stavby, postavy, zvieratá, plavidlá, efekty a UI.
**Nadradenosť:** dopĺňa existujúce pravidlá projektu. Nesmie vymazať ani potichu prepísať predchádzajúce rozhodnutia. Pri rozpore treba zachovať používateľom schválené pravidlo a rozpor výslovne vyriešiť.

## 1. Vízia a jednotný vizuálny jazyk

Cieľom je profesionálne pôsobiaca, ucelená 2.5D izometrická survival hra. Svet nesmie pôsobiť ako súbor nesúvisiacich obrázkov položených na plochu. Všetky assety musia zdieľať konzistentnú perspektívu, mierku, materiálový jazyk, smer svetla, tiene, kotviace body a pravidlá vykresľovania.

Schválené používateľské referencie majú prednosť pred svojvoľnými návrhmi AI. Referencie treba skutočne otvoriť a prezrieť; nikdy netvrdiť, že boli skontrolované, ak dostupné neboli. Zachovať ich rozpoznateľnú siluetu, proporcie, farebnú identitu a charakter. Nové návrhy sú iba návrhy, kým ich používateľ neschváli.

## 2. Izometrická geometria
- Používať konzistentnú 2:1 izometrickú projekciu; osi približne ±26,565°.
- Dodržiavať rovnakú perspektívu, mierku, proporcie, pôdorys a kotviace body.
- Diamantové plochy, hrany, rohy a výškové rozdiely musia geometricky sedieť.
- Objekty musia mať správny kontakt so zemou a primeranú výšku voči pôdorysu.
- Žiadne náhodné uhly, deformované hrany ani miešanie top-down, frontálnej a izometrickej perspektívy.
- Geometrické chyby sa nesmú zakrývať tieňmi, dekoráciami alebo efektmi.

## 3. Mapy, biomy a terén
Mapy majú pôsobiť prirodzene, organicky a priestorovo, nie ako štvorcová plocha s nalepenými dekoráciami.
- Prirodzené obrysy ostrovov, zátoky, pobrežie a prechod pevnina/voda.
- Piesok, tráva, hlina, štrk, skaly, mokrý terén a materiálové prechody.
- Plynulé a čitateľné prechody medzi biomami.
- Výškové úrovne, svahy, útesy, vyvýšeniny, jaskyne a prírodné prekážky.
- Cesty, chodníky, mosty a schody.
- Deterministické, prirodzené rozmiestnenie surovín, vegetácie a landmarkov.
- Variácie textúr a detailov bez viditeľného opakovania rovnakých vzorov.

Grafika terénu musí byť oddelená od kolízií, navigácie, výškových úrovní, priechodnosti, zberu a ďalšej hernej logiky. Vizuálny okraj pobrežia sám osebe neurčuje kolíziu.

## 4. Príroda a vegetácia
- Každý druh potrebuje vlastnú siluetu a charakter: stromy rôznych druhov a veľkostí, palmy, kríky, paprade, tráva, kvety, korene, pne a popadané stromy.
- Zohľadniť suchú, mokrú a poškodenú vegetáciu a druhy typické pre jednotlivé biomy.
- Vegetácia musí mať objem, správnu perspektívu, tiene, kontakt so zemou a správne prekrytie postáv a objektov.
- Vyhnúť sa opakovaniu jedného identického sprite-u bez variácií.

## 5. Suroviny, predmety a dekorácie
- Zahŕňa drevo, kamene, rudy, vlákna, rastliny, jedlo, nástroje, nádoby, truhlice, sudy, vraky, trosky, landmarky, pracovné stanice a technologické zariadenia.
- Každý objekt potrebuje správnu mierku voči postave, jasnú siluetu, izometrickú perspektívu, vhodný tieň a kontakt so zemou.
- Dekorácie musia byť vizuálne odlíšiteľné od zberateľných alebo interaktívnych objektov.
- Hitbox nesmie byť svojvoľne odvodený z priehľadných okrajov obrázka.

## 6. Stavby a architektúra
- Základy, podlahy, steny, rohy, podpery, dvere, okná, strechy, schody, zábradlia, pracovné stanice a technologické zariadenia.
- Každý diel musí mať presný izometrický pôdorys, správnu výšku, hrúbku, proporcie, materiál, svetlo a kotviaci bod.
- Kompatibilné diely sa musia napájať bez medzier, prekrývania alebo nesprávnej perspektívy.
- Strechy potrebujú správny sklon, presahy a tiene.
- Základ, telo, detaily, tiene a efekty majú byť oddelené vrstvy alebo samostatné assety podľa potrieb renderera.

**ZÁKAZ ZMENY STAVEBNÉHO SYSTÉMU:** Používateľ výslovne uviedol, že chce celý spôsob stavania navrhnúť a vysvetliť sám. Nesmie sa meniť stavebná logika, ovládanie, umiestňovanie, validácia, kategórie ani správanie stavieb, kým používateľ neposkytne a neschváli svoju novú špecifikáciu. Zatiaľ možno analyzovať a dokumentovať vizuálne nedostatky, nie svojvoľne implementovať stavebný redesign.

## 7. Postavy, zvieratá a plavidlá
- Postavy majú mať konzistentnú mierku a izometrickú perspektívu.
- Chôdza, beh, práca, boj a ďalšie animácie musia mať správny kontakt chodidiel so zemou a konzistentný pivot.
- Zvieratá potrebujú vlastné siluety, animácie a čitateľné správanie.
- Postavy, zvieratá, vegetácia a stavby sa musia správne prekrývať podľa priestorovej polohy a výšky.
- Plte a lode musia mať správny pôdorys, mierku, kontakt s vodou, pohyb a stavové varianty.

## 8. Svetlo, tiene a atmosféra
- Deň/noc a konzistentný smer svetla.
- Tiene stromov, budov a objektov.
- Lokálne svetlo ohňa a ďalších svetelných zdrojov.
- Dážď, hmla, dym, vietor a mokré povrchy.
- Voda, vlny, odlesky a rozdiely medzi biomami.
- Efekty musia podporovať geometriu a čitateľnosť, nie maskovať chyby; náročné efekty musia rešpektovať mobilný výkon.

## 9. Technická architektúra assetov a renderera
- Assety musia byť modulárne a opakovane použiteľné.
- Oddeliť vizuálnu grafiku od kolízií, hernej logiky, navigácie a interakčných pravidiel.
- Zachovať rozmery, transparentnosť, pivoty, kotviace body a atlasové kontrakty.
- Hĺbkové poradie riešiť podľa izometrickej polohy a výšky; nie iba podľa poradia vloženia do poľa.
- Používať viewport culling, predpočítané vrstvy/chunky a primerané atlasovanie.
- Vyhnúť sa zbytočnému prekresľovaniu, nadmernému overdraw a drahým výpočtom každý frame.
- Procedurálne generované objekty musia dodržiavať rovnaké vizuálne pravidlá ako ručne vytvorené assety.
- Pred zmenou sledovať celý reťazec načítania, výberu, mierky, sortovania a vykreslenia assetu.

## 10. Povinný pracovný postup pre vizuálne zmeny
1. Overiť schválenú referenciu a existujúce assety.
2. Skontrolovať geometriu a siluetu.
3. Overiť proporcie, perspektívu, mierku a pivot.
4. Doplniť materiály, farby a textúry.
5. Doplniť svetlo, tiene a efekty.
6. Integrovať do herného prostredia.
7. Overiť prekrytie, kolízie a interakcie.
8. Skontrolovať pri normálnom hernom zoome a v portrait/landscape.
9. Zmerať výkon a otestovať na Android zariadení, keď je dostupné.
10. Opraviť nedostatky a urobiť následný screenshot.

Vizuálny cyklus: **TEST → SCREENSHOT → OPRAVA → SCREENSHOT**. Screenshot samostatného assetu nenahrádza kontrolu v hernej scéne.

## 11. Akceptačné kritériá
- Správna 2:1 geometria a silueta.
- Správna mierka voči hráčovi a susedným objektom.
- Kontakt so zemou alebo vodou.
- Konzistentný materiál, svetlo a tiene.
- Správne prekrytie a hĺbkové poradie.
- Čitateľnosť pri bežnom zoome na Android displeji.
- Správna interakcia/kolízia, ak ide o herný objekt.
- Výkon pri väčšom počte objektov.

## 12. Pravidlá plánovania a testovania
- Tento dokument opisuje cieľový štandard, nie hotový stav hry.
- V plan.md sa vedie implementačný stav, priority, závislosti a dôkazy.
- V planandroid.md sa vedú iba fyzické Android akceptačné testy.
- Nikdy nežiadať používateľa o test funkcie, ktorá nie je implementovaná. Najskôr skontrolovať kód a označiť stav: implementované, čiastočne implementované alebo neimplementované.
- Automatické testy, screenshoty a Android runtime testy sú samostatné dôkazy; jeden nenahrádza druhý.
- Používateľské referencie a schválené návrhy sú záväzné; neistotu alebo chýbajúci prístup treba priznať.
- Zachovať funkčné systémy a postupovať po menších overiteľných míľnikoch.

## Referenčné štúdium
Používateľom poskytnuté:
- Slynyrd — Isometric Pixel Art: https://www.slynyrd.com/blog/2022/11/28/pixelblog-41-isometric-pixel-art
- Clip Studio Tips — isometric room/game design: https://tips.clip-studio.com/en-us/articles/10654?hl=en-US

Doplňujúce témy na štúdium: izometrická 2:1 projekcia, terrain/autotiling, modulárne tilesety, výškové vrstvy, Y/Z sorting, sprite pivots/anchors, environment art, materiálové a svetelné konzistencie, atlasovanie a mobilná optimalizácia. Každý ďalší zdroj musí byť skutočne otvorený a posúdený pred tvrdením, že bol preštudovaný.
