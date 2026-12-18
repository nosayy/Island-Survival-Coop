## Aktualizácia kreatívneho smeru — 2026-12-18

Nový záväzný smer: **živý prírodný svet, objavovanie ako hlavná motivácia, veľký rozsah budovaný po dokončených hrateľných celkoch.** Staršie porovnanie hier a mobilného UX zostáva referenčným výskumom ovládania a kvality, ale sci-fi progresia a technologické monštrá zo starých návrhov sa rušia.

Z konkurenčných princípov zachovať:
- odlišné biomy a zmysluplné dôvody cestovať medzi nimi;
- výbavu, ktorá otvára nové oblasti a spôsoby prieskumu;
- environmentálne rozprávanie a lokality, ktoré hráč objaví vlastným pozorovaním;
- čitateľné survival stavy a mobilné ovládanie bez preplnenia HUD.

Referenčné zdroje k progresii objavovania: Valheim opisuje biomy s vlastným prostredím, výzvami a tajomstvami (<https://valheim.com/faq/>); Subnautica viaže hlbší prieskum na výbavu a zdroje a využíva ekologické vzťahy (<https://store.steampowered.com/app/264710/Subnautica/>). Tieto princípy adaptovať, nekopírovať.

Výkon: Android Developers odporúča merať CPU, pamäť a grafické zaťaženie samostatne a sledovať priemerné aj pomalé snímky; 60 FPS je cieľ pre vhodné zariadenia, nie univerzálny sľub. Referencie: <https://developer.android.com/games/tools>, <https://developer.android.com/games/optimize/framerate>.

---

# Android Survival Games — konkurenčný audit a záväzný UX/art smer

Dátum prieskumu: 2026-12-16  
Projekt: Archipelago Survival  
Rozsah: verejne dostupné Android hry a ich deklarované funkcie na Google Play; nejde o úplné hranie každého titulu ani o tvrdenie, že všetky hry na Androide boli preskúmané. Záver je syntéza najbližších porovnateľných titulov a oficiálnych Android odporúčaní.

## 1. Referenčné hry a čo si z nich berieme

| Hra | Silné prvky | Čo z toho patrí do Archipelago Survival |
|---|---|---|
| Hoverla: Zombie Survival | Izometrický svet, hlad/smäd/únava/chlad/nálada, lokalizované zranenia, stealth, hluk, nočné nebezpečenstvo, príbehové stopy v prostredí, profesie a skilly, touch stick + buttons, offline | Najvyššia priorita: čitateľné survival stavy, dôsledky hluku a svetla, world storytelling, zmysluplné zranenia a ovládanie bez preplnenia HUD |
| Project Deathless: Survival | Hardcore top-down, procedurálne lokality, loot s kategóriami/durability/drop chance, limitovaný inventár, choroby, vozidlá a interaktívny svet | Neskôr: kategórie koristi, trvanlivosť výbavy, jasná hodnota predmetov, riziko pri rabovaní; nepridávať durability len čiastočne |
| Into the Woods: Survival | Krátky denný cyklus, pach zvierat v noci, dážď a strecha ovplyvňujú prežitie, crafting cez ruky/stôl/kováčsku stanicu, mapové značky, rybolov/farma | Zmysly zvierat musia mať viditeľný dopad; strecha a počasie majú funkčný význam; mapa musí pomáhať orientácii |
| Survival: Castaway Islands | Ostrovné prežitie, viacstupňové nástroje, desiatky stavieb, evolúcia plavidla, viac ostrovov/biomov, rybolov/farma/lov, príbehové úlohy, landscape touch, cloud save | Priama referencia progresie: jedna loď rastie spolu s hráčom; nové ostrovy prinášajú nové zdroje, živočíchy a ciele |
| Raft Multiplayer: Survival | Malá plť sa mení na základňu, zber v oceáne, opravy a rozširovanie, kooperácia a emócie cez rýchle komunikačné koleso | Naša plť musí byť skutočný domov a dopravný systém; neskôr co-op radial wheel namiesto písania |
| Subnautica (Android vydanie) | Mobilné prepracovanie rozhrania, dotykové ovládanie, cloud save, ovládanie hĺbky/oxygen, vozidlá, jaskyne, prieskum a príbeh | Hlbinná kapitola musí mať čitateľný kyslík, batériu, sonar a jasné ovládanie ponorky; mobilné UI musí byť navrhnuté ako samostatný UX režim |
| X Survive | Offline sandbox, stavanie, crafting, vozidlá, terraformovanie, farmárčenie a LAN co-op | Sandboxová sloboda a offline singleplayer; kooperácia až po stabilnom singleplayeri |
| Last Day on Earth | Loot lokality, základňa, craft, obrana, pasce a jasná hodnota vzácnych surovín | Neskôr: rizikové lokality, obrana a spracovanie koristi; vyhnúť sa energetickým/pay-to-progress mechanikám |

### Zdroje hier
- Hoverla: https://play.google.com/store/apps/details?id=com.hoverla.survival
- Project Deathless: https://play.google.com/store/apps/details?id=com.Deathless_Team.ProjectDeathless
- Into the Woods: https://play.google.com/store/apps/details?id=org.midnightcondor.intothewoods
- Survival: Castaway Islands: https://play.google.com/store/apps/details?id=pl.ordigo.wyspa
- Raft Multiplayer: https://play.google.com/store/apps/details?id=raft.survival.multiplayer.sandbox
- Subnautica: https://play.google.com/store/apps/details?id=com.unknownworlds.subnautica
- X Survive: https://play.google.com/store/apps/details?id=com.freesquaregames.xsurvive
- Last Day on Earth: https://play.google.com/store/apps/details?id=zombie.survival.craft.z

## 2. Rozdiel: čo už máme a čo nám chýba

### Už máme v kóde alebo v testovaných základoch
- 2.5D izometrický ostrov, pohyb, zber a inventár s limitom nosnosti.
- Hlad, smäd, zdravie a teplota v základnej podobe; deň/noc a pauza pri skrytí stránky.
- Kamenná sekera skutočne rúbe vybrané stromy; krabia pasca má návnadu, čas čakania a vyzdvihnutie.
- Štartovacie landmarky: vrak, vyhliadka, opustený tábor, skrytá skrýša, jaskynný vstup, mapová fľaša a kufor.
- Stavanie podlahy/stien/dverí/strechy a truhlica s individuálnym aj hromadným presunom.
- Plť Tier 1 s nastúpením, vystúpením, pádlovaním, kotvením a rozšírením; obdĺžniková geometria je prípravný základ.
- Logické zmysly LOS/FOV, sluch, čuch a vietor, zatiaľ bez živých zvierat.
- Päťslotový hotbar, migrácia starších štvorslotových save a použitie jedla swipe-up/tlačidlom.
- Automatické CI testy a nasadenie; fyzické Android potvrdenie je samostatná otvorená brána.

### Najdôležitejšie medzery oproti porovnateľným hrám
1. **Živá fauna a nebezpečenstvo:** nemáme živé zvieratá, ktoré by videli, počuli, cítili pach, utekali alebo útočili. Senses modul je zatiaľ iba základ.
2. **Plnohodnotné prežitie:** chýbajú stamina, únava, skutočné zranenia, krvácanie, otrava, liečenie a dôsledky počasia.
3. **Zmysluplná výbava:** sekera funguje, ale durability; oštep nemá bojové použitie, lebo boj patrí až do M3.
4. **Ostrovná progresia:** nemáme Ring 1 ostrovy, odlišné biomy, príliv/odliv a cestovné ciele.
5. **Loď ako mobilná základňa:** plť ešte nemá plnohodnotné moduly, opravu/poškodenie, vlečnú sieť a následnú skutočnú Tier 2 plachetnicu.
6. **Príbeh a orientácia:** štartovací ostrov má mapu s polohou hráča a objavenými landmarkmi; plnohodnotná mapa súostrovia, zápisník/úlohy a značky vzdialených cieľov ešte chýbajú.
7. **Crafting progresia:** prvý crafting má samostatnú obrazovku, kategórie a čitateľné náklady receptov; stále chýbajú pracovné stanice, koža/batoh, sušenie/údenie, rybolov, potápanie a technologické stupne.
8. **Android UX:** nový responzívny HUD a samostatný crafting panel sú implementované s minimálnymi rozmermi hlavných ovládacích cieľov; skutočná čitateľnosť, bezpečné okraje a ergonomika zostávajú otvorené do fyzického Android testu.
9. **Vizuálna jednota:** renderer je zatiaľ jednoduchý greybox/štýlový placeholder. Potrebujeme jednotné izometrické proporcie, materiály, tiene, siluety, animácie a čitateľnosť interakčných objektov.
10. **Save a menu:** tri save sloty, export/import a robustný návrat po lifecycle zmenách ešte nie sú hotové.

## 3. Záväzný Android vizuálny systém

### Základný smer
- Kamera: izometrická 2.5D, pevný konzistentný uhol a rovnaká mierka postavy, objektov, rastlín, budov a koristi.
- Prostredie: prírodný, mierne štylizovaný realizmus; nie voxel, nie ploché ikonky položené na teréne, nie mix 2D frontálnych obrázkov a izometrických objektov.
- Siluety: každý interaktívny objekt musí byť rozpoznateľný už podľa tvaru; odlíšiť drevo, kameň, rastliny, vraky, kufre a vstupy do jaskýň.
- Materiály: konzistentné svetlo z jedného smeru, jemné ambientné tiene, kontaktný tieň pod objektom, materiálové variácie a mierne opotrebovanie.
- Interakcie: objekt má jemný svetelný/obrysový stav pri dosahu; world-space ikona len pri relevantnej vzdialenosti; žiadne trvalé veľké menovky nad všetkým.
- Animácie: voda, palmy, oheň, zber, nástroj a zvieratá musia mať krátke, čitateľné pohyby; žiadne dekoratívne animácie, ktoré znižujú FPS.
- Paleta: prírodné ostrovné farby s kontrolovanou sýtosťou; UI používa tmavú morskú zelenomodrú, pieskový/zlatistý akcent a tlmenú listovú zelenú. Výstrahy majú samostatné významové farby a musia zostať čitateľné na dennom aj nočnom pozadí.
- UI sa nesmie kresliť ako súčasť terénnej textúry; HUD je oddelená vrstva.

### Dotykové pravidlá
- Primárne interaktívne ciele minimálne 48×48 CSS px/dp; dôležité kontextové tlačidlo cieľovo 80–84 px.
- Medzi susednými malými tlačidlami aspoň 8 px medzera, kde to rozloženie dovolí.
- Ľavý dolný priestor pre joystick; pravý dolný priestor pre kontextovú akciu, stealth a dodge; päťslotový hotbar samostatne a nesmie sa prekrývať s ovládaním.
- Všetky ovládacie prvky musia rešpektovať safe-area insets, systémové gestá a zmenu orientácie.
- Žiadne povinné drag-and-drop; presun inventára jedným ťuknutím.
- Krátky tap vyberá; swipe-up na hotbare používa iba predmety, ktoré majú bezpečne definovanú akciu; ostatné zobrazia vysvetlenie a nespotrebujú sa.
- Dotykové ovládanie musí mať jasnú vizuálnu spätnú väzbu, stavy pressed/selected/disabled a haptiku len ak je podporovaná a povolená.

### Adaptácia na form factor
- Telefón portrait: minimalizovaný HUD, väčšie ovládacie prvky, panelové okná takmer na celú výšku.
- Telefón landscape: hlavný cieľový gameplay layout; HUD v rohoch, hotbar dole v strede, joystick a akcie oddelené.
- Tablet landscape: rozšírený inventár a craft panel, nie iba zväčšené telefónne UI; zachovať bezpečné okraje.
- Zmena orientácie/veľkosti okna nesmie resetovať world state, rozbiť dotykové súradnice ani posunúť joystick.
- Resizable/foldable: UI reaguje na skutočný viewport a insets, nie na predpokladaný konkrétny model zariadenia.

### Výkon a čitateľnosť
- Cieľ 60 FPS, ale žiadne tvrdenie bez merania na zariadení; pri slabšom mobile znížiť efekty a zachovať čitateľnosť.
- DPR clamp, viewport culling, vrstvenie statických a dynamických objektov, cache terénu po jej implementácii.
- Vizuálne efekty nesmú zakryť siluety zvierat, zberateľných predmetov, hráča ani akčné ikony.
- Text nesmie byť jediný nositeľ informácie; kombinovať ikonu, krátky text a konzistentnú farbu.
- Kontrast textu a ikon musí zostať čitateľný na svetlom piesku aj tmavej noci.

## 4. Čo dopĺňame do hry — podľa závislostí, nie naraz

### Priorita M1 (teraz)
- Päťslotový hotbar a swipe-up už implementované; dokončiť Android vizuálne overenie.
- Upevniť UI dotykové plochy na min. 48 px a kontextové tlačidlo na cca 80–84 px.
- Zjednotiť štýl landmarkov a zberateľných objektov; najprv vizuálna čitateľnosť, potom efekty.
- Overiť tutorial 2–3 minúty a prvú plť 5–8 minút.
- Nepredstierať zvieraciu AI, zvukový radar ani boj, kým neexistujú zdrojové herné udalosti.

### Priorita M2
- Ring 1 ostrovy a rozdielne biomy, príliv/odliv, mapa/markery, loď ako mobilná základňa.
- Offset Ghost, pohyb pri umiestňovaní, in-place upgrade, plť damage/repair a vlečná sieť.
- Tier 2 plachetnica až po zdrojoch a materiálovej slučke.

### Priorita M3
- Živé zvieratá napojené na senses: najprv jeden plachý druh a jeden predátor, potom rozšírenie.
- Hluk, pach, vietor, FOV, úkryty a nočné správanie musia mať hráčom čitateľnú spätnú väzbu.
- Oštep a boj, zranenia, liečenie, koža a batoh; durability implementovať ako celý systém vrátane save/migrácie, nie iba odpočítavanie.

### Priorita M4+
- Rybolov, potápanie, počasie, zvukový radar až po skutočných udalostiach.
- Tech-ostrovy, zvieratá, Tier 3 loď, ponorka a co-op až podľa existujúcej roadmapy.

## 5. Zásady, ktoré preberáme a ktoré odmietame
**Preberáme:** čitateľné survival stavy, zmysluplné zvieracie zmysly, lokality s príbehom, progresívne plavidlo, odlišné ostrovy, jednoduché palcové ovládanie, offline singleplayer a rýchle mapové značky.

**Odmietame:** energy timers, platené zrýchľovanie, loot boxy, povinné denné odmeny, pay-to-win, automatické reklamy a umelé grind bariéry. Hra zostáva free-to-play s dobrovoľnou podporou; platené výhody nepridávať.

## 6. Android akceptačné brány pre každú ďalšiu funkciu
- [ ] Všetky dotykové plochy sú aspoň 48×48 px/dp alebo majú bezpečne rozšírený hitbox.
- [ ] Ovládanie je použiteľné jednou rukou aj oboma palcami; joystick a akcie sa neprekrývajú.
- [ ] Portrait, landscape a tablet landscape majú zámerné layouty.
- [ ] Safe areas a systémové gestá neblokujú tlačidlá.
- [ ] Dôležitý text/ikony sú čitateľné na dennom aj nočnom pozadí.
- [ ] Po zatvorení okna, rotácii a návrate z pozadia sa stav hry nestratí.
- [ ] Výkon a teplota zariadenia sa sledujú pri dlhšom hraní; 60 FPS sa nepotvrdzuje bez merania.
- [ ] CI testy a Android manuálne testy sú evidované oddelene.

## 7. Android a dizajnové zdroje
- Google Android touch targets: https://developer.android.com/guide/topics/ui/accessibility/views
- Android large-screen/game form factors: https://developer.android.com/games/guidelines
- Google Play Games large-screen guidelines: https://developer.android.com/games/guidelines


## 8. Konkrétne UI referencie pre nový HUD (2026-12-16)
- **DYSMANTLE (Android):** referenčný izometrický open-world survival s prieskumom, bojom, craftingom a základňami. Berieme si kompaktné gameplay HUD a dôraz na voľnú plochu sveta; mobilné ovládanie musí byť ergonomické, pretože používateľské recenzie upozorňujú na frustráciu z príliš náročných dotykových vstupov.
- **Last Day on Earth: Survival:** oficiálny popis rozhrania jasne rozlišuje minimapu, editáciu základne, rýchle sloty, útok, interakciu, stealth, inventár a joystick. Pre náš HUD z toho vyplýva oddelenie pohybu, kontextovej akcie a rýchlej výbavy, nie kopírovanie množstva ikon a obrazoviek.
- **Naše rozhodnutie:** landscape je primárny gameplay layout a musí byť kompaktnejší; portrait dostane väčšie palcové ovládanie a vertikálne survival indikátory. HUD nesmie zabrať stred herného sveta.
- Zdroje: DYSMANTLE Google Play https://play.google.com/store/apps/details?id=com.the10tons.dysmantle ; Last Day on Earth UI help https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/ ; Last Day on Earth Google Play https://play.google.com/store/apps/details?id=zombie.survival.craft.z


## 9. Nadväzujúci audit craftingu, mapy a farebnosti (2026-12-16)

### Referencie a princípy
- **Last Day on Earth:** oddeliť rýchle herné akcie, hotbar, interakciu, stealth a vstup do stavby; crafting má byť dostupný bez miešania s každou inventárnou akciou. Oficiálny popis rozhrania: https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/
- **TEGRA: Zombie survival island:** rozlišovať minimapu a veľkú mapu; veľká mapa má zobrazovať celý preskúmaný priestor, umožniť vlastné značky a filtre. Zdroj: https://play.google.com/store/apps/details?id=com.avegagames.magic.craft.survival
- **Artika: Pixel Survival RPG:** mobilné ovládanie a HUD sa majú prispôsobovať portrait/landscape, veľkosti tlačidiel a používateľským preferenciám; mapa používa fog-of-war. Zdroj: https://play.google.com/store/apps/details?id=com.MaarcoDev.Artika

### Rozhodnutia pre Archipelago Survival
- Crafting je samostatná obrazovka, nie dlhý zoznam na spodku inventára. Kategórie sú Všetko, Nástroje, Zbrane, Prežitie a Plavidlá.
- Recepty zobrazujú ikonu výsledku, názov, jednotlivé náklady a vlastnené množstvo; dostupné recepty sú vizuálne zvýraznené. Chýbajúce suroviny a plná nosnosť musia byť zrozumiteľné ešte pred stlačením.
- Mapa štartovacieho ostrova používa námorný atlasový vizuál: hlboká voda, jemné hĺbkové kružnice, prirodzené odtiene terénu, svetlá pobrežná linka, poloha hráča a objavené miesta. Skryté landmarky sa nikdy nezobrazujú pred objavením; mapová stopa je samostatný stav.
- Farebný systém HUD-u: tmavá morská zelenomodrá ako základ, piesková/zlatistá ako orientačný akcent, listová zelená pre dostupné/pozitívne stavy a samostatné významové farby pre nebezpečenstvo.
- Aktívna ikona stavby musí mať stabilný vizuálny stav a prístupné `aria-pressed`; prepínanie nesmie prepísať SVG obsah tlačidla.
- Teplota sa v Dynamic Pill zobrazuje v °C. Aktuálne ide o mapovanie existujúcej tepelnej hodnoty 0–100 do zobrazovacieho rozsahu −5 až 35 °C; skutočná okolité teplota, počasie a ich gameplay dôsledky patria do neskoršieho survival/počasového systému.

### Akceptačné pravidlo
Automatické testy overujú výpočty a stavové prepínače; farby, čitateľnosť, mapové proporcie, craft panel, portrait/landscape a dotykové ovládanie sa odškrtávajú až po fyzickom teste na Androide.
