# Archipelago Survival

Mobilná 2.5D izometrická survival-exploration hra o objavovaní živého prírodného súostrovia. Postavená na HTML5 Canvas 2D a natívnych JavaScript ES moduloch.

## Ktorý súbor mám otvoriť?

| Chcem vedieť… | Otvor |
|---|---|
| Čo je hra a aký má byť jej výsledný dizajn | [GAME_DESIGN_DOCUMENT.md](GAME_DESIGN_DOCUMENT.md) |
| Čo sa práve robí a čo je ďalší krok | [plan.md](plan.md) |
| Čo mám osobne otestovať na Androide | [planandroid.md](planandroid.md) |

**Toto sú tri hlavné dokumenty.** Ostatné súbory nie sú ďalšie všeobecné plány — sú to technické referencie, výskum alebo archív.

## Spustenie
- Hra: https://nosayy.github.io/Island-Survival-Coop/
- Debug režim: pridaj k URL `?debug=1`.
- Lokálne spustenie: použi ľubovoľný statický HTTP server; `file://` nemusí podporovať ES moduly.
- Primárna platforma: Android mobil/tablet.

## Technické referencie — otvárať iba pri príslušnej úlohe
- [ENGINE_LAB_PLAN.md](ENGINE_LAB_PLAN.md) — samostatné technické laboratórium; nie plán hlavnej hry.
- [ARCHIPELAGO_ENGINE_ARCHITECTURE.md](ARCHIPELAGO_ENGINE_ARCHITECTURE.md) — architektúra enginu.
- [VISUAL_ART_STANDARD.md](VISUAL_ART_STANDARD.md) — záväzné vizuálne štandardy.
- [WEB_TECHNICAL_STANDARDS.md](WEB_TECHNICAL_STANDARDS.md) — technické štandardy webovej hry.
- [ANDROID_SURVIVAL_RESEARCH.md](ANDROID_SURVIVAL_RESEARCH.md) a [SURVIVAL_GAMEPLAY_RESEARCH.md](SURVIVAL_GAMEPLAY_RESEARCH.md) — výskumné podklady.
- [GAME_DESIGN_LEGACY.md](GAME_DESIGN_LEGACY.md) — pôvodný sci-fi koncept, iba história.
- [M1_M2_GAP_AUDIT.md](M1_M2_GAP_AUDIT.md) — historický audit z 2026-12-16; nepoužívať ako aktuálny stav bez nového overenia.

## Archív
Predchádzajúce rozsiahle pracovné dokumenty sú zachované v [archive/2026-12-18](archive/2026-12-18). Aktívne plány sa už nepoužívajú ako chronologický denník.

## Ovládanie
- Mobil: ľavý joystick a pravé kontextové/akčné tlačidlá.
- Horné ikony: batoh, stavba, crafting, uloženie a skrytie HUD.
- Mapa: Dynamic Pill v hornej časti HUD.
- Klávesnica: WASD alebo šípky.

## Overovanie
Automatické testy bežia cez GitHub Actions na Node.js 24. CI nenahrádza fyzické Android testovanie; výsledky zaznamenávaj iba v [planandroid.md](planandroid.md).
