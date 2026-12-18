## Aktuálne Android overenie — 2026-12-18

### Engine Lab — ekologické scenáre
Používateľ fyzicky potvrdil PASS pre všetkých 10 pripravených scenárov. Toto potvrdzuje iba tieto konkrétne situácie v Engine Labe, nie celú hlavnú hru.
- [x] 1–7: úkryt v kríku, hráčske stopy, kameň ako návnada, dážď a stopy, hmla, vychodený chodník, kameň z kríka.
- [x] 8: srnka ALERT → FLEE.
- [x] 9: stádo zdieľa hrozbu.
- [x] 10: vlk uprednostní srnku ako korisť.

### Mapa objavovania — hlavná hra (základný Android PASS, 2026-12-18)

Verzia: https://nosayy.github.io/Island-Survival-Coop/?v=exploration-fog-1
CI: 443/443 úspešných (Node.js 24, run #1784). GitHub Pages deploy úspešný (run #1524).
**Používateľ potvrdil: „mapa funguje“ — základná fyzická Android kontrola PASS.** Jednotlivé doplňujúce prípady nižšie neboli osobitne nahlásené, preto ich zatiaľ neoznačujeme ako PASS.
- [ ] Nová hra odhalí iba malú oblasť okolo štartu; zvyšok ostrova zostane na mape neznámy.
- [ ] Pohyb do nového územia postupne odhaľuje iba blízke dlaždice.
- [ ] Už preskúmané územie zostane viditeľné aj po odchode z oblasti.
- [ ] Objavené landmarky sa zobrazia až po ich objavení; skryté landmarky nepresakujú do mapy.
- [ ] Indícia z mapovej fľaše naďalej funguje a neprezrádza iné skryté miesta.
- [ ] Po manuálnom/autosave a reload-e sa preskúmané územie obnoví.
- [ ] Starší save v12 sa načíta bez straty existujúceho inventára, landmarkov, stavieb a plte.
- [ ] Mapa je čitateľná na Android telefóne/tablete v portrait aj landscape; zoom/pan neblokuje zavretie.
- [ ] Pri pohybe a otváraní mapy nie je citeľný pokles FPS ani nadmerné zahrievanie.

**Pravidlo:** automatické testy a CI nie sú fyzický Android PASS. Tento checklist odškrtne používateľ až po osobnom vyskúšaní.

---

## Predchádzajúca séria — stealth, počasie a terén (Android)

- [x] **1. Úkryt v kríku + vlk — PASS:** prikrčený hráč zostane skrytý; po postavení ho vlk odhalí.
- [x] **2. Vlk sleduje moje stopy — PASS.**
- [x] **3. Odlákanie vlka kameňom — PASS.**
- [x] **4. Dážď zmýva stopy — PASS.**
- [x] **5. Hmla a dohľad vlka — PASS.**
- [x] **6. Vychodený chodník — PASS.**
- [x] **7. Kameň z kríka — PASS:** vlk ignoruje tichého prikrčeného hráča, ale po dopade kameňa preverí miesto nárazu.

**Výsledok:** používateľ potvrdil, že všetkých sedem scenárov funguje na Androide. Predchádzajúca séria je uzavretá a jej tlačidlá boli nahradené ďalšími testami.

## Ďalšia séria — ekosystém zvierat (uzavreté 2026-12-18)

- [x] **8. Srnka: ALERT → FLEE — PASS.**
- [x] **9. Varovanie stáda — PASS:** druhá srnka prevzala hrozbu od prvej aj bez priameho výhľadu na vlka.
- [x] **10. Výber koristi — PASS:** vlk uprednostnil srnku pred hráčom.

**Výsledok:** používateľ potvrdil PASS pre všetkých 10 pripravených Android scenárov. Ide o konkrétne scenáre Engine Labu, nie o potvrdenie celej hlavnej hry.

## Počasie a vietor — Engine Lab (2026-12-18)
- [ ] Prepínač JASNO / DAŽĎ / HMLA funguje na dotyk a správne mení vizuál.
- [ ] Dážď je čitateľný, mierne stmaví scénu a neskrýva hráča ani zvieratá.
- [ ] V daždi ľudské a zvieracie stopy miznú rýchlejšie; vlk má kratší dosah čuchu a sluchu.
- [ ] V hmle sa zníži dohľad zvierat, ale objekty a kolízie zostanú nezmenené.
- [ ] Vegetácia sa jemne kýva v rovnakom smere ako vietor; pohyb nepôsobí trhane.
- [ ] Skontrolovať FPS a zahrievanie/batériu pri daždi a hmle na skutočnom Android zariadení.
- Poznámka: automatické testy nenahrádzajú fyzický Android test.

# Android testovací plán — Archipelago Survival

Tento súbor je praktický kontrolný zoznam pre testovanie hry na Android mobile/tablete. Odškrtávaj iba to, čo si osobne vyskúšal/a na zariadení. Automatické CI testy neznamenajú, že ovládanie a vizuál fungujú na Androide.



**Následná oprava vstupov:** crafting, mapa a radiálne menu teraz blokujú pohyb/interakcie; Escape zatvára crafting a radiálne menu. CI Node.js 24: 159/159 úspešných (run `49867176976`). Android overenie týchto bodov je stále nezaškrtnuté.
**Aktuálna verzia pripravená na M1-B Android test:** ohnisko – palivo, zhasínanie a varenie, commit `dbcea9b`; CI **394/394** (run `50184765545`, Node.js 24), GitHub Pages deployment úspešný (run `50184765537`). Kód je nasadený; nižšie uvedené Android body zostávajú nezaškrtnuté, kým ich fyzicky nevyskúšaš.

- Hra: https://nosayy.github.io/Island-Survival-Coop/
- Debug režim: pridaj na koniec adresy `?debug=1`
- Zariadenie: doplň model Android zariadenia
- Dátum testu: doplň dátum
- Výsledok: **PASS** = funguje, **FAIL** = chyba, **N/T** = netestované

## Stealth, interakcie a stav hráča — Engine Lab
- [ ] Hráč zanecháva ľudské odtlačky (päta, klenba a päť prstov) pri chôdzi aj šprinte; striedajú sa ľavá/pravá noha a stopy sa postupne vytrácajú.
- [ ] Pri CROUCH sú odtlačky slabšie a miznú rýchlejšie.
- [ ] Vlk po strate zraku reálne sleduje čerstvé hráčove stopy cez les alebo otvorené dvere.
- [ ] Šprint vytvára veľký hlukový kruh a zvieratá ho zachytia aj cez stenu; chôdza menší, CROUCH takmer nulový.
- [ ] Kontextové tlačidlo otvorí/zavrie dvere, zozbiera drevo/bobule a umožní interakciu s ohniskom.
- [ ] Zber objektu prehrá krátku animáciu ruky a nepohne hráčom počas interakcie.
- [ ] TOOL prepína sekeru, baterku, nôž, obväz a prázdnu ruku; sekera poškodzuje vlka, baterka svieti v noci, obväz zastaví krvácanie.
- [ ] Vlk vie zraniť hráča; krvácanie zanechá viditeľný stav na postave a vlk ho ľahšie vyňuchá.
- [ ] Nízke HP spôsobí jemné krívanie a škvrnu na nohe.
- [ ] Vyčerpaná stamina spôsobí predklon a spomalenie; po oddychu sa obnoví.
- [ ] Batoh vizuálne rastie podľa množstva nazbieraných surovín.
- [ ] Srnka po zaznamenaní hráča/vlka na sekundu stuhne v ALERT, zdvihne hlavu a chvost, až potom vyštartuje opačným smerom.
- [ ] Druhá srnka v dosahu preberie ALERT/FLEE; pri dvoch vlkoch si svorka preberie spoločný CHASE cieľ.
- [ ] Vlk pri súbežných stopách uprednostní čerstvé srnčie odtlačky; nevracia sa k už navštíveným stopám a pokračuje po novších.
- [ ] Po strate LOS vlk dôjde na posledné známe miesto, 2–3 sekundy očucháva okolie a až potom sa vráti k patrolovaniu.
- [ ] Pri zatvorených dverách vlk zostane na prístupnej strane a neprechádza cez stenu/dvere.
- [ ] Pri horiacom ohnisku vlk zastane pri okraji svetla, zobrazí vrčivý postoj a krúži okolo; nevbehne do ohňa.
- [ ] Pri dlhom naháňaní vlk postupne spomalí, vyčerpá sa a po úniku hráča prejde do SEARCH/odpočinku.
- [ ] Bez debug panelu sú z pózy čitateľné PATROL, TRACK, ALERT, CHASE a FLEE.
- Poznámka: Engine Lab prototyp; fyzické Android potvrdenie čaká na používateľa.

## Vizuálna kontrola — oceán a pobrežie

Táto kontrola je určená až po nasadení a zobrazení novej vykresľovacej úpravy. Neoznačuj nič bez fyzického zobrazenia na zariadení.

- [ ] Oceán má jemný farebný prechod a nie je rušivý pri hraní.
- [ ] Textúra vody nepôsobí ako opakujúca sa mriežka a neznižuje čitateľnosť.
- [ ] Pobrežná pena sedí na hranách piesku pri vode zo všetkých smerov.
- [ ] Pena sa nekreslí medzi susednými pevninskými dlaždicami.
- [ ] Pobrežie nebliká pri pohybe kamery ani zmene zoomu.
- [ ] Vizuálna úprava nespôsobuje citeľné spomalenie na Androide.

## 1. Spustenie a základné ovládanie

- [ ] Hra sa otvorí bez čiernej obrazovky alebo nekonečného načítania.
- [ ] Po štarte sa zobrazí ostrov, hráč a HUD.
- [ ] Joystick pohybuje hráčom všetkými smermi.
- [ ] Hráč sa nezasekáva pri pobreží a vie sa kĺzať popri prekážke.
- [ ] Šprint funguje podržaním/dvojitým ťuknutím podľa ovládania.
- [ ] Plíženie sa zapne a vypne; rýchlosť sa zmení.
- [ ] Úskok sa vykoná a cooldown zabráni okamžitému opakovaniu.
- [ ] Otvorenie inventára zablokuje pohyb.
- [ ] Otvorenie debug panelu zablokuje pohyb.
- [ ] Po zatvorení UI sa pohyb obnoví.
- [ ] Otočenie zariadenia portrait/landscape nerozbije HUD ani ovládanie.

## 2. Zber surovín a inventár

- [ ] Kontextové tlačidlo nájde najbližší predmet v dosahu.
- [ ] Jedným ťuknutím sa zoberie drevo.
- [ ] Jedným ťuknutím sa zoberie kameň.
- [ ] Jedným ťuknutím sa zoberie kokos.
- [ ] Jedným ťuknutím sa zoberie vlákno.
- [ ] Predmet mimo dosahu sa nedá zobrať.
- [ ] Pri plnom batohu sa predmet nestratí.
- [ ] Inventár sa dá otvoriť a zavrieť.
- [ ] Karty inventára sa dajú pohodlne stláčať prstom.
- [ ] Presun predmetu medzi okolím a batohom funguje jedným ťuknutím.
- [ ] „Zobrať užitočné“ zoberie dostupné predmety bez prekročenia kapacity.
- [ ] „Položiť 1“ položí jeden kus a zobrazí ho vo svete.

## 3. Hotbar a použitie predmetov

- [ ] Predmet sa dá priradiť do Slotu 1.
- [ ] Predmet sa dá priradiť do Slotu 2.
- [ ] Predmet sa dá priradiť do Slotu 3.
- [ ] Predmet sa dá priradiť do Slotu 4.
- [ ] Predmet sa dá priradiť do Slotu 5.
- [ ] Priradenie jedného predmetu do iného slotu odstráni jeho starú duplicitu.
- [ ] Ťuknutie na slot ho označí ako aktívny.
- [ ] Kokos sa dá zjesť cez tlačidlo Použiť.
- [ ] Krabie mäso sa dá zjesť cez tlačidlo Použiť.
- [ ] Podporované jedlo sa dá použiť potiahnutím prsta nahor na aktívnom slote.
- [ ] Po zjedení sa aktualizuje hlad/smäd a počet predmetov.
- [ ] Po reload-e zostanú priradenia hotbaru zachované.

## 4. Crafting a úvodný tutoriál

- [ ] Kamenná sekera sa vyrobí po dodaní surovín.
- [ ] Pri novom svete sú tri samostatné drevá viditeľné a dostupné do približne 4,5 dlaždice od spawn bodu.
- [ ] Pri novom svete sú dva samostatné kamene viditeľné a dostupné do približne 6 dlaždíc od spawn bodu.
- [ ] Kamenný oštep sa vyrobí po dodaní surovín.
- [ ] Ohnisko sa vyrobí po dodaní surovín.
- [ ] Plť 2×2 sa vyrobí po dodaní surovín.
- [ ] Celý reťazec sa dá dokončiť v jednom svete: sekera → oštep → ohnisko → plť.
- [ ] Vlákno potrebné na oštep a plť sa dá získať aj z vraku a opusteného tábora.
- [ ] Pri plnom batohu sa odmena landmarku nestratí; po uvoľnení miesta sa dá zobrať.
- [ ] Pred výrobou 8 kg plte sa dajú odložiť nepotrebné predmety bez straty a plť sa úspešne vyrobí.
- [ ] Krabia pasca sa vyrobí po dodaní surovín.
- [ ] Pri nedostatku surovín crafting nič nespotrebuje.
- [ ] Tutoriál postupuje: sekera → oštep → ohnisko → plť.
- [ ] Po dokončení tutoriálu úvodný panel zmizne.
- [ ] Po reload-e sa postup tutoriálu nestratí.

## 5. Krabia pasca

- [ ] Pasca sa dá umiestniť na pobrežnú dlaždicu.
- [ ] Pasca sa nedá umiestniť do vnútrozemia.
- [ ] Po umiestnení je pasca viditeľná na mape.
- [ ] Pasca sa dá nastražiť kokosom.
- [ ] Bez kokosu hra zobrazí zrozumiteľnú správu.
- [ ] Pred uplynutím času sa úlovok nedá vyzdvihnúť.
- [ ] Po približne 90 sekundách herného času je pasca pripravená.
- [ ] Krabie mäso sa dá vyzdvihnúť.
- [ ] Pri plnom inventári zostane úlovok v pasci.
- [ ] Pasca a jej stav návnady/času zostanú po reload-e zachované.

## 6. Orientačné body ostrova

- [ ] V 3 nových svetoch overiť, že sa objaví všetkých 7 landmarkov: vrak, vyhliadka, tábor, skrýša, jaskyňa, fľaša s mapou a kufor.
- [ ] Overiť, že landmarky nie sú prekryté, ležia na správnom teréne a sú od seba vizuálne rozlíšiteľné.


- [ ] Na pobreží sa dá objaviť vrak.
- [ ] Vrak sa dá prehľadať a odmena sa pridá do batohu.
- [ ] Vrak sa nedá vylootovať opakovane.
- [ ] Dá sa nájsť skalná vyhliadka.
- [ ] Po objavení vyhliadky sa odomkne skrytá skrýša.
- [ ] Skrýša sa pred objavením vyhliadky nezobrazuje ani nedá preskúmať.
- [ ] Po odomknutí sa skrýša dá nájsť a vykopať.
- [ ] Skrýša dá kamennú sekeru a vlákno.
- [ ] Skrýša sa nedá vylootovať opakovane.
- [ ] Dá sa nájsť opustený tábor.
- [ ] Dá sa nájsť a preskúmať jaskynný vchod.
- [ ] Dá sa nájsť fľaša s mapou a po jej otvorení sa zobrazí orientačný marker skrýše.
- [ ] Dá sa nájsť a otvoriť zabudnutý kufor.
- [ ] Tábor poskytne zásoby iba raz.
- [ ] Pri plnom inventári zostane odmena na mieste.
- [ ] Objavené a vylootované miesta zostanú uložené po reload-e.

## 7. Stavebný režim M2.1

Príprava: zapni debug režim cez `?debug=1`, pridaj suroviny a zatvor debug panel. Alebo nazbieraj potrebné drevo bežným hraním.

- [ ] Tlačidlo Stavať otvorí stavebný panel.
- [ ] Počas stavebného režimu sa hráč nehýbe.
- [ ] Pohyb kamery/svetu a náhľad umiestnenia fungujú pri ťukaní na mapu.
- [ ] Náhľad podlahy je zelený na platnom mieste.
- [ ] Náhľad je červený pri vode.
- [ ] Náhľad je červený mimo dosahu hráča.
- [ ] Podlaha sa dá postaviť na prázdnej súši za 4 drevo.
- [ ] Druhá podlaha na tej istej dlaždici sa odmietne.
- [ ] Stenu nemožno postaviť bez podlahy.
- [ ] Stenu možno postaviť na hrane podlahy za 2 drevo.
- [ ] Dvere možno postaviť na hrane podlahy za 3 drevo.
- [ ] Stena a dvere nemôžu zabrať tú istú hranu.
- [ ] Otočenie mení orientáciu steny/dverí.
- [ ] Strecha sa dá postaviť na podlahe za 3 drevo.
- [ ] Na jednej podlahe nemožno postaviť druhú strechu.
- [ ] Pri nedostatku dreva sa stavba neumiestni a nič sa nespotrebuje.
- [ ] Postavená stena blokuje pohyb cez svoju hranu.
- [ ] Pri stene sa dá kĺzať pozdĺž voľnej hrany.
- [ ] Zatvorené dvere blokujú prechod cez svoju hranu.
- [ ] Kontextové tlačidlo v dosahu zobrazí OTVORIŤ DVERE / ZATVORIŤ DVERE.
- [ ] Otvorené dvere umožnia prechod cez hranu.
- [ ] Po zatvorení dvere opäť blokujú prechod.
- [ ] Stav otvorených/zatvorených dverí zostane zachovaný po reload-e.
- [ ] Strecha je zvonka nepriehľadná.
- [ ] Keď hráč vstúpi na dlaždicu pod strechou, strecha spriehľadnie a odhalí interiér.
- [ ] Po odchode hráča sa strecha vráti do normálnej viditeľnosti.
- [ ] Tlačidlo Hotovo zavrie stavebný režim a obnoví pohyb.
- [ ] Stavby a ich pozície zostanú zachované po reload-e.
- [ ] Starší uložený svet bez stavieb sa načíta bez chyby.

## 8. Ukladanie, návrat do hry a čas

- [ ] Tlačidlo Uložiť zobrazí potvrdenie.
- [ ] Po reload-e sa obnoví pozícia hráča.
- [ ] Po reload-e sa obnoví inventár a hotbar.
- [ ] Po reload-e sa obnovia položené predmety a pasce.
- [ ] Po reload-e sa obnovia stavby.
- [ ] Po reload-e sa obnoví postup tutoriálu a orientačných bodov.
- [ ] Pri prepnutí do inej aplikácie sa hra uloží a simulácia sa pozastaví.
- [ ] Po návrate do hry sa čas strávený na pozadí nepripočíta.
- [ ] Po úplnom zatvorení a opätovnom otvorení prehliadača sa uloženie načíta.

## 9. Vizuál a výkon

- [ ] Hráč a dôležité objekty sú viditeľné aj na menšom displeji.
- [ ] Texty a tlačidlá sa neprekrývajú.
- [ ] Dotykové ciele sa dajú stlačiť bez neúmyselného pohybu.
- [ ] Inventár sa dá zvisle posúvať v portrait režime.
- [ ] Stavebný panel neprekrýva survival bary ani dôležité ovládanie.
- [ ] Drevo, kamene, kokos a vlákno majú na rôznych typoch terénu čitateľný tieň a jemný okraj; nezlievajú sa s podkladom.
- [ ] Vrak, tábor, vyhliadka, skrýša, jaskyňa, mapová fľaša a kufor majú čitateľný jednotný podklad a stále rozpoznateľné siluety.
- [ ] Objavené landmarky zostávajú v noci rozoznateľné, ale skryté landmarky sa neodhaľujú svetelným obrysom.
- [ ] Overiť pinch zoom dvoma prstami: plynulé priblíženie aj oddialenie, bez posunu hráča a bez konfliktu s joystickom.
- [ ] Overiť, že tretí dotyk nevyvolá skok zoomu a že po zrušení dotyku zostane ovládanie funkčné.
- [ ] Pri minime 0,75× a maxime 1,6× nesmú na okrajoch mapy vznikať prázdne pásy ani blikanie terénu.
- [ ] Nočné stmavenie musí pokrývať celú obrazovku rovnako pri 0,75×, 1× aj 1,6×.
- [ ] Pri získaní mapovej indície z fľaše musí značka skrýše zostať viditeľná pri oddialení aj priblížení.
- [ ] Hra zostáva plynulá pri pohybe a otáčaní zariadenia.
- [ ] V debug režime nie sú opakované chyby v konzole/paneli.

## 10. Záznam chyby

Pri každej chybe doplň:
- Dátum a zariadenie:
- Číslo sekcie a presný krok:
- Čo som urobil:
- Čo sa malo stať:
- Čo sa naozaj stalo:
- Screenshot / krátky záznam:
- Opakuje sa chyba po obnovení hry? Áno / Nie

## 11. História zmien, ktoré treba testovať

### M1 — základ hry a mobilné ovládanie
- [ ] Canvas/izometrický ostrov, pohyb, kolízie pobrežia a hranice mapy.
- [ ] Zber dreva, kameňa, kokosu a vlákna; inventár s limitom 16 kg.
- [ ] Crafting sekery, oštepu, ohniska a plte; úvodný tutoriál.
- [ ] Survival ukazovatele HP, hlad, smäd a teplota.
- [ ] Mobilný joystick, šprint, plíženie a úskok.
- [ ] One-Tap inventár, položené predmety a päť slotov hotbaru.
- [ ] Nočný cyklus a lokálne osvetlenie.
- [ ] Autosave a pauza pri skrytí aplikácie.

### M1.3 — obsah štartovacieho ostrova
- [ ] Krabia pasca: crafting, pobrežné umiestnenie, kokosová návnada, čas čakania, zber a Save/Load.
- [ ] Pobrežný vrak s jednorazovou korisťou.
- [ ] Skalná vyhliadka.
- [ ] Opustený tábor s jednorazovými zásobami.
- [ ] Skrytá skrýša odomknutá objavením vyhliadky.

### M2.1 — stavba základne (aktuálny míľnik)
- [ ] Režim stavby, výber podlahy/stien/dverí/strechy a rotácia.
- [ ] Zelený/červený náhľad a validácia dosahu, terénu, podlahy a materiálov.
- [ ] Ukladanie stavieb v Save v7.
- [ ] Izometrické vykreslenie stavebných dielov.
- [ ] Kolízie hráča so stenami a dverami; otvorenie/zatvorenie dverí.
- [ ] Spriehľadnenie strechy pri vstupe hráča do interiéru.

### Pravidlo aktualizácie tohto súboru
Každú novú hernú zmenu pridaj do histórie zmien a do príslušnej testovacej sekcie ako nezaškrtnutý krok. Zaškrtni ju až po potvrdení na reálnom Androide. Automatické testy zapisuj oddelene v `plan.md`.


### M2.1 — interaktívne dvere (nová zmena)
- [ ] Dvere sa po postavení začínajú ako zatvorené.
- [ ] Zatvorené dvere blokujú pohyb.
- [ ] Kontextová akcia dvere otvorí a umožní prechod.
- [ ] Kontextová akcia dvere zatvorí a znovu zablokuje prechod.
- [ ] Stav dverí sa uloží a obnoví po reload-e.


### M2.2 — drevená truhlica (nová zmena)
Príprava: postav podlahu, nazbieraj 5 dreva a v režime Stavať vyber Truhlica.

- [ ] Truhlicu možno postaviť iba na existujúcej podlahe.
- [ ] Druhá truhlica na rovnakej podlahe sa odmietne.
- [ ] Truhlica stojí 5 dreva a pri neplatnom umiestnení sa drevo nespotrebuje.
- [ ] Truhlica je na mape viditeľná ako drevená debna.
- [ ] Kontextové tlačidlo v dosahu zobrazí OTVORIŤ TRUHLICU.
- [ ] Otvorenie truhlice zobrazí samostatné úložné okno.
- [ ] Tlačidlo Uložiť 1 presunie jeden kus z batohu do truhlice.
- [ ] Tlačidlo Vybrať 1 presunie jeden kus z truhlice do batohu.
- [ ] Batoh si zachová limit 16 kg a pri nedostatku miesta sa predmet nevyberie.
- [ ] Truhlica prijme najviac 30 kusov spolu.
- [ ] Pri plnej truhlici sa predmet v batohu nestratí.
- [ ] Obsah truhlice a jej pozícia zostanú zachované po reload-e.
- [ ] Otvorené úložné okno zablokuje pohyb hráča.
- [ ] Zavretie úložného okna obnoví pohyb.


### M2.2 — hromadný presun truhlice (nová zmena)
- [ ] Tlačidlo „Uložiť všetko“ prenesie všetky dostupné predmety z batohu.
- [ ] Ak je truhlica takmer plná, uloží iba toľko kusov, koľko sa zmestí; zvyšok ostane v batohu.
- [ ] Tlačidlo „Vybrať všetko“ prenesie dostupné predmety do batohu.
- [ ] Ak by vybratie prekročilo hmotnostný limit 16 kg, prenesie iba toľko kusov, koľko sa zmestí.
- [ ] Predmety, ktoré sa nezmestia do truhlice alebo batohu, sa nestratia.
- [ ] Po hromadnom presune sa správne aktualizujú počty, kapacita a hmotnosť.
- [ ] Po hromadnom presune a reload-e zostanú obsahy batohu a truhlice zachované.


### M2.3 — plť Tier 1: nastupovanie, plavba a vystupovanie (nová zmena)
Príprava: vyrob plť, postav sa na pláž pri vode, vyber plť v inventári a použi „Spustiť plť“.

- [ ] Plť sa dá spustiť iba pri pobreží a spotrebuje sa iba pri úspešnom umiestnení.
- [ ] Plť je po spustení viditeľná na vode.
- [ ] Keď sa hráč priblíži k plti, kontextové tlačidlo zobrazí „NASTÚPIŤ NA PLŤ“.
- [ ] Ťuknutie na akciu presunie hráča na plť.
- [ ] Po nastúpení sa kontextové tlačidlo zmení na „VYSTÚPIŤ“.
- [ ] Joystickom/WASD sa plť pohybuje dopredu, dozadu a do strán.
- [ ] Hráč zostáva počas plavby na plti a jeho poloha kopíruje trup.
- [ ] Plť sa zastaví pri náraze na súš a nedokáže prejsť cez ostrov.
- [ ] Plť neprejde mimo hranice mapy ani cez inú plť.
- [ ] Vystúpenie pri brehu položí hráča na bezpečnú susednú pevninu.
- [ ] V hlbokej vode sa nedá vystúpiť a hráč nespadne do vody.
- [ ] Po reload-e zostane poloha plte a hráčov stav na palube zachovaný.
- [ ] Po vystúpení a reload-e hráč zostane na pevnine a plť ostane na vode.
- [ ] Na plti sa nespúšťa úskok ani pozemný pohyb.
- [ ] Plavba funguje v portrait aj landscape orientácii.


### M2.3 — fyzický trup plte 2×2 a pádlovanie (nová zmena)
- [ ] Plť má viditeľnú plochu 2×2 dlaždice, nie iba malý symbol.
- [ ] Plť sa pri spustení umiestni na súvislú voľnú vodnú plochu 2×2 pri pobreží.
- [ ] Plť sa neumiestni, ak čo i len jedna zo štyroch buniek trupu zasahuje súš.
- [ ] Plť sa nedá spustiť cez inú plť.
- [ ] Hráč nastupuje do stredu plošiny a zostáva na nej.
- [ ] Pri plavbe sa kontrolujú všetky štyri bunky trupu.
- [ ] Pri kontakte ktorejkoľvek časti trupu so súšou sa plť zastaví.
- [ ] Plť sa zastaví pred hranicou mapy aj pri kolízii s druhou plťou.
- [ ] Pri pohybe sa animuje pádlo; pri státí sa pohyb pádla upokojí.
- [ ] Plť sa vizuálne pohupuje na vode bez roztrasenia hráča.
- [ ] Po uložení a reload-e zostane poloha a orientácia 2×2 plte správna.
- [ ] Vystúpenie je možné na bezpečný breh po obvode 2×2 trupu.

- [ ] Pri diagonálnom pádlovaní popri pobreží plť zastaví iba blokovanú os a pokračuje pozdĺž voľnej osi.
- [ ] Pri zablokovaní oboch osí sa plť bezpečne zastaví bez preniknutia do súše.


### M2.4 — rozšírenie plte Tier 1 z 2×2 na 3×3 (nová zmena)
Príprava: nazbieraj 4 naplavené drevá, 3 liany a 2 vlákna. Priblíž sa k plti, otvor batoh a použi panel Vylepšenie plte.

- [ ] Naplavené drevo sa dá nájsť a pozbierať na pláži.
- [ ] Liana sa dá nájsť a pozbierať vo vnútrozemí.
- [ ] Staré uložené hry sa načítajú bez chyby a nové suroviny začínajú na nule.
- [ ] Pri plti 2×2 sa v batohu zobrazí panel Vylepšenie plte.
- [ ] Bez 4 naplavených driev, 3 lián a 2 vlákien je tlačidlo upgradu vypnuté.
- [ ] Po úspešnom rozšírení sa spotrebujú presne 4 naplavené drevá, 3 liany a 2 vlákna.
- [ ] Plť sa rozšíri na 3×3 na tom istom mieste bez resetovania polohy a smeru.
- [ ] Ak je v rozšírenej ploche súš alebo iná plť, upgrade sa odmietne a materiály zostanú.
- [ ] Po rozšírení zostáva hráč na palube v strede plte, ak upgrade vykoná z paluby.
- [ ] Väčšia plť má viditeľne väčší trup a správne vykreslenie.
- [ ] Plť 3×3 kontroluje všetkých 9 buniek pri plavbe a zastaví sa pred súšou.
- [ ] Vystupovanie z plte 3×3 funguje na bezpečný breh po jej obvode.
- [ ] Po Save/Load zostane veľkosť plte 3×3, poloha a smer zachované.

- [ ] Pri plavbe 3×3 plť nezmizne predčasne na okraji obrazovky; celý trup ostáva vykreslený až po opustenie viewportu.
- [ ] Počas upgradu z paluby zostane postava vystredená na väčšom trupe.


### M2.5 — kotvenie plte (nová zmena)
Príprava: spusti hru, vyrob plť a priblíž sa k nej; ovládanie kotvy je v inventári pri plti.

- [ ] Panel Kotvenie plte sa zobrazí iba v dosahu plte alebo počas pobytu na palube.
- [ ] Tlačidlo zobrazí ZAKOTVIŤ PLŤ pri uvoľnenej kotve.
- [ ] Po zakotvení sa text zmení na ODKOTVIŤ PLŤ.
- [ ] Zakotvená plť sa nepohybuje pri žiadnom smere joysticku.
- [ ] Pri pokuse o pádlovanie zakotvená plť neprenikne do súše ani sa neposunie.
- [ ] Z zakotvenej plte možno bezpečne vystúpiť na breh.
- [ ] Po vystúpení zostane plť zakotvená.
- [ ] Po opätovnom nastúpení možno kotvu uvoľniť.
- [ ] Po odkotvení sa plť opäť pohybuje joystickom.
- [ ] Vizuálne je na plti viditeľná kotviaca reťaz a kotva.
- [ ] Kotvenie funguje na plti 2×2 aj 3×3.
- [ ] Po Save/Load zostane zakotvený stav zachovaný.
- [ ] Staršia uložená plť sa načíta ako odkotvená.


### M2.5 — stav automatického overenia
- Automatické CI: **115/115 úspešných**, run 49777759706.
- GitHub Pages: deployment úspešný, run 49777759646.
- Všetky položky vyššie zostávajú nezaškrtnuté až do osobného testu na Androide.


### M2.6 — príprava obdĺžnikového trupu 3×4
- [ ] Existujúca plť 2×2 a rozšírená 3×3 vyzerajú a pohybujú sa rovnako ako pred zmenou.
- [ ] Pri testovacej plti 3×4 sa zobrazuje trup v správnom pomere, bez orezania pri okraji obrazovky.
- [ ] Hráč zostáva v strede paluby počas plavby.
- [ ] Plť 3×4 neprejde cez súš ani hranicu mapy.
- [ ] Plť 3×4 rešpektuje všetkých 12 buniek vodného priestoru.
- [ ] Vystupovanie funguje z celého obvodu obdĺžnikového trupu.
- [ ] Save/Load zachová rozmery 3×4.
- [ ] Staré uloženia s plťou 2×2 alebo 3×3 zostanú nezmenené.

Poznámka: bežná hra zatiaľ nevyrába Tier 2. Test obdĺžnikového trupu je technická príprava; neobchádzaj chýbajúce materiálové a crafting závislosti.


### M2.6 — automatické overenie
- CI run 49802626182: **117/117 testov úspešných**.
- GitHub Pages deployment run 49802626889: úspešný.
- Android položky vyššie zostávajú nezaškrtnuté až do osobného testu.


### M3.1 — zmysly a pripravenosť na zvieraciu AI
Poznámka: táto etapa zatiaľ pridáva testované logické základy. Kým sa nepridajú viditeľné zvieratá, nasledujúce kontroly zostávajú čakajúce a nič z nich netreba označiť ako otestované.

- [ ] Zvieratá vidia hráča iba v rámci svojho zorného poľa a dosahu.
- [ ] Stena alebo zatvorené dvere zablokujú priamy výhľad zvieraťa.
- [ ] Otvorené dvere umožnia priamy výhľad.
- [ ] Hlasná udalosť je počuteľná z väčšej vzdialenosti než tichá udalosť.
- [ ] Stena/zatvorené dvere znížia dosah počuteľnosti.
- [ ] Zvieratá zachytia pach hráča iba vtedy, keď vietor fúka od hráča smerom k nim.
- [ ] Zmena smeru vetra zmení smer šírenia pachu.
- [ ] Stealth zníži pravdepodobnosť/dosah odhalenia podľa neskoršej integrácie AI.
- [ ] Pri otvorení inventára alebo pozastavení hry sa AI správa podľa pravidiel simulácie a nepreskakuje čas.



### M3.1 — stav automatického overenia
- Logické testy zmyslov: **122/122 úspešných** (run `49803553541`).
- Zatiaľ nejde o Android runtime test; všetky položky M3.1 vyššie zostávajú nezaškrtnuté, kým nebudú pridané a viditeľné zvieratá.
- GitHub Pages deploy run `49803553048` zlyhal pri opakovanom pokuse pre duplicitný artefakt `github-pages`; nasadenie tejto verzie preto zatiaľ nie je potvrdené.


### Technické štandardy webovej hry — nové pravidlá
- Referenčný dokument: [`WEB_TECHNICAL_STANDARDS.md`](https://github.com/nosayy/Island-Survival-Coop/blob/main/WEB_TECHNICAL_STANDARDS.md).
- [ ] Otestovať dotykové ovládanie po každej zmene Pointer Events / `touch-action` na fyzickom Androide.
- [ ] Skontrolovať HUD v portrait/landscape, pri systémových výrezoch a pri rôznych DPR.
- [ ] Overiť, že modálne okná blokujú vstup do sveta a správne vracajú fokus.
- [ ] Zmerať FPS a frame-time na fyzickom zariadení po zmenách renderera; automatické testy nenahrádzajú Android test.
- [ ] Overiť pozastavenie a obnovenie hry po skrytí/vrátení aplikácie bez skoku herného času.


### Register služieb/API — Android dopad
- Výskumný inventár a stavy služieb sú v `WEB_TECHNICAL_STANDARDS.md`, sekcia 13.
- [ ] Overiť GitHub Pages štart a načítanie hry v Android Chrome aj pri obnovení stránky.
- [ ] Otestovať offline štart a cache až po prípadnom zavedení Service Worker.
- [ ] Otestovať IndexedDB migráciu až po jej prípadnom zavedení; dovtedy sa nemení existujúci save systém.
- [ ] Otestovať PeerJS/WebRTC medzi dvoma fyzickými Android zariadeniami cez rozdielne siete vrátane reconnectu; tento test patrí do M7.
- Poznámka: Žiadna z vyššie uvedených budúcich integrácií sa nepovažuje za hotovú ani Androidom overenú.


### Výskum survival hier — Android akceptačné zásady
- [ ] Overiť, že základné herné slučky (zbieranie, výroba, stavanie, návrat na loď) sú pohodlné jedným palcom aj v landscape režime.
- [ ] Overiť čitateľnosť varovaní pred zvieraťom, nebezpečenstvom prostredia a nočnou hrozbou na fyzickom Android zariadení.
- [ ] Overiť, že kontextové akcie pri zvieratách a objektoch neprekrývajú joystick ani hotbar.
- [ ] Overiť výkon pri súčasnom vykreslení hráča, zvierat, vegetácie a efektov počasia.
- [ ] Overiť, že uloženie/načítanie zachová stav zvierat a ich deterministické správanie po implementácii AI.
- Poznámka: Výskum nepridáva nové herné funkcie. Všetky Android testy zostávajú nezaškrtnuté, kým ich používateľ fyzicky nevyskúša.


## M1–M2 gap audit — doplňujúce Android akceptačné body
Nasledujúce funkcie ešte nie sú potvrdené ako implementované. Položky sú prípravou na budúce fyzické testy; neodškrtávať, kým nebudú implementované a osobne otestované.
### M1 — chýbajúce alebo neoverené požiadavky
- [ ] Dokončiť M1 test v portrait aj landscape vrátane štartu novej hry a obnovenia uloženia.
- [ ] Overiť, že úvodný tutoriál trvá približne 2–3 minúty a prvá plť je dosiahnuteľná približne za 5–8 minút.
- [ ] Overiť 5-slotový Smart Hotbar a swipe-up použitie na fyzickom Androide.
- [ ] Overiť reálne používanie sekery pri zbere/ťažbe po implementácii.
- [ ] Overiť oštep až po rozhodnutí, či jeho bojová funkcia patrí do M1 alebo neskoršieho míľnika.
- [ ] Otestovať jaskyňu, mapovú fľašu a kufor po ich implementácii.
- [ ] Overiť vizuálny zvukový radar a jeho čitateľnosť na malom displeji.
### M2 — chýbajúce alebo neoverené požiadavky
- [ ] Otestovať Offset Ghost približne 2 dlaždice pred hráčom a pohyb hráča počas polohovania.
- [ ] Otestovať In-Place Upgrade bez odstránenia a opätovného kladenia objektu.
- [ ] Preplaviť sa na Ring 1 ostrov, preskúmať ho a bezpečne sa vrátiť.
- [ ] Overiť zmenu prílivu/odlivu a odkrytie/zaplavenie pobrežných miest.
- [ ] Otestovať vlečnú sieť, jej zber a vyzdvihnutie úlovku.
- [ ] Otestovať poškodenie a opravu plte.
- [ ] Otestovať živé hlavné menu, tri samostatné save sloty a JSON export/import.
- [ ] Otestovať skutočnú Tier 2 plachetnicu 3×4 vrátane plachty a ovládania podľa vetra.
- Poznámka: M1/M2 zostávajú otvorené. Automatické testy nenahrádzajú fyzickú Android akceptáciu.


# NOVÝ ZÁVÄZNÝ ANDROID AKCEPTAČNÝ PLÁN — M1 → M2

Používateľ odškrtáva iba po fyzickom otestovaní na Android mobile/tablete. Automatické testy ani úspešný deploy nie sú Android potvrdením. Tieto body sú usporiadané podľa hlavného plánu; nič sa nepovažuje za otestované vopred.

## M1 — najprv štartovací ostrov
### M1-A: základná regresia
- [ ] Nová hra sa spustí bez chyby v portrait.
- [ ] Nová hra sa spustí bez chyby v landscape.
- [ ] Joystick, chôdza, beh, stealth a úskok reagujú správne.
- [ ] Hráč neprechádza cez vodu/nepriechodné prekážky a nezasekáva sa na pobreží.
- [ ] Kontextová akcia vyberie správny cieľ a neprekrýva ovládanie.
- [ ] Inventár sa dá otvoriť, použiť a zavrieť bez nechceného pohybu hráča.
- [ ] Autosave, reload a úplné zatvorenie/obnovenie prehliadača zachovajú svet.
- [ ] Po prepnutí aplikácie na pozadie sa hra pozastaví a po návrate nepreskočí herný čas.
- [ ] Nočné osvetlenie a čitateľnosť sveta sú prijateľné.

### M1-B: tutoriál, nástroje a pasca (po implementácii chýbajúcich funkcií)
### M1-B: ohnisko – palivo a varenie (nová implementácia)
- [ ] Kontextové tlačidlo otvorí panel správneho ohniska v dosahu.
- [ ] Jedno drevo pridá 3 minúty paliva a naplavené drevo 2 minúty; zásoba sa zastaví na 10 minútach.
- [ ] Zapálené ohnisko poskytuje teplo a nočnú svetelnú auru; po minutí paliva sa samo vypne.
- [ ] Manuálne zhasnutie zastaví oheň, ale zachová zvyšné palivo; opätovné zapálenie pokračuje zo zvyšnej zásoby.
- [ ] Počas horenia možno pridať ďalšie drevo bez zhasnutia ohňa.
- [ ] Surové krabie mäso sa dá vložiť na oheň a po 24 sekundách aktívneho horenia sa zmení na pečené.
- [ ] Ak sa oheň počas pečenia uhasí, odpočet sa pozastaví a po opätovnom zapálení pokračuje.
- [ ] Hotové mäso možno vyzdvihnúť; pri plnom batohu zostane v ohnisku bez straty.
- [ ] Pečené mäso sa dá priradiť do hotbaru, zjesť a obnoví viac hladu než surové.
- [ ] Po zatvorení panelu, reload-e a obnovení hry sa zachová palivo, zapálenie aj rozpracované/hotové jedlo.
- [ ] Panel blokuje pohyb hráča, dá sa zavrieť tlačidlom aj Escape a funguje v portrait aj landscape.

### M1-B: kamenná sekera — nová funkcia na otestovanie
- [ ] Stromy sú vizuálne rozpoznateľné od naplaveného dreva na zemi.
- [ ] Pri strome bez sekery kontextová akcia oznámi, že je potrebná kamenná sekera.
- [ ] Po vyrobení/ získaní sekery sa pri strome zobrazí akcia VYRÚBAŤ STROM.
- [ ] Vyrúbanie pridá presne 2 drevá.
- [ ] Vyrúbaný strom zmizne a nedá sa získať druhýkrát.
- [ ] Ak je batoh plný, strom zostane na mieste a drevo sa nestratí.
- [ ] Po uložení a opätovnom načítaní zostane vyťažený strom vyťažený.
- [ ] Akcia funguje dotykom v portrait aj landscape režime.

- [ ] Tutoriál od začiatku po ukončenie trvá približne 2–3 minúty.
- [ ] Prvá plť je pri bežnom hraní vyrobiteľná približne za 5–8 minút.
- [ ] Kamenná sekera má funkčný účinok pri určených zdrojoch a správnu spätnú väzbu.
- [ ] Oštep sa zobrazuje ako predmet; boj sa testuje až po implementácii M3.4.
- [ ] Krabia pasca sa dá vyrobiť, umiestniť na pobreží, nabiť kokosom a vyzdvihnúť úlovok.
- [ ] Pri plnom batohu úlovok zostane v pasci a nestratí sa.

### M1-C: ostrovné objavy (po implementácii)
- [ ] Jaskyňa je viditeľná, prístupná a bezpečne preskúmateľná.
- [ ] Fľaša s mapou sa dá objaviť a jej informácia/marker sa správne uloží.
- [ ] Kufor/skrýša dá jednorazovú korisť a nedá sa opakovane vylootovať.
- [ ] Vrak, vyhliadka, tábor, skrýša, jaskyňa, fľaša a kufor sa neprekrývajú a dajú sa nájsť.
- [ ] Objavy a odmeny prežijú Save/Load.

### M1-D: HUD a hotbar (Android akceptácia)
- [ ] Všetkých 5 slotov hotbaru je čitateľných a dosiahnuteľných palcom.
- [ ] Priradenie predmetu do slotu funguje a prežije Save/Load.
- [ ] Swipe-up použije vybraný predmet bez náhodného pohybu/scrollu stránky.
- [ ] Hotbar sa neprekrýva s joystickom, kontextovým tlačidlom ani bezpečnými okrajmi displeja.
- [ ] Portrait aj landscape zachovávajú čitateľnosť a ovládateľnosť.

## M2 — až po uzavretí M1
### M2.1: stavanie
- [ ] Offset Ghost sa zobrazuje približne 2 dlaždice pred hráčom.
- [ ] Hráč sa môže pohybovať počas polohovania Ghostu.
- [ ] Rotácia, potvrdenie a zrušenie sú pohodlné na dotyk.
- [ ] Neplatné umiestnenie je jasne označené a nespotrebuje materiály.
- [ ] Dosah a kolízie fungujú; steny/dvere blokujú správne hrany.
- [ ] Dvere sa otvárajú/zatvárajú a stav sa uloží.
- [ ] In-Place Upgrade zachová objekt a jeho obsah/stav.
- [ ] Strecha spriehľadnie pri hráčovi pod ňou.

### M2.2: truhlica
- [ ] Truhlica sa dá postaviť iba na platnú podlahu.
- [ ] Presun 1 kusu a hromadný presun fungujú oboma smermi.
- [ ] Limit 30 kusov je správne vynútený.
- [ ] Hmotnostný limit batohu je dodržaný.
- [ ] Pri plnej truhlici/batohu sa predmet nestratí.
- [ ] Obsah truhlice prežije reload a úplné zatvorenie hry.

### M2.3: plť Tier 1
- [ ] Nastúpenie a vystúpenie funguje zo všetkých bezpečných strán.
- [ ] Pádlovanie funguje joystickom a hráč sa na palube správne centruje.
- [ ] Plť nekoliduje s pevninou ani hranicou mapy; pobrežné kĺzanie je prirodzené.
- [ ] Kotvenie zastaví pohyb a odkotvenie ho obnoví.
- [ ] Rozšírenie 2×2 na 3×3 zachová pozíciu, smer a hráča na palube.
- [ ] Save/Load zachová veľkosť, polohu, smer a kotvu.
- [ ] Vlečná sieť funguje podľa implementovaných pravidiel a úlovok sa nestráca.
- [ ] Poškodenie plte a oprava správne menia stav a spotrebujú iba platné suroviny.

### M2.4: Ring 1 a príliv/odliv
- [ ] Ring 1 ostrovy sa vygenerujú a majú odlišné biomy/zdroje.
- [ ] Hráč sa dokáže plaviť medzi ostrovmi a vrátiť sa na objavený ostrov.
- [ ] Objavené ostrovy a zmeny sveta prežijú Save/Load.
- [ ] Odliv odhalí určené pobrežné zdroje a miesta.
- [ ] Príliv zaplaví určené nízke pobrežné dlaždice podľa pravidiel.
- [ ] Zmena hladiny nespôsobí zaseknutie hráča/plte ani stratu postavených vecí.

### M2.5: menu a save sloty
- [ ] Živé hlavné menu sa načíta a tlačidlá reagujú.
- [ ] Tri save sloty sú oddelené; uloženie jedného neprepíše druhý.
- [ ] Pokračovať otvorí správny slot.
- [ ] JSON export vytvorí zálohu správneho sveta.
- [ ] JSON import validuje dáta a obnoví zálohu.
- [ ] Neplatný/poškodený JSON neprepíše platný svet.
- [ ] Starý single-save sa bezpečne migruje do prvého slotu.

### M2.6: Tier 2 plachetnica
- [ ] Upgrade existujúcej plte na 3×4 zachová jej identitu a obsah.
- [ ] Plachta reaguje na smer a silu vetra.
- [ ] Kormidlo, plaváky, kotva a ostatné moduly majú funkciu.
- [ ] Zberač dažďa, sušič rýb a držiak harpúny sa dajú použiť.
- [ ] 12-bunkový pôdorys má správne kolízie a hranice.
- [ ] Plachetnica sa uloží a obnoví bez zmeny rozmerov/stavu.

## Záverečná Android akceptácia
- [ ] M1 kompletne potvrdený používateľom.
- [ ] M2 kompletne potvrdený používateľom.
- [ ] Aspoň jeden dlhší test hrania bez straty uloženia alebo zaseknutia.
- [ ] Používateľ výslovne potvrdil, že M1/M2 sú pripravené na ďalšiu etapu.

**Poznámka:** Sound radar sa testuje až po implementácii zvukových udalostí v M4.4; nie je podmienkou M1. Nezaškrtávať budúce body skôr, než príslušná funkcia existuje.


### M1-C — jaskyňa, fľaša s mapou a kufor (nový Android test)
- [ ] Ak sú pri sebe už preskúmaný landmark a dostupný landmark, kontextové tlačidlo musí ponúknuť dostupnú korisť.
- [ ] Jaskynný vchod je na ostrove viditeľný, zrozumiteľný a dá sa k nemu bezpečne prísť.
- [ ] Jaskyňa sa dá preskúmať kontextovým tlačidlom a dá jednorazové zásoby.
- [ ] Pri plnom batohu zostane jaskynná korisť dostupná.
- [ ] Fľaša na pobreží je viditeľná a dá sa otvoriť dotykom.
- [ ] Prečítanie mapy zobrazí spätnú väzbu a príznak mapovej stopy prežije Save/Load.
- [ ] Kufor je vizuálne odlíšiteľný, dá sa otvoriť a poskytne jednorazovú korisť.
- [ ] Pri plnom batohu zostane obsah kufra zachovaný.
- [ ] Nové landmarky sa na štartovacom ostrove neprekrývajú s existujúcimi bodmi.
- [ ] Všetky tri objavy fungujú v portrait aj landscape režime.


### M1-D — päťslotový hotbar a swipe-up (Android test)
- [ ] Zobrazuje sa päť slotov a všetkých päť sa zmestí bez prekrytia ovládania.
- [ ] Predmet sa dá priradiť do piateho slotu z inventára.
- [ ] Priradenie predmetu do iného slotu odstráni jeho starú duplicitu.
- [ ] Krátke ťuknutie vyberie slot bez použitia predmetu.
- [ ] Potiahnutie prstom nahor na slote použije kokos a obnoví hlad/smäd.
- [ ] Potiahnutie prstom nahor na slote použije krabie mäso a obnoví hlad.
- [ ] Potiahnutie na prázdnom alebo nepoužiteľnom slote nič nespotrebuje a zobrazí spätnú väzbu.
- [ ] Päť slotov a ich priradenia zostanú zachované po reload-e a Save/Load.
- [ ] Hotbar sa pohodlne ovláda v portrait aj landscape režime a neprekrýva joystick ani akčné tlačidlá.


## Android konkurenčný audit — nové akceptačné body
- [ ] Hlavné akčné tlačidlo má dostatočne veľkú plochu (cieľ 80–84 px) a dá sa pohodlne stláčať pravým palcom.
- [ ] Všetkých päť hotbar slotov má minimálne 48×48 px a neprekrýva joystick ani akčné tlačidlá.
- [ ] Malé tlačidlá menu, craftingu a inventára majú minimálne 48 px výšku alebo rozšírený bezpečný hitbox.
- [ ] Medzi susednými ovládacími prvkami je dostatočný odstup; nechcené dotyky nespúšťajú susednú akciu.
- [ ] Landscape na mobile aj tablete používa zámerné rozloženie; portrait zostáva čitateľný a ovládateľný.
- [ ] Safe-area insets a systémové gestá Androidu neblokujú žiadne ovládanie.
- [ ] Päťslotový hotbar a swipe-up fungujú pri bežnom hraní bez nechceného použitia predmetu pri krátkom ťuknutí.
- [ ] Vizuál landmarkov, surovín, budov a hráča používa konzistentný izometrický uhol, mierku, tieň a materiály.
- [ ] Porovnať základňu tieňa a svetlého okraja landmarkov so zberateľnými surovinami pri dennom aj nočnom osvetlení; overiť, že jemný okraj nezlieva objekty s terénom.
- [ ] Pri zníženom výkone zostáva čitateľnosť objektov a akčných ikon zachovaná.
- Poznámka: CSS úpravy sú implementované, ale žiadny bod sa nezaškrtne bez fyzickej Android kontroly.


### M1-D — vizuál terénu a stromov (nová kontrola)
- [ ] Tráva má jemné farebné variácie a nevytvára rušivú štvorcovú mriežku.
- [ ] Piesok a skaly sú farebne odlíšené, ale stále patria do rovnakého svetelného štýlu.
- [ ] Strom má čitateľnú izometrickú siluetu a nevyzerá ako plochá kruhová ikona.
- [ ] Tieň stromu sedí na zemi a neruší okolité objekty.
- [ ] Terén a stromy zostávajú ostré a čitateľné pri priblížení/oddialení a pri pohybe kamery.
- [ ] Detaily terénu neprekážajú rozpoznaniu zdrojov ani landmarkov.
- [ ] Pri dlhšom hraní nevzniká viditeľný pokles výkonu.
- Všetky body zostávajú nezaškrtnuté do fyzickej Android kontroly.


### M1-D — zberateľné zdroje a materiály (nová kontrola)
- [ ] Všetky zdroje majú jednotný mäkký tieň pri kontakte so zemou.
- [ ] Drevo je odlíšiteľné od naplaveného dreva aj pri menšom priblížení.
- [ ] Kameň a kokos majú objemové svetlo/tieň a nestrácajú čitateľnosť na svetlom piesku.
- [ ] Zdroje nevyzerajú ako ploché emoji alebo náhodné ikony položené na mape.
- [ ] Zdroje sa vizuálne neprekrývajú s kontextovým tlačidlom a ich hitboxy sa nezmenili.
- [ ] Pri pohybe kamery zostáva tieň priamo pod objektom.


## 12. M1 doplnenie — päťslotový hotbar a nové landmarky (2026-12-16)

Tieto funkcie sú implementované v kóde a majú automatické testy. Nižšie uvedené body sú výhradne fyzické Android overenie; nič sa neoznačuje ako hotové, kým ich používateľ osobne nevyskúša.

### Päťslotový Smart Hotbar
- [ ] Zobrazuje sa všetkých 5 slotov vrátane piateho.
- [ ] Predmet sa dá priradiť do Slotu 5.
- [ ] Priradenie predmetu do iného slotu odstráni jeho predchádzajúcu duplicitu.
- [ ] Krátke ťuknutie vyberie slot bez použitia predmetu.
- [ ] Potiahnutie nahor na slote použije kokos a obnoví potreby podľa pravidiel.
- [ ] Potiahnutie nahor na slote použije krabie mäso.
- [ ] Potiahnutie na prázdnom/nepoužiteľnom slote nič nespotrebuje.
- [ ] Päť slotov a priradenia prežijú reload a obnovenie hry.
- [ ] Hotbar sa neprekrýva s joystickom, kontextovým tlačidlom ani bezpečnými okrajmi displeja v portrait aj landscape.

### Jaskyňa, mapová fľaša a kufor
- [ ] Jaskynný vchod je na ostrove viditeľný a dá sa nájsť.
- [ ] Preskúmanie jaskyne poskytne jednorazovú odmenu.
- [ ] Pri plnom batohu zostane jaskynná odmena dostupná.
- [ ] Fľaša s mapou je viditeľná na pobreží a dá sa otvoriť dotykom.
- [ ] Po prečítaní mapy sa zobrazí zrozumiteľná spätná väzba a orientačný marker skrýše.
- [ ] Mapová stopa a stav fľaše prežijú Save/Load.
- [ ] Zabudnutý kufor je viditeľný a dá sa otvoriť.
- [ ] Kufor poskytne jednorazovú korisť; pri plnom batohu sa obsah nestratí.
- [ ] Všetky landmarky sú od seba vizuálne odlíšené a dajú sa nájsť v portrait aj landscape.

### Úvodná slučka — časovanie
- [ ] Od čistého štartu po dokončenie tutoriálu uplynú približne 2–3 minúty.
- [ ] Prvá plť je pri bežnom hraní vyrobiteľná približne za 5–8 minút.
- [ ] Zaznamenať skutočný čas, seed sveta a prípadné miesta, kde hráč nevie nájsť potrebné suroviny.

**Stav:** všetky body v tejto sekcii čakajú na fyzické potvrdenie používateľom na Androide. CI úspech nie je Android akceptácia.

- [ ] Pri oddialení musia zostať viditeľné položené predmety a postavené diely aj na okrajoch viewportu.
- [ ] Nočné obrysy landmarkov musia zostať presne zarovnané s landmarkmi pri 0,75×, 1× a 1,6×.
- [ ] Každý z piatich slotov má dotykovú plochu aspoň 48×48 px v landscape aj portrait.
- [ ] Na šírke 320 px sa všetkých päť slotov zmestí bez horizontálneho orezania.
- [ ] Pri výške displeja do 500 px sa hotbar neprekrýva s joystickom ani pravými akčnými tlačidlami.
- [ ] V portrait režime na šírke 320–375 px sa čas, počasie a všetky horné tlačidlá zobrazia bez horizontálneho orezania.
- [ ] Pri zalomení horného panelu sa HUD neprekrýva s ukazovateľmi potrieb ani debug tlačidlom.

### M1-D — portrait HUD stabilizácia (nový Android test)
- [ ] V portrait režime sa čas, počasie a tri horné tlačidlá zobrazujú v jednom riadku bez orezania pri šírke 320, 360 a 375 px.
- [ ] Panel potrieb je pod horným stavovým panelom a neprekrýva ho.
- [ ] Debug tlačidlo je vedľa panelu potrieb, neprekrýva ukazovatele a dá sa pohodlne stlačiť.
- [ ] Otvorený debug panel neblokuje horné tlačidlá ani panel potrieb.
- [ ] Safe-area inset hore nemení poradie ani nespôsobuje prekrytie prvkov.


### M1-D — landscape HUD pri nízkej výške (nový Android test)
- [ ] Pri landscape výške 500 px zostávajú joystick a pravé akčné tlačidlá celé viditeľné.
- [ ] Pri landscape výške 380 px sa ovládanie neoreže a hráč vie pohodlne chodiť, uhýbať a vykonať kontextovú akciu.
- [ ] Päť slotov hotbaru má minimálne 48×48 px a zmestí sa bez horizontálneho orezania.
- [ ] Hotbar sa neprekrýva s joystickom ani pravými akčnými tlačidlami.
- [ ] Swipe-up z hotbaru naďalej použije vybraný predmet; skryté tlačidlo použitia nie je potrebné.
- [ ] Ukazovatele potrieb a debug tlačidlo zostávajú prístupné a neprekrývajú sa s horným panelom.
- [ ] Testovať pri safe-area insetoch a systémových gestách Androidu.


### M1-D — kontextová akcia a pravé ovládanie (Android)
- [ ] Dlhé názvy akcií (napr. nastúpenie na plť, otvorenie truhlice, vyzdvihnutie zásob) sa zmestia do kruhového tlačidla a zostanú čitateľné.
- [ ] Kontextové tlačidlo sa dá stlačiť bez zásahu do plíženia alebo úskoku.
- [ ] Pri šírke 320 px a landscape výške 380–500 px zostávajú všetky tri pravé tlačidlá celé na obrazovke.
- [ ] Opakované dotyky na kontextové tlačidlo nevytvoria nechcený pohyb hráča ani neaktivujú susedné tlačidlo.
- [ ] Otestovať akcie pri plti, truhlici, dverách, pasci a zberateľnom predmete.


### M1-D — dotykové držanie a viac prstov (Android)
- [ ] Podržať kontextovú akciu; tlačidlo sa vizuálne stlačí a po uvoľnení sa vráti.
- [ ] Pri podržaní akcie sa dotknúť druhým prstom obrazovky; akcia sa nesmie predčasne uvoľniť.
- [ ] Podržať úskok; po uvoľnení prsta sa úskok korektne ukončí.
- [ ] Prerušiť dotyk zrušením alebo prepnutím aplikácie; žiadna akcia nesmie zostať zaseknutá.
- [ ] Otestovať kombináciu joystick + kontextová akcia a joystick + úskok.


### M1-D — skrytie HUD (Android)
- [ ] Ťuknutie na HUD skryje stavové panely, potreby, hotbar, joystick a akčné tlačidlá bez skrytia herného sveta.
- [ ] Plávajúce tlačidlo HUD zostane dostupné a obnoví celé rozhranie jedným ťuknutím.
- [ ] Overiť tlačidlo pri bezpečných okrajoch v portrait aj landscape vrátane nízkej výšky.
- [ ] Overiť, že skrytie HUD neblokuje inventár, ukladanie ani návrat z otvorených okien.


### M1-D — HUD počas stavby a debug režimu (Android)
- [ ] Zapnúť režim stavby, skryť HUD a overiť, že panel stavby aj tlačidlo ukončenia zostanú dostupné.
- [ ] Počas skrytého HUD ukončiť režim stavby; hráč sa musí vedieť opäť voľne pohybovať.
- [ ] V debug režime skryť HUD a overiť, že debug panel sa nestratí ani nezablokuje návrat.


### M1-D — pozícia tlačidla HUD (Android)
- [ ] V portrait 320/360/375 px tlačidlo HUD neprekrýva čas, počasie, inventár, stav potrieb ani debug.
- [ ] V landscape 380/500 px tlačidlo HUD je pod horným stavovým panelom a mimo pravých akčných tlačidiel.
- [ ] Tlačidlo zostáva viditeľné po skrytí HUD a dá sa pohodlne obnoviť.


### M1-D — podmienené survival Moodles (Android)
- [ ] Pri plných potrebách sa nezobrazuje žiadne varovanie.
- [ ] Pri nízkom hlade alebo smäde sa zobrazí správny krátky indikátor.
- [ ] Pri nízkom zdraví sa zobrazí kritické upozornenie.
- [ ] Pri nízkej/vysokej teplote sa zobrazí správny indikátor chladu/prehriatia.
- [ ] Upozornenia neprekrývajú potreby, horný panel, debug tlačidlo ani akčné ovládanie v portrait a landscape.
- [ ] Skrytie HUD skryje aj Moodles a obnovenie HUD ich vráti podľa aktuálneho stavu postavy.


### M1-D — výkon stavových upozornení (Android)
- [ ] Pri bežnom hraní bez aktívnych upozornení HUD nebliká a nereaguje oneskorene.
- [ ] Keď sa stav postavy zmení cez prah upozornenia, Moodles sa zobrazí/zmizne bez blikania.


### M1-D — kruhové survival ukazovatele (Android)
- [ ] Kruhové ukazovatele HP, hladu, smädu a teploty sú čitateľné v portrait aj landscape.
- [ ] Hodnota kruhu sa mení plynulo podľa potrieb; pri plnej hodnote je kruh plný a pri poklese sa primerane zmenšuje.
- [ ] Farby jednotlivých potrieb sú od seba rozlíšiteľné aj pri nočnom osvetlení.
- [ ] Panel potrieb neprekrýva Moodles, joystick, debug tlačidlo ani kontextové ovládanie.
- [ ] Overiť pri šírkach 320, 360, 375 px a landscape výškach 380–500 px.


### M1-D — Dynamic Pill a mapa ostrova (Android)
- [ ] Dynamic Pill zobrazuje správny herný deň/čas a teplotu v °C; údaje sa aktualizujú počas hrania.
- [ ] Ťuknutie otvorí mapu; druhé ťuknutie alebo tlačidlo ✕ ju zavrie.
- [ ] Mapa zobrazuje tvar ostrova a odlišné typy terénu, aktuálnu polohu hráča a iba objavené landmarky.
- [ ] Po objavení fľaše sa na mape zobrazí informácia o mapovej stope.
- [ ] Mapa sa správne zmestí v portrait pri šírkach 320/360/375 px aj v landscape pri výške 380–500 px.
- [ ] Dynamic Pill ani otvorená mapa neblokujú inventár, stavbu, HUD toggle alebo debug ovládanie; mapu možno zatvoriť bez zmeny pohybu hráča.
- [ ] Skrytie HUD skryje Dynamic Pill; po obnovení HUD sa dá mapa znovu otvoriť.


### M1-D — živá poloha na otvorenej mape (Android)
- [ ] Otvoriť mapu a pohybovať sa joystickom; značka hráča musí sledovať pohyb s krátkym oneskorením, nie zostať na pôvodnom mieste.
- [ ] Pri objavení landmarku sa jeho značka objaví na otvorenej mape bez zatvorenia a opätovného otvorenia.
- [ ] Pri státí na mieste mapa nebliká a zbytočne nezaťažuje zariadenie.
- [ ] Pri rýchlom pohybe a jazde na plti značka hráča správne sleduje jeho aktuálnu polohu.


### M1-D — mapová stopa k skrytej skrýši (Android)
- [ ] Po prečítaní fľaše sa na mape objaví prerušovaný kruh označujúci polohu skrýše.
- [ ] Kruh je odlíšiteľný od markerov už objavených miest a neprekrýva značku hráča.
- [ ] Po objavení skrýše sa prerušovaný kruh zmení na bežný marker landmarku.
- [ ] Text pod mapou jasne vysvetľuje význam mapovej stopy.


### M1-D — mapa a legenda indície (nové)
- [ ] Bez mapovej fľaše sa nezobrazuje legenda „Stopa skrýše“.
- [ ] Po otvorení mapovej fľaše sa zobrazí prerušovaná značka aj legenda „Stopa skrýše“.
- [ ] Po objavení skrýše prerušovaná značka aj legenda zmiznú; skrýša sa zobrazí ako objavené miesto.
- [ ] Tlačidlo zatvorenia mapy sa dá pohodlne stlačiť (minimálne 44×44 px).
- [ ] Legenda sa zmestí v portrait aj landscape bez prekrytia mapy a ovládania.


### M2.1 — Offset Ghost (nové Android testy)
- [ ] Po otvorení režimu stavby je náhľad približne dve dlaždice pred hráčom v smere, ktorým sa naposledy pozeral.
- [ ] Pri zmene vybraného stavebného dielu zostane náhľad na rovnakej pozícii.
- [ ] Ťuknutie na iné miesto v dosahu presunie náhľad; zelená/červená farba zodpovedá možnosti stavby.
- [ ] Náhľad mimo dosahu alebo nad vodou je označený ako neplatný a stavbu nemožno položiť.
- [ ] Hráč sa počas režimu stavby nehýbe; režim sa dá bezpečne zavrieť a pohyb sa obnoví.


### M2.1 — bezpečné potvrdenie stavby (Android)
- [ ] Ťuknutie na terén iba presunie ghost; nesmie okamžite spotrebovať materiál.
- [ ] Tlačidlo POSTAVIŤ položí diel presne na zobrazenú pozíciu.
- [ ] Pri červenom/neplatnom náhľade je POSTAVIŤ vypnuté.
- [ ] Po úspešnom položení sa materiál odpočíta iba raz a náhľad zostane pripravený.
- [ ] Tlačidlo POSTAVIŤ má pohodlnú dotykovú plochu a neprekrýva výber dielov ani otočenie.


### M2.1 — hromadné stavanie v rade (Android)
- [ ] Zapni Rad: ZAP, potiahni prstom po mape a skontroluj súvislý náhľad dlaždíc.
- [ ] Rad je obmedzený na 12 dielov a funguje vodorovne aj diagonálne.
- [ ] Ak je čo i len jeden diel neplatný alebo chýbajú materiály, potvrdenie radu je vypnuté.
- [ ] Jedno potvrdenie postaví celý platný rad a odpočíta správny počet materiálov.
- [ ] Po postavení sa dá režim radu vypnúť a samostatne postaviť jeden diel.


### M2.1 — vizuál stavebných dielov (Android)
- [ ] Skontroluj, či podlaha pôsobí ako hrubá drevená konštrukcia a či sú dosky dobre čitateľné.
- [ ] Skontroluj stĺpiky, vrstvené dosky stien a či dvere správne ukazujú otvorený/zatvorený stav.
- [ ] Skontroluj strechu z viacerých uhlov a jej spriehľadnenie pri postave.
- [ ] Skontroluj prekrytie podlahy, stien, truhlice a strechy pri chôdzi okolo stavby.


### M2.1 — spoločné hrany konštrukcie (Android)
- [ ] Postav dve susedné podlahy a skús osadiť tú istú spoločnú hranu z oboch strán.
- [ ] Druhý pokus musí byť odmietnutý bez odpočítania dreva.
- [ ] Skontroluj, že dve rôzne susedné hrany sa môžu stretnúť v rohu a nevznikne medzera.
- [ ] Over otvorenie/zatvorenie dverí na hrane medzi dvoma podlahami.


## M2.1 — spevnenie podláh a stien
- [ ] V režime stavby zapnúť „Spevniť“ a vybrať drevenú podlahu.
- [ ] Potvrdenie spotrebuje presne 4 kamene a zachová ID, polohu a pôdorys.
- [ ] Stena sa spevní za 3 kamene + 1 drevo.
- [ ] Spevnený materiál je jasne odlíšiteľný od dreveného.
- [ ] Opakované spevnenie, dvere, strecha a truhlica sú bezpečne odmietnuté.
- [ ] Po obnovení hry zostane spevnenie zachované.


## M1-B — meranie úvodnej slučky
- [ ] Otvor debug panel cez `?debug=1` a sleduj „Aktívny čas“ a časy míľnikov.
- [ ] Zaznamenaj sekera / oštep / ohnisko / vyrobenie plte / spustenie plte.
- [ ] Skontroluj pauzu pri skrytí aplikácie a zachovanie časov po obnovení hry.
- [ ] Ak vyrobíš niektorý neskorší recept skôr, skontroluj, že tutoriál nepreskočí chýbajúci skorší cieľ.


## 13. M1-D — nový HUD akceptačný test (2026-12-16)
- [ ] Landscape: HUD pôsobí kompaktne, neukrajuje hernú plochu a všetky akcie majú aspoň 48×48 px dotykový cieľ.
- [ ] Portrait: ovládanie je väčšie a čitateľné; joystick, 4 pravé akcie a 5-slotový hotbar sa neprekrývajú.
- [ ] Horné ikony Batoh/Stavba/Uložiť/HUD sú zrozumiteľné a neprekrývajú Dynamic Pill pri šírke 320, 360 a 375 px.
- [ ] Štyri kruhové ukazovatele HP/hlad/smäd/teplota sú čitateľné a farebný stav sa mení podľa skutočnej hodnoty.
- [ ] Rýchle akcie otvoria Batoh, Stavbu, Mapu a Uloženie; menu sa zatvorí po výbere, tapnutí mimo alebo Escape.
- [ ] Skrytie HUD ponechá viditeľné iba tlačidlo obnovenia; radial menu sa nezasekne otvorené.
- [ ] Zmena orientácie počas hry zachová stav, polohu joysticku a správne dotykové súradnice.
- [ ] Overiť pri viewportoch 375×812 portrait, 360×800 portrait, 834×375 landscape a 1280×800 tablet landscape.
- [ ] Ikona CRAFT otvorí inventár priamo pri receptoch; po zatvorení a opätovnom otvorení sa inventár správa normálne.

- Automatická kontrola HUD commitu `c3ce9f3`: 156/156 CI testov úspešných na Node.js 24; GitHub Pages deployment úspešný. Nasledujúce položky sú stále manuálne Android akceptačné testy a nesmú sa automaticky odškrtnúť.


## M1-D — doladenie HUD, crafting a mapy (2026-12-16)
- [ ] Počas otvoreného craftingu sa hráč nehýbe ani neinteraguje; čas prežitia naďalej plynie podľa pravidiel hry.
- [ ] Počas otvorenej mapy sa hráč nehýbe a po zatvorení mapy sa ovládanie obnoví.
- [ ] Počas otvoreného radiálneho menu sa hráč nehýbe; zatvorenie menu obnoví ovládanie.
- [ ] Escape (ak je dostupná klávesnica) zatvorí crafting bez zmeny receptov alebo surovín.
- [ ] Overiť, že ikona STAVBA má odlišný, zrozumiteľný aktívny stav pri otvorenom paneli.
- [ ] Zavrieť stavbu cez tlačidlo Hotovo a overiť návrat ikony do pôvodného vzhľadu; následne znovu otvoriť.
- [ ] Crafting sa otvára ako samostatná obrazovka, nezobrazí inventár pod ním a zavrie sa vlastným tlačidlom.
- [ ] Kategórie craftingu filtrujú správne recepty: Všetko, Nástroje, Zbrane, Prežitie, Plavidlá.
- [ ] Dostupné recepty sú vizuálne zvýraznené; chýbajúce suroviny sú zreteľne označené a počet vlastníctva sa aktualizuje po výrobe.
- [ ] Výroba stále spotrebuje presné množstvo surovín iba po úspešnom potvrdení; pri nedostatku alebo plnom batohu sa nič nestratí.
- [ ] Mapa je čitateľná v portrait aj landscape; pobrežie, voda, terén, hráč a objavené landmarky sa dajú rozlíšiť.
- [ ] Skryté landmarky sa na mape neodhalia pred objavením; stopa skrýše sa zobrazí iba po získaní mapovej indície.
- [ ] Teplota sa zobrazuje v °C a nezobrazuje pôvodnú hodnotu tepelného ukazovateľa 0–100.
- [ ] Farby HUD-u majú dostatočný kontrast na svetlom aj tmavom pozadí hry.
- [ ] Otvorenie a zatvorenie craftingu, mapy, stavby a inventára nespôsobí zaseknutie pohybu ani prekrývanie ovládania.



### Predtestovacia oprava — spustenie novej hry
- [ ] V Rýchlych akciách je dostupná položka „Nová hra“.
- [ ] Zrušenie potvrdzovacieho dialógu ponechá aktuálny postup nedotknutý.
- [ ] Potvrdenie upozorní na vymazanie uloženia, odstráni starý save a načíta nový ostrov od začiatku.
- [ ] Počas reštartu pagehide/visibility autosave neobnoví vymazané uloženie.
- [ ] Nová hra sa korektne spustí v portrait aj landscape.


### M1 — naplavené drevo a prvá plť
- [ ] Spustiť Novú hru a pozbierať naplavené drevo na pláži; musí sa pripočítať ako „Naplavené drevo“, nie „Drevo“.
- [ ] V okolí štartu pozbierať 3 liany a 4 vlákna; skontrolovať ich samostatné počty v batohu.
- [ ] Overiť, že recept plte vyžaduje 5 naplavených driev + 3 liany + 4 vlákna a obyčajné drevo ho nenahradí.
- [ ] Vyrobiť plť; skontrolovať odpočítanie presných surovín a zachovanie 16 kg limitu.


### M1 — nová počiatočná nosnosť 16 kg
- [ ] Nová hra zobrazuje v batohu 0 / 16 kg.
- [ ] Zbierať suroviny až nad pôvodných 8 kg; hra nesmie odmietnuť predmet, pokiaľ celková hmotnosť neprekročí 16 kg.
- [ ] Vyrobiť plť s hmotnosťou 8 kg bez nutnosti odložiť celú výbavu.
- [ ] Uložiť a znovu načítať hru; kapacita zostane 16 kg.
- [ ] Starší save s kapacitou 8 kg sa po načítaní povýši na 16 kg a zachová obsah batohu.


## Android testovanie používateľom — výsledky 2026-12-16

Testované na reálnom Android zariadení používateľom. Zaškrtnuté sú iba výslovne potvrdené položky z odovzdaného testu; neotestované položky zostávajú otvorené.

### Potvrdené funkčné — batoh 16 kg
- [x] Nová hra začína s kapacitou 16 kg.
- [x] HUD zobrazuje 0 / 16 kg.
- [x] Hráč unesie viac ako 8 kg bez zahadzovania predmetov.
- [x] Pri prekročení 16 kg hra odmietne ďalšie predmety.
- [ ] Migrácia staršieho uloženia z 8 kg na 16 kg so zachovaním predmetov — **neotestované**.

### Potvrdené funkčné — základné prežitie
- [x] Pohyb postavy joystickom funguje.
- [x] Zber dreva, kameňa a vlákna funguje.
- [x] Nástroje sa dajú vyrobiť a používať.
- [x] Ukazovatele hladu, smädu a ostatných potrieb sa menia.
- [x] Oheň sa dá postaviť a používať.

### Potvrdené funkčné — plť a cestovanie
- [x] Recept prvej plte vyžaduje naplavené drevo, liany a vlákno.
- [x] Plť sa dá vyrobiť.
- [x] Na plť sa dá nastúpiť a vystúpiť.
- [x] Plť sa dá ovládať a zastaviť kotvou.
- [ ] Rozšírenie plte — **neotestované**.

### Stavanie a skladovanie — zatiaľ nepotvrdené
- [x] Režim stavania sa dá zapnúť a vypnúť.
- [ ] Duch stavby ukazuje správne miesto.
- [ ] Základy, steny, dvere a strecha sa dajú postaviť.
- [ ] Truhlica sa dá postaviť na základy.
- [ ] Predmety sa dajú vložiť do truhlice a vybrať.
- [ ] Obsah truhlice zostane po načítaní uložený.

### Potvrdené funkčné — ovládanie a uloženie
- [x] Inventár sa správne otvára a zatvára.
- [x] Výroba sa správne otvára a zatvára.
- [ ] Mapa sa dá otvoriť, posúvať a zavrieť — **neprešlo celé overenie; používateľ hlási, že mapu nemožno posúvať**.
- [x] Radiálne menu funguje.
- [x] Hra sa automaticky ukladá.
- [x] Nová hra vymaže starý postup až po potvrdení.

### Zistené Android chyby — vyžadujú opravu

1. **Mapa — nefunkčné posúvanie**
   - Stav: potvrdené používateľom.
   - Očakávanie: mapa sa dá dotykom posúvať.
   - Skutočnosť: mapa sa nedá posúvať.
   - Akceptácia po oprave: posúvanie prstom funguje bez nechceného pohybu hráča alebo konfliktu s ostatnými ovládacími prvkami; otvorenie/zatvorenie mapy zostane funkčné.

2. **Stavebné menu — zakrýva herný výhľad**
   - Stav: potvrdené používateľom.
   - Problém: stavebné menu zakrýva veľkú časť obrazovky, takže hráč nevidí miesto, kde chce stavať.
   - Akceptácia po oprave: panel bude kompaktný/responzívny a náhľad miesta stavby zostane viditeľný; výber dielov a potvrdenie stavby budú stále pohodlne ovládateľné.

3. **Vizuálne zarovnanie konštrukcie**
   - Stav: potvrdené používateľom.
   - Problém: podlahy a steny vizuálne nesedia/nie sú správne zarovnané.
   - Akceptácia po oprave: podlaha, steny, dvere a strecha sa izometricky správne stretávajú na hranách a rohoch; vizuál zodpovedá hitboxom a pozíciám stavieb.

4. **HUD — prekrytie a nesprávne zobrazenie potrieb**
   - Stav: potvrdené používateľom.
   - Problém: HP, smäd, hlad a teplota sú v HUD vypísané/zobrazené nesprávne a prekrýva ich iný prvok.
   - Akceptácia po oprave: všetky štyri ukazovatele sú čitateľné, správne označené a hodnoty zodpovedajú aktuálnemu stavu postavy; nič ich neprekrýva v portrait ani landscape.

5. **Debug — pridávanie surovín**
   - Stav: potvrdené používateľom.
   - Problém: debug nástroj nepridáva niektoré suroviny správne.
   - Akceptácia po oprave: každá podporovaná surovina sa pridá do správneho inventárneho kľúča a jej množstvo sa okamžite prejaví v HUD/inventári; bez straty už existujúcich predmetov.

### Požadovaná úprava debug režimu
- [ ] Pridať prepínač **Nekonečný inventár** do debug panelu.
- [ ] Pri zapnutí sa kapacita batohu nebude uplatňovať na zber a hráč bude môcť zbierať predmety aj zo zeme bez obmedzenia hmotnosťou.
- [ ] Prepínač bude dostupný iba v debug režime a jeho vypnutie vráti bežné pravidlá kapacity.
- [ ] Overiť, že debug režim nepoškodí ukladanie/načítanie a že bežná hra bez debug režimu naďalej rešpektuje limit 16 kg.

**Priorita opráv:** 1. HUD prekrytie a čitateľnosť, 2. stavebné menu a viditeľnosť miesta stavby, 3. správne zarovnanie stavebných dielov, 4. posúvanie mapy, 5. oprava debug pridávania surovín a nekonečný inventár.

**Pravidlo:** vyššie uvedené chyby sú používateľom hlásené z fyzického Android testu. Po oprave sa príslušné body znovu otestujú na Androide; automatické CI ich samo neodškrtne.


### M1-D — opakovaný Android test survival HUD po oprave (2026-12-16)
- [ ] Portrait: názvy HP, HLAD, SMÄD a TEPLOTA sú celé čitateľné vedľa kruhových ukazovateľov; ikonky ich neprekrývajú.
- [ ] Landscape: názvy všetkých štyroch potrieb sú čitateľné a Moodles/varovania neprekrývajú ukazovatele.
- [ ] Hodnoty kruhov sa menia podľa skutočného stavu HP, hladu, smädu a teploty.
- [ ] Overiť pri portrait šírkach 320/360/375 px a landscape výškach 380/500 px.
- [ ] Po otvorení/zatvorení inventára, craftingu, mapy a debug panelu zostáva HUD správne rozložený.

**Implementačný stav:** CSS oprava a regresný test sú commitnuté; fyzické Android potvrdenie čaká a vyššie body zostávajú nezaškrtnuté.


### M2.1 — Android test kompaktného stavebného panelu (2026-12-16)
- [ ] Portrait: stavebný panel je pri pravom okraji, nezakrýva väčšinu ostrova a hráč vidí miesto stavby.
- [ ] Landscape: panel je kompaktný a nezakrýva hráča ani Offset Ghost.
- [ ] Všetkých päť typov dielov (podlaha, stena, dvere, strecha, truhlica) sa dá vybrať.
- [ ] Otočiť, Rad, Spevniť a POSTAVIŤ zostávajú viditeľné a dajú sa pohodlne stlačiť.
- [ ] Pri nízkej výške landscape sa panel dá zvisle posúvať a tlačidlo POSTAVIŤ je dostupné.
- [ ] Po zatvorení panelu cez Hotovo sa obnoví pohyb hráča a panel sa nezasekne.

**Implementačný stav:** kompaktné rozloženie a regresný test sú hotové; CI 166/166 úspešných (Node.js 24). Fyzické Android overenie zostáva otvorené.


### M1-D — Android opakovaný test posúvania mapy (2026-12-16)
- [ ] Jedným prstom potiahnuť mapu doľava, doprava, hore a dole; mapa sa musí plynulo posúvať.
- [ ] Ťuknutie na + priblíži mapu, − ju oddiali a Reset vráti pôvodný pohľad.
- [ ] Pri priblížení sa dajú preskúmať okraje ostrova; mapa sa nedá odtiahnuť tak, aby úplne zmizla.
- [ ] Značka hráča, landmarky a stopa skrýše zostávajú správne zarovnané pri posune aj zoome.
- [ ] Ťahanie mapy nesmie pohybovať hráčom ani aktivovať kontextovú akciu.
- [ ] Otestovať v portrait aj landscape; zavretie mapy obnoví normálne ovládanie.

### M2.1 — Android vizuálna kontrola zarovnania stavieb po oprave poradia
- [ ] Susedné podlahy sa vykreslia v správnom izometrickom poradí bez prekrytia nesprávnej hrany.
- [ ] Steny a dvere sedia na hrane podlahy a ich konce sa stretávajú v rohoch bez medzier.
- [ ] Pri obchádzaní stavby sa správne mení prekrytie prednej/zadnej steny.
- [ ] Vizuálne pozície podlahy, stien, dverí, strechy a ich hitboxy sa zhodujú.

**Implementačný stav:** mapové posúvanie/zoom a izometrické poradie stavieb sú implementované; CI 168/168 úspešných. Android vizuálne a dotykové potvrdenie ešte čaká.


### Debug režim — Android test všetkých surovín a nekonečného inventára (2026-12-16)
Príprava: otvor hru s `?debug=1`, otvor panel DEBUG / GOD MODE.

- [ ] Tlačidlo +10 všetkých surovín pridá drevo, kameň, kokos, vlákno, naplavené drevo, lianu a krabie mäso.
- [ ] Po otvorení debug panelu je Nekonečný inventár predvolene VYP.
- [ ] Zapnutie prepínača zobrazí v batohu hmotnosť s `∞` a umožní zber zo zeme aj po prekročení 16 kg.
- [ ] Pri zbere nad 16 kg sa predmet zo zeme odstráni až po úspešnom pridaní do batohu; nič sa nestratí.
- [ ] Vypnutie prepínača vráti limit 16 kg; pri prekročení limitu sa ďalší predmet nezoberie.
- [ ] Existujúce predmety sa pri vypnutí nekonečného inventára nevymažú.
- [ ] Po reload-e sa debug nekonečný inventár neobnoví automaticky a bežný limit je 16 kg.
- [ ] Bez parametra `?debug=1` nie je prepínač dostupný a bežná hra rešpektuje 16 kg.

**Implementačný stav:** všetky suroviny a runtime prepínač sú implementované; CI 169/169 úspešných (Node.js 24). Fyzické Android overenie zostáva otvorené.


### 2026-12-16 — HUD potreby (implementácia)
- [ ] Zdravie zobrazuje správnu hodnotu a čitateľný indikátor.
- [ ] Hlad zobrazuje správnu hodnotu a čitateľný indikátor.
- [ ] Smäd zobrazuje správnu hodnotu a čitateľný indikátor.
- [ ] Teplota zobrazuje °C a zodpovedajúci indikátor.
- [ ] Štyri ukazovatele sa neprekrývajú s horným menu ani moodles v portrait.
- [ ] V landscape sa ukazovatele a moodles neprekrývajú.
- [ ] Po zmene potrieb sa čísla aj pruhy okamžite aktualizujú.

## Aktualizované výsledky Android testu — 2026-12-16 (novšie potvrdenie používateľa)

Táto sekcia **nahrádza staršie neaktuálne výsledky** v predchádzajúcom Android zázname. Stav je prepísaný podľa posledného používateľského testu.

### Základné prežitie
- [x] Joystick — pohyb postavy funguje.
- [x] Zber dreva, kameňa a vláken funguje.
- [x] Výroba nástrojov funguje.
- [x] Hlad, smäd a ostatné ukazovatele sa menia.
- [ ] Oheň sa dá postaviť a používať — **zatiaľ nepotvrdené**.

### Batoh
- [x] Nová hra začína s kapacitou 16 kg.
- [x] HUD ukazuje 0 / 16 kg.
- [x] Hráč unesie viac ako 8 kg.
- [x] Batoh odmietne predmety nad 16 kg.
- [x] Staršia uložená hra sa prevedie na 16 kg bez straty predmetov.

### Plť
- [x] Recept používa naplavené drevo, lianu a vlákna.
- [x] Plť sa dá vyrobiť.
- [x] Nastúpenie a vystúpenie funguje.
- [x] Plť sa dá riadiť a ukotviť.
- [x] Rozšírenie plte funguje.

### Stavanie a skladovanie — pozastavené do nového návrhu používateľa
Používateľ výslovne uviedol, že celý systém stavania chce prerobiť podľa vlastného vysvetlenia. **Nerobiť ďalšie úpravy stavebného systému ani neopravovať jeho existujúce správanie, kým používateľ nepredloží nový návrh.** Doterajšie stavebné testy sú preto odložené a nie sú potvrdením funkčnosti:
- [x] Režim stavania sa zapína a vypína.
- [x] Náhľad stavby (ghost) je správne umiestnený.
- [ ] Základy sa dajú postaviť.
- [ ] Steny sa správne pripájajú k podlahe.
- [ ] Dvere sa dajú postaviť a fungujú.
- [ ] Strecha správne sedí na stenách.
- [ ] Truhlica sa dá postaviť iba na základe.
- [ ] Ukladanie a vyberanie predmetov z truhlice funguje.
- [ ] Predmety sa zachovajú po načítaní hry.

### Ovládanie a mapa
- [x] Inventár sa otvára a zatvára.
- [x] Výroba sa otvára a zatvára.
- [x] Mapa sa otvorí.
- [x] Mapou sa dá posúvať prstom.
- [x] Mapa sa správne zatvára.
- [x] Radiálne menu funguje.
- [x] Automatické ukladanie funguje.
- [x] Nová hra vymaže starý postup až po potvrdení.

### Nový HUD — po poslednej oprave
- [x] Zdravie má správny názov a hodnotu v %.
- [x] Hlad má správny názov a hodnotu v %.
- [x] Smäd má správny názov a hodnotu v %.
- [x] Teplota sa zobrazuje v °C.
- [x] Hodnoty sa menia spolu s farebnými pruhmi.
- [x] Ukazovatele sa neprekrývajú s horným menu.
- [x] Moodles sa neprekrývajú s ukazovateľmi.
- [x] HUD je čitateľný na výšku (portrait).
- [x] HUD je čitateľný na šírku (landscape).

### Debug režim
- [x] Debug panel sa správne otvorí.
- [x] Pridávanie surovín funguje.
- [x] Pridávanie všetkých druhov predmetov funguje.
- [x] Nekonečný inventár sa dá zapnúť.
- [x] Nekonečný inventár dovolí zbierať predmety bez limitu.
- [x] Nekonečný inventár sa dá vypnúť.
- [x] Po vypnutí sa normálny limit inventára obnoví.

### Aktuálne otvorený Android test
- [ ] Oheň — postavenie a používanie ešte potvrdiť.

**Pravidlo pre ďalší vývoj:** stavanie je blokované do dodania používateľovho nového návrhu. Ostatné potvrdené oblasti sa považujú za Androidom otestované; neopakovať ich testy bez dôvodu alebo novej zmeny.

---

## Budúca Android vizuálna akceptácia — kompletný 2.5D štandard

**Toto nie je požiadavka na okamžité testovanie.** Nižšie uvedené kontroly sa aktivujú až po implementácii príslušných assetov/systémov. Nežiadať používateľa testovať neimplementované prvky a nezaškrtávať ich podľa screenshotu samotného assetu.

- [ ] Mapa má prirodzené pobrežie, čitateľné materiály terénu a plynulé prechody biomov bez rušivej štvorcovej mriežky.
- [ ] Výškové úrovne, útesy, svahy, jaskyne, mosty a schody majú správnu izometrickú geometriu a priechodnosť.
- [ ] Vegetácia má rôzne rozpoznateľné siluety, primeranú mierku, tiene a správne prekrytie hráča.
- [ ] Suroviny a predmety sú rozpoznateľné pri bežnom zoome a odlíšené od dekorácií.
- [ ] Všetky objekty majú správny kontakt so zemou/vodou a ich vizuál zodpovedá interakčným plochám.
- [ ] Stavby a konštrukčné diely sa vizuálne napájajú bez medzier, deformácií a miešania perspektív — testovať až po používateľom schválenom novom stavebnom systéme.
- [ ] Postavy a zvieratá majú správnu mierku, pivots, animácie a hĺbkové prekrytie.
- [ ] Tiene, deň/noc, oheň, dážď, hmla a voda sú konzistentné a neprekryjú dôležité herné informácie.
- [ ] Všetky assety zostávajú čitateľné pri bežnom zoome v portrait aj landscape režime.
- [ ] Výkon zostáva stabilný pri väčšom množstve vegetácie, objektov, postáv a efektov.

Pri každom vykonanom teste uviesť commit/verziu hry, zariadenie, orientáciu a screenshot. Automatické testy a screenshoty z vývojového prostredia nenahrádzajú fyzické Android potvrdenie.

## Automatické screenshoty z CI

- Screenshoty hry sa vytvárajú automaticky cez Playwright pri každom pushi na main a dajú sa spustiť aj ručne z GitHub Actions.
- Zachytávajú mobilné rozlíšenia 834×375 a 375×812, vždy s debug panelom aj bez neho.
- Ide o Chromium emuláciu rozlíšenia a touch vstupu, nie o fyzický Android test. Tieto obrázky nenahrádzajú potvrdenie výkonu ani správania na skutočnom zariadení.
- Výsledky sa ukladajú ako artifact workflowu na 14 dní; Android checklist sa tým automaticky nezaškrtáva.

- Prvý beh screenshot pipeline zlyhal ešte pred spustením hry pri inštalácii prehliadača; žiadny obrázok zatiaľ nie je k dispozícii. Opravený workflow skúša inštaláciu Playwright balíka a Chromium oddelene.


## Nová automatická vizuálna kontrola — landscape HUD (2026-12-16)

- [ ] V landscape sa štyri potreby zobrazujú v karte 2×2 bez prekrývania textov.
- [ ] Hodnoty zdravia, hladu, smädu a teploty sú čitateľné a ich horizontálne metre zodpovedajú hodnotám.
- [ ] Karta neprekrýva ľavé menu ani Dynamic Pill.
- [ ] Portrait HUD zostáva nezmenený a čitateľný.
- [ ] Nový Playwright screenshot po oprave skontrolovaný; automatický Chromium test nie je fyzické Android potvrdenie.


## Portrait HUD — následná vizuálna kontrola (2026-12-16)

- [x] Automatický screenshotový beh `49886133438` vytvoril štyri obrázky; všetky štyri scenáre majú v `report.json` prázdne pole `errors`.
- [x] Landscape karta potrieb 2×2 je v screenshotoch bez prekrytia horného menu a Dynamic Pill.
- [x] Zistený tesný kontakt panelu potrieb s Dynamic Pill v portrait pri 375 px.
- [ ] Po oprave portrait panelu (posun na `110px + safe-area`) skontrolovať nový screenshot; emulácia nenahrádza fyzický Android test.


## Vizuálna kontrola HUD a oceánu (2026-12-16)

- [x] Screenshoty z behu `49886563675` otvorené: portrait panel potrieb oddelený od Dynamic Pill; landscape karta 2×2 čitateľná.
- [x] Všetky štyri scenáre bez browser/JavaScript errors.
- [x] Zistené a opravené nepoužitie funkcie `drawOceanBackground()`; render teraz používa vrstvený oceánsky gradient.
- [x] Odstránená screen-space textúra vody, ktorá by sa nehýbala s kamerou.
- [ ] Nový screenshot po commite `aa2f413`; pobrežie treba zachytiť osobitným záberom pred vizuálnym schválením.
- [ ] Fyzické Android overenie stále čaká.


## Oceán a pobrežná línia — druhý vizuálny prechod (2026-12-16)

- [x] Screenshoty z commitu `aa2f413` otvorené; gradient oceánu je viditeľný na okrajoch portrait záberu.
- [x] Browser report pre všetky štyri rozlíšenia/režimy má prázdne `errors` polia.
- [x] Následný Pages deployment z commitu `a360db8` úspešne publikoval herný kód z `aa2f413`.
- [x] Mierne zvýraznená pobrežná pena v `drawShoreline()`; iba renderovacia úprava.
- [ ] Skontrolovať nové screenshoty po commite `1cc93d2`; Android zariadenie nie je fyzicky overené.

## M2.1 — nový mobilný Build Mode (2026-12-16)

Tieto body sú zatiaľ automaticky/zdrojovo overované, nie fyzicky potvrdené na Androide. Odškrtni ich až po reálnom teste na zariadení.

- [ ] Otvorenie kladivka skryje klasický HUD, akčné tlačidlá a všetkých 5 slotov.
- [ ] HOTOVO zavrie Build Mode, obnoví HUD a kameru pripne na hráča.
- [ ] Ťahanie jedným prstom posúva kameru; ghost sa počas ťahania neposúva.
- [ ] Kamera sa nedostane ďalej než 12 dlaždíc od hráča.
- [ ] Ľavý joystick posúva kameru, nie postavu.
- [ ] Pinch dvoma prstami a +/- menia zoom.
- [ ] Kategórie Základňa / Prežitie / Plť & Loď / Mini-šablóny sa dajú prepínať.
- [ ] Karty zobrazujú náhľad a zelenú/červenú cenu podľa batohu aj truhlíc.
- [ ] Ťuknutie na mapu presunie ghost; stavba sa vykoná až po POSTAVIŤ.
- [ ] Ghost Chatrče 2×2 a Plte 2×2 zobrazuje celý pôdorys.
- [ ] OTOČIŤ mení orientáciu o 90°.
- [ ] Neplatný terén/obsadená plocha/nedostatok surovín zablokujú POSTAVIŤ bez spotreby.
- [ ] Po stavbe zostane ghost aktívny na susednej dlaždici.
- [ ] Výber existujúceho dielu umožní vylepšenie alebo rozobratie s 50 % refundom.
- [ ] Pri rozoberaní sa refund nestratí ani pri plnom batohu/truhlici; prebytok sa položí do sveta.
- [ ] Plť sa pri umiestnení ďalšieho dielu automaticky prichytí k hrane existujúcej plte.
- [ ] Steny/strecha sa spriehľadnia pri vstupe postavy do interiéru.
- [ ] Portrait aj landscape; bezpečné okraje a minimálne dotykové plochy.
- [ ] Staré uložené svety zachovajú podlahy, steny, dvere, strechy, truhlice, obsah truhlíc a plť.

### Automatizované Build Mode kontroly
- [x] Screenshot pipeline vytvorila build-landscape.png a build-portrait.png; oba zábery vizuálne skontrolované.
- [x] Browser report pre oba Build Mode zábery má prázdne errors.
- [x] Build mode test potvrdil skrytý hotbar/bojové tlačidlá, viditeľné HOTOVO a dostupnosť kategórie šablón.
- [x] M1 CI prešlo: 177/177 testov; Pages deployment úspešný.
- [x] Geometrická kontrola portrait/landscape potvrdila, že panel, joystick a akčný pás sa neprekrývajú.
- [ ] CI testy pokryjú šablóny, spotrebu z truhlíc, demoláciu a Save/Load.

### Známe zatiaľ neimplementované karty
Okno, sušiak na kožu, zberač vody, posteľ, samostatné brvno plte, kormidlo, plachta a samostatná kotva sú označené ČOSKORO. Nie sú pripravené na Android test, kým nedostanú recepty, dátový model a skutočnú funkciu.

### Vizuál chatrče 2×2 — prvý prechod
- [ ] Na Androide skontrolovať, či zvislé drevené steny majú správnu výšku a neprekrývajú sa s hráčom.
- [ ] Skontrolovať súvislú vyvýšenú strechu chatrče 2×2 z vonkajšieho pohľadu.
- [ ] Vstup/dvere zostávajú čitateľné a strecha pri vstupe hráča správne spriehľadnie.
- [ ] Skontrolovať portrait aj landscape a bežný herný zoom.
- Poznámka: ide o prvý renderovací prechod, nie o finálne schválený vizuál. Testuj až po úspešnom CI a nasadení.


### Chatrč 2×2 — vizuálna kontrola po nasadení
- [ ] Overiť skutočne postavenú chatrč v landscape aj portrait; nejde o screenshot katalógu stavebných dielov.
- [ ] Skontrolovať súvislosť strechy, drevené steny, vstup, podlahu, kontakt so zemou a mierku pri bežnom zoome.
- [ ] Overiť, že kamera/Build Mode a ovládacie prvky nezakrývajú stavbu.
- [ ] Fyzický Android test zostáva neoverený; Chromium screenshot nie je dôkazom výkonu na zariadení.

- [ ] Screenshotový scenár najprv doplní materiály mimo Build Mode a potom sa pokúsi skutočne postaviť chatrč 2×2; výsledok zatiaľ čaká na automatické overenie.


### Nové kontroly — zvuk a bezpečné okraje (2026-12-16)
- [ ] Prvý dotyk odomkne Web Audio bez chyby a zvuk sa začne prehrávať.
- [ ] Tlačidlo ZVUK/MUTE prepína zvuk a stav zostane zachovaný po reload-e.
- [ ] Pri pobreží je počuť jemný šum vĺn; smerom do vnútrozemia slabne.
- [ ] Zvuky dreva, kameňa, stavby a búrania zodpovedajú akcii.
- [ ] Portrait/landscape: žiadne HUD tlačidlo nie je pod výrezom ani systémovou lištou.
- [ ] Rýchle ťahanie joystickom/kamerou neaktivuje pull-to-refresh ani označenie textu.
- [ ] Fyzický Android test je povinný; Chromium emulácia ho nenahrádza.


### Interiérový X-ray — automatická/Android kontrola
- [ ] Vonku pri zatvorených dverách zostáva strecha plne viditeľná.
- [ ] Pri priblížení k otvoreným dverám sa strecha plynulo stráca.
- [ ] Po vstupe do miestnosti je strecha neviditeľná (alpha 0).
- [ ] Predné/južné steny majú alpha 0.25; zadné steny ostávajú nepriehľadné.
- [ ] Hráč, truhlica a ohnisko sú zvnútra jasne viditeľné.
- [ ] Po odchode od vchodu sa strecha plynulo obnoví.
- [ ] Fyzické Android overenie zostáva povinné.


### Game Feel — nové kontroly (2026-12-16)
- [ ] Zber stromu zobrazí krátky zásahový impulz, drevené triesky a HP pás.
- [ ] Zber kameňa zobrazí kamienky a odlišný zvuk úderu.
- [ ] Strata zdravia zobrazí jemné červené okraje a miniatúrne zatrasenie kamery.
- [ ] Pri nízkej teplote sa zobrazí jemná modrá námraza na okrajoch.
- [ ] Pri chôdzi po mokrom piesku pri brehu zostávajú stopy, ktoré miznú.
- [ ] Pohyb plte zanecháva rozširujúcu sa V-penovú brázdu.
- [ ] Skontrolovať, že efekty neprekážajú HUD a nespôsobujú pokles FPS.

### Zvuk — nové kontroly (2026-12-16)
- [ ] Prvý dotyk odomkne Web Audio a prehrávanie funguje.
- [ ] ZVUK/MUTE vypne a znovu zapne všetky zvuky.
- [ ] Oceánsky šum je silnejší pri pobreží a slabší vo vnútrozemí.
- [ ] Vietor, údery dreva/kameňa, stavba a búranie sú počuteľné a nie sú príliš hlasné.
- [ ] Zvuk sa po prepnutí aplikácie na pozadie bezpečne pozastaví/obnoví bez chyby.
- [ ] Fyzický Android test; Chromium screenshot nestačí.

### X-ray interiéru — nové kontroly (2026-12-16)
- [ ] Strecha zostáva nepriehľadná, keď hráč stojí vonku a dvere sú zatvorené.
- [ ] Pri približovaní k otvorenému vchodu strecha plynulo mizne.
- [ ] Po vstupe do miestnosti strecha dosiahne alpha 0.
- [ ] Predné steny/dvere majú alpha 0.25, zadné steny zostávajú nepriehľadné.
- [ ] Hráč, truhlica a ohnisko sú viditeľné vnútri.
- [ ] Po odchode od vchodu sa strecha obnoví.


### X-ray ghost efekt za budovou — 2026-12-16
- [ ] Android: obehnúť chatrč zo všetkých štyroch strán; hráč musí zostať čitateľný cez lokálny obrys, strecha a interiér musia zostať nepriehľadné.
- [ ] Android: vstúpiť cez otvorené dvere; až vtedy sa má aktivovať interiérový X-ray a skryť strecha.
- [ ] Android: odísť od vchodu; strecha sa musí plynulo vrátiť a interiér sa nesmie zobrazovať zvonka.
- [ ] Automatický screenshot scenár musí umiestniť skutočnú chatrč na voľnú plochu.


### X-ray ghost — lokálne spriehľadnenie steny (2026-12-16)
- [ ] Za budovou: pri prekrytí hráča sa spriehľadní iba konkrétna predná stena; strecha/interiér ostávajú skryté.
- [ ] Obehnúť všetky štyri strany chatrče a overiť rotácie stien.
- [ ] Pri otvorených dverách sa strecha začne skrývať až v tesnej blízkosti vchodu (približne 1,35 dlaždice).
- [ ] Vo vnútri: predné steny alpha 0.25, zadné steny nepriehľadné, interiérové predmety viditeľné.
- [ ] Po odchode: lokálne odkrytie hráča aj interiérový X-ray sa vypnú bez náhleho preskoku.


### Screenshot QA — chatrč v normálnej hre (2026-12-16)
- [ ] Po úspešnom screenshot workflow skontrolovať hut-landscape a hut-portrait po zatvorení Build Mode; musí byť viditeľná celá strecha, steny, vstup a hráč.
- [ ] Predchádzajúci artifact 105 zachytával stavbu ešte v Build Mode s ghost overlay; nepovažuje sa za finálne vizuálne overenie chatrče ani X-ray.
- [ ] Samostatné Android overenie priehľadnosti prednej steny a interiéru zostáva povinné.


### X-ray — exteriérová stena (2026-12-16)
- [ ] Po úspešnom screenshot workflow overiť, že pri státí na dlaždici pred prednou stenou sa spriehľadní iba prekrývajúci panel; strecha a interiér zostanú skryté.
- [ ] Vo vnútri chatrče overiť samostatný interiérový X-ray režim (strecha zmizne, predné steny ~25 %, zadné steny nepriehľadné).

- [ ] Nový hut-landscape screenshot bez toast hlášky vizuálne skontrolovať; portrétna automatická chatrč bola mimo záberu a odstránila sa, aby sa neuvádzal zavádzajúci test.


## Archipelago Engine — prvý blok (2026-12-16)

Tento blok pridáva iba izolované jadro enginu a nemení aktuálnu hru.

- [ ] Po CI overiť, že sa existujúca hra stále spúšťa bez regresie.
- [ ] Overiť na Androide, že existujúca hra funguje rovnako ako pred začatím enginu; nejde o test nového rendereru.
- [ ] Nový engine core nemá zatiaľ vizuálnu scénu ani Android výkonový test.


## Archipelago Engine — E2 kamera a chunky (2026-12-16)

- [ ] Nová kamera a ChunkGrid zatiaľ nie sú zapojené do aktuálnej hry; overiť ich jednotkové testy v CI.
- [ ] Fyzický Android test pan/zoom a výkonu zatiaľ nebol vykonaný.


## Archipelago Engine Lab — testovacia scéna (2026-12-16)

- [ ] Otvoriť `https://nosayy.github.io/Island-Survival-Coop/engine-lab.html` na fyzickom Androide po potvrdení deployu.
- [ ] Overiť potiahnutie kamery, pinch zoom a tlačidlá zoomu.
- [ ] Skontrolovať FPS a plynulosť pri priblížení/oddialení; výsledok zaznamenať s modelom zariadenia a orientáciou obrazovky.
- [ ] Toto je experimentálna Canvas 2D scéna, nie produkčný renderer ani hotový herný svet.


## Archipelago Engine Lab — E2.1 (nová testovacia stránka)
Táto stránka je izolovaný technický prototyp, nie súčasť bežného herného postupu.
- [ ] Otvorí sa stránka Engine Lab na Androide.
- [ ] Vyvýšené kamenné bunky zobrazujú bočné steny, nie iba posunutú hornú plochu.
- [ ] Pobrežie a rovné dlaždice nevytvárajú nechcené zvislé steny.
- [ ] Potiahnutím jedným prstom sa pohybuje kamera.
- [ ] Pinch dvoma prstami mení zoom bez skokov.
- [ ] Tlačidlá Zoom +, Zoom − a Reset kamera reagujú.
- [ ] Po prepnutí aplikácie na pozadie sa animácia pozastaví a po návrate pokračuje.
- [ ] Scéna zostáva plynulá pri približovaní a posúvaní.


## Archipelago Engine Lab — E2.2 súvislé svahy
- [ ] Ostrov zobrazuje plynulé výškové prechody medzi nížinou a kopcami bez ostrých schodov na každej bunke.
- [ ] Výškové prechody medzi susednými bunkami nevytvárajú trhliny ani blikajúce prekrytia.
- [ ] Bočné steny útesov majú správnu výšku a nevznikajú na rovnakej výške.
- [ ] Skontrolovať rovnakú geometriu pri rôznych úrovniach zoomu a po posune kamery.
- [ ] Fyzický Android výkon a dotykové ovládanie ešte neboli potvrdené.


## Archipelago Engine Lab — E2.3 útesové hrany
- [ ] Výrazný výškový rozdiel medzi bunkami vykresľuje bočnú skalnú stenu, ktorej horná hrana presne kopíruje svah.
- [ ] Malé rozdiely výšky nevytvárajú zbytočné zvislé steny.
- [ ] Bočné steny sa napájajú bez medzier na susedné steny a pri rôznych úrovniach zoomu.
- [ ] Skontrolovať prekrytie objektov a postavy pred/za útesom.
- [ ] Fyzický Android test a kontrola výkonu zostávajú nevykonané.


## Archipelago Engine Lab — kontinuita chunkov a FPS (2026-12-16)
- [ ] Po deployi priblížiť a oddialiť ostrov viackrát; povrch musí zostať súvislý bez svetlých/tmavých medzier medzi bunkami.
- [ ] Pri pomalom a rýchlom pinch zoome sa nesmú objaviť rozchádzajúce sa hranice chunkov.
- [ ] Pri ťahaní kamery sledovať FPS počas pohybu a čas renderu (ms); metriky už neukazujú iba obnovovaciu frekvenciu nečinného RAF.
- [ ] Po zastavení kamery sa scéna nesmie zbytočne prekresľovať.
- [ ] Overiť landscape aj portrait orientáciu na fyzickom Androide; automatické CI screenshoty nenahrádzajú GPU/performance test zariadenia.


## Archipelago Engine Lab — automatický browser smoke test
- [ ] GitHub screenshot workflow musí otvoriť Engine Lab, overiť canvas, zoom, drag kamery a neprítomnosť JS/console chýb.
- [ ] Artifact musí obsahovať engine-lab-landscape.png a report bez chýb.
- [ ] Automatický Chromium test nenahrádza fyzické Android FPS/GPU overenie.


## Archipelago Engine Lab — Camera & Renderer precision pass
Po potvrdení CI a deployu testovať iba tento nový lab, nie základnú hru:
- [ ] Pri zoome 0,5×, 1× a 2× zostávajú všetky dlaždice súvislé; nesmú sa objaviť škáry ani rozchádzajúce sa chunky.
- [ ] Pri pomalom aj rýchlom pinchi zostáva rovnaký bod terénu pod stredom dvoch prstov.
- [ ] Pri ťahaní jedným prstom sa kamera pohybuje prirodzene; v režime sledovania sa kamera plynulo vracia za hráčom s miernym predsadením.
- [ ] Debug overlay ON: mriežka, súradnice, zvýraznená dlaždica pod prstom, viewport, chunky, červené pivoty a zelené hitboxy sú viditeľné a zodpovedajú polohe.
- [ ] Debug overlay OFF: všetky debug kresby zmiznú a výkon sa vráti na bežný render.
- [ ] Diagnostický panel ukazuje FPS, render operácie/entity, zoom, kameru a tile pod dotykom.
- [ ] Overiť portrait aj landscape a porovnať FPS pri vypnutom/zapnutom overlayi; zaznamenať zariadenie a orientáciu.
- Poznámka: CI/Chromium potvrdzuje matematiku a beh kódu, nie reálny GPU výkon ani stabilných 60 FPS na fyzickom Androide.

- [ ] Debug overlay musí zobraziť aj demonštračnú stenu: zelený box hitbox a červený pivot na zemi.

- [ ] Pri zapnutom overlayi skontrolovať, že čiary mriežky a žlté zvýraznenie presne kopírujú nerovné rohy svahu, nie iba rovný diamant.

- [ ] Počas nepretržitého ťahania musí FPS panel ukazovať obnovovaciu frekvenciu render loopu (nie iba počet dotykových udalostí).
- [ ] V portrait nesmie renderer kresliť všetkých 4096 buniek, ak sú mimo obrazovky; porovnať Tiles/Draw ops s landscape.

- [ ] Porovnať počet vykreslených dlaždíc v portrait po presnejšom výškovom screen-space cullingu.

## Engine Lab — fyzika a stress-test
- [ ] Otestovať pohyb hráča po tráve/piesku, sklz pri stene/skale a zastavenie na hlbokej vode.
- [ ] Otestovať plytčinu: 65 % rýchlosť a vlnky pri nohách.
- [ ] Spustiť 500 entít a porovnať FPS + Update/Render ms pri 1.0×, 1.5× a 2.0×.
- [ ] Skontrolovať Spatial Hash overlay a bunky 3×3 okolo hráča.

## Diagnostika bez screenshotov
- [ ] Počas každého testu stlačiť „Kopírovať diagnostiku“ a vložiť skopírovaný JSON do chatu; dopísať jednou vetou, akú akciu si práve vykonal a čo sa pokazilo.


## Engine Lab — stress test 2 000 entít
- [ ] Otvoriť Engine Lab a spustiť najprv STRESS 500 ako porovnávaciu základňu.
- [ ] Stlačiť STRESS 2 000; diagnostika musí ukazovať 1 200 statických + 800 dynamických entít a celkový počet 2 000.
- [ ] Počas pohybu kamery a zoomovania sledovať FPS, Update ms, Render ms, Draw ops a počet viditeľných entít.
- [ ] Vyskúšať render scale 1.0×, 1.5× a 2.0×; zaznamenať najplynulejšiu a najhoršiu kombináciu.
- [ ] Počas 2 000-entitového testu skopírovať diagnostiku a vložiť ju do chatu.
- [ ] Overiť prepnutie späť na STRESS 500; počet entít v diagnostike a Spatial Grid sa musí znížiť bez duplikovania.
- Poznámka: automatický Chromium test overí vytvorenie entít a runtime stabilitu, nie fyzický výkon Android GPU.


## Engine Lab — E3 environment art pass
- [ ] Po úspešnom deployi resetovať kameru a prezrieť celý ostrov pri bežnom zoome.
- [ ] Potvrdiť, že palmy, stromy, kríky, paprade a balvany sú viditeľné a majú správny kontakt so zemou.
- [ ] Priblížiť/oddialiť a potiahnuť kameru: dekorácie nesmú odskakovať, plávať nad terénom ani sa rozchádzať na hraniciach chunkov.
- [ ] Skontrolovať FPS pri vypnutom stress teste; nový vizuál sa musí posudzovať oddelene od 2 000 pohyblivých entít.
- [ ] Až po tomto teste znovu spustiť 500 a 2 000 stress scenáre.
- Poznámka: fyzické Android potvrdenie zostáva nezaškrtnuté, automatické screenshoty sú len Chromium.


## Engine Lab — štartovací tábor a herné stavby
- [ ] Skontrolovať zobrazenie prístrešku, pracovného stola, truhlice, ohniska, zberača vody, sušiaka a plte.
- [ ] Skontrolovať mierku a rozostupy, aby sa stavby neprekrývali.
- [ ] Obísť stavby postavou a potvrdiť kolízie.
- [ ] Skontrolovať stavby pri zoomovaní a pohybe kamery.
- Poznámka: vizuálne prototypy nie sú zatiaľ funkčnými crafting/storage/survival systémami.

## Engine Lab — terén a X-ray budova
- [ ] Skontrolovať prechod voda → plytčina → mokrý/suchý piesok → tráva/les → skala.
- [ ] Skontrolovať výškové steny a kontinuitu hrán medzi chunkmi.
- [ ] Vojdi do každej zo 4 miestností a over, že sa odhalí iba jej strecha a predné steny.
- [ ] Prejdi dvernými otvormi; vedľajšia miestnosť musí ostať zakrytá.
- [ ] Obíď nábytok a skontroluj Z-sorting/kolízie.
- [ ] Skopíruj diagnostiku a skontroluj nové metriky a FPS.
- [ ] Porovnaj FPS so zapnutou/vypnutou budovou a pri 500/2 000 entitách.

## Engine Lab — nové testy budovy a terénu
- [ ] Po nasadení otvoriť Engine Lab; potvrdiť zobrazenie 8×8 budovy a prírodného pobrežia.
- [ ] Prejsť do každej miestnosti a overiť lokálny X-ray bez odhalenia susedných miestností.
- [ ] Prejsť oboma dvernými otvormi; overiť kolízie stien a nábytku.
- [ ] Vypnúť/zapnúť budovu a porovnať Render ms/Draw ops.
- [ ] Skopírovať diagnostiku a poslať JSON.

- [ ] Po úspešnom čistom deployi otestovať nový ostrov, miestnosti a X-ray; fyzické Android potvrdenie ešte nebolo vykonané.


### M1 — ohnisko: prvá funkčná verzia (2026-12-17)
Príprava: vyrob ohnisko, vyber ho v inventári a použi „Rozložiť ohnisko“ na pevnej zemi.

- [ ] Ohnisko sa dá položiť na súš a po položení zostane na mape aj po reload-e.
- [ ] Pri státí tesne pri ohnisku sa teplota postupne zvyšuje smerom k približne 97 %.
- [ ] Pri vzďaľovaní sa účinok tepla plynulo znižuje a približne po 5,5 dlaždice zmizne.
- [ ] Viac ohnísk sa nesčítava nad maximálny účinok jedného blízkeho ohniska.
- [ ] V noci je okolie ohniska viditeľne teplejšie osvetlené než vzdialený terén.
- [ ] Ohnisko neblokuje pohyb hráča ani iné bežné interakcie.
- Poznámka: palivo, zhasínanie a varenie zatiaľ nie sú implementované a netestujú sa.


## Engine Lab — 3-poschodová vila a X-ray (Android overenie čaká)

Po nasadení novej verzie otvor `/engine-lab.html` a over:
- [ ] Stlač `SPAWN 3-POSCHODOVÁ BUDOVA`; zobrazia sa tri úrovne a čiastočná strecha.
- [ ] Na prízemí sú viditeľné miestnosti, okná, nábytok a schodisko; horné poschodia plynulo zmiznú.
- [ ] Prejdi schodiskom; `playerFloorLevel` sa prepne pri polovici a `playerWZ` plynulo dosiahne 68 px.
- [ ] Na prvom poschodí ostane otvor nad schodiskom; druhé poschodie sa skryje.
- [ ] Otvor a zatvor najbližšie dvere; prechod a miestnosti sa aktualizujú.
- [ ] Na terase skontroluj zábradlia a okraje; hráč nesmie prepadnúť cez chýbajúcu podlahu.
- [ ] Vypni/zapni budovu; alpha musí plynulo prejsť bez blikania.
- [ ] Spusť STRESS 500 a STRESS 2 000; porovnaj Update ms, Render ms, drawCalls a FPS.
- [ ] Skopíruj JSON diagnostiku a pošli ju; screenshot nie je potrebný.

Diagnostika musí obsahovať `playerFloorLevel`, `playerWZ`, `activeRoomId`, `isInside`, `visibleFloors`, `hiddenUpperFloors`, `fadedWallsCount`, `buildingPiecesCount`, `updateMs`, `renderMs` a `drawCalls`.


## Engine Lab — Android kontrola vlka SVG a zmyslov (2026-12-17)
- [ ] Otvor Engine Lab a v karte Zvieratá vytvor vlka; over, že sa zobrazuje SVG a nie procedurálny fallback.
- [ ] Otoč sa okolo vlka / nechaj ho meniť smer; skontroluj čitateľnosť všetkých ôsmich izometrických smerov.
- [ ] Skontroluj, že SVG vlk stojí na zemi, nie je príliš veľký/malý a jeho nohy neplávajú nad terénom.
- [ ] Over, že vlk naďalej vytvára svoje odtlačky a AI stopovanie sa správa rovnako ako pred zmenou grafiky.
- [ ] V pravom spodnom paneli so zmyslami potiahni dlhý diagnostický výpis prstom hore/dole; obsah musí byť celý dostupný bez posúvania mapy.
- Poznámka: automatické testy nenahrádzajú vizuálne potvrdenie na Androide; screenshot sa nerobí automaticky.


## Engine Lab — nová 2.5D silueta vlka
- [ ] Over, že nový vlk pôsobí ako zviera videné zhora v 3/4 perspektíve, nie ako bočný profil otočený na všetky strany.
- [ ] Skontroluj čitateľnosť chrbta, hrudníka, štyroch nôh, hlavy a papule pri bežnom hernom zoome.
- [ ] Over všetkých osem smerov, uzemnenie labiek a mierku voči hráčovi a okoliu.
- [ ] Potvrď, že AI, pohyb, kolízie a odtlačky zostali nezmenené.


## Engine Lab — Android kontrola lokomócie vlka (2026-12-18)
- [ ] Pri SPAWN WOLF overiť pokojovú chôdzu a prirodzené štyri došľapy.
- [ ] Pri prenasledovaní jeleňa overiť prechod do výrazného rotačného cvalu, odraz tela a natiahnutie trupu.
- [ ] Overiť otočenie vlka počas behu, stabilitu ground pivotu a kontakt labiek s terénom.
- [ ] Potvrdiť, že jeleň, jeho animácie, AI, kolízie a stopy sa nezmenili.


## Engine Lab — Android kontrola mierky zvierat (2026-12-18)
- [ ] Porovnaj vlka so stromom: vlk má byť zreteľne menší než strom, ale stále čitateľný.
- [ ] Porovnaj jeleňa so stromom: jeleň má byť o trochu väčší než vlk, no nižší než strom aj s parožím.
- [ ] Skontroluj mierku pri bežnom zoome aj pri oddialení; tiene a labky musia zostať na zemi.
- [ ] Potvrď, že chôdza, klus, cval, útek, kolízie a stopy zostali nezmenené.


## Engine Lab — Android kontrola jelenieho cvalu a skoku (2026-12-18)
- [ ] Pri SPAWN DEER over pokojovú animáciu, pomalú chôdzu a diagonálny klus.
- [ ] Vyvolaj útek jeleňa; musí prejsť do rýchleho rotačného cvalu s viditeľnými fázami odrazu a letu.
- [ ] Sleduj predné a zadné nohy: počas letu sa pritiahnu, pri dopade sa vystierajú a nesmú sa oddeľovať od tela.
- [ ] Skontroluj zmenšovanie kontaktného tieňa počas odrazu a návrat kopýt na zem po dopade.
- [ ] Over, že smer, mierka, AI, kolízie, hitboxy a stopy zostali nezmenené.
- [ ] Poznámka: samostatný stav JUMP je vizuálne podporený; fyzické preskakovanie prekážok ani zmena trajektórie AI nie sú súčasťou tejto úpravy.


## Engine Lab — Android kontrola jemne zmenšenej mierky zvierat (2026-12-18)
- [ ] Vlk má byť o trochu menší než v predchádzajúcej verzii, stále jasne rozpoznateľný.
- [ ] Jeleň má byť o trochu menší než v predchádzajúcej verzii a stále mierne väčší než vlk.
- [ ] Skontroluj proporcie oboch zvierat voči stromom pri bežnom aj vzdialenom zoome.
- [ ] Over, že labky a kontaktné tiene zostávajú na zemi a animácie chôdze, cvalu a skoku sú čitateľné.
- [ ] Potvrď, že AI, rýchlosť pohybu, kolízie, hitboxy a stopy sa nezmenili.
