# Archipelago Survival

Mobilná 2.5D izometrická survival hra vytvorená pomocou HTML5 Canvas a natívnych JavaScript ES modulov.

## Spustenie
Projekt nevyžaduje herný engine ani externé runtime závislosti. Súbory treba servovať cez lokálny alebo statický HTTP server; samotné `file://` nemusí podporovať ES moduly.

- Hra: https://nosayy.github.io/Island-Survival-Coop/
- Lokálne: ľubovoľný jednoduchý statický HTTP server.
- Debug režim: pridaj k URL `?debug=1`.

## Aktuálny rozsah
M1/M2 základ obsahuje izometrický štartovací ostrov, mobilný HUD, päťslotový hotbar, zber surovín, inventár, crafting, tutoriál, orientačné body, Save/Load, základňu s truhlicou a plť Tier 1. Nie všetky systémy cieľového dizajnu sú hotové; presný implementačný stav určuje [plan.md](plan.md).

## Ovládanie
- Mobil: ľavý joystick; pravé tlačidlá pre kontextovú akciu, plíženie, úskok a rýchle akcie.
- Horné ikony: batoh, stavba, crafting, uloženie a skrytie HUD.
- Crafting: samostatná obrazovka s kategóriami receptov.
- Mapa: ťukni na Dynamic Pill v hornej časti HUD.
- Klávesnica: WASD alebo šípky.

## Overovanie
Automatické testy bežia cez GitHub Actions na Node.js 24. Automatické CI nenahrádza fyzické testovanie na Androide; používateľské kroky a výsledky eviduje [planandroid.md](planandroid.md). Dizajnová vízia je v [GAME_DESIGN_DOCUMENT.md](GAME_DESIGN_DOCUMENT.md) a konkurenčný UX výskum v [ANDROID_SURVIVAL_RESEARCH.md](ANDROID_SURVIVAL_RESEARCH.md).
