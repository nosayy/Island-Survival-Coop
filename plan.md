# Archipelago Survival — pracovný plán

Posledná kontrola: 2026-12-16  
Zdroj pravdy: tento plán určuje stav a ďalší krok; `GAME_DESIGN_DOCUMENT.md` uchováva úplnú víziu a pravidlá dizajnu. Git história je záznam zmien, nie náhrada plánu.

## Stavové značky
- [x] **Hotové – overené:** implementácia existuje a má primerané automatické overenie.
- [~] **Implementované – čaká na runtime/Android overenie:** kód existuje, no skutočné ovládanie alebo správanie nebolo potvrdené na zariadení.
- [ ] **Nezačaté / nedokončené:** požiadavka nie je hotová.
- **Blokované:** chýba konkrétna závislosť alebo prístup; vždy uviesť dôvod.

## Projekt a nemenné rozhodnutia
- 2.5D izometrický hardcore survival/base-building, inšpirácia Project Zomboid, Raft a Subnautica.
- Mobile-first (Android browser/PWA), sekundárne PC; HTML5 Canvas + Vanilla JS ES moduly, bez ťažkého enginu.
- Progresia: štartovací ostrov → lesné/skalisté ostrovy → Tech-ostrovy → Abyssal Zone → komunikačná veža/sandbox.
- Plavidlo je jedno postupne vylepšované: Tier 1 plť 2×2–3×3 → Tier 2 plachetnica/katamarán 3×4 → Tier 3 expedičná loď 4×6 s kajutou a dokom pre ponorku.
- Herný deň trvá 20 reálnych minút: 10 min deň + 10 min noc. Príliv/odliv sa mení každých 12 herných hodín.
- Aktuálne UI má 4-slotový hotbar; cieľový dizajn vyžaduje 5-slotový Smart Hotbar so swipe-up použitím. Migrácia je budúca úloha M1, nie hotová funkcia. Ostatné: plávajúci joystick, šprint, kontextová akcia, stealth, úskok a One-Tap inventár.
- Co-op: 2 hráči cez PeerJS/WebRTC, host autorita; implementovať až po stabilnom singleplayer jadre.
- Používateľ testuje na Android mobile/tablete, bez PC. Priame commity do `main`.

## Overené dokončené jadro
- [x] Situačné kontextové tlačidlo pre zber: vyhľadá najbližší prírodný alebo položený predmet v dosahu 1,55 dlaždice, mení popis a stav podľa cieľa a zbiera ho jedným stlačením.
- [x] Skrytý Debug/God-Mode panel cez `?debug=1`: +10 základných surovín, prepnutie dňa/noci, obnova potrieb a teleport na najbližšiu stredovú dlaždicu ostrova; pomocné funkcie majú regresné testy. Debug crafting môže prekročiť bežný limit nosnosti, normálny crafting ho naďalej rešpektuje.
- [x] Pauza simulácie pri `visibilitychange` do hidden a pri `pagehide`, spolu s uložením; pri návrate sa časový základ obnoví bez simulovania času stráveného na pozadí.
- [x] HTML5 Canvas aplikácia s ES modulmi; izometrické súradnice, renderer a deterministický generátor jedného štartovacieho ostrova.
- [x] Viewport culling v renderer-i.
- [x] Pohyb joystickom a klávesnicou; osovo oddelené kolízie umožňujú kĺzanie popri pobreží.
- [x] Zber dreva, kameňa, kokosu a vlákna; najbližší zdroj v dosahu 1,55 dlaždice; zdroj sa nestratí pri odmietnutí inventárom.
- [x] Inventár s hmotnostným limitom 8 kg; validácia ID, množstva, kapacity a atomické odoberanie surovín.
- [~] Základné recepty: kamenná sekera, kamenný oštep, ohnisko, plť 2×2 a krabia pasca; po výrobe sa predmet automaticky vyberie, pascu možno umiestniť na pobrežnú dlaždicu a obslúžiť kontextovou akciou. Umiestnenie má regresné testy; Android runtime ešte čaká.
- [x] Základné survival hodnoty HP, hlad, smäd a teplota; zatiaľ iba jednoduché pasívne znižovanie potrieb.
- [~] Orientačné body štartovacieho ostrova: pobrežný vrak, vyhliadka, opustený tábor a skrýša odhalená až po objavení vyhliadky; odmeny sú jednorazové a čakajú na Android runtime overenie.
- [x] Herný čas 10/10 minút a základný prechod deň/noc.
- [x] Nočná maska/lokálne osvetlenie hráča; samostatná FOV geometrická funkcia s testami. FOV nie je napojené na AI ani entity.
- [x] Mobilné vstupy: pointer capture, sprint pri dvojitom ťuknutí a podržaní, stealth prepínač a úskok s cooldownom.
- [~] Štyri sloty hotbaru majú priame priradenie z inventára cez Slot 1–4; priradenie sa ukladá a kokos sa používa tlačidlom. Android dotykové overenie ešte čaká. Potiahnutie slotu nahor ani nástroje s hernými akciami ešte nie sú hotové.
- [x] One-Tap inventár – základ: rozdelenie Okolie/Batoh 50/50, karty, presun jedným ťuknutím, zobrať užitočné a položiť jeden kus na zem.
- [x] Voľné predmety sa vykreslia vo svete a ukladajú sa. Ohnisko sa umiestňuje na súši a plť sa spúšťa na vodu pri brehu; oba typy majú samostatné vykreslenie a Save v5.
- [x] Save v5 s migráciou Save v1–v4, normalizáciou poškodených dát, položených predmetov, postupu tutoriálu a hotbaru.
- [x] Autosave každých 15 sekúnd, pri skrytí stránky a pri pagehide.
- [x] GitHub Actions používa Node.js 24; automatické testy a GitHub Pages deployment sú nakonfigurované.

## Implementované, ale vyžaduje overenie alebo dokončenie
- [~] Úvodný tutoriál: sekera → oštep → ohnisko → plť; postup sa ukladá v Save v3. Po plti končí úvodná fáza, nie bojová imunita (nepriatelia ešte neexistujú). Oštep je vyrobiteľný predmet bez bojového systému. Plť váži 8 kg; umiestnenie a plavba patria do M2. Android hranie ešte nebolo overené.
- [~] Pohyb, kolízie, hranice ostrova a blokovanie vody: logické testy existujú, fyzický Android test chýba.
- [~] Dotykový joystick, sprint, stealth, úskok a 4-slotový HUD: runtime/ergonómia na Androide neoverené.
- [~] One-Tap inventár: základný tok je implementovaný; Android dotyk, orientácia a reálna použiteľnosť neoverené.
- [~] Nočné osvetlenie: automatické/logické overenie existuje, vizuálny výsledok na Androide neoverený.
- [~] Save/load: automatické testy existujú; treba potvrdiť obnovenie po reload a úplnom zatvorení prehliadača.
- [~] Inventárne karty majú tematické ikony a kontextové akcie (zjesť kokos / priradiť do hotbaru / položiť); finálne vlastné ilustrácie a trvanlivosť potravín čakajú na príslušné potravinové systémy.
- [x] Otvorený inventár aj debug panel blokujú joystick, klávesnicu, šprint a úskok; herný čas a potreby pokračujú. Rozbehnutý úskok sa pri otvorení UI okamžite zruší.
- [~] Portrétne rozloženie HUD-u a inventára upravené v M1.4; čaká na opakované Android overenie.
- [~] Pauza pri skrytí stránky je implementovaná a automaticky pokrytá nepriamymi lifecycle hookmi; fyzické prepnutie aplikácie na Android zariadení ešte treba overiť.
- [x] Kontextové tlačidlo v M1 prepína „ZOBRAŤ“/„HĽADAŤ“ podľa najbližšieho predmetu; zber podporuje prírodné zdroje aj položené predmety. Ostatné kontexty (zbrane, kormidlo, potápanie) čakajú na príslušné systémy.
- [~] Hotbar má štyri priraditeľné a ukladateľné sloty; kokos sa dá použiť z inventára aj hotbaru. Sekera a oštep sú zatiaľ iba vybaviteľné položky bez bojových/ťažobných akcií.
- [ ] Základné survival bary zatiaľ nereprezentujú plnohodnotný systém úpalu, podchladenia, zranení, otravy a stamina.
- [ ] FOV je iba geometrická utilita; chýba kužeľ vnímania napojený na zvieratá a prekážky.

## Poradie vývoja — záväzná postupnosť

Každý míľnik sa robí po menších etapách. Nový systém sa nezačne skôr, než sú splnené jeho závislosti. Vsuvky A/B/C sa robia až po základnom míľniku, ku ktorému patria.

1. **M1 — Štartovací ostrov a základné prežitie**
   - M1.1 Stabilizácia jadra: pohyb, kolízie, hranice ostrova, zber, inventár a Save/Load.
   - M1.2 Dokončenie mobilného HUD a One-Tap inventára: ikony, kontextová akčná lišta a použitie predmetov z hotbaru.
   - M1.3 Dokončenie úvodnej slučky: tutoriál a funkčná krabia pasca (výroba, pobrežné umiestnenie, kokosová návnada, úlovok a Save); štyri orientačné body vrátane skrytej skrýše odomknutej objavením vyhliadky sú implementované a čakajú na Android runtime overenie. Oštep dostane použiteľnú funkciu až spolu s bojovým systémom.
   - M1.4 Mobilné a vizuálne overenie: portrait/landscape, noc, lifecycle pauza, uloženie po návrate.
   - **Výstup:** hráč vie začať, prežiť, vyrobiť základnú výbavu a plť; celý štartovací ostrov funguje na Androide.
2. **M2 — Základňa, plť a súostrovie**
   - [~] M2.1 stavebný základ: mobilný stavebný režim, podlaha/stena/dvere/strecha, rotácia, ghost preview, validácia dosahu/terénu/materiálov, Save v7 a renderer. Steny aj zatvorené dvere blokujú svoju hranu; dvere sa dajú otvárať/zatvárať kontextovým tlačidlom a ich stav sa ukladá. Strecha spriehľadnie pri hráčovi pod ňou. Automatické testy doplnené; Android runtime overenie stále čaká.
   - [~] M2.2 Úložiská a základňa – prvá etapa: drevená truhlica za 5 dreva na podlahe, dotyková interakcia, presun 1 kusu medzi batohom a truhlicou, limit 30 kusov, izometrické vykreslenie a Save v8. Automatické testy doplnené; Android overenie a ďalšie typy úložných objektov ešte čakajú.
   - M2.3 More a plť Tier 1: pohyb po vode, nastupovanie/vystupovanie, kotvenie, poškodenie a rozšírenie 2×2 → 3×3.
   - M2.4 Svet súostrovia: procedurálne tematické ostrovy (džungľa, útesy, mangrovy), pobrežia, Ring 1 a príliv/odliv.
   - M2.5 Živé hlavné menu: Pokračovať, Nová hra/Co-op vstupná obrazovka, Nastavenia, 3 save sloty a JSON záloha; zatiaľ môže používať jednoduchú scénu.
   - M2.6 Tier 2 plachetnica/katamarán 3×4 až po funkčnej Tier 1 plti.
   - **Výstup:** hráč postaví základňu, uloží korisť, vypláva a bezpečne preskúma ďalší ostrov.
3. **M3 — Prírodný ekosystém, lov a RPG**
   - M3.1 Zvieracie AI a zmysly: FOV s prekážkami, sluch, čuch a vietor.
   - M3.2 Plachá, teritoriálna a predátorská fauna; lov, pasce, zber mäsa/kože a spracovanie.
   - M3.3 Sušiak, kožený batoh, nosnosť a progresívne zručnosti.
   - M3.4 Zranenia, liečba, traits a skilly 0–10; až tu sa aktivuje plnohodnotný boj a použitie oštepu.
   - **Vsuvka A:** Goliath-Krab, Tieňový Leopard, hádzanie kameňov a pachové maskovanie.
   - **Výstup:** zvieratá reagujú na hráča a prostredie; lov, obrana, zranenia a RPG progres fungujú.
4. **M4 — Voda, rybolov, počasie a zvuk**
   - M4.1 Rybolov z brehu/plte, pasce a spracovanie úlovku.
   - M4.2 Plytké potápanie, kyslík a prieskum vrakov; elektrický úhor.
   - M4.3 Vietor, dážď, búrky a napojenie počasia na more/príliv.
   - M4.4 Procedurálne Web Audio a vizuálny zvukový radar; zvukové udalosti musia vychádzať z reálnych herných akcií.
   - M4.5 Grafické profily, zoom/pinch, Touch Customizer a haptika podľa možností zariadenia.
   - **Výstup:** fungujú prvé vodné aktivity a počasie a hráč vie čítať zvukové hrozby aj bez slúchadiel.
5. **M5 — Tech-ostrovy a pokročilá technológia**
   - M5.1 Tech-ostrovy, zamknuté ruiny, loot a nové suroviny.
   - M5.2 Scan-Hound, Iron-Boar a Stalker-Raptor vrátane čitateľných slabín a dropov.
   - M5.3 Elektrina, solárne panely, batérie, senzory a EMP výbava.
   - M5.4 Tier 3 expedičná loď 4×6 s motorom, kajutou, respawn posteľou a zadným dokom/žeriavom.
   - **Vsuvka B:** Volt-Weaver, Flare-Owl, Mimic-Turret a preprogramovaný Tech-pes.
   - **Výstup:** hráč dokáže získať technické komponenty, poraziť základné tech-hrozby a pripraviť expedíciu do hlbočiny.
6. **M6 — Ponorka, Abyssal Zone a finále**
   - M6.1 Mini-ponorka a žeriav/dok na expedičnej lodi.
   - M6.2 Podmorská navigácia: kyslík, batéria, sonar, reflektory a mechanické rameno.
   - M6.3 Zatopené komplexy, hlbokomorské kryštály a dátové disky.
   - M6.4 Finálny boss a oprava komunikačnej veže; po dokončení možnosť pokračovať v sandboxe.
   - **Vsuvka C:** dynamické vraky po búrke a Abyssal Leviathan ako plnohodnotný boss encounter.
   - **Výstup:** podmorská kapitola má kompletnú hernú slučku a jasné zakončenie.
7. **M7 — Online co-op a finálna optimalizácia**
   - M7.1 PeerJS spojenie, vytvorenie/pripojenie miestnosti a bezpečné obnovenie spojenia.
   - M7.2 Autoritatívny host, synchronizácia sveta 20 tickov/s a interpolácia.
   - M7.3 Spoločná základňa, plavidlo a ponorka; inventáre, loot a stav sveta bez duplicitných akcií.
   - M7.4 Oživovanie, Radial Wheel pingy, výpadky siete a test dvoch Android zariadení.
   - M7.5 Optimalizácia výkonu, pamäte, renderingu a finálne release testy.
   - **Výstup:** dvaja hráči môžu stabilne hrať v jednom uloženom svete cez internet.

## Pravidlá prechodu medzi etapami
- Najprv greybox a funkčná interakcia, potom grafika, animácie a efekty.
- Každá etapa musí mať testovateľný výsledok; CI úspech sám osebe nenahrádza Android runtime test.
- Nezačínať závislý systém pred jeho základom: zvieratá pred zmyslami, zvukový radar pred zvukovými udalosťami, ponorku pred Tier 3 loďou a co-op až po stabilnom singleplayeri.
- Ak sa chyba po dvoch cielených opravách opakuje, zvoliť jednoduchý fallback a pokračovať bez nekonečného ladenia.
- Míľnik je hotový až po automatických testoch, čistom štarte a reálnom ovládaní na Androide.
## Akceptačné brány míľnikov
- **M1:** štartovací ostrov, tutoriál, základné prežitie, zber, crafting, inventár a save/load fungujú; Android test potvrdí ovládanie a obnovenie hry.
- **M2:** hráč postaví a uloží základňu, nastúpi na plť, preplaví sa a pristane na ďalšom ostrove; príliv mení pobrežie.
- **M3:** zvieratá reagujú na dohľad/zvuk/vietor/pach; lov, koža, batoh, zranenia a skilly fungujú.
- **Vsuvka A:** štyri taktické prvky sú integrované do M3 a majú testovateľné herné použitie.
- **M4:** rybolov, potápanie, vraky, úhor, počasie, zvuk a mobilné nastavenia fungujú v jednej slučke.
- **M5:** tech-ostrovy, tri základné tech-monštrá, dropy, pokročilý crafting a Tier 3 loď fungujú.
- **Vsuvka B:** rozšírené tech-hrozby a Tech-pes sú hrateľné a vyvážené voči Tier 3 výbave.
- **M6:** ponorka, hlbočina, boss a finálna veža tvoria dokončiteľnú kapitolu; sandbox pokračuje po finále.
- **Vsuvka C:** dynamické vraky a Leviathan sú súčasťou funkčnej udalosti/boss encounteru.
- **M7:** dve samostatné zariadenia dokážu cez internet zdieľať svet, stavbu, loď a ponorku; výpadok spojenia nespôsobí duplikáciu alebo stratu dát.
## Dizajnové požiadavky, ktoré zostávajú záväzné
- Survival: hlad/smäd, teplota, krvácanie, zlomeniny/podvrtnutie, otrava, stamina, váha a batohy 8/18/28/45 kg, kazenie a konzervovanie jedla.
- RPG: 2 pozitívne + 2 negatívne traits; Foraging, Hunting, Carpentry, Engineering a First Aid úrovne 0–10; smrť a 60-sekundové oživenie v co-op.
- Fauna: kraby/zajace/srny, diviak/medveď, vlci/pumy, Goliath-Krab, Tieňový Leopard, Elektrický Úhor.
- Tech: Scan-Hound, Iron-Boar, Stalker-Raptor, Volt-Weaver, Flare-Owl, Mimic-Turret a preprogramovaný Tech-pes.
- Taktika: hádzanie kameňov, svetlice, bahno/popol na pach, blueprinty a dynamické udalosti po búrke.
- Lode: Tier 1 plť; Tier 2 katamarán/plachetnica 3×4; Tier 3 motorová loď 4×6 s kajutou, respawn posteľou, pracovným stolom, chladničkou, nabíjačkou, zadným žeriavom a pulznými cievkami.
- Ponorka: sonar, reflektory, mechanické rameno, EMP harpúny; posádka má oddelené pilotné a obslužné úlohy.
- Mobilné UX: moodles len pri probléme, Dynamic Pill s kompasom/vetrom/deň-noc, cieľový 5-slotový Smart Hotbar (aktuálne 4), vizuálny zvukový radar, voliteľná haptika, Smart Crafting, Offset Ghost a tlačidlo skrytia HUD.
- Vývojárske nástroje: Debug/God-Mode panel od M1; procedurálny Web Audio bez externých MP3.

## Technická architektúra a pravidlá práce
- Existujúce moduly: `src/engine/{iso,lighting,renderer}.js`, `src/world/islandGen.js`, `src/entities/player.js`, `src/systems/{inventory,foraging,crafting,save,movement,debug}.js`, `src/ui/mobileControls.js`.
- Budúce moduly podľa potreby: `world/{underwater,weather}.js`, `entities/{animals,vehicles}.js`, `systems/building.js`, `ui/inventoryUI.js`, `audio/synth.js`, `net/coop.js`.
- Viewport culling je hotový; Offscreen Canvas cache terénu ešte nie.
- Cieľ 60 FPS na mobile nie je potvrdený meraním reálneho zariadenia.
- Jeden míľnik alebo jedna vsuvka naraz. Pred zmenou skontrolovať závislosti pohybu, kolízií, inventára a save/load.
- Anti-loop: najviac 2 cielené pokusy; potom stabilný fallback a pokračovať.
- Žiadne skrátené moduly, placeholder TODO ani označovanie neoverených funkcií za hotové.
- Po každom bloku: testy → kontrola runtime → commit do `main` → kontrola CI a Pages. Nový chat po míľniku je odporúčaná záloha/handoff, nie dôvod stratiť históriu.

## Posledná overená GitHub revízia
- M1.2 implementácia: `96b786eb8640b9f0c35b27f52cb04c0e36dbecb6`; opravené očakávanie testu: `ce45bbc56570b6e739dbb35859764bc49a3d5270`.
- CI na revízii `ce45bbc56570b6e739dbb35859764bc49a3d5270`: success, 62/62 testov (run `49717486367`).
- GitHub Pages deploy na rovnakej revízii: success (run `49717486426`).
- Save v4 zachováva priradenie hotbaru a migruje staršie Save v1–v3.
- Fyzické Android overenie inventára, hotbaru, orientácie a Save/Load ešte nie je potvrdené.
- Hra: https://nosayy.github.io/Island-Survival-Coop/

- M1.4 opravy: debug crafting obchádza limit nosnosti iba v režime `?debug=1`; normálny crafting zachováva 8 kg limit. Portrait HUD/inventár majú samostatné responzívne rozloženie; Android vizuálne potvrdenie ešte čaká.
- Posledný M1.4 commit: `00583465b108e58ed0d6412fb09b989245d7a5c9`.
- CI na M1.4: success, 64/64 testov (run `49719392723`).
- GitHub Pages deploy na M1.4: success (run `49719392686`).
- Hra: https://nosayy.github.io/Island-Survival-Coop/

- Hotfix hotbar/umiestňovanie: priame tlačidlá Slot 1–4 odstránili závislosť od výberu prekrytého hotbaru; ohnisko sa ukladá na súš a plť na vodu pri brehu. Save v5 uchováva umiestnené objekty a migruje v1–v4.
- Automatické overenie hotfixu: CI success, 68/68 testov (run `49719972023`, commit `26f61a7292fce8012655f68b932672ca448afcef`).
- Android runtime overenie priameho priradenia slotov a umiestňovania ešte čaká; plť zatiaľ nie je pohyblivým plavidlom, to je M2.3.

## Najbližší konkrétny krok

**M2.3 – dokončiť vodnú navigáciu plte Tier 1 a následne Android akceptačné overenie.** Plť má fyzický pôdorys 2×2, štyri bunky kolíznej plochy, bezpečné nastupovanie/vystupovanie po obvode, izometrické vykreslenie a animáciu pádla. Automatické CI: **107/107 testov úspešných**, run `49774657744`; GitHub Pages deployment: úspešný, run `49774657923`. Android runtime ešte nie je potvrdený; kontrolný zoznam zostáva nezaškrtnutý v `planandroid.md`.

**Testovací zdroj:** `planandroid.md`. Najdôležitejší nový test: postaviť dvere, otvoriť ich kontextovou akciou, prejsť cez ne, zatvoriť ich, overiť blokovanie a po reload-e skontrolovať zachovanie stavu. M2.2 prvá etapa aj hromadné presúvanie sú implementované. M2.3 fyzický trup 2×2 a kolízie sú implementované a automaticky otestované; ďalší krok je doladiť vodnú navigáciu a potom overiť Android.



- Follow-up M1.4: opravený tok hotbaru priamymi tlačidlami Slot 1–4 v inventári (výber slotu už nezávisí od ťuknutia na prekrytý hotbar).
- Follow-up M1.4: nové umiestňovanie ohniska na súši a spúšťanie plte na vodu pri brehu; objekty sa vykresľujú a ukladajú v Save v5 s migráciou v1–v4.
- Nasledujúce Android overenie: priradiť štyri rôzne predmety do štyroch slotov; umiestniť ohnisko na súš; postaviť sa na pobrežie a spustiť plť; reload a potvrdiť, že objekty zostanú na mieste.
- Portrait UI hotfix: tlačidlo `Použiť` presunuté nad pravý riadok ovládania, aby sa neprekrývalo s `Plíženie`, kontextovou akciou ani úskokom.

- Hotfix hotbaru: doplnený chýbajúci obslužný kód kliknutia na tlačidlá Slot 1–4. Priradenie volá `assignHotbarItem`, aktualizuje aktívny slot, UI a Save; predchádzajúci HTML mal tlačidlá, ale kliknutie nebolo spracované.

- Oprava M1.3 krabiej pasce: po craftingu sa pasca automaticky označí v inventári, takže sa hneď zobrazí tlačidlo „Umiestniť pascu“; doplnené testy pobrežného umiestnenia a odmietnutia vnútrozemia.
- Hotfix úvodnej fázy: po dokončení všetkých štyroch tutoriálových receptov sa informačný panel skryje úplne; dokončený stav zostáva uložený a ochrana sa nevzťahuje na ďalšiu hru.

- Follow-up M1.3/M1.4: UI lock pohybu je centralizovaný v movement intent; otvorený inventár/debug panel blokuje aj rozbehnutý úskok, bez pozastavenia herného času a potrieb. Automatické overenie doplní CI.

- UI movement lock commit `2d116ec3e973604823d50eeeaa85372f0c327e15`: CI success (run `49757810953`), 85/85 tests. Prvý Pages deploy pokus zlyhal na dočasnej nekonzistencii artifact API; opakovanie vytvorilo duplicitný artifact, preto sa nasledujúci push použije na čistý deploy.
\n- M2.1 prvá technická etapa: pridaný `src/systems/building.js` s validáciou stavebného dielu, nákladmi dreva, podmienkou podlahy pre steny/dvere/strechu a blokovaním duplicitnej hrany/strechy. Pridané vykreslenie štyroch greybox dielov a Save v7 s validáciou/migráciou; UI ghost placement zatiaľ nie je zapojený.\n
- M2.1 druhá etapa: zapojený mobilný stavebný režim, ghost preview s farebnou validáciou, výber 4 dielov, rotácia a pokladanie ťuknutím do sveta. Pohyb hráča je v stavebnom režime zablokovaný, herný čas pokračuje. CI teraz kontroluje aj syntax `src/main.js` pred spustením testov.


## Aktuálny handoff — 2026-12-16
- M2.1: stavebný režim, podlaha/stena/dvere/strecha, rotácia, ghost preview, validačné pravidlá, Save v7, kolízie stien a zatvorených dverí, kontextové otváranie/zatváranie dverí a spriehľadnenie strechy.
- M2.2 prvá etapa: drevená truhlica, 30-slotová kapacita, presun predmetov jedným ťuknutím, renderer a Save v8 s migráciou zo Save v7. Automatické testy pokrývajú umiestnenie, kapacitu, limit batohu a migráciu.
- Dvere sa po postavení začínajú zatvorené. Stav `open` sa ukladá; staršie uložené dvere bez tejto vlastnosti sa migrujú ako zatvorené.
- CI: **98/98 testov úspešných**, run `49770007544`, commit `675c7c006722fa1c9b1593b52f5e229d17f4e973`.
- GitHub Pages: deployment úspešný, run `49770007925`.
- Android runtime testy M2.1 a M2.2 ešte čakajú. Všetky kroky sú v `planandroid.md`; nové zmeny sa tam musia dopĺňať ako nezaškrtnuté položky.
- Ďalší krok: Android akceptačné overenie M2.1 a truhlice M2.2 podľa `planandroid.md`; následne rozšíriť úložiská a pokračovať M2.3 – plť Tier 1.



## Nový dizajnový dodatok — 2026-12-16
Úplná nová špecifikácia je zapracovaná v `GAME_DESIGN_DOCUMENT.md`, sekcia 12. Zahŕňa:
- 4 fázy progresie a cieľ prvej plte do 5–8 minút.
- Jeden postupne vylepšovaný trup plavidla Tier 1/2/3; Tier 3 loď má kajutu a dok/žeriav pre ponorku.
- Živé hlavné menu, 3 save sloty, JSON zálohu, grafické profily, zoom a Touch Customizer.
- Finálny Zero-Clutter HUD, Dynamic Pill, moodles, vizuálny radar, haptiku, Radial Wheel a cieľový 5-slotový hotbar.
- Split-Screen One-Tap inventár, filtre, „Vziať všetko užitočné“, „Uložiť zhodné“, Offset Ghost, In-Place Upgrade a Smart Pull do 5 dlaždíc.
- Štyri tiery craftingu, rozšírené survival/RPG systémy, prírodnú a technologickú faunu a Abyssal Leviathan.
- Procedurálne Web Audio, skrytý Debug/God-Mode a aktualizované poradie M1 → M2 → M3 → Vsuvka A → M4 → M5 → Vsuvka B → M6 → Vsuvka C → M7.

Dôležité rozlíšenie: aktuálny hotbar má stále 4 sloty; 5 slotov je nový cieľový dizajn a musí sa implementovať a otestovať samostatne. Rovnako nové menu, nastavenia, crafting recepty a neskoré herné systémy sa nepovažujú za hotové len tým, že sú zapísané v dizajnovom dokumente.

### Nové plánované akceptačné body
- M1: živý úvod a prvá plť v cieľovom časovom okne 5–8 min; migrovaný 5-slotový hotbar so swipe-up; mobilný HUD podľa finálnej špecifikácie.
- M2: plť Tier 1 skutočne pláva a dá sa na ňu nastúpiť/vystúpiť; plavidlo možno rozšíriť na Tier 2; ostrovy a príliv/odliv ovplyvňujú navigáciu.
- M2 menu: pokračovanie podľa posledného save, nová hra/solo/co-op vstup, nastavenia, tri sloty a JSON import/export.
- M3/M4: zvieracie zmysly musia využívať reálny hluk, vietor a pach; radar sa zobrazuje iba na základe udalostí; grafické a dotykové nastavenia musia byť merateľné a uložené.
- M5/M6: Tier 3 expedičná loď a ponorka musia byť súčasťou jedného rozširovaného plavidla; ponorka sa spúšťa cez zadný žeriav.
- M7: host-authoritative co-op, spoločná loď/ponorka, Radial Wheel pingy a test na dvoch Android zariadeniach.


## M2.2 pokračovanie — hromadný presun truhlice
- Implementované akcie „Uložiť všetko“ a „Vybrať všetko“.
- Hromadné uloženie prenesie iba počet kusov, ktorý sa zmestí do zostávajúcej kapacity 30; zvyšok ostáva v batohu.
- Hromadné vybratie rešpektuje hmotnostný limit batohu; nevyzdvihnuté kusy ostávajú v truhlici.
- Automatické testy dopĺňajú čiastočné uloženie pri takmer plnej truhlici a čiastočné vybratie pri obmedzenej nosnosti.
- Android kontrola je povinná podľa nových nezaškrtnutých bodov v `planandroid.md`; CI testy samy osebe nepotvrdzujú mobilné UX.


## M2.3 — plť Tier 1, prvá funkčná etapa
- Pridaný modul `src/systems/vehicles.js` pre nastupovanie, vystupovanie a riadenie plte.
- Kontextová akcia pri plti sa mení na „NASTÚPIŤ NA PLŤ“; počas plavby na „VYSTÚPIŤ“.
- Joystick/WASD pohybuje plťou rýchlosťou 2,15 dlaždice/s; hráč zostáva synchronizovaný s trupom.
- Plť sa zastaví pred súšou, okrajom mapy a ďalšou plťou; vystúpenie je možné iba na bezpečnú susednú pevninu.
- Save v9 uchováva polohu, smer plte a informáciu, či hráč zostal na palube; staršie verzie 1–8 sa migrujú.
- Automatické testy pokrývajú nastúpenie, vystúpenie, riadenie, kolízie vody/súše a Save/Load.
- Zatiaľ nejde o hotový systém plavidiel: chýba 2×2 fyzický trup, animácia pádlovania, vlny/búrky, Tier 2 upgrade a Android runtime potvrdenie.


- M2.3 Tier 1 — prvá funkčná implementácia commitov: `2bd8239` (modul plavidiel), `06275f6` (integrácia), `2ff0473` (Save v9), `7332c69` (testovacia oprava).
- CI: **105/105 testov úspešných**, run `49773824483`, commit `7332c69d72da98f0762c20500f718de632e11eea`.
- GitHub Pages deployment: úspešný, run `49773824388`.
- Android testy plte sú zatiaľ všetky nezaškrtnuté v `planandroid.md`; automatické testy nenahrádzajú ovládanie na dotykovom zariadení.


## M2.3 pokračovanie — fyzický trup plte 2×2
- [x] Plť má 2×2 pôdorys a vykreslenie väčšej drevenej plošiny v izometrickej perspektíve.
- [x] Umiestnenie vyhľadá voľnú vodnú plochu 2×2 pri brehu; materiál sa spotrebuje až po úspešnom umiestnení.
- [x] Nastupovanie a vystupovanie pracuje so stredom 2×2 trupu a bezpečným brehom po jeho obvode.
- [x] Plavba kontroluje všetky štyri bunky trupu, okraje mapy a prekrytie s inou plťou.
- [x] Vizuál obsahuje pohupovanie a animovaný záber pádla pri aktívnej plavbe.
- [x] Pridané automatické testy plnej kolíznej plochy 2×2 a kolízie medzi plťami.
- [~] Reálne umiestnenie, plavba a animácia čakajú na Android runtime overenie.
- Ďalší krok: preveriť smerovanie plte podľa izometrických osí a upraviť vodnú navigáciu; potom dokončiť M2.3 a pokračovať M2.4 — rozšírenie plte 2×2 → 3×3.


## M2.3 pokračovanie — stav po implementácii trupu 2×2 (2026-12-16)
- [x] Rozšírený pôdorys plte na 2×2 dlaždice; renderer zobrazuje väčšiu izometrickú drevenú plošinu.
- [x] Spustenie plte vyhľadáva súvislú voľnú vodnú plochu 2×2 pri pobreží.
- [x] Nastupovanie presúva hráča do stredu plošiny; vystupovanie hľadá bezpečnú pevninu po jej obvode.
- [x] Pohyb kontroluje všetky štyri bunky trupu, hranice mapy a prekrytie s inou plťou.
- [x] Doplnená animácia pádla a pohupovanie trupu.
- [x] CI: **107/107 testov úspešných**, run `49774657744`.
- [x] GitHub Pages deployment: úspešný, run `49774657923`.
- [~] Android runtime testy plte zostávajú nezaškrtnuté a sú odložené na používateľa.
- Ďalší presný krok: doladiť vodnú navigáciu podľa izometrických osí a otestovať prechod okolo pobrežia; potom dokončiť M2.3 a začať M2.4 — rozšírenie plte 2×2 na 3×3.
- Súvisiace commity: `9f7581e` (fyzika 2×2 a nastupovanie/vystupovanie), `f76fb2b` (umiestnenie na 2×2 vode), `6e57aec` (render a pádlo), `871beba` a `5173481` (regresné testy), `f4e76d5` (zarovnanie izometrického stredu trupu), `0c87c59` (pracovný plán), `75fbd08` (Android testovací plán).


## M2.3 — navigácia pozdĺž pobrežia
- [x] Pri zablokovanom diagonálnom pohybe plť skúsi bezpečný pohyb po jednej osi a kĺže pozdĺž pobrežia.
- [x] Prioritu osi volí podľa väčšej zložky vstupu; pri blokovaní oboch osí zostane stáť.
- [x] Automatický regresný test overuje diagonálny náraz do ostrova a pokračovanie pozdĺž voľnej osi.
- [~] Dotykové ovládanie a reálne obchádzanie pobrežia čaká na Android test.


## Povinný pracovný protokol — trvalé pravidlo
- Po každom pracovnom bloku aktualizovať tento `plan.md`: zapísať vykonané zmeny, výsledky testov/CI, aktuálny stav míľnika a jeden presný ďalší krok.
- Hotové a automaticky overené úlohy označiť `[x]`; implementované, ale čakajúce na Android/runtime potvrdenie označiť `[~]`; nedokončené úlohy nechať `[ ]`.
- Po každej zmene hry aktualizovať aj `planandroid.md`: pridať konkrétne nové testovacie body. Android položky zostávajú nezaškrtnuté, kým ich používateľ osobne nevyskúša na zariadení.
- Zachovať celú existujúcu projektovú pamäť a históriu; nové pravidlá a výsledky iba dopĺňať, neprepisovať staršie rozhodnutia.
- Commity robiť priamo do `main`; pred hlásením úspechu overiť výsledok CI a nasadenie.


## M2.4 — rozšírenie plte Tier 1 z 2×2 na 3×3 (prvá implementačná etapa)
- [x] Pridané samostatné suroviny naplavené drevo a liana; staršie uložené inventáre ich bezpečne inicializujú na nule.
- [x] Generátor ostrova umiestňuje naplavené drevo na pláž a liany do vnútrozemia.
- [x] Plť možno rozšíriť na mieste za 4 naplavené drevá, 3 liany a 2 vlákna.
- [x] Rozšírenie je atomické: vyžaduje voľnú vodnú plochu 3×3 a materiály sa spotrebujú až pri úspechu.
- [x] Fyzika plte, stred hráča, kolízie, obchádzanie brehu a vykreslenie používajú veľkosť 2×2 alebo 3×3.
- [x] Save uchováva veľkosť plte; staršie uložené plte bez poľa `size` sa načítajú ako 2×2.
- [x] Pridané automatické testy generovania surovín, upgradu, nedostatku materiálov, blokovanej vody, migrácie Save a vystredenia hráča pri upgradu na palube.
- [x] CI: **112/112 testov úspešných**, run `49775807353`.
- [x] GitHub Pages deployment: úspešný, run `49775807181`.
- [~] Dotykové UX upgradu a reálna plavba 3×3 čakajú na Android overenie.
- Ďalší krok: M2.5 — kotvenie plavidla: prepínač kotvy, bezpečné zastavenie na mieste a ochrana pred nechceným odplávaním; Android overenie M2.3/M2.4 zostáva na používateľovi.

- Súvisiace M2.4 commity: `802107d` (nové suroviny), `36b23b9` (generátor), `2e8afb1` (upgrade/fyzika), `ae51bc9` (UI), `46119f0` (umiestnenie), `d23feb6` (Save), `cc28e0e` a `6430398` (renderer), `ed364b4`, `072d1ad`, `3dde0c6` (testy).

- Finálne M2.4 overenie po doplnení testu vystredenia: **112/112**, CI run `49775807353`, deployment `49775807181`, aktuálny commit `4b56e121f8582346fa5d56a08c99f05c6cea0c89`.


## M2.5 — kotvenie plte (implementácia)
- [x] Pridaný stav kotvy pre plte 2×2 aj 3×3; staršie uloženia sa bezpečne načítajú ako odkotvené.
- [x] Kotvu možno zapnúť/vypnúť z paluby alebo z interakčnej vzdialenosti pri plti.
- [x] Zakotvená plť odmieta pohyb; po odkotvení sa pádlovanie obnoví.
- [x] Vystupovanie na breh zostáva povolené aj pri zakotvenej plti.
- [x] Renderer zobrazuje reťaz a kotvu; pridaný samostatný dotykový ovládač v inventári.
- [x] Pridané automatické testy kotvenia, zákazu pádlovania, vystúpenia, dosahu a Save/Load migrácie.
- [~] Android overenie dotykového ovládača, vizuálu kotvy a plavby po odkotvení čaká na používateľa.
- Ďalší presný krok po CI: M2.6 — doplniť kotvu do systémov interakcie/UX a rozpracovať Tier 2 plavidlo podľa roadmapy; predtým vyhodnotiť Android testy M2.3–M2.5.


### M2.5 — výsledok automatického overenia
- [x] Finálny CI run 49777759706: **115/115 testov úspešných**, 0 zlyhaní.
- [x] GitHub Pages deployment run 49777759646: úspešný.
- [x] Opravený testovací fixture pre bezpečné vystúpenie z ukotvenej plte; finálny beh je zelený.
- [~] Reálne Android overenie stále čaká na používateľa.
- Aktuálny implementačný commit: 4449d891e556fb4efab51bf078681fc6b594e489.
- Ďalší presný krok: pokračovať M2.6 až po Android overení M2.3–M2.5; najbližšie pripraviť návrh a systém Tier 2 plavidla bez zásahu do stabilnej plte Tier 1.


## M2.6 — technický základ obdĺžnikového trupu Tier 2
- [x] Vozidlo už nepoužíva iba štvorcový rozmer; systém podporuje samostatnú šírku a dĺžku trupu.
- [x] Kolízie, kontrola vodnej plochy a prekrytie ďalších pltí používajú celý obdĺžnikový footprint.
- [x] Nastupovanie a vystupovanie počíta so stredom a celým obvodom trupu 3×4.
- [x] Hráč zostáva pri plavbe na strede paluby aj pri obdĺžnikovom trupe.
- [x] Renderer vykresľuje obdĺžnikový trup podľa šírky a dĺžky a rozširuje bezpečný okraj viewport cullingu.
- [x] Save/Load uchováva rozmery 3×4; staršie uloženia sa migrujú podľa pôvodného štvorcového rozmeru.
- [x] Pridané testy 12 vodných buniek, kolízie, pohybu, vystúpenia a Save/Load.
- [ ] Tier 2 zatiaľ nie je odomykateľný ani vyrábateľný: chýbajú plnohodnotné zdroje tvrdého dreva, železných klincov a plachtoviny/kože. Nezavádzať náhradný crafting.
- [~] Android vizuálne a dotykové overenie obdĺžnikového renderu čaká na používateľa.
- Ďalší presný krok: dokončiť M3 závislosti pre získavanie kože a spracovanie materiálov; potom doplniť zdroje tvrdého dreva/železa a až následne aktivovať prestavbu Tier 2 na 3×4.


### M2.6 — automatické overenie
- [x] CI run 49802626182: **117/117 testov úspešných**, 0 zlyhaní.
- [x] GitHub Pages deployment run 49802626889: úspešný.
- [x] Opravený starý Save test fixture tak, aby zohľadňoval normalizované rozmery 2×2.
- [~] Android kontrola renderu a ovládania zostáva otvorená.
- Implementačný základ: obdĺžnikový footprint; Tier 2 zatiaľ nie je craftiteľný ani odomykateľný.


## Vývojové štandardy — web.dev Learn (2026-12-16)
Používať tieto tri kurzy ako priebežnú technickú referenciu pri každej zmene HTML/CSS/JavaScriptu. Neznamená to prepisovať existujúce moduly naraz; štandardy aplikovať postupne pri konkrétnych úlohách a bez regresií.

### JavaScript
- [x] Prejdený obsah kurzu a základné kapitoly o riadení toku, funkciách a objektoch.
- Používať ES modules a jasné hranice zodpovednosti; malé funkcie s jedným účelom.
- Uprednostňovať const, let iba pri opätovnom priradení; porovnávať hodnoty striktne (===).
- Používať čitateľné bloky pre podmienky, bezpečné cykly a vhodnú iteráciu kolekcií.
- Validovať vstupy a okrajové prípady; oddeliť logiku hry od DOM/UI a renderovania.
- Vyhýbať sa globálnemu stavu, skrytým vedľajším účinkom a zbytočnej duplicite.

### CSS
- [x] Prejdené základy box modelu, kaskády, layoutu a custom properties.
- Zjednotiť box sizing (border-box) a rozmery navrhovať cez flexibilné jednotky.
- Používať CSS custom properties pre opakované farby, rozostupy, vrstvy a rozmery.
- Layout riešiť vhodne cez Flexbox/Grid; vyhnúť sa náhodným absolútnym pozíciám.
- Udržiavať nízku a predvídateľnú špecificitu; obmedziť konfliktné prepisovanie selektorov.
- Navrhovať mobile-first, bezpečné oblasti displeja, dotykové ciele a stavy focus/hover/disabled.
- Animovať prednostne transform/opacity a rešpektovať reduced-motion.

### HTML
- [x] Prejdené základy štruktúry dokumentu, sémantiky a formulárov.
- Používať sémantické elementy a správnu hierarchiu nadpisov.
- Tlačidlá musia mať správny type, prístupné názvy a jasné stavy.
- Formulárové prvky prepájať s label; pri ikonových tlačidlách nastaviť prístupný názov.
- Zachovať ovládanie klávesnicou, logické poradie fokusu a vhodné ARIA iba tam, kde natívna sémantika nestačí.
- Dekoratívny obsah odlíšiť od informačného; obrázky s významom majú alternatívny text.

### Kontrola pri každej zmene
- Skontrolovať HTML štruktúru a sémantiku, CSS kaskádu/responzivitu a JS logiku.
- Spustiť relevantné automatické testy; otestovať aspoň mobilný viewport a neprehlásiť Android kontrolu bez reálneho testu.
- Nevykonávať veľký refaktor len kvôli štýlu; opravovať po malých overiteľných krokoch.

Referencie:
- https://web.dev/learn/javascript
- https://web.dev/learn/css
- https://web.dev/learn/html


## M3.1 — základy zmyslov pre budúcu faunu (prvá implementačná etapa, 2026-12-16)
- [x] Pridaný samostatný modul `src/systems/senses.js`; zmysly sú oddelené od DOM, UI a renderer-a.
- [x] Zorné pole kombinuje existujúci kužeľ/range s kontrolou priechodnosti pohľadu.
- [x] Steny a zatvorené dvere blokujú priamu viditeľnosť; otvorené dvere ju obnovia. Logika rešpektuje existujúce orientácie hrán zo stavebného systému.
- [x] Sluch používa vzdialenosť a intenzitu udalosti; pevná prekážka znižuje dosah.
- [x] Vietor má deterministický smer a silu odvodené od herného času a seedu; nevyžaduje samostatný Save stav.
- [x] Čuch vyhodnocuje smer vetra, vzdialenosť, silu pachu a silu vetra; pach sa šíri po vetre.
- [x] Pridaných 5 regresných testov pre prekážky, FOV, sluch, vietor a čuch.
- [ ] Zmysly zatiaľ nie sú napojené na živé zvieracie entity; M3.1 preto nie je dokončený a zatiaľ nemení herné správanie.
- [~] Android runtime kontrola čaká na neskoršie napojenie zvierat; položky sú v `planandroid.md`.
- Ďalší presný krok: doplniť deterministické zvieracie entity a jednoduchý update AI, ktorý používa tieto zmysly bez zatiaľ spúšťania lovu/bojového systému M3.2/M3.4.


### M3.1 — overenie prvej etapy
- [x] CI na kóde zmyslov: **122/122 testov úspešných**, 0 zlyhaní; run `49803553541` (aktuálny docs commit `38034ebe6aec9439dbdbfb854cf2c86e3be4d5d8`).
- [x] Päť nových testov zmyslov prešlo: LOS cez steny/dvere, FOV + LOS, hlasitosť zvuku a bariéry, deterministický vietor a šírenie pachu po vetre.
- [ ] GitHub Pages deployment zatiaľ nepotvrdený: run `49803553048` zlyhal pri opakovanom deploy pokuse, pretože po retry existovali dva artefakty `github-pages`. Samotné nahratie statického artefaktu prešlo; chyba nastala pri výbere artefaktu v deploy akcii. Nový commit vytvorí čistý workflow run bez duplicitného artefaktu.
- [~] Android runtime kontrola čaká na neskoršie napojenie zvierat; žiadne Android položky neboli odškrtnuté.
- Ďalší presný krok: vytvoriť deterministické zvieracie entity a jednoduchý AI update využívajúci `canSee`, `canHear`, `canSmell` a vietor; zatiaľ bez lovu a bojového systému.


## Web technické štandardy (2026-12-16)
- [x] Preskúmané relevantné oficiálne zdroje pre JavaScript, HTML, CSS, Canvas, dotykové ovládanie, PWA/offline, výkon, IndexedDB, WebRTC a bezpečnosť.
- [x] Vytvorený `WEB_TECHNICAL_STANDARDS.md` ako projektový referenčný dokument s pravidlami a zdrojmi.
- [x] Zachovaný existujúci Vanilla JS + HTML Canvas prístup; žiadny framework ani herný engine sa nepridáva bez preukázanej potreby.
- [x] Android plán doplnený o kontrolu mobilných rozhraní a fyzického zariadenia; žiadny Android test sa týmto štúdiom neoznačuje ako hotový.
- Ďalší presný krok vývoja zostáva: deterministické zvieracie entity a AI využívajúca zmysly M3.1. Technické štandardy aplikovať postupne pri konkrétnych zmenách, nie plošným refaktorom.


## Register externých webových služieb a herných API (2026-12-16)
- [x] Skontrolovaný aktuálny `package.json`: hra nemá pridané npm runtime závislosti.
- [x] Overené existujúce infraštruktúrne služby: GitHub repository, GitHub Pages (statický hosting) a GitHub Actions (CI/deploy).
- [x] Potvrdená plánovaná sieťová technológia M7: PeerJS nad WebRTC pre dvojhráčový co-op; zaznamenané potreby signalizácie a možné TURN relay.
- [x] Spísané browser API podľa účelu a stavu: Canvas 2D, Pointer Events, Web Audio, Page Visibility, localStorage; kandidáti IndexedDB, Service Worker/Cache, Web Workers/OffscreenCanvas a alternatíva WebSocket/server.
- [x] Výslovne označené služby, ktoré NIE SÚ vybrané ani integrované: Firebase, Supabase, PlayFab, Photon, Nakama, analytika, reklamy, externé prihlasovanie a cloud save.
- [x] Register je v `WEB_TECHNICAL_STANDARDS.md`, sekcia 13. Toto je výskumný inventár, nie tvrdenie, že všetky API už hra používa.
- Ďalší presný krok: pokračovať v M3.1 zvieracej AI; pred M7 pripraviť protokol správ a otestovať PeerJS/WebRTC na dvoch Android zariadeniach. Nepridávať backend ani cloud databázu bez konkrétnej potreby.


## Výskum survival hier a prenositeľných herných systémov (2026-12-16)
- [x] Preskúmané verejné oficiálne/popredné zdroje pre Project Zomboid, Raft, Subnautica, Don't Starve Together, Stranded Deep, The Survivalists, Valheim a DYSMANTLE.
- [x] Doplnené Android referencie Last Day on Earth a X Survive; oddelené vhodné touch-first vzory od nevhodných monetizačných/energy loopov.
- [x] Porovnané survival potreby, crafting/progression, stavanie, lode, podmorský prieskum, zvieratá/AI, farmárčenie, kooperácia a mobilné UX.
- [x] Vytvorený `SURVIVAL_GAMEPLAY_RESEARCH.md` s konkrétnym mapovaním na existujúce moduly a prioritami; žiadne nové herné funkcie týmto výskumom neboli implementované.
- [x] Potvrdený ďalší vývojový krok: M3.1 deterministické zvieracie entity a základná AI využívajúca `src/systems/senses.js`.
- Ďalší presný krok: implementovať prvé 2–3 archetypy zvierat a testovať stavy idle/wander/forage/alert/flee/investigate; až potom rozširovať lov a odmeny.


## M1–M2 audit proti finálnemu dizajnu (2026-12-16)
- [x] Porovnané `GAME_DESIGN_DOCUMENT.md`, `plan.md`, `planandroid.md` a aktuálne implementované moduly M1/M2.
- [x] Vytvorený `M1_M2_GAP_AUDIT.md` s inventárom hotových základov, chýbajúcich požiadaviek, odchýlok a odporúčaným poradím.
- [x] Potvrdené: M1 ani M2 nie sú uzavreté; Android akceptácia oboch zostáva otvorená.
- [x] Identifikovaný rozpor v číslovaní: kanonické M2.4=Ring 1/tides, M2.5=menu/save slots/JSON, M2.6=Tier 2; implementačné poznámky používali tieto čísla pre raft expansion/anchor/rectangular hull. Staré záznamy sa nemažú; treba obnoviť kanonické názvy a evidovať kotvu/geometriu ako podúlohy.
- [x] Identifikované kľúčové medzery M1: 5-slotový Smart Hotbar/swipe-up, reálna funkcia sekery, rozhodnutie o funkcii oštepu, chýbajúca jaskyňa/mapová fľaša/kufor, sound radar a neoverené časovanie tutoriálu/plte.
- [x] Identifikované kľúčové medzery M2: Offset Ghost 2 dlaždice pred hráčom a pohyb počas náhľadu, in-place upgrade, Ring 1 ostrovy, príliv/odliv, vlečná sieť, poškodenie/oprava plte, živé menu, 3 save sloty/JSON, funkčná Tier 2 plachetnica.
- **Rozhodnutie:** zastaviť pridávanie nových M3 systémov po aktuálnej základnej etape; najprv uzavrieť M1 Android gate, potom M2 podľa kanonickej roadmapy. Existujúci kód sa nemaže.
- Ďalší presný krok: používateľ vykoná M1 Android checklist; potom opravíme iba potvrdené problémy a chýbajúce M1 požiadavky. M1 neoznačiť za hotový pred fyzickým testom.
