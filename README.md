# Archipelago Survival

Mobilná 2.5D izometrická survival hra vytvorená pomocou HTML5 Canvas a natívnych JavaScript ES modulov.

## Spustenie
Projekt nevyžaduje herný engine ani externé runtime závislosti. Súbory treba servovať cez lokálny alebo statický HTTP server; samotné `file://` nemusí podporovať ES moduly.

- Hra: https://nosayy.github.io/Island-Survival-Coop/
- Lokálne: ľubovoľný jednoduchý statický HTTP server.
- Debug režim: pridaj k URL `?debug=1`.

## Aktuálna vízia

Archipelago Survival je 2.5D izometrická survival-exploration hra o spoznávaní živého prírodného súostrovia. Hlavnou motiváciou je objavovanie; prežitie, tábor, výbava a ekosystém podporujú plánovanie expedícií. Sci-fi progresia a technologické monštrá už nie sú súčasťou aktívnej vízie.

## Plány a overovanie

- `GAME_DESIGN_DOCUMENT.md` — záväzný herný koncept a roadmapa.
- `GAME_DESIGN_LEGACY.md` — archivovaný pôvodný dizajn, zachovaný kvôli histórii.
- `plan.md` — aktuálny implementačný stav a ďalšie úlohy.
- `planandroid.md` — fyzické Android testy používateľa.
- `ENGINE_LAB_PLAN.md` — samostatný technický plán laboratória.
- `M1_M2_GAP_AUDIT.md` — historický audit z 2026-12-16; vyžaduje opätovné overenie podľa nového GDD.

## Ovládanie
- Mobil: ľavý joystick; pravé tlačidlá pre kontextovú akciu, plíženie, úskok a rýchle akcie.
- Horné ikony: batoh, stavba, crafting, uloženie a skrytie HUD.
- Crafting: samostatná obrazovka s kategóriami receptov.
- Mapa: ťukni na Dynamic Pill v hornej časti HUD.
- Klávesnica: WASD alebo šípky.

## Overovanie
Automatické testy bežia cez GitHub Actions na Node.js 24. Automatické CI nenahrádza fyzické testovanie na Androide; používateľské kroky a výsledky eviduje [planandroid.md](planandroid.md). Dizajnová vízia je v [GAME_DESIGN_DOCUMENT.md](GAME_DESIGN_DOCUMENT.md) a konkurenčný UX výskum v [ANDROID_SURVIVAL_RESEARCH.md](ANDROID_SURVIVAL_RESEARCH.md).
