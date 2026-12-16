# Island Survival Coop — pracovný plán

## Aktuálny míľnik: M1 — ostrov, pohyb, zber a základný crafting

### Overené dokončené
- [x] Základná HTML5 Canvas hra s ES modulmi.
- [x] Procedurálne generovaný izometrický štartovací ostrov.
- [x] Pohyb joystickom a klávesnicou.
- [x] Zber dreva, kameňa, kokosov a vlákna.
- [x] Inventár s hmotnostným limitom a základné recepty.
- [x] Lokálne uloženie postavy, inventára, ostrova a zozbieraných zdrojov.
- [x] GitHub Pages workflow: posledný deployment prešiel úspešne.
- [x] Herný cyklus 20 minút: 10 minút deň a 10 minút noc; čas sa ukladá a obnovuje.
- [x] Plynulé stmavnutie pri súmraku a rozjasnenie pri svitaní.

### Zostáva v M1 — podľa priority
- [ ] Otestovať pohyb a kolízie na reálnom Android zariadení vrátane okrajov ostrova.
- [ ] Otestovať zber všetkých zdrojov a správanie pri plnom inventári.
- [x] Crafting počíta výslednú hmotnosť po spotrebovaní surovín; počiatočná kapacita 10 kg umožňuje vyrobiť plť bez batohu.
- [ ] Overiť obnovenie uloženia po obnovení stránky a po zatvorení prehliadača.
- [ ] Skontrolovať čitateľnosť HUD a ovládania v mobilnom landscape aj portrait.

### Neskôr, až po dokončení M1
- M2: stavba základne a plť.
- M3: zvieratá, lov, koža a batoh.
- M4: rybolov, potápanie, počasie a zdravie.
- M5: technologické ostrovy a technologické monštrá.
- M6: ponorka a podmorský svet.
- M7: online co-op cez PeerJS a finále.

## Známe technické obmedzenia
- Reálny browser runtime a dotykové ovládanie ešte neboli nezávisle overené na zariadení používateľa.
- Zdrojový strom aktuálnej vetvy main neobsahuje súbor GAME_DESIGN_DOCUMENT.md; pred ďalším rozšírením projektu treba obnoviť pôvodný dokument z používateľovho zdroja, nie ho rekonštruovať odhadom.
- Kolízie momentálne kontrolujú prítomnosť dlaždice podľa zaokrúhlených súradníc; správanie na hranách ostrova potrebuje mobilný test.

## Posledná aktualizácia
- 2026-12-16: opravený 20-minútový denný/nočný cyklus, zobrazenie herných hodín a uloženie času do save dát.
