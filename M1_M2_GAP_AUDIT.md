## Dodatok — zmena vízie (2026-12-18)

Používateľ schválil nový dizajn: živý prírodný survival s objavovaním ako hlavnou motiváciou. Pôvodná sci-fi progresia, technologické monštrá, EMP, mechanickí bossovia a ponorka ako povinný endgame už nie sú aktívnym cieľom. Nový zdroj dizajnu je `GAME_DESIGN_DOCUMENT.md`; pôvodná verzia je zachovaná v `GAME_DESIGN_LEGACY.md`.

Tento audit je datovaný 2026-12-16 a porovnával vtedajší kód so starým GDD. Niektoré jeho tvrdenia (napr. počet hotbar slotov alebo landmarky) môžu byť po neskorších commitoch neaktuálne. **Nepoužívať jeho staré tabuľky ako dnešný stav bez opätovnej kontroly zdrojového kódu.** Ďalší audit musí znovu prečítať M1/M2 kód a porovnať ho s novou víziou, pričom M1/M2 zostávajú otvorené až do fyzickej Android akceptácie.

---

# M1–M2 Gap Audit — Archipelago Survival

Audit date: 2026-12-16  
Scope: compare current tracked code and plans against the accepted final design in `GAME_DESIGN_DOCUMENT.md`. This is a gap audit, not a claim of runtime or Android verification.

## Executive verdict

**M1 is not complete. M2 is not complete. The technical foundation is progressing, but milestone sequencing and milestone labels drifted from the accepted roadmap.**

Some M2 engineering was started before M1's Android acceptance gate was closed. M3.1 sensory primitives were also started before M1/M2 acceptance. This does not mean the code is wasted: raft footprint, save migrations, building rules and sensory primitives are useful foundations. It does mean we must stop calling M1/M2 complete and restore a clear dependency order.

A passing Node test suite proves tested logic paths; it does not prove that the game is comfortable, visible, stable or fully controllable on a physical Android device.

## M1 — starter island and basic survival

### Implemented foundations

- Procedural starter island and isometric Canvas renderer.
- Player movement, terrain collision, mobile controls and desktop fallback.
- Gathering, weight-limited inventory, crafting foundations and local Save/Load migrations.
- Health, hunger, thirst and temperature state/update.
- Tutorial craft sequence for axe, spear, campfire and raft.
- Campfire and raft placement.
- Crab trap: craft, shoreline placement, coconut bait, timed catch, collection and save persistence.
- Four landmarks: wreck, cliff lookout, abandoned camp and hidden cache.
- Four-slot hotbar and one-tap coconut/crab-meat use.
- Night lighting, pause/save on hidden page, debug panel.
- Automated tests have covered many of these paths in previous CI runs.

### M1 gaps against the final design

| Requirement | Current evidence | Audit status |
|---|---|---|
| Android start-to-play and reliable resume | Android checklist is still unchecked | **Blocking acceptance gate** |
| First raft in 5–8 minutes; tutorial 2–3 minutes | Tutorial tracks crafted steps, but target timings are not validated | Missing balance/acceptance proof |
| Functional stone axe | Item can be crafted, but no actual tool use / harvesting tier behavior is implemented | Missing gameplay function |
| Functional spear | Craftable item; combat is deferred and no weapon use exists | Missing gameplay function (unless deliberately moved to a later milestone) |
| Target 5-slot Smart Hotbar and swipe-up use | Code and HTML currently define 4 slots | Missing |
| Full starter-island discovery set | Wreck, lookout, camp and cache exist; natural cave, map bottle and suitcase/container discoveries are not present in the tracked landmark list | Missing content |
| FOV and visual sound radar | FOV helper exists; no complete visual sound-radar feature is evidenced in current renderer/UI | Needs implementation/verification |
| Mobile HUD final acceptance | Several UI foundations exist, but portrait/landscape, touch ergonomics and lifecycle checks remain unconfirmed | Pending |
| Full starter survival loop | Four basic meters exist; richer injury/poison/wetness systems belong to later phases | Basic layer exists; not the complete survival design |

### M1 decision

Keep M1 **open** until the physical Android acceptance checklist passes and the missing M1 requirements are implemented or explicitly re-scoped in the canonical design. Do not mark it complete from CI alone.

## M2 — base, raft and archipelago

### Implemented foundations

- Building system with foundation, wall, door and roof.
- Build mode, placement preview, rotation, terrain/reach/material validation.
- Wall/closed-door collision, interactive doors and roof transparency.
- Chest storage with single-item and bulk transfers, capacity and save persistence.
- Raft boarding, disembarking, paddle movement, hull collision and shoreline sliding.
- Raft anchoring and persistence.
- Tier 1 raft expansion from 2×2 to 3×3.
- Rectangular vehicle footprint abstraction and 3×4 geometry tests as future Tier 2 preparation.
- Extensive automated tests for building, storage, raft movement and save migration.

### M2 gaps against the final design

| Requirement | Current evidence | Audit status |
|---|---|---|
| Offset Ghost about 2 tiles ahead of player | Current preview follows pointer-selected world tile; accepted design describes an offset ghost driven by player movement | Design mismatch / incomplete |
| Player can move while positioning ghost | Current build mode blocks player movement | Design mismatch; revise interaction model |
| In-place building upgrades | No implemented upgrade flow evidenced | Missing |
| Drag-to-build rows | Not implemented; optional later enhancement in design | Deferred |
| Tier 1 tow/salvage net | No implemented net or collection loop evidenced | Missing |
| Tier 1 hull damage and repair | No implemented damage/repair state evidenced | Missing |
| Ring 1 / themed islands (jungle, cliffs, mangroves) | Current world generator creates the starter island; no full multi-island Ring 1 generation/travel progression evidenced | Missing |
| Tides every 12 game hours | No tide system or waterline changes evidenced | Missing |
| Tier 2 sailboat/catamaran 3×4 | Only rectangular footprint support exists; no craftable/upgradable vessel, sail/wind control or modules | Preparation only |
| Tier 2 material chain | Hardwood, iron nails and sailcloth/leather prerequisites not implemented as a complete progression chain | Missing |
| Live main menu | Not implemented as the specified live island scene | Missing |
| Three save slots and JSON import/export | Current local save flow exists; specified slot selection and JSON backup/restore not evidenced | Missing |
| Android acceptance for M2.1–M2.6 | Checklists remain unchecked | Blocking acceptance gate |

### M2 decision

M2 is **partially implemented, not complete**. The most useful work already done is the building/storage foundation and the Tier 1 raft physics. The main missing deliverable is the actual archipelago gameplay loop: sail/raft -> Ring 1 island -> tide-aware exploration -> return and improve vessel.

## Important roadmap/numbering drift

The accepted design's canonical M2 order is:
1. M2.1 building and Ghost Placement.
2. M2.2 chest/storage.
3. M2.3 Tier 1 raft function and expansion.
4. M2.4 themed islands/Ring 1/tides.
5. M2.5 live main menu/save slots/JSON backup.
6. M2.6 Tier 2 sailboat/catamaran 3×4.

Implementation notes have instead used M2.4 for raft expansion, M2.5 for anchoring, and M2.6 for rectangular hull groundwork. Anchoring and rectangular footprint are useful sub-features, but this numbering makes it appear that canonical archipelago/menu/Tier 2 work has advanced farther than it has.

**Correction:** keep anchoring and rectangular geometry as sub-tasks under M2.3/M2.6 preparation; restore canonical M2.4, M2.5 and M2.6 meanings in the roadmap. Do not delete history or rewrite previous commits.

## Recommended corrected order

### Gate 0 — close M1 before adding more systems
1. User runs the existing Android M1 checklist in both portrait and landscape.
2. Fix only confirmed runtime issues.
3. Implement/re-scope the 5-slot Smart Hotbar and swipe-up interaction.
4. Give the stone axe a real gameplay purpose; decide whether spear combat belongs in M1 or is formally moved to a later combat milestone.
5. Complete missing starter-island discoveries (cave, map bottle, suitcase) or explicitly defer them in the design.
6. Add/verify sound radar and validate the tutorial/raft timing target.
7. Re-run CI and repeat Android acceptance. Only then close M1.

### Gate 1 — finish M2 in canonical order
1. Adjust Ghost Placement to the accepted offset-ahead interaction, with movement while previewing; preserve collision and validation.
2. Add in-place upgrade flow.
3. Finish the practical base loop and test building/storage on Android.
4. Implement Ring 1 islands and travel between them.
5. Implement deterministic tides and shoreline effects.
6. Implement Tier 1 tow net and hull damage/repair.
7. Implement live main menu, three save slots and JSON import/export.
8. Add Tier 2 resource chain and actual 3×4 sailboat modules/control.
9. Complete Android acceptance: build, store, board, sail, land, explore, tide, save and resume.

### Gate 2 — resume M3.1 and later systems
The existing `senses.js` primitives are useful, but live animal entities/AI should not displace closing the M1/M2 gates. Continue animal AI after the foundational starter-island and archipelago loops are stable, unless the user explicitly reprioritizes.

## Rules going forward

- One canonical milestone at a time: M1 -> M2 -> M3.
- Use `[x]` only for automated/code-verified work; use `[~]` for implemented but not Android-verified work; use `[ ]` for missing work.
- No Android acceptance is claimed until the user physically confirms it.
- Every implementation block updates both `plan.md` and `planandroid.md`.
- Do not discard existing code or project history; refactor the plan labels and append audit decisions without wiping history.
- After each system, test its integration with movement, inventory, saves and renderer, not only its isolated unit tests.

## Files compared

- `GAME_DESIGN_DOCUMENT.md`
- `plan.md`
- `planandroid.md`
- `src/main.js`
- `src/entities/player.js`
- `src/systems/inventory.js`
- `src/systems/hotbar.js`
- `src/systems/crafting.js`
- `src/systems/building.js`
- `src/systems/vehicles.js`
- `src/systems/save.js`
- `src/systems/crabTrap.js`
- `src/systems/foraging.js`
- `src/world/islandGen.js`
- `src/engine/lighting.js`
- `src/engine/renderer.js`
- `index.html`
