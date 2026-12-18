## Rozhodnutie o ďalšom smerovaní — 2026-12-18

Používateľ schválil nový smer hlavnej hry: živý prírodný svet, objavovanie ako hlavná motivácia a veľký rozsah budovaný postupne. Engine Lab zostáva samostatným technickým laboratóriom, nie hlavným gameplay plánom.

- [x] Používateľ fyzicky potvrdil PASS všetkých 10 pripravených ekologických Android scenárov (7 stealth/počasie/terén + 3 správanie ekosystému).
- [x] Séria scenárov je uzavretá; nevytvárať ďalšie testovacie tlačidlá bez konkrétneho nového gameplay/engine rizika.
- [ ] Zachovať regresné testy a existujúci prototyp; nepridávať nové druhy/AI funkcie, kým M1/M2 hlavnej hry nebudú znovu auditované a stabilné.
- [ ] Budúca integrácia zvierat do hlavnej hry musí mať vlastnú dátovú/AI/render väzbu, performance budget a Android akceptáciu.

Nižšie uvedené LAB-003 a technické poznámky zostávajú samostatnou históriou/technickým stavom Engine Labu. Neprepisujú roadmapu hry v `plan.md`.

---

# ENGINE LAB — samostatný technický plán

> Tento dokument patrí výhradne k Archipelago Engine Labu. Nie je plánom vývoja hry ani Android checklistom.
> Repo: `nosayy/Island-Survival-Coop` · branch: `main`
> Stav skontrolovaný proti zdrojovému kódu: 2026-12-17
> Auditovaný implementačný základ: `74664196a373d7e960d2b861b5ae6c82ef804774`
> Android potvrdenie používateľa (2026-12-18): fyzicky overil schody a X-ray; tento konkrétny blocker je uzavretý, nie však automaticky všetky ostatné kritériá Engine Labu.

## 1. Účel a hranice laboratória

Engine Lab je izolovaná testovacia aplikácia pre vývoj 2.5D izometrického enginu. Slúži na overovanie kamery, projekcie, terénu, výšok, renderovania, kolízií, viacposchodových budov, miestností, X-ray a výkonu.

Lab nie je survival gameplay. Testovacie objekty a vila sú laboratórne fixture, nie finálne herné systémy.

**Nesmie sa zamieňať dokumentácia:**
- `plan.md` — plán vývoja hry. Lab úlohy doň nezapisovať.
- `planandroid.md` — používateľov osobný checklist fyzického testovania hry. Technické úlohy enginu doň nezapisovať.
- `ENGINE_LAB_PLAN.md` — jediný plán technického vývoja Engine Labu. Stav, chyby a ďalšie implementačné kroky zapisovať sem.

Pracovať po malých krokoch. Každý krok má mať konkrétnu zmenu v kóde, akceptačné kritérium a relevantný test. Samotné pridávanie testov bez opravy reálnej príčiny nie je dokončenie úlohy.

## 2. Aktuálny stav a hranica projektu

**STAV: PROTOTYP / VALIDÁCIA**

**Kde sme:** Engine Lab je funkčný Canvas2D prototyp izometrického sveta s kamerou, terénom, testovacou trojposchodovou vilou, miestnosťami, dverami, schodmi, kolíziami a základným X-ray. Používateľ 2026-12-18 potvrdil fyzické Android overenie schodov a X-ray. Celkové uzavretie laboratória však zostáva podmienené zvyšnými akceptačnými kritériami a regresnými testami.

**Čo teraz dokončujeme:** jednu ohraničenú úlohu — spoľahlivé správanie viacposchodovej vily a X-ray. Nie nový renderer, nie kompletný všeobecný engine a nie všetky budúce systémy naraz.

**Čo znamená „Engine Lab hotový“:** testovacia vila musí správne fungovať na všetkých troch existujúcich podlažiach; hráč musí vedieť prechádzať schodmi a dverami; kolízie musia zostať oddelené podľa podlažia; strecha/horné diely a predné steny nesmú zakrývať hráča; otvorenie dverí musí korektne aktualizovať miestnosti; automatické regresné testy musia prejsť; základné správanie musí používateľ potvrdiť na Androide.

Po splnení tejto definície **Engine Lab zmrazíme ako overený základ** a presunieme sa k vývoju hry. Nebudeme čakať na pivnice, nekonečný počet podlaží, pokročilé tiene ani ďalšie technické experimenty.

**Renderer:** pôvodný Canvas2D zostáva. PixiJS sa môže posúdiť až pri preukázanom výkonnostnom probléme na reálnom Androide. Žiadny vlastný WebGL renderer.

## 3. Hotové veci — potvrdené v kóde

- **Vstupná stránka:** `engine-lab.html` načítava `src/archipelago/lab.js`.
- **Izometrická matematika a kamera:** `src/archipelago/math/isometric.js`, `src/archipelago/camera/Camera2D.js`; projekcia world/screen, výškový offset a kamera s zoomom/pan/follow.
- **Testovací svet:** `src/archipelago/world/createTestIsland.js`, `src/archipelago/world/ChunkGrid.js`; deterministický seed, ostrov, materiály, výšky a chunky.
- **Scéna:** `src/archipelago/scene/createEngineLabScene.js`; testovacia vila, objekty, hráč, kolízne entity, stresové scenáre.
- **Viacposchodový model:** `src/archipelago/world/building/MultiFloorBuilding.js`; trojposchodová vila, podlahy, steny, okná, dvere, strešné diely, schody, zábradlia, nábytok, svetlá.
- **Miestnosti:** základný flood-fill samostatne pre každé existujúce poschodie; steny a zatvorené dvere oddeľujú miestnosti a otvorenie dverí ich prepája. Ide iba o topológiu miestností, nie o LOS ani skutočnú viditeľnosť; aktuálne nedostatky a ďalší postup sú v sekcii 6.
- **Vertikálny pohyb:** schodiská menia `floorLevel` a spojitú výšku `wz`; výška jedného podlažia je `FLOOR_HEIGHT_PX = 68`.
- **Kolízny základ:** `src/archipelago/engine/physics.js` a `src/archipelago/engine/spatialGrid.js`; kruhové/boxové kolízie, oddelenie podľa poschodia, sub-kroky pohybu, diagonálny sweep a posúvanie pri blokovaní.
- **Kolízie budovy:** steny/okná/dvere sú umiestnené na hranách; stavebné segmenty majú súvislú dĺžku jednej dlaždice; nábytok má pôdorysný hitbox; vstupný koridor je chránený pred dekoráciami.
- **X-ray prototyp:** `updateBuildingXRay` upravuje alpha poschodí/strechy a kamera-facing stien/dverí; cutaway je explicitná vlastnosť dielu; za budovou sa selektívne skrývajú vybrané horné diely podľa izometrického odhadu.
- **Cache:** `BuildingFloorCache`, `TerrainChunkCache`, `SpriteCache` existujú a sú napojené do testovacej scény/labu.
- **Stresové scenáre:** lab vie vytvoriť 500 a 2 000 testovacích entít a diagnostikuje ich počty a časy update/render.
- **Diagnostika:** JSON report obsahuje stav hráča, poschodie, schody, miestnosť, X-ray, cache, počet draw calls a update/render časy.
- **Testy:** `npm test` spúšťa `node --check src/main.js && node --test`; testy pokrývajú core, projekciu, kameru, výšky, fyziku, SpatialGrid, budovu a scénu.
- **CI:** `.github/workflows/quality.yml` používa Node.js 24; `.github/workflows/screenshots.yml` spúšťa Playwright screenshoty a Engine Lab X-ray scenár; `.github/workflows/pages.yml` nasadzuje Pages.

**Overenie na auditovanom commite:** M1 core checks, automatické screenshoty a deploy boli úspešné. To potvrdzuje CI/headless browser, nie fyzické Android zariadenie.

## 4. Jediná zostávajúca etapa

### LAB-003 — Dokončiť a uzavrieť viacposchodový X-ray základ

**Stav: fyzické Android overenie schodov a X-ray používateľom potvrdené (2026-12-18).** Pôvodný blocker nestabilného pohybu a prepínania podlaží je pre používateľa vyriešený. Automatické regresné testy a zvyšné akceptačné kritériá (najmä miestnosti/dvere) sa naďalej posudzujú samostatne.

**Nové potvrdené príčiny a zvolená oprava:**
- Predchádzajúca logika miešala postupnú alpha interpoláciu horných poschodí s per-tile cache kreslením. Výsledkom boli čiastočne viditeľné horné diely a rozbité plochy.
- Predné steny používali cutaway výšku 20 % podlažia (približne 14 px) a bez tmavej hornej línie. Nový rez je nízky, nepriehľadný a má tmavú linku.
- Vonkajší zákryt plynulo nastaví alpha 0.25 iba tým stenám a povrchom, ktoré geometricky zakrývajú hráča z pohľadu kamery; oblasť zásahu okolo hráča bola mierne zväčšená (screen rect 7.5/19/5.5 px), hráč sa kreslí normálne, bez siluety.
- Podlahy iných miestností už nestrácajú alpha. Zostávajú nepriehľadné a dostávajú tmavý overlay; obsah a steny ostatných miestností sa len jemne utlmia.
- Render pass aj floor cache majú samostatnú poistku: pri pobyte v budove sa úrovne nad hráčom vôbec nevykreslia.
- **Cache podlahy:** pôvodná výška 256 px pri 8×8 pôdoryse končila pred južným hrotom izometrického diamantu (y≈320 px). Oprava používa 432×328 px; nejde o `ctx.clip()` ani chýbajúcu dlaždicu.
- **Schodiskové otvory:** diagnostika teraz uvádza dva samostatné jedno-dlaždicové izometrické cutouty s presným podlažím a súradnicami. Pri štandardnej vile od (0,0) sú na (1,5) v 2. podlaží a (6,6) na streche.
- **Schody:** dolný let je jeden súvislý šikmý blok so stupňami a bočnicami, ktorý stúpa od spodného pristátia priamo do otvoru. Na cieľovom podlaží sa kreslí iba zapustený otvor s hornými schodmi smerom nadol. Počas pobytu na rampe sa pohyb riadi samostatne po jej osi; bočný vstup sa ignoruje, cúvanie je povolené a bežné kolízie sa obnovia na bezpečnom pristátí.

**Automatické výsledky aktuálneho buildu:**
- Predchádzajúce tvrdenie o plne overenom zostupe bolo nepresné: starý test simuloval nesprávny smer pri zostupe z prvého schodiska a netestoval fyzické kolízie pri nástupe na druhé schodisko. Nová regresia musí používať skutočný pohyb hráča cez SpatialGrid a overiť oba smery na oboch schodiskách.
- GitHub Pages: deploy pre commit `209d21e` úspešne dokončený; fyzické načítanie na Androide ešte čaká na používateľa.
- Playwright screenshoty sú iba doplnková diagnostika, nie podmienka dokončenia; vizuálne správanie potvrdzuje používateľ na Androide.
- Android: používateľ potvrdil meranie pri 2 817 entitách / 1 779 viditeľných: 41,2 FPS, update 14,4 ms, Canvas2D render 4,6 ms a pamäť 14,5 MB. Výsledok ukazuje na update slučku, nie na renderer; optimalizácia je zatiaľ odložená podľa zadania.
- Mierne zväčšená oblasť vonkajšieho X-ray, uzamknutie rampy a bezpečné pristátia bez opätovného spustenia schodov sú automaticky overené; používateľ fyzické Android správanie schodov a X-ray potvrdil 2026-12-18.
- Zistený blokátor druhého schodiska: stôl na poschodí 1 zaberá presne dlaždicu spodného nástupu. Presunutý o jednu dlaždicu, aby bol nástup voľný. Regresia používa reálny screen-space joystick a Player.update + SpatialGrid pri nástupe; po zachytení rampy testuje aj samostatný pohyb po osi rampy, bočný vstup a okamžité cúvanie. Úspech automatického testu nenahrádza fyzické Android potvrdenie.

1. **Floor slicing:** pri hráčovi na 0/1 sa všetky vyššie podlažia a strešné diely skryjú okamžite a kompletne; pri hráčovi na 2. úrovni zostane strešná terasa dostupná.
2. **Cutaway lišta:** predné S/E steny aktívnej miestnosti sa kreslia ako nepriehľadný nízky okraj s tmavou hornou líniou.
3. **Vonkajší zákryt:** iba preukázané predné prekážky budovy sa plynulo znížia na alpha 0.25; hráč sa kreslí normálnou textúrou/farbou.
4. **Kontrast miestností:** aktívna miestnosť zostáva jasná; ostatné miestnosti majú nepriehľadnú podlahu s tmavým overlay a jemne utlmený obsah.
4. **Miestnosti a dvere:** zatiaľ nezačaté.
5. **Schody a kolízie:** jedna geometria `x/y/width/length/direction` riadi vizuálny let, floorCutout aj trigger; po vstupe sa hráč drží v bezpečnej šírke rampy, WZ sa interpoluje a floorLevel sa prepne až pri dosiahnutí pristátia. Automatické testy prešli; Android priechod čaká na overenie.
6. **Android potvrdenie:** [x] používateľ 2026-12-18 potvrdil fyzické overenie schodov a X-ray. Ostatné kritériá LAB-003 tým nie sú automaticky uzavreté.

**Akceptačné kritériá uzavretia:** všetky automatické testy prejdú; žiadny X-ray efekt nemení kolízie ani topológiu miestnosti; všetky tri existujúce podlažia a schody fungujú; používateľ potvrdí základné správanie na Androide.

**Mimo rozsahu tejto etapy:** animované dvere s fyzikálnym krídlom, geometrické tiene/svetlo, pivnice a ľubovoľný počet poschodí, všeobecný per-pixel occlusion systém, výmena renderera a veľké optimalizačné projekty. Tieto veci nie sú podmienkou dokončenia Engine Labu.


### Pohyb hráča — 360° vstup / 8-smerová orientácia

**Stav: implementované v kóde, čaká na automatické CI a fyzické Android overenie.**
- Virtuálny joystick sa prevádza z obrazovkového priestoru do izometrického world vektora bez uhlového kvantovania; vektor si zachováva ľubovoľný uhol a normalizuje sa iba jeho dĺžka.
- Radiálna deadzone 0.12 odfiltruje dotykový šum a zvyšok rozsahu sa plynulo mapuje na rýchlosť.
- Orientácia hráča sa určuje samostatne do ôsmich sektorov; päť unikátnych snímok (hore, hore-vpravo, vpravo, dole-vpravo, dole) pokrýva zvyšné tri smery horizontálnym zrkadlením.
- Uvoľnenie joysticku posiela nulový vstup aj do update hráča, aby sa okamžite vymazal starý velocity/moving stav; posledný facing zostáva zachovaný.
- Renderer zatiaľ používa jednoduchý smerový visor ako vizuálny indikátor. Plnohodnotné 5-smerové sprite snímky sú samostatná grafická úloha a nie sú súčasťou tejto opravy.
- Automatické regresie pokrývajú 8 smerov, plynulý medzismer, rovnakú rýchlosť, zrkadlenie a zastavenie po pustení joysticku. Fyzický test schodísk navyše používa screenToWorldMovement, takže prechod hore aj dole ide cez rovnaký prevod ako virtuálny joystick.

## 5. Aktuálne obmedzenia — nie sú blokermi uzavretia

- Canvas2D používa painter sorting a vrstvenie; nejde o všeobecný per-pixel depth renderer. Pre aktuálnu testovaciu vilu to samo osebe neblokuje dokončenie.
- Behind-building X-ray používa screen-space polygon overlap a painter order pre testovaciu vilu; nejde o všeobecný visibility systém.
- Model budovy podporuje úrovne 0–2; pivnice a ľubovoľný počet podlaží sú odložené.
- Dvere sa prepínajú okamžite; animácia krídla je odložená.
- Osvetlenie je vizuálny radiálny efekt bez geometrického blokovania; pokročilé tiene sú odložené.
- Render interpolácia nie je implementovaná; nepridávať ju, ak pri bežnom hraní nie je viditeľný problém.
- Fyzický Android výkon, dotyk a dlhodobá stabilita ešte nie sú potvrdené. Headless CI nie je Android certifikácia.
- Legacy `RoomSystem.js` a `roomRenderState.js` sa zatiaľ nečistia, pokiaľ neblokujú aktuálnu etapu.

## 6. Ďalší presný krok

**Aktuálny smer schválený používateľom (2026-12-17): prepracovať systém miestností a viditeľnosti budovy podľa princípu Project Zomboid.** Toto je teraz priorita po audite existujúcej vily; nejde o pridanie ďalšieho grafického efektu.

### Zistenia z aktuálneho kódu

- **Miestnosti už majú základnú topológiu:** `roomFloodFill` v `MultiFloorBuilding.js` rozdeľuje dlaždice na samostatné miestnosti podľa `wallEdges` a zatvorených dverí. Otvorenie/zatvorenie dverí spustí `rebuildRooms`. Toto je označenie miestností, nie výpočet toho, čo postava vidí.
- **Viditeľnosť zatiaľ nie je skutočný LOS:** `updateBuildingXRay` považuje za interiér aj samotný pôdorys budovy a podľa `activeRoomId` mení alpha/darken/cutaway. Nezisťuje, či medzi hráčom a objektom stojí stena.
- **Renderer používa globálny stav interiéru:** `lab.js` vypína horné poschodia a exteriérové spoje podľa `scene.isInsideBuilding`. Rohové stĺpiky a zvislé spoje sa teda nevyberajú podľa toho, či sú v aktuálnom výhľade.
- **Okná (po prvej implementačnej etape):** majú explicitné `blocksMovement=true` a `blocksVision=false`; zostávajú nepriechodné, ale dátový model ich už nepovažuje za nepriehľadnú stenu. Renderer zatiaľ LOS ešte nepoužíva.
- **Dvere prepájajú miestnosti topologicky:** otvorené dvere odstránia hranu a zlúčia miestnosti; zatvorené dvere ich oddelia. Samostatná kontrola výhľadu cez otvor dverí zatiaľ neexistuje.
- **Nábytok a ostatné prekážky:** nie je zavedené konzistentné rozhodovanie o tom, ktoré objekty blokujú zorný lúč podľa svojej výšky.
- **Dôležitá hranica:** súčasný flood-fill je užitočný základ a nemá sa bez dôkazu zahodiť. Treba oddeliť topológiu miestností, priechodnosť, priehľadnosť a vizuálne odkrývanie.

### Implementačný stav — etapy 1 až 3

**Etapa 1 — vlastnosti hraníc (dokončená):**
- Stena: blokuje pohyb aj výhľad.
- Okno: blokuje pohyb, prepúšťa výhľad.
- Zatvorené dvere: blokujú pohyb aj výhľad.
- Otvorené dvere: neblokujú pohyb ani výhľad.
- Zábradlie: blokuje pohyb; v tejto etape sa nepovažuje za nepriehľadnú stenu.
- Flood-fill miestností a `canOccupyBuildingCell` používajú explicitné `blocksMovement`.
- Scéna, SpatialGrid a dverový prepínač synchronizujú kolíziu z rovnakej vlastnosti na stavebnom diele.

**Etapa 2 — gridový LOS (implementovaná, čaká na Android vizuálne potvrdenie):**
- `hasBuildingLineOfSight` používa DDA prechod bunkami a pri každom prekročení hrany kontroluje `blocksVision`.
- Pri prechode presným rohom kontroluje obe možné strany, aby lúč neunikal diagonálne medzi stenami.
- `updateBuildingLineOfSight` vyhodnocuje bunky a stavebné diely na aktuálnom podlaží od skutočnej pozície hráča; hranica sama môže byť viditeľná bez toho, aby prepustila lúč za seba.
- Výsledok sa aplikuje na vykresľovanie dielov a na jednotlivé dlaždice v `BuildingFloorCache`; neviditeľné podlahy a nábytok sa nekreslia.
- LOS má limit dosahu 14 world buniek. Ostatné podlažia nie sú týmto výpočtom maskované; ich vrstvenie naďalej riadi existujúci systém poschodí/X-ray.

**Zmenené súbory:** `MultiFloorBuilding.js`, `lab.js`, `BuildingFloorCache.js`, `archipelago-multifloor.test.js`, `archipelago-renderer-occlusion.test.js`.

**Regresné scenáre:** nepriehľadná stena blokuje lúč; zatvorené dvere blokujú a otvorené prepúšťajú; okno prepúšťa výhľad, ale ostáva nepriechodné; diagonálny rohový prienik je blokovaný; neviditeľná podlahová dlaždica sa vynechá z cache draw passu.

**Etapa 3 — smerový LOS celého sveta (implementovaná, čaká na Android potvrdenie):**
- Viditeľnosť sa počíta od polohy a posledného smeru pohľadu postavy, nie od kamery; zorné pole je 270° pre pohodlnejšie ovládanie na dotykových zariadeniach.
- DDA prechádza celý ostrov v dosahu 18 buniek a rešpektuje steny, zatvorené dvere, otvorené dvere a okná.
- Vysoké stromy, palmy a veľké stavebné objekty blokujú lúč; ich vlastná bunka zostáva viditeľná.
- Výsledná maska jemne stmaví celý svet mimo viditeľných buniek (alpha 0,18), aby nestrácal mobilný hráč orientáciu, takže terén a vonkajšie objekty už nie sú vykresľované bez obmedzenia výhľadu.
- Pri pohľade zvonka cez otvorené dvere alebo okno sa skryjú vyššie podlažia, ktoré by inak zakrývali interiér.
- Canvas2D maska sa kreslí v jednom render passe; nevyžaduje screenshot workflow ani zmenu kolízií/pohybu.

**Zostáva:** Android vizuálne overiť pohľad do/z budovy cez obe okná a dvere, hranice zorného poľa, zakrývanie stromami a prechod medzi podlažiami. Doladiť šírku kužeľa a vizuálnu intenzitu masky podľa fyzického testu; nerobiť ďalšie dekorácie.
### Navrhnuté poradie implementácie

1. **Zjednotiť vlastnosti hraníc:** každá hrana steny/dverí/okna musí mať samostatne definované blokovanie pohybu a blokovanie výhľadu. Okno ostáva nepriechodné, ale prepúšťa výhľad; otvorené dvere prepúšťajú pohyb aj výhľad; zatvorené dvere blokujú oboje.
2. **Overiť miestnosti na každom podlaží:** susedné bunky patria do jednej miestnosti iba vtedy, keď medzi nimi nie je nepriechodná hranica. Dvere menia prepojenie; okno miestnosti neprepája.
3. **Pridať LOS výpočet od hráča:** viditeľnosť sa určuje podľa skutočnej polohy postavy a prekážok, nie podľa `isInsideBuilding` alebo samotného pôdorysu. Výpočet musí fungovať v interiéri aj exteriéri, cez otvorené dvere a cez okná.
4. **Napájať renderovanie na výsledok LOS:** skrytie/odkrytie stien, miestností a objektov musí vychádzať z reálneho výhľadu. Nízke predné steny sú iba spôsob zobrazenia prekážky, nie náhrada LOS.
5. **Zachovať oddelenie poschodí a schodov:** LOS sa vyhodnocuje na aktuálnom podlaží a nesmie meniť kolízie, polohu hráča ani schodiskový prechod.

### Akceptačné scenáre

- Plná stena nikdy neodhalí priestor za ňou.
- Z otvorených dverí je viditeľná iba časť susednej miestnosti v skutočnom zornom poli; zatvorené dvere výhľad zablokujú.
- Cez okno je vidieť von/dovnútra, ale postava cezň neprejde.
- Rohy a zalomené chodby zakrývajú priestor za rohom.
- Nábytok blokuje výhľad iba vtedy, ak jeho výška a poloha pretínajú zorný lúč.
- Rovnaké pravidlá platia pri pohybe medzi miestnosťami a na všetkých troch existujúcich podlažiach.
- Otvorenie/zatvorenie dverí aktualizuje miestnosti aj LOS bez reštartu scény.
- Automatické testy pokrývajú geometriu a pravidlá; fyzické vizuálne potvrdenie robí používateľ na Androide.

**Pravidlo práce:** najprv dokončiť a otestovať dátový model hraníc a miestností, potom samostatne LOS, až potom napojiť renderer. Žiadne ďalšie dekorácie ani zmeny materiálov počas tejto etapy. Screenshoty sa automaticky nespúšťajú.

## 7. Dôležité súbory / cesty

| Cesta | Zodpovednosť |
|---|---|
| `engine-lab.html` | HTML vstupná stránka laboratória |
| `src/archipelago/lab.js` | Inicializácia, vstupy, frame loop, kamera, render priechody, X-ray a diagnostika |
| `src/archipelago/scene/createEngineLabScene.js` | Deterministická scéna, vila, entity, hitboxy, SpatialGrid a stresové scenáre |
| `src/archipelago/world/building/MultiFloorBuilding.js` | Stavebný model, podlažia, miestnosti, dvere, schody a X-ray stav |
| `src/archipelago/world/createTestIsland.js` | Generovanie testovacieho ostrova |
| `src/archipelago/world/ChunkGrid.js` | Rozdelenie ostrova na chunky |
| `src/archipelago/engine/physics.js` | Pohyb a kolízne riešenie |
| `src/archipelago/engine/spatialGrid.js` | Priestorové bucketovanie kolíznych entít podľa podlažia |
| `src/archipelago/entities/player.js` | Stav a pohyb hráča |
| `src/archipelago/camera/Camera2D.js` | Kamera a projekcia world/screen |
| `src/archipelago/math/isometric.js` | Izometrická projekcia a konštanty výšky |
| `src/archipelago/render/Canvas2DRenderer.js` | Súčasný Canvas2D renderer a kreslenie dielov budovy |
| `src/archipelago/render/BuildingFloorCache.js` | Cache podláh podľa poschodia/miestnosti a room revision |
| `src/archipelago/render/TerrainChunkCache.js` | Cache statického terénu |
| `src/archipelago/engine/spriteCache.js` | Procedurálne sprite povrchy |
| `src/archipelago/core/FixedStepClock.js` | Akumulátor pevného simulačného kroku |
| `src/archipelago/core/GameLoop.js` | Oddelenie update/render loopu |
| `src/archipelago/systems/RoomSystem.js` | Starší samostatný room model; konzument je zatiaľ aj test |
| `src/archipelago/systems/roomRenderState.js` | Staršie pravidlá viditeľnosti miestností; konzument je zatiaľ aj test |
| `tests/archipelago-engine.test.js` | Core loop, fixed clock, EventBus a izometrická matematika |
| `tests/archipelago-multifloor.test.js` | Poschodia, miestnosti, schody, dvere a X-ray |
| `tests/archipelago-physics.test.js` | SpatialGrid a fyzika pohybu |
| `tests/archipelago-scene.test.js` | Scéna, budova, kolízie, stresové entity a room render state |
| `tests/archipelago-spatial-grid-floor.test.js` | Izolácia kolízií podľa poschodia |
| `scripts/capture-engine-lab-xray.mjs` | Browser regresia vily, dverí, schodov a X-ray |
| `scripts/capture-screenshots.mjs` | Základné screenshoty |
| `.github/workflows/quality.yml` | Node 24 a `npm test` |
| `.github/workflows/screenshots.yml` | Playwright screenshoty a Engine Lab X-ray test |
| `.github/workflows/pages.yml` | Deploy statickej stránky |
| `ARCHIPELAGO_ENGINE_ARCHITECTURE.md` | Schválené architektonické princípy a dlhodobý cieľ; nie je denným stavovým plánom |

## 8. Pravidlá aktualizácie tohto plánu

- Tento súbor aktualizovať po každej dokončenej alebo zmenenej Engine Lab úlohe.
- Udržiavať iba aktuálny stav a najbližšie konkrétne kroky; nepridávať chronologický denník commitov ani duplicitné historické bloky.
- Každá úloha musí mať: dotknuté súbory, konkrétne kroky, akceptačné kritérium a test.
- Označenia používať presne:
  - **Hotové v kóde** — implementácia existuje.
  - **Automaticky overené** — príslušné testy/CI prešli.
  - **Android overené** — používateľ fyzicky otestoval na zariadení.
  - **Rozpracované** — zmena je iba čiastočná.
  - **Blokované** — je pomenovaná konkrétna prekážka.
- Nezapisovať do tohto súboru herný roadmap, herné úlohy, Android checklist používateľa ani staré poznámky.
- Pred každou zmenou skontrolovať tento plán a aktuálny kód. Ak sa plán a kód rozchádzajú, pravdu má aktuálny kód a testy; plán opraviť.


## 9. Používateľom schválený budúci rozsah Engine Labu (2026-12-17)

**Stav: SCHVÁLENÁ VÍZIA / DEFERRED — nezačínať, kým sa neuzavrie aktuálna oprava viacposchodového pohybu, schodov a X-ray.** Toto je zaznamenaný cieľový rozsah, nie povolenie rozbehnúť nové systémy súčasne.

### Systémy, ktoré sa oplatí technicky overiť
1. **Jedna hráčska postava:** technický animačný systém pre chôdzu, útok a držanie predmetu; orientácia v 8 smeroch s 5 unikátnymi grafickými smermi (hore, hore-vpravo, vpravo, dole-vpravo, dole) a horizontálne zrkadlenie ostatných; tieň pod nohami; správne držanie/natočenie nástroja. Finálny skin a kompletná grafická sada patria až do hry.
2. **Jedna jednoduchá testovacia príšera:** detekcia/nájdenie hráča, pathfinding okolo stien a rohov, prechod cez otvorené dvere, blokovanie zatvorenými dverami, kolízie a jednoduchý útok. Overiť aj vo vnútri viacposchodovej budovy.
3. **Dvere a predmety:** otváranie/zatváranie dverí s korektným blokovaním priechodu a jednoduché zdvihnutie predmetu zo zeme.
4. **Viacposchodový základ:** hráč sa musí plynulo pohybovať a spoľahlivo chodiť hore aj dole po schodoch bez prepadnutia, zaseknutia alebo nesprávneho zakrytia stenami. Toto je aktuálny blokátor, nie budúca odložená úloha.

### Pohyb a smerová grafika — technické pravidlá
- Pohybová trajektória ostáva spojitá v 360°; 8 smerov sa používa iba na výber orientácie/spritu, nikdy na kvantovanie samotného pohybu.
- Po izometrickom prevode normalizovať výsledný world-space vektor (dĺžka cez Math.hypot(dx, dy)), aby bola rýchlosť rovnaká vo všetkých smeroch. Overiť rovnakú dĺžku kroku pri kardinalite aj diagonále.
- Pri hraniciach 8 smerových sektorov pridať hysteréziu/stabilizačné pásmo (orientačne 5°) proti blikaniu medzi susednými spritmi; zachovať posledný smer pri zastavení.
- Päť unikátnych snímok zrkadliť horizontálne pre zostávajúce tri smery. Počítať s tým, že sa zrkadlí aj nástroj/zbraň; ak je potrebné, samostatne korigovať jeho držanie.

### Čo výslovne NIE JE úlohou Engine Labu
- Všetky druhy príšer, ich štatistiky, zvuky a balans.
- Finálna grafika oblečenia, zbraní a všetkých animácií.
- Príbeh, crafting recepty, plnohodnotný inventár, deň/noc, hlad a smäd.
- Ďalšie herné systémy len preto, že by sa dali technicky simulovať v laboratóriu.

### Kritérium ukončenia tejto vízie
Engine Lab považovať za pripravený na prechod do hlavnej hry, keď jedna testovacia postava plynulo chodí s funkčnou základnou animáciou, bezpečne prechádza všetkými podlažiami a nie je nesprávne zakrývaná stenami; jedna testovacia príšera ju dokáže nájsť a navigovať cez otvorené priechody, ale zostane zablokovaná zatvorenými dverami; dvere a jednoduché zdvihnutie predmetu fungujú; automatické regresie prejdú a používateľ potvrdí fyzické správanie na Androide.

Po splnení kritéria sa ďalší obsah a gameplay skladajú priamo v hlavnej hre ako znovupoužiteľné systémy — Engine Lab sa nebude ďalej rozširovať o príbehové, ekonomické ani obsahové systémy.


## 10. Schodiská — vizuálny cutout a riadený prechod (2026-12-17)

**Stav: implementácia pripravená na automatické CI; fyzické Android potvrdenie čaká.**

- `floorCutout` je iba vizuálny otvor: bunka zostáva v podlahovej mape, room flood-fill a bezpečnostnej kontrole; `BuildingFloorCache` ju nevykreslí.
- Vstup na rampu je smerový a povoľuje sa iba na koncových bodoch: dolný koniec pri pohybe nahor nastaví `stairProgress=0`, horný koniec pri pohybe nadol nastaví `stairProgress=1`. Státie, pohyb bokom ani pohyb opačným smerom rampu neaktivujú.
- Počas `onStairs` sa `wz` počíta výhradne z `stairProgress`; vlastníctvo poschodia používa hysteréziu na hraniciach 0.05/0.95 a stav miestnosti/interiéru zostáva zmrazený až do bezpečného pristátia.
- Po zmene poschodia sa uplatní `stairTransitionCooldown=0.3 s`; dokončené pristátie sa navyše chráni landing lockom.
- Pohyb po rampe používa `moveWithSliding` a rovnaký `SpatialGrid` ako bežný pohyb, ale joystick sa premieta iba na os rampy.
- Regresie pokrývajú obe schodiská v oboch smeroch, vizuálny cutout bez prepadu, vstupné smery, plynulú výšku, stabilitu X-ray/room state, cooldown, kolízie a plnú trasu prízemie → poschodie → strecha a späť.
- Automatické screenshoty sa nespúšťajú pri bežnom commite; vizuálne potvrdenie zostáva na fyzickom Androide používateľa.

## 11. Vizuálny základ testovacej vily — strecha a napojenie stien (2026-12-17)

**Rozsah:** iba vizuálne vykresľovanie testovacej vily v Engine Labe. Herný plán a herné systémy sem nepatria. Geometria budovy, pôdorys, kolízie, výšky poschodí a schodiská sa týmito úpravami nemenia.

### Hotové v kóde
- [x] Strecha technickej miestnosti má izometrickú hrúbku, samostatné bočné plochy a jemné spoje strešnej membrány. Detaily sú orezané na existujúci diamantový pôdorys; jeden strešný diel zostáva jedným render itemom. Renderer commit: `e36fcb6`.
- [x] Základ stien dostal samostatnú nízku tmavú plintu s jemnou hornou hranou, aby bolo čitateľné napojenie steny na podlahu. Plinta je súčasťou existujúceho wall render itemu a preberá jeho X-ray alpha; nemení hitbox, výšku ani pôdorys. Renderer commit: `1c77cac`.
- [x] Regresné testy overujú vrstvenú strechu, orezanie detailov, zachovanie jedného render itemu a vykreslenie plinty s X-ray alpha. Test commit: `27171b0`.

### Automatické overenie
- [x] M1 core checks pre finálny commit tejto etapy `8b98fb2` prešli.
- [x] GitHub Pages deploy pre `8b98fb2` úspešne dokončený (run `50107311317`).
- [ ] Vizuálne potvrdenie na fyzickom Androide čaká na používateľa; automatické screenshoty sa pri bežných commitoch nespúšťajú.

### Ďalší presný krok
- [ ] Po úspešnom Pages deploy skontrolovať rohové napojenia stien, stĺpiky a spoje pri oknách a dverách v existujúcom render poradí.
- [ ] Zachovať cutaway/X-ray, priehľadnosť stien, mierku a existujúce kolízne hranice.
- [ ] Pridať cielené renderer regresie; bez screenshot workflow, pokiaľ si ho používateľ výslovne nevyžiada alebo nie je potrebný na konkrétnu diagnostiku.

**Dôkazy v Git histórii:** `e36fcb6` (strecha), `1c77cac` (plinta), `27171b0` (test plinty), `8b98fb2` (záznam a finálny M1 CI). Git história je detailný záznam zmien; táto sekcia drží iba aktuálny stav a najbližší krok.


### Engine Lab — odstránenie duplicitných rohových stĺpikov (2026-12-17)
- [x] Rohové stĺpiky sa už nekreslia na oboch koncoch každého dlaždicového segmentu.
- [x] Každý skutočný kolmý spoj stien dostane práve jedného vlastníka stĺpika; rovné pokračovanie steny nevytvára opakované stĺpiky.
- [x] Výber stĺpikov je odvodený z hraníc modelu budovy a nemení geometriu, kolízie, podlahy, dvere ani schody.
- [x] Regresný test kontroluje jedinečné priradenie stĺpikov na kolmých spojoch.
- [x] Predchádzajúci commit `0139f4f` má úspešné M1 core checks aj Pages deploy; vizuálna kontrola na Androide zostáva používateľovi.
- **Ďalší krok:** po vizuálnom potvrdení skontrolovať napojenie rámov dverí a okien; nepridávať ďalšie dekoratívne vrstvy, kým sa neoverí čistota existujúcich spojov.

- [x] Rohové stĺpiky/spoje sú teraz viditeľné iba v exteriérovom pohľade; pri pohľade zvnútra sa ich vykreslenie vypne. Zmena je iba render-state, bez zásahu do geometrie a kolízií. Regresný test pokrýva oba režimy.

- [x] Zvislé spoje/členenie stenových panelov sa kreslia iba z exteriéru; interiérová strana steny ostáva súvislá. Rohové stĺpiky aj panelové spoje sa riadia rovnakým stavom pohľadu. Bez zmeny geometrie, kolízií alebo pohybu; regresný test overuje rozdiel medzi interiérom a exteriérom.


**Mobilné doladenie po prvom teste:** zorné pole rozšírené na 270°, dosah na 18 buniek a stmavenie okolia znížené na alpha 0,18. Cieľom je zachovať smerový LOS bez príliš tvrdého obmedzenia orientácie na dotykovej obrazovke.


**Doladenie intenzity masky:** po spätnej väzbe z mobilného testu bola nepriehľadná čierna maska znížená z alpha 0,58 na 0,18. Viditeľnostné pravidlá ostávajú nezmenené; upravuje sa iba intenzita stmavenia.


## 12. Vypnutie smerového zorného poľa (2026-12-17)

**Stav: pôvodné odpojenie je nahradené úplným odstránením nepoužívaného hráčskeho LOS z Engine Lab modelu.**

- [x] Globálna tmavá LOS maska je odstránená z render passu (predchádzajúca etapa).
- [x] Smerový výpočet `updateWorldLineOfSight` už Engine Lab počas simulácie nespúšťa.
- [x] Renderer už neskrýva stavebné diely podľa zastaraného `visibleByLOS` príznaku.
- [x] `BuildingFloorCache` ignoruje LOS príznaky a vždy vykreslí kompletný povrch podlahy; zachováva samostatné X-ray alpha/darken hodnoty.
- [x] Zachované: `updateBuildingXRay`, cutaway, skrývanie vyšších poschodí podľa polohy hráča, miestnosti, dvere, kolízie a schodiskový traversal.
- [x] Odstránené nepoužívané `hasBuildingLineOfSight`, `updateBuildingLineOfSight` a `updateWorldLineOfSight` vrátane výpočtov FOV, viditeľných buniek a `visibleByLOS` stavov.
- [x] Odstránený `blocksVision` kontrakt z dielov a hrán Engine Lab budovy; miestnosti a kolízie naďalej používajú výhradne `blocksMovement` a `wallEdges`.
- [x] Odstránené zastarané testy, ktoré potvrdzovali hráčsky LOS; zostali testy miestností, dverí, kolízií, X-ray a podlažných vrstiev.
- [ ] Android vizuálne potvrdenie: bez preblikávania pri pohybe a otáčaní; stabilné X-ray, miestnosti a podlažia.

**Rozsah:** hráčsky LOS/FOV je odstránený z Engine Lab modelu aj vykresľovacej cesty. Neodstraňuje sa topológia miestností, dverové priechody, kolízie ani X-ray. `src/systems/senses.js` a `src/engine/lighting.js` patria k odloženej percepcii budúcich zvierat/AI a k nočnému ambientnému osvetleniu; nie sú napojené na hráčske skrývanie sveta v Engine Lab. Ich správanie sa týmto zásahom nemení.



## 13. Jemné zväčšenie exteriérového X-ray (2026-12-17)

- [x] Detekčná oblasť okolo postavy zväčšená približne o 20 %: polovica šírky 7.5 → 9 px, horný presah 19 → 22 px, dolný presah 5.5 → 6.5 px.
- [x] Aktuálne default parametre v `getPlayerBuildingOcclusion`: `playerHalfWidth=9`, `playerTop=22`, `playerBottom=6.5`.
- [x] Priehľadnosť X-ray zostáva alpha 0.25; mení sa iba rozsah foreground dielov, ktoré môžu byť označené ako prekážajúce.
- [x] Interiérový X-ray, geometria budovy, kolízie a schodiská sa nemenia.
- [x] Regresný test porovnáva rozšírenú oblasť s predchádzajúcimi rozmermi.
- [ ] Android vizuálne potvrdenie samotného X-ray používateľom.


## 14. Úplné odstránenie hráčskeho LOS z Engine Labu (2026-12-17)

- [x] Z `MultiFloorBuilding.js` odstránené DDA raycasty, radiálny/smerový LOS a stavové príznaky viditeľnosti.
- [x] Hrany budovy poskytujú iba `blocksMovement`; flood-fill miestností naďalej oddeľuje bunky podľa fyzických stien a zatvorených dverí.
- [x] `toggleBuildingDoor` mení iba priechodnosť a následne prepočíta miestnosti.
- [x] X-ray, cutaway, skrývanie poschodí a schodiskový traversal ostávajú samostatné.
- [x] M1 core checks a GitHub Pages deploy pre commit `2b30980` úspešne dokončené.
- [x] Používateľ fyzicky potvrdil, že hráčske LOS už v hre neprekáža a viditeľnosť je v poriadku.
- [x] Automatické screenshoty ostávajú vypnuté pri bežných commitoch.


## 15. Ďalší krok — cielené overenie exteriérového X-ray

**Stav: čaká na dokončenie technickej regresnej kontroly a následné fyzické potvrdenie.**

- [ ] Overiť exteriérový zákryt na relevantných stranách vily: do X-ray smú vstúpiť iba diely pred hráčom, ktorých projekcia sa reálne prekrýva s jeho obrazovkovým obdĺžnikom.
- [ ] Overiť, že pri odchode z prekrytia sa diely vrátia na alpha 1 bez zvyškového priehľadného stavu.
- [ ] Zachovať alpha 0.25 a aktuálnu detekčnú oblasť 9/22/6.5 px, pokiaľ test alebo fyzický Android test nepreukáže konkrétnu chybu.
- [ ] Zachovať oddelenie X-ray od kolízií, miestností, floor slicing a schodiskového traversal.
- [ ] Bez automatických screenshotov; vizuálne potvrdenie vykoná používateľ na Androide.

**Mimo rozsahu:** neobnovovať hráčsky LOS/FOV, nemeníť renderer ani nezačínať nové herné systémy.


## 16. Oprava Spawn AI entity

**Stav: implementované v kóde; automatické CI čaká na dokončenie.**

- [x] Odstránený rozdiel medzi AI render wrapperom a fyzickou entitou: AI agent je teraz jeden objekt v render liste aj v SpatialGrid.
- [x] Spawn už nevkladá objekt bez x/y do kolíznej mriežky; pohyb AI aktualizuje tú istú registrovanú entitu a vlastnú kolíziu správne ignoruje.
- [x] Zachovaný agent.type (scout / guard) pre farebné a textové rozlíšenie; render dispatch používa samostatné entityType.
- [x] Regresný test pokrýva spawn, render registráciu, identitu v SpatialGrid, update bez duplicitného záznamu a kompletné odstránenie.
- [ ] Po úspešnom CI fyzicky otestovať obe tlačidlá SPAWN AI na Androide.


## 17. Viditeľná pozícia Spawn AI

**Stav: implementované v kóde; automatické CI čaká na dokončenie.**

- [x] AI spawn už nezostáva vnútri vily za stenami: pri požiadavke z interiéru vyhľadá voľnú pozíciu na juhovýchodnej vonkajšej strane budovy.
- [x] Kandidát musí byť na existujúcej pevnine a nesmie kolidovať so statickými objektmi ani stavebnými dielmi.
- [x] Ak sa voľné miesto nenájde, spawn vráti null a UI zobrazí zrozumiteľnú chybu namiesto falošného potvrdenia.
- [x] Regresný test vyžaduje, aby spawn z interiéru skončil mimo pôdorysu vily a mal platné renderovacie súradnice.
- [ ] Fyzicky overiť viditeľnosť na Androide.


## 18. Animal AI — prvý Engine Lab prototyp

**Stav: implementovaný prototyp; čaká na automatické CI a fyzické overenie na Androide.**

- [x] Profily `threat` (predátor/vlk) a `shy` (plaché zviera/jeleň) nad spoločným agent lifecycle.
- [x] Zrak: zorný kužeľ a line-of-sight; steny a zatvorené dvere blokujú, okná a otvorené dvere prepúšťajú pohľad.
- [x] Sluch reaguje na pohyb hráča a zoslabuje sa za nepriehľadnými stenami.
- [x] Čuch používa deterministický meniaci sa vietor a smer šírenia pachu.
- [x] Threat AI prepína patrol/investigate/chase; Shy AI pri detekcii hľadá únikovú trasu.
- [x] Engine Lab obsahuje samostatnú kartu Zvieratá a spawn ovládače pre vlka a jeleňa.
- [ ] Overiť automatické testy zmyslov a stavových prechodov.
- [ ] Fyzicky overiť na Android tablete viditeľnosť a reakcie; screenshoty sa nerobia automaticky.
- [ ] Prototyp nemení hlavnú hru ani neodblokúva M3.2–M3.4.



## 19. Animal AI — priechodné trasy a ukončenie prenasledovania (2026-12-17)

**Stav: implementované v kóde; čaká na CI a fyzické overenie na Androide.**

- [x] Pathfinding teraz používa existujúcu kontrolu obsadených buniek zo SpatialGrid a nábytku; trasa sa nesmie viesť cez pevné prekážky.
- [x] Prenasledovanie a vyšetrovanie smerujú na voľnú dlaždicu vedľa cieľa, nie do obsadenej bunky hráča.
- [x] Únik je vyhodnotený z viacerých smerov a vyberá bezpečnú priechodnú trasu namiesto prvého dostupného smeru.
- [x] Zaseknutý agent sleduje skutočný posun; po 0,45 s bez významného pohybu zahodí chybnú trasu a okamžite plánuje novú.
- [x] Threat AI po strate zraku prejde na časovo obmedzené vyšetrovanie. Pokračujúci pach alebo zvuk aktualizuje poslednú známu pozíciu, ale neobnovuje časovač donekonečna.
- [x] Regresné testy: obídenie pevnej prekážky, priblíženie k obsadenému cieľu a ukončenie vyšetrovania pri pretrvávajúcom pachu.
- [ ] CI a GitHub Pages deploy pre tento commit.
- [ ] Android retest: jeleň pri prekážke zmení trasu; vlk po strate stopy prestane nekonečne naháňať hráča.

**Hranice:** hráčsky LOS/FOV zostáva vypnutý. Zvieracie zmysly zostávajú samostatné. Tento krok zatiaľ nepridáva útoky, zranenia ani plnohodnotný lov zvieraťa na zviera.


**Dodatočné pravidlo správania:** po vypršaní vyšetrovania sa zviera vráti k bežnému správaniu a na 4 sekundy ignoruje tú istú neobnovenú pachovú/zvukovú stopu. Zrak má stále prednosť, takže pri opätovnom vizuálnom kontakte sa predátor môže znovu prepnúť do prenasledovania. Regresný test overuje, že pretrvávajúci pach nespustí vyšetrovanie hneď v ďalšom update.


## 20. Animal footprints and scent tracking — Engine Lab (2026-12-17)

**Status: implemented prototype; awaiting CI and Android visual/gameplay verification.**

- [x] New lightweight `AnimalTrailSystem` records movement prints for spawned animals, separately tagged as wolf or deer.
- [x] Renderer draws distinct wolf paw prints and split deer hoof marks on the ground, underneath entities.
- [x] Track opacity fades over a configurable lifetime and old marks are removed; the current 180-second default is a temporary test value, not final balance.
- [x] Wolf can detect downwind deer scent marks and path toward progressively newer prints; direct sight of the player still takes priority.
- [x] Track count is bounded to keep mobile memory and rendering costs predictable.
- [x] Unit tests cover species identity, downwind trail following, fading, and cleanup.
- [ ] Verify CI and Pages deployment.
- [ ] Android tablet check: print readability at normal zoom, correct direction, fade behavior, and wolf tracking.
- [ ] Player footprints and wolf tracking of the player are intentionally deferred.


## 21. Živá simulácia zvierat, obnova trás a redší testovací terén (2026-12-17)

- [x] Opravené uspávanie GameLoop: prítomnosť AI agentov a zostávajúcich zvieracích stôp udržiava simuláciu aktívnu aj keď hráč stojí. Po odstránení zvierat a vyblednutí stôp sa loop môže opäť uspať.
- [x] Opravený zdroj opakovaného A* výpočtu: prázdna cesta sa už nepovažuje za dokončenú cestu. Ak AI nenájde trasu, ďalší pokus rešpektuje repath cooldown namiesto opakovania pathfindingu každý frame. Dokončená neprázdna cesta stále vyvolá nový výpočet.
- [x] Znížená hustota stromov, borovíc, kríkov, kameňov a balvanov v Engine Lab testovacom svete. Kolízie a priechodnosť terénu sa nemenia; upravuje sa iba počet procedurálne generovaných dekorácií/prekážok.
- [x] Doplnená regresia, ktorá simuluje nedosiahnuteľný cieľ plachého zvieraťa a overuje, že pathfinding sa neopakuje každý frame.
- [ ] Fyzicky overiť na Androide: nechať hráča stáť a sledovať pohyb zvierat/starnutie stôp; overiť, že jeleň obchádza prekážky a Engine Lab sa pri AI už nezasekáva.


## 22. Viditeľné zvieracie stopy v Engine Lab (2026-12-17)

- [x] Opravené chýbajúce napojenie rendereru: predchádzajúci commit kreslil stopu metódou Canvas2DRenderer, ale lab ju nikdy nevolal.
- [x] Stopy sa kreslia na príslušnej výške terénu po podlahe a pred entitami, aby ich objekty prirodzene prekrývali.
- [x] Zväčšené a zvýšený kontrast odtlačkov; vlk má labku, jeleň má rozdelené kopýtka.
- [ ] Fyzicky overiť na Androide, či sú odtlačky dobre čitateľné pri bežnom zoome a či sa prirodzene strácajú pod vegetáciou/objektmi.


## 23. Vzájomné vnímanie zvierat a diagnostika zmyslov (2026-12-17)

- [x] Vlk vyhodnocuje jeleňa ako korisť cez zrak, sluch a čuch; pri priamom videní prejde do chase a uprednostní jeleňa pred hráčom.
- [x] Jeleň vyhodnocuje vlka ako hrozbu a po krátkej reakčnej pauze spustí útek.
- [x] Pohyb zvierat produkuje rýchlostne odvodený zvukový podnet.
- [x] Reakčné oneskorenie je zobrazené v diagnostike (predbežné hodnoty: jeleň 0,18 s, vlk 0,28 s).
- [x] Engine Lab zobrazuje zorný kužeľ, maximálny dosah sluchu a smer vetra pre čuch.
- [x] Live inspector zobrazuje stav AI, zachytené kanály, cieľ, dosahy a zostávajúci čas reakcie.
- [ ] Fyzicky overiť vzájomné správanie a viditeľnosť kužeľov na Androide; potom upraviť rozsahy a reakčné časy podľa testu.


## 24. Prirodzenejšie izometrické odtlačky zvierat (2026-12-17)

- [x] Každý záznam predstavuje jeden jednotlivý došľap; ľavá a pravá noha sa striedajú po oboch stranách línie pohybu.
- [x] Poloha odtlačku sa interpoluje podľa skutočne prejdenej vzdialenosti a používa kolmý bočný offset, nie iba stredovú stopu.
- [x] Smer odtlačku sa ukladá z reálneho vektora pohybu a renderer ho premieta do izometrických screen osí.
- [x] Vlk má detailnejší vankúšik a štyri prsty; jeleň má jedno rozdelené kopyto na každý došľap, nie dve samostatné kopytá spojené do jednej značky.
- [x] Doplnené regresné testy striedania nôh, smeru pohybu a zachovania všetkých krokov aj pri väčšom posune medzi update-mi.
- [ ] Overiť vizuálnu čitateľnosť na Android tablete pri bežnom zoome a na rôznych typoch terénu.
- [ ] Neskôr pridať materiálovo špecifický vzhľad stôp (blato, hlina, sneh) po zavedení jednotného terénneho/weather systému.
- [ ] Hráčske stopy zostávajú odložené; vlk zatiaľ stopuje iba jelenie stopy.


## 25. Animal sight diagnostics and persistent deer-track following (2026-12-17)

- [x] AI sight and inspector use one shared assessment for floor, range, cone angle and building line-of-sight.
- [x] The nearest opposite-species animal remains visible in diagnostics even when no sense detects it; a target ray distinguishes a clear view from a blocked line.
- [x] The player-scent cooldown no longer suppresses the wolf's deer-track search.
- [x] Nearby deer prints remain detectable against unfavourable wind; wind still biases longer-range scent acquisition.
- [x] Trail-following arrival radius is smaller so the wolf does not stop over a tile away from the next print.
- [x] Regression tests cover sight/occlusion diagnostics, upwind nearby tracks, cooldown isolation and close-range continuation.
- [ ] Android verification: compare the inspector's cone/LOS result with the target ray and confirm the wolf follows deer tracks after losing sight.
- [ ] Player tracks remain intentionally deferred.


## 26. Animal AI mobile workload control (2026-12-17)

- [x] Cache the AI-agent collection once per simulation update instead of allocating a new array for every animal.
- [x] Cache each wolf's deer-trail query for 0.2 seconds; wolf movement and pursuit continue every fixed update, while the expensive full trail scan runs at up to 5 Hz per wolf.
- [x] Keep the current trail result available to the AI inspector between scans.
- [x] Add a regression test proving that repeated 60 Hz simulation updates do not trigger a full trail scan every frame.
- [ ] Re-run Android stress test with 30 deer and 30 wolves; compare update time, FPS and animal behavior against the captured baseline (10.4 FPS / 81.3 ms update).
- [ ] This is a targeted workload reduction, not a claim that 60 animals are the final supported mobile population.


## 27. Animal vision line-of-sight diagnostics (2026-12-17)

- [x] Sight assessment reports the exact blocking building edge (piece type, ID/label, grid cell and direction), not only a boolean LOS result.
- [x] Engine Lab sight rays use distinct states: green = visible, orange/red = blocked by wall/closed door, yellow = outside vision cone, grey = out of range or another floor.
- [x] The blocking edge is marked directly on the map with a red ring and cross.
- [x] The live inspector explains why the animal does not see the target and names the blocking piece and grid coordinate when available.
- [x] Add regression coverage for blocker identity and edge direction.
- [ ] Verify on Android that the overlay is readable and the marked blocker aligns with the visible wall/door.


## 28. Continuous wolf footprint tracking
- Fixed repeated selection of the same deer print: once the wolf reaches the next print (within the 0.32-tile arrival radius), the scent query advances to the following footfall.
- Fixed a reaction-timer reset that could repeatedly restart while the same deer remained detectable; the wolf now completes its reaction and stays in the tracking behavior.
- Tracking now routes to the actual footprint position; investigation still approaches a nearby target tile.
- The active footprint ID invalidates stale paths when the next mark is selected.
- Added regression tests for sequential footprint advancement and direct navigation.
- Automated CI and Android verification pending.


## 29. Wolf trail navigation: reachable waypoints and sequential scent cursor
- Root cause: a fresh deer print can share a grid cell with the living deer. Pathfinding correctly rejects that occupied cell; routing directly to the print therefore returns no path. Reaching a raw print coordinate also did not match the pathfinder's cell-center waypoints.
- Wolves now path to a reachable neighboring cell around an occupied print.
- Trail progression uses a persistent source/mark cursor: after reaching the waypoint for one print, the wolf requests the next newer print from the same deer rather than reselecting the same nearby mark.
- If the deer is still sensed but has not left a newer print yet, the wolf waits at the last reached print briefly instead of switching to generic investigation.
- Engine Lab inspector now exposes route found/blocked, path node count/index, distance to target and stuck timer.
- Added regression coverage for occupied print tiles and physical movement across sequential prints.
- CI and Android verification pending.


## 30. Short-lived animal footprints
- Default footprint lifetime is 18 seconds (within the requested 15–20 second window); fading starts after 45% of that lifetime and marks are removed at expiry.
- The same lifetime governs visible prints and scent-track availability, so wolves cannot follow stale trails across the whole map.
- Added regression coverage for the default lifetime, visible fading, and complete cleanup after expiry.
- Automated CI and Android verification pending.


## 31. Engine Lab — čuchové testy a kontextová akcia (2026-12-17)

- [x] Karta Zvieratá dostala dva reprodukovateľné scenáre: **po vetre** a **proti vetru**.
- [x] Scenár automaticky pripraví vlka a jeleňa na opačných stranách vily; stena blokuje zrak, sluch je vypnutý a testovaný je samostatný pachový kanál.
- [x] Engine Lab môže odovzdať kontrolovaný smer vetra do existujúcej AI percepcie; bez testovacieho override zostáva pôvodný deterministický vietor.
- [x] Reset zvierat vymaže aj stopy, zdrojové zoznamy a históriu krokov, aby sa testy navzájom neovplyvňovali.
- [x] Otváranie/zatváranie dverí sa presunulo z testovacieho menu na kontextové tlačidlo ACTION, ktoré sa zobrazí iba v dosahu dverí a rešpektuje blokovanie priechodu.
- [ ] Android manuálne overenie: po vetre má vlk zachytiť jeleňa čuchom napriek stene; proti vetru ho nemá zachytiť. Pri dverách sa zobrazí správna akcia a otvorenie/zatvorenie funguje dotykom.
- [ ] Skontrolovať čitateľnosť rozloženia na mobile na výšku aj na šírku. Automatické screenshoty sa nespúšťajú.


### Zvieracie rigy — používateľský Canvas2D návrh (2026-12-18)

- [x] V Engine Labe boli nahradené procedurálne modely vlka a jeleňa/srnky používateľom dodanými artikulovanými Canvas2D návrhmi.
- [x] Zachované verejné rozhrania WolfRig.draw() a DeerRig.draw(); prevod smeru z AI facingIndex zostáva v Canvas2DRenderer.
- [x] Vlk pri stave TRACK/investigate skláňa hlavu k zemi; CHASE/ATTACK používa aktívnejšiu pózu.
- [x] Jeleň pri FLEE zdvíha chvost a mení postoj; parohy možno vypnúť cez antlers: false pre srnku.
- [x] Zachované menšie schválené mierky vlka 0.66 a jeleňa 0.72, AI, navigácia, kolízie, stopy a pachové systémy sa nemenia.
- [x] Aktualizované regresné testy pre vykreslenie, orientáciu, pózy, veľkosť a stopy; Engine Lab cache token obnovený.
- [ ] Vizuálne potvrdiť na Androide vzhľad oboch zvierat pri bežnom zoome a počas chôdze/úteku. Automatické testy nenahrádzajú kontrolu používateľa.
- Zdroje: src/archipelago/render/WolfRig.js, src/archipelago/render/DeerRig.js, src/archipelago/render/Canvas2DRenderer.js, tests/archipelago-wolf-renderer.test.js.


### Hráč v Engine Labe — crouch a sprint (2026-12-18)

- [x] Vykreslenie hráča nahradené vrstvenou artikulovanou Canvas2D postavou s prilbou, visorom, batohom, trupom, rukami, nohami a kontaktným tieňom.
- [x] Pridaná plynulá prikrčená póza s nižším ťažiskom a kratším krokom; pohyb pri crouch má 48 % základnej rýchlosti.
- [x] Pridaný šprint s výraznejším cyklom rúk/nôh a odrazom tela; pohyb má 165 % základnej rýchlosti.
- [x] Dotykové prepínače CROUCH/SPRINT; kláves C prepína crouch, Shift drží šprint. Aktivácia šprintu postavu postaví.
- [x] Zachované ôsme smery, pôvodná kolízna kapsula, schody a pohybové vstupy; zmeny rýchlosti a póz sú iba v Engine Labe.
- [x] Pridané regresné testy pre vrstvený rig, crouch, sprint a osem smerov.
- [ ] Vizuálne overiť na Androide čitateľnosť prikrčenia a šprintu pri bežnom zoome; skontrolovať ovládacie tlačidlá v orientácii na výšku aj na šírku.
- [ ] Fyzicky overiť rozdiel rýchlosti pri rovnakej dĺžke vstupu a správanie na schodoch/pri kolíziách.
- Zdroje: src/archipelago/render/Canvas2DRenderer.js, src/archipelago/lab.js, engine-lab.html, tests/archipelago-wolf-renderer.test.js.


### Hráčsky rig, útok a životy vlka v Engine Labe (2026-12-18)

- [x] Pôvodný astronautský placeholder nahradený používateľom dodaným ľudským survival rigom: hlava/vlasy, bunda, nohavice, batoh, ruky/nohy a kontaktný tieň.
- [x] Zachované režimy IDLE/WALK/RUN/CROUCH; doplnená animácia útoku so švihom vybavenej sekery/noža/baterky.
- [x] Pridané dotykové tlačidlo ATTACK a kláves SPACE; útok sa automaticky natočí na najbližšieho živého vlka v okolí.
- [x] Vlk má 100 HP, prijíma poškodenie podľa vybavenej zbrane, má krátky zásahový flash a viditeľný health bar; po vyčerpaní HP sa zastaví a zostane v scéne.
- [x] Zásah je jednorazový v úderovej fáze animácie, kontroluje dosah, smerový kužeľ a rovnaké podlažie.
- [x] Pridané regresné testy animácie, HP, dosahu, smeru zásahu a smrti vlka.
- [ ] Android vizuálna kontrola hráčskej siluety a animácie útoku pri bežnom zoome.
- [ ] Android fyzický test: priblíženie k vlkovi, tri zásahy sekerou, health bar 100 → 66 → 32 → 0 HP a overenie, že mŕtvy vlk už neprenasleduje hráča.
- Zmenené: src/archipelago/render/PlayerRig.js, src/archipelago/systems/MeleeCombatSystem.js, src/archipelago/render/Canvas2DRenderer.js, src/archipelago/systems/AiSystem.js, src/archipelago/lab.js, engine-lab.html, tests/archipelago-wolf-renderer.test.js.


### Ekosystém zvierat — Engine Lab prototyp (2026-12-18; bez novej LAB etapy)

- [x] `AiSystem` rozlišuje deer ALERT/FLEE, wolf deer-track tracking, shared herd/pack signals, last-known SEARCH, closed-door approach, campfire avoidance/orbit and chase stamina.
- [x] `AnimalTrailSystem.findNextTrack` preskakuje navštívené ID a pokračuje iba na novší odtlačok rovnakého zdroja; po zmene zdroja sa kurzor resetuje.
- [x] `Canvas2DRenderer`, `WolfRig` a `DeerRig` mapujú AI stavy na odlišné pózy: head-down TRACK, raised-head/tail ALERT, galloping CHASE/FLEE a pokojný PATROL.
- [x] Engine Lab odovzdáva objekty ohnísk do AI; cache tokeny rendereru a labu sú obnovené.
- [x] Regresné testy: **421/421**, Node.js 24, workflow run `50264736977`.
- [ ] Fyzická kontrola na Android mobile/tablete; automatické CI nepotvrdzuje čitateľnosť póz ani správanie v reálnej dotykovej hre.
- Zdroje: `src/archipelago/systems/AiSystem.js`, `AnimalTrailSystem.js`, `Canvas2DRenderer.js`, `WolfRig.js`, `DeerRig.js`, `src/archipelago/lab.js`, `tests/archipelago-animal-ai.test.js`, `tests/archipelago-wolf-renderer.test.js`.


## 32. Pripravené Android scenáre — ekosystém zvierat (2026-12-18)

- [x] Používateľ fyzicky potvrdil úspech všetkých siedmich predchádzajúcich testov: úkryt v kríku, hráčske stopy, odlákanie kameňom, dážď, hmla, vychodený chodník a hod kameňa priamo z kríka.
- [x] Uzavreté tlačidlá predchádzajúcej série boli odstránené z aktívneho panelu **Situácie**.
- [x] Pripravená nová séria troch opakovateľných scenárov nad existujúcim Animal AI: reakcia srnky ALERT → FLEE, zdieľanie hrozby v stáde a priorita vlka pri výbere srnky ako koristi.
- [x] Scenáre používajú existujúce scene.spawnAiAgent, AiSystem a spoločný prevod orientácie; nepridávajú nové herné správanie ani nemenia hlavný herný svet.
- [x] Regresný test kontroluje tlačidlá, handlery a odstránenie dokončených tlačidiel.
- [x] M1 core checks prešli na Node.js 24 (run `50275812907`, workflow #1754).
- [x] GitHub Pages deploy pre tento commit úspešne dokončený (run `50275812871`, deployment #1495).
- [ ] Fyzické Android overenie novej série (body 8–10 v planandroid.md).
- Zmena je iba testovacia pomôcka Engine Labu; automatické CI nenahrádza fyzické potvrdenie.



## 33. Oprava viditeľnosti nových scenárov v karte Situácie (2026-12-18)

- [x] Root cause: HTML obsahoval tri nové tlačidlá, ale allowlist `groups.tests` stále obsahoval iba dve staré ID; `activateTab()` preto nové tlačidlá skryl.
- [x] Aktualizovaný allowlist na `test-deer-alert`, `test-herd-signal`, `test-wolf-prey`.
- [x] Regresný test teraz kontroluje skutočný obsah skupiny Situácie, nielen existenciu tlačidiel.
- [ ] Overiť zobrazenie po nasadení na Android zariadení.


## 34. Oprava prípravy scenára zdieľania hrozby v stáde (2026-12-18)

- [x] Používateľ fyzicky potvrdil scenár 8 (srnka ALERT → FLEE) a 10 (výber koristi) ako PASS.
- [x] Scenár 9 pri prvej Android skúške nevytvoril situáciu; odstránená nadbytočná podmienka vyžadujúca, aby druhá srnka bola viac než 8 jednotiek od vlka.
- [x] Druhá srnka má `visionRange: 0`, takže vzdialenosť od vlka nie je potrebná na vylúčenie priameho spozorovania; naďalej sa kontroluje dosah vlk → prvá srnka (7) a dosah zdieľania stáda (7.5).
- [x] Pridaný regresný test pre tieto podmienky a obnovený cache-buster Engine Lab skriptu.
- [ ] Zopakovať fyzický Android test scenára 9 po nasadení.
