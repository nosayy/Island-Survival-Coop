# Archipelago Engine Lab — aktuálny stav a plán

Posledná kontrola: 2026-12-17  
Repozitár: `nosayy/Island-Survival-Coop` · vetva `main`  
Auditovaný commit: `74664196a373d7e960d2b861b5ae6c82ef804774`  
Tento súbor je jediný zdroj pravdy pre ďalší vývoj Engine Lab. Git história nahrádza starý záznam zmien.

## Aktuálny stav / Cieľ

Archipelago Engine Lab je samostatné technické laboratórium pre vývoj 2.5D izometrického enginu. Testuje kameru, terén, renderovanie, kolízie, viacposchodové budovy, miestnosti, X-ray a výkon. Aktuálna scéna obsahuje ostrov a trojposchodovú testovaciu vilu.

Stav: funkčný prototyp s automatickými regresnými a browser testami. Nie je to hotový produkčný engine ani implementácia na úrovni Project Zomboid. Aktuálny renderer je Canvas2D. Fyzické Android overenie výkonu a ovládania zatiaľ nie je potvrdené.

Rozsah práce: iba `src/archipelago/` a súvisiace Engine Lab testy/stránka. Nemeníme survival gameplay, hlavný herný renderer, Save/Load ani herné systémy mimo laboratória, pokiaľ to používateľ výslovne neschváli.

## Hotové veci

- **Spustenie a ovládanie:** `engine-lab.html`, `src/archipelago/lab.js`; kamera s izometrickou projekciou, zoomom, pinch gestom, posúvaním, sledovaním hráča a dotykovým joystickom.
- **Terén a scéna:** deterministický testovací ostrov, výšky terénu, chunky, dekorácie, objekty a testovacia vila.
- **Cache a culling:** `TerrainChunkCache`, `BuildingFloorCache`, `SpriteCache`, viewport culling a meranie Update/Render času.
- **Stresové scenáre:** prepínateľných 500 a 2 000 entít; diagnostika počtu objektov a výkonu.
- **Budovy:** `MultiFloorBuilding.js` vytvára testovaciu vilu 8×8 s úrovňami 0, 1, 2; obsahuje podlahy, steny, okná, dvere, strechu, schody, zábradlia, nábytok a svetlá.
- **Miestnosti a vertikálny pohyb:** flood-fill samostatne pre každé poschodie, susedné miestnosti na hranách, otvorenie/zatvorenie dverí s prepočtom miestností, schodiskové výrezy a plynulá interpolácia výšky hráča.
- **Kolízie:** SpatialGrid rozdelený podľa poschodia, kruhové a boxové hitboxy, pohyb po krátkych krokoch, diagonálny pohyb s posúvaním pri blokovaní. Geometria stien/okien/dverí má súvislé jednobunkové segmenty; dekorácie sa odstraňujú z priestoru budovy a vstupu.
- **X-ray prototyp:** fade poschodí a striech, aktívna miestnosť, explicitný stav cutaway pre kamera-facing steny/dvere a selektívne skrývanie horných dielov pri odhadovanom pohľade spoza budovy.
- **Diagnostika:** JSON report zariadenia, kamery, hráča, budovy, výkonu a stresového testu; debug konzola zachytáva JS chyby a varovania.
- **Automatické overenie:** na commite `7466419` prešlo `npm test` (**260/260**, 0 zlyhaní), Engine Lab Playwright screenshot/X-ray workflow a GitHub Pages deploy. Screenshot workflow vytvoril artifact `island-survival-screenshots-239`.

Hotové položky sú overené v kóde/testoch alebo CI. Ich ďalšie zmeny musia zachovať existujúce regresné testy.

## Rozpracované / Chýba

1. **Opraviť dôveryhodnosť X-ray screenshot QA**
   - V `scripts/capture-engine-lab-xray.mjs` je regulárny výraz pre `WZ: 68.0 px` preescapeovaný: zdroj obsahuje `68\\.0`, takže podmienka nemusí zodpovedať skutočnému textu.
   - Odstrániť tiché `.catch(() => {})`; nedosiahnutie koncového stavu schodiska musí test označiť ako chybu.
   - Akceptácia: test preukázateľne čaká na Floor 1 / WZ 68.0 px a pri nedosiahnutí skončí zlyhaním.

2. **Zapojenie pevného simulačného kroku**
   - `FixedStepClock.js` a `GameLoop.js` existujú, ale `lab.js` ich nepoužíva; aktualizácia používa variabilné `dt` ohraničené na 0,033 s.
   - Najprv oddeliť update simulácie od renderu a potom zapojiť pevný krok 1/60 s.
   - Akceptácia: deterministické testy update krokov, schodov a kolízií; render môže bežať nezávislou frekvenciou.

3. **Hĺbkové vykresľovanie — hlavná technologická medzera**
   - Súčasný Canvas2D renderer používa painter sorting podľa `x + y` a ručne rozdelené priechody podláh/zadných/predných stien. Nemá depth buffer ani per-pixel occlusion.
   - Vytvoriť izolovanú testovaciu scénu prekrytia hráča, stien, nábytku, vegetácie a viacerých poschodí.
   - Porovnať Canvas2D prístup s malým WebGL 2 depth-buffer prototypom; architektúra uvádza WebGL 2 ako cieľový GPU backend a PixiJS 8 ako porovnávaciu možnosť.
   - Nevybrať nový backend bez merania na Android zariadení.

4. **Presnejšie X-ray a viditeľnosť**
   - Nahradiť odhad `U=X−Y` / `V=X+Y` geometriou skutočného blokovania pohľadu.
   - Pokryť interiér, exteriér, susedné miestnosti, rohy budov, okná a rôzne pozície kamery.
   - Zachovať lokálnosť: skryť iba diely, ktoré reálne zakrývajú hráča alebo pohľad.

5. **Animované dvere**
   - Aktuálne sa dvere prepínajú okamžite medzi otvoreným/zatvoreným stavom; chýba animácia krídla a kolízia zodpovedajúca jeho uhlu.
   - Doplniť časový stav otvorenia, vizuálny pohyb a aktualizáciu kolízie; otestovať priechodnosť počas celej animácie.

6. **Svetlo s geometriou**
   - `drawRoomLight` kreslí jednoduché radiálne vrstvy; svetlo zatiaľ nerešpektuje blokovanie stenami ani prechod cez dvere/okná.
   - Doplniť testovací výpočet dosahu a útlmu cez geometriu miestnosti, až potom vizuálny pass.

7. **Všeobecnejšie budovy a poschodia**
   - Model má pevný limit `floorLevel 0..2`; záporné úrovne/pivnice a všeobecný systém ľubovoľnej výšky nie sú podporované.
   - Po stabilizácii hĺbky a X-ray oddeliť všeobecný stavebný model od pevnej testovacej vily.

8. **Android validácia**
   - CI používa headless Playwright; nepotvrdzuje dotyk, GPU, pamäť ani FPS na fyzickom Androide.
   - Po každom väčšom render/physics kroku zaznamenať zariadenie, rozlíšenie, FPS, Update/Render ms a správanie dotyku.

9. **Upratať staršie prototypy miestností**
   - `systems/RoomSystem.js` a `systems/roomRenderState.js` sú staršia samostatná vetva; aktuálna viacposchodová scéna používa `world/building/MultiFloorBuilding.js`.
   - Pred odstránením preveriť všetkých konzumentov a testy; ponechať iba jeden autoritatívny model miestností.

## Známe chyby a blokery

- **Potvrdená chyba automatizácie:** preescapeovaný regex v `scripts/capture-engine-lab-xray.mjs` a ignorovaný timeout môžu spôsobiť, že test neoverí deklarovaný koncový stav schodiska, hoci workflow skončí úspešne.
- **Technické obmedzenie, nie aktuálne zlyhanie CI:** Canvas2D painter sorting nedokáže všeobecne vyriešiť zložité prekrytia; behind-building X-ray je geometrický odhad.
- **Technické obmedzenie:** budovy podporujú iba úrovne 0–2; dvere nie sú animované; svetlá nemajú geometrické tienenie.
- **Neoverené:** fyzické Android ovládanie a výkon. 60 FPS nie je potvrdených ani garantovaných.
- **Aktuálne CI blokery:** žiadne známe na commite `7466419`; posledný test, screenshot workflow aj deploy sú úspešné.
- **Architektonická poznámka:** `GameLoop`/ `FixedStepClock` existujú, ale nie sú zapojené do aktuálneho Engine Lab loopu. Staršie `RoomSystem` moduly nesmú byť omylom považované za aktuálny viacposchodový model.

## Ďalší presný krok (Next Action)

Opraviť `scripts/capture-engine-lab-xray.mjs`: zmeniť regex na správne párovanie `WZ: 68.0 px`, odstrániť ignorovanie timeoutu a vyžadovať dosiahnutie Floor 1 / WZ 68.0 px. Potom spustiť screenshot workflow a overiť, že test zlyhá, ak sa schodisko nedokončí.

## Dôležité súbory / cesty

- `engine-lab.html` — vstupná stránka laboratória.
- `src/archipelago/lab.js` — hlavný loop, vstup, kamera, render priechody, diagnostika.
- `src/archipelago/scene/createEngineLabScene.js` — deterministická scéna, budova, entity a kolízna mriežka.
- `src/archipelago/world/building/MultiFloorBuilding.js` — aktuálny viacposchodový model, miestnosti, dvere, schody a X-ray ciele.
- `src/archipelago/engine/physics.js`, `src/archipelago/engine/spatialGrid.js` — kolízie a priestorové dotazy.
- `src/archipelago/render/Canvas2DRenderer.js` — aktuálny Canvas2D renderer a kreslenie stavebných dielov.
- `src/archipelago/render/BuildingFloorCache.js`, `src/archipelago/render/TerrainChunkCache.js`, `src/archipelago/engine/spriteCache.js` — cache vykresľovania.
- `src/archipelago/core/FixedStepClock.js`, `src/archipelago/core/GameLoop.js` — hotové moduly pevného kroku, zatiaľ nezapojené do Lab loopu.
- `scripts/capture-engine-lab-xray.mjs` — browser regresia budovy, dverí, schodov a X-ray.
- `tests/archipelago-*.test.js` — testy kamery, výšok, budovy, fyziky, scény a SpatialGrid.
- `ARCHIPELAGO_ENGINE_ARCHITECTURE.md` — technické princípy a cieľová architektúra; pri rozdiele má aktuálny stav v tomto pláne prednosť pred starými stavovými vetami v architektúrnom dokumente.

## Pravidlá pokračovania

- Pracovať po malých krokoch; jeden súvislý problém naraz.
- Rozlišovať implementované, automaticky overené a fyzicky Androidom overené správanie.
- Najprv opraviť príčinu, nie pridávať iba ďalšie testy.
- Po každej zmene spustiť relevantné testy a skontrolovať CI.
- Engine Lab musí zostať oddelený od survival gameplay.
