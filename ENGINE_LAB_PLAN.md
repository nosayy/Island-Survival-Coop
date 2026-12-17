# ENGINE LAB — samostatný technický plán

> Tento dokument patrí výhradne k Archipelago Engine Labu. Nie je plánom vývoja hry ani Android checklistom.
> Repo: `nosayy/Island-Survival-Coop` · branch: `main`
> Stav skontrolovaný proti zdrojovému kódu: 2026-12-17
> Auditovaný implementačný základ: `74664196a373d7e960d2b861b5ae6c82ef804774`

## 1. Účel a hranice laboratória

Engine Lab je izolovaná testovacia aplikácia pre vývoj 2.5D izometrického enginu. Slúži na overovanie kamery, projekcie, terénu, výšok, renderovania, kolízií, viacposchodových budov, miestností, X-ray a výkonu.

Lab nie je survival gameplay. Testovacie objekty a vila sú laboratórne fixture, nie finálne herné systémy.

**Nesmie sa zamieňať dokumentácia:**
- `plan.md` — plán vývoja hry. Lab úlohy doň nezapisovať.
- `planandroid.md` — používateľov osobný checklist fyzického testovania hry. Technické úlohy enginu doň nezapisovať.
- `ENGINE_LAB_PLAN.md` — jediný plán technického vývoja Engine Labu. Stav, chyby a ďalšie implementačné kroky zapisovať sem.

Pracovať po malých krokoch. Každý krok má mať konkrétnu zmenu v kóde, akceptačné kritérium a relevantný test. Samotné pridávanie testov bez opravy reálnej príčiny nie je dokončenie úlohy.

## 2. Aktuálny stav / Cieľ

**Stav:** funkčný Canvas2D prototyp laboratória s deterministickou izometrickou scénou, testovacou trojposchodovou vilou, kolíziami, schodiskami, miestnosťami, X-ray a diagnostikou. Automatické Node testy a Playwright screenshot scenár existujú.

**Nie je hotové:** produkčný engine, všeobecný systém ľubovoľných poschodí, depth buffer, plnohodnotná viditeľnosť/occlusion, fyzikálne animované dvere, svetlo blokované geometriou a fyzicky overený Android výkon.

**Cieľ:** vybudovať stabilný, merateľný a rozšíriteľný 2.5D engine. Najprv správne priestorové dáta a renderovacie princípy, potom rozšírenie budov, svetla a optimalizácie. Zachovať Android ako cieľovú platformu; netvrdiť 60 FPS bez merania na reálnom zariadení.

## 3. Hotové veci — potvrdené v kóde

- **Vstupná stránka:** `engine-lab.html` načítava `src/archipelago/lab.js`.
- **Izometrická matematika a kamera:** `src/archipelago/math/isometric.js`, `src/archipelago/camera/Camera2D.js`; projekcia world/screen, výškový offset a kamera s zoomom/pan/follow.
- **Testovací svet:** `src/archipelago/world/createTestIsland.js`, `src/archipelago/world/ChunkGrid.js`; deterministický seed, ostrov, materiály, výšky a chunky.
- **Scéna:** `src/archipelago/scene/createEngineLabScene.js`; testovacia vila, objekty, hráč, kolízne entity, stresové scenáre.
- **Viacposchodový model:** `src/archipelago/world/building/MultiFloorBuilding.js`; trojposchodová vila, podlahy, steny, okná, dvere, strešné diely, schody, zábradlia, nábytok, svetlá.
- **Miestnosti:** flood-fill samostatne pre každé existujúce poschodie; steny a zatvorené dvere oddeľujú miestnosti; otvorenie dverí aktualizuje hranice a prepočet miestností; hraničné diely evidujú susedné miestnosti.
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

## 4. Rozpracované / Chýba — presné technické úlohy

### LAB-001 — Opraviť dôveryhodnosť X-ray browser testu
<badge>Automaticky overené</badge>
**Súbor:** `scripts/capture-engine-lab-xray.mjs`

Aktuálny zdroj obsahuje regex:
```js
/WZ: 68\\.0 px/
```
V regex literáli to hľadá doslovnú spätnú lomku a následný znak, nie obyčajnú bodku v čísle. Navyše `.catch(() => {})` ignoruje timeout, takže test môže pokračovať bez potvrdenia koncového stavu.

Kroky:
1. Opraviť vzor na `/WZ: 68\.0 px/`.
2. Odstrániť ignorovanie timeoutu; nedosiahnutie Floor 1 / WZ 68.0 px musí ukončiť test chybou.
3. Počas čakania nechať joystick držaný a uvoľniť ho až po potvrdení stavu; pri timeout-e uvoľniť vstup v `finally` alebo ekvivalentnom bezpečnom bloku.
4. Spustiť `node scripts/capture-engine-lab-xray.mjs` cez screenshot workflow.
5. Overiť pozitívny priechod aj to, že test zlyhá pri simulovanom nedosiahnutí koncového stavu.

**Stav:** hotové v kóde aj automaticky overené. Commit `cb315272ddcb36052261d920976d3101dc57bd69`; workflow `50012189667` prešiel vrátane kroku `Verify Engine Lab room X-ray`.

**Výsledok:** regex zodpovedá HUD, timeout ukončuje test chybou a joystick sa uvoľní aj pri zlyhaní.

### LAB-002 — Zapojenie pevného simulačného kroku
**Stav: rozpracované — čaká na automatické testy.**
**Súbory:** `src/archipelago/core/FixedStepClock.js`, `src/archipelago/core/GameLoop.js`, `src/archipelago/lab.js`.

Moduly pevného kroku a loopu existujú a majú unit testy, ale `lab.js` ich nepoužíva. Pred touto zmenou `drawFrame` počítal variabilné `dt` s horným limitom 0,033 s a priamo aktualizoval hráča a X-ray. Implementácia teraz používa `FixedStepClock` s krokom 1/60 s; stavové aktualizácie sú oddelené do `updateSimulation(stepSeconds)` a render sa vykoná raz za RAF frame.

Kroky:
1. Zmapovať všetky stavové aktualizácie v `drawFrame` a oddeliť simulation update od kreslenia.
2. Presunúť pohyb, schody, miestnosti a X-ray interpoláciu do update funkcie s jasne definovaným časovým krokom.
3. Zapnúť `FixedStepClock`/ `GameLoop` bez zmeny správania kamery a render frekvencie.
4. Doplniť testy pre viac update krokov v jednom frame, dlhý frame, skrytie/obnovenie stránky a deterministický pohyb.
5. Porovnať schodisko a kolízie pred/po na rovnakej testovacej scéne.

**Zmena v tejto iterácii:** `lab.js` akumuluje čas cez `FixedStepClock`, vykoná 0 až 5 simulačných krokov po 1/60 s na jeden RAF frame a potom samostatne vykreslí scénu. Pohyb hráča, vertikálny prechod, miestnosti, X-ray a stresové entity používajú pevný krok. Pri skrytí stránky sa akumulátor resetuje, aby sa po návrate nevykonávali staré kroky.

**Zostáva overiť:** `npm test`, screenshot workflow vrátane schodiska a regresiu pohybu/kolízií. Akceptácia LAB-002 až po úspešnom CI a kontrole, že rýchlosť pohybu zostala rovnaká.

### LAB-003 — Hĺbkové vykresľovanie: najväčšia renderovacia medzera
**Súbory:** `src/archipelago/render/Canvas2DRenderer.js`, `src/archipelago/lab.js`, `src/archipelago/scene/createEngineLabScene.js`; nový izolovaný prototyp môže byť v `src/archipelago/render/`.

Aktuálny render používa triedenie podľa `sortDepth = x + y`, plus samostatné priechody podláh, obsahu a predných stien. To je painter's algorithm, nie depth buffer; nevyrieši všetky čiastočné prekrytia sprite-ov a geometrie.

Kroky:
1. Pripraviť jednu deterministickú scénu s krížiacimi sa stenami, hráčom, nábytkom, oknom, stromom a objektom na inom poschodí.
2. Uložiť referenčný Canvas2D výsledok a definovať konkrétne prípady nesprávneho prekrytia.
3. Vytvoriť izolovaný WebGL 2 depth-buffer prototyp bez migrácie hlavného lab rendereru.
4. Porovnať Canvas2D, vlastný WebGL 2 prototyp a prípadnú PixiJS 8 cestu: správnosť prekrytia, draw calls, frame time, pamäť a dostupnosť na Android.
5. Vybrať backend až na základe vizuálneho a fyzického benchmarku.

**Hotové až keď:** máme reprodukovateľné porovnanie a rozhodnutie podložené meraním; nie iba demo, ktoré vyzerá lepšie na desktopovom CI.

### LAB-004 — Presnejšie X-ray a occlusion
**Súbory:** `src/archipelago/world/building/MultiFloorBuilding.js`, `src/archipelago/lab.js`, `src/archipelago/render/Canvas2DRenderer.js`.

Aktuálny behind-building test používa izometrické súradnice U=X−Y a V=X+Y a pevné prahy; obmedzuje sa na floor 0 a jednu testovaciu vilu. Aktívny interiérový cutaway vyberá kamera-facing S/E hranice priľahlé k aktívnej miestnosti.

Kroky:
1. V lab scénach označiť konkrétne situácie, kde hráč alebo objekt mizne za nesprávnou stenou.
2. Oddeliť rozhodnutie o viditeľnosti od kreslenia a alpha animácie.
3. Navrhnúť geometrické query pre kameru/hráča a stavebné diely; po zavedení depth backendu použiť jeho hĺbkové informácie tam, kde sú vhodné.
4. Pokryť interiér, exteriér, susednú miestnosť, rohy, okná a rôzne pozície kamery.
5. Zachovať lokálnosť: odkrývať len skutočne prekážajúce diely.

### LAB-005 — Animované dvere a kolízia krídla
**Súbory:** `src/archipelago/world/building/MultiFloorBuilding.js`, `src/archipelago/scene/createEngineLabScene.js`, `src/archipelago/engine/physics.js`, `src/archipelago/lab.js`, `src/archipelago/render/Canvas2DRenderer.js`.

Aktuálne dvere prepínajú `isOpen` okamžite; otvorené dvere odstránia hranu kolízie. Renderer kreslí odlišný otvorený/zatvorený vzhľad, ale nemá časový uhol krídla a kolíziu podľa uhla.

Kroky:
1. Pridať stav animácie a uhol otvorenia do modelu dverí.
2. Kresliť krídlo podľa uhla a orientácie pántu.
3. Aktualizovať kolíziu podľa aktuálnej polohy krídla; nenechať priechod voľný skôr, než sa krídlo odsunie.
4. Otestovať otvorenie, zatvorenie, prerušenie animácie a priechod hráča počas animácie.

### LAB-006 — Svetlo rešpektujúce geometriu
**Súbory:** `src/archipelago/render/Canvas2DRenderer.js`, `src/archipelago/world/building/MultiFloorBuilding.js`, `src/archipelago/lab.js`.

Aktuálne `drawRoomLight` kreslí radiálne farebné vrstvy. Nevykonáva raycast/shadow test proti stenám a nepočíta šírenie cez otvorené dvere či okná.

Kroky:
1. Vytvoriť malú deterministickú miestnosť s jedným svetlom a označenými stenami/otvormi.
2. Vypočítať, ktoré bunky sú osvetlené a aký majú útlm.
3. Zohľadniť steny, okná, otvorené/zatvorené dvere.
4. Oddeliť výpočet svetla od Canvas kreslenia a zmerať cenu výpočtu.
5. Až potom doplniť vizuálne tiene/gradienty.

### LAB-007 — Všeobecný model budov a vertikálnych úrovní
**Súbor:** `src/archipelago/world/building/MultiFloorBuilding.js` a súvisiace testy.

Aktuálny `validateLevel` povoľuje iba celé úrovne 0, 1, 2. `createThreeStoreyVilla` je pevná testovacia stavba. Záporné podlažia/pivnice ani ľubovoľný počet úrovní nie sú podporované.

Kroky:
1. Oddeliť generátor testovacej vily od všeobecného stavebného modelu.
2. Nahradiť natvrdo zakódovaný rozsah úrovní konfigurovateľným rozsahom a explicitnou podporou záporných úrovní.
3. Zovšeobecniť výšku podlažia, schody a floor lookup.
4. Pridať testy pivnice, rôzneho počtu podlaží, chýbajúcich podlaží a prepojenia schodísk.
5. Zachovať kompatibilitu existujúcej vily.

### LAB-008 — Android benchmark a dotykové overenie
**Súbory:** `src/archipelago/lab.js`, `src/archipelago/render/`, `engine-lab.html`.

CI screenshoty bežia v Playwright headless prehliadači. Neoverujú skutočné Android GPU, dotyk, lifecycle, pamäť ani tepelný throttling.

Kroky:
1. Rozšíriť JSON diagnostiku o stabilné meracie okno, FPS/frame-time percentily a počet entít/draw calls.
2. Pripraviť rovnaké scény pre 500 a 2 000 entít.
3. Na fyzickom Androide zaznamenať model zariadenia, browser, rozlíšenie, DPR, FPS, update/render ms a správanie dotyku.
4. Výsledok zapísať do tejto sekcie ako meranie s dátumom; Android checklist používateľa zostáva v `planandroid.md`, ale laboratórne benchmarky patria sem.

### LAB-009 — Upratanie paralelného systému miestností
**Súbory:** `src/archipelago/systems/RoomSystem.js`, `src/archipelago/systems/roomRenderState.js`, `tests/archipelago-scene.test.js`, `tests/archipelago-multifloor.test.js`.

Aktuálna viacposchodová vila používa `world/building/MultiFloorBuilding.js`. Staršie `RoomSystem.js` a `roomRenderState.js` stále majú testovacie referencie v `archipelago-scene.test.js`; preto ich nemožno vymazať ako nepoužívaný balast bez kontroly konzumentov.

Kroky:
1. Vyhľadať všetky importy oboch modulov v celom repozitári.
2. Rozhodnúť, či majú byť všeobecným samostatným room modulom alebo sa majú zlúčiť do building modelu.
3. Zjednotiť vlastníctvo dát a odstrániť duplicitnú logiku až po presunutí testov.
4. Spustiť celú testovaciu sadu.

## 5. Známe chyby a blokery

1. **LAB-001 — automaticky overené:** screenshot workflow `50012189667` prešiel vrátane `Verify Engine Lab room X-ray`.
2. **Obmedzenie renderera:** Canvas2D painter sorting podľa `x+y` a ručné vrstvenie nie sú všeobecné per-pixel occlusion.
3. **Obmedzenie X-ray:** behind-building logika je odhad pre jednu kameru a jednu vilu, nie všeobecný visibility systém.
4. **Obmedzenie budov:** iba úrovne 0–2; žiadne pivnice.
5. **Obmedzenie dverí:** stav sa prepína okamžite; chýba animované krídlo a pohyblivá kolízia.
6. **Obmedzenie svetla:** radiálny vizuálny efekt bez geometrického blokovania.
7. **Čas simulácie:** `FixedStepClock` je teraz zapojený v `lab.js` s krokom 1/60 s; čaká na CI regresiu. `GameLoop` zostáva zatiaľ nepoužitý, pretože súčasný lab potrebuje vlastné uspávanie kreslenia pri nečinnosti.
8. **Neoverené na zariadení:** fyzický Android výkon, GPU, dotyk a dlhodobá stabilita. CI nie je Android certifikácia.
9. **Žiadny potvrdený aktuálny CI blocker** na auditovanom implementačnom commite `7466419`; všetky tri workflowy prešli. Nový commit s dokumentačnými zmenami musí CI opäť potvrdiť.

## 6. Ďalší presný krok (Next Action)

**Dokončiť LAB-002:** spustiť celú Node testovaciu sadu a Playwright screenshot workflow nad aktuálnou implementáciou pevného kroku. Skontrolovať hlavne schody (Floor 1 / WZ 68.0 px), pohyb hráča a kolízie. Ak testy prejdú, označiť LAB-002 ako automaticky overené; ak nie, opraviť iba príčinu regresie.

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
