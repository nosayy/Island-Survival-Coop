# ARCHIPELAGO SURVIVAL — ZÁVÄZNÝ HERNÝ DIZAJN

**Aktuálna vízia schválená:** 2026-12-18  
**Smer:** živý prírodný svet, ktorého hlavnou motiváciou je objavovanie.  
**Rozsah:** veľká hra budovaná postupne; prvé vydanie musí byť menšie, samostatne hrateľné a dokončené.  
**Technický základ:** HTML5 Canvas 2D + natívne JavaScript ES moduly.  
**Primárna platforma:** Android mobil/tablet; ovládanie a rozhranie navrhovať primárne pre dotyk.

Tento dokument nahrádza starú víziu so sci-fi ostrovmi, technologickými monštrami, EMP zbraňami, mechanickými bossmi a ponorkovým endgame. Pôvodný dokument je zachovaný v `GAME_DESIGN_LEGACY.md`. Historické implementačné záznamy sa nemažú. Aktuálny stav kódu a poradie práce určuje `plan.md`; fyzické Android overenie eviduje `planandroid.md`.

---

## 1. Herná identita

**Archipelago Survival je 2.5D izometrická survival-exploration hra o spoznávaní živého súostrovia.**

Hráč stroskotá na neznámom ostrove. Nevie, kde nájde bezpečnú vodu, potravu, úkryt ani aké zvieratá obývajú vnútrozemie. Postupne sa učí čítať krajinu, počasie, stopy a správanie zvierat. Založí si tábor, pripraví výpravy a postupne sa dostane na ďalšie ostrovy.

Ostrov nie je kulisa čakajúca na hráča. Príroda má vlastný rytmus a hráč sa jej musí prispôsobiť.

### Hlavná emócia
Zvedavosť premiešaná s rešpektom k prírode: „Čo je za tým lesom? Komu patria tieto stopy? Prečo zvieratá opustili napájadlo? Dokážem sa pred zotmením vrátiť?“

### Čím sa hra odlišuje
- Objavovanie odhaľuje nové miesta, poznatky a možnosti, nie iba ďalšie suroviny.
- Zvieratá sú súčasťou ekosystému, nie len nepriatelia alebo zdroje mäsa.
- Hráč si vytvára vlastnú mapu, poznámky, trasy a pamäť ostrova.
- Výbava otvára nové spôsoby prieskumu a prístup do predtým nedostupných lokalít.
- Prežitie vytvára zmysluplné plánovanie výprav a návratov.

## 2. Hlavná herná slučka
1. **Príprava:** skontrolovať počasie, dennú dobu, zásoby, výbavu a cieľ výpravy.
2. **Cesta:** vydať sa do neznámej oblasti, sledovať terén, zvuky, stopy, vegetáciu a orientačné body.
3. **Objav:** nájsť lokalitu, nový druh, zdroj, prírodný jav alebo stopu po predchádzajúcich obyvateľoch.
4. **Rozhodnutie:** pokračovať hlbšie, preskúmať nález, obísť nebezpečenstvo alebo sa vrátiť.
5. **Návrat:** bezpečne dopraviť zásoby a poznatky do tábora.
6. **Pokrok:** spracovať nálezy, vylepšiť výbavu, zapísať poznatky a pripraviť ďalšiu výpravu.

Každá herná funkcia musí podporovať aspoň jednu z troch vecí: objavovanie, prežitie počas objavovania alebo dôsledok predchádzajúceho objavovania. Funkcie bez jasnej hernej hodnoty sa odkladajú.

## 3. Svet a súostrovie
Svet bude pozostávať z menšieho počtu kvalitne spracovaných ostrovov. Každý ostrov musí mať vlastnú siluetu, terén, vegetáciu, zvieratá, zdroje, zvukovú atmosféru a dôvod na návštevu.

### Základné prírodné oblasti
- **Pobrežie a štartovací ostrov:** piesok, naplaveniny, palmy, plytká voda, malé vraky a bezpečnejšie miesta na učenie.
- **Hustý les:** hustá vegetácia, obmedzená viditeľnosť, lesné chodníky, potrava, voda a predátori.
- **Skalnaté vrchy:** útesy, jaskyne, vyhliadky, kamenné zdroje a chladnejšie noci.
- **Mokraď a mangrovy:** blato, plytká voda, hmyz, vodné živočíchy a neprehľadný terén.
- **Vzdialená divočina:** vzácnejšie druhy, dlhšie expedície a lokality s environmentálnym príbehom.

Biomy sa nebudú odlišovať iba farbou terénu. Každý musí meniť orientáciu, pohyb, dostupné zdroje, ekologické vzťahy a riziká.

### Objavovanie a mapa
Mapa má tri informačné stavy:
- **Neznáme územie:** hráč ho ešte nepreskúmal; terén a landmarky sa na mape nezobrazujú.
- **Preskúmaný terén:** mapa si pamätá prejdené územie aj po uložení a načítaní hry.
- **Zaznamenané miesto:** objavený landmark, vlastná značka alebo poznámka hráča.

Objavené lokality musia byť znovu nájditeľné. Mapa nesmie prezrádzať skryté landmarky pred ich objavením. Nálezy môžu poskytovať približné indície namiesto presnej GPS značky.

### Progresia prieskumu
Výbava má otvárať nové možnosti:
- sekera umožní spracovať vhodné dreviny,
- batoh predĺži výpravu,
- pochodeň umožní bezpečnejší prieskum tmavých miest,
- lano sprístupní vybrané skalné lokality,
- plť umožní cestovať medzi ostrovmi,
- potápačská výbava neskôr otvorí podmorské lokality.

Žiadna výbava nesmie byť len číselným vylepšením bez nového využitia.

## 4. Živý ekosystém
Zvieratá majú vlastné potreby a správanie: hľadanie potravy a vody, odpočinok, únik, obranu, lov a pohyb v rámci domovského územia.

- **Prostredie:** voda, vegetácia, denná doba, počasie, terén a dostupnosť potravy.
- **Bylinožravce:** hľadajú potravu a vodu, vytvárajú trasy, reagujú na hluk, pach a prítomnosť predátorov.
- **Predátory:** sledujú korisť, vyhodnocujú riziko, lovia a odpočívajú.
- **Hráč:** zanecháva stopy, hluk a pach; môže zvieratá vyrušiť a zmeniť ich lokálne správanie.

### Lokálna ekologická pamäť
Opakovaná aktivita hráča môže meniť lokálne prostredie: vzniknú vychodené chodníky, zvieratá sa môžu vyhýbať rušným miestam a predátory môžu využívať iné trasy. Zmeny musia byť čitateľné a postupné.

### Technické pravidlo
Plná AI simulácia prebieha iba v aktívnej oblasti. Vzdialené zvieratá používajú zjednodušený stavový model. Počet entít a frekvencia aktualizácie musia byť riadené výkonom na Androide. Nové druhy sa nepridávajú, kým existujúca fauna nie je stabilná a výkonná.

## 5. Survival a tábor
Prežitie podporuje plánovanie výprav; nesmie hráča neustále vyrušovať drobným manažmentom.

### Základné potreby
- hlad a smäd,
- zdravie, stamina a únava,
- telesná teplota a mokré oblečenie,
- zranenia a liečenie,
- nosnosť a stav výbavy,
- čerstvosť a skladovanie potravín.

Každá potreba musí mať jasnú príčinu, čitateľný signál a zrozumiteľnú možnosť riešenia.

### Tábor
Tábor je bezpečné miesto a logistická základňa expedícií. Postupne sa rozvíja o prístrešok, ohnisko, skladovanie, spracovanie potravy, sušenie, pracovné stanice a neskôr obranné prvky. Existujúci stavebný systém sa nemení bez novej používateľovej špecifikácie.

### Plavidlo
Plť Tier 1 je prvým dopravným prostriedkom a začiatkom ostrovnej progresie. Neskôr sa rozširuje a vylepšuje. Plavidlo má byť užitočným nástrojom expedície a postupne aj mobilným úložiskom, nie sci-fi bojovou loďou.

## 6. Príbeh a lokality
Príbeh sa rozpráva najmä prostredím: staré tábory, vraky, opustené prístrešky, poškodené mapy, nástroje, značky a stopy po predchádzajúcich návštevníkoch.

Hra nemusí mať povinný lineárny príbeh. Hlavná motivácia je objavovanie. Dlhodobý cieľ môže byť záchrana, obnovenie spojenia alebo pochopenie histórie súostrovia, ale nesmie obmedziť sandboxové hranie.

## 7. Čo nepatrí do aktuálnej vízie
Nasledujúce staršie nápady sú vyradené z aktívneho dizajnu alebo odložené na samostatné budúce rozhodnutie:
- technologické ostrovy a bio-mechanické laboratóriá ako hlavná progresia,
- mechanické zvieratá a technologické monštrá,
- EMP zbrane, exoskelety a sci-fi crafting,
- mechanickí Leviatani a boss arény,
- mini-ponorka a futuristické podmorské zbrane,
- povinné RPG skilly 0–10 a rozsiahly systém traits.

Prírodné vraky, jaskyne, potápanie, rybolov, plavidlá a opustené ľudské stavby zostávajú v súlade s novým smerom.

## 8. Prvý veľký hrateľný cieľ
Prvé vydanie musí byť menšie, ale kompletné:
- jeden kvalitný štartovací ostrov a jeden ďalší ostrov dostupný plťou,
- dve až tri jasne odlišné prírodné oblasti,
- zber, inventár, crafting, tábor a ukladanie,
- funkčná mapa s objavovaním a zápisníkom,
- základné potreby a dôsledky počasia,
- jeden bylinožravec a jeden predátor v hlavnej hre,
- zmysluplné stopy, skrývanie a reakcie zvierat,
- bezpečná plavba, pristátie a návrat.

Prvá hodina má hráča naučiť prežiť, objaviť prvú významnú lokalitu, vytvoriť tábor a pripraviť prvú výpravu na ďalší ostrov.

## 9. Poradie vývoja
1. **M1 — Dokončený štartovací ostrov:** stabilné ovládanie, zber, inventár, crafting, survival základ, landmarky, mapa, ukladanie a fyzické Android overenie.
2. **M2 — Objavovanie súostrovia:** funkčná plť, ďalšie ostrovy, odlišné biomy, mapa súostrovia, navigácia, návrat a rozvoj základne.
3. **M3 — Živý ekosystém:** overená fauna, ekologické vzťahy, AI zmysly, stopy a lokálna ekologická pamäť integrované do hlavnej hry.
4. **M4 — Hlbšie prežitie:** počasie s dôsledkami, únava, zranenia, rybolov, spracovanie a dlhšie expedície.
5. **M5 — Rozšírený svet:** ďalšie ostrovy, lokality, zvieratá a dlhodobé ciele.
6. **M6 — Kooperácia a dokončenie:** multiplayer až po stabilnom singleplayeri, ukladaní a synchronizovateľnom stave sveta.

Míľniky sa uzatvárajú podľa kódu, automatických testov a fyzického Android overenia. CI samo osebe nie je Android akceptácia.

## 10. Pravidlá rozhodovania
Pred každou novou funkciou sa musí odpovedať:
1. Čo hráč vďaka nej dokáže?
2. Ako podporí objavovanie alebo prežitie počas výpravy?
3. Aký je jej vzťah k existujúcim systémom?
4. Ako bude fungovať na dotykovom Androide?
5. Ako sa uloží a obnoví?
6. Ako sa otestuje a zmeria jej výkon?

Najprv funkčný a hrateľný celok, potom vizuálne spracovanie. Prototyp Engine Labu sa nepovažuje za produkčnú funkciu, kým nie je integrovaný do hlavnej hry.
