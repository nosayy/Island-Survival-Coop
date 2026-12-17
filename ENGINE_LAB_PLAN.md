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

## 2. Aktuálny stav a hranica projektu

**STAV: PROTOTYP / VALIDÁCIA**

**Kde sme:** Engine Lab je funkčný Canvas2D prototyp izometrického sveta s kamerou, terénom, testovacou trojposchodovou vilou, miestnosťami, dverami, schodmi, kolíziami a základným X-ray. Má automatické Node a Playwright testy. Nie sme na začiatku enginu, ale ešte nemáme hotový a na Androide overený stavebný/X-ray základ.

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

## 4. Jediná zostávajúca etapa

### LAB-003 — Dokončiť a uzavrieť viacposchodový X-ray základ

**Stav: rozpracované — tri Android vizuálne chyby majú cielené opravy v kóde; čaká sa na automatické CI a následný fyzický retest.**

**Nové overené príčiny z posledného Android testu a CI logov:**
- **Predné steny 2. podlažia:** cutaway sa predtým aplikoval iba na steny susediace s práve aktívnou miestnosťou. Ostatné segmenty vonkajšej fasády preto zostávali plnej výšky. Teraz sa na obsadenom podlaží znižuje celá predná vonkajšia fasáda; vnútorné priečky naďalej rešpektujú aktívnu miestnosť.
- **Trojuholníkový výrez na streche:** otvorená terasa a technická miestnosť zdieľajú hranice. Pri státí na terase sa technická stena považovala za hranicu aktívnej miestnosti a znižovala sa. Na streche sa teraz technická stena znižuje iba vtedy, keď hráč stojí priamo v technickej miestnosti. Obvodové zábradlie zostáva plnej výšky.
- **Zákryt postavy za budovou:** funkcia vykresľujúca steny posielala do drawRoomWall natvrdo alpha 1. Funkcia tým prepísala alpha z modelu a znefunkčnila priehľadnosť stien. Teraz dostáva skutočné currentAlpha * (1 - darkenAlpha).
- **Screenshot CI:** engine-lab.html skracuje diagnostický HUD cez MutationObserver a odstraňuje text Draw ops:. Screenshot test naň čakal, preto končil timeoutom ešte pred X-ray scenárom. Čakanie je zmenené na stabilné kompaktné polia HUD; test schodov tiež používa kompaktný text a následne overuje presnú výšku cez diagnostiku.
- **GitHub Pages:** opakované spustenie neúspešného jobu vytvorilo viac artefaktov s rovnakým názvom github-pages. Upload a deploy teraz používajú názov unikátny pre github.run_attempt, aby opakovanie jobu nespôsobilo kolíziu.

**Automatické výsledky aktuálneho buildu:**
- M1: **275/275 testov úspešných** na commite `8f4d305` (Node.js 24).
- GitHub Pages: **úspešne nasadené** z commitu `8f4d305`; živý Engine Lab už obsahuje opravy modelu a rendereru.
- Playwright screenshot/X-ray: workflow pre commit `8f4d305` ešte beží; výsledok vizuálnej regresie zatiaľ nepotvrdený.
- Android: používateľ potvrdil meranie pri 2 817 entitách / 1 779 viditeľných: 41,2 FPS, update 14,4 ms, Canvas2D render 4,6 ms a pamäť 14,5 MB. Výsledok ukazuje na update slučku, nie na renderer; optimalizácia je zatiaľ odložená podľa zadania.
- Fyzické Android vizuálne potvrdenie troch opráv ešte čaká na používateľa.

1. **X-ray na 2. podlaží:** celá predná vonkajšia fasáda aktívneho podlažia sa zníži; vnútorné steny iných miestností zostanú zachované.
2. **Zákryt zvonka:** alpha modelu sa musí zachovať až do reálneho Canvas2D kreslenia steny.
3. **Strecha:** technická miestnosť sa pri státí na otvorenej terase nesmie vyrezať; zábradlie zostane celé a vysoké.
4. **Miestnosti a dvere:** zatiaľ nezačaté.
5. **Schody a kolízie:** zatiaľ nezačaté.
6. **Android potvrdenie:** čaká sa na fyzický retest po úspešnom nasadení Pages.

**Akceptačné kritériá uzavretia:** všetky automatické testy prejdú; žiadny X-ray efekt nemení kolízie ani topológiu miestnosti; všetky tri existujúce podlažia a schody fungujú; používateľ potvrdí základné správanie na Androide.

**Mimo rozsahu tejto etapy:** animované dvere s fyzikálnym krídlom, geometrické tiene/svetlo, pivnice a ľubovoľný počet poschodí, všeobecný per-pixel occlusion systém, výmena renderera a veľké optimalizačné projekty. Tieto veci nie sú podmienkou dokončenia Engine Labu.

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

**Aktuálny krok:** počkať na M1, screenshot/X-ray a Pages workflow po opravách. Až po úspešnom deploy používateľ opätovne otestuje X-ray na 2. podlaží, zákryt zo zadnej strany a strešnú podlahu/zábradlie. Body 3 a 4 sa nesmú otvoriť, kým používateľ nepotvrdí body 1 a 2. Body 3 a 4 sa nesmú otvoriť, kým používateľ nepotvrdí body 1 a 2.

**Pravidlo proti nekonečnému vývoju:** po splnení akceptačných kritérií v LAB-003 označiť Engine Lab za uzavretý prototypový základ. Nepridávať nové LAB úlohy ani nerozširovať engine len preto, že existujú ďalšie možné technológie.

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
