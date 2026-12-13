# Development roadmap

This file is the source of truth for project progress. Only mark work complete after implementation and verification. Do not mark proposals as implemented.

## Project status
- [x] GitHub repository created.
- [x] Initial README commit verified.
- [ ] Engine and technical prototype selected and verified.
- [ ] No game implementation completed yet.

## Milestones

### 1. Foundations
- [ ] Confirm engine and Android-compatible rendering approach.
- [ ] Create project structure and coding conventions.
- [ ] Verify editor workflow on the available Android tablet.
- [ ] Build a minimal 3D test scene and measure performance on both phones.

### 2. Online co-op and shared-world foundation
- [ ] Connect two Android devices over the internet.
- [ ] Synchronize both first-person players.
- [ ] Establish shared world ownership and equal permissions.
- [ ] Implement reliable shared save/resume and disconnect recovery.
- [ ] Test host handoff and recovery from interrupted sessions.

### 3. Player and core survival
- [ ] First-person movement and interaction.
- [ ] Gathering, inventory and basic tools.
- [ ] Hunger, thirst and health with balanced depletion and clear warnings.
- [ ] Cooperative helping and recovery.

### 4. First island and environment
- [ ] Build the first tropical island: beach, jungle, coast and terrain.
- [ ] Add optimized vegetation, wildlife, weather and day/night.
- [ ] Add initial natural resources and safe exploration areas.
- [ ] Profile performance on both Android phones.

### 5. Building, crafting and restoration
- [ ] Freeform construction for the shared base.
- [ ] Natural-material building tier.
- [ ] Workstations, storage, tools and crafting.
- [ ] Repair and expand abandoned technological facilities.
- [ ] Ensure both players have equal building and management permissions.

### 6. Boats, sea and diving
- [ ] Shared rowboat with steering, repair, upgrades and cargo.
- [ ] Boat progression toward a motorboat.
- [ ] Fishing and marine life.
- [ ] Basic shallow-water diving.
- [ ] Advanced diving equipment and underwater expeditions.

### 7. Procedural archipelago
- [ ] Generate a medium-sized archipelago of approximately 10–15 islands.
- [ ] Place resources, landmarks, wildlife and points of interest consistently.
- [ ] Persist generated world state so both players see the same world.
- [ ] Add later areas unlocked through exploration and technology.

### 8. Research, technology and automation
- [ ] Shared research progression.
- [ ] Natural skill improvement through repeated activities.
- [ ] Generators, electricity and technological workstations.
- [ ] Gradual introduction of machines and small automated production lines.
- [ ] Advanced construction materials and restored research facilities.

### 9. Story and world expansion
- [ ] Gradually reveal the shipwreck and sea-event mystery.
- [ ] Add abandoned laboratories, ruins and research sites.
- [ ] Add new regions, resources, creatures and technologies.
- [ ] Keep the main survival experience open-ended and non-linear.

### 10. Optimization and release
- [ ] Test on both target Android phones.
- [ ] Fix multiplayer, save/load, gameplay and UI defects.
- [ ] Optimize CPU, GPU, memory, networking and battery use.
- [ ] Verify backups and recovery.
- [ ] Prepare Android build and release checklist.

## Required development cycle
For each feature: plan → implement → test on both devices → fix → capture evidence when useful → update this plan → commit directly to main unless a different workflow is explicitly agreed.

## Rules
- Multiplayer and shared-world persistence are foundational; do not postpone them until the end.
- No feature is complete merely because code was written; it must be tested.
- Record significant decisions in `docs/GAME_DESIGN.md` or `docs/TECHNICAL_DECISIONS.md`.
- Keep this plan concise and current.