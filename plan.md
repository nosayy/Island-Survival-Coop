# Archipelago Survival — pracovný plán

Posledná kontrola: 2026-12-16  
Zdroj pravdy: tento plán určuje stav a ďalší krok; `GAME_DESIGN_DOCUMENT.md` uchováva úplnú víziu a pravidlá dizajnu. Git história je záznam zmien, nie náhrada plánu.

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
- Mobile UI: plávajúci joystick, šprint, 4-slotový hotbar, kontextová akcia, stealth, úskok, One-Tap inventár bez povinného drag-and-drop.
- Co-op: 2 hráči cez PeerJS/WebRTC, host autorita; implementovať až po stabilnom singleplayer jadre.
- Používateľ testuje na Android mobile/tablete, bez PC. Priame commity do `main`.

## Overené dokončené jadro
- [x] Situačné kontextové tlačidlo pre zber: vyhľadá najbližší prírodný alebo položený predmet v dosahu 1,55 dlaždice, mení popis a stav podľa cieľa a zbiera ho jedným stlačením.
- [x] Skrytý Debug/God-Mode panel cez `?debug=1`: +10 základných surovín, prepnutie dňa/noci, obnova potrieb a teleport na najbližšiu stredovú dlaždicu ostrova; pomocné funkcie majú regresné testy.
- [x] Pauza simulácie pri `visibilitychange` do hidden a pri `pagehide`, spolu s uložením; pri návrate sa časový základ obnoví bez simulovania času stráveného na pozadí.
- [x] HTML5 Canvas aplikácia s ES modulmi; izometrické súradnice, renderer a deterministický generátor jedného štartovacieho ostrova.
- [x] Viewport culling v renderer-i.
- [x] Pohyb joystickom a klávesnicou; osovo oddelené kolízie umožňujú kĺzanie popri pobreží.
- [x] Zber dreva, kameňa, kokosu a vlákna; najbližší zdroj v dosahu 1,55 dlaždice; zdroj sa nestratí pri odmietnutí inventárom.
- [x] Inventár s hmotnostným limitom 8 kg; validácia ID, množstva, kapacity a atomické odoberanie surovín.
- [x] Základné recepty: kamenná sekera, ohnisko a plť 2×2.
- [x] Základné survival hodnoty HP, hlad, smäd a teplota; zatiaľ iba jednoduché pasívne znižovanie potrieb.
- [x] Herný čas 10/10 minút a základný prechod deň/noc.
- [x] Nočná maska/lokálne osvetlenie hráča; samostatná FOV geometrická funkcia s testami. FOV nie je napojené na AI ani entity.
- [x] Mobilné vstupy: pointer capture, sprint pri dvojitom ťuknutí a podržaní, stealth prepínač a úskok s cooldownom.
- [x] Štyri sloty hotbaru sú zobrazené; reálne použitie predmetu potiahnutím nahor ani plná správa výbavy zatiaľ nie sú hotové.
- [x] One-Tap inventár: rozdelenie Okolie/Batoh 50/50, karty, presun jedným ťuknutím, zobrať užitočné a položiť jeden kus na zem.
- [x] Položené predmety sa vykreslia vo svete a ukladajú sa.
- [x] Save v2 s migráciou starých Save v1, normalizáciou poškodených dát a odmietnutím nepodporovaných/poškodených dát.
- [x] Autosave každých 15 sekúnd, pri skrytí stránky a pri pagehide.
- [x] GitHub Actions používa Node.js 24; automatické testy a GitHub Pages deployment sú nakonfigurované.

## Implementované, ale vyžaduje overenie alebo dokončenie
- [~] Pohyb, kolízie, hranice ostrova a blokovanie vody: logické testy existujú, fyzický Android test chýba.
- [~] Dotykový joystick, sprint, stealth, úskok a 4-slotový HUD: runtime/ergonómia na Androide neoverené.
- [~] One-Tap inventár: základný tok je implementovaný; Android dotyk, orientácia a reálna použiteľnosť neoverené.
- [~] Nočné osvetlenie: automatické/logické overenie existuje, vizuálny výsledok na Androide neoverený.
- [~] Save/load: automatické testy existujú; treba potvrdiť obnovenie po reload a úplnom zatvorení prehliadača.
- [ ] Inventárne karty ešte nemajú finálne ikony, čerstvosť/trvanlivosť ani kontextovú akčnú lištu (jesť/návnada/presun).
- [ ] Otvorený inventár blokuje pohyb hráča, ale herný čas a potreby zatiaľ pokračujú.
- [~] Pauza pri skrytí stránky je implementovaná a automaticky pokrytá nepriamymi lifecycle hookmi; fyzické prepnutie aplikácie na Android zariadení ešte treba overiť.
- [x] Kontextové tlačidlo v M1 prepína „ZOBRAŤ“/„HĽADAŤ“ podľa najbližšieho predmetu; zber podporuje prírodné zdroje aj položené predmety. Ostatné kontexty (zbrane, kormidlo, potápanie) čakajú na príslušné systémy.
- [ ] Hotbar má štyri vizuálne sloty, ale sloty zatiaľ neovládajú použitie predmetov.
- [ ] Základné survival bary zatiaľ nereprezentujú plnohodnotný systém úpalu, podchladenia, zranení, otravy a stamina.
- [ ] FOV je iba geometrická utilita; chýba kužeľ vnímania napojený na zvieratá a prekážky.

## Aktuálne priority — poradie sa nemení bez dôvodu
1. **M1 stabilizácia a mobilné overenie.** Overiť pohyb, kolízie, zber, inventár a save/load na Androide; opraviť iba potvrdené chyby.
2. **M1 situačné kontextové tlačidlo.** Nahradiť statický text akciou podľa najbližšieho objektu a aktuálnej výbavy; pridať testy.
3. **M1 dokončenie hernej slučky.** Oštep a jeho recept, jasný krátky tutoriál, prvá plť a podmienka ukončenia ochrany; vizuálny zvukový radar podľa rozsahu M1.
4. **M1 One-Tap UX dokončenie.** Kontextové akcie karty, ikony a príprava polí pre trvanlivosť; neimplementovať kazenie jedla skôr než existujú jedlá a časové pravidlá.
5. **M2 – stavba a plavba.** Ghost Placement, steny/dvere/truhlice, priehľadnosť interiéru, pohyblivá modulárna plť, more a ďalšie ostrovy, príliv/odliv; potom Tier 2 plachetnica.
6. **M3 – fauna a RPG.** Zvieratá a AI zmysly (FOV/sluch/čuch/vietor), lov/koža/sušiak/batoh, zranenia, traits a skilly; potom Vsuvka A.
7. **M4 – rybolov, potápanie, počasie a zvuk.** Plytké vraky, elektrický úhor, dynamické počasie a procedurálne Web Audio (`audio/synth.js`).
8. **M5 – Tech-ostrovy.** Scan-Hound, Iron-Boar, Stalker-Raptor, technické suroviny a crafting; potom Vsuvka B (Volt-Weaver, Flare-Owl, Mimic-Turret, Tech-pes).
9. **M6 – ponorka a hlbočina.** Tier 3 expedičná loď s kajutou/dokom/žeriavom, mini-ponorka, sonar, reflektory, rameno, podmorské komplexy a veža; potom Vsuvka C (dynamické vraky a Abyssal Leviathan).
10. **M7 – online co-op a finálna optimalizácia.** PeerJS, autoritatívny host, 20 tickov/s, interpolácia, spoločná loď/ponorka, revive a obnova spojenia.

## Míľniky a akceptačné podmienky
- **M1 — Štartovací ostrov:** základný pohyb, zber, crafting, survival, noc, inventár, save, mobilné UI, debug a základné tutoriálové zakončenie. Hotový až po automatických testoch, bezchybnom štarte a fyzickom Android overení.
- **M2 — Stavba a more:** hráč postaví a upraví základňu, uloží predmety do truhlíc, nastúpi na plť, plaví sa a bezpečne pristane na ďalšom ostrove; príliv mení pobrežie.
- **M3 — Živý ekosystém:** zvieratá reagujú na dohľad, zvuk, vietor a pach; lov a spracovanie kože vedú k batohu; zranenia a skilly fungujú.
- **Vsuvka A:** Goliath-Krab, Tieňový Leopard, hádzanie kameňov a pachové maskovanie.
- **M4 — Voda a počasie:** rybolov, potápanie, vraky, úhor, počasie a procedurálny zvuk.
- **M5 — Tech ostrovy:** tri základné tech-monštrá, dropy a pokročilý crafting.
- **Vsuvka B:** tri rozšírené tech-hrozby a robotický nosič.
- **M6 — Podmorská kapitola:** ponorka a všetky jej systémy, hlbočina, boss/finálna veža a sandbox.
- **Vsuvka C:** dynamické vraky po búrke a Abyssal Leviathan.
- **M7 — Co-op:** dve zariadenia cez internet, zdieľaný svet, stabilná synchronizácia a test výpadku/pripojenia.

## Dizajnové požiadavky, ktoré zostávajú záväzné
- Survival: hlad/smäd, teplota, krvácanie, zlomeniny/podvrtnutie, otrava, stamina, váha a batohy 8/18/28/45 kg, kazenie a konzervovanie jedla.
- RPG: 2 pozitívne + 2 negatívne traits; Foraging, Hunting, Carpentry, Engineering a First Aid úrovne 0–10; smrť a 60-sekundové oživenie v co-op.
- Fauna: kraby/zajace/srny, diviak/medveď, vlci/pumy, Goliath-Krab, Tieňový Leopard, Elektrický Úhor.
- Tech: Scan-Hound, Iron-Boar, Stalker-Raptor, Volt-Weaver, Flare-Owl, Mimic-Turret a preprogramovaný Tech-pes.
- Taktika: hádzanie kameňov, svetlice, bahno/popol na pach, blueprinty a dynamické udalosti po búrke.
- Lode: Tier 1 plť; Tier 2 katamarán/plachetnica 3×4; Tier 3 motorová loď 4×6 s kajutou, respawn posteľou, pracovným stolom, chladničkou, nabíjačkou, zadným žeriavom a pulznými cievkami.
- Ponorka: sonar, reflektory, mechanické rameno, EMP harpúny; posádka má oddelené pilotné a obslužné úlohy.
- Mobilné UX: moodles len pri probléme, kompas/vietor/deň-noc, štyri hotbar sloty, vizuálny zvukový radar, voliteľná haptika, Smart Crafting a Ghost Placement.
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

## Posledná overená GitHub revízia
- `c87f4c260f170fa6cc3d8de9a9bfeaca92a71008` — `docs: record verified one-tap inventory milestone`.
- Predchádzajúci kódový commit `261698959a16bb347b0e77dbb166f58470f0c610` opravuje obnovu ID položených predmetov po načítaní.
- CI M1 core checks na `c87f4c2`: success; Pages deploy na `c87f4c2`: success.
- Predchádzajúci beh po kódovej oprave uvádza 42/42 testov; najnovší dokumentačný commit znovu prešiel workflow.
- Hra: https://nosayy.github.io/Island-Survival-Coop/

## Najbližší konkrétny krok
**M1-3: dokončenie hernej slučky** — oštep a recept, krátky tutoriál, prvá plť a podmienka ukončenia ochrany. Situačné tlačidlo teraz rozpoznáva najbližší prírodný/položený predmet a zobrazuje stav „ZOBRAŤ“ alebo „HĽADAŤ“. Android overenie všetkých dotykových a lifecycle funkcií zostáva manuálnou kontrolou.
