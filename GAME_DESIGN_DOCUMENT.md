# 🏝️ ARCHIPELAGO SURVIVAL (Pracovný názov)
**Žáner:** 2.5D Izometrický Hardcore Survival / Base-Building / Co-op (inšpirované *Project Zomboid*, *Raft* a *Subnautica*)  
**Cieľová platforma:** Mobilné zariadenia (prehliadač / PWA, dotykové tlačidlá a joystick) + podpora PC  
**Technológia:** HTML5 Canvas / WebGL, Vanilla JS (ES Moduly), PeerJS (WebRTC Co-op)

---

## 1. Základný koncept a Herná slučka (Game Loop)

Hráč sa zobudí ako stroskotanec na malom opustenom ostrove bez výbavy. Cieľom je prežiť, pochopiť ekosystém súostrovia, postaviť si plť, preskúmať vzdialené ostrovy obývané prírodnými aj technologickými monštrami, zostrojiť **ponorku** pre prieskum podmorského sveta a nakoniec opraviť centrálny komunikačný maják (alebo ovládnuť súostrovie v nekonečnom sandboxe).

### Fázy progresie:
1. **Fáza 1: Stroskotanec (Štartovací ostrov – Tutoriál 2–3 min)**
   * Zber naplaveného dreva, kameňov, chalúh a kokosov na pláži.
   * Výroba základných nástrojov (kamenná sekera, oštep), zapálenie ohňa a stavba prvej **provizórnej plte (2×2)**.
   * *Po ukončení tutoriálu končí ochrana a nastupuje ostré prežívanie.*
2. **Fáza 2: Lovec a Staviteľ (Vnútorné ostrovy – Tier 1 & 2)**
   * Plavba plťou na lesné a skalnaté ostrovy.
   * Tichý lov plachej zveri (srny, kraby) a obrana pred predátormi (diviaky, vlci).
   * Spracovanie kože na sušiaku -> **výroba batohu** (väčšia nosnosť) a brnenia.
   * Stavba pevného prístrešku / domu na ostrove, rybolov a plytké potápanie pri vrakoch.
3. **Fáza 3: Prieskumník ruín (Vzdialené Tech-ostrovy – Tier 3)**
   * Ostrovy so zvyškami bio-mechanických laboratórií.
   * Súboje s **technologickými zvieratami** (využívanie slabín, EMP, pasce).
   * Zisk *servomotorov, batérií, optických senzorov a titánových plátov* -> pokročilý crafting (elektrina na základni, solárne panely, motorová plť, potápačská výstroj).
4. **Fáza 4: Hlbočina a Ponorka (Nová kapitola – Abyssal Zone)**
   * Stavba **mini-ponorky** v lodenici na základni.
   * Zostup do podmorských kaňonov a zatopených komplexov (sonar, reflektory, mechanické rameno).
   * Zisk hlbokomorských kryštálov a dátových diskov -> súboj s hlbinným Leviatanom -> oprava finálneho vysielača.

---

## 2. Tempo hry, Počasie a Zomboid Survival Mechaniky

* **Časový cyklus:** **10 minút deň / 10 minút noc** (1 celý herný deň = 20 reálnych minút).
* **Príliv a odliv:** Každých 12 herných hodín sa hladina mora zdvihne/klesne o 1 dlaždicu. Pri odlive sa odhalia mušle, kraby a uviaznuté debny; stavba príliš nízko na pláži bude zaplavená.

### Stav postavy (Health & Moodles):
* **Hlad a Smäd:** Klesajú rýchlejšie pri behu, rúbaní a horúčave.
* **Teplota tela:**
  * *Úpal (cez deň na slnku bez strechy/klobúka):* Rýchla strata vody a energie.
  * *Podchladenie (v noci alebo v daždi):* Pomalší pohyb, trasenie rúk (horšia presnosť).
* **Konkrétne zranenia (vyžadujú cielenú liečbu):**
  * *Krvácanie:* Postupne uberá HP a priťahuje predátory na dvojnásobnú vzdialenosť. Liečba: **Obväz** + dezinfekcia (bylinná tinktúra / alkohol).
  * *Zlomenina / Podvrtnutie:* Zákaz šprintu, -50 % rýchlosť. Liečba: **Dlaha** (palice + povraz).
  * *Otrava jedlom/vodou:* Zvracanie, dehydratácia. Liečba: **Živočíšne uhlie** z ohniska + čistá voda.
* **Váha a Nosnosť:**
  * Začiatočná nosnosť bez batohu: **16 kg**.
  * Kožený batoh (Tier 1): **26 kg** | Zosilnený batoh (Tier 2): **36 kg** | Exo-rám (Tier 3): **45 kg**.
  * Preťaženie spomaľuje chôdzu a bráni v úskoku.
* **Kazenie jedla a Konzervovanie:**
  * Surové mäso sa pokazí za 1 deň -> **Udiareň** (vydrží 7 dní) alebo **Solenie** (trvanlivé).

---

## 3. RPG Skill Systém a Vlastnosti (Traits)

Na začiatku hry si hráč zvolí **2 pozitívne a 2 negatívne vlastnosti** (napr. *Stopár, Stolár, Silný chrbát* vs. *Krátkozraký, Ťažkopádny, Zimomravý*).

### Zručnosti (Level 0 – 10, rastú používaním):
1. **Zber a Prežitie (Foraging):** Odhaľovanie liečivých bylín, hniezd a vzácnejšieho šrotu na pláži.
2. **Lov a Stealth (Hunting):** Menší zvukový kruh pri zakrádaní, vyššia presnosť luku/kuše, lepšia výťažnosť kože bez jej poškodenia.
3. **Stolárstvo (Carpentry):** Odomyká pokročilé steny, dvere, sušiaky, poschodia a väčšie trupy pltí.
4. **Kováčstvo a Mechanika (Engineering):** Tavenie rudy, oprava tech-dielov, solárne siete, motor a stavba ponorky.
5. **Medicína (First Aid):** Rýchlejšie obväzovanie a výroba silných liečiv.

> **Penalizácia za smrť:** Ak hráč zomrie a parťák ho do 60 s neoživí, telo s batohom ostáva na ostrove. Nová postava začína na základni s 0 XP v skilloch a musí si doplávať po svoje veci.

---

## 4. Ekosystém Zvierat a Tech-Monštier

Zvieratá majú **zorný uhol (kužeľ dohľadu), sluchový kruh a čuch (reaguje na smer vetra a krvácanie)**.

### Prírodná fauna (Ostrovy Tier 1 & 2):
* **Plachá zver (Kraby, Zajace, Srny):** Pri behu alebo prístupe po vetre utečú. Vyžadujú **Stealth (prikrčenie)**, luk alebo pasce.
* **Teritoriálna zver (Diviak, Medveď):** Najprv varujú zavrčaním. Útočia len pri narušení priestoru.
* **Predátory (Vlci, Pumy):** Lovia v noci a v svorkách, cítia krv na diaľku, boja sa ohňa.

### Technologické zvieratá (Tech-ostrovy Tier 3):
* **Scan-Hound (Mechanický pes):** Hliadkuje s laserovým kužeľom. *Slabina:* Dážď/voda skratujú senzory; úder zozadu do batérie. *Drop:* Batérie, optické senzory, káble.
* **Iron-Boar (Obrnený diviak):** Spredu nepriestrelný, útočí priamym nájazdom. *Slabina:* Po úskoku do strany narazí do prekážky a odhalí chladič na chrbte. *Drop:* Servomotory, hydraulika, kovový šrot.
* **Stalker-Raptor (Kyber-lovec):** Skáče z úkrytu, pred skokom vydá kovové cvaknutie. *Slabina:* EMP šípy / granáty. *Drop:* Titánové pláty, procesory.

---

## 5. Rybolov, Potápanie a Podmorský svet (Ponorka)

* **Rybolov:** Udica z brehu/plte alebo rybárske pasce (vrše). Lov rýb a elektrických úhorov (bio-články).
* **Potápanie:**
  * *Plytčina (30 s kyslíka):* Zber perál, mušlí, rias a prehľadávanie plytkých vrakov.
  * *Hlbšia voda (Potápačská maska + kyslíková fľaša):* Zatopené laboratóriá s mikročipmi a titánom. Nebezpečenstvo: žraloky, medúzy, podvodné sondy.
* **Mini-Ponorka (Endgame vozidlo):**
  * Stavia sa v lodenici z tech-komponentov.
  * Vybavenie: vlastný kyslík, batéria, predné reflektory do tmy hlbočiny, **sonarový pulz** (odhalí obrysy terénu a monštier), mechanické rameno na ťažbu kryštálov a harpúnové/EMP delo.
  * V hlbočine hliadkujú obrovskí mechanickí Leviatani (napr. *Mecha-Manta*, *Hlbinný Kraken*).

---

## 6. Mobilné Ovládanie a UI (Ergonómia pre palce)

* **Ľavý palec:** Virtuálny joystick (jemný pohyb = tichá chôdza, plný = beh).
* **Pravý palec:**
  * **Hlavné kontextové akčné tlačidlo:** Automaticky mení ikonu podľa blízkeho objektu (Zobrať, Rúbať, Útok, Kormidlovať, Potopiť sa).
  * **Tlačidlo Stealth:** Prepínač prikrčenia (zobrazí kužele dohľadu zvierat a zvukový kruh).
  * **Tlačidlo Úskok (Dodge):** Rýchly úskok do strany proti útokom.
  * **Spodný Hotbar (5 slotov):** Rýchly výber nástroja, zbrane, obväzu, jedla alebo baterky.
* **Inventár & Crafting:** Prehľadná mriežka s ukazovateľom hmotnosti (`kg`) a automatickým filtrom receptov, ktoré je možné okamžite vyrobiť.

---

## 7. Co-op pre 2 Hráčov (PeerJS / WebRTC)

* **Architektúra Host-Client:** Host simuluje svet (`60 FPS`) a synchronizuje stav klientovi (`20 tickov/s`) s interpoláciou. Svet sa generuje z jedného `seed` čísla.
* **Co-op synergie:**
  * Prenášanie ťažkých klád a debien vo dvojici plnou rýchlosťou.
  * **Plť:** Jeden kormidluje, druhý ovláda plachtu, strieľa z luku alebo opravuje poškodené brvná v búrke.
  * **Ponorka:** Jeden pilotuje a ovláda sonar, druhý obsluhuje reflektor, zberné rameno a harpúnu.
  * **Oživovanie:** 60-sekundové okno na stabilizáciu padnutého parťáka obväzom.

---

## 8. Technická Architektúra a Vykresľovanie (60 FPS na mobile)

### Štruktúra projektu:
```text
/
├── index.html              # Hlavná obrazovka, mobilné HUD a kontextové tlačidlá
├── style.css               # Responzívne dotykové UI, inventár a crafting
└── src/
    ├── main.js             # Herná slučka (60 FPS), správa stavov a ukladanie (localStorage/JSON)
    ├── engine/
    │   ├── iso.js          # 2.5D izometria (64x32 px), Z-sorting, priehľadnosť striech
    │   ├── lighting.js     # Kužeľ dohľadu (FOV), nočná tma, svetlo ohňa a reflektorov ponorky
    │   └── renderer.js     # Viewport culling, predkreslené chunky terénu, vodný filter
    ├── world/
    │   ├── islandGen.js    # Deterministický generátor súostrovia (Ring 0 až Ring 3)
    │   ├── underwater.js   # Podmorská mapa, vraky, hlbinné jaskyne a sonar
    │   └── weather.js      # Cyklus 10m deň / 10m noc, vietor, búrky, príliv a odliv
    ├── entities/
    │   ├── player.js       # Pohyb, stealth, inventár, váha, zranenia, RPG skilly
    │   ├── animals.js      # AI stavový automat (FSM), zmysly, stopy, tech-zvieratá
    │   └── vehicles.js     # Modulárna plť (2D grid na vode) a mini-ponorka
    ├── systems/
    │   ├── crafting.js     # Databáza predmetov, recepty, sušiak na kožu, udiareň
    │   └── building.js     # Stavba prístreškov, stien, elektrickej siete a lodenice
    └── net/
        └── coop.js         # PeerJS synchronizácia pre 2 hráčov
```

---

## 9. Záväzná Roadmapa vývoja

Poradie je zámerne nastavené podľa závislostí systémov. Každý míľnik sa najprv vytvorí v greybox podobe, potom sa doplní grafika a efekty. Vsuvky sa implementujú až po základnom míľniku, ku ktorému patria.

### M1 — Štartovací ostrov a základné prežitie
1. Stabilizácia jadra: pohyb, kolízie, hranice ostrova, zber, inventár a Save/Load.
2. Mobilný HUD a One-Tap inventár: čitateľné karty, kontextové akcie, hotbar a použitie predmetov.
3. Úvodná slučka: sekera, oštep, ohnisko, krabia pasca, orientačné body, vraky/kufre a plť 2×2.
4. Mobilné a vizuálne overenie: portrait/landscape, noc, lifecycle pauza a obnova uloženia.
**Hotovo, keď:** hráč dokáže na Androide začať, prežiť, vyrobiť výbavu a plť a bezpečne pokračovať po opätovnom otvorení hry.

### M2 — Základňa, plť a súostrovie
1. Ghost Placement, steny, dvere, strechy a priehľadnosť interiéru.
2. Truhlice, ukladanie koristi a interakcie so základňou.
3. Funkčná plť Tier 1: pohyb po vode, nastupovanie/vystupovanie, kotvenie a rozšírenie 2×2 až 3×3.
4. Tematické ostrovy, Ring 1, procedurálne pobrežia a príliv/odliv.
5. Živé ostrovné hlavné menu, Pokračovať/Nová hra/Nastavenia, tri save sloty a JSON import/export.
6. Tier 2 plachetnica/katamarán 3×4 ako upgrade existujúcej plte.
**Hotovo, keď:** hráč postaví základňu, uloží korisť, preplaví sa na ďalší ostrov a bezpečne pristane.

### M3 — Prírodný ekosystém, lov a RPG
1. AI zmysly: FOV s prekážkami, sluch, čuch a vietor.
2. Plachá, teritoriálna a predátorská fauna; lov, pasce, mäso a koža.
3. Sušiak, kožený batoh a rozšírenie nosnosti.
4. Zranenia, liečba, traits a skilly 0–10; plnohodnotné použitie oštepu a boj.
**Vsuvka A:** Goliath-Krab, Tieňový Leopard, hádzanie kameňov a pachové maskovanie.
**Hotovo, keď:** zvieratá vierohodne reagujú na hráča a prostredie a celý cyklus lovu, spracovania a RPG progresu funguje.

### M4 — Rybolov, potápanie, počasie a zvuk
1. Rybolov z brehu/plte, pasce a spracovanie úlovku.
2. Plytké potápanie, kyslík, vraky a elektrický úhor.
3. Vietor, dážď, búrky a ich vplyv na more a príliv.
4. Procedurálne Web Audio a vizuálny zvukový radar napojený na herné udalosti.
5. Grafické profily, zoom/pinch, Touch Customizer a haptika.
**Hotovo, keď:** hráč dokáže loviť ryby, bezpečne preskúmať plytkú vodu a reagovať na počasie a zvukové hrozby.

### M5 — Tech-ostrovy a pokročilá technológia
1. Tech-ostrovy, ruiny, zamknuté kontajnery a nové suroviny.
2. Scan-Hound, Iron-Boar a Stalker-Raptor so slabinami a dropmi.
3. Elektrina, solárne panely, batérie, senzory a EMP výbava.
4. Tier 3 expedičná loď 4×6 s motorom, kajutou, respawn posteľou a zadným dokom/žeriavom.
**Vsuvka B:** Volt-Weaver, Flare-Owl, Mimic-Turret a preprogramovaný Tech-pes.
**Hotovo, keď:** hráč dokáže získať technologické komponenty, zvládnuť základné tech-hrozby a pripraviť loď na hlbokú expedíciu.

### M6 — Ponorka, Abyssal Zone a finále
1. Mini-ponorka a funkčné spúšťanie cez žeriav expedičnej lode.
2. Podmorská navigácia: kyslík, batéria, sonar, reflektory a mechanické rameno.
3. Zatopené komplexy, kryštály a dátové disky.
4. Finálny boss, oprava komunikačnej veže a pokračovanie v sandboxe.
**Vsuvka C:** dynamické vraky po búrke a Abyssal Leviathan.
**Hotovo, keď:** podmorská kapitola má kompletnú hrateľnú slučku a jasné zakončenie.

### M7 — Online co-op a finálna optimalizácia
1. PeerJS miestnosti, pripájanie a obnovenie spojenia.
2. Autoritatívny host, synchronizácia 20 tickov/s a interpolácia.
3. Spoločný svet, základňa, plavidlá, inventáre a loot bez duplicitných akcií.
4. Oživovanie, Radial Wheel pingy a testy výpadku siete na dvoch Android zariadeniach.
5. Finálna optimalizácia výkonu, pamäte, renderingu a release testy.
**Hotovo, keď:** dvaja hráči stabilne hrajú v jednom zdieľanom svete cez internet.

### Závislosti, ktoré sa nesmú preskočiť
- Zvieratá a vizuálny zvukový radar potrebujú najprv reálne herné udalosti hluku a systém zmyslov.
- Plachetnica Tier 2 potrebuje funkčnú plť Tier 1 a more.
- Tier 3 loď a tech crafting musia predchádzať mini-ponorke.
- Co-op sa začína až po stabilnom singleplayeri, ukladaní a synchronizovateľnom stave sveta.
- Grafické profily a efekty sa dolaďujú až po stabilnej funkčnej geometrii a mobilnom výkone.
## 10. Doplnenie dizajnu: Evolúcia plavidla a detailné mobilné UI

Toto doplnenie spresňuje postupný vývoj jedného plavidla. Plť sa pri postupe nezahadzuje, ale rozširuje a spevňuje na vode alebo v lodenici.

### 10.1 Hull Upgrade System

**Tier 1 — Provizórna plť (2×2 až 3×3 brvná)**
- Materiál: naplavené drevo, liany a kokosové vlákna.
- Výbava: pádlo, jedna debna, malé ohnisko na kameni.
- Limit: vnútorné more Ring 1; silná búrka ju môže poškodiť a žralok môže odhryznúť okrajové brvno.

**Tier 2 — Vystužený katamarán / plachetnica (3×4)**
- Materiál: tvrdé drevo, železné klince a spracovaná koža/plátno na plachtu.
- Výbava: kormidlové koleso, otočná plachta s ukazovateľom vetra, kotva, zberač dažďa, sušiak na ryby a držiak harpúny.
- Schopnosť: plavba otvoreným morom Ring 2 a lepšie prerážanie menších vĺn.

**Tier 3 — Expedičná motorová loď (4×6)**
- Materiál: oceľové/titánové pláty z Tech-ostrovov; motor na biopalivo z rias/tuku alebo batérie.
- Výbava: diaľkový reflektor; uzavretá kajuta s priehľadnou strechou, posteľou ako mobilným respawn bodom, pracovným stolom, chladničkou a nabíjačkou.
- Zadný dok/žeriav: ukotvenie a spúšťanie mini-ponorky nad hlbinnou priekopou.
- Obrana: bočné elektrické pulzné cievky odplašujúce žraloky a hlbinné monštrá.

### 10.2 Mobilný HUD a ovládanie

- Ľavý horný roh: portrét a štyri oblúkové ukazovatele HP, stamina, hlad a smäd.
- Dynamické Zomboid Moodles sa zobrazujú iba pri probléme: krvácanie, zima, preťaženie alebo stealth.
- Pravý horný roh: kruhový kompas, smer vetra, deň/noc, batoh s váhou a tlačidlo stavby.
- Plávajúci joystick sa objaví pod prstom; dvojité ťuknutie a podržanie aktivuje šprint.
- Spodný hotbar obsahuje päť veľkých slotov; potiahnutie slotu nahor okamžite použije podporovaný predmet.
- Tri pravé akčné ovládače: kontextová akcia 80×80 px (podržanie = silný útok/mierenie), stealth a úskok.
- Vizuálny zvukový radar na okraji obrazovky: červená pre predátora, biela pre kroky srny/plachej zveri a modrá pre rybu.
- Haptická odozva pri zásahu sekerou, napnutí luku, nebezpečenstve v tme a náraze lode; funkcia rešpektuje podporu a nastavenie zariadenia.

### 10.3 One-Tap Smart Inventory

- Rozdelenie obrazovky 50/50: okolie/truhlica/úlovok a batoh hráča.
- Veľké karty zobrazujú ikonu, názov, hmotnosť a čerstvosť/trvanlivosť.
- Presun predmetu jedným ťuknutím a akcia „Zobrať užitočné“.
- Po výbere karty sa zobrazia tri kontextové akcie podľa predmetu (napr. Zjesť, Položiť ako návnadu, Presunúť).
- Drag-and-drop nie je povinný ani základný spôsob ovládania.

### 10.4 Smart Crafting a Ghost Placement

- Kategórie receptov: Nástroje, Zbrane, Stavba & Loď, Prežitie & Tech.
- Recepty, na ktoré sú suroviny dostupné, sa zobrazujú navrchu a sú zvýraznené zelenou.
- Pri pracovnom stole na základni alebo lodi môže crafting čerpať suroviny z otvorených truhlíc v dosahu.
- Ghost Placement zobrazuje zelený alebo červený priesvitný náhľad konštrukcie; hráč ju potvrdí jedným ťuknutím.
- Pri minimalizácii aplikácie sa singleplayer okamžite pozastaví a uloží.

### 10.5 Aktualizovaná roadmapa — 7 míľnikov

1. **M1:** štartovací ostrov, izometria, mobilný plávajúci joystick a tri akčné tlačidlá, FOV, vizuálny radar zvuku, zber naplavenín, hlad/smäd/teplota, One-Tap inventár a crafting sekery, ohňa a plte 2×2.
2. **M2:** Ghost Placement, steny/dvere/truhlice, priehľadné strechy, evolúcia plte na plachetnicu 3×4, príliv/odliv a generovanie ostrovov.
3. **M3:** prírodné zvieratá, vietor a stealth, koža, sušiak, batoh, zranenia a RPG skilly.
   - **Vsuvka A:** Goliath-Krab, Tieňový Leopard, hádzanie kameňov a maskovanie bahnom.
4. **M4:** rybolov, plytké potápanie, vraky, elektrický úhor a počasie.
5. **M5:** Tech-ostrovy a technologické monštrá; elektrina, solárne panely, motorová expedičná loď 4×6 a EMP zbrane.
   - **Vsuvka B:** Volt-Weaver, Flare-Owl, Mimic-Turret a preprogramovaný Tech-pes.
6. **M6:** mini-ponorka a žeriav na expedičnej lodi, podmorský svet, sonar, reflektory, kryštály a finálna komunikačná veža.
   - **Vsuvka C:** dynamické vraky po búrke a boss Abyssal Leviathan.
7. **M7:** online co-op pre dvoch hráčov cez PeerJS a finálna optimalizácia výkonu.

Toto je cieľový dizajn. Žiadna z novo doplnených funkcií sa nepovažuje za implementovanú, kým ju nepotvrdí kód a príslušné testy.


---

## 11. Záväzný dizajnový dodatok — 2026-12-16

Táto sekcia dopĺňa a v prípade rozporu **prepisuje staršie časti dokumentu**. Aktuálny implementačný stav je výhradne v `plan.md`.

### 11.1 Aktuálne mobilné UI — päťslotový hotbar
- **Aktuálna implementácia má 5 Smart Hotbar slotov.** Staršie štvorslotové uloženia sa bezpečne normalizujú doplnením piateho prázdneho slotu; automatické testy pokrývajú migráciu. Použiteľné jedlo možno použiť swipe-up gestom alebo tlačidlom Použiť.
- Ľavý plávajúci joystick; dvojité ťuknutie a podržanie = šprint.
- Pravé palcové ovládanie: situačné kontextové tlačidlo, stealth a úskok.
- Kontextová akcia sa má meniť podľa blízkeho objektu/výbavy; podržanie má podporovať silný útok alebo mierenie, keď daná zbraň existuje.
- HUD: štyri oblúkové hodnoty HP/stamina/hlad/smäd, moodles iba pri probléme; kompas, vietor, deň/noc, batoh s váhou a stavba.
- Hotbar swipe-up použije predmet bez otvorenia inventára.
- Vizuálny zvukový radar: červená = predátor, biela = plachá zver/kroky, modrá = ryba. Haptika je voliteľná a musí rešpektovať podporu zariadenia.

### 11.2 One-Tap inventár a Smart Crafting
- Inventár je rozdelený 50/50: Okolie/Truhlica/Úlovok a Batoh.
- Veľké karty namiesto drobnej mriežky; názov, ikona, množstvo, hmotnosť a neskôr čerstvosť/trvanlivosť.
- Jedno ťuknutie presúva; žiadny povinný drag-and-drop. Kontextová lišta ponúkne len relevantné akcie (napr. zjesť, návnada, presunúť).
- Smart Crafting má štyri kategórie: Nástroje, Zbrane, Stavba & Loď, Prežitie & Tech.
- Recepty vyrobiteľné z dostupných zdrojov sú navrchu. Pracovný stôl na základni/lodi smie čerpať z otvorených truhlíc v dosahu.
- Ghost Placement: zelený/červený náhľad, poloha ovládaná pohybom hráča, potvrdenie jedným ťuknutím.

### 11.3 Evolúcia jedného plavidla
- Tier 1: plť 2×2 až 3×3 z naplaveného dreva, lian a kokosových vlákien; pádlo, jedna debna, kamenné ohnisko; Ring 1.
- Tier 2: prestavba na katamarán/plachetnicu 3×4; plaváky, tvrdé drevo, klince a plachta; kormidlo, otočná plachta s indikátorom vetra, kotva, zberač dažďa, sušiak a držiak harpúny; Ring 2.
- Tier 3: prestavba na expedičnú motorovú loď 4×6; oceľ/titán, motor a biopalivo/batérie; kajuta s posteľou/respawn bodom, stolom, chladničkou a nabíjačkou; zadný dok/žeriav pre mini-ponorku, reflektor a obranné pulzné cievky.
- Predchádzajúci stupeň sa rozširuje a spevňuje; plavidlá nie sú tri oddelené kusy, ktoré hráč zahodí.
- Modulárny grid plavidla musí umožniť pohyb hráča po palube a spoločnú obsluhu v co-op.

### 11.4 Rozšírené taktické systémy a obsah
- Odlákanie: hádzanie kameňov vytvára zvukový podnet, ktorý odvedie vhodné AI entity.
- Svetlice oslepia optické senzory tech-monštier na 6 sekúnd.
- Pachové maskovanie popolom/bahnom trvá 5 minút a dážď ho zmyje.
- Poškodené dátové čipy sa dekódujú na pracovnom stole na blueprinty.
- Tech-pes/nosič: zostavený z dielov Scan-Hounda a riadiaceho čipu; 6 slotov a nočné svetlo.
- Po tropickej búrke sa môžu objaviť vraky alebo zásobovacie moduly; modul zmizne po jednom hernom dni.
- Procedurálne zvuky generuje `audio/synth.js` cez Web Audio API; nepoužívať externé MP3 ako povinný obsah.
- Skrytý Debug/God-Mode panel je požiadavka od M1: pridanie surovín, prepnutie dňa/noci, heal a teleport. Nesmie byť dostupný v bežnom hraní bez debug režimu.

### 11.5 Rozšírený ekosystém a nepriatelia
- Prírodné hrozby navyše: Goliath-Krab (pancier a bočné slabiny), Tieňový Leopard (nočný prenasledovateľ) a Elektrický Úhor (plytčina, výboj v dosahu 2 dlaždíc).
- Tech hrozby navyše: Volt-Weaver (laserové pasce), Flare-Owl (reflektor a privolanie posíl), Mimic-Turret (maskovaná veža).
- Hlbinný boss: Abyssal Leviathan/Mecha-Kraken; sonarom odhalené energetické uzly, co-op taktika pilot + reflektor proti obsluhe EMP harpúny.
- Tieto rozšírenia patria do Vsuviek A/B/C podľa roadmapy; nesmú odsunúť dokončenie jadra príslušného míľnika.

### 11.6 Pravidlá tempa a odovzdania
- Poradie: M1 → M2 → M3 → Vsuvka A → M4 → M5 → Vsuvka B → M6 → Vsuvka C → M7.
- Greyboxing, ovládanie, kolízie a herná slučka pred detailnou grafikou.
- Debug nástroje od M1; Web Audio bez externých audio balíkov.
- Po dokončení míľnika urobiť zálohu/commit a pripraviť stručný handoff. Nový chat je voliteľný organizačný krok, nie náhrada za plan.md a Git históriu.
- Anti-loop: maximálne dva cielené pokusy na opravu jedného problému; potom stabilný fallback.
- Míľnik je hotový až po syntaktickej čistote, automatických testoch a funkčnom runtime na cieľovom mobile.


---

## 12. Finálna špecifikácia hry — aktualizácia 2026-12-16

Táto sekcia zaznamenáva najnovší kompletný návrh používateľa. Je nadradená starším opisom tam, kde sa líši. **Je to cieľový dizajn, nie zoznam hotových funkcií.** Implementačný stav a najbližší krok sa vždy riadia súborom `plan.md`.

### 12.1 Herná slučka a štyri fázy progresie

- **Fáza 1 — Stroskotanec:** živý úvod a tutoriál približne 2–3 minúty; zber naplaveného dreva, kameňov, chalúh a kokosov; kamenná sekera, oštep a krabia pasca; prieskum prírodnej jaskyne, starého tábora, naplavených fliaš s mapou a kufrov. Prvá plť 2×2 má byť dosiahnuteľná približne po 5–8 minútach. Po tutoriáli sa končí úvodná ochrana.
- **Fáza 2 — Lovec, Objaviteľ a Staviteľ:** vnútorné ostrovy (džungľa, útesy, mangrovy), tichý lov, predátori, koža → batoh, domáce zvieratá (sliepky/prasiatka), vyhliadky a pozorovacie veže, signálne ohne, vlečná sieť, rybolov a plytké potápanie pri vrakoch.
- **Fáza 3 — Prieskumník ruín:** vzdialené Tech-ostrovy, bio-mechanické laboratóriá a technologické monštrá; servomotory, batérie, senzory a titán odomykajú elektrinu, solárne panely, motorovú loď, potápačský oblek a EMP výbavu.
- **Fáza 4 — Hlbočina a Ponorka:** mini-ponorka, podmorské kaňony a zatopené komplexy; sonar, reflektory a mechanické rameno; hlbokomorské kryštály a dátové disky; Abyssal Leviathan a oprava centrálnej komunikačnej veže. Po finále zostáva možnosť sandboxu.

### 12.2 Plavidlo — jeden trup, tri technologické stupne

Plavidlo sa nevyhadzuje. Hráč ho postupne rozširuje a spevňuje priamo na vode alebo v lodenici.

- **Tier 1 — provizórna plť 2×2 až 3×3:** naplavené drevo, liany, kokosové vlákna; pádlo, jedna debna, malé kamenné ohnisko a vlečná sieť na šrot. Určená pre Ring 1; búrky poškodzujú trup a žralok môže odhryznúť okrajové brvno.
- **Tier 2 — katamarán/plachetnica 3×4:** tvrdé drevo, železné klince, spracovaná koža/plátno; plaváky, kormidlové koleso, otočná plachta s ukazovateľom vetra, kotva, zberač dažďa, sušiak na ryby a držiak harpúny. Určená pre otvorené more Ring 2.
- **Tier 3 — expedičná motorová loď 4×6:** oceľ/titán, motor na biopalivo z rias/tuku alebo batérie, diaľkový reflektor a elektrický navijak kotvy. Kajuta má priehľadnú strechu, posteľ/respawn bod, pracovný stôl, chladničku a nabíjačku. Zadný dok/žeriav nesie mini-ponorku. Pulzné cievky a harpúnová veža chránia trup.

### 12.3 Hlavné menu a nastavenia

Živé hlavné menu má byť samostatná 60 FPS scéna: pomaly obiehajúca kamera, ostrov, vlny, kývajúce sa palmy, oheň, plť a meniaca sa denná doba.

- **Pokračovať:** posledný save s dňom, biomom a zdravím.
- **Nová hra / Co-op:** Solo, založenie co-op miestnosti alebo pripojenie kódom; výber dvoch vlastností postavy.
- **Nastavenia:** grafika, ovládanie a zvuk.
- Tri save sloty a JSON import/export zálohy.
- Grafické profily: Úsporný (vypne náročné tiene/odrazy), Vyvážený (cieľ 60 FPS) a Ultra (dynamické tiene, dážď, odlesky a podvodné caustics).
- Zoom 50–150 % a pinch-to-zoom.
- Touch Customizer: pevný/plávajúci joystick, veľkosť a priehľadnosť tlačidiel 80–130 %, voliteľný Smart Aim Assist.

### 12.4 Finálny mobilný HUD — Zero-Clutter / Thumb-First

Cieľ: približne 85 % displeja ponechať pre hru; ovládanie musí byť palcové a nesmie zakrývať dôležité dianie.

- Horný stred: dynamický Pill s dňom, časom, vetrom a teplotou/hĺbkou; ťuknutie rozbalí mapu súostrovia s objavenými ostrovmi, loďou a majákmi.
- Vľavo hore: avatar a štyri oblúky HP, stamina, hlad, smäd; HUD sa v bezpečí stlmí/skryje, pri hodnote pod 30 % alebo nebezpečenstve upozorní. Moodles sa ukazujú iba pri platnom stave.
- Vpravo hore: batoh s váhou, crafting, stavba a tlačidlo oka na skrytie HUD-u.
- Ľavý palec: plávajúci joystick na ľavej tretine displeja; dvojité ťuknutie = šprint.
- Spodný stred: **5-slotový Smart Hotbar**; ťuknutie vybaví predmet, swipe-up okamžite použije podporovaný predmet. Päť slotov aj migrácia starších štvorslotových save sú už implementované a majú automatické testy; Android ergonomická akceptácia ešte čaká.
- Pravý palec: kontextová akcia (cieľ 84×84 px; podržanie pre silný útok/mierenie), stealth, úskok a podržaním otvorené Radial Wheel. Koleso ponúka odlákanie kameňom, fakľu, ďalekohľad a neskôr co-op pingy.
- World-space ikony nad cieľmi, vizuálny radar hluku na okraji (červená predátor, biela plachá zver, modrá ryba) a voliteľná haptika.

### 12.5 Inventár, stavba a crafting

**Split-Screen One-Tap inventár**
- Rozdelenie približne 50/50: vľavo okolie/truhlica/úlovok/stanica do 2 dlaždíc; vpravo batoh.
- Filtre: Všetko, Suroviny, Jedlo & Lieky, Výbava; akcia „Vziať všetko užitočné“.
- Veľké dotykové karty minimálne 52–56 px s ikonou, názvom, hmotnosťou, množstvom a neskôr čerstvosťou.
- Kontextové akcie pod vybranou kartou; žiadny povinný drag-and-drop.
- Auto-triedenie „Uložiť zhodné“ presunie predmety do zodpovedajúcich truhlíc.

**Stavebníctvo**
- Offset Ghost: náhľad približne 2 dlaždice pred hráčom; hráč sa pohybuje, otočí diel o 90° a potvrdí veľkým tlačidlom Postaviť. Ťahanie/podržanie môže neskôr stavať rady stien.
- In-Place Upgrade bez búrania: listová stena → drevená stena → spevnená plechová stena; brvno plte → plavák katamaránu → oceľový trup.
- Päť kategórií: Prístrešok & Dom; Prežitie & Spracovanie; Obrana & Pasce; Lodenica; Tech & Energia.

**Smart Crafting**
- Recepty, ktoré možno vyrobiť, sú navrchu a zelené; chýbajúce suroviny zobrazia nápovedu, kde ich získať.
- Pracovné stanice odomykajú tiery: v rukách → pracovný stôl/vyHňa → Tech-konzola → Lodenica/Tech-dok.
- Smart Pull čerpá suroviny z truhlíc v dosahu do 5 dlaždíc na základni alebo lodi.
- Kategórie a recepty sa implementujú po závislostiach, nie naraz ako obrovský crafting strom.

### 12.6 Cieľový crafting strom

- **Tier 1 — pláž a základné prežitie:** kamenná sekera, kamenný krompáč, pazúrikový nôž, drevená lopata; drevený oštep, prak a projektily, fakľa; listový klobúk, vláknový obväz, dlaha, krabia pasca a prútiková udica.
- **Tier 2 — lov, koža a železo:** batoh +10 kg (cieľ 26 kg celkom), zosilnený batoh +20 kg (36 kg celkom), kožená ochrana a plášť; luk, šípy, mačeta, čeľusťová pasca a harpúna; údené mäso (7 dní), solené ryby, bylinná masť, živočíšne uhlie a rybí olej.
- **Tier 3 — Tech a elektronika:** kladková kuša, EMP šípy/granáty, šokový oštep a svetlica; exoskeletový rám (45 kg celkom), potápačská maska a kyslík, termovízia a páčidlo; Tech-pes (+6 slotov), solárne články, batériový blok a elektrické pasce.
- **Tier 4 — námorné a hlbinné stroje:** motor, elektrický navijak, svetlomet a harpúnová veža; mini-ponorka pre dvoch, sonar, podvodný rezák a EMP torpéda/harpúny.
- Začiatočná nosnosť bez batohu 16 kg; cieľové stupne 26/36/45 kg. Zmeny nosnosti musia rešpektovať existujúce uložené inventáre a bezpečnú migráciu.

### 12.7 Survival, ekosystém a taktika

- Čas: 10 minút deň + 10 minút noc; príliv/odliv každých 12 herných hodín; autosave a pauza pri minimalizácii.
- Potreby a stavy: hlad, smäd, teplota/úpal/podchladenie, krvácanie, zlomeniny, otrava a stamina; liečba musí vyžadovať vhodný predmet a čistú vodu/dezinfekciu podľa typu zranenia.
- Taktika: kameň na odlákavanie, svetlice proti senzorom, bahno/popol proti čuchu, dekódovanie dátových čipov a dynamické vraky po búrke.
- Traits: 2 pozitívne + 2 negatívne. Skilly 0–10: Foraging, Hunting & Stealth, Carpentry, Engineering, First Aid.
- Co-op smrť: 60-sekundové okno na oživenie; po ňom telo a batoh zostávajú na ostrove.
- Prírodná fauna: kraby, zajace, srny, diviak, medveď, vlci, Tieňový Leopard, Goliath-Krab a Elektrický Úhor.
- Tech fauna: Scan-Hound, Iron-Boar, Stalker-Raptor, Volt-Weaver, Flare-Owl a Mimic-Turret.
- Hlbinný boss: Abyssal Leviathan; sonar, reflektor a EMP zásahy do energetických uzlov.

### 12.8 Zvuk, debug a technické zásady

- Procedurálne zvuky cez Web Audio API v `audio/synth.js`; bez povinných externých MP3.
- Skrytý Debug/God-Mode od M1: suroviny, prepnutie dňa/noci, heal a teleport; dostupný iba v debug režime.
- Zachovať Canvas + ES moduly, viewport culling a optimalizáciu terénu; cieľ 60 FPS sa musí merať na reálnom mobile.
- Co-op: PeerJS/WebRTC, host-authoritative zdieľaný svet, loď a ponorka; synchronizácia až po stabilnom singleplayeri.

### 12.9 Aktualizované poradie implementácie

1. M1 — dokončiť štartovací ostrov, živý úvod, plť do 5–8 minút, survival a finálny mobilný základ (5-slotový hotbar a migrácia starších save sú už implementované; zostáva Android akceptácia).
2. M2 — základňa, truhlice, Offset Ghost/In-Place upgrade, funkčná plť Tier 1, Ring 1 ostrovy, príliv/odliv, potom živé menu a Tier 2 plavidlo.
3. M3 — fauna, zmysly, lov, koža, batohy, zranenia a RPG.
4. Vsuvka A — Goliath-Krab, Tieňový Leopard, odlákanie kameňom a pachové maskovanie.
5. M4 — rybolov, potápanie, počasie, zvuk, grafické profily a Touch Customizer.
6. M5 — Tech-ostrovy, tech-monštrá, Tier 3 crafting a expedičná loď.
7. Vsuvka B — Volt-Weaver, Flare-Owl, Mimic-Turret a Tech-pes.
8. M6 — ponorka, Abyssal Zone a finále.
9. Vsuvka C — dynamické vraky a Abyssal Leviathan.
10. M7 — online co-op a finálna optimalizácia.

**Pravidlo:** vždy iba jedna etapa naraz; greybox a funkčnosť pred grafikou; maximálne dva cielené pokusy na opravu; míľnik sa označí za hotový až po automatických testoch a potvrdenom hraní na Androide.


## 13. Android konkurenčný audit a vizuálny štandard
Záväzný výskum hier, porovnanie funkčných medzier, vizuálny smer a akceptačné pravidlá sú v `ANDROID_SURVIVAL_RESEARCH.md`. Tento dokument dopĺňa víziu; implementačný stav naďalej určuje `plan.md`.


## 14. Implementačný snapshot mobilného UI — 2026-12-16

Tento odsek zaznamenáva aktuálnu implementáciu, nie ďalšie rozšírenie cieľovej vízie. Autoritatívny stav úloh a Android akceptácie zostáva v `plan.md` a `planandroid.md`.

- HUD má samostatné vstupy pre batoh, stavbu, crafting, uloženie a skrytie HUD; štyri pravé palcové akcie a päťslotový hotbar.
- Tlačidlo stavby zachováva SVG ikonu a prepína aktívny stav bez prepísania obsahu.
- Crafting má vlastnú obrazovku s kategóriami a prehľadom nákladov receptov; ide zatiaľ o päť štartovacích receptov, nie o celý plánovaný crafting strom.
- Mapa štartovacieho ostrova používa námorný atlasový vizuál; mapa súostrovia s ostrovmi, loďou a vzdialenými cieľmi ešte nie je implementovaná.
- Dynamic Pill zobrazuje teplotu v °C mapovaním existujúcej tepelnej hodnoty 0–100; nejde ešte o simuláciu okolitej teploty a počasia.
- Automatické overenie UI/crafting/mapa bloku na commite `c3ccb67`: 158/158 testov na Node.js 24; GitHub Pages deployment úspešný. Fyzické Android overenie zostáva otvorené.


### 12.10 Presné náklady štartovacej plte — implementačné spresnenie (2026-12-16)
- Prvá plť 2×2: **5 naplavených driev + 3 liany + 4 vlákna**.
- Generátor štartovacieho ostrova garantuje päť naplavených driev na pláži a tri liany/štyri vlákna na blízkom teréne, aby recept nezávisel od náhodného spawnu.
- Obyčajné drevo zostáva určené na kamennú sekeru, oštep, ohnisko a drevené stavby; nie je náhradou naplaveného dreva v recepte prvej plte.
- Rozšírenie plte 2×2 → 3×3 si naďalej ponecháva samostatný náklad 4 naplavené drevá + 3 liany + 2 vlákna.


## Trvalé vizuálne pravidlá — 2.5D izometria

Tieto pravidlá sú záväzné pre všetky budúce grafické a technické práce na hre. Nenahrádzajú existujúce pravidlá projektu; rozširujú ich.

### Referenčné štúdie
- SLYNYRD — [Pixelblog 41: Isometric Pixel Art](https://www.slynyrd.com/blog/2022/11/28/pixelblog-41-isometric-pixel-art)
- CLIP STUDIO TIPS — [A guide to designing isometric room for games](https://tips.clip-studio.com/en-us/articles/10654)

### Geometria a projekcia
- Základom je konzistentná 2:1 izometrická mriežka: hlavné šikmé hrany majú približne 26,565°; nepoužívať náhodné uhly ani perspektívne zbiehanie.
- Všetky podlahy, terénne plochy, základy, strechy a horné plochy objektov musia rešpektovať tú istú projekciu a spoločné rozmery.
- Výška objektov sa tvorí konzistentným vertikálnym posunom; bočné steny musia nadväzovať na hornú plochu a susedné diely.
- Izometrické kruhy, elipsy a oblúky sa konštruujú podľa projekčnej mriežky, nie voľným odhadom.
- Hĺbkové radenie objektov sa riadi ich izometrickou pozíciou/ground depth, nie iba jednou súradnicou.

### Moduly, stavby a terén
- Najprv definovať spoločný modul/grid a proporcie; následne tvoriť samostatné diely, ktoré do seba presne zapadajú.
- Podlahy, steny, rohy, dvere, stĺpy a strechy musia mať kompatibilné hrany, výšky a kotevné body.
- Povrchy musia nadväzovať na susedné plochy; opakované textúry musia byť bezšvové na všetkých relevantných stranách.
- Terénne bloky môžu mať rôzne výšky, ale horná plocha a jej izometrická orientácia zostávajú konzistentné.
- Organické objekty (stromy, skaly, kríky) sa najprv blokujú zo základných izometrických objemov a až potom sa tvarujú do detailov.

### Asset pipeline a vizuálna kvalita
- Komplexné objekty skladať z oddelených vrstiev/častí (základ, telo, horné diely, detaily, tiene, efekty); neuzamykať celý objekt do jedného nepružného výkresu.
- Koncepty plánovať v izometrickom aj bočnom pohľade; bočný pohľad určuje výšku a proporcie, izometrický pohľad hernú čitateľnosť a priestor.
- Pred detailovaním overiť siluetu, mierku voči postave, hitbox, susedné diely a čitateľnosť z hernej kamery.
- Až po schválení geometrie pridávať lokálne farby, materiálové textúry, osvetlenie, tiene, atmosféru a drobné efekty.
- Jednotný štýl: konzistentná mierka, hrúbka hrán, smer svetla, kontrast, hustota detailov a farebná paleta naprieč celým svetom.
- Vizuálne efekty a animácie nesmú rozbiť základnú geometriu, ukotvenie ani čitateľnosť objektu.

### Povinný kontrolný postup pri každom izometrickom assete
1. Skontrolovať 2:1 geometriu na referenčnej mriežke.
2. Skontrolovať izometrický a bočný pohľad, proporcie a výšku.
3. Osadiť asset do scény vedľa susedných dielov a postavy.
4. Overiť zarovnanie hrán, rohov, výšok, tieňov a hĺbkového radenia.
5. Overiť hitbox a interakciu oddelene od čisto vizuálnej vrstvy.
6. Otestovať v reálnom hernom zábere na mobilnom pomere strán.
7. Až potom považovať asset za pripravený.

**Zakázané skratky:** odhadovať izometrické uhly od oka; miešať rôzne projekcie; skladať podlahy a steny bez spoločného modulu; opravovať zlú geometriu iba tieňmi alebo dekoráciou; označiť vizuál za hotový bez kontroly v scéne.

---

## 13. Záväzný vizuálny a technický štandard 2.5D

Podrobný štandard je vedený v samostatnom dokumente [VISUAL_ART_STANDARD.md](VISUAL_ART_STANDARD.md), aby sa pravidlá pre celý svet dali rozširovať bez rozbíjania herného GDD. Je súčasťou dizajnovej špecifikácie a dopĺňa všetky skoršie pravidlá 2:1 izometrie; nič z predchádzajúcich rozhodnutí sa tým automaticky nemaže.

Rozsah je celý herný svet: mapy a organický terén, biomy a ich prechody, vegetácia, suroviny, zberateľné predmety, dekorácie, stavby, postavy, zvieratá, plavidlá, svetlo, tiene, efekty a UI. Všetko musí používať konzistentnú 2:1 projekciu, mierku, proporcie, pivots/anchors, materiálový jazyk, svetlo a hĺbkové poradie. Grafika sa oddeľuje od kolízií, navigácie a hernej logiky. Assety sa kontrolujú v hernej scéne, pri bežnom zoome a na Android zariadení; screenshot samotného assetu nestačí.

### 13.1 Povinné pravidlá stavieb

Stavby potrebujú presnú geometriu pôdorysu, výšky a hrán, správne napájanie dielov, proporcie striech, kontakt so zemou, oddelené vrstvy a jednotný materiálový/svetelný jazyk.

**Používateľ si vyhradil návrh nového stavebného systému pre seba.** Kým nevysvetlí a neschváli nový spôsob stavania, asistent nesmie meniť existujúcu stavebnú logiku, ovládanie, umiestňovanie, validáciu, kategórie ani správanie. Nesmie sa začať svojvoľný redesign; povolená je len analýza a dokumentácia vizuálnych nedostatkov.

### 13.2 Stav implementácie

Tento dodatok definuje cieľovú kvalitu, nie aktuálnu implementáciu. Aktuálny stav, priority a dôkazy sú v plan.md; fyzické Android testy sú v planandroid.md. Funkcia sa nesmie označiť za implementovanú ani ponúknuť na testovanie bez overenia zdrojového kódu. Vizuálny cyklus je TEST → SCREENSHOT → OPRAVA → SCREENSHOT.

## M2.1 — Mobilný systém stavby (schválený 2026-12-16)

Build Mode je samostatný pracovný režim. Po otvorení sa odstráni bojový HUD a hotbar, zobrazí sa tlačidlo HOTOVO a spodný katalóg. Kamera sa odpojí od hráča, ale jej stred ostáva v okruhu 12 dlaždíc. Drag/joystick posúva kameru, pinch a +/- menia zoom. Ťuknutie na mapu vyberá cieľ ghostu; drag nesmie premiestniť ghost ani postaviť diel. Potvrdenie stavby je samostatná akcia.

Katalóg má kategórie Základňa, Prežitie, Plť & Loď a Mini-šablóny. Každá karta má názov, izometrický náhľad a farebný stav ceny vrátane surovín v truhliciach. Šablóny sa validujú a umiestňujú transakčne ako celok. Rotácia je po 90°. Existujúce uložené typy dielov a plte zostávajú kompatibilné.

Rozobratie vracia 50 % použitých materiálov; refund sa uloží do truhlíc/batohu alebo ako predmet na zemi, aby sa nestratil pri kapacitnom limite. Spevnenie používa rovnaké úložiská ako zdroj materiálov. Steny a strechy sa pri vstupe hráča do interiéru vykreslia priesvitne.

**Aktuálne obmedzenie:** sušiak, zberač vody, posteľ, samostatné kormidlo a plachta sú iba vypnuté karty katalógu. Kotvenie už existuje ako funkcia plte. Karty sa nesmú prezentovať ako hotové herné funkcie, kým nebudú implementované ich recepty, uloženie a gameplay správanie.