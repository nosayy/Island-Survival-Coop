# ISLAND SURVIVAL CO-OP — HLAVNÝ PLÁN

> **Jediný zdroj pravdy pre vývoj hry.** Tento dokument nahrádza všetky staršie roadmapy, task registre, handoffy a opakované poznámky. Nepridávaj pod neho ďalšie paralelné plány. Aktualizuj existujúcu úlohu alebo sekciu.

## 1. Čo tvoríme

Online kooperatívnu survival adventúru pre dvoch hráčov na samostatných Android telefónoch. Hráči spolu objavujú tropické súostrovie, prežívajú, stavajú spoločnú základňu, vyrábajú vybavenie, odhaľujú tajomstvo sveta a postupne rozširujú svoje možnosti.

### Základný zážitok
- Pokojné chvíle: objavovanie, zber, rybolov, stavanie a zveľaďovanie základne.
- Dobrodružstvo: expedície, jaskyne, vraky, ruiny, nebezpečné oblasti a vzácne nálezy.
- Survival: jedlo, voda, únava, zdravie, vybavenie a príprava na výpravy.
- Technologický postup: od primitívnych nástrojov a prírodných materiálov po pokročilé dielne, elektrinu a automatizáciu.
- Záhada: opustené laboratóriá, zvláštne zariadenia a postupne odhaľovaná udalosť na mori.
- Hra nemá skončiť jedným finálnym odhalením. Po hlavnej zápletke má zostať priestor na ďalšie ostrovy, technológie, expedície a veľké spoločné projekty.

### Pevné rozhodnutia
- **Kamera:** 2.5D izometrická, plynulé približovanie a otáčanie, sledovanie hráča.
- **Vizuál:** štylizovaný low-poly / geometrický 2.5D svet s atmosférou survival hier; výrazné polygonálne plochy, jednotná paleta, vrstvené terény, mäkké tiene a ručne tvarované SVG/sprites. Referencie nálady: Valheim a The Long Dark, bez kopírovania ich assetov.
- **Engine:** Phaser 4.3.0 zostáva. Žiadny prechod na Godot ani plnohodnotné 3D.
- **Postavy:** dvaja ľudskí preživší s vlastným vzhľadom, oblečením a výbavou.
- **Platforma:** Android telefóny ako hlavná platforma; tablet s klávesnicou/myšou tiež podporený.
- **Ovládanie:** virtuálny joystick a kontextové dotykové tlačidlá; klávesnica/myš na tablete.
- **Orientácia:** na šírku.
- **Hráči:** presne dvaja, súkromný svet, PvE, bez PvP a bez verejného pripájania cudzích hráčov.
- **Spoločný svet:** obaja majú rovnaké práva stavať, vyrábať, spravovať a používať spoločné zásoby aj výskum.
- **Pripojenie:** každý hrá na svojom telefóne cez internet, aj z iného miesta.
- **Ukladanie:** spoločný svet sa automaticky ukladá. Keď odídu obaja, uloží sa a simulácia sa pozastaví. Keď zostane jeden online, svet pokračuje; druhý sa môže neskôr vrátiť.
- **Výpadok:** hráč sa môže znovu pripojiť po strate internetu. Odpojená postava musí byť bezpečne chránená.
- **Noc:** hráči sa môžu rozhodnúť pokračovať v prieskume aj v noci. Preskočenie noci vyžaduje súhlas oboch.
- **Smrť:** strata väčšiny nesených predmetov je možná, ale spoločná základňa a technologický výskum sa nestrácajú. Spoluhráč môže hráča v časovom limite oživiť; po vypršaní nasleduje núdzový návrat s väčšou stratou výbavy.
- **Stavanie:** voľné umiestňovanie a otáčanie dielov; pomocné zarovnávanie môže byť voliteľné, povinná štvorcová mriežka nie.
- **Zručnosti:** zlepšujú sa prirodzeným používaním činností. Technológie sa odomykajú spoločným výskumom.
- **Svet:** procedurálne variované súostrovie s ručne navrhnutými dôležitými príbehovými miestami; cieľ približne 20–30 ostrovov.
- **Biomy:** tropická džungľa, biele pláže, sopečné, skalnaté, mangrovové a horské ostrovy, opustené technologické lokality a podmorský svet.
- **Cena:** vývoj a prevádzka majú byť bezplatné alebo v bezplatných limitoch. Žiadne platené služby, aktíva ani predplatné bez samostatného súhlasu používateľa.

### Hlavné herné systémy
- Zber dreva, kameňa, rastlín, rúd, minerálov a materiálov z vrakov, ruín, jaskýň a mora.
- Inventár s kapacitou, rozmermi a hmotnosťou; výstroj, oblečenie, batohy, odolnosť a opravy.
- Hlad, smäd, únava, výdrž, zdravie, zranenia, infekcie, otravy a tropické choroby; liečenie má byť zaujímavé, nie zbytočne trestajúce.
- Lov, rybolov, pasce, realistická tropická fauna, reprodukcia a ekologická rovnováha.
- Zber jedla, záhrady, polia, skleníky, chov zvierat, varenie a konzervovanie.
- Pitná voda od primitívneho čistenia po pokročilé systémy.
- Spoločná základňa: obytné priestory, kuchyňa, sklady, dielne, laboratórium, elektrina, farmy, doky, garáž, opravy lodí, dekorácie a obrana.
- Výroba: pracovný stôl, stolárska, kamenárska, kováčska, hutnícka, chemická, elektronická, textilná/kožiarska a stavebná dielňa.
- Automatizácia: dopravníky, potrubia, prepojené stroje, nastaviteľné výrobné linky, automatické skladovanie, elektrina a automatizácia fariem.
- Prieskum: mapy ostrovov sa odhaľujú návštevou; objavy a príbeh sa ukladajú do spoločného denníka.
- More: začína sa jednoduchou veslicou, neskôr väčšie a technologicky vyspelejšie plavidlá, náklad, opravy a navigácia.
- Potápanie: plytké ponory na začiatku, neskôr výstroj, kyslík, podmorské jaskyne, vraky, ruiny, laboratóriá a prípadne malé ponorky.
- Nebezpečenstvá: predátori, morské živočíchy, poškodené bezpečnostné systémy, kontaminované lokality, búrky, vietor, blesky, horúčava, chlad, láva, popol a zemetrasenia.
- Boj je možný, ale nie vždy povinný; únik a príprava sú platné možnosti.
- Počas neprítomnosti oboch hráčov sa celý svet nesimuluje. Prípadné obmedzené offline zmeny prírody sa navrhnú a otestujú samostatne.

## 2. Pravidlá práce

1. **Najprv hrateľné jadro.** Nepredbiehaj do backendu, rozsiahlej CI administratívy ani kompletných survival systémov, kým hráč nevie reálne chodiť po ostrove, kamera funguje, kolízie fungujú a existuje aspoň jedna interakcia.
2. **Potom multiplayer.** Keď je jadro zábavné a ovládateľné na jednom zariadení, pridaj súkromný svet pre dva telefóny, synchronizáciu a ukladanie.
3. **Potom rozširuj hru.** Survival, zber, inventár, stavanie, crafting, ekológia, expedície a príbeh sa pridávajú po jednom systéme.
4. Každá úloha musí mať konkrétny výsledok, test a jasnú podmienku dokončenia.
5. Jedna súvislá úloha = jeden zmysluplný commit. Necommituj nedokončené alebo zlyhávajúce pokusy.
6. Pred zmenou načítaj aktuálne súbory a ich aktuálne SHA. Po commite znovu načítaj a over výsledok.
7. Pri chybe najprv nájdi príčinu, oprav ju a zopakuj celý relevantný testovací balík.
8. Neoznačuj nič ako hotové iba preto, že kód existuje. Hotové znamená, že testy a akceptačné kritériá prešli.
9. Používateľ nemusí programovať, čítať logy ani rozhodovať o technických detailoch. Pýtaj sa len pri skutočnom rozhodnutí o hernom zážitku alebo pri fyzickom teste na zariadení.
10. Používateľ používa Android; bežný vývojový cyklus preto musí fungovať cez GitHub a GitHub Pages bez potreby PC.

### Stav úloh
- `[x]` dokončené a overené dôkazom.
- `[~]` rozpracované alebo implementované, ale ešte neoverené.
- `[ ]` nezačaté alebo nedokončené.
- Každá `[x]` úloha musí uviesť commit a test/CI dôkaz. Ak dôkaz chýba, stav sa vráti na `[~]` alebo `[ ]`.

## 3. Aktuálny stav projektu

- Repo: `nosayy/Island-Survival-Coop`, hlavná vetva `main`.
- Testovacia stránka: https://nosayy.github.io/Island-Survival-Coop/
- Vývojový režim: GitHub Pages, testovanie v Android prehliadači. APK sa teraz pravidelne nevyrába; až pri skutočnej potrebe natívneho Android testu.
- **Rozdelenie práce:** asistent navrhuje a vytvára grafiku, implementuje ju a kontroluje technickú kvalitu; používateľ je tester na Android zariadeniach a dáva vizuálnu/spätnú väzbu.
- Zariadenia: POCO X7 Pro 12 GB RAM a HONOR 90 12 GB RAM; používateľ potvrdil Android 16 na oboch.
- Runtime: Node.js 24.24.0 LTS, npm 11.21.3; čistý JavaScript bez TypeScript kompilátora.
- Hlavné technológie v repozitári: JavaScript ES modules, Phaser 4.3.0, Capacitor 9.2.0, Vite 8.4.2, Vitest 5.1.2, Playwright 1.66.0. TypeScript, `tsconfig.json` a typová kontrola boli odstránené.
- CI už vie spustiť webové kontroly a nasadiť Pages. Existuje modulárna štruktúra `src/client`, `src/shared`, `src/server`, `tests`, `assets`.
- **Skutočný stav hry:** existuje matematika izometrických súradníc, deterministické pomenované random prúdy a validované dáta ručne navrhnutého ostrova (24×16 buniek). Phaser scéna vykresľuje všetkých 384 buniek a šesť dátovo definovaných dekorácií cez spoločné izometrické ukotvenie a hĺbkové radenie. Existuje hráčska dátová entita s bezpečným spawnom a JSON validáciou. Dotykový joystick a vstup WASD/šípky/myš sú napojené na pohyb v izometrických svetových osiach; pohyb má osem smerov, analógovú silu, zrýchlenie, brzdenie a pevné 60 Hz kroky. Kamera sleduje hráča. Placeholder postavy má procedurálny idle/chôdza pohyb a otáčanie, nejde o finálnu grafiku. Kolízny modul je zapojený do hernej scény a kontroluje vodu, skaly a hranice ostrova. Browser testy blokovania pri vode, skalách a hranici prešli; screenshoty všetkých troch stavov aj video pohybu boli vizuálne prezreté. Používateľ potvrdil kontrolu kolízií na zariadení. Základná single-player slučka už obsahuje zber, inventár, odhadzovanie, lokálne ukladanie, pracovný stôl/crafting a prvý umiestniteľný prístrešok. Stále chýbajú survival potreby, širšie crafting/stavebné systémy a multiplayer.
- Posledné overené Pages nasadenie: run `49214962305` — po doplnení zrýchlenia a brzdenia prešli všetky kontroly a GitHub Pages deploy.
- Modulárna štruktúra: commit `adf6ddb9f0581cd298e94178998408243411df98` a následné čistenie `0eab1db34ad5d9af148a20e8852e320a5d8862fc`; CI run `49155817655` prešiel.
- Node 24 a základný toolchain boli overené v run `49151958132` a následných kontrolách verzií.
- A1.6: commit `436cbdbf7acc17c5584d1e3df0739c7687bfa503`; browser test assertion commit `508e542ce25558e041458311377058575a547922`. CI run `49209560198` úspešne dokončil formátovanie, ESLint, TypeScript, unit testy, Playwright browser smoke testy a produkčný Pages build; následne úspešne nasadil GitHub Pages. Screenshoty: `test-results/starter-island-desktop.png` a `test-results/starter-island-mobile.png`.
- Migrácia na čistý JavaScript: commit `9a8da2848f57d98880f1ee33796d220b8c05db68`; všetkých 25 projektových `.ts` súborov prevedených na `.js`, odstránený `tsconfig.json`, TypeScript a `typescript-eslint` závislosti aj typová kontrola. V hlavnom strome nezostal žiadny `.ts` súbor ani `node_modules`. CI `49211660243` — formátovanie, ESLint, 57 unit testov, Playwright browser testy a produkčný Pages build prešli.
- A2.1: hráčska dátová entita v `src/shared/player/player-entity.js`; testy `tests/unit/player-entity.test.js` pokrývajú stabilný spawn na priechodnom teréne, smer, nulovú rýchlosť, validáciu a JSON round-trip. CI `49211801920` prešla.
- A2.3: vstup klávesnice/myši v `src/shared/input/keyboard-mouse-input.js` a `src/client/game/controls/keyboard-mouse-input.js`; 9 unit testov a Playwright test `maps keyboard and mouse drag to normalized movement input`. CI `49212551629` — 66 unit testov, 4 browser testy, formátovanie, ESLint, produkčný build a Pages deploy prešli.
- A2.4: pohyb hráča v `src/shared/player/player-movement.js`, vykreslenie placeholder postavy v `src/client/game/renderers/player-renderer.js` a integrácia v `boot-scene.js`. Pohyb je testovaný v ôsmich smeroch, pri rôznych frame delta, s analógovou silou a rotáciou kamery. Playwright overuje pohyb cez joystick aj klávesnicu. CI `49214117642` — 76 unit testov, 5 browser testov, formátovanie, ESLint, produkčný build aj Pages deploy prešli.
- A2.5: `player-movement.js` používa zrýchlenie, brzdenie a 60 Hz interné kroky, aby pohyb zostal stabilný pri rôznych FPS. Testy pokrývajú rozbeh, maximálnu rýchlosť, spomalenie, postupnú zmenu smeru, analógovú silu a ekvivalentné frame delta. Playwright overuje, že rýchlosť po pustení joysticku/klávesnice klesá a postava sa zastaví. CI `49214962305` — 78 unit testov, 5 browser testov, formátovanie, ESLint, produkčný build a Pages deploy prešli.

## 4. Vizuálna premena — aktívna priorita

### Záväzný výtvarný štandard
- Celá hra používa **geometrický low-poly / 2.5D štýl**: objekty sa skladajú z ostrých mnohouholníkov a jasne oddelených farebných plôch. Zaoblený kreslený/želatínový vzhľad sa nepoužíva.
- **Stromy a rastliny:** vrstvené trojuholníky a polygonálne listy, viac odtieňov zelenej, čitateľná svetlá a tienistá strana.
- **Skaly:** nepravidelné brúsené mnohouholníky s kontrastnými svetlými a tmavými fazetami.
- **Voda:** geometrické odlesky, polygonálne farebné plochy a jemné pohyblivé svetelné detaily.
- **Terén:** väčšie súvislé nepravidelné plochy, ostré fazety, výškové bočné steny a plynulé farebné prechody; nie sterilná šachovnica.
- **Budovy, predmety a postavy:** rovnaká polygonálna geometria, konzistentná mierka, hrany a materiálové farby. Žiadne miešanie s mäkkými zaoblenými placeholdermi.
- **Svetlo:** jeden konzistentný smer osvetlenia pre všetky objekty; gradienty slúžia na objem a atmosféru, nie na rozmazanie hrán.
- **Technika:** SVG/Canvas polygonálne plochy, opätovné používanie geometrie a obmedzenie zbytočných draw callov; cieľom je plynulý beh na Android zariadeniach aj pri veľkom počte objektov.
- **Paleta:** lesná zelená `#527B50`, zem `#A18A60`, voda `#7899A3`, drevo `#C58D55`, kameň `#69717B`, atmosféra `#D5C9A6`.

### Stav a úlohy
- [x] Overiť aktuálny vizuálny build v CI: run `49289674827` prešiel a obsahuje screenshot `test-results/starter-island-mobile.png`; screenshot bol vizuálne prezretý. Potvrdil, že prvý low-poly priechod ešte stále vytvára príliš výrazný diamantový raster.
- [~] Prvý renderovací priechod: ostrovné plochy, palmy, skaly, paprade, pracovný stôl a hráč dostali prvé geometrické úpravy v commite `637050e`. Zatiaľ nejde o hotový ani vizuálne schválený výsledok.
- [x] Stabilizovať browser smoke testy po prvom art passe: commit `6206086` upravil časové limity kolíznych kontrol a fokus canvasu; CI run `49289674827` úspešne dokončil unit testy, Playwright browser testy, produkčný Pages build aj deploy.
- [~] Prerobiť celý ostrov: členité pobrežie, prirodzené terénne plochy, výškové hrany, vegetačné skupiny, skalné formácie a polygonálnu vodu. Mobilný screenshot z runu `49289674827` bol prezretý; súčasné farebné/obrysové kosoštvorce stále pôsobia ako šachovnica. Nasledujúci renderovací priechod odstráni obrysy jednotlivých buniek a zjednotí základné materiálové farby.
- [ ] Zjednotiť všetky assety: hráč, zdroje, pracoviská, budovy, rastliny, zvieratá, predmety a UI.
- [ ] Každý vizuálny cyklus uzavrieť: browser test → screenshot → vizuálna kontrola → oprava → nový screenshot. Uvádzať presné cesty screenshotov; Android vzhľad označiť ako overený až po používateľovom teste.
- [ ] Overiť výkon pri veľkom počte dekorácií na Android zariadeniach; browser FPS nie je náhradou za fyzický test.

## 5. Hlavná roadmapa — v tomto poradí

### FÁZA A — Hrateľné jadro na jednom zariadení
**Cieľ:** otvoriť hru na Androide a naozaj ovládať postavu na ostrove. Toto je najbližšia priorita.

#### A1. Základ sveta
- [x] A1.1 Definovať jednotný svetový súradnicový systém a prevod izometrických súradníc. **Dôkaz:** commit `f2606ef`; CI `49159086695` — unit testy, lint, TypeScript, Playwright a produkčný build prešli.
- [x] A1.2 Pridať deterministický seed/random systém. **Dôkaz:** commit `d987cd9`; CI `49159086695` — opakovateľnosť, oddelenie prúdov, lint, TypeScript, Playwright a produkčný build prešli.
- [x] A1.3 Vytvoriť dáta jedného ručne navrhnutého ostrova: pobrežie, piesok, džungľa, vyvýšeniny a priechodné zóny. **Dôkaz:** commit `d8015cf`; CI `49159086695` — validácia hraníc, výšok, priechodnosti a súvislej pešej oblasti, plus celý webový testovací balík.
- [x] A1.4 Vykresliť ostrov z dát sveta, nie z jednej natvrdo nakreslenej ilustrácie. **Dôkaz:** commit `357b37e`; CI `49159979671` (pokus 2) — unit testy, Playwright, produkčný build aj Pages deploy prešli. Screenshoty: `test-results/starter-island-desktop.png` a `test-results/starter-island-mobile.png`.
- [x] A1.5 Oddeliť vizuálnu vrstvu od logiky terénu. **Dôkaz:** commit `14c81ae`; CI `49160306044` — formátovanie, ESLint, TypeScript a unit testy prešli. Dotazy neimportujú Phaser ani renderer.
- [x] A1.6 Pridať základné dekorácie a objekty s konzistentným izometrickým ukotvením. **Dôkaz:** commit `436cbdb`; Playwright testy rozšírené commitom `508e542`; CI `49209560198` — formátovanie, ESLint, TypeScript, unit testy, desktop/mobile browser testy, kontrola šiestich dekorácií po zmene viewportu, produkčný build aj Pages deploy prešli. Screenshoty: `test-results/starter-island-desktop.png` a `test-results/starter-island-mobile.png`.

#### A2. Hráč a ovládanie
- [x] A2.1 Vytvoriť hráčsku entitu s pozíciou, smerom, rýchlosťou a stavom idle. **Dôkaz:** `src/shared/player/player-entity.js`; `player-entity.test.js` pokrýva stabilný spawn na priechodnom teréne, smer, nulovú rýchlosť, validáciu a JSON round-trip. Finálna CI `49211801920` prešla.
- [x] A2.2 Pridať virtuálny joystick pre dotykové zariadenia. **Dôkaz:** migrácia a finálny JS commit `9a8da284`; `touch-joystick.test.js` overuje všetky smery, normalizované diagonály, dead-zone, clamp, multitouch, pustenie a cancel; Playwright `launch.spec.js` overuje dotykové posunutie a reset po pustení. CI `49211801920` — lint, 57 unit testov, browser smoke testy, Pages build a deploy prešli.
- [x] A2.3 Pridať klávesnicu a myš pre tablet. **Dôkaz:** `keyboard-mouse-input.js` mapuje WASD/šípky a myšou ťahaný smerový vstup na normalizovaný vektor; 9 unit testov pokrýva smery, diagonály, opačné klávesy, pustenie, multitouch ownership, kombinované vstupy a reset. Playwright overuje klávesnicu aj myš. CI `49212551629` — 66 unit testov, 4 browser testy, lint, formátovanie, produkčný build a Pages deploy prešli.
- [x] A2.4 Implementovať osem smerov pohybu relatívne ku kamere. **Dôkaz:** `player-movement.js` prevádza obrazový vstup cez izometrickú transformáciu, normalizuje svetovú rýchlosť, zachováva analógovú silu a podporuje rotáciu kamery; `player-renderer.js` zobrazuje dočasný ľudský placeholder. Unit testy pokrývajú osem smerov, diagonály, frame delta, rotáciu kamery, analógovú silu a validitu hráčskej entity. Playwright overuje pohyb joystickom aj klávesnicou. CI `49213942432` — 76 unit testov, 5 browser testov, formátovanie, ESLint a produkčný build prešli.
- [x] A2.5 Pridať zrýchlenie a spomalenie. **Dôkaz:** `player-movement.js` používa akceleráciu, brzdenie, postupnú zmenu vektora a pevné 60 Hz simulačné kroky. Unit testy pokrývajú rozbeh, limit rýchlosti, analógový vstup, spomalenie, zmenu smeru a rovnaký výsledok pri rôznych frame delta. Playwright overuje pokles rýchlosti po pustení ovládania a návrat do idle. CI `49214962305` — 78 unit testov, 5 browser testov, formátovanie, ESLint, produkčný build aj Pages deploy prešli.
- [x] A2.6 Pridať placeholder animáciu idle/chôdza a otáčanie v ôsmich smeroch. **Dôkaz:** commity 3079012, df4f9aa, 82b022b, oprava c065cf5; CI 49219553960 prešlo. Vizuál zostáva dočasný placeholder, nie finálna postava.
- [~] A2.7 Kamera sleduje hráča. Prvý pokus `4d61a39` iba zväčšil geometriu sveta a nebol skutočným zoomom kamery. Oprava aplikuje zoom 1.55× okolo hráča na terén, dekorácie, zdroje aj postavu; HUD ostáva nezväčšený. **Overené:** CI run `49257613147` prešiel vrátane unit testov, browser smoke testov, produkčného buildu a Pages deploy. Používateľ potvrdil, že kamera, zber aj odhodenie fungujú; zároveň upozornil, že konár je priveľký. Teraz sa zmenšuje samotná kresba konára bez zmeny zoomu kamery.
- [x] A2.8 Zapájať hranice sveta a kolízie s terénom. Implementácia v `src/shared/player/player-collision.js` a `src/client/game/scenes/boot-scene.js`; browser testy pokrývajú vodu, centrálnu skalnú formáciu a západnú hranicu ostrova. Finálny testovací commit `9f059c7`; CI run `49242189634` úspešne dokončil kontroly a Pages deploy. Screenshoty `player-shoreline-collision.png`, `player-rock-collision.png`, `player-island-boundary.png` a video pohybu boli vizuálne prezreté; pohyb sa zastaví pred prekážkami a hranicou. Používateľ potvrdil kontrolu kolízií na zariadení.
- [x] A2.9 Pridať základné interakčné cielenie. Modul `src/shared/player/interaction-targeting.js` vyberá najbližší povolený cieľ, kontroluje dosah a priechodnú priamu viditeľnosť; pri rovnakej vzdialenosti používa stabilné ID. Testy pokrývajú dosah, prekážku, vypnuté ciele, nerozhodný výber aj neplatné vstupy. CI `49244187491` — lint, unit testy, browser smoke testy, produkčný build a Pages deploy prešli. Cielenie zatiaľ nie je napojené na hernú akciu; to patrí do A3.1.

#### A3. Prvá skutočná herná slučka
- [x] A3.1 Pridať jeden zberateľný objekt (konár). Implementované: dátový model a jednorazové vyzdvihnutie, vykreslenie, výber cieľa cez A2.9, kláves E aj dotykové tlačidlo. Automatické testy dosahu/prekážky/jednorazového zberu a E2E zberu prešli v CI `49246261965`. **Android manuálne overenie:** používateľ potvrdil, že tlačidlo ZOBRAŤ sa zobrazí, konár po vyzdvihnutí zmizne a HUD ukáže „Konár ×1“ (2026-12-14).
- [x] A3.2 Inventár, odhadzovanie a lokálne ukladanie. Implementované: kapacita 12 slotov, HUD/panel, odhodenie a opätovný zber; nový `game-save.js` ukladá a obnovuje inventár, pozíciu hráča a stav zdrojov cez validovaný `localStorage` snapshot. Uloženie sa vykoná po zbere/odhodení; poškodené alebo nekompatibilné dáta sa ignorujú. **CI dôkaz:** workflow `49266534923` — formátovanie, ESLint, unit testy, všetkých 15 Playwright testov, produkčný Pages build aj deploy prešli. Nový E2E test potvrdzuje obnovenie inventára a vyzbieraných zdrojov po reloadnutí. Opravené aj balenie `dist` mimo `.gitignore` cez `pages-build.tar.gz`. **Android:** používateľ potvrdil batoh, odhodenie aj opätovný zber. Pretrvanie po obnovení stránky čaká na manuálne potvrdenie. Multiplayer bude neskôr používať autoritatívne serverové ukladanie, nie tento lokálny snapshot.
- [~] A3.3 Pridať jeden jednoduchý recept a pracovný bod. Pribudol pracovný stôl na ostrove a recept 1× konár → 2× drevený kolík; craft je povolený iba v dosahu stola, suroviny sa odoberú atomicky až keď sa výstup zmestí do inventára. Ovládanie C aj dotykové tlačidlo. Automatické testy pokrývajú dosah, chýbajúce suroviny, plný inventár, neznámy recept a uloženie výsledku. Oprava doplnila kláves C a izoluje E2E testy používajú explicitný štart `?fresh=1` na obídenie starého lokálneho uloženia a pred testom ho odstránia; test obnovy potom beží na normálnej URL a uloženie zachová. Uvoľnila sa aj tolerancia časovo citlivých kontrol hraníc. CI `49271816173`: unit testy, lint, všetkých 16 Playwright testov, produkčný build a Pages deploy prešli. Screenshot a video boli prezreté; pracovný stôl je na ostrove vykreslený, dopĺňam ešte samostatný screenshot stavu pripraveného craftingu pre jasnú kontrolu tlačidla. **A3.3 zostáva rozpracované do tejto vizuálnej kontroly a Android testu.**
- [~] A3.4 Prvý stavebný objekt – drevený prístrešok. `buildables.js` validuje umiestnenie na voľnom priechodnom teréne a odstup od iných prístreškov; `player-collision.js` blokuje pohyb cez objekt. Recept na pracovnom stole spotrebuje 1× konár + 2× drevený kolík. Save verzia 2 ukladá a validuje prístrešky; staré verzie sa migrujú a doplnia sa chýbajúce štartovacie zdroje. Unit testy pokrývajú umiestnenie, kolízie, recept a migráciu. Playwright overuje desktop/mobile render a reload. CI + Pages deploy `49310409946` prešli. Screenshoty prezreté: `test-results/starter-shelter-desktop.png`, `starter-shelter-mobile.png`, `starter-shelter-restored.png`. **Čaká na Android potvrdenie.**
- [~] A3.5 Základná textová spätná väzba je implementovaná pre zber, odhodenie, crafting a stavanie; úspech a chyba majú odlíšené farby, symboly ✓/! a krátku animáciu príchodu/odchodu. Playwright overuje úspešný zber/výrobu/odhodenie, chybu „Chýbajú materiály.“, symbol aj viditeľnosť. **Vizuálna kontrola:** CI run `49315389599` prešiel; prezreté video dôkazy `test-results/launch-shows-clear-error-f-f24c2--without-required-materials-chromium/video.webm` a `test-results/launch-collects-the-nearby-3b23c-iftwood-once-with-the-E-key-chromium/video.webm`; snímky z videí `error-mid.png` a `success-mid.png` v artefakte `quality-evidence`. **Zostáva:** Android čitateľnosť; zvuk až po rozhodnutí o audio štýle.
- [ ] A3.6 Urobiť prvý kompletný testovací cyklus na Androide: vstup do hry → pohyb → preskúmanie ostrova → zber → inventár → crafting → umiestnenie objektu. **Test:** bez blokujúcej chyby a s použiteľným dotykovým ovládaním.

**Výstup fázy A:** prvý skutočne hrateľný prototyp. Až po splnení A1–A3 sa začína multiplayer.

### FÁZA B — Súkromný online co-op pre dvoch
**Cieľ:** rovnaký svet funguje na dvoch samostatných Android telefónoch cez internet.

- [~] B1 Vybrať a overiť poskytovateľa účtov, relácie, servera a databázy. **Predbežný návrh:** Cloudflare Workers + SQLite Durable Object pre autoritatívny svet a WebSocket; Firebase Authentication pre identitu. Porovnanie limitov, rizík a akceptačné testy sú v docs/BACKEND_DECISION.md. **Ešte nehotové:** reálny dvojklientový prototyp, token verification, reconnect/hibernácia a meranie limitov; bez toho sa B1 neoznačí za dokončené.
- [ ] B2 Zaviesť účty a bezpečné prihlásenie. **Test:** oddelené identity, obnova relácie a odmietnutie neplatných tokenov.
- [ ] B3 Vytvoriť súkromný svet a pozvánku/kód pre presne dvoch hráčov. **Test:** tretí účet sa nepripojí.
- [ ] B4 Zaviesť autoritatívnu reláciu sveta. **Test:** iba jedna aktívna inštancia sveta, bezpečné spustenie a obnovenie.
- [ ] B5 Synchronizovať pozície a stavy oboch postáv. **Test:** pohyb druhého hráča je plynulý pri bežnej latencii a nestráca sa pri krátkom výpadku.
- [ ] B6 Zdieľať jednu zmenu sveta (zber objektu alebo postavenie objektu). **Test:** zmena sa zobrazí obom, nevzniknú duplikáty pri súbežnej akcii.
- [ ] B7 Ukladať svet, hráčov a inventáre. **Test:** odchod a návrat obnoví posledný potvrdený stav.
- [ ] B8 Otestovať odpojenie jedného hráča a pokračovanie druhého. **Test:** bezpečný stav odpojeného hráča a správne znovupripojenie.
- [ ] B9 Otestovať odchod oboch hráčov, pozastavenie a samostatné obnovenie sveta každým z nich. **Test:** svet sa nespúšťa dvakrát a neprebieha nežiadaná offline simulácia.
- [ ] B10 Urobiť reálny dvojtelefónový test na POCO X7 Pro a HONOR 90. **Test:** pozvánka, súbežný pohyb, spoločná zmena, uloženie, odpojenie a návrat.

**Výstup fázy B:** funkčný súkromný co-op základ. Bez neho sa hra nepovažuje za hotovú co-op hru.

### FÁZA C — Základný survival a zdroje
- [ ] C1 Definovať položky, kategórie, stacky a dátové schémy. **Test:** validácia a bezpečný round-trip.
- [ ] C2 Rozšíriť zber na drevo, kameň, rastliny a jedlo. **Test:** nástroje, dosah, vyčerpanie a obnova zdrojov.
- [ ] C3 Rozšíriť inventár o kapacitu, hmotnosť, rozmery a presúvanie. **Test:** plný inventár, delenie stackov a žiadna strata predmetov.
- [ ] C4 Pridať nástroje, výstroj, oblečenie, batohy a odolnosť. **Test:** vybavenie, opotrebenie, oprava a uloženie.
- [ ] C5 Pridať hlad, smäd a pitnú vodu. **Test:** deterministické zmeny, konzumácia a pauza sveta.
- [ ] C6 Pridať výdrž, únavu a spánok. **Test:** záťaž, regenerácia a spoločný súhlas pri preskočení noci.
- [ ] C7 Pridať zdravie, poškodenie a prvé zranenia. **Test:** správne zdroje poškodenia a ochrana pred neoprávnenými klientskymi zmenami.
- [ ] C8 Pridať liečenie, infekcie, otravy a tropické choroby po jednej. **Test:** účinky, liečba, spotreba predmetov a zotavenie.
- [ ] C9 Pridať stav downed, oživenie spoluhráčom a núdzový návrat. **Test:** časový limit, súbežné akcie a zachovanie spoločnej základne/výskumu.
- [ ] C10 Otestovať celý survival cyklus na oboch telefónoch. **Test:** uloženie, reconnect a žiadny postup potrieb počas pauzy sveta.

### FÁZA D — Základňa, stavanie a výroba
- [ ] D1 Voľné umiestňovanie a otáčanie stavebných dielov. **Test:** bez povinnej mriežky, voliteľné zarovnávanie.
- [ ] D2 Základy, podlahy, steny, okná, dvere, strechy a schody. **Test:** správne spojenie a kolízie.
- [ ] D3 Stabilita konštrukcie, poškodenie a opravy. **Test:** nepodopreté diely sa správajú podľa pravidiel.
- [ ] D4 Materiálový postup: prírodné materiály → kameň → kov/betón → pokročilé materiály. **Test:** recepty a odomykanie.
- [ ] D5 Spoločné sklady, kategórie, štítky a automatické triedenie. **Test:** obaja majú rovnaký prístup a kapacita sa neprekročí.
- [ ] D6 Pracovný stôl, stolárska a kamenárska dielňa. **Test:** recepty a fronty výroby.
- [ ] D7 Kováčska dielňa, hutnícka pec a spracovanie rúd. **Test:** vstupy, výstupy a palivo/energia.
- [ ] D8 Kuchyňa, chemická, elektronická a textilná/kožiarska dielňa. **Test:** recepty, materiály a ukladanie.
- [ ] D9 Elektrina, generátory a distribúcia energie. **Test:** výkon, odber a bezpečné vypnutie.
- [ ] D10 Dopravníky, potrubia a prepojené stroje. **Test:** bez straty/duplikácie predmetov a bez cyklického zaseknutia.
- [ ] D11 Automatické linky, skladovanie a distribúcia. **Test:** limity, fronty, zastavenie a obnovenie po uložení.
- [ ] D12 Základňové miestnosti, nábytok, svetlá, dekorácie, doky a obrana. **Test:** funkčnosť, prístupnosť a výkon.

### FÁZA E — Živý ostrovný svet a ekológia
- [ ] E1 Rozšíriť jeden ostrov o pláže, džungľu, mangrovy, skaly a výškové prechody. **Test:** hranice biome a priechodnosť.
- [ ] E2 Pridať procedurálne rozmiestnenie ostrovov podľa seedu; dôležité lokality zostávajú ručne navrhnuté. **Test:** reprodukovateľné generovanie.
- [ ] E3 Rozšíriť súostrovie smerom k približne 20–30 ostrovom. **Test:** distribúcia veľkostí, biomov a zdrojov.
- [ ] E4 Pridať stromy, rastliny a ich obnovu. **Test:** rast, zber a uloženie zmien.
- [ ] E5 Pridať bežné tropické zvieratá s optimalizovanou AI. **Test:** správanie v blízkosti aj na diaľku.
- [ ] E6 Pridať rozmnožovanie, populácie a ekologickú rovnováhu. **Test:** reprodukcia, nadmerný lov a obnova.
- [ ] E7 Pridať lov, rybolov a pasce. **Test:** nástroje, úlovky a férové odmeny.
- [ ] E8 Pridať záhrady, plodiny, skleníky, zavlažovanie a chov. **Test:** rast, sezóny, zber a pauza sveta.
- [ ] E9 Pridať varenie a konzervovanie jedla. **Test:** surové/uvarené jedlo, kazenie, sušenie, údenie a skladovanie.
- [ ] E10 Pridať počasie, sezóny, deň/noc a regionálne podmienky. **Test:** plynulé prechody a vplyv na hru.
- [ ] E11 Pridať búrky, blesky, horúčavu, chlad a sopečné riziká. **Test:** varovania, poškodenie a možnosti prípravy.
- [ ] E12 Definovať obmedzené správanie sveta počas neprítomnosti. **Test:** svet stojí, keď sú obaja offline; povolené výnimky sú ohraničené a testované.

### FÁZA F — More, cestovanie a prieskum
- [ ] F1 Pridať veslicu s ovládaním pre jedného alebo dvoch hráčov. **Test:** vstup, výstup, kolízie a synchronizácia.
- [ ] F2 Pridať náklad, opravy a vylepšenia lodí. **Test:** uloženie nákladu, poškodenie a obnova.
- [ ] F3 Pridať pokročilejšie lode a navigačné vybavenie. **Test:** technologické odomknutie a cestovanie.
- [ ] F4 Pridať mapu ostrova, ktorá sa odhaľuje prieskumom. **Test:** spoločné objavy oboch hráčov.
- [ ] F5 Pridať jaskyne, vraky, ruiny a skryté lokality. **Test:** prístup, odmeny a opätovné načítanie.
- [ ] F6 Pridať plytké potápanie a kyslíkové limity. **Test:** bezpečný návrat a záchrana.
- [ ] F7 Pridať potápačskú výstroj, hlboké oblasti a podmorské laboratóriá. **Test:** vybavenie, tlak/kyslík a kooperácia.
- [ ] F8 Pridať podmorskú faunu, rastliny a zdroje. **Test:** AI a výkon pod vodou.
- [ ] F9 Pridať neskoršie podvodné vozidlá/ponorky. **Test:** ovládanie, náklad a multiplayer.

### FÁZA G — Výskum, príbeh a dlhodobý postup
- [ ] G1 Pridať prirodzený rast zručností používaním činností. **Test:** správny rast a žiadne zneužiteľné opakovanie.
- [ ] G2 Pridať spoločný technologický strom. **Test:** rovnaké odomknutia na oboch účtoch.
- [ ] G3 Pridať výskumné dáta, vzorky, plány a laboratórne zariadenia. **Test:** požiadavky a odmeny.
- [ ] G4 Pridať objavovanie receptov experimentovaním a nálezmi. **Test:** záznam objavu a synchronizácia.
- [ ] G5 Pridať spoločný denník, dokumenty, nahrávky a príbehové stopy. **Test:** spoločný postup a bez povinného časového tlaku.
- [ ] G6 Pridať tajomné technologické lokality a postupné odhaľovanie udalosti na mori. **Test:** míľniky, podmienky a kooperatívne objavy.
- [ ] G7 Pridať nové oblasti/ostrovy a dlhodobé ciele po hlavnom odhalení. **Test:** pokračovanie hry bez umelého konca.

### FÁZA H — UI, vizuál, optimalizácia a dokončenie
- [ ] H1 Dokončiť mobilné HUD, inventár, mapu, crafting, výskum a správu základne. **Test:** čitateľnosť na oboch telefónoch.
- [ ] H2 Dokončiť jednotný vizuálny štýl terénu, postáv, zvierat, stavieb a predmetov. **Test:** žiadne miešanie nekompatibilných štýlov.
- [ ] H3 Pridať finálne animácie, efekty, zvuky a prístupnosť. **Test:** vypínateľné náročné efekty a správne stavy.
- [ ] H4 Pridať nízku/strednú/vysokú kvalitu a adaptívne nastavenia. **Test:** stabilný výkon bez prehrievania pri dlhšom hraní.
- [ ] H5 Profilovať FPS/frame time, pamäť, batériu, teplotu, sieť a veľkosť sveta. **Test:** merania na POCO X7 Pro aj HONOR 90.
- [ ] H6 Otestovať bezpečnosť, účty, pozvánky, oprávnenia, ukladanie, zálohy a obnovu. **Test:** pokusy o neoprávnený prístup a poškodené uloženia.
- [ ] H7 Urobiť kompletnú regresiu všetkých systémov na oboch telefónoch. **Test:** žiadne blokujúce chyby, duplikované predmety ani rozdielny stav sveta.
- [ ] H8 Pripraviť Android release build, inštaláciu, zálohu a obnovu. **Test:** čistá inštalácia a upgrade na oboch telefónoch.
- [ ] H9 Používateľ odohrá dohodnutý testovací priechod a potvrdí prijatie verzie. **Test:** zaznamenané pripomienky a opravené kritické chyby.

## 5. Technické pravidlá a overovanie

### Povinná prevencia chýb pred každým commitom (2026-12-14)

Toto je záväzná kontrolná brána pre každú technickú aj vizuálnu zmenu. Cieľom je zachytiť chyby skôr, než sa dostanú do `main` alebo k používateľovi.

1. **Najprv zistiť, až potom meniť:** načítať aktuálny kód, volajúcich, závislosti, dátové kontrakty a súvisiace testy. Pri nejasnom správaní nesmie implementácia vychádzať z odhadu.
2. **Vopred určiť riziká a regresie:** spísať, ktoré systémy môže zmena ovplyvniť, aké invarianty musia zostať zachované a ktoré existujúce scenáre sa musia zopakovať.
3. **Overiť matematiku a súradnice samostatne:** pri pohybe, kamere, projekcii, kolíziách a geometrii najprv skontrolovať transformačné vzťahy na konkrétnych vstupoch a všetkých smeroch/hraniciach; až potom ich implementovať.
4. **Testovať viac než nový prípad:** pridať alebo upraviť unit testy pre normálne, nulové, hraničné a kombinované vstupy; E2E testy musia pokrývať aj susedné existujúce správanie a regresie.
5. **Pred commitom spustiť celý relevantný balík:** formatter, lint, všetky unit testy, všetky relevantné E2E/browser testy a produkčný build. Ak lokálne prostredie niektorý test nevie spustiť, nesmie sa predstierať, že prešiel; obmedzenie a náhradný dôkaz treba zapísať.
6. **Urobiť nezávislú kontrolu diffu:** skontrolovať každý zmenený riadok, importy, duplicity, nepoužité premenné, vedľajšie účinky, hranice systémov a to, či testy naozaj dokazujú požadované správanie.
7. **Žiadne oslabovanie testov kvôli zelenému CI:** pri zlyhaní najprv preskúmať logy, trace/video a skutočný stav hry. Časové limity upravovať iba pri preukázanom časovom probléme; očakávania kolízií, smerov a výsledkov sa nesmú meniť tak, aby zakryli regresiu.
8. **Commit je povolený až po lokálnom úspechu kontrolnej brány.** Po commite musí prejsť aj GitHub CI a deploy. Pri zlyhaní sa ďalší commit nevytvára naslepo; najprv sa nájde príčina a oprava sa znovu otestuje.
9. **Po každej oprave opakovať celý dotknutý regresný balík**, nielen test, ktorý predtým zlyhal. Stav úlohy sa označí ako hotový až po úspešnom CI a požadovanom vizuálnom/Android overení.
10. **Používateľ nie je náhradný QA:** používateľ poskytuje hernú spätnú väzbu a vykonáva iba testy, ktoré vyžadujú reálne Android zariadenie alebo subjektívne posúdenie. Technické chyby musí čo najskôr zachytiť automatizované testovanie a vlastná kontrola pred commitom.

### Bežný vývojový cyklus
1. Vyber najbližšiu nedokončenú úlohu v roadmap.
2. Prečítaj súvisiaci kód a testy.
3. Implementuj iba rozsah danej úlohy.
4. Pridaj automatické testy pre logiku a Playwright smoke/E2E test pre správanie v prehliadači, keď je to vhodné.
5. Spusť formátovanie, lint, unit testy, E2E a produkčný Pages build. Projekt používa čistý JavaScript; TypeScript ani typová kontrola sa už nespúšťajú.
6. Oprav všetky zlyhania a zopakuj celý balík.
7. Až po úspechu vytvor jeden commit priamo na `main`.
8. Over commit a CI; potom aktualizuj stav tejto úlohy a jej dôkaz.
9. Pri každej zmene hry, ktorá ovplyvňuje obraz, pohyb, animácie, ovládanie, kameru alebo UI, je **povinná vizuálna kontrola screenshotmi aj videom**. Nestačí iba úspešný unit/E2E test ani kontrola súradníc.
10. Vytvor screenshoty relevantných stavov a video celého dôležitého priebehu (napr. pohyb, zmena smeru, zastavenie, interakcia). Screenshoty aj video si skutočne prezri a skontroluj chyby, plynulosť, vizuálne artefakty a správanie na cieľovom rozložení.
11. Ak nájdeš problém, oprav ho a zopakuj celý vizuálny cyklus: test → screenshot + video → kontrola → oprava → nový screenshot + video → opätovná kontrola. Úloha sa nesmie označiť ako hotová, kým nie sú skontrolované oba typy dôkazov.
12. Dočasné screenshoty a videá ukladaj do testovacích artefaktov alebo dočasne do repozitára; po kontrole ich odstráň z pracovného stromu/repozitára, ak nie sú výslovne určené ako trvalé herné assety. V pláne ponechaj stručný záznam, čo sa kontrolovalo a s akým výsledkom.

### CI a nástroje
- Node.js 24.24.0 LTS a npm 11.21.3 sú pevný baseline.
- Bežné commity spúšťajú webové kontroly a GitHub Pages deploy.
- Pages build artefakt sa pripravuje v samostatnom jobe `upload-pages` a až následne nasadzuje v jobe `deploy-pages` (commit `b830fd4`). Tým sa odstránil race condition pri okamžitom čítaní artefaktu v deploy jobe. Overené runom `49303847307`.
- Android Gradle/APK zostáva manuálny krok až pri natívnom míľniku; nesmie spomaľovať každú hernú zmenu.
- Závislosti sa nemenia bez kompatibilitnej kontroly a úspešnej CI.
- Žiadne platené služby bez samostatného súhlasu. Bezplatné limity poskytovateľov treba overiť pred výberom a opakovane pri zmenách cien/limitov.

### Dokončenie úlohy
Úloha je dokončená iba vtedy, keď:
- implementácia zodpovedá jej opisu,
- automatické testy pokrývajú kritické správanie,
- relevantná regresia prešla,
- pri vizuálnych/herne viditeľných zmenách boli povinne vytvorené a skutočne skontrolované screenshoty aj video; chyby boli opravené a dôkazy po kontrole znovu zachytené,
- Pages build/deploy prešiel, ak sa týka klienta,
- stručný záznam kontroly screenshotov a videa aj ostatný dôkaz je zapísaný pri úlohe,
- používateľský test je vyžiadaný iba vtedy, keď je potrebný reálny telefón alebo subjektívne prijatie.

### Oprava smerovania ovládania (2026-12-14)
- Používateľ nahlásil invertované smery. Príčina: joystick/klávesnica posielali screen-space vektor, ktorý pohyb interpretoval ako izometrické world-space osi.
- `src/shared/player/player-movement.js` teraz prevádza screen-space vstup inverznou 2:1 izometrickou projekciou a normalizuje výsledný world vektor pred aplikovaním rýchlosti. Opravená aj normalizácia, ktorá predtým iba orezávala vektory nad jednotkovú dĺžku.
- Pri regresii sa potvrdilo, že kolízny systém zámerne umožňuje kĺzanie po hrane, keď je zablokovaná iba jedna svetová os. Test brehu preto teraz čaká na skutočný kontakt s prekážkou, overuje zablokovanie aspoň jednej osi a po uvoľnení vstupu kontroluje bezpečné zastavenie. Test pohybu v ôsmich smeroch používa uzavretú trasu vo vnútri ostrova, aby predčasne nenarazil na pobrežie.
- Vizuálne dôkazy z finálneho CI boli prezreté: `test-results/player-shoreline-collision.png`, `player-rock-collision.png`, `player-island-boundary.png`, `player-movement-review.png` a video `test-results/player-movement-video-reco-56f33-tion-player-movement-review-chromium/video.webm`.
- **Overenie:** CI run `49303847307` — formátovanie, lint, unit testy, všetkých 16 Playwright browser testov a produkčný Pages build prešli. GitHub Pages deploy takisto úspešne skončil; stránka: https://nosayy.github.io/Island-Survival-Coop/. Zmeny testov a CI workflow sú v commitoch `61495f9`, `b830fd4`, `02bd133` a `e7d0fda`.
- **Zostáva:** používateľské potvrdenie nového smerovania priamo na Androide. Automatické browser testy nenahrádzajú fyzický test joysticku a klávesnice.

## 6. Aktuálna ďalšia úloha

**A3.5 — Dokončiť spätnú väzbu na interakcie.** Textové notifikácie, symboly úspechu/chyby a krátka animácia sú implementované a browser testované. Zostáva Android čitateľnosť a neskoršie rozhodnutie o audio štýle.

**A2.7:** skutočný zoom 1.55× potvrdil používateľ na Androide; posledná úprava mierky konára je 72 % a čaká iba na subjektívne potvrdenie veľkosti. **A3.2:** odhadzovanie a opätovný zber už používateľ potvrdil. Lokálne ukladanie inventára, pozície a stavu zdrojov je nasadené; CI `49266534923` prešlo vrátane reload testu. A3.3 má implementovaný prvý pracovný stôl a recept; browser testy prešli, čaká Android potvrdenie. A3.4 prístrešok je nasadený a overený v CI `49310409946`; čaká Android potvrdenie. Multiplayer neskôr prejde na serverové ukladanie.

## 7. Zmena rozhodnutí
Potvrdené herné rozhodnutia sa nemenia potichu. Ak používateľ niečo opraví, uprav túto jednu kanonickú sekciu a všetky priamo dotknuté úlohy. Staré rozporné poznámky sa nepridávajú na koniec dokumentu. História commitov slúži ako audit; tento plán má zostať aktuálny, stručný a čitateľný.


## 8. Čo má používateľ overiť na Androide

Tieto kontroly sú manuálne a označujú sa až po potvrdení používateľa. Automatické CI ich nenahrádza.

- [x] Otvoriť hru na telefóne a potvrdiť, že sa ostrov načíta bez čiernej obrazovky alebo chybového hlásenia. **Používateľ: OK (2026-12-14).**
- [~] Pohybovať postavou joystickom vo všetkých smeroch; potvrdiť zastavenie pri vode, skalách a hranici ostrova. Pôvodný test bol potvrdený používateľom (2026-12-14), ale následná oprava invertovaných smerov zmenila prevod ovládania. Kolízne browser testy opäť prešli v CI `49303847307`; nové Android potvrdenie ešte čaká.
- [x] Prísť ku konáru a stlačiť ZOBRAŤ; potvrdiť zobrazenie tlačidla, zmiznutie konára a „Konár ×1“ v HUD. **Používateľ: OK (2026-12-14).**
- [x] Otvoriť a zavrieť batoh dotykovým tlačidlom. **Používateľ: OK (2026-12-14).**
- [x] Zavrieť a znovu otvoriť batoh; potvrdiť, že predmet zostane v inventári. **Používateľ: OK (2026-12-14).**
- [x] Overiť, že konár zostáva na pôvodnom mieste vo svete po odchode hráča. **Používateľ: OK (2026-12-14).**
- [x] Overiť skutočné priblíženie celej scény kamerou vrátane hráča, terénu a predmetov. **Používateľ: obraz je teraz bližší a lepšie viditeľný (2026-12-14); CI + Pages deploy `49257613147` prešli.**
- [~] Doladiť veľkosť konára po skutočnom zoomovaní. Používateľ potvrdil funkčný zber aj odhadzovanie, ale konár je priveľký; upravená mierka kresby na 0.72× pôvodnej veľkosti. CI odhalila race condition v E2E teste (stláčal E pred pripravením interakčného cieľa); test teraz explicitne čaká na cieľ pred zberom. Čaká na opakovanú CI a Android potvrdenie.
- [x] Overiť, že sa v otvorenom batohu zobrazuje tlačidlo ODHODIŤ a že sa dá použiť. **Používateľ potvrdil funkčnosť (2026-12-14).**
- [x] Overiť, že odhodený predmet spadne do sveta a dá sa znovu zdvihnúť. **Používateľ potvrdil funkčnosť (2026-12-14).**
- [ ] Overiť na Androide, že po obnovení stránky zostane inventár aj stav zdrojov zachovaný. **Lokálne ukladanie je nasadené; čaká na manuálne potvrdenie.**
- [ ] Overiť na Androide prvý crafting: zobrazenie tlačidla pri pracovnom stole, premena 1× konár na 2× drevený kolík a zachovanie výsledku po obnovení stránky. **Čaká na manuálne potvrdenie.**

**Výsledok manuálneho testu:** používateľ pred opravou smerovania potvrdil základný ostrov, pohyb a kolízie, zber, batoh a ukotvenie konára; potvrdil aj skutočné priblíženie, zber a odhadzovanie. Po oprave inverznej izometrickej projekcie zostáva nové Android potvrdenie smerov joysticku/klávesnice otvorené. Konár bol zmenšený na 72 % a čaká na subjektívne potvrdenie veľkosti. Lokálne ukladanie je nasadené a automaticky overené v Playwright; čaká na potvrdenie po obnovení stránky na Androide. Pracovný stôl a crafting sú nasadené; automatické testy a vizuálna kontrola screenshotov/videa prešli, čaká sa na Android potvrdenie.
