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
## 2A. Výskum existujúcich enginov a rozhodnutie pre náš renderer

**Preverené verejné technické zdroje (2026-12-17):**

- **Project Zomboid — Indie Stone, B42 engine:** [Play Your Cardz Right (2023)](https://projectzomboid.com/blog/news/2023/02/play-your-cardz-right/) opisuje depth map pre falošnú izometrickú 2D geometriu, chunk renderovanie do cache a opätovné použitie depth informácie pri kreslení hráča/zombie/objektov až po vykreslení chunku. Chunk sa znovu skladá iba po relevantnej zmene (napr. dvere, svetlo, položený/zdvihnutý objekt). [Zaumby Thursday (2024)](https://projectzomboid.com/blog/news/2024/03/zaumby-thursday/) potvrdzuje použitie depth bufferu aj pre prienik postavy s trávou a animované dvere.
- **Project Zomboid — budovy:** [38 IWBUMS n' Roofs (2017)](https://projectzomboid.com/blog/news/2017/06/38-iwbums-n-roofs/) opisuje oddelené skrývanie striech/horných poschodí pri pohľade za budovu a požiadavku ponechať viditeľné zombie, ktoré hráč už videl. Neskôr plánovali samostatný Sims-like cutaway stien. Aktuálne pravidlá Build 42.21 sú sekundárne zhrnuté [tu](https://pzfans.com/project-zomboid-walls-not-disappearing/): kamera-facing steny aktívnej miestnosti sa znižujú na krátke stuby; cutaway je na vlastnom poschodí, miestnosti sa vyberajú podľa pozície hráča a viditeľnosti susedných miestností. Tento zdroj nie je oficiálna dokumentácia Indie Stone.
- **Godot 4:** [TileMap/TileMapLayer](https://docs.godotengine.org/en/latest/classes/class_tilemap.html) poskytuje vrstvy, Y-sort a Y-sort origin; [2D lights and shadows](https://docs.godotengine.org/en/4.7/tutorials/2d/2d_lights_and_shadows.html) používa LightOccluder2D polygóny. Godot 2D renderer však nepoužíva depth buffer pre 2D draw order; [rendering architecture](https://docs.godotengine.org/en/4.7/engine_details/architecture/internal_rendering_architecture.html) oddeľuje 2D a 3D buffery.
- **Unity 2D:** [2D renderer sorting](https://docs.unity.cn/6000.2/Documentation/Manual/2d-renderer-sorting.html) rieši sorting layers, order, custom axis a Sorting Groups. Je to robustný painter sorting, nie automatická náhrada per-pixel depth mapy pre naše čiastočné prekrytia.
- **PixiJS 8:** [Render Layers](https://pixijs.com/8.x/guides/concepts/render-layers) oddeľujú logické rodičovstvo od poradia kreslenia a podporujú z-index. Samotné RenderLayers však neriešia per-pixel hĺbku izometrických stien a postáv.

**Architektonické rozhodnutie pre Engine Lab:**

1. Zatiaľ nemeníme celý projekt na Godot/Unity ani nepridávame PixiJS len kvôli X-ray. Súčasný projekt je vlastný HTML5/ES-module engine a problém je konkrétne v renderovacom modeli, nie v chýbajúcom všeobecnom frameworku.
2. Zachovať Canvas2D ako referenčný renderer a fallback, ale najbližší výskumný prototyp zamerať na **WebGL2 depth-map renderer s chunk cache**. PixiJS možno otestovať ako alternatívnu správu scén/textúr, nie ako hotové riešenie occlusion.
3. Nezamieňať štyri odlišné systémy: (a) depth/occlusion pri kreslení objektov, (b) skrývanie strechy a horných poschodí pri pohľade za budovou, (c) room-based cutaway stien pri vstupe do miestnosti, (d) šírenie svetla cez steny/okná/dvere. V PZ sú to navzájom súvisiace, ale samostatné problémy.
4. Najprv vyriešiť správnosť priestorovej hĺbky a chunk invalidáciu; až potom zovšeobecniť ľubovoľné poschodia/pivnice. Bez depth modelu by sme len rozširovali súčasné heuristiky.


**Stav:** funkčný Canvas2D prototyp laboratória s deterministickou izometrickou scénou, testovacou trojposchodovou vilou, kolíziami, schodiskami, miestnosťami, X-ray a diagnostikou. Automatické Node testy a Playwright screenshot scenár existujú.

**Nie je hotové:** produkčný engine, všeobecný systém ľubovoľných poschodí, integrácia WebGL2 rendereru do hlavnej scény, plnohodnotná viditeľnosť/occlusion budov, fyzikálne animované dvere, svetlo blokované geometriou a fyzicky overený Android výkon.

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

**Stav: automaticky overené.** Commit `cb315272ddcb36052261d920976d3101dc57bd69`; screenshot workflow `50012189667` prešiel vrátane kroku `Verify Engine Lab room X-ray`.

Zmeny v `scripts/capture-engine-lab-xray.mjs`:
- Regex správne rozpoznáva HUD text `WZ: 68.0 px`.
- Timeout sa už nepotláča; nedosiahnutie cieľového stavu ukončí test chybou.
- Joystick sa uvoľní aj pri chybe v bezpečnom bloku `finally`.

Pozitívny scenár dosiahol Floor 1 / WZ 68.0 px a automatická kontrola prešla.

### LAB-002 — Pevný simulačný krok
**Stav: automaticky overené.** Commit `72998a9`; M1 core checks, deploy aj screenshot workflow vrátane X-ray regresie prešli.

- Simulácia používa pevný krok 1/60 s; update a render sú oddelené.
- Nulová delta pri prvom frame explicitne inicializuje odvodený room/floor/X-ray stav bez umelého pohybu.
- Pri návrate z backgroundu sa hodiny resetujú.
- **Zostáva:** render interpolácia nie je implementovaná; fyzické Android meranie nie je vykonané.

### LAB-003 — WebGL2 depth map a chunk render cache
**Stav: automaticky overený izolovaný prototyp; CI overuje per-pixel depth occlusion, obnovu kontextu, GPU cache budget a LRU. Nie je integrovaný do hry.**

- Statický chunk sa vykreslí do RGBA8 color a DEPTH_COMPONENT24 depth textúr; pri kompozícii sa depth prenesie cez `gl_FragDepth`.
- Cache podporuje reuse podľa `version`, rebuild pri zmene verzie a explicitnú invalidáciu.
- Transparentná geometria má samostatný alpha pass s depth testom a vypnutým depth write.
- Canvas2D zostáva nedotknutý ako fallback.
- Pixelový Playwright test overuje čiastočné prekrytie postavy stenou.
- CI benchmark (SwiftShader, 640×480, 20 warmup + 120 frame): 500 objektov — Canvas2D median/P95 CPU submit 0.70/1.10 ms, WebGL2 0.00/0.10 ms, chunk build 62.3 ms; 2 000 objektov — Canvas2D 1.40/3.80 ms, WebGL2 0.00/0.10 ms, chunk build 141 ms. Canvas2D vykonal 500/2 000 draw calls, WebGL2 jeden kompozitný draw call. Odhad color+depth cache je 2 457 600 B na 640×480 chunk.
- **Interpretácia benchmarku:** iba CPU submission time v headless SwiftShader teste; nie GPU čas, FPS ani Android meranie. Scéna je statická a zjednodušená.
- **Obmedzenia:** viac-chunkový benchmark používa deterministické testovacie dáta a clip-space obdĺžniky; nie je to ešte integrácia reálneho `TerrainChunkCache` ani herného loopu. Nový projekčný adaptér prevádza world súradnice na chunk-local clip-space a kameru na kompozitný rect, ale zatiaľ ho nepoužíva hlavná scéna.



**CI potvrdenie (2026-12-17):** screenshot workflow `50020396650` úspešne dokončil mobilné screenshoty, WebGL2 depth pixel test, obnovu kontextu, LRU/budget test, benchmark aj X-ray regresiu. Výsledok depth testu: ľavý pixel steny `[13,51,242,255]`, pravý pixel hráča `[242,20,10,255]`; `perPixelDepthOcclusion=true`, `contextRestored=true`, `restoredPixelVisible=true`. Predchádzajúce zlyhania obnovy kontextu sú týmto testovacím behom vyriešené. Toto je headless SwiftShader overenie, nie fyzické Android GPU overenie.

**Obnova WebGL kontextu — Obnova WebGL kontextu (automaticky overené):** renderer reaguje na `webglcontextlost/restored`, pri strate pozastaví kreslenie a po obnove znovu vytvorí programy/buffery a GPU chunk cache z uchovaných CPU vertex dát. Browser test v CI potvrdil obnovenie dvoch chunkov a opätovnú viditeľnosť dynamického hráča. Pri neúspešnej obnove zaznamená `lastError` a uvoľní čiastočne obnovenú cache. `dispose()` odpojí listenery a bezpečne pracuje aj po strate kontextu.

**GPU cache budget + LRU — GPU cache budget + LRU (automaticky overené):** predvolený limit je 64 MiB a možno ho nastaviť cez `maxCacheBytes`. Veľkosť chunku sa odhaduje ako 8 bajtov/pixel (RGBA8 + 32-bit alokácia depth texture). Použitie chunku ho presunie na koniec LRU poradia; pri prekročení limitu sa najstaršie chunky uvoľnia. Dostupné je `cacheUsageBytes`; invalidácia, clear cache aj dispose po strate kontextu aktualizujú účtovanie. CI browser test kontroluje eviction, zachovanie nedávno použitého chunku, dodržanie limitu a nulové využitie po invalidácii.

**Zostáva:** fyzický Android test; GPU pamäťové odhady sa môžu líšiť podľa ovládača. Renderer zatiaľ neprepájať do hlavnej hry.

**Viac chunkov, kamera a entity — viac chunkov, kamera a entity (automaticky overené):** commit `0615a7e9` pridal Playwright benchmark štyroch 320×240 chunkov, kamerového pan pohybu, jednej dynamickej entity a jednej transparentnej entity. CI potvrdilo 4 viditeľné chunky, dynamický aj transparentný pass, cache reuse a budget 2 457 600 B. V headless SwiftShader scéne bolo 6 WebGL2 draw calls oproti 30 Canvas2D volaniam v ekvivalentnom testovacom kreslení. CPU submit median/P95 bol v oboch prípadoch pod rozlíšením meracích hodín (0/0.1 ms); tieto čísla nie sú GPU čas, FPS ani výkon Androidu. Chunk build merania boli približne 0.1–0.6 ms v tejto malej syntetickej scéne. Screenshot workflow `50022057221` prešiel vrátane starších depth/context/LRU testov a X-ray regresie.

**World/chunk projekcia — world/chunk projekčný adaptér (čiastočne overený, izolovaný):** `WebGL2ChunkProjection.js` prevádza world pozície na chunk-local clip-space vrátane elevation/WZ a počíta camera-relative kompozitný rect. Šesť pixelových kontrol v Playwright harness-e kreslí dve farebné značky do skutočnej WebGL2 chunk cache a overuje polohu pri počiatočnej kamere, po pan a po zoome vrátane orientácie textúry. Ďalší test vytvorí štyri susedné chunky a pixelovo kontroluje spoločnú východo-západnú hranu, severo-južnú hranu a roh štyroch chunkov pri počiatočnej kamere, po pan a po zoome. Samostatný test overuje dynamickú entitu prechádzajúcu cez hranicu dvoch chunkov: statická geometria ju zakrýva na oboch stranách a po presunutí entity pred geometriu je viditeľná; kontrola sa opakuje pri pan a zoome kamery. Screenshot workflow `50029822217` prešiel vrátane tohto testu. **Výškové vrstvy a WZ — pixelové overenie v WebGL2 (browser CI čaká na potvrdenie):** `engine-lab-depth-elevation.html` zobrazuje mobilne prispôsobenú testovaciu scénu s farebnou legendou a čitateľným stavom základnej kamery, pan a zoomu; surový JSON zostáva dostupný iba cez `window.__elevationWzResult` pre automatický Playwright test. Samotné pixelové kontroly sú nezmenené: tri značky (terén, elevácia +1, WZ 20 px) sa kontrolujú pri základnej kamere, po pan a po zoome. Toto zatiaľ nie je napojenie na `TerrainChunkCache` ani hlavný herný loop.
### LAB-004 — Budovy: oddeliť roof collapse a room cutaway

**Súbory:** `src/archipelago/world/building/MultiFloorBuilding.js`, `src/archipelago/lab.js`, renderer, testy budov.

Nekombinovať všetko pod jedno všeobecné X-ray. Project Zomboid oddeľuje:
- **Roof/upper-floor collapse:** keď je budova medzi kamerou a hráčom alebo hráč vstúpi do budovy, skryť iba tie strešné/horné časti, ktoré bránia viditeľnosti hráča. Nezakrývať entity, ktoré hráč má vidieť.
- **Room cutaway:** keď je hráč v miestnosti, znížiť na krátke stuby len steny na strane kamery aktuálnej miestnosti; podľa viditeľnosti možno pridať susednú miestnosť pred hráčom. Steny ostávajú kolízne a logicky existujú.
- **Room fade/lighting:** stmavenie neviditeľných miestností je samostatný systém, nie náhrada za odrezanie steny.

**Súčasný stav:** room flood-fill a susedné room IDs existujú; S/E steny aktívnej miestnosti sa znižujú na stub. Behind-building logika je zatiaľ pevný U/V odhad pre jednu kameru a iba ground floor. Chýba všeobecný výber blokujúcich dielov, susedných viditeľných miestností a ochrana už viditeľných entít.

**Kroky:**
1. Vytvoriť testovacie prípady: vonku pred/za domom, v každom rohu miestnosti, vo dverách, pri okne, v susednej miestnosti, na schodoch a na každom poschodí.
2. Oddeliť `buildingVisibilityState` (strecha/horné poschodia) od `roomCutawayState` (steny aktuálnej a viditeľnej susednej miestnosti) a od `roomLightingState`.
3. Určovať kamerovú stranu z kamery/projekcie, nie natvrdo iba `S/E`, ak sa neskôr zmení orientácia kamery.
4. Skrývať iba diely, ktoré skutočne blokujú hráča/kameru; zachovať viditeľnosť testovacej entity za stenou, ak je označená ako už spozorovaná.
5. Cutaway nemení kolízie, zvukové hranice ani room topology.
6. Testovať prechody cez dvere, okná, rohy, viacposchodové budovy a návrat von.

**Hotové až keď:** roof collapse, room cutaway a room lighting majú samostatné deterministické testy a žiadny vizuálny reveal nemení fyziku alebo topológiu miestnosti.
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
7. **Čas simulácie (LAB-002) — automaticky overené:** fixed 1/60 s, oddelený update/render a nulová delta synchronizujú odvodený room/floor/X-ray stav bez umelého pohybu. M1 core checks a screenshot workflow vrátane X-ray regresie prešli na commite 72998a9. Render interpolácia sa zatiaľ nepoužíva.
8. **Neoverené na zariadení:** fyzický Android výkon, GPU, dotyk a dlhodobá stabilita. CI nie je Android certifikácia.
9. **CI stav LAB-002 (commit `72998a9`):** M1 core checks, Deploy aj Automated game screenshots vrátane `Verify Engine Lab room X-ray` prešli.

## 6. Ďalší presný krok (Next Action)

**LAB-003:** dokončiť pixelové overenie elevácie/WZ v WebGL2; následne uzavrieť prototyp a pripraviť úzky integračný most k `TerrainChunkCache`. Canvas2D fallback musí zostať nedotknutý. Pred zapnutím WebGL2 v hlavnej hre treba fyzicky overiť Android kompatibilitu.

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
| `src/archipelago/render/WebGL2DepthMapRenderer.js` | Izolovaný WebGL2 color/depth chunk renderer a dynamický depth pass |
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
