# Archipelago Engine — technická architektúra

Stav: schválený technický smer, implementácia jadra začatá  
Dátum: 2026-12-16  
Cieľ: špecializovaný 2.5D izometrický engine pre mobilné survival hry, primárne Android cez moderný webový runtime.

## 1. Základné rozhodnutia

- Engine bude samostatná vrstva pod hrou; herné pravidlá nesmú byť závislé od konkrétneho rendereru.
- Primárny jazyk: JavaScript ES Modules, bez povinného bundlera a bez ťažkého externého runtime.
- Platforma: moderný mobilný prehliadač; Android je prvá cieľová platforma.
- Čas simulácie: pevný krok 1/60 s, renderovanie nezávislé od simulácie, interpolácia render stavu.
- Izometria: konzistentná projekcia 2:1, východisková bunka 64×32 px; rozmery budú konfigurovateľné.
- Svetové dáta, vizuálne dáta, kolízie a navigácia budú oddelené.
- Renderer bude vymeniteľný cez stabilné rozhranie. WebGL 2 je cieľový GPU backend; pred produkčným nasadením sa porovná vlastný renderer s PixiJS 8 na skutočných Android zariadeniach. WebGPU bude voliteľný backend až po overení podpory.
- Multiplayer sa pripraví architektúrou deterministických príkazov a autoritatívneho stavu hostiteľa; sieťová implementácia príde až po stabilizácii simulácie.

## 2. Čo engine nebude

- Nebude všeobecnou náhradou Unity/Godot.
- Nebude obsahovať herné pravidlá konkrétneho ostrova, recepty, príbeh ani ekonomiku.
- Nebude vyžadovať ECS framework bez preukázanej potreby.
- Nebude tvrdiť 60 FPS bez merania na fyzickom Androide.
- Nebude meniť existujúcu hru, kým nový subsystém nemá testy a integračný plán.

## 3. Modulová architektúra

`src/archipelago/core`
- `FixedStepClock`: akumulátor pevného simulačného kroku, limit veľkého frame delta a ochrana pred spiral-of-death.
- `GameLoop`: riadi update/render cyklus; používa injektované request/cancel frame funkcie kvôli testovateľnosti.
- `EventBus`: typované udalosti na voľné prepojenie systémov.

`src/archipelago/math`
- izometrická projekcia world ↔ screen, výškový offset a zaokrúhľovanie na bunky.

Plánované moduly (zatiaľ nevznikli):
- `platform`: lifecycle, visibility, safe-area a schopnosti zariadenia.
- `input`: pointer/touch, klávesnica, gamepad, gesture arbitration.
- `world`: chunky, terén, biom, výška a deterministický seed.
- `scene`: entity, komponenty a render vrstvy.
- `physics`: kolízie, query a navigačné masky oddelené od grafiky.
- `render`: renderer contract, WebGL 2 backend, atlas, batching, culling a cache.
- `assets`: manifest, preload, atlas a verzovanie assetov.
- `animation`: časové klipy a stavové animácie.
- `audio`: procedurálne aj assetové zvuky.
- `storage`: verziované uloženia a migrácie.
- `network`: host authority, príkazy, snapshoty a interpolácia.

## 4. Pravidlá závislostí

- Core nesmie importovať DOM, Canvas, WebGL ani herné moduly.
- Math nesmie importovať platformové API.
- World a Physics nesmú závisieť od rendereru.
- Renderer číta stav sveta; nesmie ho meniť.
- Input vytvára príkazy; nemení priamo stav simulácie.
- Save serializuje iba explicitne označené herné dáta, nikdy runtime objekty rendereru.
- Network prenáša príkazy a autoritatívne zmeny, nie interné objekty UI.

## 5. Čas a simulácia

- Simulácia používa fixed timestep 1/60 s.
- Render môže bežať pri 60/90/120 Hz podľa zariadenia.
- Render dostane interpolation alpha medzi dvoma simulačnými stavmi.
- Veľké frame delta sa ohraničí; počet update krokov na jeden frame má limit.
- Pri skrytí stránky sa loop pozastaví a po návrate sa nesmie simulovať celý čas, keď aplikácia nebola aktívna.

## 6. Výkonové pravidlá

- Najprv merať frame time a počet vykreslených objektov; optimalizovať podľa profilu.
- Svet sa rozdelí na chunky; aktivujú sa iba relevantné oblasti.
- Statická geometria sa cachuje; dynamické entity sa aktualizujú samostatne.
- GPU batching, atlas a culling budú implementované až s merateľným prínosom.
- Pamäť assetov musí mať limity a uvoľňovanie neaktívnych chunkov.
- OffscreenCanvas/Worker sa použije len ak profil preukáže prínos a daný Android browser podporuje potrebnú cestu.
- Každá výkonnostná akceptácia musí uvádzať konkrétne zariadenie, rozlíšenie, scénu, priemerný FPS aj frame-time percentily.

## 7. Testovacia stratégia

- Jednotkové testy pre core/math bez DOM a bez externých balíkov.
- Deterministické testy sveta pre pevné seedy.
- Integračné testy pre renderer a platform adapter.
- Browser screenshoty pre vizuálne regresie.
- Fyzické Android testy pre GPU, dotyk, lifecycle, pamäť a dlhšiu záťaž.
- CI úspech nie je dôkazom fyzického Android výkonu.

## 8. Migračná stratégia

1. Vybudovať a otestovať izolované engine core.
2. Pridať matematiku sveta a testovaciu scénu bez zásahu do hry.
3. Vyhodnotiť renderer backend na Android zariadení.
4. Presúvať existujúce systémy po jednom cez adaptery.
5. Zachovať kompatibilitu Save/Load a existujúcich herných funkcií.
6. Starý kód odstrániť až po dôkaze parity a regresných testoch.

## 9. Milníky

- E0: architektúra a pravidlá závislostí.
- E1: core loop, fixed clock, event bus a izometrická matematika.
- E2: testovacia scéna, kamera a world chunks.
- E3: renderer backend a benchmark Canvas2D/WebGL2/PixiJS.
- E4: terrain, heightfield, collision a navigation.
- E5: entity, animácie, assets a audio.
- E6: storage, debug tooling a profilovanie.
- E7: multiplayer transport a host-authoritative simulácia.

## 10. Aktuálne obmedzenia

Prvý implementačný blok obsahuje iba core čas, event bus a projekciu. Neobsahuje renderer, fyziku, chunkovanie, editor ani multiplayer. Tieto funkcie sa nesmú prezentovať ako hotové.


## 11. Engine Lab — kamera, render transform a diagnostika (2026-12-16)

- Kamera pracuje s kontinuálnymi izometrickými súradnicami dlaždíc; projekcia world↔screen je súčasťou kamery a musí byť invertovateľná pri ľubovoľnom povolenom zoome a posune.
- Camera position je stred v projektovaných world pixeloch; verejné `worldToScreen` a `screenToWorld` prijímajú/vracajú izometrické tile súradnice.
- Pinch mení zoom okolo predchádzajúceho stredu gestá a následne presunie tento anchor na nový stred; tým sa zachová bod sveta pod prstami.
- Všetky rozmery dlaždíc, výškové offsety a entity musia používať rovnaký zoom transform. Samotné posúvanie stredov bez škálovania geometrie je zakázané.
- Canvas backing store používa DPR najviac 2; finálne vrcholy terénu sa snapujú na fyzickú pixelovú mriežku a povrchy majú 0,6 CSS px mikro-prekrytie.
- Entity sa triedia podľa ground pivotu `worldX + worldY`, nikdy podľa stredu sprite obrázka. Kolízne tvary ostávajú samostatné dáta a debug overlay ich iba vizualizuje.
- Debug overlay je opt-in; pri vypnutí sa nevykonáva kreslenie mriežky, hraníc chunkov, pivotov ani hitboxov.
- Follow kamera používa exponenciálne lerp a predikciu smeru pohybu; free-pan gestá vypínajú follow režim.


## 12. Engine Lab — viacposchodové budovy a vertikálny cutaway (2026-12-17)

### Vlastníctvo dát
- `world/building/MultiFloorBuilding.js` vlastní stavebný model, presné grid súradnice, orientáciu, poschodia, dvere, okná, schodiská, zábradlia, flood-fill miestností a X-ray ciele.
- Každý stavebný diel má `gx`, `gy`, `floorLevel`, `orientation`, `currentAlpha` a `targetAlpha`; priebežná výška hráča je samostatné `wz`.
- `FLOOR_HEIGHT_PX = 68` je jediná konštanta výšky poschodia. Kamera a čistá izometrická matematika podporujú `floorLevel` aj spojité `wz`.
- Dvere sú jediným vlastníkom svojho `isOpen` stavu. Zmena stavu upraví hranu kolízie, zvýši `roomRevision` a znovu vypočíta flood-fill na príslušnom poschodí.

### Renderovanie a výkon
- `BuildingFloorCache` cachuje statické podlahy podľa dvojice poschodie/miestnosť. Cache sa invaliduje cez `roomRevision`, nie pri každom frame.
- Renderovací poriadok ide od prízemia smerom nahor: podlaha daného poschodia, objekty daného poschodia, potom ďalšie poschodie. Tým sa obmedzí presvitanie svetla a objektov cez pevnú podlahu.
- X-ray používa exponenciálne vyhladzovanie `1 - exp(-10 * dt)`; neprepína alpha priamo medzi nulou a jednotkou.
- SpatialGrid je rozdelený podľa `floorLevel`; query fyziky číta iba aktívne poschodie.
- Chýbajúca podlahová bunka na vyššom poschodí je nepriechodná, okrem pohybu, ktorý je práve v stave schodiskového prechodu.

### Overenie a hranice
- Jednotkové testy pokrývajú schodiskové cutouty, interpoláciu `wz`, prepnutie poschodia v polovici, dvere/Flood-Fill, zábradlia, X-ray a izoláciu SpatialGrid.
- Playwright test má overiť 3-poschodovú vilu, dvere, prechod na prvé poschodie, X-ray fade, spawn a podlahovú cache.
- Engine Lab je samostatný prototyp. Tento systém zatiaľ nemení herné budovy, save dáta ani sieťový model.
- 60 FPS nie je garantované bez merania na fyzickom Androide; treba zaznamenať zariadenie, rozlíšenie, FPS a frame-time.
