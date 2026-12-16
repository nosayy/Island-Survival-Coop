# Island Survival Coop — hlavný pracovný plán

Tento súbor je živý plán implementácie. Obsahuje kompletný rozsah hry, rozšírenia (vsuvky), technické požiadavky a skutočný stav implementácie. Za hotové sa označuje iba to, čo je reálne implementované a overené; plánovaný obsah zostáva nezaškrtnutý.

## 1. Vízia a základná herná slučka

- Žáner: 2.5D izometrický hardcore survival / base-building / co-op v štýle Project Zomboid.
- Platformy: Android a ďalšie mobilné zariadenia cez prehliadač/PWA, plus PC.
- Technológie: HTML5 Canvas / WebGL, Vanilla JavaScript ES moduly, PeerJS/WebRTC pre online co-op.
- Progresia sveta: štartovací ostrov → lesné a skalnaté ostrovy Tier 1–2 → vzdialené technologické ostrovy Tier 3 → podmorská Abyssal Zone → centrálna komunikačná veža.

### Herné fázy podľa dizajnu

1. **Stroskotanec – štartovací ostrov:** tutoriál 2–3 minúty; zber naplaveného dreva, kameňov, chalúh a kokosov; kamenná sekera, oštep, oheň a prvá provizórna plť 2×2. Po tutoriáli sa končí ochrana a začína hardcore survival.
2. **Lovec a staviteľ – vnútorné ostrovy:** plavba na lesné a skalnaté ostrovy, tichý lov, obrana pred predátormi, spracovanie kože na sušiaku, batoh, chatrč/základňa, rybolov a plytké potápanie pri vrakoch.
3. **Prieskumník ruín – Tech-ostrovy:** bio-mechanické laboratóriá a taktické súboje; zisk servomotorov, batérií, senzorov a titánu; elektrina, solárne panely, motorová plť a potápačská výstroj.
4. **Hlbočina a ponorka – Abyssal Zone:** lodenica a mini-ponorka; kaňony a zatopené komplexy; sonar, reflektory a mechanické rameno; hlbokomorské kryštály a dátové disky; Abyssal Leviathan; oprava centrálnej komunikačnej veže alebo nekonečný co-op sandbox.

## 2. Survival, svet a tempo

- [x] Základné survival ukazovatele HP, hlad, smäd a teplota sú v prototype.
- [x] Herný časový základ: 10 minút deň + 10 minút noc (20 minút na herný deň) je implementovaný; automatické testy overujú nočný prechod.
- [ ] Dokončiť vizuálne a herné napojenie času na všetky svetové systémy.
- [ ] Príliv a odliv: každých 12 herných hodín zmena hladiny o 1 dlaždicu.
- [ ] Odliv odhaľuje mušle, kraby a debny.
- [ ] Nízko položená plážová základňa sa pri prílive zaplavuje.
- [ ] Hlad a smäd sa rýchlejšie znižujú pri behu, rúbaní a horúčave.
- [ ] Teplota tela: úpal cez deň bez strechy/klobúka; podchladenie v noci alebo daždi, so spomalením pohybu a trasením rúk.
- [ ] Krvácanie: odoberá HP a priťahuje predátorov z 2× väčšej vzdialenosti; liečenie obväzom a dezinfekciou.
- [ ] Zlomenina/podvrtnutie: zákaz šprintu a -50 % rýchlosť; liečenie dlahou.
- [ ] Otrava: zvracanie a dehydratácia; liečenie živočíšnym uhlím a čistou vodou.
- [ ] Hmotnosť a nosnosť: vrecká 8 kg → kožený batoh 18 kg → zosilnený batoh 28 kg → exo-rám 45 kg.
- [ ] Preťaženie spomaľuje pohyb a blokuje úskok.
- [ ] Kazenie jedla: surové mäso 1 deň; udiareň 7 dní; solenie s trvalou trvanlivosťou.
- [ ] Dynamické počasie, vietor a jeho vplyv na zvieratá, pachy a prežitie.

## 3. Taktické mechaniky a svetové udalosti

- [ ] **Odlákanie pozornosti:** hádzanie kameňov vytvorí zvukový kruh v kríkoch a odvedie vlka alebo Scan-Hounda.
- [ ] **Svetlice:** v noci oslepia optické senzory technologických monštier na 6 sekúnd.
- [ ] **Maskovanie pachom:** popol z ohniska alebo bahno na 5 minút zruší pachovú stopu; dážď maskovanie zmyje.
- [ ] **Dekódovanie schém:** poškodené dátové čipy z Tech-ostrovov sa dekódujú na pracovnom stole a odomykajú pokročilé recepty.
- [ ] **Tech-spoločník:** preprogramovaný robotický pes/nosič z dielov Scan-Hounda a riadiaceho čipu; 6 inventárnych slotov a nočné svetlo.
- [ ] **Dynamické udalosti:** po tropickej búrke sa môžu na útesoch objaviť čerstvé vraky alebo zásobovacie moduly; modul zmizne pod morom po 1 hernom dni.

## 4. RPG, vlastnosti a zručnosti

- [ ] Pri vytvorení postavy výber 2 pozitívnych a 2 negatívnych vlastností.
- [ ] Príklady pozitívnych vlastností: Stopár, Stolár, Silný chrbát.
- [ ] Príklady negatívnych vlastností: Krátkozraký, Ťažkopádny, Zimomravý.
- [ ] Zručnosti úrovne 0–10 rastú používaním:
  - [ ] **Zber a prežitie (Foraging):** skryté byliny, hniezda a vzácnejší šrot.
  - [ ] **Lov a stealth (Hunting):** menší zvukový kruh, presnejší luk a nepoškodená koža.
  - [ ] **Stolárstvo (Carpentry):** pevnejšie steny, dvere, sušiaky a väčšie trupy pltí.
  - [ ] **Kováčstvo a mechanika (Engineering):** tavenie rudy, solárne siete a ponorka.
  - [ ] **Medicína (First Aid):** rýchlejšie obväzovanie a výroba silnejších liečiv.
- [ ] Smrť v co-op: parťák má 60 sekúnd na oživenie.
- [ ] Ak oživenie neprebehne, telo s batohom ostáva na ostrove; nová postava začína na základni s 0 XP a hráč si musí vyzdvihnúť veci.

## 5. Ekosystém, zvieratá a nepriatelia

### Spoločné AI vnímanie
- [ ] Všetky entity majú kužeľ dohľadu (FOV), sluchový kruh a čuch reagujúci na vietor a krv.

### Prírodná fauna – Tier 1–2 a plytčina
- [ ] **Plachá zver – kraby, zajace, srny:** uteká pri behu alebo keď hráč prichádza po vetre.
- [ ] **Teritoriálna zver – diviak, medveď:** pred útokom varuje zavrčaním.
- [ ] **Predátory – vlci, pumy:** lovia v noci a v svorkách, cítia krv a boja sa ohňa.
- [ ] **Goliath-Krab:** obrnený pobrežný krab maskovaný ako skala; spredu odráža oštep, treba obísť bok alebo rozbiť pancier kyjakom/sekerou; drop chitín a mäso.
- [ ] **Tieňový Leopard:** cez deň spí na skalách, v noci sleduje hráča z trávy; svietiace oči, skok pri otočení chrbta; oheň a cúvanie ho odradia.
- [ ] **Elektrický Úhor:** plytčina a vraky; výboj v okruhu 2 dlaždíc dočasne znehybní ruky pod vodou.

### Technologické zvieratá – Tier 3
- [ ] **Scan-Hound:** laserový kužeľ; voda/dážď skratujú senzory, slabina úder zozadu do batérie; drop batérie, senzory a káble.
- [ ] **Iron-Boar:** čelný pancier a nájazd; po úskoku narazí do prekážky a odhalí chladič na chrbte; drop servomotory.
- [ ] **Stalker-Raptor:** skáče z krytu po kovovom cvaknutí; slabina EMP šípy/granáty; drop titánové pláty a procesory.
- [ ] **Volt-Weaver:** mechanický pavúk naťahuje laserové lúče medzi stromami; preťatie spustí alarm a šok; drop cievky a optické káble.
- [ ] **Flare-Owl:** lietajúci dron skenuje zem reflektorom, po odhalení vystrelí svetlicu a privolá Scan-Houndov; dá sa zostreliť lukom alebo sa skryť pod strechu/strom; drop gyroskopy a solárne články.
- [ ] **Mimic-Turret:** zamaskovaná hrdzavá debna, pri priblížení bez stealthu spustí paľbu; slabina pomalé otáčanie a EMP; drop hlavne a munícia.

### Hlbinný boss
- [ ] **Abyssal Leviathan (Mecha-Kraken):** v tme ho hráč zachytí sonarom; mechanické chápadlá útočia na ponorku.
- [ ] Co-op taktika: jeden hráč pilotuje a oslepuje reflektorom, druhý strieľa EMP harpúny do energetických uzlov.

## 6. Mobilné ovládanie a používateľské rozhranie

- [x] Základný virtuálny joystick a klávesnicový fallback sú implementované; dotykový test čaká.
- [x] Joystick reguluje rýchlosť podľa náklonu; dvojité ťuknutie a podržanie aktivuje šprint.
- [ ] Pravé kontextové tlačidlo mení akciu podľa situácie: Zobrať, Rúbať, Útok, Kormidlo, Potopiť sa.
- [ ] Samostatné tlačidlo Stealth; v stealth režime zobraziť kužele dohľadu a hluku.
- [x] Tlačidlo Úskok: krátky pohyb v smere joysticku alebo posledného smeru pohľadu s cooldownom.
- [x] Spodný hotbar má presne 4 veľké sloty; výber slotu je dotykový (použitie potiahnutím nahor zostáva otvorené).
- [x] One-Tap Smart Inventory: rozdelenie 50/50, veľké karty, presun jedným ťuknutím, bez povinného drag-and-drop; vyzdvihnutie, položenie a hromadné „Zobrať užitočné“.
- [ ] Smart Crafting: 4 kategórie, dostupné recepty navrchu a čerpanie surovín z otvorených truhlíc v dosahu pracovného stola.
- [ ] Ghost Placement so zeleným/červeným náhľadom stavby a potvrdením jedným ťuknutím.
- [ ] Vizuálny zvukový radar s farebným rozlíšením predátora, plachej zveri a rýb.
- [ ] Voliteľná haptická odozva pri zásahoch, mierení, nebezpečenstve a nárazoch lode.
- [ ] Inventár, crafting a všetky panely musia byť ovládateľné dotykom a čitateľné na mobilnom displeji.
- [ ] Otestovať landscape aj portrait; cieľom je mobile-first ovládanie bez potreby PC.
- [ ] Pri minimalizácii aplikácie okamžite pozastaviť singleplayer a uložiť svet.

## 7. Plť, základňa, more a podmorský svet

- [ ] Prvá provizórna plť má rozmer 2×2 až 3×3 a neskôr sa prestavuje na Tier 2 (3×4) a Tier 3 (4×6); plť sa nezahadzuje.
- [ ] Modulárna plť je pohyblivý grid, po ktorom sa dá chodiť.
- [ ] Spoločná plavba a obsluha plte: kormidlo + plachta/opravy.
- [ ] Stavba základne: steny, dvere, truhlice.
- [ ] Strecha a steny sa pri pohľade zvnútra stanú priehľadnými, aby hráč a interiér zostali viditeľní.
- [ ] Generovanie a cestovanie na susedné ostrovy.
- [ ] Rybolov a plytké potápanie pri vrakoch.
- [ ] Potápačská výstroj a prieskum hlbších oblastí.
- [ ] Lodenica a výroba mini-ponorky; mini-ponorka sa kotví a spúšťa zadným žeriavom Tier 3 expedičnej lode.
- [ ] Ponorka: sonar, reflektory, mechanické rameno a zbrane/EMP harpúny.
- [ ] Podmorské kaňony, zatopené komplexy, hlbokomorské kryštály a dátové disky.
- [ ] Finálna oprava centrálnej komunikačnej veže; následne možnosť pokračovať v nekonečnom co-op sandboxe.


## 7A. Evolúcia plavidla — povinný Hull Upgrade System

Plť sa nezahadzuje pri postupe do ďalšieho tieru. Hráč ju postupne rozširuje a spevňuje na vode alebo v lodenici.

### Tier 1 — Provizórna plť (2×2 až 3×3)
- [ ] Základ: naplavené drevo, liany a kokosové vlákna.
- [ ] Výbava: pádlo, jedna debna a malé ohnisko na kameni.
- [ ] Použitie: vnútorné more (Ring 1).
- [ ] Riziká: silná búrka poškodzuje/rozoberá plť; žralok môže odhryznúť okrajové brvno.

### Tier 2 — Vystužený katamarán / plachetnica (3×4)
- [ ] Rozšírenie existujúcej plte o plaváky a vystuženie.
- [ ] Materiály: tvrdé drevo, železné klince, spracovaná koža/plátno na plachtu.
- [ ] Výbava: kormidlové koleso, otočná plachta s indikátorom vetra, kotva, zberač dažďa, sušiak na ryby a držiak harpúny.
- [ ] Použitie: otvorené more (Ring 2), lepšie zvládanie menších vĺn.

### Tier 3 — Expedičná motorová loď (4×6, kajuta a dok)
- [ ] Evolúcia existujúcej lode pomocou oceľových/titánových plátov z Tech-ostrovov.
- [ ] Pohon lodným motorom; palivo z biopaliva (riasy/tuk) alebo batérií.
- [ ] Diaľkový reflektor.
- [ ] Uzavretá kajuta s priehľadnou strechou, posteľou (mobilný respawn bod), pracovným stolom, chladničkou a nabíjačkou.
- [ ] Zadný dok/žeriav na ukotvenie a spúšťanie mini-ponorky.
- [ ] Bočné elektrické pulzné cievky na odplašenie žralokov a hlbinných monštier.

Pravidlo progresie: predchádzajúci stupeň plavidla sa prestavuje na ďalší; nejde o tri nesúvisiace plavidlá, ktoré hráč musí zahodiť alebo nahradiť.

## 7B. Podrobné mobilné UI, inventár a smart crafting

### HUD a dotykové ovládanie
- [ ] Ľavý horný roh: portrét so štyrmi oblúkovými ukazovateľmi HP, stamina, hlad a smäd.
- [ ] Zomboid Moodles sa zobrazujú iba pri aktívnom probléme (napr. krvácanie, zima, preťaženie, stealth).
- [ ] Pravý horný roh: kruhový kompas, smer vetra, deň/noc, tlačidlo batohu s aktuálnou váhou a tlačidlo stavby.
- [ ] Plávajúci joystick sa objaví pod miestom dotyku; dvojité ťuknutie a podržanie aktivuje šprint.
- [ ] Spodný hotbar má 4 veľké sloty; potiahnutie slotu nahor okamžite použije predmet.
- [x] Pravé palcové ovládanie: kontextová akcia, stealth prepínač a úskok.
- [ ] Podržanie kontextovej akcie vykoná silný útok alebo mierenie lukom podľa výbavy.
- [ ] Vizuálny zvukový radar na okraji obrazovky: červená = predátor, biela = kroky plachej zveri, modrá = ryba.
- [ ] Haptická odozva pri zásahu, napnutí luku, nebezpečenstve v tme a náraze lode; musí byť voliteľná a rešpektovať podporu zariadenia.

### One-Tap Smart Inventory
- [x] Obrazovka rozdelená 50/50: okolie a batoh hráča; karty sa aktualizujú po každom presune.
- [ ] Veľké karty s ikonou, názvom, hmotnosťou a pásikom čerstvosti/trvanlivosti.
- [x] Jedno ťuknutie presunie predmet z okolia do batohu alebo položí 1 kus z batohu; samostatná akcia „Zobrať užitočné“.
- [ ] Po výbere karty kontextová lišta ponúkne relevantné akcie, napr. Zjesť, Položiť ako návnadu, Presunúť.
- [ ] Žiadny povinný drag-and-drop; všetky operácie musia byť ovládateľné jedným palcom.

### Smart Crafting a Ghost Placement
- [ ] Kategórie receptov: Nástroje, Zbrane, Stavba & Loď, Prežitie & Tech.
- [ ] Recepty, na ktoré hráč má suroviny, sú vždy navrchu a vizuálne odlíšené.
- [ ] Pri pracovnom stole na základni alebo lodi sa recepty môžu zásobovať z otvorených truhlíc v dosahu.
- [ ] Ghost Placement zobrazí priesvitný zelený/červený náhľad konštrukcie; potvrdenie jedným ťuknutím.
- [ ] Pri minimalizácii aplikácie sa singleplayer okamžite pozastaví a uloží; pri návrate pokračuje z uloženého stavu.

## 8. Online co-op – PeerJS

- [ ] Online hra pre 2 hráčov cez internet aj z rôznych miest.
- [ ] Host-Client autoritatívny model: host simuluje svet pri 60 FPS.
- [ ] Host posiela stav klientovi 20× za sekundu.
- [ ] Interpolácia pohybu a stavov na klientovi.
- [ ] Jeden zdieľaný svet a spoločná progresia.
- [ ] Synergia: spoločné nosenie ťažkých klád plnou rýchlosťou.
- [ ] Spoločná obsluha plte: kormidlo + plachta/opravy.
- [ ] Spoločná posádka ponorky: pilot/sonar + reflektor/harpúna/rameno.
- [ ] Oživovanie padnutého parťáka a 60-sekundové okno.
- [ ] Otestovať výpadok spojenia, opätovné pripojenie a konzistenciu uloženého sveta.

## 9. Technická architektúra a kvalita

- [x] Modulárna aplikácia HTML5 Canvas s ES modulmi.
- [x] Základné moduly: izometrické súradnice, renderer, generovanie ostrova, hráč, inventár, crafting, save a mobilné ovládanie.
- [ ] Udržať modulárne rozdelenie; plánované moduly zahŕňajú `engine/iso.js`, `engine/lighting.js`, `engine/renderer.js`, `world/islandGen.js`, `world/underwater.js`, `world/weather.js`, `entities/player.js`, `entities/animals.js`, `entities/vehicles.js`, `systems/crafting.js`, `systems/building.js`, `net/coop.js`.
- [x] Viewport culling v renderer-i.
- [ ] Offscreen Canvas cache terénu.
- [x] Samostatný `src/engine/lighting.js`: prechod deň/noc, nočné lokálne osvetlenie okolo hráča a opakovateľný FOV výpočet pre entity. AI/prekážky zatiaľ nie sú súčasťou M1.
- [x] Save/load v2 normalizuje poškodené polia, odmieta nepodporovaný JSON a zachováva kompatibilitu so starými save v1; ukladá aj predmety položené na zemi. Automatické ukladanie každých 15 sekúnd, pri skrytí stránky a pri opustení stránky.
- [ ] Cieľ výkonu 60 FPS na mobilných zariadeniach; merať výkon na reálnom Androide.
- [x] GitHub Actions automatické M1 testy používajú Node.js 24.
- [x] GitHub Pages deployment je nakonfigurovaný; úspešné nasadenie bolo potvrdené na commite 3407f5a.

### Povinné pravidlá vývoja
1. Vždy pracovať iba na jednom míľniku alebo jednej vsuvke naraz.
2. Pred úpravou kontrolovať závislé systémy a chrániť pohyb, kolízie, inventár a ukladanie.
3. Pri úprave modulu zachovať kompletný spustiteľný obsah; nepoužívať skratky typu „zvyšok ostáva rovnaký“ ani TODO namiesto implementácie.
4. Anti-loop: najviac 2 cielené pokusy na opravu chyby/testu. Ak chyba pretrváva, vysvetliť príčinu, použiť stabilný fallback a pokračovať.
5. Míľnik označiť za dokončený až po syntaktickej kontrole a reálnom overení základnej hernej slučky na mobile bez pádu.
6. Používateľ testuje na Android mobile/tablete; postup musí byť realizovateľný bez PC.
7. Priame commity do `main`, nie PR, pokiaľ používateľ neurčí inak.

## 10. Roadmapa a stav míľnikov

Poradie zachováva pôvodnú špecifikáciu vrátane rozširujúcich vsuviek:

### M1 — Štartovací ostrov a základné prežitie
- [x] Izometrický štartovací ostrov a základná Canvas hra.
- [x] Základný pohyb joystickom/klávesnicou implementovaný.
- [x] Zber naplavenín: drevo, kameň, kokos, vlákno implementovaný.
- [x] Zber je oddelený do `src/systems/foraging.js`; najbližší dostupný zdroj sa vyberá v dosahu 1,55 dlaždice a zdroj sa označí ako zozbieraný až po úspešnom pridaní do inventára.
- [x] Inventár s váhou; základný crafting sekery, ohňa a plte implementovaný.
- [x] Inventár odmieta nulové/záporné/necelé/neplatné množstvá, neznáme predmety a prekročenie kapacity bez zmeny existujúceho obsahu.
- [x] Odoberanie surovín validuje všetky náklady pred úpravou inventára; neplatná požiadavka nemení stav.
- [x] Survival bary a 20-minútový deň/noc základne implementované.
- [x] Automatické testy jadra M1 prechádzajú; rozšírené o 4 prípady pohybu pri okraji pevniny.
- [x] Základný FOV výpočet: smerový kužeľ, dosah a nastaviteľný uhol; otestované hraničné prípady. Napojenie kužeľov na zvieratá/AI patrí do M3.
- [x] Implementované tri pravé akčné tlačidlá: kontextová akcia, stealth a úskok; dotykové správanie čaká na Android overenie.
- [x] Kolízny pohyb rieši osi samostatne: pri blokovanom diagonálnom kroku hráč kĺže popri pobreží namiesto zastavenia oboch osí.
- [ ] Overiť kolízie, hranice ostrova, zber a plný inventár na Android zariadení.
- [x] Automatické testy inventára: neplatné množstvá, neznáme predmety, plná kapacita, poškodené počty a atomické odoberanie surovín.
- [x] Automatické testy zberu: výber najbližšieho zdroja, dosah interakcie, už zozbierané zdroje, plný inventár, množstvo zásobníka a odmietnutie neplatných dát.
- [x] Ovládanie: pointer capture pre joystick, akciu a úskok; uvoľnenie pri zrušení/strate capture; sprint pri dvojitom ťuknutí a podržaní; Shift na klávesnici; vyčistenie vstupov pri strate fokusu.
- [x] Hotbar má štyri sloty podľa doplneného dizajnu; úskok používa kolízny pohyb a krátky cooldown.
- [x] Automatické testy save/load: round-trip pozície, inventára, seed, zozbieraných zdrojov a času; poškodený/nepodporovaný save; normalizácia poškodených polí; zlyhanie úložiska.
- [ ] Používateľsky overiť save/load po obnovení stránky a zatvorení prehliadača.
- [ ] Overiť HUD v landscape/portrait a stabilitu bez pádu na mobile.

### M2 — Stavba, plť, príliv a ďalšie ostrovy
- [ ] Steny, dvere, truhlice a priehľadnosť striech/stien pri pohľade zvnútra.
- [ ] Plavba plťou po mori a chôdza po modulárnom plávajúcom gride.
- [ ] Tier 1 plť: pádlo, debna, kamenné ohnisko; Ring 1; riziko búrky a žralokov.
- [ ] Tier 2 katamarán/plachetnica: plaváky, kormidlo, otočná plachta, kotva, zberač dažďa, sušiak a harpúna; Ring 2.
- [ ] Tier 3 expedičná loď: motor, kajuta, posteľ/respawn, stôl, chladnička, nabíjačka, reflektor, zadný dok/žeriav a obranné pulzné cievky.
- [ ] Príliv a odliv podľa 12 herných hodín; zaplavovanie nízkych základní.
- [ ] Generovanie susedných ostrovov a cestovanie medzi nimi.

### M3 — Prírodné zvieratá, lov, batoh a RPG
- [ ] Kraby, srny, diviaky a vlci.
- [ ] Vietor, stealth, FOV, sluch a pachové stopy.
- [ ] Lov, sťahovanie kože a sušiak.
- [ ] Kožený batoh a rozšírenie nosnosti na 18 kg.
- [ ] Zranenia, liečenie, vlastnosti (traits) a RPG skilly.
- [ ] Doplniť správanie medveďov a púm podľa ekosystému.

### Vsuvka A — Rozšírená prírodná hrozba a taktika
- [ ] Goliath-Krab.
- [ ] Tieňový Leopard.
- [ ] Hádzanie kameňov na odlákanie pozornosti.
- [ ] Maskovanie bahnom/popolom proti čuchu.

### M4 — Rybolov, vraky, plytké potápanie a počasie
- [ ] Rybolov.
- [ ] Plytké potápanie a prieskum vrakov.
- [ ] Elektrický Úhor a jeho podvodný elektrický výboj.
- [ ] Počasie a jeho účinky na hráča, svet a zvieratá.

### M5 — Tech-ostrovy a technologické monštrá
- [ ] Tech-ostrovy Tier 3 a bio-mechanické laboratóriá.
- [ ] Scan-Hound, Iron-Boar a Stalker-Raptor.
- [ ] Servomotory, batérie, senzory, káble, titán a procesory.
- [ ] Pokročilý crafting: elektrina, solárne panely, EMP zbrane, motorová plť a potápačská výstroj.
- [ ] Dekódovanie dátových čipov a blueprintov na pracovnom stole.

### Vsuvka B — Rozšírené technologické hrozby a spoločník
- [ ] Volt-Weaver.
- [ ] Flare-Owl.
- [ ] Mimic-Turret.
- [ ] Preprogramovaný Tech-pes/nosič so 6 slotmi a nočným svetlom.

### M6 — Mini-ponorka a podmorský svet
- [ ] Lodenica a výroba mini-ponorky.
- [ ] Podmorský svet, kaňony a zatopené komplexy.
- [ ] Sonar, reflektory, mechanické rameno a zbrane.
- [ ] Hlbokomorské kryštály a dátové disky.
- [ ] Finálna komunikačná veža a možnosť pokračovať v sandboxe.

### Vsuvka C — Svetové udalosti a hlbinný boss
- [ ] Dynamické vraky a zásobovacie moduly po tropických búrkach; časový limit 1 herný deň.
- [ ] Abyssal Leviathan (Mecha-Kraken).
- [ ] Co-op súboj: pilot/reflector a EMP harpúny na energetické uzly.

### M7 — Online co-op a finálna optimalizácia
- [ ] PeerJS/WebRTC spojenie dvoch hráčov cez internet.
- [ ] Host simuluje 60 FPS; synchronizácia 20×/s a interpolácia.
- [ ] Zdieľaný svet, plť, ponorka a progresia.
- [ ] Oživovanie, spoločné činnosti a obnova spojenia.
- [ ] Finálna optimalizácia výkonu a testovanie na mobiloch aj PC.

## 11. Aktuálny stav — 2026-12-16

### Aktuálny míľnik
**M1 — Štartovací ostrov a základné prežitie.** Míľnik NIE JE dokončený, pretože zatiaľ chýba reálne overenie ovládania, kolízií, zberu a ukladania na Android zariadení.

### Posledné overené zmeny
- Commit `3407f5afc4b06fc24373833a45b95b89d78123bb`: oprava nočného cyklu/súmraku, rýchlejšia kontrola pevniny cez `Set`, 5 automatických testov jadra a CI na Node.js 24.
- Commit `1667506779e0c46477f159b96c80560cdb16384f`: bezpečnejšie save/load, automatické ukladanie po 15 sekundách a pri opustení/skrytí stránky, odolnejšie pointer ovládanie a 4 nové testy ukladania.
- Commit `9e0da64cca3a9a0d97cf78d3610225f103b87d9e`: osovo oddelená kolízna detekcia umožňuje kĺzanie popri pobreží; 4 nové automatické testy pohybu.
- Nový blok inventára: validácia kladných celých množstiev, kapacity, ID predmetov a atomického odoberania; doplnené regresné testy.
- Commit `9dcadc1` doplnil špecifikáciu evolúcie plavidla a mobilného UX do oboch dokumentácií.
- Nový blok zberu: interakcia presunutá do `src/systems/foraging.js`; doplnených 7 regresných testov pre dosah, prioritu najbližšieho zdroja, plný inventár a bezpečné spracovanie množstva.
- Nový blok mobilného ovládania: 5-slotový HUD zjednotený na 4 sloty; joystick má analógovú rýchlosť a dvojklikový šprint, pridaný úskok s kolíziami a cooldownom; doplnené 3 testy pohybových výpočtov. Opravená normalizácia smeru joysticku pred škálovaním rýchlosti.
- Nový blok lighting/FOV: nočné prekrytie nahradené mäkkou lokálnou zónou viditeľnosti okolo hráča; čistá FOV geometria s nastaviteľným dosahom a uhlom; zachovaná kompatibilita exportu `getNightOpacity` z renderer-a; doplnené 4 regresné testy.
- Nový blok One-Tap Smart Inventory: 50/50 UI, karty okolia a batohu, vyzdvihnutie/položenie jedným ťuknutím, hromadné zobrať užitočné; položené predmety sú viditeľné vo svete a ukladajú sa do Save v2 s kompatibilitou Save v1.
- GitHub Actions `M1 core checks` na commite `8e29fb2`: úspešné, 29 testov / 29 pass / 0 fail, Node.js 24.22.3 (run `49712736994`).
- GitHub Pages deploy na commite `8e29fb2`: úspešný (run `49712737079`).
- Commit `f975077`: One-Tap Smart Inventory 50/50, presun predmetov jedným ťuknutím, položenie a vyzdvihnutie predmetov zo zeme; save v2 s migráciou v1.
- Commit `2616989`: oprava obnovenia poradového ID položených predmetov po načítaní save.
- GitHub Actions na commite `2616989`: M1 core checks úspešné, 42/42 testov (run `49713826238`); GitHub Pages deploy úspešný (run `49713826347`).
- Hra: https://nosayy.github.io/Island-Survival-Coop/

### Najbližšie presné úlohy
1. Overiť na Androide pohyb, kĺzanie popri pobreží, okraje ostrova a blokovanie vody.
2. Overiť na Androide zber každého zdroja a skutočný dosah akcie.
3. Overiť automatické ukladanie a obnovenie po návrate do hry.
4. Po výsledkoch CI opraviť iba potvrdené problémy a znovu nasadiť.

- Doplnený dizajn 2026-12-16: evolúcia plavidla Tier 1–3, Smart Crafting, Ghost Placement, vizuálny zvukový radar a haptika zostávajú požiadavkami bez implementácie. One-Tap inventár je implementovaný, čaká na fyzické Android overenie. Štyri sloty hotbaru, analógový joystick, šprint a úskok sú implementované, ale čakajú na fyzické Android overenie.

### Známe obmedzenia, ktoré nesmú byť vydávané za hotové
- Reálny browser runtime a dotykové ovládanie (vrátane dvojitého ťuknutia, šprintu a úskoku) ešte používateľ nezávisle nepotvrdil. Nočná maska a vizuálny FOV kužeľ potrebujú kontrolu priamo na Androide. Nový inventár potrebuje manuálny test dotyku a orientácie na Androide.
- Kolízie a prechod po okrajoch ostrova treba overiť na zariadení.
- Offscreen Canvas cache, plnohodnotný FOV, príliv/odliv, počasie, zvieratá, stavba, PeerJS a podmorský svet ešte nie sú implementované ako kompletné systémy.
- Automatické testy pokrývajú iba logické časti M1; nie celý browser runtime ani fyzickú ergonómiu dotykových tlačidiel.
