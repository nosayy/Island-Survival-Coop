## NOVÝ ZÁVÄZNÝ PLÁN — ŽIVÝ OSTROV A OBJAVOVANIE (2026-12-18)

**Toto je aktuálny zdroj ďalšieho postupu.** Nahrádza staršie „ďalšie kroky“ a sci-fi roadmapu. Historické záznamy nižšie sa zachovávajú ako história implementácie, nie ako aktívne zadanie.

### Schválený smer
- Hra je 2.5D izometrický prírodný survival-exploration sandbox.
- Hlavná motivácia: objavovanie živého súostrovia.
- Rozsah je veľký, ale buduje sa po dokončených hrateľných celkoch.
- Android mobil/tablet je primárna platforma; Canvas2D + ES moduly zostávajú.
- Sci-fi ostrovy, technologické monštrá, EMP, mechanickí bossovia a ponorka ako povinný endgame sú vyradené z aktívneho dizajnu. Pôvodný dokument je archivovaný v `GAME_DESIGN_LEGACY.md`.

### Herná slučka
Príprava výpravy → cesta do neznámeho → pozorovanie a objav → rozhodnutie pokračovať alebo sa vrátiť → návrat do tábora → spracovanie nálezov a plán ďalšej výpravy.
Každá nová funkcia musí priamo podporiť objavovanie, prežitie počas výpravy alebo dôsledok objavovania.

### Nová roadmapa
1. **M1 — Dokončený štartovací ostrov:** ovládanie, zber, inventár, crafting, tábor, survival základ, landmarky, mapa/zápisník, save/resume a Android akceptácia.
2. **M2 — Objavovanie súostrovia:** funkčná plť, nové ostrovy, odlišné biomy, navigácia, návrat, rozvoj základne a uloženie postupu.
3. **M3 — Živý ekosystém:** fauna a ekologické vzťahy integrované do hlavnej hry; najprv optimalizácia a malý počet kvalitných druhov.
4. **M4 — Hlbšie prežitie:** dôsledky počasia, únava, zranenia, rybolov, spracovanie a dlhé expedície.
5. **M5 — Rozšírený svet:** ďalšie ostrovy, lokality, zvieratá a dlhodobé ciele.
6. **M6 — Kooperácia a dokončenie:** multiplayer až po stabilnom singleplayeri a ukladaní.

### Aktuálny stav a najbližšie bloky
- [x] Používateľ schválil nový smer: living, explore, rozsah both.
- [x] GDD prepísaný; starý sci-fi GDD zachovaný ako archív.
- [x] Mapa hlavnej hry začala používať lokálne odhaľovanie terénu; explored tiles sa ukladajú v save v13.
- [x] CI: **443/443 testov úspešných** na Node.js 24 (M1 core checks run #1784, commit `7f3f29f`); fog-of-war, save v13 a regresné testy prešli.
- [x] GitHub Pages deploy úspešný (run #1524, commit `1a9df58`); fyzický Android test mapy ešte čaká.
- [x] Používateľ fyzicky potvrdil na Androide: mapa funguje. Podrobné podbody (reload, starý save v12, portrait/landscape a FPS) neboli samostatne potvrdené; zostávajú v `planandroid.md` ako doplňujúce kontroly.
- [ ] Znovu auditovať M1/M2 podľa nového GDD a aktuálneho kódu; starý `M1_M2_GAP_AUDIT.md` je historický audit z 2026-12-16 a nie je automaticky aktuálny.
- [ ] Uzavrieť najmenší kompletný herný celok M1 pred ďalším rozširovaním ekosystému.

### Pracovné pravidlá
- M1 → M2 → M3; Engine Lab nie je hlavná hra.
- Každá zmena: celý relevantný súbor prečítať, pomenovať presný subsystém, implementovať malý celok, pridať regresné testy, aktualizovať tento plán a Android checklist.
- [x] znamená automaticky/kódom overené; [~] implementované, čaká na Android; [ ] chýba.
- Android PASS označí iba používateľ po fyzickom teste.
- Žiadne nové zvieratá ani izolované AI scenáre pred stabilným M1/M2 a výkonnostným auditom.

---

## Kameň odhodený z úkrytu — Engine Lab (2026-12-18)
- [x] Koreň problému identifikovaný: scenár úkrytu vytváral vlka s `hearingRange: 0`, takže ignoroval aj hlasný dopad kameňa.
- [x] V scenári úkrytu má vlk teraz dosah sluchu 18 a nulový čuch; tichý prikrčený hráč zostáva skrytý, ale hlasný kameň sa má stať cieľom vyšetrovania.
- [x] Pokyny scenára rozšírené o hod kameňa z kríka.
- [x] Pridaný regresný AI test kombinujúci prikrčenie v kríku, nepočuteľný idle pohyb a zvuk kameňa.
- [x] CI: **434/434 testov úspešných** na Node.js 24 (run `50274506339`, #1752); Android retest kameňa z kríka čaká.
- [ ] GitHub Pages deploy run `50274506357` (#1493) ešte prebieha.

## Oprava fyzického úkrytu a viditeľnosti vychodeného chodníka — Engine Lab (2026-12-18)
- [x] Percepcia vlka používa silnejší násobiteľ krytia: prikrčený hráč v hustej vegetácii výrazne znižuje dosah zraku; státie/šprint v tom istom kríku zostáva odhaliteľné.
- [x] Regresný AI test simuluje pripravenú vzdialenosť vlka, viacero aktualizácií AI a overuje, že skrytý hráč nespustí CHASE, ale postavený hráč sa znovu stane viditeľným.
- [x] Opotrebovanie terénu sa počíta podľa skutočne prejdenej vzdialenosti, nie času snímky; šprint zanecháva výraznejšie stopy než chôdza a prikrčenie.
- [x] Vykreslenie chodníka má čitateľnejší kontrast a reaguje už na nízke hodnoty opotrebovania.
- [x] Test 6 automaticky vyhľadá bezpečnú rovnú 8-dlaždicovú trasu, vyznačí ŠTART/CIEĽ a vyčistí staré opotrebovanie; reset scenára zároveň zabráni falošnej stope pri teleportovaní.
- [x] CI: **433/433 testov úspešných** na Node.js 24 (run `50273580238`); produkčný build a GitHub Pages deploy úspešné (run `50273580322`, deployment run #1486).
- [ ] Fyzické Android potvrdenie úkrytu a viditeľnosti chodníka čaká.

## Pripravené testovacie situácie v Engine Labe (2026-12-18)
- [x] Panel „Situácie“ obsahuje jedným ťuknutím spustiteľné pripravené scenáre; každý nastaví pozíciu hráča, počasie a potrebné zvieratá.
- [x] Aktuálna séria: úkryt v kríku + vlk, sledovanie hráčskych stôp, odlákanie vlka kameňom, dážď a miznutie stôp, hmla a dohľad vlka, vychodený chodník.
- [x] Príprava scenára najprv vyčistí predchádzajúce AI, stopy, návnady a testovací vietor; zachováva herný svet a existujúce opotrebovanie terénu.
- [x] Regresný test kontroluje, že všetkých šesť tlačidiel je v karte Situácie a každé je pripojené na konkrétnu funkciu prípravy scenára.
- [ ] Fyzické Android testy potvrdí používateľ; po jeho spätnej väzbe sa dokončené tlačidlá odstránia a nahradia ďalšou sériou.
- Poznámka: ide o testovacie pomôcky Engine Labu, nemenia hlavnú survival scénu.

## Fyzické skrývanie v hustých kríkoch — Engine Lab (2026-12-18)
- [x] Kríky majú väčší vrstvený sprite s konármi, tieňovaným jadrom, viacerými masami lístia, mikrodetailmi a samostatnou prednou vrstvou lístia.
- [x] Hráč môže vojsť do kríka; kríky a paprade už neblokujú pohyb.
- [x] Pri vstupe do kríka sa postava čiastočne stratí za lístím; pri prikrčení je výraznejšie skrytá, predná vrstva lístia sa vykreslí nad postavou.
- [x] Zvýšená hustota kríkov na trávnatých a lesných plochách; paprade zostávajú slabším krytím.
- [x] Krytie je silné v strede kríka, slabne pri okraji a nemení sluch ani čuch zvierat; šprint znižuje účinnosť skrývania.
- [x] Regresný test pokrýva silné krytie v kríku, rozdiel státie/čupenie/šprint, slabšie krytie paprade a nulový efekt mimo porastu.
- [ ] Fyzický Android test: vstúpiť do kríka, zostať stáť, čupnúť, vyjsť a overiť čitateľnosť postavy, prekrytie lístím, kolízie a FPS.
- Poznámka: izolované v Engine Labe; hlavná survival scéna sa nemení.

## Taktické skrývanie, odhodený kameň a opotrebovanie terénu — Engine Lab (2026-12-18)
- [x] Vegetácia (kríky, paprade, trstina) poskytuje odstupňované krytie; prikrčenie ho zosilňuje a šprint oslabuje. Krytie skracuje iba dosah zraku, nie sluchu ani čuchu.
- [x] Hodený kameň má krátku letovú animáciu, dopad vytvorí samostatnú zvukovú udalosť a vlk ju môže preveriť bez znalosti polohy hráča; ten istý dopad neresetuje časovač vyšetrovania.
- [x] Opakovaný pohyb vytvára obmedzené a pomaly sa obnovujúce stopy vychodenia na tráve, lese, hline a piesku; šprint opotrebúva terén rýchlejšie, prikrčenie pomalšie.
- [x] Regresné testy pokrývajú krytie, jednorazovú reakciu vlka na návnadu a limity opotrebovania.
- [ ] Fyzický Android test: skrytie v kríkoch pri státí/prikrčení, hodenie kameňa počas pozorovania vlkom, správanie vlka po dopade, čitateľnosť vychodených chodníkov a FPS.
- Poznámka: iba Engine Lab prototyp; hlavná survival scéna nemení správanie ani renderer.

## Počasie a vietor — Engine Lab prototyp (2026-12-18)
- [x] Prepínač JASNO / DAŽĎ / HMLA v karte Zvieratá; vizuál dažďa tvorí šikmé Canvas čiary, hmla jemné viacvrstvové závoje a dážď scénu mierne stmaví.
- [x] Dážď urýchľuje starnutie existujúcich aj nových zvieracích a ľudských stôp (2,1× pri plnej intenzite), znižuje dosah čuchu o 40 % a sluchu o 22 %.
- [x] Hmla znižuje dosah zraku zvierat o 48 %; základné nastavenia zmyslov zostávajú nezmenené.
- [x] Zdieľaný smer vetra sa zobrazuje pohybom stromov, paliem, kríkov, papradí, trstiny a tráv; animácia používa deterministický čas a amplitúdu podľa druhu vegetácie.
- [x] Environmentálne efekty sú renderované nad osvetlením; v suchom počasí sa existujúce AI a stopovanie nemenia.
- [x] Automatické CI: **423/423 testov**, Node.js 24 (run `50266152219`); produkčný build a GitHub Pages deploy úspešné (run `50266152196`).
- [x] Terén už používa `TerrainChunkCache`, ktorý predkresľuje statické chunky do `OffscreenCanvas` (s HTMLCanvas fallbackom); duplicitná terénna cache sa nepridávala.
- [ ] Fyzický Android test: prepínanie počasia, čitateľnosť dažďa/hmly, rýchlosť miznutia stôp, reakcie zvierat na skrátené zmysly, smer a intenzita kývania vegetácie, FPS/batéria.
- Poznámka: iba Engine Lab prototyp; hlavná survival scéna zatiaľ nemení správanie ani renderer.

## Ekosystém zvierat — Engine Lab prototyp (2026-12-18)
- [x] Vlk pri súbežnom náleze uprednostňuje čerstvé srnčie stopy/pach pred hráčskou stopou; po prečítaní odtlačku eviduje jeho ID v `visitedTracks` a pokračuje iba na novšie stopy.
- [x] Srnka po zachytení hrozby na 1 sekundu stuhne v stave ALERT so zdvihnutou hlavou a chvostom; až potom prejde do FLEE.
- [x] Srnky v krátkom dosahu preberajú ALERT/FLEE; vlky preberajú spoločný CHASE cieľ a držia ho bez resetovania pathfindingu.
- [x] Opravené zdieľanie ALERT v stáde: časovač sa kopíruje výhradne pri prechode do nového stavu; ani zmena cieľa hrozby neobnoví odpočet. Regresný test pokrýva nezmenený ALERT, zmenu cieľa aj prechod do FLEE s vlastnou únikovou trasou.
- [x] Vlk po strate priameho zraku uchová `lastKnownPos`, dôjde na dostupné miesto pri poslednom cieli a 2,6 s prehľadáva okolie; zatvorené dvere ho navedú na prístupový bod z jeho strany.
- [x] Vlk sa vyhýba ohnisku, drží sa približne 2,8 jednotky od stredu a krúži po okraji svetla; vizuálny vrčivý výraz používa otvorenú papuľu.
- [x] Stamina vlka sa míňa pri dlhom CHASE, rýchlosť postupne klesá a vyčerpanie ho prepne do SEARCH s krátkou obnovou.
- [x] Canvas2D rozlišuje PATROL, TRACK, ALERT, CHASE a FLEE čitateľnou pózou bez debug textu.
- [x] Automatické CI: **421/421 testov**, Node.js 24 (run `50264736977`).
- [ ] Fyzický Android test správania, animácií, ohňa, dverí, stáda/svorky a únavy vlka.
- Poznámka: ide o prototyp v Engine Labe; integrácia do hlavnej survival scény ešte nie je potvrdená.

## Stealth a interakcie hráča — prototyp v Engine Labe (2026-12-18)
- [x] Hráč zanecháva vlastné ľudské stopy (päta, klenba, predná časť chodidla a päť prstov); ľavá/pravá noha sa strieda a zrkadlí. Chôdza/šprint majú čitateľné odtlačky, prikrčenie silu 0,2 a životnosť 5 s namiesto 18 s.
- [x] Vlk samostatne vyhľadáva čerstvé hráčove stopy a po strate priameho zraku ich vie sledovať cez existujúci pathfinding; jelenie stopy zostali samostatným zdrojom.
- [x] Hluk hráča: chôdza 0,28, šprint 0,95, prikrčenie 0,015; pod hráčom sa zobrazuje izometrický priesvitný kruh. Existujúca percepcia tlmí zvuk za stenami a zatvorenými dverami.
- [x] Kontextové tlačidlo funguje pre dvere, stromy, kríky, naplavené drevo a ohnisko; zber má krátku animáciu ruky. Nástroje sa prepínajú mobilným tlačidlom TOOL alebo Q; sekera útočí, baterka svieti v noci, obväz zastaví krvácanie.
- [x] Vlk vie zraniť hráča; krvácanie postupne znižuje HP a zvyšuje dosah čuchu vlka. Nízke HP vykresľuje krvavú škvrnu a krívanie; stamina sa míňa pri šprinte, po vyčerpaní sa hráč predkloní a spomalí; batoh vizuálne mení objem podľa nákladu.
- [x] Automatické CI: 410/410 testov, Node.js 24 (run `50259895315`).
- [ ] Fyzický Android test: viditeľnosť a zánik stôp, sledovanie hráča vlkom po úteku za prekážku, veľkosť hlukového kruhu, zber/animácia, dvere, baterka v noci, zranenie/obväz a vyčerpanie staminy.
- Poznámka: ide o hrateľný prototyp v Engine Labe; integrácia do hlavnej survival scény ešte nie je potvrdená.

## Integrácia používateľovho WolfRig do herného renderera (2026-12-17)
- [x] `src/archipelago/render/WolfRig.js` nahradený používateľom dodaným objektom `WolfRig` vrátane jeho anatómie, troch farebných paliet, chôdze/behu, idle dýchania, uší, chvosta a útočného postoja.
- [x] `Canvas2DRenderer.drawWolf` odovzdáva screen-space uhol odvodený z AI smeru/rýchlosti, animationTime, zoom, stav AI a farebnú paletu; renderer zachováva existujúci svetový anchor.
- [x] Ostatné druhy, AI, pathfinding, kolízie a stopy nemeníme.
- [x] Regresné testy kontrolujú reálne volanie dodaného objektu, osem smerových indexov, gait, chase postoj a nezmeneného jeleňa.
- [ ] CI a Pages deploy pre tento commit; následne používateľské vizuálne potvrdenie na Androide. Toto je integrácia používateľovho modelu, nie potvrdenie jeho finálneho vizuálu v hernej scéne.

## Vizuál zvierat — Masterpiece Wolf (2026-12-17)
- [x] Nahradený predchádzajúci jednoduchý procedurálny vzhľad novým vrstveným anatomickým modelom: pretiahnutý hrudník, zúžený pás, svalnaté stehná, oddelené horné/dolné segmenty končatín, kĺby, labky s prstami, objemný nízko nesený chvost a samostatné masy lebky/papuľy.
- [x] Osem smerov má vlastné proporčné korekcie a foreshortening; hlava, trup a končatiny sa projekčne prispôsobujú smeru bez rotovania jednej plochej siluety.
- [x] Materiál má viacstupňové gradienty, tmavý saddle/chrbtovú srsť, svetlejšie boky a hrudník, smerové guard-hair ťahy, lícne/chest locks, ostré tmavé obrysy a dvojitý kontaktný tieň.
- [x] Jemný gait, zdvih labiek, dýchanie a pohyb chvosta používajú existujúci animationTime a rýchlosť agenta; AI, pathfinding, kolízie, hitboxy a stopy sa nemenia.
- [x] Testy rozšírené o minimálny počet vrstiev, materiálové gradienty, anatomické krivky, osem smerov a zmenu pózy pri chôdzi.
- [ ] CI a Pages deploy pre tento commit; následne fyzické vizuálne potvrdenie na Android tablete pri bežnom zoome a všetkých ôsmich smeroch. Toto ešte nie je používateľom schválený finálny asset.

# Archipelago Survival — pracovný plán

## Vizuál zvierat — anatomický vlk v Engine Labe (2026-12-17)

- [x] Odstránené vykreslenie vlka ako jedného SVG profilu otáčaného cez `CanvasRenderingContext2D.rotate`; Engine Lab už tento bitmapový asset nenačítava.
- [x] Pridaný `src/archipelago/render/WolfRig.js`: vrstvený Canvas2D vektorový model s oddeleným chvostom, trupom, krkom, hlavou a štyrmi samostatne pózovanými končatinami; osem smerových profilov upravuje pomer dĺžky a šírky a projekciu anatomických častí.
- [x] `AiSystem` udržiava `animationTime`; pohybová fáza sa odvodzuje od rýchlosti agenta, takže renderer nemení svetovú pozíciu ani AI.
- [x] Testy prepisujú staré očakávania rotovaného SVG: overujú vektorové vrstvy, osem odlišných smerových projekcií, zmenu pózy pri chôdzi a zachovanie jeleňového placeholdera.
- [ ] CI a produkčné Pages nasadenie pre nový rig potvrdiť podľa workflow; fyzické vizuálne potvrdenie používateľom na Androide/tablete čaká.
- [ ] Po vizuálnom schválení dopracovať realistickejšiu kĺbovú mechaniku labiek, idle/chôdza/beh a potom útok; zatiaľ nejde o hotovú animačnú sadu.

Posledná kontrola: 2026-12-18  
Zdroj pravdy: tento plán určuje stav a ďalší krok; `GAME_DESIGN_DOCUMENT.md` uchováva úplnú víziu a pravidlá dizajnu. Git história je záznam zmien, nie náhrada plánu.

## AKTÍVNY ZÁVÄZNÝ PLÁN — OPRAVA MEDZIER M1 → M2 (2026-12-16)

**Toto je aktuálny zdroj ďalšieho postupu.** Staršie historické poznámky nižšie sa zachovávajú, ale ich staré „najbližšie kroky“ a číslovanie M2 sa považujú za superseded týmto plánom. Nezačíname nové M3 systémy, kým M1 a M2 nie sú uzavreté.

### Aktuálny stav
- [x] Engine Lab: cutaway je explicitný stav geometrie dielu (`piece.cutaway`), nie odvodenie z globálnej priehľadnosti Canvasu; steny a dvere dostávajú samostatný parameter pre skrátenú geometriu.
- [x] Engine Lab: za budovou sa selektívne skrývajú iba strešné/horné diely, ktorých izometrická projekcia prekrýva hráča; vzdialené časti budovy zostávajú viditeľné. Počet skrytých dielov je v diagnostike. Automatický test používa konkrétnu pozíciu hráča a kontroluje skryté aj ponechané diely.
- [x] Engine Lab: prvá geometrická detekcia hráča za budovou v izometrickom priestore (projekcia U=X−Y, hĺbka V=X+Y); výsledok sa odovzdáva do X-ray aktualizácie a diagnostiky. Zatiaľ ide o prototyp pre jednu pevnú izometrickú kameru a jednu testovaciu budovu.
- [x] Engine Lab: testovacie scenáre budovy používajú celočíselné súradnice ostrovných dlaždíc a vyhľadávajú pevninu na správnej strane budovy; pri neplatnej oblasti zobrazia jasnú diagnostiku.
- [x] Engine Lab screenshot QA: test schodiska už nepredpokladá pevnú dĺžku 500 ms; počas držania joysticku čaká na skutočný stav Floor 1 / WZ 68 px (limit 2 s), aby rozdiely v plánovaní snímok CI nespôsobovali falošné zlyhania. Aktuálny screenshot workflow `50004475686` prešiel.
- [ ] Ak schodisko ani po dosiahnutí limitu nedosiahne WZ 68 px, diagnostika určí, či ide o blokujúcu kolíziu alebo chybu pohybu; samotné čakanie nie je dôkazom opravy kolízií.
- [x] Engine Lab: rozšírený regresný test kolízií na celý vonkajší obvod vily — každá vonkajšia stena aj okno sa skúša z oboch strán proti kompletnému collision gridu, nie izolovane. Commit `733f32e9`; čaká na CI.
- [x] Engine Lab: doplnený test všetkých štyroch vonkajších rohov — diagonálny vstup cez spoj dvoch stien sa skúša s kompletnou kolíznou mriežkou. Commit `74b7d721`; čaká na CI.
- [x] Engine Lab: pridaný test vnútorných priečok na prízemí aj prvom poschodí; každá testovaná priečka sa preveruje z oboch strán s kompletnou kolíznou mriežkou. M1 CI prešlo na commite `3099465e`; screenshot workflow ešte beží.
- [ ] Engine Lab: opravený zdrojový pohybový kolízny krok — `moveWithSliding` teraz prechádza pohyb po krátkych krokoch, aby rýchly pohyb nepreskočil tenkú stenu; doplnený test tunelovania a zachovania kĺzania pozdĺž steny. Commity `fca42208`, `1699c6f9`; čaká na CI.
- M1: **čiastočne implementované, nie uzavreté**. Automatické testy pokrývajú veľa základných ciest; fyzické Android overenie a viacero požiadaviek finálneho dizajnu chýbajú.
- M2: **čiastočne implementované, nie uzavreté**. Stavanie, truhlica, plť, kotvenie a rozšírenie existujú; skutočná slučka súostrovia a viacero cieľových funkcií chýbajú.
- M3.1 `senses.js`: užitočný technický základ, ale živá fauna/AI je pozastavená do uzavretia M1/M2.
- Android akceptácia: používateľ testuje fyzicky na Androide; žiadna položka sa neoznačí ako Android overená bez jeho potvrdenia.
- `planandroid.md` bol zosúladený s aktuálnym M1 obsahom: doplnený piaty slot, swipe-up použitie a testy jaskyne, mapovej fľaše a kufra. Všetky body zostávajú nezaškrtnuté do fyzického Android testu.

## ZÁVÄZNÝ CELOHERNÝ 2.5D VIZUÁLNY ŠTANDARD — 2026-12-16

- Kompletné pravidlá pre mapy, terén, biomy, vegetáciu, suroviny, predmety, stavby, postavy, zvieratá, plavidlá, svetlo, asset pipeline a mobilné vykresľovanie sú v [VISUAL_ART_STANDARD.md](VISUAL_ART_STANDARD.md).
- Toto je cieľový štandard, nie tvrdenie, že súčasná grafika ho už spĺňa. Súčasný svet a assety potrebujú systematický audit; nedostatky sa budú evidovať a riešiť po prioritách M1/M2.
- Pôvodné zmrazenie stavebného systému bolo zrušené používateľovou výslovnou špecifikáciou z 2026-12-16. Nový mobilný Build Mode je teraz schválený rozsah a nahrádza staré ovládanie, umiestňovanie a katalóg. Existujúce Save/Load dáta, dvere, truhlice, plť a kolízie musia zostať kompatibilné.
- Žiadny Android test sa nesmie žiadať pre neimplementovanú funkciu. Pred testovacou požiadavkou overiť aktuálny kód a uviesť presný rozsah implementácie.
- Vizuálne zmeny musia prejsť cyklom TEST → SCREENSHOT → OPRAVA → SCREENSHOT; screenshot samostatného assetu nestačí, kontroluje sa aj v hernej scéne a pri bežnom zoome.

### M2.1 — nový mobilný Build Mode (schválený 2026-12-16)

**Záväzný návrh používateľa:** po otvorení stavby skryť bojový HUD, akčné tlačidlá a hotbar; vpravo hore zobraziť HOTOVO; odpojiť kameru od hráča; voľne ju posúvať ťahom/ľavým joystickom v kruhovom dosahu 12 dlaždíc; pinch + tlačidlá +/-; spodný katalóg kategórií Základňa/Prežitie/Plť & Loď/Mini-šablóny; karty s izometrickým náhľadom a farebnou cenou; klik na mapu iba presúva ghost; stavba sa vykoná až zeleným POSTAVIŤ; rotácia po 90°; výber existujúceho dielu na vylepšenie alebo rozobratie s 50 % refundom; priesvitné steny/strechy pri vstupe do interiéru.

**Implementačný stav na main:**
- [x] Nový src/ui/buildUI.js pre kategórie a karty; nové rozloženie spodného katalógu v index.html a style.css.
- [x] V Build Mode sa skryje klasický HUD/hotbar/bojové tlačidlá; zostane joystick kamery, HOTOVO a +/-.
- [x] Kamera používa samostatný state.cameraTarget; drag a joystick ju posúvajú, hranica je 12 dlaždíc od hráča; pinch a +/- menia zoom.
- [x] Klik na mapu presúva ghost; drag posúva kameru a nikdy priamo nestavia; zrušený pointer gesture nevykoná výber.
- [x] src/engine/iso.js má spätnú projekciu fromScreen() a ghost footprint primitive; renderer kreslí celý footprint šablóny a hráča na správnej pozícii voľnej kamery.
- [x] src/systems/building.js má katalóg, validáciu, náklady z batohu aj truhlíc, rotovateľné šablóny, umiestnenie a 50 % rozobratie/vylepšenie.
- [x] Implementované karty existujúcich funkčných dielov: podlaha, stena, dvere, strecha, truhlica (v Základni aj Prežití), ohnisko, krabia pasca, plť 2×2. Okno a samostatné brvno plte sú vypnuté placeholdery.
- [x] Mini-šablóny: Chatrč 2×2 (45 dreva), Táborový kútik (9 dreva + 1 ohnisko), Plť 2×2 (1 vyrobená plť); plť sa pri ďalšom umiestnení prichytí k okraju existujúcej plte.
- [~] Okno, sušiak, zberač vody, posteľ, samostatné brvno plte, kormidlo, plachta a samostatná kotva sú zatiaľ viditeľné ako vypnuté karty ČOSKORO; recepty, stavebné dáta a ich gameplay funkcie ešte neexistujú. Samostatná kotva zatiaľ nie je stavebný diel, pretože kotvenie už funguje ako funkcia plte.
- [x] Ukladanie využíva existujúce schémy stavieb/plte; nové šablóny vytvárajú existujúce typy objektov a nevyžadujú migráciu uložených svetov.
- [x] Headless Chromium screenshoty Build Mode v portrait aj landscape vytvorené a vizuálne skontrolované; report pre obe rozlíšenia má errors []. Katalóg je kompaktný (~150 px) a akcie sú samostatne nad panelom.
- [x] M1 CI: 177 testov, 177 úspešných, 0 zlyhaní (commit d5fa5c74).
- [x] GitHub Pages deployment úspešný (commit d5fa5c74).
- [x] Dodatočná geometrická kontrola prešla: panel končí pri spodnom okraji, joystick aj akčný pás zostávajú nad panelom bez prekrytia (screenshot run 49892731170, artifact island-survival-screenshots-79).
- [ ] Fyzické Android overenie používateľom; headless Chromium nie je náhrada skutočného dotykového zariadenia.
- [x] Engine Lab prototyp X-ray: kamera-side steny sa skracujú iba v aktuálnej miestnosti; steny susedných miestností zostávajú nepriehľadné. Regresný test prešiel v M1 CI. Ide o overený prototyp logiky, nie ešte o integráciu do hlavného herného rendereru (commit `3c32f151`).

**Dotknuté moduly:** src/systems/building.js, src/ui/buildUI.js, src/engine/iso.js, src/engine/renderer.js, src/main.js, index.html, style.css, scripts/capture-screenshots.mjs, tests/m1-core.test.js.

### Vizuálny blok 1 — oceán a pobrežná pena (2026-12-16)

- [x] Renderer dostal viacvrstvový radiálny farebný prechod oceánu namiesto jednej plochej farby; M1 core CI úspešné (run `49884413092`, Node.js 24).
- [x] Doplnená jemná statická textúra vodnej hladiny a tenké prerušované penové odlesky na hranách piesočných dlaždíc susediacich s vodou; syntax a celý automatický test job prešli.
- [x] Zmena je výhradne vykresľovacia: nemení `islandGen.js`, `landKeys`, kolízie, pohyb, zdroje, landmarky ani stavebnú logiku.
- [ ] Vizuálne porovnať pred/po screenshot v skutočnej hernej scéne pri bežnom zoome; skontrolovať všetky štyri orientácie pobrežnej hrany a výkon na Androide. Screenshot zatiaľ nebol vytvorený, preto sa vzhľad nepovažuje za schválený.
- Zdroj: `src/engine/renderer.js`; commit kódu `079223e650a72b211e28ab6e2604410a51017dfa`.

### Audit vizuálneho základu — prvý prechod (2026-12-16)

Toto je kontrola existujúcej implementácie podľa kódu na `main`, nie tvrdenie o Android vizuálnom teste. Stavebný systém nebol menený.

**Zistený aktuálny stav — mapa a terén**
- **Izometrická projekcia — implementovaná:** `src/engine/iso.js` používa dlaždicu 64×32 px a projekciu `screenX=(x-y)×32`, `screenY=(x+y)×16`, teda konzistentný pomer 2:1.
- **Tvar ostrova — čiastočne implementovaný:** `src/world/islandGen.js` vytvára ostrov z eliptickej hranice s lokálnym náhodným šumom. Výsledok je deterministický, ale stále ide o dlaždicovú masku; prirodzené zátoky, polostrovy a organické pobrežné detaily nie sú samostatným terénnym systémom.
- **Typy povrchov — čiastočne implementované:** generátor rozlišuje iba trávu, piesok a skalu. Renderer používa pre každý typ niekoľko farebných paliet a drobné procedurálne značky. Chýbajú samostatné materiálové prechody, hlina, štrk, mokrý terén a bohatšia variácia povrchov.
- **Výšková geometria — neimplementovaná v kontrolovaných moduloch:** dlaždice nemajú výškovú vrstvu ani skutočné svahy/útesy s bočnými stenami; súčasné kamenné plochy sú farebný typ povrchu, nie výšková geológia.
- **Voda a pobrežie — čiastočne implementované:** renderer vypĺňa pozadie jednou farbou vody a ostrov vzniká vynechaním dlaždíc mimo masky. V tomto základe nie je samostatná hĺbková mapa, pobrežná pena, plytčina ani prechod pod vodou.
- **Vegetácia — čiastočne implementovaná:** v generátore sa objavujú zberateľné zdroje a renderer kreslí niektoré objekty priamo cez Canvas. Z kontrolovaných častí nevyplýva plnohodnotná vrstva rozmanitých stromov, paliem, kríkov a rastlín s vlastnými variantmi a hĺbkovým správaním.
- **Objekty a landmarky — čiastočne implementované:** zdroje a landmarky majú vlastné procedurálne kreslenie a zdieľaný kontakt so zemou. Základ však používa množstvo ručne kreslených primitívnych tvarov v jednom rendereri; nejde ešte o jednotnú modulárnu knižnicu assetov.
- **Renderovanie — čiastočne implementované:** existuje viewport culling, zoom transformácia, nočné stmavenie a izometrické depth porovnávanie. Treba ešte overiť a postupne zjednotiť hĺbkové vrstvy všetkých typov objektov, výškové úrovne a náklady pri hustejšom svete.

**Poradie ďalšej práce na vzhľade mapy**
1. Zachovať aktuálnu 2:1 projekciu a herné kolízie; najskôr pripraviť vizuálny návrh pobrežia a povrchov bez zmeny hernej priechodnosti.
2. Oddeliť vizuálny terén od dát dlaždíc/kolízií tak, aby dekoratívne prechody nemenili pohyb ani zber.
3. Navrhnúť vrstvy vody: otvorené more, plytčina, pobrežný okraj a prechod na piesok; najskôr statický vizuálny základ, potom animácie.
4. Rozšíriť materiály terénu a prirodzené prechody medzi nimi; zachovať deterministickosť seedu.
5. Až následne pridať výškové stupne, útesy, svahy a cesty s oddelenou navigačnou/kolíznou reprezentáciou.
6. Potom rozšíriť vegetáciu a environmentálne objekty a skontrolovať ich mierku a depth sorting v celej scéne.

**Dôkazy a obmedzenia**
- Kontrolované zdrojové súbory: `src/engine/iso.js`, `src/engine/renderer.js`, `src/world/islandGen.js`, `src/engine/camera.js`, `src/engine/lighting.js`.
- Tento audit je statická kontrola zdrojového kódu. Nebol vykonaný screenshotový test ani fyzický Android test; žiadna vizuálna položka sa preto neoznačuje ako Android overená.
- Nasledujúci implementačný blok musí začať reprodukovateľným screenshotom aktuálneho sveta pri bežnom zoome a následným návrhom zmien; bez dostupného screenshotu sa nesmie tvrdiť, že vizuálny výsledok bol skontrolovaný.
- **Historická poznámka — superseded:** stavebný systém bol v čase tohto auditu zmrazený; používateľ ho 2026-12-16 výslovne odomkol a schválil nový mobilný Build Mode v sekcii M2.1 vyššie.

### PRIORITA 0 — M1 uzavretie: štartovací ostrov a základné prežitie

**M1-A — Android baseline a regresie**
- [ ] Používateľ otestuje novú hru od štartu po plť v portrait aj landscape.
- [ ] Overiť joystick, pohyb, kolízie, hranice ostrova, interakcie, inventár a zatváranie všetkých okien.
- [ ] Overiť autosave, reload, úplné zatvorenie/obnovenie prehliadača a stav tutoriálu.
- [ ] Overiť nočné osvetlenie, pauzu pri skrytí aplikácie a návrat bez preskočenia herného času.
- [ ] Zaznamenať konkrétne Android chyby; opravovať iba reprodukované problémy.

### M1-B — prvá funkčná verzia ohniska (2026-12-17)
- [~] Vyrobené ohnisko sa dá položiť na súš; po položení poskytuje lokálne teplo podľa vzdialenosti hráča (plný účinok pri ohnisku, plynulý pokles do 5,5 dlaždice).
- [x] Teplotná simulácia prijíma voliteľný zdroj tepla; bez ohniska zachováva pôvodné správanie a neplatné hodnoty sú bezpečne ohraničené.
- [x] V noci sa okolo položeného ohniska vykresľuje lokálna teplá svetelná aura; denné vykresľovanie zostáva bez dodatočného svetelného gradientu.
- [x] Pridané samostatné regresné testy vzdialenosti, ignorovania iných objektov, bezpečných vstupov a reakcie teploty.
- [x] Palivo a životný cyklus ohniska: 1 drevo = 180 s, 1 naplavené drevo = 120 s, zásoba najviac 600 s; oheň horí iba pri palive, možno ho zapáliť/uhasiť a pri minutí paliva sa sám vypne. Uhasenie zachová zvyšné palivo.
- [x] Varenie krabieho mäsa: 24 s aktívneho horenia, pri zhasnutí sa čas pozastaví; hotové pečené mäso zostáva v ohnisku, ak je batoh plný. Pečené mäso obnoví 28 bodov hladu, surové 18.
- [x] Save v12 ukladá palivo, stav ohňa a priebeh varenia; staré Save v11 migrujú existujúce ohniská na zapálený oheň s 180 s paliva. Regresné testy: **394/394 úspešných** (run `50184765545`, Node.js 24); GitHub Pages deploy úspešný (run `50184765537`, commit `dbcea9b`).
- [~] Mobilný panel ohniska a celý dotykový tok sú implementované; fyzické Android overenie ovládania, dosahu tepla a Save/Load ešte čaká.

**M1-B — úvodná slučka a nástroje**

Posledný implementačný blok: kamenná sekera rúbe stromy a získava 2 drevá. Štartovací generátor teraz garantuje 3 kusy dreva do 4,5 dlaždice a 2 kamene do 6 dlaždíc od spawn bodu, aby výroba prvej sekery nezávisela od náhodného rozloženia. Regresné testy kontrolujú drevo na 6 seedoch, kamene na 100 seedoch a dostatočný súhrnný rozpočet dreva/kameňa/vlákna pre celý prvý crafting reťazec na 100 seedoch. CI: **133/133 úspešných**, 0 zlyhaní (run `49831161574`, Node.js 24). Android runtime potvrdenie čaká.
- [x] Generátor garantuje 3 drevá do 4,5 dlaždice a 2 kamene do 6 dlaždíc od spawn bodu; regresné testy pokrývajú 6 a 100 seedov. CI: 132/132 úspešných; fyzické Android overenie zostáva otvorené.
- [x] Automatický test overuje, že 100 seedov má dosť dreva, kameňa a vlákna na sekeru, oštep, ohnisko a plť; vláknový rozpočet zahŕňa odmeny vraku a opusteného tábora.
- [~] Pridané lokálne meranie aktívneho času a časov míľnikov (sekera, oštep, ohnisko, vyrobenie plte a spustenie plte); zobrazuje sa iba v debug paneli a ukladá sa do save v11. Opravené aj číslovanie kroku, ak hráč vyrobí neskorší recept predchádzajúcemu cieľu. CI: 151/151 úspešných. Zatiaľ bez nameraných herných dát; po reálnom hraní vyhodnotiť cieľ 2–3 minúty pre úvod a 5–8 minút po plť.
- [ ] Vyhodnotiť namerané časy na Androide a podľa nich upraviť ekonomiku; nevyvažovať podľa odhadu.
- [~] Kamenná sekera má prvú reálnu funkciu: rúbanie generovaných stromov; bez sekery sa strom nedá vyťažiť, po vyrúbaní dá 2 drevá a zdroj sa označí ako vyťažený. Renderer a kontextová akcia sú doplnené; CI 126/126. Android vizuál/ovládanie čaká. Trvanlivosť nástroja je odložená do samostatného systému durability, aby sme teraz nezavádzali čiastočné ukladanie opotrebenia.
- [ ] Oštep ponechať ako vyrobiteľný predmet, ale jeho bojové použitie je podľa schváleného poradia M3.4; nesmie sa tváriť ako funkčná zbraň pred bojovým systémom.
- [ ] Overiť, že krabia pasca, návnada, čas čakania, vyzdvihnutie a plný inventár fungujú aj v reálnom Android hraní.

**M1-C — ostrovný obsah**
- [~] Jaskynný vchod s vlastným vizuálom a jednorazovou odmenou; zatiaľ ide o prieskum pri vstupe, nie samostatnú podzemnú mapu.
- [~] Fľaša s mapou nastaví trvalú mapovú stopu a zobrazí orientačný marker skrytej skrýše.
- [~] Kufor poskytuje jednorazovú korisť; pri plnom batohu zostane dostupný.
- [~] Nové objavy sú prepojené s deterministickým generovaním, rendererom a Save/Load.
- [~] Automatické testy pokrývajú rozmiestnenie, odmeny, plný batoh a mapovú stopu; fyzická Android kontrola ešte čaká.
- [x] Regresný test kontroluje kompletných 7 landmarkov na 100 seedoch, ich umiestnenie na súši a minimálny odstup 4 dlaždice; Android vizuálna kontrola zostáva otvorená.

**M1-D — mobilný HUD**

- [x] Opravené prepínanie tlačidla stavby: SVG ikona zostáva zachovaná, stav otvorené/zatvorené sa synchronizuje cez triedu a `aria-pressed`; regresný test pokrýva oba stavy.
- [~] Crafting oddelený od inventára do samostatnej dotykovej obrazovky s kategóriami Nástroje/Zbrane/Prežitie/Plavidlá, dostupnými receptami navrchu a farebným stavom surovín; Android rozloženie čaká na fyzické overenie.
- [~] Mapa prepracovaná do námorného atlasového štýlu s farebne odlíšeným terénom, pobrežnou linkou, hĺbkovými kružnicami a jasnejšími značkami; Android čitateľnosť čaká na overenie.
- [x] Teplota sa v Dynamic Pill zobrazuje v °C. Ide o zobrazenie existujúcej normalizovanej tepelnej hodnoty cez mapovanie do rozsahu −5 až 35 °C; plnohodnotný systém okolitej teploty a počasia zatiaľ nie je implementovaný.
- [x] Opravené blokovanie herného vstupu pri otvorenom craftingu, mape a radiálnom menu; predtým tieto panely neboli súčasťou `uiOpen`, takže joystick mohol hráča posúvať pod prekrytým panelom. Escape zatvára crafting aj radiálne menu. CI Node.js 24: **159/159 testov úspešných** (run `49867176976`, Node.js 24).

- [~] Hotbar rozšírený zo 4 na 5 slotov; staršie štvorslotové uloženia sa doplnia prázdnym piatym slotom.
- [~] Swipe-up na slote používa podporované jedlo (kokos/krabie mäso), aktualizuje inventár a ukladá stav; CI 128/128; Android overenie čaká.
- [ ] Overiť minimálne dotykové plochy, landscape/portrait, bezpečné okraje a prekrytie joystickom.
- [ ] Overiť, že kontextové tlačidlo a inventár nepokrývajú hotbar ani ovládanie.
- [~] Prvá vizuálna úprava zberateľných surovín: jednotný mäkký tieň a jemný svetlý okraj pod drevom, kameňmi, kokosmi a vláknom; zachováva existujúce tvary a nezasahuje do zberu. Android čitateľnosť ešte čaká. Ďalší krok: zjednotiť podklad a siluety landmarkov.
- [x] Zjednotený spoločný renderer kontaktu so zemou pre landmarky aj zberateľné suroviny: rovnaký mäkký tieň, svetlý okraj a drobné terénne body; zachované odlišné rozmery, siluety a hitboxy. Regresný test kontroluje geometriu a materiálové farby.
- [~] Nočná čitateľnosť objavených landmarkov: po nočnom stmavení sa kreslí veľmi jemný teplý obrys podkladu; skryté landmarky sa naďalej nevykresľujú. Automatické CI čaká, vizuálna kontrola na Androide čaká.
- [~] Pinch zoom: spevnené spracovanie dotykov ignoruje tretí prst a canvas blokuje systémové gestá. Renderer aplikuje zoom iba na herný svet, nočné stmavenie zostáva v súradniciach obrazovky a culling terénu, zdrojov, položených predmetov, stavieb aj landmarkov rešpektuje viewport podľa zoomu. Nočné obrysy landmarkov sa kreslia v rovnakej zoom transformácii. Opravené aj orezávanie značky mapovej fľaše. Automatické testy viewport bounds a načítania renderer modulu; Android overenie čaká.
- [ ] Sound radar sa zatiaľ neimplementuje ako izolovaná dekorácia: jeho podkladové zvukové udalosti a Web Audio patria do M4.4. V M1 sa overí iba existujúci FOV a stealth UI; sound radar zostáva plánovanou funkciou M4.4.


- [x] Android HUD oprava: štyri potreby majú samostatné textové názvy, živé percentá (teplota v °C), čitateľné vodorovné indikátory a oddelené oblasti pre moodles. Automatické overenie: kontrola syntaxe a regresné testy projektu; fyzické Android rozloženie čaká.

**M1 akceptácia**
- [ ] Automatické testy prejdú.
- [ ] Čistý štart a celá úvodná slučka prejdú.
- [ ] Používateľ potvrdí Android ovládanie, vizuál, Save/Load a návrat do hry.
- [ ] Až potom označiť M1 ako uzavretý.

### PRIORITA 1 — M2 uzavretie: základňa a skutočné súostrovie

Kanonické číslovanie M2 sa obnovuje podľa schváleného dizajnu. Predchádzajúce označenia rozšírenia plte/kotvenia/obdĺžnikového trupu boli implementačné podúlohy, nie náhrada obsahu M2.4–M2.6.

**M2.1 — stavanie a Offset Ghost**
- [~] Zachovať existujúce podlahy, steny, dvere, strechy, rotáciu, validáciu, kolízie, otváranie dverí, strešné fade a Save; čaká Android overenie.
- [ ] Upraviť Ghost na cieľový Offset Ghost približne 2 dlaždice pred hráčom.
- [ ] Umožniť pohyb hráča počas polohovania; oddeliť pohyb hráča od potvrdenia/rotácie stavebného dielu.
- [ ] Zachovať dosah hráča, kontrolu terénu, materiálov, kolízií a červený/zelený náhľad.
- [x] In-Place Upgrade drevených podláh a stien: podlaha 4 kamene, stena 3 kamene + 1 drevo; zachovanie ID/pozície/rotácie, dosah, ochrana pred opakovaním, vizuálne odlíšenie a Save/Load v10. Dodatočne odmieta neplatné súradnice a poškodené úrovne bez spotreby surovín; regresné testy doplnené. Android kontrola čaká.
- [ ] Drag-to-build rady je sekundárna úloha až po stabilnom Offset Ghost a upgrade.

**M2.2 — truhlice a skladovanie**
- [~] Existujúca truhlica, limit 30, presun 1 kusu a hromadný presun; automatické testy existujú, Android overenie čaká.
- [ ] Android otestovať vloženie/vybratie, čiastočný hromadný presun, kapacitu, hmotnosť, zatvorenie okna a zachovanie obsahu po Save/Load.
- [ ] Overiť, že plná truhlica ani preťažený batoh nestratia predmety.
- [ ] Ďalšie typy úložísk nepridávať, kým základná truhlica nie je spoľahlivá.

**M2.3 — plť Tier 1 a základňa pri vode**
- [~] Existuje plť 2×2, nastupovanie/vystupovanie, pádlovanie, kolízie, pobrežné kĺzanie, kotvenie a upgrade 3×3; čaká Android overenie.
- [ ] Android otestovať celý cyklus: postaviť → nastúpiť → pádlovať → pristáť → vystúpiť → zakotviť/odkotviť → uložiť/načítať.
- [ ] Implementovať vlečnú/zbernú sieť Tier 1 a jej cyklus: pripojenie, zber pri plavbe, kapacita, vyzdvihnutie úlovku.
- [ ] Implementovať poškodenie trupu s čitateľným stavom, dôvodom poškodenia a opravou za suroviny.
- [ ] Udržať kotvu, rozmery 2×2/3×3 a stav plte v Save/Load.

**M2.4 — Ring 1 a príliv/odliv**
- [ ] Zaviesť deterministické generovanie viacerých ostrovov Ring 1; každý ostrov musí mať seed, ID, biome, pobrežie a dostupné zdroje.
- [ ] Doplniť minimálne tematické typy ostrovov: džungľa, útesy a mangrovy; nie iba farebné varianty jedného ostrova.
- [ ] Implementovať navigáciu/plavbu medzi ostrovmi a návrat na už objavený ostrov.
- [ ] Ukladať objavené ostrovy, ich seed a zmeny sveta bez duplikácie koristi.
- [ ] Implementovať príliv/odliv podľa herného času: zmena každých 12 herných hodín, rozsah 1 dlaždica podľa dizajnu.
- [ ] Príliv musí ovplyvniť pobrežnú priechodnosť, odkryté mušle/kraby/debny a pravidlá stavby v zaplaviteľnej zóne.
- [ ] Overiť, že plť a hráč sa pri zmene hladiny nezaseknú ani nestratia.

**M2.5 — hlavné menu a správa uložených svetov**
- [ ] Vytvoriť živú scénu hlavného menu s ostrovom na pozadí.
- [ ] Doplniť Pokračovať, Nová hra, Co-op vstupnú obrazovku a Nastavenia (co-op môže byť zatiaľ uzamknutý/placeholder obrazovky bez sieťovej implementácie).
- [ ] Implementovať 3 nezávislé save sloty; prepínanie nesmie prepísať iný svet.
- [ ] Doplniť JSON export a import s validáciou schémy, verzie, veľkosti a bezpečnou migráciou.
- [ ] Otestovať poškodený/neplatný JSON, staršie save verzie, prázdny slot, plný slot a obnovu zálohy.
- [ ] Zachovať existujúce single-save dáta migráciou do prvého slotu; nič automaticky nemaž.

**M2.6 — Tier 2 plachetnica/katamarán 3×4**
- [~] Obdĺžnikový pôdorys a rozmery 3×4 sú technicky podporené; nie je to hotová plachetnica.
- [ ] Doplniť reťazec surovín: tvrdé drevo, kovové klince a plachtovina/koža podľa dizajnu.
- [ ] Doplniť skutočný upgrade existujúcej plte na 3×4 bez resetovania jej identity, inventára a stavu.
- [ ] Implementovať plachtu a ovládanie závislé od smeru/sily vetra.
- [ ] Doplniť plaváky, kormidlo, kotvu, zberač dažďa, sušič rýb a držiak harpúny ako funkčné moduly.
- [ ] Overiť 12-bunkový vodný pôdorys, kolízie, nastupovanie/vystupovanie, uloženie a vykreslenie na okraji viewportu.
- [ ] Tier 2 nesmie byť dostupný skôr, než sú splnené materiálové a Ring 1 predpoklady.

**M2 akceptácia**
- [ ] Android: postaviť základňu a bezpečne použiť truhlicu.
- [ ] Android: postaviť/rozšíriť plť, nastúpiť, plaviť sa, kotviť, pristáť a vystúpiť.
- [ ] Android: navštíviť Ring 1 ostrov a bezpečne sa vrátiť.
- [ ] Android: prežiť zmenu prílivu/odlivu bez zaseknutia alebo straty predmetov.
- [ ] Android: overiť save sloty a JSON zálohu/obnovu.
- [ ] Android: otestovať Tier 2 plachetnicu a jej moduly.
- [ ] Až po CI a fyzickom Android potvrdení uzavrieť M2.

### PRIORITA 2 — až po uzavretí M1 a M2
- [ ] Obnoviť M3.1: živé deterministické zvieracie entity a AI využívajúce existujúci `src/systems/senses.js`.
- [ ] Potom pokračovať M3.2–M3.4: fauna, lov, spracovanie, batohy, zranenia, liečba, traits a skilly.
- [ ] M4.4: procedurálne Web Audio a vizuálny sound radar napojený na reálne herné zvukové udalosti.
- [ ] M4 a ďalšie míľniky realizovať podľa závislostí v `GAME_DESIGN_DOCUMENT.md`; co-op zostáva až po stabilnom singleplayeri.

### Kritické pravidlá plánovania
- [ ] Nezačínať M3/M4, kým nie sú uzavreté M1 a M2, okrem opráv existujúcich základov a výslovne schválených výnimiek.
- [ ] `[x]` len pre implementáciu s automatickým overením; `[~]` implementované bez Android potvrdenia; `[ ]` chýbajúce.
- [ ] Každý implementačný blok aktualizuje `plan.md` aj `planandroid.md`.
- [ ] Android checklist odškrtáva používateľ až po fyzickom teste.
- [ ] Pred kódom skontrolovať závislosti a celé dotknuté moduly; po zmene testy → commit do main → CI → Pages.
- [ ] Pri každom kroku zachovať staré save dáta a pridať migráciu/regresné testy.
- [ ] Po dvoch neúspešných cielených opravách zvoliť bezpečný fallback, nie nekonečný opravný cyklus.

---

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
- Aktuálne UI má 5-slotový Smart Hotbar; staršie štvorslotové uloženia sa bezpečne migrujú a podporované jedlo sa používa swipe-up gestom alebo tlačidlom. Android ergonómia ešte čaká na fyzické potvrdenie.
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
- [x] Inventár s počiatočným hmotnostným limitom 16 kg; validácia ID, množstva, kapacity a atomické odoberanie surovín.
- [~] Základné recepty: kamenná sekera, kamenný oštep, ohnisko, plť 2×2 a krabia pasca; po výrobe sa predmet automaticky vyberie, pascu možno umiestniť na pobrežnú dlaždicu a obslúžiť kontextovou akciou. Umiestnenie má regresné testy; Android runtime ešte čaká.
- [x] Základné survival hodnoty HP, hlad, smäd a teplota; zatiaľ iba jednoduché pasívne znižovanie potrieb.
- [~] Orientačné body štartovacieho ostrova: pobrežný vrak, vyhliadka, opustený tábor a skrýša odhalená až po objavení vyhliadky; odmeny sú jednorazové a čakajú na Android runtime overenie.
- [x] Herný čas 10/10 minút a základný prechod deň/noc.
- [x] Nočná maska/lokálne osvetlenie hráča; samostatná FOV geometrická funkcia s testami. FOV nie je napojené na AI ani entity.
- [x] Mobilné vstupy: pointer capture, sprint pri dvojitom ťuknutí a podržaní, stealth prepínač a úskok s cooldownom.
- [~] Päť slotov hotbaru má priame priradenie z inventára cez Slot 1–5; priradenie sa ukladá a podporované jedlo sa používa tlačidlom alebo swipe-up gestom. Android dotykové overenie ešte čaká; sekera a oštep zatiaľ nemajú ťažobné/bojové akcie.
- [x] One-Tap inventár – základ: rozdelenie Okolie/Batoh 50/50, karty, presun jedným ťuknutím, zobrať užitočné a položiť jeden kus na zem.
- [x] Voľné predmety sa vykreslia vo svete a ukladajú sa. Ohnisko sa umiestňuje na súši a plť sa spúšťa na vodu pri brehu; oba typy majú samostatné vykreslenie a Save v5.
- [x] Save v5 s migráciou Save v1–v4, normalizáciou poškodených dát, položených predmetov, postupu tutoriálu a hotbaru.
- [x] Autosave každých 15 sekúnd, pri skrytí stránky a pri pagehide.
- [x] GitHub Actions používa Node.js 24; automatické testy a GitHub Pages deployment sú nakonfigurované.

## Implementované, ale vyžaduje overenie alebo dokončenie
- [~] Úvodný tutoriál: sekera → oštep → ohnisko → plť; postup sa ukladá v Save v3. Po plti končí úvodná fáza, nie bojová imunita (nepriatelia ešte neexistujú). Oštep je vyrobiteľný predmet bez bojového systému. Plť váži 8 kg; umiestnenie a plavba patria do M2. Android hranie ešte nebolo overené.
- [~] Pohyb, kolízie, hranice ostrova a blokovanie vody: logické testy existujú, fyzický Android test chýba.
- [~] Dotykový joystick, sprint, stealth, úskok a 5-slotový HUD: runtime/ergonómia na Androide neoverené.
- [~] One-Tap inventár: základný tok je implementovaný; Android dotyk, orientácia a reálna použiteľnosť neoverené.
- [~] Nočné osvetlenie: automatické/logické overenie existuje, vizuálny výsledok na Androide neoverený.
- [~] Save/load: automatické testy existujú; treba potvrdiť obnovenie po reload a úplnom zatvorení prehliadača.
- [~] Inventárne karty majú tematické ikony a kontextové akcie (zjesť kokos / priradiť do hotbaru / položiť); finálne vlastné ilustrácie a trvanlivosť potravín čakajú na príslušné potravinové systémy.
- [x] Otvorený inventár aj debug panel blokujú joystick, klávesnicu, šprint a úskok; herný čas a potreby pokračujú. Rozbehnutý úskok sa pri otvorení UI okamžite zruší.
- [~] Portrétne rozloženie HUD-u a inventára upravené v M1.4; čaká na opakované Android overenie.
- [~] Pauza pri skrytí stránky je implementovaná a automaticky pokrytá nepriamymi lifecycle hookmi; fyzické prepnutie aplikácie na Android zariadení ešte treba overiť.
- [x] Kontextové tlačidlo v M1 prepína „ZOBRAŤ“/„HĽADAŤ“ podľa najbližšieho predmetu; zber podporuje prírodné zdroje aj položené predmety. Ostatné kontexty (zbrane, kormidlo, potápanie) čakajú na príslušné systémy.
- [~] Hotbar má päť priraditeľných a ukladateľných slotov; staršie štvorslotové uloženia migrujú a podporované jedlo sa používa swipe-up alebo tlačidlom. Sekera a oštep sú zatiaľ iba vybaviteľné položky bez bojových/ťažobných akcií.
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
- Mobilné UX: moodles len pri probléme, Dynamic Pill s dňom/časom a zobrazením teploty v °C, aktuálny 5-slotový Smart Hotbar, vizuálny zvukový radar (plán M4), voliteľná haptika, samostatná obrazovka craftingu, Offset Ghost a tlačidlo skrytia HUD.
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

## História starších GitHub revízií (historický záznam)
- M1.2 implementácia: `96b786eb8640b9f0c35b27f52cb04c0e36dbecb6`; opravené očakávanie testu: `ce45bbc56570b6e739dbb35859764bc49a3d5270`.
- CI na revízii `ce45bbc56570b6e739dbb35859764bc49a3d5270`: success, 62/62 testov (run `49717486367`).
- GitHub Pages deploy na rovnakej revízii: success (run `49717486426`).
- Save v4 zachováva priradenie hotbaru a migruje staršie Save v1–v3.
- Fyzické Android overenie inventára, hotbaru, orientácie a Save/Load ešte nie je potvrdené.
- Hra: https://nosayy.github.io/Island-Survival-Coop/

- M1.4 opravy: debug crafting obchádza limit nosnosti iba v režime `?debug=1`; normálny crafting zachováva 16 kg limit. Portrait HUD/inventár majú samostatné responzívne rozloženie; Android vizuálne potvrdenie ešte čaká.
- Posledný M1.4 commit: `00583465b108e58ed0d6412fb09b989245d7a5c9`.
- CI na M1.4: success, 64/64 testov (run `49719392723`).
- GitHub Pages deploy na M1.4: success (run `49719392686`).
- Hra: https://nosayy.github.io/Island-Survival-Coop/

- Pôvodný hotfix hotbar/umiestňovania: priame tlačidlá Slot 1–4 odstránili závislosť od výberu prekrytého hotbaru; tento historický štvorslotový stav bol neskôr rozšírený na päť slotov. Ohnisko sa ukladá na súš a plť na vodu pri brehu. Save v5 uchováva umiestnené objekty a migruje v1–v4.
- Automatické overenie hotfixu: CI success, 68/68 testov (run `49719972023`, commit `26f61a7292fce8012655f68b932672ca448afcef`).
- Android runtime overenie priameho priradenia slotov a umiestňovania ešte čaká; plť zatiaľ nie je pohyblivým plavidlom, to je M2.3.

## Najbližší konkrétny krok

**Aktuálny krok po dokumentačnom audite:** používateľ vykoná fyzický Android akceptačný test aktuálnej verzie v portrait a landscape. Priorita: spustenie, pohyb, HUD, stavba otvor/zatvor, samostatný crafting, mapa, teplota °C, inventár, hotbar, tutoriál, landmarky a Save/Load. Zistené chyby sa zapíšu do `planandroid.md` a opravia podľa reprodukovateľnosti; M2/M3 nové systémy sa zatiaľ nezačínajú.


### M1-C — nové štartovacie objavy (implementačný blok)
- [~] Deterministický vchod do jaskyne s vlastným vizuálom a jednorazovou zásobou kameňa/vlákna.
- [~] Fľaša s mapou; prečítanie nastaví trvalý príznak mapovej stopy bez spotreby miesta v batohu.
- [~] Zabudnutý kufor s jednorazovou zásobou; pri plnom batohu zostane korisť dostupná.
- [x] Nové typy landmarkov sú zahrnuté do validácie ID pri Save/Load.
- [x] Automatické testy doplnené pre deterministické rozmiestnenie, odmeny, plný batoh a mapovú stopu.
- [x] Výber kontextového cieľa uprednostňuje najbližší nepreskúmaný landmark; už preskúmaný bod tak neblokuje dostupnú korisť vedľa neho. Regresný test pokrýva aj fallback, keď sú všetky blízke body dokončené.
- Android vizuálna a dotyková kontrola zostáva otvorená; M1-C sa nepovažuje za fyzicky potvrdený.


## Android konkurenčný audit — nový záväzný UX/art smer
- Výskum hier, porovnávacia matica a zoznam medzier: [ANDROID_SURVIVAL_RESEARCH.md](https://github.com/nosayy/Island-Survival-Coop/blob/main/ANDROID_SURVIVAL_RESEARCH.md).
- [x] Výskum Android survival hier a definovanie jednotného izometrického art smeru.
- [x] Zjednotenie dokumentácie s aktuálnym päťslotovým hotbarom a jeho migráciou.
- [~] CSS Android UX pass: hlavné akčné tlačidlo 84 px, hotbar sloty minimálne 48 px, väčšie dotykové ciele pre menu/akcie. CI a reálne Android rozloženie treba ešte potvrdiť.
- [ ] Po používateľskom teste upraviť rozmery/rozloženie podľa skutočných prekrytí na mobile aj tablete.
- Záväzné pravidlo: každá nová funkcia musí mať izometrický world-space vizuál, rovnakú materiálovú a svetelnú logiku, minimálne 48×48 px/dp dotykový cieľ, landscape/portrait/tablet layout a test Save/Load, ak mení stav sveta.


### M1-D visual consistency — first renderer pass
- [~] Terrain now uses deterministic biome palettes, subtle directional light, edge shading and coordinate-seeded micro-details instead of flat repeated tile fills.
- [~] Starter axe-harvestable trees now use an isometric flattened canopy, layered leaf lighting, trunk shading and a consistent ground shadow.
- [x] Added deterministic palette tests for grass/sand/rock and coordinate stability.
- [ ] Android visual review still required: verify the terrain does not look like a visible grid, tree scale is readable, and details do not clutter the starter island.
- Next visual pass: unify landmarks and resource sprites with the same ground-shadow, material-lighting and silhouette rules; do not redesign gameplay or alter object hitboxes in this pass.


- [~] Druhý renderer pass: jednotný mäkký kontaktový tieň pre všetky zberateľné zdroje; drevo, kameň a kokos majú materiálové gradienty a jemné svetelné hrany. Android vizuál a čitateľnosť ešte čakajú.


### M1-D — portrait HUD stabilizácia (2026-12-16)
- [x] Horný stavový panel používa na portrait mobile pevné šesťstĺpcové rozloženie; čas zaberá dve bunky a počasie/tlačidlá samostatné bunky.
- [x] Ukazovatele potrieb a debug ovládanie sú posunuté pod horný panel, aby sa neprekrývali s jeho zalomením.
- [x] Pridané úzke pravidlá pre displeje do 360 px.
- Automatické overenie: čaká na CI aktuálneho commitu.
- Android vizuálna a dotyková akceptácia: čaká na fyzický test používateľa.


### M1-D — landscape HUD pre nízke displeje (2026-12-16)
- [x] Pridané samostatné rozloženie pre landscape viewporty s výškou do 500 px a šírkou do 900 px.
- [x] Zmenšené joystick/akčné ovládače bez zníženia dotykovej plochy pod 48 px pre malé tlačidlá.
- [x] Päťslotový hotbar má v tomto režime pevné sloty 48×48 px a zostáva oddelený od ovládacích tlačidiel.
- [x] Skryté duplicitné tlačidlo použitia predmetu a správa, ktoré sa v nízkom landscape prekrývali s ovládaním; swipe-up použitie hotbaru zostáva dostupné.
- [x] Pridaný extra kompaktný variant pre výšku do 380 px.
- Automatické overenie: čaká na CI aktuálneho commitu.
- Android portrait/landscape akceptácia: čaká na fyzický test.


### M1-D — kontextové tlačidlo na malých displejoch (2026-12-16)
- [x] Kontextová akcia má zalamovaný text, pevné centrovanie a čitateľné riadkovanie; dlhé názvy akcií nepretečú mimo kruhového tlačidla.
- [x] Pravé ovládacie tlačidlá sa pri zúženom displeji nezmenšujú pod určené rozmery a neodtláčajú sa mimo viewport.
- [x] Zachované samostatné rozloženie landscape pri výške do 500 px.
- Automatické overenie: čaká na CI aktuálneho commitu.
- Android dotyková a vizuálna akceptácia: čaká na fyzický test.


### M1-D — dotykové ovládanie a viacdotykové udalosti (2026-12-16)
- [x] Kontextová akcia a úskok prijímajú len jeden aktívny pointer; sekundárny prst nemôže predčasne uvoľniť držané tlačidlo.
- [x] Uvoľnenie spracuje iba pointer, ktorý tlačidlo stlačil; ošetrené pointerup, pointercancel aj lostpointercapture.
- [x] Pri strate fokusu okna sa držané akcie bezpečne resetujú.
- [x] Pridaná vizuálna odozva stlačenia a klávesnicový focus outline.
- [x] Pridaný automatický test pre sekundárny pointer, nesprávne uvoľnenie a reset.
- Automatické overenie: čaká na CI aktuálneho commitu.
- Android akceptácia: čaká na fyzický test.


### M1-D — voliteľné skrytie herného HUD (2026-12-16)
- [x] Pridané samostatné tlačidlo HUD s minimálnou dotykovou plochou 48 px a bezpečným odsadením od okrajov.
- [x] Skrytie odstráni stavový panel, potreby, hotbar, mobilné ovládanie a pomocné panely; herný svet zostáva viditeľný.
- [x] Tlačidlo na obnovenie HUD zostáva stále viditeľné a aktualizuje prístupné aria-label/aria-pressed atribúty.
- [x] Pridaný automatický test skrytia, obnovenia a prístupného stavu.
- Automatické overenie: čaká na CI aktuálneho commitu.
- Android vizuálna a dotyková akceptácia: čaká na fyzický test.


### M1-D — bezpečné skrytie HUD počas režimu stavby (2026-12-16)
- [x] Skrytie HUD už neschováva aktívny panel stavby; hráč môže stavbu dokončiť alebo režim bezpečne ukončiť.
- [x] Debug panel a jeho ovládanie zostávajú prístupné aj pri skrytom HUD.
- [x] Oprava nemení stav režimu stavby ani pohybové zámky; upravené sú len pravidlá viditeľnosti HUD.
- Automatické overenie CSS/runtime: čaká na CI aktuálneho commitu.
- Android akceptácia: čaká na fyzický test.


### M1-D — pozícia tlačidla HUD (2026-12-16)
- [x] Tlačidlo HUD je presunuté pod horný stavový panel, aby neprekrývalo čas, počasie ani horné akcie.
- [x] V nízkom landscape má samostatnú pozíciu pod horným riadkom; zachováva 44 px minimálny cieľ.
- Automatické overenie: čaká na CI aktuálneho commitu.
- Android vizuálna kontrola: čaká na fyzický test.


### M1-D — podmienené survival Moodles (2026-12-16)
- [x] Pridané nenápadné stavové upozornenia iba pri nízkom zdraví, hlade, smäde alebo kritickej teplote; pri normálnych hodnotách sa nezobrazujú.
- [x] Upozornenia používajú iba existujúce survival hodnoty; nepridávajú neexistujúce stavy zranenia ani otravy.
- [x] Pridané automatické testy prahov, chýbajúcich hodnôt a teplotných extrémov.
- [x] Rozloženie upravené pre portrait/landscape a upozornenia sa skryjú spolu s HUD.
- [x] DOM prvky Moodles sa obnovujú iba pri zmene aktívnych upozornení, nie pri každom render frame; CI 140/140.
- Automatické CI overenie: **140/140 testov úspešných**, 0 zlyhaní (Node.js 24, run `49841432428`).
- Android vizuálna kontrola: čaká na fyzický test.


### M1-D — kruhové survival ukazovatele (2026-12-16)
- [x] Štyri horizontálne progress bary nahradené kompaktnými kruhovými ukazovateľmi HP, hladu, smädu a teploty.
- [x] Každý ukazovateľ má vlastnú farbu, normalizovanú hodnotu 0–100 a zachovanú natívnu sémantiku progressbar.
- [x] Popisy sú priradené k príslušným ovládacím prvkom; rozloženie portrait/landscape upravené pre kruhový rozmer.
- Automatické CI overenie: **140/140 testov úspešných**, 0 zlyhaní, Node.js 24 (run `49841937411`). GitHub Pages deployment následne úspešný (run `49841983957`, commit `137c74a` obsahuje kruhové ukazovatele).
- Android vizuálna a dotyková akceptácia: čaká na fyzický test.


### M1-D — Dynamic Pill a mapa ostrova (2026-12-16)
- [x] Horný samostatný stavový pás zjednotený do Dynamic Pill s herným dňom/časom a teplotou zobrazenou v °C (prepočítanou z existujúcej tepelnej hodnoty 0–100).
- [x] Odstránený statický text počasia „JASNO“; reálny systém počasia/vetra zatiaľ neexistuje, preto sa nevykresľujú vymyslené údaje.
- [x] Dynamic Pill otvára/zatvára prehľadovú mapu ostrova; mapa kreslí terén, hráčovu aktuálnu polohu a iba objavené landmarky.
- [x] Mapová stopa z fľaše sa zobrazuje v informačnom texte mapy; zatiaľ nejde o navigačnú trasu ani odkrytie neobjavených landmarkov.
- [x] Mapa má dotykové zatvorenie, prístupné aria-expanded a klávesu Escape; doplnené automatické testy kreslenia a markerov.
- [x] Portrait rozloženie upravené, aby sa Dynamic Pill neprekrýval s potrebami, Moodles ani debug tlačidlom.
- Automatické CI overenie: **141/141 testov úspešných**, 0 zlyhaní, Node.js 24 (run `49842736298`). Pages deploy na tomto pokuse zlyhal pri načítaní metadata artefaktu; ďalší deploy workflow bol spustený a čaká na výsledok.
- Android vizuálna a dotyková akceptácia: čaká na fyzický test.


### M1-D — živá poloha na otvorenej mape (2026-12-16)
- [x] Mapa sa počas otvorenia obnovuje každých 150 ms, takže značka hráča nezostane stáť na starej pozícii pri pohybe.
- [x] Po objavení nového landmarku sa mapa obnoví okamžite, bez čakania na ďalší interval.
- [x] Automatický test overuje, že značka hráča zmení polohu po zmene súradníc.
- Automatické CI overenie: **141/141 testov úspešných**, 0 zlyhaní, Node.js 24 (run `49843151141`, kód `c6914b6`). Pages deploy pre tento kód bol prerušený novším commitom; nasadenie aktuálneho `main` čaká na workflow `49843196244`.
- Android kontrola plynulosti a spotreby batérie pri otvorenej mape: čaká na fyzický test.


### M1-D — mapová stopa k skrytej skrýši (2026-12-16)
- [x] Po prečítaní mapovej fľaše sa na mape zobrazí samostatný prerušovaný orientačný kruh na polohe skrytej skrýše.
- [x] Kým skrýša nie je objavená, kruh neprezrádza jej vizuálny model ani odmenu; po objavení ho nahradí bežný marker objaveného landmarku.
- [x] Text mapy vysvetľuje, že stopa označuje polohu skrytej zásobnej skrýše.
- [x] Automatický test overuje zobrazenie stopy, jej súradnice a odstránenie po objavení skrýše.
- Automatické CI overenie: čaká na aktuálny workflow Node.js 24.
- Android kontrola čitateľnosti a pochopenia mapovej stopy: čaká na fyzický test.


### M1-D — mapa: legenda mapovej indície
- [x] Legenda mapy rozlišuje hráča, objavené miesta a prerušovanú stopu skrytej skrýše.
- [x] Legenda stopy sa zobrazuje iba po získaní mapovej indície a zmizne po objavení skrýše; text mapy zodpovedá aktuálnemu stavu.
- [x] Zavrieť mapu možno dotykovým cieľom 44×44 px; automatický test kontroluje vykreslenie a zánik prerušovanej stopy po objavení skrýše.
- [ ] Android overenie čitateľnosti legendy a dotykového cieľa zostáva otvorené.


### M2.1 — Offset Ghost stavebného režimu
- [x] Pri otvorení režimu stavby sa náhľad dielu umiestni dve dlaždice pred hráča podľa jeho posledného smeru pohľadu; nulový smer má bezpečný predvolený smer.
- [x] Náhľad naďalej používa existujúcu validáciu terénu, dosahu, podkladu a materiálov; dotykom/ťuknutím na plátno ho možno presunúť na iné miesto.
- [x] Zachovaný je projektový zámer: hráč sa v režime stavby nepohybuje, pohyb kamery a plánovanie stavby ostávajú oddelené.
- [x] Pridané automatické testy smerov, predvoleného smeru a neplatného vstupu.
- [ ] Android akceptácia polohy ghostu, dosahu a dotykového presúvania zostáva otvorená.


### M2.1 — potvrdenie položenia stavebného dielu
- [x] Ťuknutie na mapu iba presunie náhľad; stavba sa nevykoná okamžite.
- [x] Samostatné tlačidlo POSTAVIŤ potvrdí položenie na aktuálnej pozícii náhľadu.
- [x] Tlačidlo je vypnuté pri neplatnom náhľade a po položení sa náhľad aj validácia obnovia.
- [x] Zachované sú serverovo nezávislé kontroly materiálov, dosahu, terénu a požadovanej podlahy.
- [ ] Android akceptácia veľkosti tlačidla, presunu náhľadu a potvrdenia zostáva otvorená.


### M2.1 — hromadné stavanie v rade
- [x] Pridaný ohraničený Bresenhamov výber radu (max. 12 dlaždíc) s testami súvislosti a limitu.
- [x] Režim Rad umožňuje potiahnuť po mape a zobraziť validáciu každého dielu.
- [x] Celý rad sa potvrdí jedným tlačidlom; tlačidlo je aktívne len keď sú všetky diely platné a súčet materiálov postačuje.
- [x] Renderer zobrazuje zelené/červené náhľady všetkých dielov radu.
- [ ] Android akceptácia presného ťahania, náhľadu a potvrdenia zostáva otvorená.


### M2.1 — materiálový vizuálny pass stavebných dielov
- [x] Podlahy majú hrúbku, bočné plochy, samostatné dosky, švy a viditeľné klince.
- [x] Steny majú nosné stĺpiky, spodný prah a vrstvené drevené dosky.
- [x] Dvere majú čitateľnú výplň, pántovú/otvorenú polohu a kľučku.
- [x] Strechy majú samostatné vrstvy a zostávajú priesvitné pri hráčovi pod strechou.
- [x] Vykresľovanie používa stabilné poradie vrstiev podlaha → stena/dvere → truhlica → strecha.
- [ ] Android vizuálna kontrola materiálov, mierky a prekrytia zostáva otvorená.


### M2.1 — spoločné hrany stien a dverí
- [x] Hrany konštrukcie majú kanonický izometrický identifikátor nezávislý od toho, ku ktorej susednej podlahe patria.
- [x] Validácia blokuje dvojité osadenie tej istej fyzickej hrany z opačných strán susedných dlaždíc.
- [x] Regresné testy overujú zhodu susedných hrán, rozdielne hrany a zachovanie materiálov pri neplatnom pokuse.
- [ ] Android kontrola napojenia stien a dverí v rohoch a medzi susednými podlahami zostáva otvorená.


### M2.1 — spevnenie podláh a stien (Android)
- [ ] Spevniť drevenú podlahu za 4 kamene bez zmeny ID, polohy a pôdorysu.
- [ ] Spevniť stenu za 3 kamene + 1 drevo.
- [ ] Overiť jasne odlišný sivý spevnený vzhľad.
- [ ] Opakované spevnenie nespotrebuje suroviny; dvere, strechy a truhlice sa nedajú spevniť.
- [ ] Po reload-e zostane úroveň spevnenia zachovaná.
\n\n### M1-B — časové meranie úvodnej slučky (Android)\n- [ ] Spustiť novú hru s `?debug=1` a nechať panel otvorený počas úvodnej fázy.\n- [ ] Zaznamenať čas výroby sekery, oštepu, ohniska a plte.\n- [ ] Zaznamenať čas spustenia plte pri brehu.\n- [ ] Overiť, že čas sa nezvyšuje pri skrytej/pozastavenej aplikácii a prežije Save/Load.\n- [ ] Poslať namerané časy; až potom upraviť náklady alebo dostupnosť surovín.\n

### M1-D — kompletný redizajn Android HUD (2026-12-16)
- [x] Odstránené vrstvené konfliktné HUD CSS predošlých iterácií; štýly sú zjednotené do jedného responzívneho systému.
- [x] Landscape používa kompaktnejšie rohové ovládanie a samostatný stredový hotbar; portrait má väčšie palcové ovládače a vertikálny pás survival kruhov.
- [x] Horné akcie sú ikonové tlačidlá Batoh/Stavba/Uložiť/Skryť HUD; Dynamic Pill zostáva samostatný v strede.
- [x] Doplnené štvrté pravé palcové tlačidlo Rýchle akcie s funkčným menu Batoh/Stavba/Mapa/Uložiť a Escape/outside-close.
- [x] Survival ukazovatele majú kruhové farebné prstence a krátke symboly; Moodles zostávajú podmienené varovaniami.
- [x] Zachovaný 5-slotový hotbar, swipe-up použitie a pôvodné herné vstupy; bez zmeny simulácie/save schémy.
- [ ] Fyzicky overiť Android portrait, landscape a tablet landscape; CSS layout nie je považovaný za potvrdený bez zariadenia.
- [x] Crafting má samostatnú obrazovku s kategóriami a dostupnosťou receptov; otvorenie craftingu už neotvára inventár ani nemení jeho stav.

- [x] Pôvodný HUD commit `c3ce9f3`: CI Node.js 24 — 156/156 testov; Pages úspešné.
- [x] Nadväzujúci crafting/mapa/farby/HUD stav `c3ccb67`: CI Node.js 24 — 158/158 testov úspešných (run `49865731035`); GitHub Pages deployment úspešný (run `49865731106`). Fyzické Android testy zostávajú otvorené.


### Predtestovacia oprava — spustenie novej hry (2026-12-16)
- [x] Do menu Rýchle akcie pridaná položka „Nová hra“.
- [x] Nová hra vyžaduje potvrdenie a jasne upozorní na vymazanie aktuálneho lokálneho uloženia.
- [x] Vymazanie save má bezpečné ošetrenie nedostupného úložiska; pri reštarte sa pagehide/visibility autosave nesmie pokúsiť obnoviť starý postup.
- [ ] Android: potvrdiť novú hru, odmietnuť potvrdenie a overiť štart v portrait/landscape.


### M1 — oprava rozlíšenia dreva a materiálov prvej plte (2026-12-16)
- [x] Prvá plť 2×2 sa vyrába z 5 naplavených driev, 3 lian a 4 vlákien; obyčajné drevo zostáva pre nástroje, oštep a ohnisko.
- [x] Generovanie ostrova garantuje štartovaciu zásobu naplaveného dreva na pláži a lian/vlákien na blízkom teréne; zdroje sú deterministické.
- [x] Tutoriál zobrazuje správne suroviny a hmotnosť plte.
- [x] Automatické testy kontrolujú dostupnosť surovín naprieč 100 seedmi a odmietnutie starej receptúry z obyčajného dreva.
- [ ] Android: overiť zber naplavenín na pláži, lian/vlákien v okolí a výrobu plte z nových surovín.


### M1 — zvýšenie počiatočnej nosnosti batohu (2026-12-16)
- [x] Základná kapacita inventára zvýšená z 8 kg na 16 kg.
- [x] HUD aj inventár zobrazujú správnu počiatočnú kapacitu 16 kg.
- [x] Staršie uložené hry s kapacitou 8 kg sa bezpečne povýšia na 16 kg; vyššie kapacity budúcich batohov sa zachovajú.
- [x] Tutoriál už nevyžaduje odkladanie výbavy kvôli výrobe 8 kg plte.
- [x] Automatické testy pokrývajú nosnosť nad pôvodných 8 kg a migráciu starého uloženia.
- [ ] Android: overiť zber, výrobu a ukladanie pri nosnosti 16 kg.


### M1-D — oprava prekrytia survival HUD (2026-12-16)
- [x] Opravené CSS rozloženie: názvy HP/HLAD/SMÄD/TEPLOTA sú v samostatnom druhom stĺpci, kruhové ukazovatele v prvom; pseudo-ikony už neprekrývajú textové štítky.
- [x] Moodles v landscape presunuté pod horný riadok potrieb, aby sa neprekrývali s kruhovými ukazovateľmi.
- [x] Pridaný regresný test CSS rozloženia survival HUD.
- [ ] Fyzicky overiť na Androide portrait aj landscape; používateľom hlásená chyba sa považuje za uzavretú až po jeho potvrdení.


### M2.1 — kompaktný stavebný panel (2026-12-16)
- [x] Panel je ukotvený pri pravom okraji namiesto centrovania cez výhľad; šírka je obmedzená na 250 px (230 px pri nízkej landscape výške).
- [x] Výber dielov a spodné ovládanie sú usporiadané do kompaktnej mriežky; panel má vlastné vertikálne posúvanie pri nízkej výške.
- [x] Priehľadnejšie pozadie a blur zachovávajú lepší prehľad o hernom svete.
- [x] Regresný CSS test overuje pozíciu, šírku a dostupnosť tlačidla POSTAVIŤ.
- [x] CI Node.js 24: **166/166 testov úspešných**, 0 zlyhaní (run `49877035457`).
- [ ] Fyzicky overiť na Androide v portrait aj landscape; správna viditeľnosť ghostu a miesta stavby ešte nie je potvrdená.


### M1-D — posúvanie a priblíženie mapy ostrova (2026-12-16)
- [x] Mapa podporuje potiahnutie prstom/myšou; pohyb sa prepočítava z CSS pixelov do interných súradníc canvasu.
- [x] Pridané ovládanie priblíženia +/− a Reset; zoom je ohraničený na 1,0× až 2,4×.
- [x] Posun mapy je ohraničený, aby sa mapa pri ťahaní nestratila mimo plochy.
- [x] Markery hráča, landmarkov a mapovej stopy používajú rovnaký posun a mierku.
- [x] Regresný test pokrýva posun, zoom a hraničné hodnoty.
- [x] CI Node.js 24: **168/168 testov úspešných**, 0 zlyhaní (run `49877890924`).
- [ ] Android overenie ťahania, zoomu a konfliktu s pohybom hráča zostáva otvorené.

### M2.1 — poradie vykresľovania izometrických stavieb (2026-12-16)
- [x] Poradie stavebných dielov sa určuje podľa projekčnej hĺbky `x + y` (screen Y), nie podľa samotného grid Y; vrstvy dielov na rovnakej bunke ostávajú v poradí podlaha → stena/dvere → truhlica → strecha.
- [x] Pridaný regresný test izometrického poradia.
- [x] Zahrnuté v CI Node.js 24: 168/168 úspešných (run `49877890924`).
- [ ] Vizuálne potvrdiť na Androide, že susedné podlahy, steny a rohy sa už neprekrývajú nesprávnym smerom; fyzická kontrola čaká.


### Debug režim — kompletné suroviny a nekonečný inventár (2026-12-16)
- [x] Debug balík teraz pridáva všetky zberateľné suroviny: drevo, kameň, kokos, vlákno, naplavené drevo, lianu a krabie mäso.
- [x] Pridaný prepínač Nekonečný inventár priamo do debug panelu; pri zapnutí zber ignoruje hmotnostný limit a HUD zobrazuje `∞`.
- [x] Vypnutie prepínača okamžite obnoví bežný limit 16 kg; už získané predmety sa nemažú.
- [x] Režim nekonečného inventára je iba runtime vlastnosť a neukladá sa do save; po reload-e sa vráti normálny limit.
- [x] Regresné testy overujú kompletný balík surovín, zapnutie/vypnutie limitu a neukladanie debug príznaku.
- [x] CI Node.js 24: **169/169 testov úspešných**, 0 zlyhaní (run `49878243140`).
- [ ] Android test debug pridávania a zberu nad 16 kg zostáva otvorený.

### Automatizované screenshoty — 2026-12-16

- [x] Pripravený Playwright skript na zachytenie hry v mobilných rozlíšeniach 834×375 a 375×812.
- [x] Pripravené zábery s debug panelom aj bez neho; screenshoty a JSON report sa ukladajú ako GitHub Actions artifact.
- [ ] Prvý beh automatizácie musí potvrdiť, že zábery vznikajú a prehliadač nehlási runtime chyby.
- [ ] Vizuálne hodnotenie hernej scény sa vykoná až po otvorení vytvorených obrázkov; headless Chromium emuluje rozmery/touch, nie skutočný Android GPU ani fyzické zariadenie.

- Prvý CI beh screenshotov (`49885080957`) zlyhal počas inštalácie Playwright/Chromium; zatiaľ nevznikli screenshoty. Inštalácia bola rozdelená na samostatné kroky a odstránené automatické doinštalovanie systémových balíkov, aby sa presne odhalil prípadný ďalší problém.


### Vizuálny blok 2 — oprava survival HUD v landscape (2026-12-16)

- [x] Automatické screenshoty prvýkrát úspešne vytvorené cez Playwright v pripravenom Chromium kontajneri; artifact run `49885513271`.
- [x] Pri kontrole landscape screenshotu potvrdené prekrývanie názvov a hodnôt potrieb. Príčina: desktop/landscape HUD používal príliš úzke kruhové stĺpce, pričom textové štítky pretekali do susedných položiek.
- [x] `style.css`: v landscape od šírky 601 px sú potreby v kompaktnej karte 2×2; názov/hodnota a horizontálny meter sú v samostatných riadkoch. Portrait pravidlá a herná logika sa nemenili.
- [ ] Nový screenshot po oprave ešte čaká na dokončenie Actions run `49886060941`; vizuálny výsledok sa nesmie označiť ako potvrdený, kým sa nový artifact neotvorí.
- Kódový commit: `ce0dd9e5af0b4091204caffe57a8e04a33dc57d1`. CI, deploy a screenshot run sa ešte vykonávajú.


### Vizuálna oprava portrait HUD — 2026-12-16

- [x] Stiahnutý a vizuálne skontrolovaný automatický artifact `island-survival-screenshots-10` (run `49886133438`): 4 zábery, landscape/portrait a debug/non-debug; report obsahuje 0 JavaScript/chybných konzolových hlásení.
- [x] Landscape potreby sú v karte 2×2; screenshot ukazuje, že karta neprekrýva horné ovládanie ani Dynamic Pill.
- [x] Odhalený tesný kontakt portrait karty potrieb s Dynamic Pill pri šírke 375 px. Oprava posúva kartu potrieb nižšie na `110px + safe-area` bez zásahu do hry alebo hernej logiky.
- [ ] Nový screenshot po portrait oprave vizuálne skontrolovať; neoznačiť za schválené, kým nový artifact nebude otvorený.
- Screenshot emulácie Chromium nie je fyzické Android potvrdenie.


### HUD a oceán — overenie screenshotov a oprava renderovania (2026-12-16)

- [x] Screenshotový beh `49886563675` úspešne vytvoril štyri obrázky; report uvádza 0 browser/JavaScript errors.
- [x] Portrait HUD vizuálne skontrolovaný: panel potrieb má odstup od Dynamic Pill.
- [x] Landscape HUD vizuálne skontrolovaný: potreby 2×2 v karte, horné ovládanie bez prekrytia.
- [x] Pri kontrole rendereru zistené, že `drawOceanBackground()` bolo definované, ale hlavný render stále kreslil plochú farbu. Opravené volanie gradientu.
- [x] Odstránená neukotvená screen-space vodná textúra; detaily vody sa vrátia až ako world-space prvky.
- [ ] Po commite `aa2f413` overiť M1 testy, deploy a nový screenshot. Vizuál pobrežia zostáva neoverený, pretože aktuálny screenshotový záber je z vnútrozemia.


### Oceán a pobrežná línia — druhý vizuálny prechod (2026-12-16)

- [x] Screenshoty z commitu `aa2f413` skontrolované v portrait aj landscape; oceánsky gradient je viditeľný na okrajoch ostrova, renderer bez JS chýb.
- [x] Pôvodný deploy pokus pre `aa2f413` zlyhal v kroku Deploy; následný deploy z novšieho commitu `a360db8` úspešne publikoval rovnaký herný kód plus dokumentáciu.
- [x] Pobrežná pena bola v automatickom zábere príliš nenápadná; mierne zvýšená priehľadnosť a šírka základnej linky aj odleskov. Bez zmeny kolízií, terénnej masky alebo hernej logiky.
- [ ] Po commite `1cc93d2` skontrolovať screenshoty a deployment; záber pobrežia treba vizuálne posúdiť, nie iba testovať konzolu.


### Vizuálny blok M2 — chatrč 2×2, prvý renderovací prechod (2026-12-16)

- [x] Stavebné steny už nie sú iba tenké hrany: vykresľujú sa ako zvislé drevené panely s doskami, rámom, priečnymi výstuhami a samostatným vzhľadom dverí.
- [x] Súvislé strešné diely sa zoskupujú podľa susedných buniek a kreslia sa ako jedna vyvýšená thatch/šindľová strecha s odkvapom, tieňom a vrstvami krytiny; strecha pri hráčovi zostáva priehľadná.
- [ ] Čaká automatické screenshotové overenie po commite; zatiaľ nejde o schválený finálny vizuál chatrče.
- [ ] Ďalší krok: overiť výsledok na reálnom screenshote chatrče 2×2, doladiť proporcie/prekrytie strechy a potom zjednotiť podlahu, rohy a detaily konštrukcie.
- Zmena: `src/engine/renderer.js`; commit `8e3e3f5616c563c36d786cfc49b5ae6806a6d5a7`.


### Vizuál chatrče — screenshot reálnej stavby
- [x] Rozšírený screenshotový scenár o skutočné postavenie šablóny Chatrč 2×2 v landscape aj portrait Chromium emulácii; scenár používa viditeľné debug pridanie materiálov a bežný Build Mode.
- [ ] Overiť, že automatický test prejde umiestnením chatrče a vytvorí oba obrázky; potom vizuálne skontrolovať samotnú stavbu, nie iba katalóg.
- Súbor: `scripts/capture-screenshots.mjs`; commit `342db9f`.

- [x] Opravené poradie screenshotového scenára: testovacie suroviny sa pridajú ešte pred Build Mode, pretože debug panel je počas stavby zámerne skrytý. Commit `b55e64c`.
- [ ] Čaká na dokončenie GitHub Actions screenshotového behu; až jeho report potvrdí, či sa podarilo postaviť a zachytiť chatrč.


## Zvuk a mobilná ergonómia — prvá implementačná vrstva (2026-12-16)
- [x] Potvrdené, že meta viewport už obsahuje `viewport-fit=cover`; atribút nebol duplikovaný.
- [x] Pridaná bezpečná plocha hry cez CSS safe-area insets a ochrana pred overscroll/pull-to-refresh/označovaním textu.
- [x] Vytvorený samostatný procedurálny Web Audio modul `src/audio/synth.js`; bez externých audio súborov.
- [x] Zvuk sa odomyká až po prvom dotyku a možno ho vypnúť tlačidlom ZVUK/MUTE; preferencia MUTE sa zachová lokálne.
- [x] Napojený jemný oceánsky šum podľa blízkosti vody, vietor a zvuky zberu dreva/kameňa, stavania a búrania.
- [ ] Praskanie ohňa čaká na skutočný stav zapálenia ohniska; súčasný objekt ohniska má iba statickú grafiku.
- [ ] Šuchot kríkov čaká na samostatnú detekciu pohybu cez vegetáciu.
- [ ] Vizuálne zásahové efekty, poškodenie nepriateľov, HP indikátory, zranenie/kamera shake, námraza, mokré stopy a brázda plte zostávajú v ďalšej vrstve.
- [ ] Interiérový X-ray potrebuje prepojiť otvorený vchod, konkrétnu miestnosť, predné/zadné steny a plynulú animáciu; existujúci renderer iba znižuje alpha strechy pri státí na základe a nesplní požadovaný vstup cez dvere.


## Interiérový X-ray — prvá implementačná vrstva (2026-12-16)
- [x] Predné/južné steny a dvere v blízkosti hráča pri otvorenom vstupe spriehľadnené na 25 %; zadné steny zostávajú nepriehľadné.
- [x] Strecha sa pri vstupe do prepojenej podlahovej miestnosti alebo pri približovaní k otvoreným dverám plynulo fade-uje až na alpha 0.
- [ ] Presné overenie viacerých miestností, otvorených/zatvorených dverí, rohov a strešných skupín v Chromium screenshotoch.
- [ ] Android kontrola plynulosti, viditeľnosti truhlíc/ohniska a správneho návratu strechy po odchode.
- Poznámka: X-ray je zatiaľ renderovacia vrstva; nezasahuje do kolízií, stavebných dát ani Debug panelu.


## Game feel — prvá vizuálna vrstva (2026-12-16)
- [x] Pri úspešnom zbere stromu/kameňa sa vykreslí krátky zásahový impulz, 7 častíc a kompaktný HP pás (aktuálne jednorazové zdroje majú po zásahu 0 HP).
- [x] Pri strate zdravia v existujúcom systéme potrieb sa aktivuje jemná červená okrajová odozva a kamera sa zatrasie približne 2–3 px.
- [x] Pri nízkej teplotnej hodnote sa zobrazí jemná modrá námrazová vigneta.
- [x] Mokré piesočné stopy pri brehu postupne miznú; plť pri pohybe vytvára rozširujúcu sa V-penovú brázdu.
- [ ] Zásahový systém zatiaľ nepodporuje viacúderové HP zdrojov ani nepriateľov; skutočné poškodenie objektov/nepriateľov vyžaduje samostatný combat/durability model.
- [ ] Overiť vizuál častíc, stopy, brázdy a okrajových efektov v portrait/landscape screenshotoch a na Androide.


## X-ray ghost efekt hráča za budovou — pokračovanie (2026-12-16)
- [x] Pri prekrytí hráča siluetou strechy sa vykreslí jemný lokálny halo/obrys iba okolo postavy; strecha a interiér zostávajú nepriehľadné.
- [x] X-ray interiéru zostáva oddelený od vonkajšieho ghost efektu.
- [ ] Overiť vizuálne pri všetkých orientáciách strechy a pri stenách bez strechy.
- [ ] Opraviť automatický screenshot scenár chatrče: cieľ sa vyberá skenovaním voľných pozícií, nie pevným klikom na obsadené miesto.


## X-ray ghost — lokálne prekrytie prednou stenou (2026-12-16)
- [x] Pridaná geometrická vzdialenosť bodu hráča od segmentu steny; mimo interiéru sa spriehľadní iba konkrétny predný panel, ktorý prekrýva postavu.
- [x] Vnútorný režim zostáva samostatný: pri hráčovi v miestnosti sa predné steny spriehľadnia na 25 %, zadné zostávajú nepriehľadné.
- [x] Zúžená vzdialenosť aktivácie strechy pri otvorených dverách z 2,5 na 1,35 dlaždice, aby sa interiér neodhaľoval pri obyčajnom obchádzaní stavby.
- [ ] Overiť všetky štyri strany, rotácie stien, dvere a viacero miestností na reálnych screenshotoch a Androide.
- Zmena: `src/engine/renderer.js`; kolízna a stavebná logika nedotknutá.


### Screenshot QA — skutočne postavená chatrč (2026-12-16)
- [x] Automatizácia najprv doplní materiály mimo Build Mode, vyberie voľnú plochu v blízkosti hráča a umiestni kompletnú šablónu 2×2.
- [x] Po umiestnení zavrie Build Mode a screenshot zachytí normálnu hernú scénu bez stavebného ghostu a katalógu; kamera sa vráti k hráčovi.
- [ ] Vizuálne skontrolovať novú gameplay snímku po dokončení workflow; predchádzajúci artifact 105 zobrazoval stav ešte v Build Mode a nebol vhodný na finálne posúdenie strechy ani X-ray.


### X-ray — exteriérová stena (2026-12-16)
- [x] Doplnená kontrola susednej svetovej bunky pre prednú stenu: avatar na dlaždici bezprostredne pred stenou spustí lokálne zosvetlenie/priehľadnosť aj vtedy, keď sa jeho projekčný stred netrafí do úzkeho pixelového prahu segmentu.
- [ ] Overiť screenshotom pri postavenej chatrči z exteriéru; interiér musí zostať skrytý.

- [x] Vizuálna kontrola artifactu 108: hut-landscape obsahuje reálne postavenú chatrč a bez chýb JS; screenshot však ešte prekrývala hláška o úspešnom umiestnení. Portrétna chatrč bola mimo záberu, preto sa odstránil zavádzajúci portrait hut scenár a krajinný záber čaká na 2,6 s po zatvorení Build Mode.


## Archipelago Engine — začatie vlastného jadra (2026-12-16)

- [x] Skontrolovaný aktuálny repozitár a závislosti: projekt používa natívne ES moduly bez externého runtime; existujúca hra má Canvas renderer a samostatné moduly izometrie/kamery/osvetlenia, ale `src/main.js` stále obsahuje veľkú časť orchestrace.
- [x] Pridaný záväzný návrh `ARCHIPELAGO_ENGINE_ARCHITECTURE.md`: modulové hranice, pravidlá závislostí, výkonové zásady, testovanie a migračná stratégia.
- [x] Prvé izolované jadro: `FixedStepClock` (pevný krok 1/60 s, limit catch-up), `GameLoop` (oddelený update/render a injektované plánovanie snímok), `EventBus` a projekcia 2:1 s výškovým offsetom.
- [x] Pridané samostatné Node testy `tests/archipelago-engine.test.js`; existujúca hra a jej Save/Load neboli zmenené.
- [ ] Overiť GitHub Actions po tomto commite; úspech CI sa zapíše až po výsledku.
- [ ] Nasleduje E2: kamera a minimálna testovacia scéna/chunky; renderer backend sa vyberie až po porovnávacom benchmarku na fyzickom Androide.
- [ ] Fyzický Android výkon ani dotykové správanie zatiaľ neboli testované.


## Archipelago Engine — E2 základ (2026-12-16)

- [x] Pridaná renderer-agnostická kamera `Camera2D`: world/screen transformácie, pan, zoom s ukotvením bodu pod prstom a viditeľné hranice sveta.
- [x] Pridané riedke úložisko `ChunkGrid`: záporné súradnice, world-to-chunk lookup, viditeľné chunky a padding.
- [x] Pridané samostatné testy kamery a chunk gridu.
- [ ] E2 stále nie je kompletné: chýba testovacia scéna, platform lifecycle adapter a vizuálny renderer.
- [ ] Overiť CI a browser screenshoty; fyzické Android testy čakajú na používateľa.


## Archipelago Engine — prvá testovacia scéna (2026-12-16)

- [x] Pridaná deterministická generácia testovacieho ostrova so seed, chunky, materiálmi a výškovými úrovňami.
- [x] Vizuálna a kolízna vrstva sú oddelené; voda je samostatne označená ako blokovaná.
- [x] Pridaný izolovaný Canvas 2D referenčný renderer pre engine lab; nejde o finálnu voľbu produkčného rendereru.
- [x] Pridaná stránka `/engine-lab.html` s kamerou, zoomom, dotykovým pan/ pinch ovládaním a základnými metrikami.
- [x] Pridané testy deterministickej mapy, materiálov, výšok a scény.
- [ ] Vizuálne screenshoty a Android touch/performance zatiaľ čakajú na CI a fyzické zariadenie.
- [ ] Nasleduje oprava/prípadné doplnenie testov podľa CI a porovnanie rendererov.


### Archipelago Engine E2.1 — výškové steny a úsporné prekresľovanie (2026-12-16)
- [x] Canvas baseline renderer kreslí bočné steny vyvýšených dlaždíc na odkrytých hranách; horná plocha a steny používajú rovnakú 2:1 geometriu.
- [x] Laboratórium odvodzuje odkryté hrany z výšky susedných dlaždíc; kolízna vrstva ostáva samostatná a nezmenená.
- [x] Render slučka prekresľuje scénu iba pri zmene alebo aktualizácii FPS štatistiky, nie pri každom frame; doplnený kolieskový zoom pre desktop testy.
- [x] Pridané headless testy geometrie výškových stien (rovina, dve odkryté hrany, sused bez výškového rozdielu).
- [ ] Screenshot laboratória po deployi skontrolovať na Androide; automatické screenshoty nie sú fyzický Android test.
- [ ] Následne zaviesť súvislé útesové hrany a svahy ako samostatnú geometriu, nie ako farebnú zmenu povrchu.


### Archipelago Engine E2.2 — súvislé svahy a výškový povrch (2026-12-16)
- [x] Procedurálny ostrov používa plynulé desatinné výšky s dvoma deterministickými kopcovými masívmi a jemnou terénnou variáciou; povrch rozlišuje piesok, trávu a skalu podľa výšky.
- [x] Canvas prototyp vykresľuje hornú plochu ako štvorbodový terénny polygon s individuálnou výškou každého vrcholu, takže susedné bunky vytvárajú súvislé svahy namiesto schodov z jednofarebných dlaždíc.
- [x] Engine Lab počíta výšky spoločných vrcholov zo susedných buniek; renderovacia vrstva zostáva oddelená od kolízií.
- [x] Doplnené regresné testy interpolovaných vrcholov a deterministických frakčných výšok.
- [ ] Vizuálne skontrolovať svahy/útesy v automatických screenshotoch a na fyzickom Androide; zatiaľ ide o experimentálny Canvas renderer.
- [ ] Ďalší krok: korektné bočné steny s premenlivou výškou, kontinuita hraníc medzi chunkmi a samostatný model priechodnosti svahov.


### Archipelago Engine E2.3 — útesové hrany (2026-12-16)
- [x] Bočné steny sa odvodzujú z reálnej štvorbodovej hornej hrany terénu, nie z jedinej priemernej výšky bunky.
- [x] Mierne výškové rozdiely (do 0,65 výškového stupňa) zostávajú vizuálne svahmi bez zvislej steny; väčšie rozdiely vytvárajú zvislú skalnú hranu úmernú výškovému rozdielu.
- [x] Regresné testy kontrolujú polohu hornej hrany, výšku bočných stien a potlačenie stien pri malých rozdieloch.
- [ ] Vizuálne overiť útesy v nových automatických screenshotoch a na fyzickom Androide.
- [ ] Ďalej doplniť samostatnú priechodnosť/kolízie svahov a útesov; renderovaná výška zatiaľ neurčuje pohyb hráča.


### Archipelago Engine Lab — oprava kontinuity a výkonu (2026-12-16)
- [x] Výšky spoločných vrcholov sa počítajú v kanonickom poradí svetových súradníc; susedné bunky na hranici chunkov dostávajú bitovo rovnakú výšku vrcholu.
- [x] Povrchové polygóny dostali minimálne prekrytie proti subpixelovým antialiasingovým trhlinám pri zoome; odstránený vnútorný obrys každej dlaždice, ktorý vytváral falošný dojem rozpojených buniek.
- [x] Render dáta dlaždíc a objektov sa predpočítajú raz pri vytvorení scény; pan/zoom už neopakuje susedské lookupy, výpočty rohov, alokácie render polí ani depth sort.
- [x] Render sa plánuje iba po zmene (dotyk, zoom, resize, návrat z pozadia); neprebieha nekonečná requestAnimationFrame slučka v nečinnosti.
- [x] Metriky rozlišujú FPS počas pohybu kamery a čas posledného renderu; predchádzajúce FPS meralo obnovovaciu frekvenciu RAF, nie skutočné vykresľovanie.
- [x] Doplnené regresné testy spoločných vrcholov na hraniciach chunkov a predpočítaných render dát.
- [ ] CI musí potvrdiť testy a screenshot workflow; Android FPS a vizuálna kontinuita zostávajú fyzickým testom používateľa.


### Archipelago Engine Lab — automatický browser smoke test (2026-12-16)
- [x] Screenshot workflow navyše otvára izolovaný engine-lab.html na mobilnom viewport-e.
- [x] Automaticky kontroluje inicializáciu Canvas, runtime/console chyby, reakciu zoom tlačidla, potiahnutie kamery a dostupnosť render/FPS metrík.
- [x] Ukladá samostatný engine-lab-landscape.png; test nepredstiera fyzické Android GPU meranie.
- [ ] Po úspešnom CI a deployi zostáva fyzické Android overenie plynulosti a kontinuity terénu.


### Archipelago Engine Lab — Camera & Renderer precision pass (2026-12-16)
- [x] Odstránená hlavná chyba zoomu: kamera a renderer teraz používajú rovnaký zoom aj pre geometriu dlaždíc, výškové steny a veľkosť entít; predtým sa menila iba poloha stredov dlaždíc.
- [x] Kamera používa izometrické tile súradnice v API `worldToScreen` / `screenToWorld`; doplnená presná inverzia a `screenToTile`.
- [x] Pinch zoom zachováva bod pod predchádzajúcim stredom prstov a presúva ho na nový stred; limity sú 0,5× až 2×.
- [x] Free-pan jedným prstom; voliteľné follow s exponenciálnym lerp a look-ahead.
- [x] DPR dynamicky obmedzené na 2; terénne vrcholy sa snapujú na fyzické pixely a povrch má 0,6 px mikro-prekrytie.
- [x] Z-sort render entít vychádza z ground pivotu `worldX + worldY`; doplnené kolízne dáta pre debug zobrazenie.
- [x] Pridaný prepínateľný debug overlay: izometrická mriežka a súradnice pri dotyku, aktívna bunka, viewport a hranice chunkov, pivot krížiky a zelené hitboxy.
- [x] Diagnostika zobrazuje FPS, render operácie, viditeľné entity/celok, zoom, kameru a dlaždicu pod dotykom.
- [ ] CI, automatické screenshoty a deploy musia potvrdiť tento commit; Android FPS a vizuálna presnosť zostávajú fyzickým testom.


### Camera & Renderer CI oprava / debug wall fixture (2026-12-16)
- [x] Opravené testy spoločných vrcholov: zdieľané hrany sú južný roh aktuálnej bunky ↔ západný roh suseda na osi X a západný roh ↔ severný roh suseda na osi Y.
- [x] Mikro-prekrytie sa po rozšírení znovu snapuje na fyzickú pixelovú mriežku.
- [x] Engine Lab obsahuje aj demonštračný wall segment s box kolíziou, aby debug overlay zobrazoval kruhové aj obdĺžnikové hitboxy a jeho pivot.
- [x] Browser smoke test rozšírený o zapnutie/vypnutie debug overlayu a landscape/portrait zábery Engine Lab.
- [ ] Po oprave musí M1 CI a screenshot workflow znovu prejsť; Android výkon sa overí až na zariadení.


### Camera/renderer — presné debug súradnice a viditeľný tile traversal
- [x] Debug mriežka a zvýraznená bunka používajú skutočné štyri výškové rohy terénu, nie plochý odhad podľa stredu bunky.
- [x] Obdĺžnikový hitbox steny sa premieta v rovnakej výškovej hladine ako pivot steny.
- [x] Terénny render prechádza iba viditeľný rozsah dlaždíc v poradí `worldX + worldY`, namiesto prechádzania celého ostrova pri každom frame.
- [x] Testovacia scéna má predpočítanú mriežku render dát a demonštračnú stenu pre kontrolu box hitboxu.


### Engine Lab — frame-time meranie a screen-space culling
- [x] Počas držania pointera a vo follow režime render loop beží každý RAF frame; po uvoľnení sa vráti k event-driven prekresleniu.
- [x] FPS sa počíta z časových rozdielov skutočne vykreslených snímok počas aktívneho gesta, nie z počtu pointer udalostí.
- [x] Dlaždice, entity aj debug mriežka používajú screen-space viewport intersection po hrubom world/chunk cullingu; mimoobrazovkové bunky sa nekreslia.
- [x] Pridaný test viewport intersection vrátane buniek dotýkajúcich sa okraja obrazovky.
- [ ] Nový screenshot artifact musí potvrdiť nižší počet render operácií v landscape aj portrait; fyzické Android FPS stále čaká.


### Engine Lab — pointer RAF a automatický FPS smoke test
- [x] RAF pokračuje počas celého držania jedného alebo viacerých pointerov; po uvoľnení sa render vráti do úsporného event-driven režimu.
- [x] Browser smoke test ťahá kameru mimo debug panelu a vyžaduje nameranú FPS hodnotu aspoň 10 počas emulovaného gesta.


### Engine Lab — presnejšie výškové viewport bounds
- [x] Screen-space culling používa asymetrické horné/dolné hranice podľa štyroch rohov terénu a odkrytých bočných stien; ploché bunky už nedostávajú zbytočne veľký vertikálny padding.
- [x] Doplnený test presných culling hraníc pre rovný terén a svah.


## Engine Lab — fyzika, stress-test a mobilný výkon (2026-12-16)
- [x] Spatial Hash Grid 4×4 s aktualizáciou, odstránením a dotazom na 3×3 bunky okolo entity.
- [x] Kruhové hitboxy, AABB pre steny a sklz pri šikmom náraze; pravidlá povrchov: pevnina 100 %, plytčina 65 %, hlboká voda neprechodná.
- [x] Testovacia scéna má hráča s pohybom a samostatný collision/world model; plytčina dostala tyrkysový materiál.
- [x] Stress-test vytvorí 300 statických prekážok a 200 dynamických kolíznych entít.
- [x] Statické stromy/skaly používajú OffscreenCanvas/Canvas sprite cache a drawImage; bez shadowBlur/filter/radialGradient v hlavnej render slučke.
- [x] Render scale 1.0×/1.5×/2.0× (predvolené 1.5×), samostatné Update/Render meranie.
- [ ] Fyzické Android FPS, ovládanie a kvalita obrazu čakajú na používateľa; 60 FPS nie je garantované.

- [x] Hot path render prepočítava výškové culling bounds do znovupoužiteľného bufferu; kamera má `worldToScreenInto`, `screenToWorldInto` a `getVisibleWorldBoundsInto` bez alokovania dočasných bodov.
- [x] Terénne diamanty sa kreslia skalárnymi súradnicami bez dočasných polí/bodových objektov; statické stromy a skaly sú sprite-cache drawImage.

- [x] SpatialGrid používa vnorené Map riadkov/stĺpcov namiesto tvorby string kľúčov pri každom 3×3 dotaze; aktualizácia entity nemení bunky, ak ostáva v rovnakej bunke.
- [x] Odstránené ďalšie dočasné polia z vykresľovania steny a comparator funkcia sa znovupoužíva pri Z-sortingu.

- [x] Browser screenshot workflow overuje nové FPS/Update/Render metriky a spustenie 500-entitového stress testu vrátane počtu v Spatial Grid.

- [x] Engine Lab má tlačidlo „Kopírovať diagnostiku“: kopíruje JSON s údajmi o zariadení, prehliadači, rozlíšení, FPS, Update/Render ms, draw calls, entitách, Spatial Grid, kamere, zoome, hráčovi, teréne, dotyku a stress-teste.
- [x] Fallback pre prehliadače, ktoré nepovolia Clipboard API: zobrazí vyberateľný text reportu na ručné kopírovanie.


### Engine Lab — rozšírený 2 000-entitový stress test (2026-12-16)
- [x] Zachovaný štandardný režim 500 entít (300 statických prekážok + 200 pohyblivých objektov).
- [x] Pridaný ťažký režim 2 000 entít (1 200 statických prekážok + 800 pohyblivých kolíznych objektov).
- [x] Prepnutie medzi režimami bezpečne odstráni predchádzajúce entity zo Spatial Grid aj render zoznamu; základné objekty ostávajú zachované.
- [x] Diagnostický JSON obsahuje skutočný počet stress entít, rozdelenie statické/dynamické a identifikáciu režimu.
- [x] Automatizácia screenshotov spúšťa oba režimy a kontroluje naplnenie Spatial Grid, metriky a stav aktívneho tlačidla.
- [ ] CI, screenshot artifact a deploy tohto rozšírenia musia prejsť; Android výkon sa overí až fyzickým testom používateľa.
- [ ] 60 FPS pri 2 000 entitách nie je garantované; cieľom testu je odhaliť limity zariadenia a jednotlivých častí pipeline.


## Archipelago Engine Lab — E3 prvý environment art pass (2026-12-16)

- [x] Procedurálne dekorácie ostrova sú deterministické podľa seedu a oddelené od terénnych/kolíznych dát.
- [x] Hustota vegetácie zvýšená: palmy, vysoké tropické stromy, kríky, paprade; skalnaté oblasti a piesočné pobrežie dostávajú samostatné balvany.
- [x] SpriteCache predgeneruje statické Canvas sprity mimo hlavného render loopu; renderer používa zdieľané drawSprite volania a zachováva ground pivot.
- [x] Renderovanie dekorácií rešpektuje viewport culling a izometrické depth sortovanie existujúcich renderables.
- [ ] Automatické screenshoty po deployi vizuálne skontrolovať na celom ostrove; fyzický Android vzhľad a výkon čaká na používateľa.
- [ ] Ďalší environment pass: výraznejšie horské siluety/skalné steny, hustejšie pobrežné detaily, vodopádové a hmlové efekty až po vizuálnej kontrole základnej scény.
- Poznámka: tento blok pridáva prvú čitateľnú vrstvu prírodných objektov, nie finálny schválený vizuál hry. Engine Lab zostáva technickým prototypom.


## Engine Lab — E3.2 funkčný tábor a herné stavby (2026-12-16)

- [x] Pridaná vizuálna sada: prístrešok, pracovný stôl, truhlica, ohnisko, zberač dažďovej vody, sušiak a plť.
- [x] Stavby sa deterministicky umiestňujú do vhodných dlaždíc okolo štartovacieho hráča; plť hľadá piesok/plytčinu, ostatné stavby trávu.
- [x] Stavby majú samostatné predgenerované Canvas sprity a spoločnú vykresľovaciu cestu.
- [x] Stavby majú box collision footprinty a vstupujú do SpatialGrid.
- [ ] Vizuálne doladiť mierku a rozostupy podľa screenshotov po deployi; fyzické Android potvrdenie čaká.
- Poznámka: ide o prototypy Engine Lab; zatiaľ nie sú pripojené na crafting, inventár, skladovanie, výrobu vody/jedla ani save/load hlavnej hry.

## Engine Lab — členitý ostrov a veľká budova/X-ray (2026-12-16)
- [x] Rozšírené povrchy o plytčinu, mokrý piesok a lesný biom; existujúce plynulé výšky a skalnaté jadro zachované.
- [x] Pridaná časovo menená pobrežná kresba plytčiny a mokrého piesku.
- [x] Pridaný RoomSystem s Flood-Fill roomId; zmena steny/podlahy prepočíta miestnosti.
- [x] Testovacia budova 8×8 má podlahy, strechu, priečky, okná, dverné otvory a nábytok.
- [x] X-ray režim viaže strechu a alpha 0.25 predných stien na aktívne roomId.
- [x] Diagnostika rozšírená o buildingPiecesCount, activeRoomId, isInsideBuilding a roofCulledCount.
- [x] Offscreen TerrainChunkCache vytvára statický terén raz na chunk; animovaná pena sa kreslí samostatne.
- [ ] Fyzické Android FPS/vizuálne potvrdenie.

### E3.3 — ostrov + budova X-ray (implementácia 2026-12-16)
- [x] RoomSystem a testovacia 8×8 budova sú v oddelenom engine-lab module; hlavná hra a existujúce save dáta sa nemenia.
- [x] Štyri miestnosti vznikajú Flood-Fill podľa priečok a dverových otvorov; stena/podlaha majú add/remove API s okamžitým prepočtom.
- [x] X-ray sa odvodzuje z aktuálnej pozície hráča; skrýva len strechu aktuálneho roomId a predné steny tej istej miestnosti nastavuje na 0.25 alpha.
- [x] Budova obsahuje pevné steny, podlahy, strechu, okná, dverné otvory, stoly, postele a truhlice; samostatný prepínač ON/OFF umožňuje porovnať záťaž.
- [x] Terén má mokrý piesok, plytčinu, lesný materiál a animovaný pobrežný overlay; statické dlaždice sa rasterizujú raz do Offscreen Chunk Cache.
- [x] Diagnostika rozlišuje počet stavebných dielov, aktívnu miestnosť, stav interiéru a počet skrytých strešných dielov.
- [x] X-ray render policy je oddelená a pokrytá testami: skryje iba strechu aktívnej miestnosti; strechy susedných miestností zostávajú viditeľné.
- [x] Predné steny aktívnej miestnosti majú alpha 0.25; zadné steny a steny susedných miestností zostávajú nepriehľadné.
- [x] Samostatný exteriérový cutaway: pri pohľade spoza budovy sa skryjú iba vyššie poschodia a strecha; prízemný obvod a obsah ostávajú nepriehľadné. Regresný test pokrýva aj plynulé obnovenie.
- [x] Prepínač budovy teraz skutočne vynechá všetky jej renderovacie diely bez skrytia hráča a prírodných objektov.
- [x] roofCulledCount sa resetuje pred každým render priechodom a počíta iba strechy skryté X-ray režimom.
- [x] Pridaný Playwright smoke test Engine Labu: aktívna miestnosť, skryté strechy, ON/OFF budovy a obnovenie X-ray.
- [ ] CI a screenshot automatizácia pre nový commit sa ešte musia potvrdiť; Android vizuál/FPS čaká na fyzický test.

- [x] Doplnené samostatné cached sprite detaily: kamienky, mušle, trsy trávy a korene; dekorácie neblokujú pohyb.

### CI stav po E3.3 — 2026-12-16
- M1 core checks pre commitom `705b26b` úspešné (226 testov, 0 zlyhaní).
- Automatické screenshoty pre tento commit ešte bežia.
- GitHub Pages deploy zlyhal kvôli duplicitnému `github-pages` artefaktu po opakovanom pokuse, nie kvôli chybe buildu; čistý deploy sa spustí novým workflow behom.
- Android vizuál a FPS nie sú potvrdené.


### Engine Lab — reprodukovateľné X-ray scenáre (2026-12-17)
- [x] Pridané samostatné testovacie polohy: vo vnútri, pred budovou a za budovou.
- [x] Prepnutie scenára premiestni hráča na stabilnú pozíciu, obnoví vertikálny stav a zapne sledovanie kamerou.
- [x] Diagnostický JSON zaznamenáva zvolený scenár a výslovne označuje, že automatický behind-building X-ray zatiaľ nie je implementovaný.
- [ ] Overiť tri scenáre v mobilnom prehliadači; následne implementovať skutočnú detekciu zakrytia, nie iba pozičný odhad.

## Engine Lab — viacposchodová architektúra a X-ray (2026-12-17)

Rozsah je izolovaný v `src/archipelago/`; nejde o integráciu do survival gameplay ani do Save/Load.

- [x] Samostatný model 8×8 vily s poschodiami `floorLevel 0, 1, 2`, orientáciami N/E/S/W a prvkami floor/wall/door/window/stairs/railing/roof/furniture/light.
- [x] Pevná výška poschodia `FLOOR_HEIGHT_PX = 68`; projekcia podporuje diskrétne poschodie aj plynulé `wz`.
- [x] Schodiskové šachty automaticky odstránia podlahový diel na vyššom poschodí; pohyb interpoluje výšku a prepína poschodie od progress 0.5.
- [x] Flood-Fill miestností je oddelený pre každé poschodie; zatvorené dvere blokujú prechod, otvorené dvere obnovia priechod a prepočítajú miestnosti.
- [x] Kolízny SpatialGrid používa samostatné bunky podľa floorLevel; horné poschodia sa nekolidujú s prízemím.
- [x] Vyššie okraje terasy majú zábradlia a pohyb hráča sa na hornom poschodí zastaví na chýbajúcej podlahovej bunke.
- [x] Statické podlahy sa kreslia cez cache rozdelenú podľa poschodia a miestnosti; po zmene dverí sa cache obnoví podľa roomRevision.
- [x] X-ray používa currentAlpha/targetAlpha, exponenciálne vyhladzovanie, horný cutaway, stmavenie nižších podlaží a fog susedných miestností.
- [x] Lab obsahuje spawn tlačidlo, prepínanie najbližších dverí a rozšírený diagnostický JSON.
- [~] CI jednotkové a Playwright overenie čaká na výsledok nového commitu; fyzické Android vizuálne/FPS overenie zostáva otvorené.
- [ ] Potvrdiť stabilných 60 FPS na konkrétnom Androide; CI ani desktopový browser to nenahrádzajú.
- [x] Engine Lab: strengthen X-ray regression checks so cutaway geometry must exist and belong only to camera-facing boundaries in the active room.
- [x] Engine Lab screenshot regression: drive the lower staircase with a calibrated isometric joystick vector and stop before overshooting the stair endpoint.
- [x] Engine Lab X-ray: boundary pieces now store both adjacent room IDs; a shared wall/door/window can cut away from either room side, while unrelated rooms remain opaque. Regression test covers entry from the opposite side of an upper-floor partition.

- [ ] Engine Lab screenshot QA: posledný beh pri pevnom 500 ms dosiahol WZ 63.83 px / progress 0.939; nový test čaká na koncový stav schodiska namiesto pevného časovača. Ak zlyhá, použijeme presnú diagnostiku pozície a progressu na určenie blokujúceho objektu.


### Engine Lab — oprava geometrie kolízií budovy (2026-12-17)
- [x] Okná sa umiestňujú na skutočnú hranu steny podľa orientácie N/E/S/W; ich hitbox už neleží v strede dlaždice.
- [x] Nábytok používa plnohodnotný pôdorysný hitbox namiesto tenkého obdĺžnika odvodeného od orientácie steny.
- [x] Pridané regresné testy zarovnania okien, pôdorysov nábytku a priechodnosti vstupných dverí v zatvorenom/otvorenom stave.
- [ ] Overiť M1 testy, browser screenshot QA a deploy; následne samostatne odstrániť zostávajúci blok schodiskového testu podľa jeho presnej kolíznej polohy.

- [x] Prepínač dverí vyhľadáva najbližšie dvere podľa skutočnej polohy na hrane, nie podľa stredu dlaždice.

- [x] Rozšírené regresné testy: hráč nesmie prejsť cez stenu pri prístupe zo žiadnej zo štyroch strán; okná musia blokovať v osi svojej steny.

- [x] Odstránené dekorácie z pôdorysu vily a vstupného koridoru; táborové objekty sa namiesto mazania presúvajú na najbližší bezpečný terén.
- [x] Pridaný regresný test, že žiadny objekt nezasahuje do budovy ani do prístupovej trasy a všetky základné táborové objekty zostanú v scéne.
- [x] Kolízny test stien rozšírený na prístup z oboch strán pre všetky štyri orientácie N/E/S/W; ide o rozšírenie automatického pokrytia, nie zmenu fyziky.

- [x] Engine Lab: zjednotené kolízne rozmery stavebných hrán na celú dĺžku 1 dlaždice. Predchádzajúca dĺžka 0,82 nechávala 0,18 medzery medzi susednými segmentmi; dvere po otvorení naďalej odstránia celý segment. Pridaná kontrola rozmerov všetkých stien, okien a dverí. Čaká na CI.


- [x] Engine Lab: pohyb s kolíziami teraz kontroluje diagonálnu trajektóriu po krátkych krokoch a pri blokovaní skúsi voľnú os. Odstránené pevné poradie X→Y, ktoré mohlo zachytiť hráča o rám pri šikmom vstupe do otvorených dverí. Pridaný test vstupu z oboch strán osi dverí; čaká na CI.


## Vizuálny prototyp vlka — Engine Lab (2026-12-17)

- [x] Prvý statický vlk nahrádza farebnú bodku/písmeno V: má štvornohú siluetu, objemové telo, samostatný krk a hlavu, papuľu, uši, oči, nos, huňatý chvost, nohy a jemné ťahy srsti.
- [x] Telo sa orientuje podľa všetkých ôsmich smerov pohľadu; kotvenie zostáva na pozícii nôh a vizuál nemení kolízie, AI, rýchlosť ani stopy.
- [x] Je to zámerne statická testovacia póza. Chôdza, beh a ďalšie animácie sa začnú až po používateľovom potvrdení vzhľadu vlka.
- [x] Pridané automatické testy anatomických kresliacich operácií a ôsmich smerov.
- [ ] Fyzické Android vizuálne potvrdenie pri bežnom zoome a pri všetkých smeroch; screenshoty sa nerobia automaticky.
- [ ] Po schválení vlka pripraviť samostatný animačný plán; jelenia grafika zatiaľ zostáva placeholder.


## Engine Lab — oprava mobilného menu a viditeľného spawnovania vlka (2026-12-17)

- [x] Ovládací panel má teraz vyhradenú výšku a vnútorný zoznam akcií s natívnym vertikálnym touch scrollom; hlavička, kategórie a päta zostávajú na mieste.
- [x] Spawn vlka používa najbližšie voľné miesto k hráčovi namiesto núteného presunu na vzdialený roh vily.
- [x] Tlačidlo jasne uvádza, že vlk sa vytvorí pri hráčovi; spawn vypíše aj súradnice.
- [ ] Android manuálne overenie: rolovanie karty Zvieratá prstom, spawn vlka pri hráčovi, viditeľnosť pri aktuálnom zoome a pri otočení zariadenia.


## Vizuál vlka — anatomická revízia (2026-12-17)

- [x] Odstránená pôvodná karikatúrna skladba z krátkych elíps; nový statický model používa dlhší trup, hlboký hrudník, užší profil, dlhé kĺbované nohy, nízko nesený rovný huňatý chvost a hlavu nesenú približne v línii chrbta.
- [x] Hlava má pretiahnutú papuľu, malé zaoblené trojuholníkové uši, malé jantárové oko, tmavý nos a svetlejšiu papuľovú masku; srsť má tmavší chrbát, svetlejšie boky a spodok.
- [x] Vizuálna zmena je izolovaná v Canvas2DRenderer.drawWolf; nemení AI, pohyb, kolízie, stopy ani rozmery hitboxu.
- [x] Regresné testy kontrolujú oddelené anatomické vrstvy a všetkých osem smerov.
- [ ] Android vizuálne potvrdenie používateľom; proporcie a čitateľnosť sa nesmú označiť za schválené pred fyzickým testom.
- [ ] Po potvrdení statickej siluety samostatne navrhnúť a otestovať chôdzu; zatiaľ bez animácií.


## Engine Lab — rolovanie diagnostiky zvieracích zmyslov (2026-12-17)
- [x] Opravený pravý spodný panel `#animal-inspector`: odstránené `pointer-events:none`, ktoré blokovalo dotykové gestá a znemožňovalo rolovanie.
- [x] Pridané natívne vertikálne touch scroll správanie, obmedzenie overscrollu a tenký scrollbar; horizontálne rolovanie je vypnuté.
- [ ] Manuálne overiť rolovanie diagnostiky zmyslov na Android tablete pri dlhom výpise vlka/jeleňa.


## Engine Lab — prvý SVG vlk (2026-12-17)
- [x] Pridaný samostatný vektorový asset `src/archipelago/assets/wolf.svg` s organickou štvornohou siluetou, dlhou papuľou, vztýčenými ušami, huňatým nízko neseným chvostom, vrstvenou srsťou a oddelenými nohami.
- [x] AssetPipeline načítava SVG asynchrónne; počas načítania zostáva bezpečný procedurálny fallback.
- [x] Canvas2D vykresľuje SVG ako textúru a orientuje ho podľa izometrickej projekcie sveta; osem smerov používa projekciu zdieľanú s pohybom a stopami.
- [x] AI, pathfinding, kolízie, pozícia ground pivotu a systém odtlačkov zostávajú oddelené a nezmenené.
- [x] Automatické testy pokrývajú načítaný SVG asset, vykreslenie, osem izometrických smerov a fallback.
- [ ] Fyzicky skontrolovať veľkosť, čitateľnosť a orientáciu vlka na Android tablete; vzhľad nie je schválený bez používateľovho potvrdenia.
- [ ] Animácie chôdze a behu sa nezačínajú v tomto kroku.


## Engine Lab — realistickejší 2.5D model vlka (2026-12-17)
- [x] Referencie vizuálneho smeru: Project Zomboid (objem zvierat v izometrickej scéne), Medieval Story (mierka a čitateľnosť vlka v prostredí) a Peregrino (prirodzené svetlo a realistickejšie zviera v 2.5D zábere).
- [x] Nahradený rozprávkový bočný profil novou vysokou 3/4 perspektívou: viditeľný chrbát, objemný hrudník a zadné stehná, všetky štyri končatiny, prirodzenejšia hlava a papuľa, menšie uši, mäkšie materiálové prechody a jemná srsť.
- [x] Zachovaný SVG → AssetPipeline → Canvas2D spôsob vykreslenia; zmena sa nedotýka AI, pohybu, kolízií, stopovania ani hitboxov.
- [x] Upravená veľkosť vykreslenia a cache verzia assetu.
- [ ] Android vizuálne potvrdenie pri bežnom zoome a v ôsmich smeroch; screenshoty sa nerobia automaticky.
- [ ] Po potvrdení statického vzhľadu samostatne riešiť chôdzu a beh.


## Engine Lab — nové vlčie odtlačky (2026-12-18)
- [x] Vlčia stopa používa nový tvar labky: centrálny vankúšik, štyri samostatné prsty a jemné pazúriky.
- [x] Odtlačok je sploštený v pomere 1 : 0,72 pre 2.5D povrch a orientovaný podľa izometricky premietnutého smeru pohybu.
- [x] Zachovaná priehľadnosť a postupné miznutie stôp; tvorba stôp, čuchové sledovanie a AI logika zostali nezmenené.
- [x] Jelenie rozdelené kopyto ponechané bez zmeny.
- [x] Pridané regresné testy tvaru vlčej labky, pazúrikov, sploštenia, orientácie a zachovania jelenieho kopyta.
- [ ] Vizuálne potvrdenie na Android tablete čaká na používateľa.


## Engine Lab — nové jelenie odtlačky (2026-12-18)
- [x] Jelenia stopa používa dodaný tvar rozdeleného kopyta z dvoch samostatných ostrých polovíc.
- [x] Odtlačok je sploštený v pomere 1 : 0,72 pre 2.5D terén a natočený podľa izometricky premietnutého smeru pohybu.
- [x] Zachované časovanie, priehľadnosť a miznutie stôp; tvorba stôp a AI stopovanie sa nemenia.
- [x] Vlčia labka zostáva nezmenená.
- [x] Pridané regresné testy tvaru, dvoch polovíc, sploštenia a orientácie jelenieho kopyta.
- [ ] Vizuálne potvrdenie na Android tablete čaká na používateľa.


## Engine Lab — procedurálny DeerRig (2026-12-18)
- [x] Pridaný samostatný `src/archipelago/render/DeerRig.js` podľa dodaného používateľského rig-u.
- [x] DeerRig používa vrstvené telo, krk, hlavu, uši, chvost, parohy, štyri artikulované nohy a mäkký kontaktný tieň.
- [x] Vykresľovanie jeleňa v Canvas2DRenderer nahradené rigom; pohyb, smer, čas animácie a AI stav sa mapujú z existujúceho AI agenta.
- [x] Podporované varianty srsti `stag`, `doe`, `white`; doe nemá parohy.
- [x] Zachované AI, kolízie, čuch, stopy a nové jelenie kopytá.
- [x] Pridané testy integrácie, tieňa, gradientov, chôdze/úteku a variantov parožia/srsti.
- [ ] Vizuálne potvrdenie na Android tablete čaká na používateľa.


## Engine Lab — prirodzená lokomócia vlka (2026-12-18)
- [x] Odstránený jeden univerzálny rýchly sínusový krok; vlk má samostatné štvorbeatové tempo chôdze, diagonálny klus a rotačný cval pri prenasledovaní.
- [x] Prenasledovanie/útok prepína na dlhší a silnejší cval aj pri zachovanej rýchlosti AI; sledovanie stopy a alert používajú pomalšiu chôdzu.
- [x] Cval pridáva výraznejší odraz tela, natiahnutie trupu, pohyb hlavy a chvosta; kontaktný tieň sa počas odrazu zmenšuje.
- [x] Animácia používa výhradne dodaný simulation time, aby bola deterministická a nezávislá od systémových hodín.
- [x] AI rýchlosť, pathfinding, kolízie, percepcia, stopy, hitbox a DeerRig zostávajú nezmenené.
- [x] Regresné testy rozlišujú walk/trot/gallop, kontrolujú silnejší cval a deterministický čas animácie.
- [ ] Android vizuálne potvrdenie: vlk pri patrol/track kráča alebo kluše a pri chase viditeľne prejde do plného cvalu.


## Engine Lab — mierka vlka a jeleňa voči stromom (2026-12-18)
- [x] Vlk zmenšený na 72 % pôvodnej vizuálnej mierky.
- [x] Jeleň zmenšený na 78 % pôvodnej vizuálnej mierky; zostáva mierne väčší než vlk.
- [x] Mierka sa aplikuje iba na kreslenie rigov v Canvas2DRenderer; AI, rýchlosť, kolízie, hitboxy, stopy, tiene a animácia sa nemenia.
- [x] Stromy zostávajú v existujúcej mierke 64 × 78 px pri zoome 1; zvieratá sú teraz menšie než stromový sprite.
- [x] Pridaný regresný test mierky oboch druhov.
- [ ] Android vizuálne potvrdenie: porovnať vlka a jeleňa priamo pri strome na bežnom zoome.


## Engine Lab — jelenia lokomócia a odrazové skoky (2026-12-18)
- [x] DeerRig rozlišuje pokojový pohyb, chôdzu, diagonálny klus a rotačný cval podľa rýchlosti.
- [x] Útek prepína do cvalu s oddeleným časovaním zadných a predných končatín, pružným trupom a opakovanou fázou vo vzduchu.
- [x] Pridaná samostatná animácia skoku: stlačenie pred odrazom, zdvih trupu, pritiahnutie končatín počas letu a vystretie pri dopade.
- [x] Kontaktný tieň sa pri odraze zužuje; smer hlavy, uší a chvosta reaguje na útek.
- [x] Renderer mapuje existujúci AI stav flee na vizuálny bound; samostatný stav jump je podporený, ak ho AI neskôr vyšle.
- [x] Zmeny sú výhradne vizuálne; AI, fyzický pohyb, pathfinding, kolízie, hitboxy a stopy sa nemenia.
- [x] Pridané regresné testy chôdze/klusu/cvalu, fázy letu a samostatného skoku.
- [ ] Android vizuálne potvrdenie: skontrolovať cval a odrazové fázy pri úteku, stabilný ground pivot a plynulý dopad.


## Engine Lab — jemné dodatočné zmenšenie zvierat (2026-12-18)
- [x] Vizuálna mierka vlka znížená z 72 % na 66 % pôvodnej veľkosti (približne o 8,3 % oproti predchádzajúcej verzii).
- [x] Vizuálna mierka jeleňa znížená zo 78 % na 72 % pôvodnej veľkosti (približne o 7,7 % oproti predchádzajúcej verzii).
- [x] Jeleň zostáva vizuálne o niečo väčší než vlk.
- [x] Zmena sa týka iba vykreslenia; AI, pohyb, animácie, kolízie, hitboxy, tiene a stopy zostávajú nezmenené.
- [x] Aktualizovaný regresný test mierky a cache token Engine Lab.
- [ ] Android vizuálne potvrdenie: čitateľnosť zvierat, proporcie voči stromom a kontakt tieňov/labiek pri bežnom aj vzdialenom zoome.
