# Island Survival Coop — pracovný plán

## Aktuálny míľnik: M1 — ostrov, pohyb, zber a základný crafting

### Overené dokončené
- [x] Základná HTML5 Canvas hra s ES modulmi.
- [x] Procedurálne generovaný izometrický štartovací ostrov.
- [x] Pohyb joystickom a klávesnicou (implementované; mobilný runtime test čaká).
- [x] Zber dreva, kameňa, kokosov a vlákna (implementované; mobilný runtime test čaká).
- [x] Inventár s hmotnostným limitom 8 kg a základné recepty.
- [x] Lokálne uloženie postavy, inventára, ostrova a zozbieraných zdrojov.
- [x] Herný cyklus 20 minút: 10 minút deň a 10 minút noc; čas sa ukladá a obnovuje.
- [x] Opravené poradie súmraku a svitania: noc sa plynulo začína okolo 18:00 a končí okolo 06:00.
- [x] Kontrola pevniny používa predpočítanú množinu dlaždíc namiesto lineárneho prehľadávania ostrova v každom frame.
- [x] Automatizované základné testy M1: deterministický ostrov, spawn/pevnina, crafting plte, neúspešný crafting a denný/nočný cyklus.
- [x] GitHub Actions kontrola používa Node.js 24.
- [x] GitHub Pages deployment prešiel úspešne na commite 0ee68a5.

### Zostáva v M1 — podľa priority
- [ ] Otestovať pohyb a kolízie na reálnom Android zariadení vrátane okrajov ostrova.
- [ ] Otestovať zber všetkých zdrojov a správanie pri plnom inventári na mobile.
- [ ] Overiť obnovenie uloženia po obnovení stránky a po zatvorení prehliadača.
- [ ] Skontrolovať čitateľnosť HUD a ovládania v mobilnom landscape aj portrait.
- [ ] Overiť automatizované testy v GitHub Actions na novom commite.

### Neskôr, až po dokončení M1
- M2: stavba základne a plť.
- M3: zvieratá, lov, koža a batoh.
- M4: rybolov, potápanie, počasie a zdravie.
- M5: technologické ostrovy a technologické monštrá.
- M6: ponorka a podmorský svet.
- M7: online co-op cez PeerJS a finále.

## Známe technické obmedzenia
- Reálny browser runtime a dotykové ovládanie ešte neboli nezávisle overené na zariadení používateľa.
- Kolízie používajú zaokrúhlenú pozíciu na dlaždicu; presný pocit pri prechode hraníc treba overiť na mobile.
- Save súbor má jednoduché spracovanie JSON; odolnosť voči poškodeniu dát a automatické ukladanie zostávajú samostatnou úlohou.

## Posledná aktualizácia
- 2026-12-16: opravený smer súmraku/svitania, zrýchlené zisťovanie pevniny cez Set, pridaných 5 automatizovaných Node testov a CI workflow na Node.js 24.
