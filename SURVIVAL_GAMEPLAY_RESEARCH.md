# Survival Gameplay Research — Archipelago Survival

Updated: 2026-12-16

## Purpose

This document studies established survival games for reusable gameplay patterns. It is a design/engineering reference, not a feature commitment and not permission to copy proprietary assets, text, maps, or exact implementations. All recommendations are adapted to our Android-first 2.5D isometric game, two-player PvE co-op, Vanilla JavaScript ES modules, Canvas renderer, and the existing M1–M7 roadmap.

## Games studied and what they teach us

### Project Zomboid — simulation depth and believable survival
Source: https://store.steampowered.com/app/108600/ProjectZomboid/

Observed systems: skills that improve through use, hunger/thirst/illness and mood pressures, line of sight, lighting and sound, stealth, scavenging, barricading, carpentry, farming, fishing, trapping, vehicles, and long-term sandbox survival.

Patterns worth adapting:
- Skills should improve through relevant actions, not only arbitrary XP rewards.
- Sight, sound, and environmental visibility should affect AI decisions.
- The world should create pressure through weather, darkness, injuries and resource scarcity.
- Tools, materials, and construction should have practical dependencies.

Our implementation mapping:
- Keep skill progression in a dedicated player progression system; award bounded progress from successful actions.
- Use existing `src/systems/senses.js` as shared perception primitives for animals and later hostile creatures.
- Add health conditions as explicit state/effects with duration, source, treatment and save migration; do not make HUD meters carry every condition.
- Keep world simulation independent from rendering and DOM.

### Raft — vessel as the evolving home and expedition hub
Source: https://store.steampowered.com/app/648800/

Observed systems: debris collection, expandable floating base, research table, navigation, diving, ocean hazards, multiplayer, farming, animal care, cooking, and destination-based exploration.

Patterns worth adapting:
- The vessel should be more than transport: storage, rest, crafting, farming/utility stations and expedition preparation belong on it.
- Exploration loops should return rare resources and story clues that unlock new vessel capability.
- Anchoring should create a deliberate transition from travel to diving/exploration.

Our implementation mapping:
- Continue current in-place raft evolution: Tier 1 2x2 -> 3x3; Tier 2 3x4; Tier 3 4x6 expedition vessel.
- Preserve the existing `vehicles.js` rectangular footprint abstraction; keep hull collision, boarding, disembarking and save normalization in the vehicle system.
- Implement stations as data-driven modules attached to vessel cells, not as unrelated special cases.
- Later diving should have preparation, oxygen/depth limits, return route and recoverable loot.

### Subnautica — depth-gated exploration and ecosystem risk
Source: https://store.steampowered.com/app/264710/

Observed systems: oxygen and depth pressure, increasingly rare resources at greater depths, underwater habitats, vehicles and upgrades, hostile creatures, environmental hazards, and story discovered through places and objects.

Patterns worth adapting:
- Depth is a clear, readable exploration gate; new depth requires preparation and equipment.
- A base is a functional safety/recovery point, not just decoration.
- Creatures should be part of an ecosystem; bait, avoidance and escape can be as useful as fighting.
- Environmental danger should telegraph itself and be counterable with preparation.

Our implementation mapping:
- Abyssal Zone should use explicit depth bands, oxygen reserve, pressure/temperature thresholds and vehicle upgrade requirements.
- Mini-submarine upgrades should unlock depth bands and utility tools, not simply increase a generic stat.
- Use world-space warnings, sound cues and HUD moodles for hazard communication.
- Predator AI should support investigate, stalk, warn, chase, attack and disengage states.

### Don't Starve Together — readable survival pressure and co-op preparation
Sources: https://dontstarvetogether.org/ and https://store.steampowered.com/app/322330/

Observed systems: hunger, health and sanity; day/night and seasons; food preparation; darkness danger; farming; shared camp; revival; ocean exploration; boss threats; escalating preparation demands.

Patterns worth adapting:
- Survival pressures should interact, but the HUD must explain what is causing danger.
- Time and weather should create preparation decisions rather than random punishment.
- Food variety should have meaningful differences.
- Co-op roles emerge from complementary tasks, not forced character classes.

Our implementation mapping:
- Our 20-minute day/night cycle remains the project rule; later weather/tide events must use the same deterministic world clock.
- Add food effects as short, readable buffs (e.g. stamina recovery, cold resistance), separate from basic hunger restoration.
- Keep shared progression and equal permissions; do not lock one player into a class.
- Boss encounters should require preparation and environmental understanding, not inflated health alone.

### Stranded Deep — practical island survival and raft customization
Source: https://store.steampowered.com/app/313120/

Observed systems: thirst, hunger, exposure, poison, broken bones and bleeding; crafting from nearby items; skill progression; modular shelter; raft customization; farming/water management; hunting, fishing and trapping; procedural islands and bosses.

Patterns worth adapting:
- Conditions such as poison or bleeding should require a specific response.
- Gathering, processing, cooking and storage form a useful resource chain.
- Raft components should provide distinct utility (sail, anchor, storage, canopy, motor).
- Island expeditions should balance inventory capacity against expected rewards.

Our implementation mapping:
- Add injury/poison/temperature systems as separate effects with treatment recipes and clear feedback.
- Use our planned Smart Pull crafting from nearby storage only after current chest transfer and recipe systems are stable.
- Keep vessel upgrades modular and tied to the planned Tier 1/2/3 progression.

### The Survivalists — helpers and cooperative task automation
Source: https://www.team17.com/games/the-survivalists-2

Observed systems: procedural islands/biomes, day-night changes, hunting, co-op adventures, loot/trading, trained monkeys that can perform roles such as building and gathering, recipe discovery and temple expeditions.

Patterns worth adapting:
- Helper NPCs can reduce repetitive chores and make the base feel alive.
- Assignments should be simple, visible and interruptible.
- Rare expedition locations can reward recipes and unlock new crafting tiers.

Our implementation mapping:
- Colonists/professions belong to a later settlement phase; begin with a small number of clear tasks (gather, carry, tend crops, guard).
- Every helper task needs a target, work radius, required tool, progress state and interruption conditions.
- Do not implement autonomous worker simulation before core animal AI and player survival are stable.

### Valheim — biome progression and construction freedom
Sources: https://valheim.com/faq/ and https://www.valheimgame.com/

Observed systems: biomes with unique threats/resources, crafting stations and refining chains, freeform construction, farming, taming, ships, dungeons and biome bosses gating progression.

Patterns worth adapting:
- Biomes should introduce new materials, hazards and enemy behaviors, not only recolored terrain.
- Crafting stations create understandable production tiers.
- Bosses can be progression milestones if their reward opens a new region or capability.
- Construction freedom should coexist with structural rules and readable placement feedback.

Our implementation mapping:
- Preserve the four major world phases and five-biome direction in the game design.
- Build a material -> processing station -> component -> equipment chain per phase.
- Boss rewards should unlock access/technology, with optional preparation and clear telegraphing.
- Keep placement validation separate from renderer previews.

### DYSMANTLE — satisfying harvesting and permanent progression
Sources: https://store.steampowered.com/app/846770/DYSMANTLE/ and https://presskit.10tons.com/sheet.php?p=dysmantle

Observed systems: destructible objects with tool requirements, scavenging, outposts, permanent gear upgrades, hunting/taming, farming, fishing, cooking, puzzles and mysteries.

Patterns worth adapting:
- Harvesting should have strong feedback: tool match, impact, damage stage, resource drops.
- World objects can communicate required tool tier and expected reward.
- Outposts provide useful forward staging points.
- Permanent upgrades should feel distinct from temporary survival buffs.

Our implementation mapping:
- Introduce object durability/tool tiers only where it creates meaningful progression; avoid making every decorative object destructible.
- Add clear hit feedback, resource yield and action timing.
- Later expedition outposts can provide respawn/supply/repair only if balanced against the vessel as home.

### Android reference: Last Day on Earth: Survival
Source: https://play.google.com/store/apps/details?id=zombie.survival.craft.z

Observed systems from the store description: touch-first survival controls, gathering, crafting, fortified base, loot locations, vehicles and hostile zones. The game also uses ads and in-app purchases.

Patterns worth adapting:
- Touch actions and quick access need to remain legible on a small screen.
- Short expeditions should have a clear risk/reward loop and safe return point.
- Base defense and loot locations can create meaningful preparation.

Not adopting:
- Do not copy energy timers, ad interruptions, pay-to-progress or monetization loops. Our project direction is not built around those systems.

### Android reference: X Survive
Source: https://play.google.com/store/apps/details?id=com.freesquaregames.xsurvive

Observed systems from the store description: offline single-player, LAN co-op, building blocks, terrain modification, vehicles, farming, cooking, weather and day/night.

Patterns worth adapting:
- Offline single-player should remain the default reliable experience.
- World interactions, building and vehicle controls must work with touch.
- Graphics settings should scale visual quality to device performance.

Caution:
- Its LAN multiplayer is not a substitute for our planned internet co-op across different locations.

## Cross-game design conclusions

1. **Every system needs a loop:** discover -> prepare -> travel -> risk -> collect/solve -> return -> process -> unlock.
2. **Progression should be gated by capability:** tool tier, station, biome knowledge, vehicle upgrade, oxygen/depth rating, or boss reward.
3. **Survival conditions need counterplay:** warning, cause, treatment, recovery and persistence rules.
4. **World AI should use shared senses:** sight + line of sight, hearing + barriers, smell + wind; add memory and state transitions above those primitives.
5. **Base and vessel have different jobs:** base supports long-term production; vessel supports mobility and expedition readiness.
6. **Co-op should make work smoother:** shared storage/progression, clear interaction ownership, no forced classes, reliable critical transactions.
7. **Mobile usability is a design constraint:** large touch targets, context actions, minimal modal depth, short feedback, adjustable camera and performance presets.
8. **Avoid grind without decisions:** gathering must offer tool choice, risk, route planning, scarcity or a meaningful processing step.
9. **Do not implement every reference feature:** prioritize the core island survival loop and complete Map 1 before adding settlement, advanced underwater simulation or broad sandbox systems.

## Mapping to our current architecture

| Gameplay concern | Existing module / intended home |
|---|---|
| Player movement and action input | `src/systems/movement.js`, `src/ui/mobileControls.js` |
| Inventory and item rules | `src/systems/inventory.js` |
| Crafting and recipes | `src/systems/crafting.js` |
| Building placement and storage | `src/systems/building.js` |
| Vessel physics and progression | `src/systems/vehicles.js` |
| Landmark discovery and rewards | `src/systems/exploration.js` |
| Animal perception primitives | `src/systems/senses.js` |
| Future animal entities/AI | new `src/entities/animals.js` and/or `src/systems/animalAI.js` after inspecting contracts |
| World generation | `src/world/islandGen.js` |
| Rendering only | `src/engine/renderer.js` |
| Save/load and migrations | `src/systems/save.js` |
| UI presentation | `src/main.js`, `src/ui/` |

Keep simulation rules out of `renderer.js`; renderer visualizes state but must not decide gameplay outcomes.

## Prioritized implementation guidance

### Current: M3.1 animal AI
- Implement deterministic animal entities with stable IDs and seed-based spawn placement.
- Start with 2–3 species roles: passive grazer/prey, small skittish animal, territorial predator.
- Use AI states: idle, wander, graze/forage, alert, flee, investigate, stalk, chase, attack, return.
- Perception uses `senses.js`; movement uses existing world collision/terrain constraints.
- Update AI at a bounded lower frequency than rendering; interpolate visuals.
- Add tests for deterministic spawning, perception transitions, flee/chase, obstacles, despawn/respawn policy and save behavior.
- Do not add animal combat/loot before basic movement and behavior are stable.

### After animal AI
1. Hunting/harvesting and food processing loop.
2. Fishing and improved traps.
3. Crop growth and water requirements.
4. Environmental injury, poison, temperature and wetness.
5. Tier 1 vessel utilities and Tier 2 material prerequisites.
6. Underwater diving and depth preparation.
7. Colonist helpers and task assignments.
8. PeerJS/WebRTC co-op only after stable single-player simulation.

## Research limitations

This is a focused first-pass study of official game pages/store descriptions and a systems guide, not a complete reverse-engineering of every game's internal code. Public descriptions confirm feature presence but do not reveal exact formulas, AI implementation, balance values or architecture. Those details must be validated through gameplay observation and targeted documentation before copying any specific mechanic.

## Source index

- Project Zomboid: https://store.steampowered.com/app/108600/ProjectZomboid/
- Raft: https://store.steampowered.com/app/648800/
- Subnautica: https://store.steampowered.com/app/264710/
- Don't Starve Together: https://dontstarvetogether.org/
- Stranded Deep: https://store.steampowered.com/app/313120/
- The Survivalists: https://www.team17.com/games/the-survivalists-2
- Valheim: https://valheim.com/faq/
- DYSMANTLE: https://store.steampowered.com/app/846770/DYSMANTLE/
- DYSMANTLE developer press kit: https://presskit.10tons.com/sheet.php?p=dysmantle
- Last Day on Earth: https://play.google.com/store/apps/details?id=zombie.survival.craft.z
- X Survive: https://play.google.com/store/apps/details?id=com.freesquaregames.xsurvive
