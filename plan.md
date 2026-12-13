# Development roadmap

This file is the source of truth for project progress and confirmed design decisions. Only mark work complete after implementation and verification. Proposals and design choices are not implemented features.

## Project status

### Explicit user approval recorded (2026-12-13)
The user explicitly approved the complete game-design proposal and the presented provisional technical architecture, including the disclosed assumptions, open decisions and limitations. The user also authorized preparation/installation of necessary development tooling and starting development. This approval clears P3 and authorizes P4. It does not convert proposed or unverified technical details into verified facts, does not approve paid services, and does not authorize claiming physical-device tests before evidence exists.
## Master execution register and tester-only operating contract (2026-12-13)

**This section controls the entire project.** Every conversation, task, implementation, test, release decision and status report must follow this register and the detailed rules below. The rest of this file contains the game specification and technical detail; it must not be used to bypass a gate or invent a new task order.

### Non-negotiable roles
- **Assistant = technical lead and implementation owner:** maintain this plan, research and validate the architecture, design systems, write and review code when authorized, create automated tests, run available checks, diagnose defects, fix regressions, maintain CI/build/release workflows, document evidence and choose the next dependency-safe task.
- **User = primary hands-on tester and product approver:** install/run builds only when asked at a defined test gate, test on the two Android phones, report observations or provide screenshots/logs, judge whether the result matches the agreed game design, and explicitly approve the complete design/architecture and later release acceptance.
- The user is not expected to program, inspect source code, install development dependencies, maintain GitHub Actions, diagnose technical logs or invent the technical task order. Ask the user only for physical-device actions, subjective product acceptance or an unresolved game decision that genuinely requires their choice.
- The assistant cannot claim to have physically tested either phone unless an actual connected test workflow supplies evidence. If user-side testing is required, provide a short exact test procedure and record the user's result.
- The assistant owns keeping the project moving without repeatedly asking the user what to do next. When the user says "continue", take the next eligible task from this register and its dependency order.

### Status meanings — mandatory everywhere
- `[x]` **Completed with evidence:** the exact acceptance criteria passed and evidence is recorded. For design work, the documented artifact was actually written and consistency-checked; it is not implementation proof.
- `[ ]` **Not complete:** not started, partially done, blocked, unverified or awaiting evidence. Never check it just because a proposal or intention exists.
- **PROPOSED** means a technical approach is documented but not selected/approved.
- **APPROVED** means the user explicitly approved the decision; this still does not mean implemented or tested.
- **IMPLEMENTED** means code/configuration exists in the repository; this still does not mean tested or accepted.
- **VERIFIED** means the required automated checks and/or device tests passed with recorded evidence.
- **ACCEPTED** means the user accepted the observable result at the defined acceptance gate.
- A task is complete only when all its acceptance criteria are met. If one subcriterion fails or lacks evidence, keep the parent task open and list the remaining subtask.
- Every checked item must point to a commit, source/version, test command/output, device/build, artifact or explicit user acceptance note. Do not use vague evidence such as "looks good" without identifying what was checked.

### Current phase dashboard
- [x] **P0 — Project foundation and continuity rules documented.** Evidence: repository `nosayy/Island-Survival-Coop`, `plan.md` on `main`, prior project commits and this operating contract.
- [ ] **P1 — Complete and reconcile game design.** The user approved the presented design baseline on 2026-12-13. Consistency reconciliation, remaining content details and feature-to-test traceability remain unfinished; approval does not mark those authoring tasks complete.
- [ ] **P2 — Complete and validate technical architecture.** The user approved the presented provisional architecture and its stated limitations on 2026-12-13. Provider, platform compatibility, formal schemas, measured budgets, security, runtime and recovery details remain open for validation.
- [x] **P3 — User approval gate.** The user explicitly approved the complete presented game-design baseline and provisional technical architecture, including the disclosed open items and limitations, on 2026-12-13. Evidence: explicit approval in the conversation. This authorizes P4 preparation; it does not prove technical compatibility, free-tier suitability or runtime correctness.
- [ ] **P4 — Toolchain and CI foundation.** Only after P3: install/pin dependencies, configure CI and prove clean reproducible Android builds. User is not asked to install development tooling manually unless a device install/test is required.
- [ ] **P5 — Playable core, then two-device vertical slice.** First build and verify a fun, controllable single-device island prototype (coordinate system, island, player, touch/keyboard movement, camera, collision and one interaction). Only after that core works, add private accounts/invites, shared session, authoritative sync, persistence and reconnect.
- [ ] **P6 — Full gameplay implementation.** After the playable core and two-device vertical slice: implement survival, gathering/inventory, construction, crafting, ecology, exploration and progression one independently testable task at a time.
- [ ] **P7 — Integration, optimization and release candidate.** All features integrated; automated, multiplayer, persistence, security, performance and two-device regression tests pass.
- [ ] **P8 — User acceptance and release.** User completes the agreed playthrough/acceptance checklist on both phones; release artifacts and recovery/rollback instructions are verified.

### Master task register
The IDs below are the canonical top-level work items. Detailed checklists elsewhere in this plan are acceptance subcriteria and technical notes, not separate competing roadmaps. A parent ID remains open until its subcriteria are complete.

#### P0 — Foundation and process
- [x] P0.1 Create the private GitHub repository and primary `main` branch. Evidence: repository and initial commits.
- [x] P0.2 Establish `plan.md` as the single source of truth and direct-to-`main` documentation workflow. Evidence: operating rules and repository history.
- [x] P0.3 Record the two Android test devices and user role as primary tester. Evidence: confirmed device information and this contract.
- [x] P0.4 Establish no-code/no-install/no-deploy gate until complete design and technical approval. Evidence: repeated gate in project status and audit.
- [x] P0.5 Establish evidence-based statuses, one-task workflow, regression rules and cross-chat continuation. Evidence: this master register.

#### P1 — Complete game design
- [x] P1.1 Record the core game concept, genre pillars, open-ended mystery and co-op direction.
- [x] P1.2 Record player roles, equal shared-world rights, private two-player play and shared-base direction.
- [x] P1.3 Record survival, needs, health, fatigue, injury and recovery feature direction.
- [x] P1.4 Record gathering, inventory, equipment, durability, crafting and production feature direction.
- [x] P1.5 Record freeform construction, shared storage, base facilities and automation progression direction.
- [x] P1.6 Record islands, biomes, procedural/authored world mix, exploration, boats and diving direction.
- [x] P1.7 Record wildlife, ecology, hunting, fishing, farming, food and environmental hazards direction.
- [x] P1.8 Record story, discoveries, research, skills, rewards and long-term progression direction.
- [x] P1.9 Record isometric camera, controls, Android-first UI and visual/performance direction.
- [ ] P1.10 Reconcile every confirmed gameplay decision against open questions, milestone summaries and technical proposals; remove contradictions and stale questions.
- [ ] P1.11 Complete remaining content-level details that materially affect architecture or player experience (world opening, island distribution/travel pacing, survival tuning principles, time/weather rules, offline plant-growth exception, death/revive edge cases, progression gates and endgame loop).
- [ ] P1.12 Produce one readable consolidated game-design specification and trace every feature to an implementation/test ID.
- [x] P1.13 User explicitly approved the presented complete game-design baseline on 2026-12-13. Evidence: explicit user message “všetko máš schválené”. Remaining P1.10–P1.12 documentation/detail work is refinement, not a reason to reinterpret approval as withheld.

#### P2 — Complete technical architecture
- [x] P2.1 Record provisional client/server module boundaries.
- [x] P2.2 Draft authoritative state ownership and replication principles.
- [x] P2.3 Draft world coordinates, stable IDs, deterministic generation and chunk-streaming principles.
- [x] P2.4 Draft movement, collision, camera and input principles.
- [x] P2.5 Draft domain data model and entity catalogue.
- [x] P2.6 Draft multiplayer message protocol, reliability, synchronization and reconnect principles.
- [x] P2.7 Draft logical database, transaction, checkpoint and backup principles.
- [x] P2.8 Draft server runtime lifecycle, simulation tiers, command pipeline and pause/resume principles.
- [x] P2.9 Draft construction, inventory/crafting, survival/medical and wildlife system architecture.
- [ ] P2.10 Complete entity lifecycle, ownership, replication, region activation/deactivation and persistence contracts for every gameplay system.
- [ ] P2.11 Complete time/weather/ecology/production simulation contract, including exact pause semantics and any explicitly approved bounded offline catch-up.
- [ ] P2.12 Complete formal field-level schemas, constraints, indexes, storage mappings and migration/compatibility contracts.
- [ ] P2.13 Complete authentication, account recovery, invitations, authorization, privacy, threat model and abuse/rate-limit design.
- [ ] P2.14 Select and verify hosting/session/database/backup providers against current free-tier quotas, realistic workload, exportability, outage behavior and cost ceilings.
- [ ] P2.15 Select and prove renderer/Android stack on representative isometric, freeform-building and two-player scenes; verify both phones' Android/WebView baseline.
- [ ] P2.16 Complete asset pipeline, formats, licensing/provenance, loading, compression and memory budgets.
- [ ] P2.17 Complete observability, diagnostics, crash reporting and user-consented bug-report workflow.
- [ ] P2.18 Define measurable FPS/frame-time, memory, CPU/GPU, thermal, battery, network, storage, server CPU, bandwidth, world-scale and CI budgets with safety margins.
- [ ] P2.19 Complete architecture diagrams, data-flow, API/message contracts, dependency rules and failure-mode review.
- [ ] P2.20 Complete test strategy: exact tools/versions, test matrix, deterministic fixtures, acceptance thresholds, automation feasibility from tablet-only workflow and manual device fallback.
- [ ] P2.21 Reconcile the entire technical plan, resolve contradictions and record all remaining limitations.
- [x] P2.22 User explicitly approved the presented provisional technical architecture, assumptions, cost intent and disclosed limitations on 2026-12-13. Evidence: explicit user message “všetko máš schválené”. This is approval of the proposal, not proof that provider limits, compatibility or costs have been experimentally validated.

#### P3 — Approval gate
- [x] P3.1 Game-design baseline approved by the user on 2026-12-13. Evidence: explicit approval after presentation of the complete proposal.
- [x] P3.2 Provisional technical architecture, cost intent and disclosed limitations approved by the user on 2026-12-13. Evidence: explicit approval after presentation of the complete proposal. Validation tasks remain open and must not be represented as completed.
- [x] P3.3 User explicitly authorized dependency/toolchain preparation and the start of development on 2026-12-13. Evidence: “oka možeš začať si inštalovať potrebne veci” followed by “všetko máš schválené”.
- **Gate passed:** P4 may begin. Install/configure only versions whose compatibility and current terms have been checked. No paid services, paid assets or subscriptions without separate explicit approval. Do not claim local tablet installation; the assistant can prepare repository/CI build tooling, while the user performs physical-device installation when P4.6 is reached.

#### P4 — Toolchain, repository and CI foundation
- [ ] P4.1 Pin exact runtime, package manager, framework, Android/JDK/SDK/Gradle and build-action versions from verified compatibility.
- [ ] P4.2 Create clean modular project structure and enforce dependency boundaries.
- [ ] P4.3 Configure and verify formatting, lint, strict type-checking, unit tests and browser smoke tests on the selected Node.js 24.24.0 / npm 11.21.3 baseline. Historical evidence: run `49146817662` passed these checks on Node 26.15.0; this does not complete the Node 24 acceptance requirement. Child tasks P4.3.1–P4.3.9 define the required checks.
- [ ] P4.4 Configure secure GitHub Actions with least privilege, secret handling, dependency checks and bounded artifact retention.
- [ ] P4.5 Prove clean checkout → install from lockfile → all checks → reproducible Android debug build.
- [ ] P4.6 Install the debug build on both phones and record startup, orientation, safe-area, input and basic performance smoke-test evidence.

#### P5 — Two-device vertical slice
- [ ] P5.0 Implement the single-device playable core prototype before multiplayer: isometric world coordinates, one island, controllable player, touch/keyboard input, camera, collision and a basic interaction.
- [ ] P5.1 Implement independent accounts/session authentication and private invitation for exactly two members.
- [ ] P5.2 Implement exclusive authoritative world session and either-member launch/resume.
- [ ] P5.3 Synchronize both player positions with prediction/interpolation and measured network behavior.
- [ ] P5.4 Implement one representative shared interaction/mutation with conflict handling and idempotent result.
- [ ] P5.5 Persist the mutation and player/world state; prove checkpoint and restore.
- [ ] P5.6 Disconnect one phone, continue on the other, reconnect and verify convergence.
- [ ] P5.7 Leave from both phones, verify save and pause, then independently resume from either phone.
- [ ] P5.8 Pass automated and real two-device acceptance tests before full production implementation.

#### P6 — Full game implementation
- [ ] P6.1 Platform foundation: app lifecycle, account/session, input abstraction, UI shell, diagnostics and settings.
- [ ] P6.2 World foundation: deterministic archipelago, terrain, islands, chunks, streaming, collision and navigation.
- [ ] P6.3 Player foundation: characters, movement, animation, interaction and cooperative states.
- [ ] P6.4 Survival foundation: needs, fatigue, health, injuries, treatment, death, revive and recovery.
- [ ] P6.5 Resources and items: gathering, mining, salvage, item definitions, inventory, equipment, cargo and durability.
- [ ] P6.6 Shared construction: freeform placement, foundations, structural stability, building pieces, repair, salvage and permissions.
- [ ] P6.7 Crafting and production: recipes, stations, queues, shared storage, power and automation progression.
- [ ] P6.8 Environment: day/night, climate, weather, seasons, hazards, vegetation and offline-pause behavior.
- [ ] P6.9 Wildlife and ecology: habitats, AI tiers, population, reproduction, hunting, fishing, traps and livestock.
- [ ] P6.10 Food and farming: gathering, crops, soil, irrigation, livestock, cooking, preservation and storage conditions.
- [ ] P6.11 Exploration: map/discovery, landmarks, ruins, wrecks, caves, diving, underwater life and rewards.
- [ ] P6.12 Boats and travel: rowboat, progression, cargo, repair, navigation, diving support and co-op operation.
- [ ] P6.13 Progression: skills, research, technology, unlock dependencies and long-term goals.
- [ ] P6.14 Story: shared journal, clues, labs, mystery milestones, secrets and open-ended post-revelation play.
- [ ] P6.15 UI/UX and accessibility: all menus, HUD, inventory, building, map, research, controls, settings, localization and safe-area behavior.
- [ ] P6.16 Visual/audio content: consistent art direction, assets, animations, effects, sound and optimization.
- [ ] P6.17 Integrate and regression-test every subsystem with multiplayer, persistence and save compatibility.

#### P7 — Hardening and release candidate
- [ ] P7.1 Full automated unit, integration, UI, backend, multiplayer, persistence, migration, security and deterministic-world suite passes.
- [ ] P7.2 Both-phone functional regression suite passes on clean release-candidate build.
- [ ] P7.3 Network stress: latency, jitter, packet loss, reconnect, simultaneous actions and server restart pass acceptance thresholds.
- [ ] P7.4 Persistence stress: interrupted saves, corrupt checkpoint, backup restore, migration and stale-client recovery pass.
- [ ] P7.5 Performance: sustained sessions, thermal/battery, memory, frame-time and world/entity stress budgets pass on both devices.
- [ ] P7.6 Security/privacy review and secret/dependency checks pass.
- [ ] P7.7 Full start-to-end game playthrough and open-ended continuation checks pass; all release-blocking defects fixed.
- [ ] P7.8 Release build, versioning, backup/rollback, installation and recovery instructions verified.

#### P8 — User acceptance and release
- [ ] P8.1 User tests the agreed end-to-end playthrough on both Android phones and records feedback.
- [ ] P8.2 All critical/high-severity issues found by the user are fixed and retested.
- [ ] P8.3 User explicitly accepts the release candidate.
- [ ] P8.4 Publish the approved release artifact and preserve source/build/test evidence and recovery instructions.

### Mandatory execution loop for every task
1. Fetch and read the complete latest `plan.md` from `main`; if output is truncated, fetch all remaining line ranges before acting.
2. Read the master dashboard, relevant game-design decisions, technical contracts, acceptance criteria, blockers and last next action.
3. Choose the first eligible unchecked task in dependency order. Do not skip a failed prerequisite or start parallel work that obscures evidence.
4. Before work, identify the task ID, scope, dependencies, acceptance criteria, risk and exact tests/evidence required.
5. Research current external specifications when freshness or provider limits materially affect the decision; cite official/current sources in the plan.
6. Make one small complete change. For repository edits, fetch the latest file SHA immediately before update, preserve all content, commit directly to `main`, then fetch again and verify the saved result.
7. Run the required checks available in the current phase. During design-only phase, validate document consistency and sources only; do not install or run implementation tests.
8. Record actual outcome, evidence, commit, remaining subitems, blockers and next eligible task in the master register and relevant detailed section.
9. Mark only the exact acceptance criteria that passed. If a test fails, keep the task open, record failure and fix it before moving to dependent work.
10. Give the user a concise report: what is truly complete, what remains, whether their physical test is needed, and the next planned task. Do not ask the user to choose the next technical task.

### Mandatory per-conversation startup and continuation
- Every new chat begins with a fresh full read of this plan on `main`; chat memory is only a navigation aid, never the source of truth.
- "Continue" means execute the next eligible task in the master register, not repeat a summary, restart the design questionnaire or ask what to do.
- If the next task needs no user decision, proceed autonomously.
- If a decision genuinely belongs to the user (gameplay preference, subjective acceptance, cost ceiling or approval gate), ask one concise question and pause only that dependent task. Continue unrelated design work only if it cannot create conflicting assumptions.
- Never ask the user to repeat a confirmed decision. If a detail is missing, search the plan and project history first.
- At every handoff, the last lines of the plan must identify current phase, current task ID, exact next action, blockers, user action needed (if any), and last verified commit.

### Definition of "fully functional"
The goal is a release candidate that meets the agreed feature specification and acceptance criteria, passes all required automated and two-device tests, has no known release-blocking defects, and has verified save/recovery, security, performance and release procedures. This is an evidence-based acceptance standard, **not a promise of zero bugs**. Any later defect is tracked, prioritized, fixed and regression-tested.

- [x] GitHub repository created.
- [x] Initial README commit verified.
- [ ] Complete the game design and technical plan before implementation.
- [ ] Engine and technical architecture selected and verified.
- [ ] No game implementation completed yet.


## Plan audit and single-source-of-truth rules (2026-12-13)

Audit scope: reviewed the complete 1,389-line plan on `main`. This is a documentation/consistency audit only; no code, dependencies, tests or infrastructure were installed or changed.

### Audit findings
- The plan already contained a mandatory conversation-start procedure, but it was buried far below the game design and did not clearly prescribe how to resume the design phase without repeating completed decisions.
- The same subjects appear at several levels: confirmed game direction, the decision checklist, milestone summaries and detailed technical proposals. These are not automatically errors, but they must not be treated as separate new decisions or repeated as new questions.
- A true repeated construction statement was found in the confirmed design and consolidated into one canonical statement.
- Multiplayer session rules had contradictory wording: the plan said both players had equal shared-world rights and reconnect, but also left independent world launch/continuation unresolved. The canonical game rule is now explicit: either member can independently launch/resume the shared world; if one remains online the session continues and the disconnected character is protected; when both leave, the world saves and pauses. The technical mechanism remains open.
- Farming checklist wording understated the already selected livestock/animal-husbandry direction. The checklist now reflects the selected feature while leaving content and balance details open.
- The plan previously marked broad topic decisions complete while leaving parameters open. From now on, a topic is considered decided at the gameplay-direction level only; unresolved numbers, recipes, content lists, balance and technical implementation remain separately open and must not cause the whole topic to be asked again.
- The exact-duplicate text scan found no other long, identical repeated bullet entries. Semantic overlap remains in the intentionally layered summaries and technical proposals; those should be cross-referenced rather than copied into new proposal sections.

### Canonical information hierarchy
1. **Confirmed game direction**: only decisions the user has explicitly selected. This is the canonical answer to what the game should contain and how it should feel.
2. **Remaining design questions / open details**: only decisions not yet made. Never ask again about a confirmed choice; ask only for a missing detail when it materially affects the design.
3. **Technical proposals**: explain possible implementation of confirmed gameplay. They are proposals until technically validated and approved; they do not override gameplay decisions.
4. **Milestones**: summarize delivery order only. They are not another place to redefine gameplay.
5. **Project status and next action**: report what is actually done, what is blocked and the single next task.

If two sections disagree, do not silently choose one. Treat it as a plan defect, compare it with the user's explicit decisions and the conversation history, then correct the plan with a dated audit note. If the intended decision cannot be established confidently, ask one focused clarification.

### Mandatory startup procedure for every new chat/window
Before giving project advice, asking a design question or changing files:
1. Fetch the latest `plan.md` from repository `nosayy/Island-Survival-Coop`, branch `main`. Read the entire file, fetching additional line ranges if output is truncated. Never rely on a remembered SHA or old chat summary.
2. Read the project status, confirmed game direction, open-decision register, latest technical proposals, project operating procedure and the last recorded next action.
3. Check recent commits/current repository state when a requested task involves implementation or repository changes. During the design-only phase, do not inspect or modify code unless needed to answer a specific architecture question.
4. Reconcile the current request with confirmed decisions. Do not ask the user to repeat a confirmed decision or present an already selected feature as a fresh proposal.
5. Continue from the recorded next action. Do not restart the questionnaire, invent a new roadmap, or jump to implementation.
6. If the user says only "continue", proceed with the next unresolved design/technical-planning task recorded here. Ask at most one concise question only when the next task genuinely cannot proceed without it.
7. Before a plan edit, fetch the latest file and SHA again, preserve the complete current content, make a minimal targeted change, update the file and commit directly to `main`.
8. Report only verified actions and commits. Clearly label decisions, proposals, assumptions, blockers and tested results.

### Rules for avoiding repeated work
- Maintain one canonical confirmed decision per subject in **Confirmed game direction**.
- Detailed technical sections may reference that decision and expand its implementation, but must not re-present it as a new choice.
- Do not create another "proposed system" section for a subject that already has a detailed proposal. Extend or correct the existing section instead.
- Keep one open-decision register. Remove a question only when the user has answered it; retain unresolved sub-details as concise bullets.
- Mark a broad subject as "gameplay direction decided" separately from "detailed design complete" and "technically validated".
- When a user corrects a detail, update the canonical decision and all directly conflicting references in the same documentation pass.
- Do not mark a feature implemented, tested or installed because it is designed or listed in a plan.
- During the current phase, no coding, package installation, CI setup or backend deployment is allowed until the complete game design and technical plan have been reviewed and explicitly approved by the user.

### Current phase and next action
- Current phase: **design and technical planning only**.
- Implementation, installation and deployment: **blocked pending the user's approval of the complete plan**.
- Next action: execute P1.10, the whole-plan consistency pass, using the master execution register above; then continue to P1.11/P2 tasks in dependency order. Do not ask the user to re-answer completed game-direction questions.
- After that pass, continue only with genuinely missing details and technical validation needed for a complete, feasible, cost-aware plan. Present the consolidated plan for approval before any implementation begins.

## Confirmed game direction

### Core experience
- Tropical 2.5D isometric survival co-op combining all four pillars:
  - Peaceful adventure: exploration, building a home base, gathering and relaxing.
  - Adventure and danger: expeditions, wilderness, unknown places and discoveries.
  - Survival and building: survival needs, crafting, shared base development and technology.
  - Mystery: abandoned laboratories, wrecks, strange installations and gradual revelation of the sea-event mystery.
- The experience should balance calm base-building with riskier expeditions; neither should dominate all play.
- Long-term player motivation is a combination of exploration, building, technological advancement, discovering rare items/resources and taking on new challenges; no single activity should be the only meaningful endgame loop.
- The world uses a hybrid living-world model: nature can develop over time (for example, plant regrowth, wildlife activity and environmental changes), but the entire world is not fully simulated while both players are away. Offline progression should be limited and performance-conscious; exact systems and timing remain to be designed.
- Climate and weather combine tropical seasonal cycles with regional variation by island and elevation. Different islands and altitude zones may have distinct conditions; the exact seasons, weather events and gameplay effects remain to be designed.
- Day and night use a realistic, smooth transition with gradual sunrise, daylight, sunset and nighttime lighting. Exact in-game cycle duration and gameplay effects remain to be designed.
- Night gameplay prioritizes player freedom: reduced visibility and some increased wildlife/activity risks can make expeditions more dangerous, but players are not forced to stay at the base. They decide whether to rest, prepare or explore at night; exact threats and balance remain to be designed.
- Lighting progression follows technological advancement: begin with fire-based and primitive light sources, then introduce portable lights, generators and electrical lighting, progressing toward advanced and automated lighting. Exact recipes, tiers and balance remain to be designed.
- Skipping the night requires mutual agreement: either player may propose sleeping through the night, but the other player must confirm. One player cannot force the time skip; if the proposal is declined or not confirmed, the night continues. Exact sleep interaction and edge cases remain to be designed.
- Death uses a challenging but recoverable penalty: the player loses most items they were carrying and may need to return to recover what was left behind. The shared base and shared research/technology progression are preserved and are not lost on death. Exact recovery, respawn and item-loss rules remain to be designed.
- A downed player can be revived by the other player if the teammate reaches them within a limited time window. The exact rescue timer, revival action/cost and outcome if the timer expires remain to be designed.
- If the teammate does not revive the downed player before the rescue window expires, an automatic emergency rescue returns that player safely to play, with a greater loss of carried equipment/items than a successful teammate rescue. The shared base and shared research remain protected. Exact loss amounts and return location remain to be designed.
- The narrative is intended to be open-ended rather than ending the entire game at one fixed final chapter. Players should be able to continue living, building, exploring and progressing together after major story revelations.
- After the major mystery is revealed, long-term play should combine new expeditions, newly accessible islands/regions, further technologies and ambitious shared construction projects. The specific content and cadence remain to be designed.

### Wildlife, hunting and food
- The archipelago combines common realistic tropical wildlife, rare species to discover and a limited number of mysterious creatures connected to the abandoned technological sites and the sea-event mystery.
- The overall world and creature presentation should remain grounded and believable rather than shifting into a fantasy setting.
- Wildlife AI uses tiered complexity for Android performance: common animals use optimized simpler behavior, while rare and dangerous species receive more advanced behaviors. Nearby creatures can be simulated in greater detail and distant wildlife should use lightweight or inactive representations where appropriate.
- The ecosystem should be simulated in a complete but Android-optimized way: animals reproduce, have offspring and populations can decline if players hunt excessively. Exact species, reproduction rates, migration, population recovery and ecological balance remain to be designed.
- Wildlife resource systems include hunting, fishing and traps, with animal-derived materials such as meat, hides and bones used for survival, cooking and crafting. Exact methods, species rules and yields remain to be designed.
- Hunting equipment progresses from primitive spears, bows and simple traps toward more advanced hunting tools and technology. Exact equipment tiers, recipes and balance remain to be designed.
- Food and useful plants can be gathered from the natural environment, while players can also establish and gradually expand their own gardens and farms. Exact crops, growing seasons, farming mechanics and progression remain to be designed.
- Cooking is a complete progression system: recipes and ingredient combinations, food preparation and preservation (such as drying, smoking, baking and storing), advancing from campfires and primitive methods to a modern kitchen. Exact recipes, stations, spoilage rules and progression remain to be designed.

### Water and hydration
- Drinking water uses a complete progression system: realistic water collection and treatment, from primitive methods to modern equipment and automation.
- Exact natural water sources, contamination risks, purification methods, storage capacity, water infrastructure and technological tiers remain to be designed.

### Fatigue and rest
- A simple fatigue system: characters need to sleep occasionally; if they stay awake too long, their stamina decreases.
- Exact fatigue accumulation, stamina penalties, sleep duration and recovery rules remain to be designed.

### Health, injuries and illness
- A realistic but forgiving health system includes wounds, fractures, infections, poisoning and tropical diseases.
- These conditions should be treatable with resources and methods players can obtain or develop in the game; the system should create meaningful survival choices without becoming an overly punishing medical simulator.
- Exact symptoms, severity, treatment recipes, recovery times and medical technology progression remain to be designed.

### Inventory, equipment and cargo
- The game uses an advanced inventory and carrying system with different baggage types, item dimensions and weight.
- Character equipment and clothing affect carrying options and capacity; backpacks and other gear provide distinct storage functions.
- Boat cargo is managed separately from personal carrying capacity, allowing players to plan and distribute supplies for expeditions.
- Exact inventory layout, item dimensions, weight limits, backpack types, equipment slots and boat cargo rules remain to be designed.

### Item durability and repairs
- Tools and equipment gradually wear down through use.
- Worn or damaged tools can be repaired rather than always having to be replaced.
- Exact durability rates, repair materials, repair stations and item categories affected remain to be designed.

### Construction and building placement
- Building uses freeform placement rather than a mandatory fixed grid: players can position and rotate individual pieces such as foundations, floors, walls, windows, doors, roofs and stairs. Optional snapping may assist alignment without removing placement freedom.
- Foundations and floors can adapt to uneven terrain and slopes where practical, allowing construction on naturally varied ground.
- Building materials progress technologically from natural materials such as wood and stone through metal and concrete to advanced materials.
- Players can also recover and recycle useful materials by dismantling shipwrecks, ruins and abandoned facilities.
- Structural stability matters: buildings require suitable foundations and supports to remain standing.
- Incorrectly built or inadequately supported sections can become damaged or collapse.
- Players can reinforce structures later using stronger construction materials.
- Exact material tiers, recovery yields and processing steps remain to be designed.

### Shared base facilities
- The shared base can include living quarters with beds and rest areas.
- A kitchen and dedicated food storage support cooking and food management.
- Workshops and workstations support crafting and production.
- Warehouses, shelves and organized storage support sorting and managing resources.
- A dedicated electrical area can house generators and power distribution.
- Laboratories and research equipment support shared technological progression.
- Farming areas include gardens and greenhouses.
- A garage, dock and boat repair workshop support shared vessel maintenance.
- Decoration, lighting and furniture allow players to furnish and personalize the base.
- Defensive structures and security systems can protect the shared base.
- Exact room requirements, facility functions, upgrade tiers and power/utility dependencies remain to be designed.

### Shared storage and resource management
- Both players have equal access to all shared storage and its contents.
- Storage is divided into specialized categories or containers, such as wood, stone, food and metals.
- Each storage container has a limited capacity.
- The system can automatically sort items into suitable categories.
- Players can name and label storage containers and create their own categories.
- Players can manually carry items from storage into their personal inventory or directly to a workstation when needed.
- Personal use requires players to manually move items from storage into their own inventory.
- Production workstations can automatically draw required materials from connected shared storage without players manually carrying each ingredient to the machine.
- Exact storage sizes, sorting rules, permissions and production access rules remain to be designed.

### Grafika a výkon na Androide
- Hráči si môžu vybrať nízku, strednú alebo vysokú kvalitu grafiky.
- Prostredie a objekty v blízkosti hráča budú detailnejšie; vzdialené objekty budú vykresľované jednoduchšie.
- Hra bude mať plynulé animácie postáv, zvierat, vody, rastlín a strojov.
- Hráč si môže upraviť vzdialenosť vykresľovania objektov.
- Optimalizácia bude zohľadňovať spotrebu batérie a zahrievanie zariadenia.
- Snímková frekvencia bude stabilná a jej limit bude možné nastaviť.
- Grafika sa bude vedieť automaticky prispôsobiť výkonu zariadenia.
- Celá hra bude používať jednotný realisticky štylizovaný 2.5D izometrický vzhľad.
- Náročné grafické efekty bude možné vypnúť, ak zariadenie nestíha.
- Približovanie a otáčanie kamery musí zostať plynulé bez trhania.
- Konkrétne FPS ciele, minimálne podporované zariadenia a grafické profily budú určené v technickom plánovaní a testovaní.

### Herné rozhranie a ovládanie
- Na dotykových zariadeniach sa postava ovláda virtuálnym joystickom.
- Samostatné tlačidlá slúžia na interakciu, zbieranie a používanie predmetov.
- Kontextové tlačidlá sa menia podľa situácie a dostupných akcií.
- Inventár umožňuje prehľadnú správu a presúvanie predmetov.
- Hráči si môžu prispôsobiť rozloženie a veľkosť ovládacích prvkov.
- Na tabletoch je podporovaná klávesnica a myš.
- Možno upraviť citlivosť kamery a ovládania.
- Počas hrania zostáva rozhranie minimalistické; podrobné informácie sa zobrazujú v samostatných menu.
- Stavanie má samostatný režim a ovládanie oddelené od bežného pohybu.
- Hra je určená na hranie v orientácii na šírku.
- Samostatné tlačidlo rýchleho prístupu a samostatné obrazovky výroby, výskumu, mapy a správy základne neboli v tejto otázke vybrané ako samostatné požiadavky; ich konkrétne umiestnenie a správanie sa doladia pri návrhu UI.
- Presné rozloženie HUD, veľkosť tlačidiel, gestá, prístupnosť a mapovanie kláves zostávajú na neskoršie doladenie.

### Ukladanie sveta a ochrana postupu
- Spoločný svet sa automaticky ukladá v pravidelných intervaloch.
- Pri bezpečnom odchode hráča z hry sa uloží aktuálny stav.
- Hráči môžu ručne vytvoriť zálohu pred veľkou expedíciou alebo prestavbou základne.
- Ukladanie musí chrániť pred tým, aby súbežné zmeny oboch hráčov navzájom prepísali ich postup.
- Systém kontroluje integritu uložených dát a dokáže odhaliť poškodenie.
- Po páde hry alebo výpadku internetu sa svet obnoví z posledného bezpečného uloženia.
- Spoločné uloženie je nezávislé od konkrétneho telefónu; svet nesmie byť viazaný iba na jedno zariadenie.
- Presná frekvencia automatického ukladania, počet a uchovávanie záloh, synchronizačné transakcie a technológia vzdialeného uloženia sa určia v technickom plánovaní.

### Online multiplayer a spoločný svet
- Svet je súkromný a prístupný iba týmto dvom hráčom; cudzí hráči sa doň nepripájajú.
- Hráči sa pozývajú do sveta cez herný zoznam priateľov alebo pomocou kódu.
- Pri výpadku internetu sa môže odpojený hráč po obnovení pripojenia vrátiť do spoločného sveta.
- Keď odídu obaja hráči, svet sa uloží a pozastaví; neprebieha v ňom trvalá simulácia počas neprítomnosti.
- Obaja hráči majú rovnaké vlastnícke, stavebné a správcovské práva.
- Zmeny sveta a hráčsky pokrok sa priebežne synchronizujú, aby obaja videli rovnaký stav sveta.
- Systém umožní obnoviť poslednú uloženú verziu pri chybe alebo poškodení sveta.
- Obaja hráči majú vedieť samostatne spustiť alebo obnoviť spoločný svet. Ak jeden zostane online, svet pokračuje; odpojená postava musí byť bezpečne chránená a druhý hráč sa môže neskôr znovu pripojiť. Keď odídu obaja, svet sa uloží a pozastaví. Konkrétne technické pravidlá relácie a ochrany odpojenej postavy zostávajú otvorené.
- Pozvánky, autentifikácia, reconnect, synchronizačný protokol, zálohovanie a riešenie konfliktov zostávajú predmetom technického plánovania.

### Zručnosti a technologický výskum
- Každá činnosť má vlastnú zručnosť, napríklad ťažba, lov, rybolov, stavanie a varenie.
- Zručnosti sa zlepšujú prirodzene používaním príslušnej činnosti.
- Vyššia úroveň zručnosti umožňuje efektívnejšiu prácu a sprístupňuje nové možnosti.
- Technológie sa odomykajú prostredníctvom spoločného výskumného stromu.
- Výskum vyžaduje získavanie dát, vzoriek, plánov a špeciálnych surovín.
- Výskum prebieha v laboratóriu pomocou výskumných zariadení.
- Technologický postup vedie od primitívnych nástrojov až po pokročilú techniku.
- Obaja hráči zdieľajú všetky odomknuté technológie a spoločný výskumný pokrok.
- Niektoré technológie vyžadujú objavenie konkrétnych miest alebo zariadení.
- Hráči sa môžu špecializovať na určité oblasti, ale špecializácia neobmedzuje možnosti druhého hráča.
- Presné kategórie zručností, úrovne, rýchlosť rastu a štruktúra výskumného stromu zostávajú na neskoršie doladenie.

### Príbeh a jeho odhaľovanie
- Obaja hráči majú spoločný denník, do ktorého sa automaticky zapisujú objavy a dôležité udalosti.
- Príbeh sa odhaľuje prostredníctvom dokumentov, listov, nahrávok a ďalších záznamov nájdených vo svete.
- Dôležité príbehové míľniky sa viažu na objavovanie významných miest a technológií.
- Príbeh sa rozvíja aj cez prostredie, udalosti a zvláštne javy, nie iba cez textové záznamy.
- Niektoré tajomstvá vyžadujú spoločný prieskum alebo spoluprácu oboch hráčov.
- Obaja hráči zdieľajú rovnaký príbehový postup a všetky objavy.
- Hráči môžu odhaľovať príbeh vlastným tempom, bez časového tlaku a povinného poradia.
- Dobrovoľné príbehové úlohy neboli v tejto otázke vybrané ako samostatný systém.
- Presná štruktúra denníka, míľnikov, záznamov a podmienok odhalenia zostáva na neskoršie doladenie.

### Odmeny za prieskum
- Prieskum môže odhaliť skryté poklady, vzácne predmety a staré zásoby.
- Záznamy, dokumenty a ďalšie stopy postupne odhaľujú príbeh a tajomstvo udalosti na mori.
- Ostrovy, jaskyne, vraky a ruiny ukrývajú vzácne suroviny a materiály na výrobu.
- Hráči môžu objavovať nové technológie, výrobné plány a výskumné dáta.
- Svet obsahuje tajné miesta, skryté jaskyne a podzemné priestory.
- Expedície môžu priniesť unikátne zvieratá, rastliny a biologické vzorky.
- Opustené budovy a zariadenia možno nájsť, opraviť a znovu využívať.
- Prieskum a technologický postup môžu sprístupniť nové ostrovy a oblasti.
- Odmenami môžu byť aj vzácne dekorácie, oblečenie a vybavenie.
- Nebezpečnejšie expedície môžu ponúkať hodnotnejšie odmeny.
- Presné odmeny, ich vzácnosť, umiestnenie a podmienky získania zostávajú na neskoršie doladenie.

### Potápanie a podmorský svet
- Hráči môžu začať so základným potápaním bez špeciálnej výstroje v plytkých vodách.
- Potápačské obleky a kyslíkové fľaše sa postupne odomykajú a umožňujú dlhšie a náročnejšie ponory.
- Podmorský svet obsahuje jaskyne, vraky lodí a zatopené ruiny.
- Hlboké morské oblasti sú dostupné až po získaní pokročilej technológie a vhodnej výstroje.
- Pod vodou sa nachádzajú výskumné stanice a opustené laboratóriá.
- Podmorská fauna, rastliny a vzácne suroviny rozširujú prieskum a zber zdrojov.
- Potápanie prináša riziká spojené s tlakom, obmedzeným kyslíkom a nebezpečnými živočíchmi.
- V neskoršej fáze môžu hráči využívať podvodné vozidlá alebo malé ponorky.
- Obaja hráči sa môžu potápať spoločne a navzájom sa zachraňovať.
- Presné limity hĺbky, spotreba kyslíka, typy výstroja, ovládanie a záchranné pravidlá zostávajú na neskoršie doladenie.

### Lode a cestovanie po mori
- Hráči začínajú jednoduchou veslicou a postupne ju vylepšujú.
- Loď možno rozširovať o úložný priestor a náklad.
- Poškodenú loď a jej jednotlivé časti možno opravovať.
- Vylepšenia môžu zvyšovať rýchlosť, ovládanie a odolnosť.
- Na loď možno pridávať navigáciu, svetlá, komunikačné a bezpečnostné zariadenia.
- Postup umožní postaviť väčšiu loď s kajutou a pracovným priestorom.
- Obaja hráči môžu loď riadiť, opravovať, vylepšovať a nakladať náklad.
- Výskum sprístupní nové typy lodí a námornej techniky.
- Motorový čln ako konkrétny povinný medzistupeň nebol v tejto otázke samostatne vybraný.
- Presné typy lodí, rozmery, ovládanie, materiály, palivo a náklady zostávajú na neskoršie doladenie.

### Navigácia a mapa sveta
- Každý objavený ostrov má vlastnú detailnú mapu.
- Mapa sa postupne automaticky dopĺňa podľa miest, ktoré hráči navštívia.
- Objavené miesta, ruiny, vraky a nebezpečné oblasti sa zaznamenávajú do mapy.
- Obaja hráči zdieľajú jednu spoločnú mapu a všetky objavy.
- GPS a pokročilé navigačné funkcie sa odomykajú až technologickým postupom.
- Veľká prehľadová mapa celého súostrovia, kompas a vlastné ručne pridávané značky neboli v tejto otázke vybrané.
- Presný vzhľad máp, mierka, vrstvy, súradnice a navigačné zariadenia zostávajú na neskoršie doladenie.

### Prírodné katastrofy a environmentálne riziká
- Tropické búrky, silný vietor a prívalové dažde ovplyvňujú pohyb, expedície a základňu.
- Blesky môžu poškodiť budovy a zariadenia.
- Sopečné ostrovy prinášajú sopečnú aktivitu vrátane lávy, popola a zemetrasení.
- Horúčavy môžu viesť k dehydratácii a úpalu.
- Vo vysokých nadmorských výškach a počas nepriaznivého počasia hrozí chlad.
- Voda a pôda môžu byť kontaminované prírodnými alebo technologickými vplyvmi.
- Hráči sa môžu na katastrofy pripraviť a chrániť svoju základňu.
- Záplavy, morské prúdy a vysoké vlny ani dlhodobé zmeny vegetácie neboli v tejto otázke vybrané.
- Presná intenzita, frekvencia, predvídanie, poškodenie a možnosti ochrany zostávajú na neskoršie doladenie.

### Nebezpečenstvá vo svete
- Hráčov môžu ohrozovať agresívne divoké zvieratá a predátory.
- Nebezpečné morské živočíchy predstavujú hrozbu pri plávaní a potápaní.
- V opustených zariadeniach sa môžu nachádzať pokazené alebo nepriateľské bezpečnostné systémy.
- Kontaminované laboratóriá a biologicky či chemicky nebezpečné oblasti vyžadujú opatrnosť a vhodnú ochranu.
- Neznáme tvory sú prepojené s tajomstvom ostrovov a udalosťou na mori; ich povaha má zostať súčasťou postupného odhaľovania príbehu.
- Niektoré nebezpečné oblasti možno bezpečne preskúmať až po získaní vhodného vybavenia.
- Zriedkavé a silné hrozby vyžadujú prípravu a spoluprácu oboch hráčov.
- Vo svete existujú aj bezpečné oblasti bez nepriateľských útokov, ktoré poskytujú priestor na oddych a budovanie.
- Presné druhy hrozieb, ich výskyt, správanie a úrovne nebezpečenstva zostávajú na neskoršie doladenie.

### Boj a sebaobrana
- Hráči môžu používať primitívne zbrane, napríklad kopije, luky, palice a improvizované nástroje.
- Moderné zbrane sa sprístupňujú postupne prostredníctvom postupu a technologického výskumu.
- Pasce slúžia na ochranu základne aj na lov nebezpečných zvierat.
- Hráči môžu bojovať spoločne a navzájom si pomáhať počas súbojov.
- Nebezpečenstvu sa možno vyhnúť únikom alebo jeho odlákáním; boj nie je vždy povinný.
- Blokovanie a uhýbanie, obranné opevnenie a elektronické bezpečnostné systémy neboli v tejto otázke vybrané.
- Presný arzenál, správanie nepriateľov, účinnosť zbraní, pasce a vyvažovanie súbojov zostávajú na neskoršie doladenie.

### Liečenie a medicína
- Základné zdravotné problémy možno riešiť bylinkami a prírodnými liečivami.
- Hráči môžu ošetrovať rany obväzmi, dlahami a ďalšími pomôckami.
- Systém zahŕňa liečenie zlomenín a vážnejších zranení.
- Infekcie, otravy a tropické choroby si vyžadujú vhodnú liečbu.
- Lieky možno vyrábať v chemickej alebo laboratórnej dielni.
- Pokročilé zdravotnícke zariadenia umožnia diagnostiku a náročnejšie ošetrenie.
- Hráči môžu navzájom ošetrovať a liečiť jeden druhého.
- Zotavovanie prebieha postupne; rehabilitácia a neliečené zranenia môžu mať následky.
- Presné choroby, symptómy, liečebné recepty, dĺžka zotavovania a účinky neliečenia zostávajú na neskoršie doladenie.

### Potraviny a ich trvanlivosť
- Surové potraviny sa postupne kazia.
- Uvarené jedlá majú inú trvanlivosť než surové suroviny.
- Sušenie, údenie, solenie a konzervovanie predlžujú trvanlivosť jedla.
- Chladničky a mrazničky umožňujú dlhodobé skladovanie.
- Hráči si môžu pripravovať trvanlivé zásoby na dlhé expedície.
- Pokročilé technológie zlepšujú uchovávanie a spracovanie potravín.
- Presné časy kazenia, skladovacie podmienky a účinky jednotlivých metód zostávajú na neskoršie doladenie.

### Pestovanie a farmárčenie
- Hráči môžu pestovať zeleninu, ovocie a obilniny v záhradách a na poliach.
- Možné je pestovať aj liečivé a technicky užitočné rastliny.
- Skleníky umožňujú pestovanie počas nepriaznivého počasia a v rôznych klimatických oblastiach.
- Zavlažovanie sa vyvíja od nádrží a potrubí cez čerpadlá až po automatické systémy.
- Hráči môžu chovať zvieratá na potraviny a ďalšie suroviny.
- Semená možno zbierať a používať na ďalšie pestovanie.
- Dostupné plodiny sa líšia podľa klímy, nadmorskej výšky a typu ostrova.
- Pôdu možno hnojiť, kompostovať a starať sa o jej úrodnosť.
- Presné druhy plodín a zvierat, časy rastu, výnosy, nároky na starostlivosť a pravidlá chovu zostávajú na neskoršie doladenie.

### Získavanie surovín
- Hráči môžu zbierať drevo, konáre, kameň, rastliny a ďalšie prírodné materiály.
- Stromy možno vyrúbať; lesy sa prirodzene obnovujú rastom.
- Rudy a minerály sa získavajú nástrojmi a banskými zariadeniami.
- Suroviny možno získavať aj z podmorských oblastí a jaskýň.
- Vzácne rastliny, huby a biologické materiály tvoria osobitné zdroje.
- Vrakové lode, ruiny a opustené technologické zariadenia možno rozoberať a recyklovať.
- Pokročilé technológie a automatizované stroje postupne sprístupnia získavanie vzácnych surovín.
- Časť zdrojov sa prirodzene obnovuje a dopĺňa.
- Presné druhy surovín, nástroje, výťažnosť, rýchlosť obnovy a limity ťažby zostávajú na neskoršie doladenie.

### Výroba a automatizácia
- Potvrdené výrobné zariadenia: jednoduchý pracovný stôl, stolárska dielňa, kamenárska dielňa, kováčska dielňa a hutnícka pec, chemická dielňa, elektronická dielňa, textilná a kožiarska dielňa, kuchynské zariadenia, stavebná dielňa a pokročilé automatizované výrobné linky.
- Recepty sa objavujú prirodzeným postupom a skúsenosťami, skúmaním ruín/laboratórií/dokumentov, výskumom a technologickým stromom, experimentovaním a kombinovaním surovín, ako aj vzácnymi nálezmi a objavenými zariadeniami.
- Automatizácia bude postupná. Potvrdené: jednoduché dopravníky a potrubia; prepojené stroje, ktoré si odovzdávajú materiál; plne automatické linky s nastaviteľnými receptami a množstvom; automatizované skladovanie a distribúcia výrobkov; elektrické siete a generátory pre pokročilé stroje; automatizácia fariem, zavlažovania a spracovania surovín.
- Čisto ručné prenášanie surovín a výrobkov ako jediný spôsob výroby nebolo zvolené.
- Presné recepty, výrobné rýchlosti, limity liniek, spotreba energie a odomykanie jednotlivých úrovní zostávajú na neskoršie doladenie.

### Crafting recipes and discovery
- New crafting recipes can unlock naturally as players progress and gain experience through gameplay.
- Players can discover recipes by exploring ruins, laboratories and old documents.
- Research and the shared technology tree can unlock additional recipes.
- Players can learn through experimentation and combining materials.
- Rare discoveries and recovered devices can reveal special recipes or production methods.
- Exact recipe categories, experimentation rules, shared unlock behavior and progression balance remain to be designed.

### Workstations and production facilities
- Basic workbench for simple tools and everyday items.
- Carpentry workshop for processing wood.
- Masonry workshop for shaping and processing stone.
- Blacksmith workshop and smelting furnace for metal items and metal processing.
- Chemical workshop for medicines, fuels and chemicals.
- Electronics workshop for cables, circuits and electronic components.
- Textile and leather workshop for clothing, backpacks and equipment.
- Kitchen equipment for food preparation and preservation.
- Construction workshop for advanced building components.
- Advanced automated production lines and machines become available later in technological progression.
- Exact recipes, workstation dependencies, power requirements, production times and automation limits remain to be designed.

### Visual style and camera
- Realistic stylization: natural-looking tropical environments with gently stylized characters, animals, buildings and objects.
- Visual assets should share a consistent art direction and be suitable for Android performance.
- 2.5D isometric camera with zoom in/out and camera rotation.
- Camera should smoothly follow the player and provide a quick way to return to the default view.
- Exact camera angle, rotation increments/limits and occlusion behavior remain to be designed.

### Players and controls
- Two human survivor characters, each with an individual identity.
- At the start, each player creates a character (appearance, face, hair, body and basic clothing).
- During play, players obtain and equip additional clothing, backpacks, helmets and survival gear.
- Smooth movement in any direction.
- Android touch controls with a virtual joystick; keyboard support for tablets.
- Exact control layout, interaction controls and accessibility options remain to be designed.

### World generation, scale and environments
- Large archipelago target: approximately 20–30 islands.
- The archipelago will contain a varied mix of small, medium and a few very large islands; exact counts and size ranges remain to be designed.
- Hybrid world creation:
  - Procedural generation varies the island layout and natural environment between world seeds.
  - Important story locations, laboratories, ruins and other key landmarks are hand-designed.
- Each shared world uses a seed and must be generated consistently for both players.
- Confirmed environments/biomes selected for the game:
  - Tropical jungle.
  - White sandy beaches.
  - Volcanic islands.
  - Rocky islands.
  - Mangrove swamps.
  - Mountainous islands.
  - Abandoned technological islands.
  - Underwater world (marine environment with underwater exploration areas).
- Biome distribution will use a combination: smaller islands will generally have one main biome, while larger islands can contain multiple environments and transitions (for example, jungle interior, beaches around the coast and higher rocky or mountainous areas).
- Underwater environments are marine exploration zones and may surround or lie between islands rather than being treated only as island biomes.
- Exact island sizes, proportions, biome transition rules and placement remain to be designed.
- World expansion and unlock conditions remain to be designed.

## Remaining design questions

The following queue tracks the main unresolved design topics. Ask one focused question at a time, accept combinations where appropriate, and remove or mark topics resolved as decisions are confirmed.

1. [x] Building-piece detail: detailed construction from individual foundations, floors, walls, windows, doors, roofs, stairs and other pieces.
2. [x] Foundations and terrain: foundations and floors adapt to uneven ground and slopes where practical.
3. [x] Construction materials: technological progression from natural materials through metal and concrete to advanced materials, combined with salvage and recycling from wrecks, ruins and abandoned facilities.
4. [x] Structural rules: buildings need foundations and supports; badly built sections can be damaged or collapse; stronger materials can reinforce structures later.
5. [x] Base facilities: living quarters, kitchen and food storage, workshops, warehouses, electrical room, laboratory, farming area, garage/dock/boat repair, decoration/furniture/lighting and base defenses.
6. [x] Storage: shared access, automatic sorting, specialized limited-capacity containers, custom labels/names; personal use requires manual carrying, while production workstations can draw materials automatically from connected shared storage.
7. [x] Crafting and production facilities: basic workbench, carpentry, masonry, blacksmithing/smelting, chemical, electronics, textile/leather, kitchen, construction workshop and later automated production lines. Exact recipes, dependencies and balancing remain open.
8. [x] Resource gathering: wood, stone, ores, rare resources, renewable sources and extraction tools.
9. [x] Farming: crops, planting, growth, irrigation, harvesting, greenhouses, livestock and animal care are selected; exact species, crops and balancing remain open.
10. [x] Food management: spoilage, preservation, cooking benefits and expedition rations.
11. [x] Medical gameplay detail: treatments, medicine crafting, illness progression and recovery.
12. [x] Combat and self-defense: player weapons, blocking, evasion, non-lethal options and defensive structures.
13. [x] Threat design: hostile wildlife, technological threats, encounter frequency and safe areas.
14. [x] Environmental hazards: storms, lightning, floods, volcanic activity, heat, cold and contamination.
15. [x] Navigation: world map, compass, markers, coordinates, discovered locations and shared map information.
16. [x] Boats and sea travel: start with a rowboat; expand cargo, repair parts, upgrade speed/handling/durability, add navigation/lights/communications/safety, build a larger cabin/work boat, shared operation and research-unlocked vessels.
17. [x] Diving: shallow early dives, unlockable suits and oxygen tanks, underwater caves/wrecks/ruins/labs, deep-sea access, marine life/resources/hazards, later submersibles and co-op rescue.
18. [x] Exploration rewards: treasures, story clues, rare resources, technology/blueprints/research data, secret locations, unique biology, repairable facilities, newly unlocked regions, cosmetic/gear rewards and higher-risk expeditions.
19. [x] Story delivery: shared automatic journal, found documents/letters/recordings, major location/technology milestones, environmental storytelling, co-op secrets, shared story progress and non-linear discovery without time pressure.
20. [x] Skills and research: activity-specific skills improve through use and unlock efficiency/options; shared lab-based research tree consumes data, samples, plans and special resources; technology progresses from primitive to advanced, some unlocks require discoveries, and optional specialization never restricts the other player.
21. [x] Multiplayer sessions: private two-player world, invitations by friends list/code, reconnect after internet loss, pause/save when both leave, equal rights, continuous shared-world synchronization and restore from last saved version. Exact host/session ownership and solo continuation rules still need reconciliation.
22. [x] World saving and recovery: periodic autosaves, save on safe exit, manual pre-expedition/build backups, protection against concurrent overwrite, integrity checks, crash/network recovery from last safe save and shared storage independent of one phone. Exact intervals, backup retention and remote storage design remain for technical planning.
23. [x] Interface and controls: touch joystick, dedicated and contextual action buttons, drag-and-drop inventory, customizable control layout/size, tablet keyboard/mouse support, camera/control sensitivity, minimalist HUD with detailed menus, separate building mode and landscape orientation.
24. [x] Android presentation and performance targets: low/medium/high graphics, near/far level of detail, smooth animation and camera, adjustable render distance, battery/thermal optimization, configurable FPS cap, automatic quality adaptation and optional disabling of expensive effects. Exact device targets and thresholds remain for technical profiling.

After these core design topics, complete a separate technical-planning pass for engine, rendering, networking/backend, hosting costs and limits, save architecture, GitHub workflow and Android build/distribution. No implementation starts before both passes are agreed.

## Milestones

### 1. Complete design and technical foundations
- [ ] Finish the full game design before coding.
- [ ] Define island size categories and approximate proportions, biome transitions, world scale and exploration progression.
- [ ] Define survival, gathering, crafting, building, combat/threats and progression systems.
- [ ] Define co-op session, shared-world persistence, hosting and recovery requirements.
- [ ] Choose an engine and Android-compatible rendering/networking approach.
- [ ] Confirm a workable development workflow using the available Android tablet and GitHub.
- [ ] Create project structure and coding conventions only after the plan is approved.
- [ ] Verify a minimal visual/technical prototype on both phones after implementation is authorized.

### 2. Online co-op and shared-world foundation
- [ ] Connect two Android devices over the internet.
- [ ] Synchronize both players and shared world state.
- [ ] Establish shared world ownership and equal permissions.
- [ ] Implement reliable shared save/resume and disconnect recovery.
- [ ] Test host handoff and recovery from interrupted sessions.

### 3. Player and core survival
- [ ] Implement isometric 2.5D movement and interaction.
- [ ] Character creation and equipment visuals.
- [ ] Gathering, inventory and basic tools.
- [ ] Hunger, thirst and health with balanced depletion and clear warnings.
- [ ] Cooperative helping and recovery.

### 4. Islands and environment
- [ ] Build tropical beaches, jungle, coastlines and varied terrain.
- [ ] Design and populate the selected island environments: tropical jungle, white sandy beaches, volcanic, rocky, mangrove and mountainous islands, plus abandoned technological locations.
- [ ] Design underwater biomes and exploration areas.
- [ ] Add optimized vegetation, wildlife, weather and day/night.
- [ ] Add natural resources and safe and dangerous exploration areas.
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
- [ ] Generate a large archipelago of approximately 20–30 islands with a mix of small, medium and a few very large islands.
- [ ] Combine procedural terrain/layout variation with hand-designed landmarks and story locations.
- [ ] Place resources, wildlife and points of interest consistently.
- [ ] Persist generated world state so both players see the same world.
- [ ] Add later areas unlocked through exploration and technology.

### 8. Research, technology and automation
- [ ] Shared research progression.
- [ ] Natural skill improvement through repeated activities.
- [ ] Generators, electricity and technological workstations.
- [ ] Gradual introduction of machines and small automated production lines.
- [ ] Advanced construction materials and restored research facilities.

### 9. Story and world expansion
- [ ] Gradually reveal the shipwreck and sea-event mystery through an open-ended narrative.
- [ ] Design continuing goals after the major revelation: new expeditions, islands/regions, technologies, rare discoveries and large shared projects.
- [ ] Ensure the long-term gameplay loop balances exploration, construction, technological progression, rare rewards and new challenges.
- [ ] Define how future story arcs and world expansions can be added.
- [ ] Add abandoned laboratories, ruins and research sites.
- [ ] Add new regions, resources, creatures and technologies.
- [ ] Keep the main survival experience open-ended and non-linear.

### 10. Optimization and release
- [ ] Test on both target Android phones.
- [ ] Fix multiplayer, save/load, gameplay and UI defects.
- [ ] Optimize CPU, GPU, memory, networking and battery use.
- [ ] Verify backups and recovery.
- [ ] Prepare Android build and release checklist.

## Mandatory project operating procedure (applies in every conversation)

### Source of truth and continuity
- `plan.md` is the authoritative source for confirmed decisions, current phase, unresolved questions, implementation status, test evidence and next action.
- At the start of every new conversation/window, before proposing work or asking the user to repeat anything, read the current `plan.md` from the repository's `main` branch in full (or fetch all remaining line ranges if the tool truncates it). Also inspect the current repository state when implementation work is authorized.
- Never rely only on chat memory, an old copy of the plan, or an earlier commit. The repository version is authoritative.
- Before every project change, read the relevant current plan section and inspect the affected files/tests. After every confirmed decision, implementation change, test result or discovered blocker, update the plan in the same work block and commit the documentation change to `main`.
- Every plan update must preserve existing content, use the latest file SHA, record what changed, why, status, evidence and the next step. Never overwrite newer work with a stale copy.
- Keep a concise decision/change log with date, decision or change, rationale, affected systems, test evidence and commit reference. Mark proposals as proposals; never present them as confirmed decisions.
- Do not silently change a confirmed decision. If a conflict or better alternative is discovered, explain the impact and ask for approval before changing direction.

### Fixed development workflow
1. Read the current plan and repository state.
2. Select exactly one small, independently testable task that follows the dependency order.
3. State its purpose, acceptance criteria, affected systems, risks and required tests before editing.
4. Check architecture contracts and dependencies; avoid unrelated refactors and scope creep.
5. Implement the smallest complete change, with clear module boundaries and documented interfaces.
6. Run fast static checks and focused unit tests.
7. Run integration tests for affected systems and regression tests for dependent systems.
8. Run end-to-end/device tests on both Android phones when the change affects gameplay, UI, networking, persistence, performance or platform behavior.
9. Record actual results, logs, screenshots/video evidence when useful, known limitations and any failed tests. Never mark a task complete when a required test has not passed.
10. Fix failures before starting another feature; rerun the failed test and the relevant regression suite.
11. Update documentation and `plan.md`, record the commit, and only then select the next task.
12. Commit directly to `main`, as requested, using small, descriptive commits. Do not create a pull request unless the user asks.

### Quality gates
- No implementation before the complete game design and technical architecture are approved.
- No feature is accepted based only on code compiling or a single successful launch.
- Every feature must have acceptance criteria and tests before implementation.
- Critical multiplayer, data integrity, save/load, permissions and recovery changes require automated tests plus two-client integration tests.
- A release candidate must pass the full automated suite, Android smoke tests on both target phones, save/recovery checks, performance checks and a documented manual playthrough.
- Keep test results reproducible: record command, environment/device, build/commit, result and relevant artifact path.
- Never claim the game will be bug-free or that a plan can prevent every repair. The goal is to reduce risk through small changes, explicit contracts, layered tests, review and rollback/recovery.

### Planned test and verification stack (provisional; do not install yet)
The final tools and versions are selected only after the engine, JavaScript runtime, Android packaging and backend architecture are approved. Do not add dependencies or install packages while the project is still in design.
- Unit tests: Vitest for pure game logic, inventory rules, crafting, world generation helpers and serialization.
- Static quality: TypeScript strict mode where compatible, ESLint and formatting checks; type-checking and linting run on every change.
- Browser/UI end-to-end: Playwright for menus, controls, navigation, responsive layouts and core flows in a browser build.
- Android end-to-end: evaluate Appium or an equivalent Android automation route only after the Capacitor/build setup is chosen and verify that it can run within the user's no-PC workflow. If full automation is not practical, keep repeatable manual device checklists for both phones.
- Multiplayer: automated two-client tests for join/invite, movement replication, interaction ordering, reconnect, simultaneous edits, duplicate messages, latency, packet loss and session shutdown/resume.
- Backend contract/security: test authentication, private-world access, authorization for both equal owners, input validation, rate limits, idempotency, schema migrations and abuse boundaries.
- Persistence: test autosave, safe exit, crash during save, interrupted writes, corruption detection, backup/restore, concurrent writes and version compatibility.
- Procedural world: deterministic seed tests, island count/biome constraints, landmark placement, resource distribution, reproducibility between clients and save/reload consistency.
- Performance: browser profiling plus Android device profiling for frame time, memory, CPU/GPU, network traffic, battery and thermal behavior; test low/mid/high quality profiles and long sessions.
- Accessibility/input: touch joystick, contextual actions, drag-and-drop inventory, landscape layout, adjustable controls, keyboard/mouse and camera sensitivity.
- CI: GitHub Actions runs formatting, lint, type-check, unit tests, integration tests and production build on every push; heavier device/performance tests run on scheduled or release-candidate checks where infrastructure permits. Pin tool/runtime versions and keep workflows maintained.
- Security/dependency checks: dependency lockfile, automated dependency/security review and secret scanning; never commit credentials or production secrets.
- Test data and artifacts: deterministic fixtures, seeded worlds, anonymized logs and named evidence artifacts; do not commit huge or unnecessary screenshots.

### Synchronization and performance design constraints
- Rendering FPS and network update frequency are separate controls; do not tie them together.
- The desired movement synchronization targets to evaluate are 20, 30 and 60 updates/second. These are candidate profiles, not a final promise or fixed implementation requirement.
- Use authoritative validation for shared-world mutations, compact delta updates, interpolation and prediction where appropriate, plus sequence numbers/timestamps and bounded queues.
- Important discrete actions (building, inventory, crafting, damage, research, save operations) must be reliable, ordered or conflict-safe; they must not depend on sending a full world snapshot every frame.
- Choose update rates only after measuring bandwidth, server CPU/duration, latency, battery and behavior under packet loss. Include adaptive behavior for weak connections and low-end devices.
- Define budgets for network bytes, server compute, database storage, memory and frame time before content scale is expanded. Recalculate against the chosen provider's current free-tier quotas and verify provider pricing/limits before launch.

## Technical audit and completion checklist (2026-12-13)

Audit scope: reviewed the current technical-planning sections, provisional stack, device notes, test strategy, dependency order and the detailed proposals already present in this plan. This audit checks planning/documentation completeness, not runtime correctness. No code was changed, no package or test was installed, no service was deployed and no device benchmark was run.

### Audit verdict
- [x] Repository contains a documented provisional technology direction.
- [x] Both test phones and user-confirmed RAM variants are recorded.
- [x] Initial framework, Android packaging/build and backend quota research is documented with source links.
- [x] High-level module boundaries and major multiplayer/persistence/security/world-generation/gameplay technical proposals exist.
- [x] The plan explicitly blocks implementation until the user approves the complete design and technical plan.
- [ ] Final technical architecture is complete, internally consistent and approved. **Not complete.**
- [ ] The chosen stack is proven compatible end-to-end. **Not complete.**
- [ ] Performance, network, storage and cost budgets are measured and accepted. **Not complete.**
- [ ] Test tooling and CI are installed, configured and passing. **Not started by instruction.**
- [ ] Two-phone multiplayer vertical slice is built and tested. **Not started by instruction.**

### A. Completed planning/research work
These checkboxes mean the work is documented in this plan; they do not mean the proposed system has been implemented or tested.
- [x] Provisional stack direction recorded: TypeScript, Phaser, HTML/CSS UI, Capacitor, Cloudflare Durable Objects candidate, SQLite candidate, GitHub Actions.
- [x] POCO X7 Pro 12 GB and HONOR 90 12 GB recorded as test devices.
- [x] Phaser isometric feature/limitation review recorded.
- [x] Capacitor Android packaging and cloud-build feasibility review recorded.
- [x] Initial Cloudflare Free quota, WebSocket billing/hibernation and storage review recorded.
- [x] Modular client/server responsibility proposal recorded.
- [x] Server authority and synchronization responsibility proposal recorded.
- [x] Save, checkpoint, restore and migration principles recorded.
- [x] Account, invitation, equal membership and private-world security principles recorded.
- [x] Deterministic archipelago generation principles recorded.
- [x] Movement, collision, camera and input proposal recorded.
- [x] Freeform construction and shared-base technical proposal recorded.
- [x] Inventory, storage and crafting technical proposal recorded.
- [x] Survival, health and medical technical proposal recorded.
- [x] Wildlife and ecosystem technical proposal recorded.
- [x] Cross-chat startup, continuity and no-repeat procedure recorded.

### B. Open architecture decisions
- [x] Revalidate current public version/release information for Phaser, Capacitor, Node.js, Android Gradle Plugin/Gradle, Gradle Actions and GitHub runner images; record remaining unverified compatibility. [ ] Verify exact JDK/SDK/AGP/Gradle/TypeScript/package combination with Capacitor 9's template and a clean CI build.
- [ ] Confirm the actual minimum Android/API/WebView requirements and whether both test phones meet them.
- [ ] Decide whether Phaser is the final renderer/framework after an isometric/freeform prototype; documentation alone cannot prove suitability.
- [ ] Decide whether Cloudflare Durable Objects and SQLite are the final session and persistence platform; initial quota review is not a workload proof.
- [ ] Decide authentication provider and identity/account recovery model.
- [ ] Decide whether backup storage is within the same provider or an independent provider, including export and migration path.
- [ ] Define client/backend project structure, deployment environments and release process.
- [ ] Resolve session ownership and lifecycle edge cases without weakening the confirmed rule that both players have equal rights and can independently resume the shared world.

### C. Missing technical contracts and specifications
- [x] Draft a complete conceptual catalog of versioned world/player/entity/inventory/production/survival/research/ecology/save/network records and consistency rules; [ ] convert it into formal field-level schemas and migration contracts.
- [x] Draft canonical world axes/units/origin, projection separation and coordinate conversion contract (proposal recorded; approval and tests remain open).
- [x] Draft deterministic PRNG/seed-stream and stable-ID requirements (algorithm selection and cross-client tests remain open).
- [x] Draft world/island/chunk hierarchy, streaming, terrain-query and cross-boundary entity requirements (numeric budgets and benchmarks remain open).
- [x] Draft entity/session lifecycle, replication relevance tiers and reload behavior; [ ] finalize entity-specific lifecycle contracts and benchmark limits.
- [x] Draft multiplayer transport/protocol envelope, message classes, sequencing/acknowledgements, retries, idempotency, validation, synchronization and recovery rules; [ ] finalize transport, encoding and numeric limits after provider/device tests.
- [x] Draft authoritative movement replication, prediction/reconciliation, interpolation and disconnect/reconnect behavior; [ ] select tick/cadence and tuning values from two-device measurements.
- [x] Draft common authoritative command pipeline and transaction/conflict principles; [ ] complete per-system conflict matrix and concurrency tests.
- [ ] Define account authentication, token refresh/revocation, invite security, membership enforcement and abuse/rate-limit policy.
- [x] Draft logical world database catalogue, transaction boundaries, checkpoint publication, backup/restore and growth principles; [ ] finalize physical schema, indexes, provider and measured limits.
- [x] Draft server runtime recovery, checkpoint coordination and pause/resume consistency principles; [ ] set checkpoint cadence, recovery objectives and prove them with failure tests.
- [ ] Define observability and privacy-safe diagnostics, including how the user can submit logs without exposing secrets.
- [ ] Define asset pipeline, formats, atlases, loading strategy, compression, memory budgets and licensing/source tracking.
- [ ] Define accessibility and localization approach, safe-area/layout behavior and input rebinding contracts.

### D. Missing measurable budgets
- [ ] Target and minimum frame rate/frame-time budgets for both phones and quality levels.
- [ ] CPU/GPU, memory, texture memory, active entity and draw-call budgets.
- [ ] Thermal throttling, battery drain and sustained-session acceptance thresholds.
- [ ] Measure and accept network update cadence, RTT/latency, jitter, packet loss, correction frequency and bandwidth budgets on both devices.
- [ ] Cloud compute, billed requests, database reads/writes, storage, egress and backup budgets for realistic daily play.
- [ ] World scale/chunk loading time and memory limits.
- [ ] Maximum active wildlife/building/item counts and worst-case stress scenarios.
- [ ] CI runtime, monthly included usage, artifact retention and storage budgets.

### E. Test and delivery readiness
- [x] Candidate test categories are listed: unit, static, browser UI, multiplayer, backend/security, persistence, procedural world, performance, input and CI.
- [ ] Select exact test libraries/versions after final architecture.
- [ ] Decide practical Android automation compatible with tablet-only development; document manual fallback.
- [ ] Write test matrix, fixtures, deterministic seeds and acceptance thresholds.
- [ ] Configure CI on a clean repository checkout and prove reproducible builds.
- [ ] Verify secret handling, least-privilege GitHub permissions, dependency scanning and artifact retention.
- [ ] Build and install a debug APK on both devices.
- [ ] Run the two-client vertical-slice test, including invite, movement, shared mutation, save, disconnect, reconnect and restore.
- [ ] Record real device, network, performance, battery and recovery evidence.

### F. Approval and implementation gates
- [x] No code, dependencies, tests, CI or deployment before the user's approval of the complete design and technical plan.
- [ ] User reviews and approves the consolidated final game design.
- [ ] User reviews and approves the final technical architecture, cost assumptions and operational limitations.
- [ ] Only then authorize installation/toolchain setup.
- [ ] Only after clean CI/build proof authorize the two-device vertical slice.
- [ ] Only after vertical-slice acceptance authorize full feature implementation.

### Audit rules for checkbox accuracy
- A checked item means the described planning/research/documentation action was actually completed and is present in the repository.
- A checkbox for compatibility, correctness, performance, security, cost, installation, deployment or device testing stays unchecked until there is direct evidence from an actual verification run.
- A proposal written down is not a validated architecture. A test plan written down is not an installed test suite. A build workflow described is not a working CI pipeline.
- When a task is completed, record evidence (source/version, command, commit, test output, device and/or artifact) next to the checkbox before checking it.
- Do not check an entire category merely because one subtask is complete.

### Dependency-ordered technical planning
- [x] Collect the two actual Android test-device models and user-confirmed RAM variants.
- [x] Record a provisional client/rendering, Android packaging, backend and repository automation direction selected by the user for validation.
- [x] Review Phaser's documented isometric capabilities and limitations.
- [x] Review Capacitor Android packaging and the feasibility of cloud builds through GitHub Actions.
- [x] Record an initial Cloudflare Workers/Durable Objects/SQLite quota and billing review, including the need to validate WebSocket hibernation and real workload costs.
- [x] Draft client/server module boundaries and separation of rendering, simulation, transport and persistence.
- [x] Draft an authoritative multiplayer state/synchronization model.
- [x] Draft save/checkpoint/recovery principles.
- [x] Draft account, invitation and private-world security principles.
- [x] Draft deterministic archipelago generation principles.
- [x] Draft movement, collision, camera and input principles.
- [x] Draft freeform construction, inventory/crafting, survival/medical and wildlife technical proposals.
- [x] Re-check current Phaser, Capacitor, Node.js, Android Gradle Plugin/Gradle, Gradle Actions and GitHub runner documentation; record provisional version candidates and remaining compatibility gaps (2026-12-13).
- [ ] Decide minimum Android version, browser/WebView baseline, target FPS/frame-time budgets, memory budget, thermal/battery targets and supported quality profiles.
- [ ] Benchmark a representative isometric scene and freeform placement/collision approach on both phones; documentation review is not a performance test.
- [ ] Finalize the client/server deployment topology and repository layout, including whether client and backend share one repository or use separate packages.
- [x] Draft conceptual domain records and versioning boundaries for players, world, islands/chunks, entities, items, buildings, inventories, recipes, research, wildlife, time/weather, journal and save metadata; [ ] define exact fields/types/constraints and migration rules.
- [x] Document stable-ID requirements, deterministic PRNG/seed-stream requirements and generation/content version compatibility policy; [ ] select exact algorithm/ID format and prove cross-client reproducibility.
- [ ] Resolve session lifecycle precisely: either-player launch/resume, simultaneous launch, one-player-online behavior, disconnected avatar protection, both-offline pause, reconnect and server restart.
- [ ] Select and validate authentication provider and account recovery flow; specify invitation token format, expiry, revocation, rate limits and account compromise handling.
- [ ] Define transport protocol: message envelope, schema/version, sequence numbers, acknowledgements, retries, ordering, idempotency, rate limits, payload limits and compatibility.
- [ ] Specify movement authority, client prediction/reconciliation, interpolation, tick/update cadence and degraded-network behavior using measurable acceptance thresholds.
- [ ] Define the authoritative command transaction model for construction, inventory, crafting, harvesting, combat, research, trade/transfer and simultaneous actions.
- [ ] Select final database/storage and backup approach; model realistic request, compute, SQL, storage, bandwidth and backup usage for two-player sessions and growth.
- [ ] Define save schema, transaction boundaries, autosave cadence, checkpoint policy, backup retention, restore procedure, corruption handling and schema migrations.
- [ ] Define observability: structured logs, correlation IDs, privacy-safe diagnostics, metrics, crash reporting and user-consented bug reports.
- [ ] Finalize test strategy and exact tool versions, including feasible Android automation from the tablet-only workflow.
- [ ] Define CI workflows, permissions, secrets handling, artifact retention, cache policy, branch protection/rollback approach and GitHub Free usage limits.
- [ ] Produce architecture diagrams, dependency rules, API/message contracts, data-flow diagrams and threat model.
- [ ] Produce a measurable performance/network/storage/cost budget with explicit assumptions and safety margins.
- [ ] Obtain user approval of the complete game design and final technical plan before implementation.
- [ ] Only after approval, install dependencies and implement the minimal vertical slice: clean cloud build, install on both phones, private login/invite, shared session, movement synchronization, one shared mutation, save, disconnect/reconnect and recovery.
- [ ] Pass automated tests and real two-device acceptance checks for the vertical slice before expanding gameplay implementation.
- [ ] Expand features in dependency order, with tests and evidence for each change.

### Current process status
- [x] User requested a repeatable, documented, test-first development process and continuity across chat windows.
- [x] Mandatory plan-reading and plan-update rules documented.
- [x] Provisional testing strategy documented.
- [x] Provisional technology stack selected by the user for technical validation (2026-12-13); this is not yet a verified final architecture.
- [ ] Final architecture, provider limits/costs, device compatibility and test-tool versions validated and approved.
- [ ] Test dependencies installed and CI verified (not started; no installation authorized yet).
- [ ] Game implementation remains blocked until the complete design and technical plan are approved.
- [x] User role and assistant responsibilities are formalized in the Master execution register: user is primary hands-on tester/product approver; assistant owns technical planning, implementation, automated tests, diagnosis, fixes, CI and evidence when authorized.

## Selected provisional technology stack (2026-12-13)

The user approved this stack as the direction to validate. Selection does not mean that packages are installed, services are configured, performance is proven, or the architecture is ready for production.

- Game language: TypeScript, compiled to JavaScript.
- Game framework/rendering candidate: Phaser for the 2.5D/isometric game client.
- Interface: HTML and CSS for menus and HUD, integrated with the game client.
- Android packaging: Capacitor to package the web-based client as an Android application.
- Multiplayer/server candidate: Cloudflare Workers with Durable Objects for authoritative two-player sessions and real-time communication.
- Persistence candidate: SQLite storage associated with Durable Objects, subject to schema, limits, backup and recovery validation.
- Repository and automation: GitHub on `main`, with GitHub Actions for CI and Android build automation.
- Planned test tools: Vitest for unit tests and Playwright for browser/UI end-to-end tests. Android device automation still needs evaluation; manual two-device testing remains required.
- Static checks: TypeScript strict type-checking, ESLint and formatting checks, with exact versions to be pinned after compatibility validation.

### Confirmed Android test devices

- User's primary test phone: POCO X7 Pro, 12 GB RAM. Official manufacturer specifications list MediaTek Dimensity 8400-Ultra, Mali-G720 GPU, 6.67-inch 2712 × 1220 display with up to 120 Hz refresh rate, and 6000 mAh typical battery. Source: Xiaomi global specifications page (https://www.mi.com/global/product/poco-x7-pro/specs/).
- Second test phone: HONOR 90, confirmed by the user as the 12 GB RAM variant. Official HONOR specifications list Snapdragon 7 Gen 1 Accelerated Edition, Adreno 644 GPU, 6.7-inch 2664 × 1200 AMOLED display with up to 120 Hz refresh rate, and 5000 mAh typical battery. Source: HONOR global specifications (https://www.honor.com/global/phones/honor-90/spec/).
- Treat these as the two confirmed test devices, not as proof of the minimum supported device. The HONOR 90 is the less powerful performance reference between the two; do not promise 120 FPS or infer sustained performance from display refresh rate or chipset specifications. Profile actual frame times, memory, temperature and battery during real gameplay.
- HONOR 90 RAM variant confirmed as 12 GB by the user; use this when defining memory budgets, while still profiling actual runtime memory use. Additional lower-end device coverage may still be needed before release.


### Cloudflare backend candidate: initial official-limit review (2026-12-13)

Status: promising candidate for a two-player prototype, not approved as the final backend and not yet tested.

- Workers Free currently lists 100,000 requests/day, 10 ms CPU time per HTTP request and 128 MB memory per isolate. This Worker HTTP CPU limit is distinct from Durable Objects' own invocation/compute limits.
- Durable Objects Free lists 100,000 billed requests/day and 13,000 GB-s/day of compute duration. WebSocket connection setup counts as a request; incoming WebSocket messages use a 20:1 request-billing ratio, while outgoing messages and protocol pings are not charged as requests.
- Durable Objects can use SQLite on the Free plan. Current listed SQLite allowances are 5 million rows read/day, 100,000 rows written/day and 5 GB total stored data per account.
- SQLite-backed Durable Objects have a documented per-object storage limit of 1 GB on Free (the 10 GB figure applies to Paid); keep one private world small and monitor actual usage.
- The WebSocket Hibernation API is essential to investigate and likely required: ordinary accepted WebSockets can keep an object active and incur duration charges, while hibernation-compatible WebSockets can remain connected while the object sleeps. The object must persist important state because its in-memory state is discarded during hibernation.
- Durable Objects may shut down or restart; WebSocket connections can be terminated during shutdown. Reconnect and recovery must therefore be normal, tested behavior, not an exceptional afterthought.
- On the Free plan, exceeding a free Durable Objects allowance can cause further operations of that type to fail. Do not promise unlimited free play or rely on an automatic paid overage fallback.
- Sources checked: Cloudflare Durable Objects pricing (https://developers.cloudflare.com/durable-objects/platform/pricing/); Durable Objects limits (https://developers.cloudflare.com/durable-objects/platform/limits/); Durable Object lifecycle (https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/); Workers limits (https://developers.cloudflare.com/workers/platform/limits/).

Initial architecture implication:
- If this provider is retained, model one Durable Object per private shared world, with two authenticated clients connected over WebSockets; use hibernation-compatible WebSocket handling, authoritative validation of shared mutations, compact updates, incremental durable persistence, and reconnect/resume.
- Before approval, calculate request, incoming-message, compute-duration, SQL read/write and storage budgets for realistic play sessions (including both players online for several hours), then validate with a measured two-phone prototype. This is a feasibility hypothesis, not a confirmed implementation decision.
- First request-budget scenario (calculated 2026-12-13, not measured): assume one private-world Durable Object, two clients, each sending exactly one incoming WebSocket message per movement tick, both online for 4 hours/day. Using Cloudflare's 20:1 incoming-message request-billing ratio: 20 Hz = 576,000 incoming messages/day = 28,800 billed requests; 30 Hz = 864,000 = 43,200 billed requests; 60 Hz = 1,728,000 = 86,400 billed requests. These figures exclude connection setup, RPC/HTTP calls, alarms, reconnects and other account workloads. Therefore 60 Hz would leave little room under the 100,000/day allowance; 20–30 Hz are the safer first profiles to measure, while 60 Hz remains a test candidate rather than a commitment.
- Approximate duration-budget scenario: if one Durable Object remains continuously active for 4 hours and duration is billed at the documented 128 MB allocation, the estimate is 1,800 GB-s/day (0.125 GB-s/second × 14,400 seconds), below the 13,000 GB-s/day Free allowance. Actual usage depends on object lifecycle, hibernation eligibility, runtime behavior and the real session schedule; continuous movement messages may prevent hibernation during active play.

### Phaser rendering candidate: official documentation review (2026-12-13)

Status: Phaser 4.3 is a promising 2D rendering/game-framework candidate for the planned isometric 2.5D client. This is a documentation review only; no package has been installed and no device performance has been tested.

- The current official Phaser documentation lists v4.3.0 and describes Phaser as an open-source HTML5 2D framework with WebGL and Canvas renderers, JavaScript/TypeScript support and third-party paths to Android packaging. It is not a full 3D engine.
- Phaser 4.3 TilemapLayer supports orthogonal, isometric, hexagonal and staggered map orientations. It provides world/tile coordinate conversion, isometric tile picking and camera culling of tiles outside the view.
- Important isometric limitations: TilemapGPULayer only supports orthogonal maps; isometric, hexagonal and staggered layers cannot use TilemapGPULayer or Arcade Physics tile collision. Phaser documentation also notes that isometric shape queries were added in 4.3.
- Implication for this game: do not make the entire world or building system depend on a fixed isometric tile grid. Consider TilemapLayer only for suitable terrain/data layers, while freeform player movement, object placement, building footprints, collision geometry, interaction selection and depth sorting use separate world-space systems. This is an architectural proposal to validate, not an approved implementation contract.
- Phaser provides sprites, images, layers, containers, graphics, mesh-based 2D objects and WebGL effects suitable as rendering building blocks. The actual number of visible sprites, draw calls, overdraw, texture memory and effects must be profiled on both phones.
- Prefer the stable 2D WebGL rendering path for the isometric scene. Do not rely on Phaser 4.3's new World3D renderer for this project: the official docs describe it as a limited/experimental small 3D facility, not a full 3D engine, and it is unnecessary for the current 2.5D art direction.
- Sources checked: Phaser docs overview and current version list (https://phaser.io/oss/docs/); Tilemaps guide (https://phaser.io/oss/docs/phaser/concepts/tilemaps); Game Objects guide (https://phaser.io/oss/docs/phaser/concepts/gameobjects).
- Review conclusion: keep Phaser 4.3 as the leading candidate, but do not mark it as the final engine until the proposed freeform world approach is validated and a representative scene is benchmarked on POCO X7 Pro and HONOR 90. No 60/120 FPS promise is made.

### Capacitor and GitHub Actions Android build review (2026-12-13)

Status: a tablet-only workflow with cloud Android builds appears feasible, but it has not been implemented or tested.

- Current official Capacitor documentation is v9. It requires Node.js 24 or newer, Android Studio 2026.1.4 or newer for a local Android development setup, and Android SDK Platform API 26 or higher. Capacitor's Android runtime supports devices on API 26+ with a compatible WebView.
- Capacitor's Android project is a Gradle project. A cloud runner can build it with command-line tooling; the user does not need to install Android Studio on the tablet merely to receive and install an APK. The workflow still needs a compatible JDK, Android SDK command-line tools/platform/build-tools, Gradle wrapper, and a tested Capacitor/Android Gradle Plugin combination.
- Proposed workflow: GitHub Actions checks out the repository, sets up Node 24 and the pinned Java/Android SDK toolchain, installs from the lockfile, runs lint/type/unit/browser checks, builds the web client, syncs Capacitor Android assets, runs Gradle to create a debug APK for tester installs, and uploads only the APK and useful test reports as short-retention artifacts. A release build/AAB can be added later with signing credentials stored only as GitHub Actions secrets.
- Debug APKs can be used for direct two-phone testing without committing a signing keystore. A production/release signature must be protected; never store the keystore or passwords in Git.
- GitHub Free private repositories have a monthly included compute allowance expressed as $12 USD, not a guaranteed fixed number of minutes. Standard Linux x64 runner usage is currently listed at $0.006/minute (roughly 2,000 minutes if all usage is that runner type); GitHub Free includes 500 MB shared artifact/Packages storage and 10 GB cache per repository. Usage beyond the included compute/storage may be billed if billing is enabled; otherwise it can be blocked. Keep CI jobs efficient, avoid rebuilding on documentation-only changes where practical, retain only recent APK artifacts, and monitor account usage. Do not rely on outdated claims of an unconditional 2,000-minute allowance.
- GitHub's Gradle documentation recommends the maintained `gradle/actions/setup-gradle@v6` action; use the Gradle wrapper and pin major action/tool versions. Verify action versions and runner images when implementation is authorized.
- Sources checked: Capacitor v9 environment setup (https://capacitorjs.com/docs/getting-started/environment-setup); Capacitor Android guide (https://capacitorjs.com/docs/android); Capacitor build command documentation (https://capacitorjs.com/docs/v8/cli/commands/build; re-check the v9 equivalent before implementation); GitHub Actions billing (https://docs.github.com/en/billing/concepts/product-billing/github-actions); Gradle GitHub Actions guide (https://docs.gradle.org/current/userguide/github-actions.html).
- Review conclusion: keep Capacitor as the leading Android packaging candidate and GitHub Actions as the leading build environment. The user's tablet does not need to host the Android SDK or run Gradle locally if the cloud workflow works. Still prove a clean-checkout build and installable APK before approving the final workflow; no packages, workflows or secrets have been added.

### Current toolchain/version revalidation (2026-12-13)

Status: official release/documentation pages were rechecked during the technical audit. This closes only the documentation re-check task; it does not prove that the complete Android build toolchain is compatible or builds successfully.

- **Phaser:** official Phaser release listings/search result identify Phaser 4.3.0 as the newest release, dated 10 December 2026. Keep 4.3.0 as the candidate version to evaluate. The archive page's rendered cached content may lag behind the current release listing, so re-check the release notes and package metadata when implementation is authorized. Do not pin or install it yet. Source: https://phaser.io/download/archive and https://phaser.io/download/phaser4.
- **Capacitor:** current official v9 documentation/search result states Node.js 24 or newer. Android runtime support is API 26+ with a compatible WebView; current v9 setup information reports Android Studio 2026.1.4 minimum for local IDE development and Android SDK Platform API 26 or higher. Android Studio is not itself required on the user's tablet if a cloud command-line build can be proven; CI still needs a compatible JDK, SDK packages, Gradle wrapper and Android Gradle Plugin. The environment page's cached rendered content may show v8 while current search metadata identifies v9, so verify the exact v9 page again before pinning versions. Sources: https://capacitorjs.com/docs/getting-started/environment-setup; https://capacitorjs.com/docs/android; https://capacitorjs.com/docs/getting-started.
- **Node.js:** Node 24 and Node 26 are both listed as LTS on the official release page; Node 27 is Alpha. Node 24.24.0 and 26.15.0 were listed as current patches on 9 December 2026. Both satisfy the documented Capacitor 9 minimum of Node 24. Keep Node 24 LTS as the conservative provisional CI baseline because it meets the minimum and was the previously selected direction; reconsider Node 26 only after Phaser, Capacitor, npm and all build plugins are tested together. Never use Node 27 Alpha for production builds. Sources: https://nodejs.org/en/about/previous-releases; https://nodejs.org/en/blog/release.
- **Android Gradle Plugin / Gradle:** Android's compatibility table lists AGP 9.4 requiring at least Gradle 9.6.0, AGP 9.3 requiring Gradle 9.5.0, and AGP 9.2 requiring Gradle 9.4.1. This is a compatibility mapping, not a recommendation to use the newest AGP. Capacitor's generated Android project and plugins may impose narrower tested versions; select the pair only after checking Capacitor 9's generated template and building it in CI. Source: https://developer.android.com/build/releases/about-agp.
- **GitHub Actions / Gradle action:** current Gradle Actions documentation uses `gradle/actions/setup-gradle@v6`, and the release page identifies v6.4.1 as latest at this review. Important free-tooling finding: v6 defaults to an Enhanced Caching provider that uses a commercial component; its documentation offers `cache-provider: basic` as the open-source GitHub Actions cache path, available to private repositories. Since the project must avoid paid tooling, if this action is used, explicitly select `cache-provider: basic` or disable caching; do not silently accept the enhanced provider's terms. The example workflow also uses `actions/setup-java@v5` and Java 17, but the correct Java version must be chosen against the final AGP/Gradle/Capacitor combination. Sources: https://github.com/gradle/actions/releases; https://github.com/gradle/actions/blob/main/docs/setup-gradle.md.
- **GitHub runner images:** official runner-image release notes show the `ubuntu-latest` label moving to Ubuntu 26.04 in November 2026, while Ubuntu 24.04 remains a separately named image. Pin `ubuntu-24.04` rather than `ubuntu-latest` for the first reproducible build workflow, then deliberately upgrade after testing. Runner images are mutable; record the image/tool versions in build logs. Android SDK package availability and exact installed versions still need to be verified by a clean CI run. Source: https://github.com/actions/runner-images/releases.

Current recommendation (still provisional, not a final approved lockfile):
- Phaser 4.3.0 candidate.
- Capacitor 9 candidate.
- Node.js 24 LTS candidate (latest 24.x patch at implementation time).
- GitHub Actions runner label `ubuntu-24.04` candidate.
- Gradle setup action `gradle/actions/setup-gradle@v6` with `cache-provider: basic` if used.
- Do not select exact JDK, Android Gradle Plugin, Gradle wrapper, Android SDK Build Tools or Capacitor patch versions until the official Capacitor 9 Android template and plugin compatibility have been checked together. Then prove a clean-checkout APK build.



### Verified candidate toolchain matrix (2026-12-13)

| Component | Exact candidate | Evidence / qualification |
|---|---:|---|
| Node.js | 24.24.0 LTS | User-selected major version; current LTS security release, meets Capacitor 9 minimum and Vite 8 requirements. |
| npm | 11.21.3 | Bundled with Node 24.24.0; exact version is asserted in CI. |
| Phaser | 4.3.0 | Current stable 2D/WebGL isometric framework candidate. |
| Capacitor core / Android | 9.2.0 | Current stable package releases. |
| Capacitor CLI | 9.2.0 | Current stable CLI package; 9.2.0 changelog updates its tar dependency to the patched 8.x line. |
| Vite | 8.4.2 | Current stable; supports Node 24.24.0. |
| TypeScript | 6.0.3 | Stable; selected instead of TS 7 because typescript-eslint 8.75.0 warns TS 7 is not yet supported. |
| Vitest | 5.1.2 | Current stable unit-test runner. |
| Playwright | 1.65.2 | Current stable browser E2E runner. |
| ESLint / typescript-eslint | 10.17.0 / 8.75.0 | Current stable versions. |
| Prettier | 3.10.2 | Current stable formatter. |
| JDK | Temurin 21 | LTS and supported by Gradle 9.x. |
| Android Gradle Plugin | 9.4.1 | Current stable; Capacitor 9 template lineage uses AGP 9.4.1. |
| Gradle wrapper | 9.9.1 | Security-patched 9.9 line. Do not use 9.8.2: official release notes list critical/high advisories fixed in later patches. |
| Android SDK | Platform `android-37.0`, Build Tools `37.0.0`; minSdk 26 | Capacitor 9 targets API 37. Android SDK package uses the minor-version package ID `android-37.0`, not `android-37`. |
| GitHub runner | ubuntu-24.04 | Explicit runner label; avoid moving ubuntu-latest. |
| Gradle action | gradle/actions/setup-gradle@v6, cache-provider: basic | Open-source GitHub cache provider; do not use enhanced commercial cache. |

Evidence and limitations:
- Capacitor 9 requires Node 24+ and supports Android API 26+; Android Studio 2026.1.4+ is required only for local IDE development. The tablet does not need Android Studio if cloud CLI builds work.
- Capacitor's Android template history records AGP 9.4.1 and Gradle 9.8.2. AGP 9.4 requires Gradle 9.6.0 or newer. Gradle 9.8.2 has security advisories, so use 9.9.1 as the candidate and verify the combination in a clean CI build.
- Gradle 9.9.1 supports Java 21. Node 24.24.0 includes npm 11.21.3.
- Phaser remains a 2D engine, not a full 3D engine; custom freeform world coordinates, collision, construction and depth sorting must be validated on POCO X7 Pro and HONOR 90.
- Sources checked 2026-12-13: https://nodejs.org/en/download/ ; https://nodejs.org/en/blog/release ; https://phaser.io/download/phaser4 ; https://capacitorjs.com/docs/getting-started/environment-setup ; https://capacitorjs.com/docs/android ; https://github.com/ionic-team/capacitor/releases ; https://github.com/ionic-team/capacitor/blob/main/android/CHANGELOG.md ; https://developer.android.com/reference/tools/gradle-api ; https://developer.android.com/build/releases/about-agp ; https://docs.gradle.org/9.9.1/userguide/compatibility.html ; https://docs.gradle.org/9.8.2/release-notes.html ; https://github.com/gradle/actions/blob/main/docs/setup-gradle.md ; npm registry release pages for the listed JavaScript tools.

P4.1 remains open until the generated Capacitor Android template, SDK/build-tools availability and this exact combination are validated in a clean CI build. These are candidates, not runtime proof.
Green web-bootstrap CI evidence (2026-12-13): run `49146299472` completed successfully on ubuntu-24.04 with Node 26.15.0 / npm 11.21.3. It generated the lockfile, installed dependencies with `npm ci`, reported zero npm audit vulnerabilities (0 high / 0 critical), passed strict TypeScript type-checking and passed the Vite production web build. The generated lockfile is ready to be added to main. This verifies the web toolchain only; Android Gradle/APK build remains unverified.
Lockfile bootstrap completed (2026-12-13): successful CI run `49146455223` committed the generated npm lockfile to main as `a830ac6456ed968df08f94d513663ab39b8e4abf`. A fresh fetch confirmed `package-lock.json` is present, lockfileVersion 3, and locks Capacitor core/Android/CLI to 9.2.0 and `tar` to 8.1.8. The npm audit for that lockfile reported 0 vulnerabilities (including 0 high and 0 critical). The one-time workflow lockfile commit is a generated dependency artifact; ordinary source and plan changes remain assistant-authored direct commits under the verified-commit policy.
Web foundation verification (2026-12-13): successful quality run `49146817662` on ubuntu-24.04 used Node 26.15.0 / npm 11.21.3 and the committed npm lockfile. All of these passed: npm ci, npm audit --audit-level=high (0 vulnerabilities), Prettier, ESLint, strict TypeScript, Vitest unit tests, Playwright Chromium browser smoke test, and Vite production build. Verified lockfile and formatter changes were committed as `cf55d1c184c4d7aae164fe96c893471003a98733`. P4.3 is complete. P4.1 and P4.5 remain open until a generated Capacitor Android project builds a debug APK with the pinned JDK/SDK/AGP/Gradle combination.
Latest CI evidence (2026-12-13): run `49147075434` passed npm install/audit (0 vulnerabilities), formatting, lint, type-check, unit tests, Playwright Chromium smoke test and Vite production build. It exposed two pipeline-only issues: the automatic commit attempted to push a Prettier change to `.github/workflows/quality.yml`, but the GitHub App token intentionally lacks the special `workflows` permission; the source build itself was successful. Exclude workflow YAML from automated formatting commits and cache Playwright browser binaries. The web bundle is currently about 1.55 MB minified / 414 KB gzip and triggers Vite's 500 KB chunk warning; code splitting and mobile loading performance remain follow-up work. The dependent Android job was not run because the quality job ended with the lock/format commit permission failure.
Android CI bootstrap finding (2026-12-13): run `49147309027` passed the entire web quality job, then the Android job failed before dependency installation because `gradle/actions/setup-gradle@v6` validates that a Gradle wrapper/build file already exists. The Capacitor Android project is generated later in this job, so move Gradle cache setup until after `npx cap add android` and wrapper pinning. JDK 21 setup succeeded. No Android SDK install or APK build ran in this attempt.
Android SDK package-name finding (2026-12-13): run `49147565153` passed the complete web quality pipeline, but the Android SDK install step failed because it requested the nonexistent package ID `platforms;android-37`. Official Android SDK documentation and the SDK package naming convention identify the stable package as `platforms;android-37.0` with `build-tools;37.0.0` for API 37. The project generator and Gradle build were not reached. Update the package IDs and rerun.




Quality-gate bootstrap finding (2026-12-13): run `49146610932` installed all declared packages, passed npm audit with zero vulnerabilities, then correctly failed the new formatting gate. Prettier identified formatting drift in the starter CSS/scene/config/README plus three pre-existing design documents under `docs/`. Do not reformat the design documents as collateral; exclude `docs/**` and `plan.md` from formatting. Run Prettier over the project source, then commit the formatter-only changes together with any lockfile update only after all quality checks pass.
Unit-test separation finding (2026-12-13): run `49146718634` passed dependency audit (0 vulnerabilities), Prettier, ESLint and strict TypeScript, then Vitest tried to execute the Playwright E2E spec because both use `.spec.ts`/`.test.ts`-style files. Restrict Vitest discovery to `src/**/*.test.ts`; Playwright owns `e2e/**/*.spec.ts`. No test suite or browser test passed in this run.




Dependency audit finding and resolution (2026-12-13): bootstrap run `49146175147` completed Node/npm setup, lockfile generation, `npm ci`, TypeScript type-check and Vite production build. Its npm audit found a high-severity advisory because Capacitor CLI 9.1.1 resolved `tar@7.5.24`. The official Capacitor 9.2.0 release changelog explicitly bumps CLI tar to `^8.0.2`; use `@capacitor/cli@9.2.0` instead. Re-run the audit on the regenerated lockfile and require zero high/critical findings before treating the dependency graph as accepted. The initial CI run's type-check and web build passed after moving `androidScheme` under `server`.

Bootstrap build evidence (2026-12-13): run `49146082277` installed Node.js 26.15.0 / npm 11.21.3, generated a package lock, and completed `npm ci` successfully. TypeScript then caught an invalid Capacitor config property: `androidScheme` belongs inside the `server` object, not at the top level. The run also reported one high-severity dependency advisory; capture the full npm audit report and resolve/justify it before accepting the dependency set. No web build or Android build passed in this run.

Bootstrap CI evidence (2026-12-13): run `49146019043` successfully checked out the commit and installed Node.js 26.15.0 / npm 11.21.3, then stopped in setup-node because automatic npm caching requires a lockfile that does not exist yet. No package install, type-check or build ran. Disable setup-node's automatic package-manager cache during the bootstrap run; after the generated lockfile is reviewed and committed, caching may be enabled with the lockfile path.


### Validation required before implementation
- Verify Phaser's isometric/world-rendering suitability and performance on both target Android devices.
- Verify Capacitor Android build requirements and a GitHub Actions workflow that can produce an installable APK from a clean checkout.
- Verify Cloudflare Workers/Durable Objects/SQLite current free-tier quotas, WebSocket behavior, persistence limits, pricing and expected usage for this two-player game.
- Define secure account/invitation access, session ownership, equal player permissions, reconnect and conflict handling.
- Define world save transactions, backup/restore and migration/versioning.
- Confirm all package/runtime versions work together and can be maintained using the user's tablet-only workflow.
- Only after these checks and approval may dependencies be installed and the minimal two-phone technical prototype begin.

## Required development cycle
For each feature: plan → implement → test on both devices → fix → capture evidence when useful → update this plan → commit directly to main unless a different workflow is explicitly agreed.

## Rules
- Do not begin implementation until the complete game design and technical plan are agreed.
- Multiplayer and shared-world persistence are foundational; do not postpone them until the end.
- No feature is complete merely because code was written; it must be tested.
- Record significant design and technical decisions in the project documentation.
- Keep this plan concise and current.

### Proposed game-client architecture: module boundaries (2026-12-13)

Status: design proposal only. These boundaries are intended to prevent gameplay systems from becoming tightly coupled. They are not yet a final implementation contract and no code has been written.

Core principles:
- Keep rendering, gameplay rules, network transport, persistence and Android/platform integration separate. A rendering or backend replacement should not require rewriting the entire game.
- Use TypeScript strict mode and explicit data contracts between modules. Avoid circular imports; shared types belong in a small domain/contracts layer.
- Keep the simulation independent of rendering FPS. Rendering may run at the device's chosen frame rate; gameplay/network simulation uses controlled fixed or bounded ticks.
- Treat the shared world as authoritative on the server for persistent/shared mutations. Clients may predict local movement for responsiveness, but the server validates and reconciles authoritative state.
- Use stable entity IDs, world coordinates, timestamps/sequence numbers and versioned event/data schemas. Do not use screen pixels or renderer objects as saved game state.
- Deterministic world generation must use a stored seed and versioned generation rules so both clients load the same island layout and landmarks.
- Save compact domain state and durable changes, not screenshots, rendered frames or transient UI state.

Suggested module boundaries:
1. `app/`: application startup, scene lifecycle, dependency wiring and top-level error handling.
2. `core/`: shared domain types, IDs, clocks, deterministic random generator, event contracts, validation helpers and configuration.
3. `world/`: world coordinates, island/biome generation, terrain queries, navigation data, resource nodes and world streaming/visibility.
4. `rendering/`: Phaser scenes, camera, sprite/animation presentation, depth sorting, lighting/effects and asset loading. Must not own authoritative gameplay rules.
5. `entities/`: player, animal, item, building and vehicle domain models plus entity lifecycle; no Phaser GameObject references in domain models.
6. `simulation/`: movement, interaction, wildlife, ecology, weather, day/night, survival needs and other time-based rules, separated into bounded systems.
7. `construction/`: freeform placement, rotation, snapping assistance if later desired, collision/footprint checks, structural support and dismantling.
8. `items-inventory/`: item definitions, stack rules, equipment, backpacks, weight/dimensions, shared storage and cargo.
9. `crafting-production/`: recipes, workstations, production queues, machine links, power and automation.
10. `progression-story/`: skills, research, discoveries, journal entries, story flags and unlock conditions.
11. `multiplayer-client/`: authentication session state, invite/join flow, WebSocket client, reconnect, prediction/interpolation, message sequencing and client-side reconciliation.
12. `backend/` (server project/package): world session authority, authorization for the two equal owners, validation, rate limits, idempotent commands, durable writes and WebSocket lifecycle. Keep provider-specific Cloudflare adapters behind interfaces.
13. `persistence/`: versioned save schema, migrations, autosave policy, snapshots/checkpoints, integrity checks and backup/restore. Separate local cache from canonical cloud save.
14. `ui/`: HUD, inventory, map, construction panels, research, settings, accessibility and input mapping. UI sends commands to domain/application services; it does not mutate canonical world state directly.
15. `platform/`: Capacitor/native bridges, app lifecycle, safe-area/orientation, haptics/audio permissions and Android-specific behavior.
16. `observability/`: structured diagnostic events, performance counters, network statistics, crash context and privacy-safe tester reports.

Data flow proposal:
- UI/input -> application command -> local prediction (where safe) -> multiplayer command -> server validation -> authoritative state change/event -> broadcast compact delta -> clients reconcile and render.
- Read-only visual effects and animation stay client-side; shared inventory, construction, crafting, research, resource harvesting and world progression are validated by the authority.
- On reconnect, client authenticates, resumes the world session, receives a version/checkpoint plus missing deltas, validates its local cache and reconciles. If history is unavailable, load a canonical checkpoint.
- Persistence writes should be transactional and idempotent. A save checkpoint includes schema version, world seed/generator version, world revision, entity state, shared progression and a checksum/integrity marker. Frequent movement transforms should not each trigger a full database save; persist at a measured cadence and on important state transitions.
- Large worlds should be partitioned into island/region chunks for loading and visibility. The exact chunk size and active simulation radius require profiling; do not choose them from guesswork.

Rules and unresolved design questions:
- Decide which systems run authoritatively on the server and which can be client-only; define server tick rates and ownership of player movement.
- Define conflict policy for simultaneous building, storage transfers, crafting queues and shared interactions.
- Define entity/component representation and save format; choose event log vs snapshot strategy or a measured hybrid.
- Define world chunk size, island streaming, collision representation, depth-sorting rules and deterministic procedural generation versioning.
- Define how the world behaves if one player disconnects while the other continues, consistent with the previously agreed shared-world behavior.
- Validate whether this modular structure is appropriately sized for a two-player mobile game; avoid premature microservices or unnecessary abstractions.

Acceptance gate before coding:
- Produce a dependency diagram and explicit contracts for commands, events, entity IDs, world state, save schema and network messages.
- Review the design for circular dependencies and security boundaries.
- Only then propose the minimal vertical-slice scope and request the user's approval to begin implementation.

### Proposed authority and synchronization matrix (2026-12-13)

Status: proposal for architecture review; not a final gameplay/network contract.

- Server-authoritative shared state: world seed/version, island and landmark state, resource depletion/regrowth state, shared containers, item transfers, construction placement/removal, structural support outcomes, crafting/production queues, machine/power state, research unlocks, shared journal/story flags, wildlife population changes, world time/weather state and any persistent damage/loot.
- Server-validated player state: movement inputs and resulting position, interaction range, harvesting, combat outcomes, health/injury changes, revive actions, boat/vehicle control and inventory/equipment changes. Clients may predict immediate movement/animation, but the server validates and periodically corrects the canonical state.
- Client-only presentation: camera position/zoom, UI layout, input-device mapping, local sound, particles, cosmetic animation timing, visual quality settings and non-authoritative interface state. These must not change shared gameplay outcomes.
- Replication: send compact state deltas/events with entity IDs, sequence numbers and server timestamps. Batch/coalesce high-frequency transforms where possible; use interpolation for remote movement. Use reliable, idempotent commands for discrete actions such as building, item transfer, crafting start/stop, research contribution and revival.
- Conflict handling: the server serializes or transactionally validates conflicting shared mutations. For example, two players cannot both remove the same resource node or consume the same last item. A rejected command returns a clear reason and the client reconciles its predicted UI/state.
- Reconnect: after authentication, the server verifies world membership, resumes the session and provides a checkpoint plus missing changes when available. If the client's revision is too old or inconsistent, discard its stale shared-state cache and reload the canonical checkpoint. Never let a reconnecting client overwrite newer canonical world state with an old full snapshot.
- Offline behavior: while one player remains connected, the server continues the active shared session and the other player can reconnect. When both players leave, save a checkpoint and pause world simulation. This is aligned with the agreed shared-world concept; exact edge cases and session timeout still need definition.
- Security: never trust client-supplied inventory totals, crafting completion, damage, resource rewards, research unlocks or permissions. Validate every shared command on the server and bind it to an authenticated player and authorized world.

Open questions before approval:
- Whether player movement is fully server-simulated or input-validated with client prediction and server correction.
- Which low-impact visual/world effects may be approximated locally without affecting shared outcomes.
- How to handle temporary network partitions, duplicate commands, out-of-order messages and simultaneous disconnects.
- Exact server tick rate, snapshot/delta cadence, transform batching, interpolation delay and traffic budgets; these must be measured, not guessed.

### Proposed multiplayer transport and message protocol (2026-12-13)

Status: protocol design proposal, not a selected or tested transport implementation. WebSocket over TLS is the leading candidate for the persistent two-player session because it supports bidirectional messages through a single connection and fits the current Durable Objects candidate. The final transport, library and exact numeric limits remain open until provider compatibility, mobile network behavior and real traffic are measured.

#### 1. Connection and session lifecycle
- Each phone authenticates independently and establishes its own encrypted connection to the authoritative session service. Never share one player's access token with the other.
- The server binds the connection to authenticated account ID, player ID, world ID, session epoch and a server-issued connection ID. Every message is checked against that binding; client-supplied identity fields are informational and cannot override authentication context.
- A world has at most two authorized members. Either member can independently start/resume the shared world. One connected member keeps the session active; when both members have left and the disconnect/grace policy completes, the server commits a durable checkpoint and pauses simulation.
- Distinguish temporary network loss, app backgrounding, intentional leave, authentication expiry and server shutdown. They must not all be treated as immediate world shutdown.
- On reconnect, authenticate again or refresh the session securely, verify membership and session epoch, then reconcile from the server's committed world revision. Do not trust a cached "connected" flag from the client.
- Use heartbeat/lease messages to detect dead connections, but do not use a heartbeat as a gameplay tick. Timeout and grace values must be tuned against mobile radio sleep, Android background limits and observed network jitter.
- A reconnecting player resumes the same player identity and authoritative character state. Define a safe disconnected-avatar policy (protected/inert, no combat participation, no resource consumption) so the remaining player cannot exploit or accidentally harm the absent player.

#### 2. Versioned message envelope
Every application message uses a bounded, versioned envelope containing:
- protocol major/minor version;
- message type and message schema version;
- message ID and, where applicable, command ID;
- world ID and session epoch;
- connection-scoped sequence number;
- optional acknowledgement/highest contiguous received sequence and selective acknowledgement information;
- optional entity/region ID and expected entity/world revision;
- server timestamp or simulation tick where ordering/time semantics require it;
- payload length and validated payload.

Rules:
- The authenticated connection supplies the authoritative sender identity; never accept a payload field as proof of who sent it.
- Reject unsupported major protocol versions. Minor versions may add optional fields only under a documented compatibility policy.
- Validate type, field bounds, enum values, numeric ranges, message size and world membership before processing.
- Unknown optional message types may be ignored only when explicitly marked safely ignorable; unknown state-mutating commands are rejected.
- Use a correlation ID for request/result tracing. Do not include passwords, refresh tokens, invite secrets or unnecessary personal data in game messages or diagnostics.
- Define serialization only after comparing compact binary formats and JSON/typed-object formats for developer safety, payload size, debugging and implementation complexity. Do not prematurely lock a serialization library.

#### 3. Message classes and delivery guarantees
Separate traffic by semantics; one global reliable ordered stream for every update would allow a lost cosmetic/transform packet to delay unrelated gameplay.

**Reliable, idempotent commands/results**
- Build/remove/repair, item pickup/drop/transfer, crafting queue changes, research contributions, revive/treatment, loot claims, discovery unlocks, boat upgrades and other discrete state mutations.
- Each command has a globally unique command ID generated for that action attempt, an expected revision or precondition, and bounded validated parameters.
- The server stores/deduplicates committed command IDs for a defined retention window and returns the original result on retry. Reusing an ID with different content is rejected.
- Commands that change multiple records execute atomically. A successful response includes command ID, accepted status, authoritative revision, result code and compact delta/reference; a rejected response includes a stable reason code and current revision/state reference.
- Retry with bounded exponential backoff and jitter while the command remains valid. Do not create a new command ID for a retry of the same user action. Stop retrying when the server definitively rejects it or the session epoch changes.

**Sequenced, replaceable state updates**
- Player movement/aim/boat steering and other high-frequency state samples may use unreliable or latest-value delivery where supported. Include sequence/tick numbers so stale packets are discarded.
- If an update is lost, the next current state supersedes it; do not queue old movement samples and replay them late.
- Local player movement may be predicted for responsiveness. Remote players are interpolated from timestamped authoritative samples; extrapolation is short and bounded, then the client holds/requests fresh state.
- Server correction is explicit and measurable. Do not hide large corrections with long smoothing that leaves players visibly in the wrong place.

**Reliable ordered stream/state**
- Authentication/session events, checkpoint/revision changes, chunk baseline responses, schema/content negotiation and critical lifecycle transitions require reliable delivery or a request/response recovery path.
- Large region/chunk data should be chunked at the application layer with bounded piece count, transfer ID, checksums and resume/abort policy. A partially received region is never treated as complete.

#### 4. Sequence, acknowledgement and ordering
- Maintain independent sequence spaces per connection and traffic channel. A sequence number is monotonic within its defined epoch; reconnect starts a new connection epoch so old packets cannot be mistaken for current messages.
- Acknowledgements confirm receipt, not necessarily durable commit. For mutations, only the server's explicit committed command result confirms that the world change is durable.
- Reliable messages use acknowledgement/retry and bounded deduplication. Unreliable state samples use latest-sequence-wins semantics.
- Do not assume network arrival order equals gameplay order. The server serializes authoritative commands according to validation/commit order and records the resulting world revision.
- Entity/container/world revisions protect against stale writes. If the expected revision no longer matches, reject or safely re-evaluate the command according to its declared policy; never silently apply it to a different state.
- Time-sensitive actions include server tick/deadline validation. Client wall-clock timestamps are not trusted for combat, crafting completion, cooldowns or resource regeneration.
- Define wraparound behavior or use a sufficiently wide sequence representation with explicit epoch handling.

#### 5. Initial synchronization, deltas and reconnect
- After connection, negotiate protocol and content/schema compatibility, authenticate world membership and receive the current session/world revision.
- Load the minimum player-relevant region baseline, then subscribe to additional regions based on both players' positions and relevance rules.
- Each baseline carries world ID, session epoch, region key, generator/content version, baseline revision and integrity metadata. The client activates it only after complete validation.
- After baseline, apply ordered deltas newer than its revision. Detect gaps; request missing deltas if retained, otherwise discard the incomplete cache and request a new baseline/checkpoint.
- Use entity tombstones/removal revisions so a delayed stale packet cannot resurrect a removed object.
- On reconnect, compare the last confirmed server revision and cache version. The server decides whether to send missing changes or a fresh baseline; a client cannot choose an older checkpoint to overwrite the canonical world.
- If both players enter the same region, one canonical server state feeds both connections. Do not create per-client copies of wildlife, loot, containers or production.
- Bound delta history and define the fallback point where a full baseline is cheaper/safer than replaying many changes.

#### 6. Interest management and bandwidth control
- Replicate detailed state only for entities relevant to either player. The union of both players' interest areas drives shared simulation/replication; per-client visibility may still differ for presentation or discovery.
- Use distance/visibility/activity tiers: nearby entities receive detailed updates; medium-range entities receive reduced cadence/state; distant regions use population summaries or meaningful events rather than individual frame updates.
- Batch nearby entity transforms and coalesce repeated updates. Do not send one message per entity per render frame.
- Keep critical commands and results separate from replaceable movement traffic so movement bursts cannot starve item transfers, revives or saves.
- Apply bounded queues and backpressure. When congested, drop obsolete replaceable samples first; never drop a committed command result without a recovery/query mechanism.
- Compress only when measured payload size justifies CPU and memory cost on the two phones. Avoid repeatedly compressing tiny messages.
- Record per-message-type bytes, messages/sec, retransmissions, queue depth, RTT, jitter, packet loss/gaps, server processing time and correction magnitude. Use aggregate/privacy-safe telemetry.

#### 7. Movement cadence and prediction (candidate values only)
- Keep render FPS, local input sampling, local simulation, server simulation tick and network replication cadence independent.
- Benchmark server simulation candidates around 20 and 30 ticks/second. Benchmark movement replication around 10, 15 and 20 updates/second with adaptive coalescing; these are experiment points, not selected production values.
- Do not target 60 network updates/second merely because a phone renders at 60 FPS. Higher message rates can increase traffic, server work and battery use without reducing end-to-end latency.
- Client prediction should use the same movement constraints/constants version as the server where practical. The server remains authoritative for collision, terrain limits, speed, stamina/status modifiers and interactions.
- Reconcile using authoritative position/velocity/tick; apply small corrections smoothly and large corrections with a clear bounded recovery strategy. Record correction frequency and magnitude.
- Interactions such as harvesting, attacks, pickups and building placement are server-validated against authoritative position/range, not the predicted client position alone.
- Exact tick, interpolation buffer, prediction horizon, maximum tolerated RTT/jitter/loss and traffic targets remain open until two-device network tests.

#### 8. Failure, abuse and resource limits
- Validate every inbound message before expensive work; enforce per-connection and per-account rate limits by message class.
- Set hard bounds for payload size, nested collection size, command complexity, chunk transfer size, outstanding requests, retry count and queued bytes. Exact values are selected from provider limits and stress tests.
- Reject malformed, oversized, replayed, cross-world, unauthorized and stale-epoch messages. Avoid leaking whether another private world or account exists.
- Rate-limit invite redemption, reconnect attempts, chat-like user-generated content if added, and expensive world actions. No arbitrary client-supplied SQL or script execution.
- On server overload, preserve authoritative committed state and critical commands; degrade distant detail/optional effects before compromising consistency.
- Define behavior for server restart, provider outage, database timeout, half-open WebSocket, app background/kill, airplane mode, rapid reconnect and simultaneous disconnect.
- Ensure disconnect does not duplicate pending commands: client queries command status by existing command ID before retrying uncertain mutations.

#### 9. Required protocol verification
- [ ] Select transport and serialization after checking the chosen backend's supported connection lifecycle and limits.
- [ ] Define exact envelope fields, encoding, schema compatibility and message type registry.
- [ ] Define sequence/ack windows, deduplication retention, retry/backoff and command-result query behavior.
- [ ] Define reliable vs replaceable message classes and ordering domains.
- [ ] Define baseline/delta retention, gap detection, tombstones and chunk transfer recovery.
- [ ] Define interest-management tiers, batching, backpressure and per-message bandwidth budgets.
- [ ] Choose server tick, movement send cadence, interpolation buffer and prediction/reconciliation parameters from measured tests.
- [ ] Define timeout/grace/heartbeat behavior for Android backgrounding, mobile radio loss and reconnect.
- [ ] Define payload, rate, queue and outstanding-request limits against actual provider limits.
- [ ] Test duplicate, reordered, delayed, dropped and corrupted messages; packet loss, jitter, high RTT, app kill, server restart and simultaneous disconnect.
- [ ] Verify both clients converge to identical canonical state after command conflicts, reconnect and checkpoint restore.

### Proposed world persistence, checkpoints and recovery design (2026-12-13)

Status: design proposal only. No database, save system, backup job or code has been installed or configured.

Goals:
- The canonical shared world belongs to the online service, not to either phone. Both players can recover the same world from either device after authentication.
- A phone is a client/cache, never the sole owner of the only valid save. A stale or damaged local cache must never overwrite a newer server revision.
- Preserve shared base construction, storage/inventory, crafting queues, research, discoveries, world seed/generator version, player state and relevant environment/wildlife state.
- When both players leave, finish/verify a durable checkpoint and pause world simulation. If one player remains connected, the active session continues and the other can reconnect later.

Proposed write model:
- Treat important player actions as validated, idempotent commands with unique command IDs and expected world/entity revisions. Examples: build/remove, move item, consume resource, start/claim crafting, contribute research, revive.
- The authoritative server validates permissions and game rules, applies each accepted mutation atomically, advances the world revision and emits a compact durable change record.
- Duplicate command IDs return the original result rather than applying the action twice. Conflicting commands are rejected or serialized; clients receive the authoritative result and reconcile.
- Do not persist every rendered frame or every movement transform as an individual database transaction. Use a measured cadence for player/world transforms and immediate durable writes for important discrete mutations. Define acceptable recovery-point loss for transient movement separately from critical inventory/building actions.
- Use a hybrid persistence approach: durable ordered change records for important mutations plus periodic full canonical checkpoints. Keep the event/change history bounded by checkpointing and pruning only after verifying the checkpoint is durable and restorable.

Checkpoint proposal:
- Each checkpoint has world ID, monotonically increasing world revision, schema version, world-generation version and seed, creation time, entity/system state, and integrity metadata (checksum or equivalent).
- Create checkpoints periodically, after safe shutdown when both players leave, and before risky schema migrations or major world operations where practical.
- Checkpoint creation must be atomic from the reader's perspective: clients should see either the previous complete checkpoint or the new complete checkpoint, never a partially written save.
- Save metadata and data with a clear committed marker/revision. Validate integrity before marking a checkpoint current.
- Keep a small rolling set of recent checkpoints plus selected milestone/manual backups. Exact count, cadence and retention are open until storage and cost budgets are calculated.

Recovery proposal:
- On reconnect, authenticate and verify membership, fetch current world revision and compare the client's cached revision.
- If the cache is behind, apply missing ordered changes when available; otherwise download the latest valid checkpoint and subsequent changes.
- If local cache is corrupt or incompatible, discard/rebuild it from the canonical server state. Never upload an old full client snapshot as a recovery shortcut.
- If a save transaction is interrupted, use transaction boundaries/committed revision metadata to ignore incomplete writes and recover the last valid checkpoint plus committed changes.
- If the latest checkpoint fails integrity validation, fall back to the newest earlier valid checkpoint and replay only verified committed changes after it. Record diagnostics for the failure.
- Provide an explicit user-confirmed restore flow for manual backups; restoring an older backup should create a new world revision/restore point and must not silently erase the current state.

Schema evolution and operations:
- Every save has an explicit schema version. Migrations are ordered, testable and preferably run on a copy or transaction before becoming current.
- Keep a backup before migration. If migration fails validation, retain the previous version and do not mark the migrated state current.
- Define limits for save size, checkpoint duration, write rate, recovery time and retention. Monitor storage, SQL rows/reads/writes, server compute and network traffic against the provider's actual free quotas.
- Use privacy-safe diagnostic logs: record world/revision/command IDs and error categories, not secrets or unnecessary personal data.
- The exact Cloudflare storage layout, SQLite transaction behavior, backup export/restore path and free-tier cost must be validated before selecting the provider as final.

Open decisions:
- Autosave/checkpoint cadence and the maximum acceptable loss of transient movement state.
- Number and retention period of automatic, manual and milestone backups.
- Whether manual backups are stored in the same provider or exported to a separate user-controlled location; avoid a single-provider-only recovery assumption if feasible.
- Exact world-save schema, event/change record format, transaction boundaries and maximum save size.
- What happens if a player requests restore while the other player is online; proposed default is to require both players to leave and explicit confirmation from the world owners.
- Recovery-time target and user-facing messaging after corruption or a failed migration.

Required persistence tests before release:
- Kill the app during a save, disconnect during a mutation, force duplicate/out-of-order commands, simulate database/write failure and reconnect both devices.
- Verify that accepted important actions are not lost or duplicated, stale clients cannot overwrite newer data, incomplete checkpoints are ignored, corrupt checkpoints fall back safely and backups can actually be restored.
- Run repeated save/restore and schema migration tests using seeded test worlds; verify both clients see identical restored state.

### Proposed authoritative world-server runtime and simulation lifecycle (2026-12-13)

Status: logical runtime design for architecture review only. This describes responsibilities and lifecycle, not a deployed always-running server or a final Cloudflare implementation. A per-world authoritative session actor/worker is the leading model; its exact runtime, scheduling guarantees, CPU limits, hibernation behavior and persistence integration must be validated against the selected provider.

#### 1. One authoritative world session
- Treat each private two-player world as one logical authority boundary with a stable world ID, one active session epoch and a monotonically increasing committed world revision.
- At most one authoritative simulation instance may commit mutations for a world at a time. Use provider-supported single-owner/serialized execution or an explicit lease/fencing mechanism; never rely on both phones agreeing who is host.
- The phones are presentation/input clients. Neither phone runs a privileged host simulation, and neither can write canonical world state directly.
- The session runtime owns command validation, world mutation ordering, simulation scheduling, state replication, connection leases and save/checkpoint coordination. Durable database state remains the recovery source; in-memory runtime state is a cache of committed state plus clearly tracked uncommitted transient simulation.
- Bind every runtime activation to a session epoch/fencing token. After restart or ownership change, messages from an older epoch are rejected so a stale runtime cannot commit alongside its replacement.
- Keep world-specific state isolated. A failure, overload or malformed command in one world must not corrupt another world or leak its data.

#### 2. Session lifecycle state machine
Use explicit server-owned states, not a client-controlled boolean:
- **Paused:** both members are offline; simulation is stopped; the last valid committed checkpoint/revision is authoritative.
- **Starting:** a member authenticates and requests resume; server acquires exclusive world authority, loads metadata/checkpoint and required changes, validates versions/integrity, creates a new session epoch and prepares region state.
- **Running:** at least one authorized player is connected; accepted gameplay commands and active-world simulation proceed.
- **Degraded:** the session remains authoritative but is under pressure or has a recoverable dependency issue; optional/distant simulation and cosmetic replication may be reduced while critical commands and persistence remain protected.
- **Stopping:** both players have intentionally left or their connection leases expired after a grace period; stop accepting new gameplay commands, resolve in-flight transactions, persist final clock/system state and publish a verified checkpoint.
- **Recovering:** runtime restart, database interruption or integrity problem requires reload from the latest valid checkpoint plus committed changes. Do not accept gameplay mutations until authority and state are verified.
- A transition is committed by the server and associated with a session epoch/revision. Client UI may display a requested transition but cannot declare it complete.
- If final checkpoint creation fails, retain the previous valid recovery point, report that save/pause is not yet confirmed, and retry safely. Do not silently mark the world paused while accepted changes remain only in volatile memory.

#### 3. Command processing pipeline
Every discrete gameplay action follows the same auditable path:
1. Authenticate connection and verify current session epoch, world membership and action permission.
2. Validate message schema, size, rate limit, command ID and payload hash.
3. Check expected entity/container/world revision and any required preconditions.
4. Validate gameplay rules against authoritative state: distance, line of interaction where relevant, tool/equipment, inventory, stamina/health, recipe unlock, structure support, collision, station availability and resource availability.
5. Calculate the complete mutation without publishing partial state.
6. Commit coupled records, processed-command result and ordered world change in one transaction or an explicitly recoverable durable workflow.
7. Only after commit, update the runtime's committed revision and publish result/deltas to connected clients.
8. If the result is uncertain because the connection/database response was interrupted, query by the same command ID; never repeat the action under a fresh ID until its outcome is known.
- High-frequency movement samples are not treated as durable discrete commands. They feed the authoritative movement simulation and are persisted at a measured cadence/checkpoint boundary.
- A rejected command returns a stable reason code and relevant current revision; client prediction/UI is reconciled to authoritative state.
- Expensive generation, large exports and other work that may exceed a single bounded request must run as resumable, versioned jobs with progress and idempotent steps, not as one unbounded transaction.

#### 4. Simulation scheduling and time domains
Keep these clocks separate:
- **Render clock:** each phone's local frame presentation; never authoritative.
- **Input/network clock:** local input sampling and message delivery; adaptive to device/network conditions.
- **Simulation clock:** server-owned active-world time and simulation steps.
- **Persistence clock:** checkpoint/backup scheduling and durable command commits.
- **Real UTC clock:** audit timestamps, invitation expiry, connection leases and operational monitoring; not a substitute for in-game time.

Rules:
- In-game time advances only while the shared world is Running, unless a separately approved bounded offline-progression rule is later defined.
- When both players leave and the world reaches Paused, day/night, weather transitions, animal movement, crafting timers, machine production, crop growth, spoilage, fuel use and hazards stop by default. This is consistent with the confirmed "world pauses" rule.
- The existing idea of limited plant regrowth while away is an unresolved exception, not permission for full offline simulation. Decide later whether any bounded, deterministic elapsed-time catch-up is allowed for selected systems; if approved, it must have explicit caps and must not consume resources or create dangerous catch-up outcomes unexpectedly.
- Use a monotonic server clock for elapsed simulation intervals while Running. Wall-clock jumps, device time changes and client timestamps cannot accelerate or rewind the world.
- Store world simulation time and last committed simulation tick in durable state. On restart, resume from committed simulation state; do not infer a huge elapsed simulation interval from the time the server was down.
- Sleep-to-morning is a separate gameplay action requiring both players' agreement. It is not a server shutdown or an implicit clock jump.

#### 5. System update tiers and bounded work
Do not run every world entity at full detail on every simulation step:
- **Tier 0 – critical nearby:** players, nearby collision, active combat, interaction targets, nearby wildlife and machinery currently affecting player-visible outcomes. Update at the required gameplay cadence.
- **Tier 1 – active region:** nearby but non-critical wildlife, crops, production facilities, resource nodes and local weather effects. Use lower or event-driven cadence where safe.
- **Tier 2 – distant region:** population/ecosystem summaries, distant production summaries and regional weather state. Use coarse aggregated updates or scheduled events, not per-creature/per-machine frame simulation.
- **Tier 3 – inactive region:** retain durable state and process only explicitly required deterministic events when the region becomes active; do not simulate every decorative or distant entity continuously.
- Interest management must consider the union of both players' active regions for shared simulation. A region cannot be treated as inactive merely because one client cannot see it if the other player is there or a shared system depends on it.
- Schedule work in bounded batches with per-step CPU/entity limits. Spread expensive work over multiple ticks; never block movement/critical commands on full-world wildlife, terrain or backup processing.
- Use deterministic ordering for systems that mutate shared state: stable entity/system ordering, explicit phase order and seeded random streams. If cross-device/client visual effects are approximate, keep them out of canonical outcomes.
- Prefer event-driven transitions for timers (crafting completion, spoilage thresholds, crop stages, weather phase changes) where possible, while still validating due events against authoritative simulation time and current entity revision.
- Catch-up after a brief runtime pause must be bounded. If elapsed active time must be reconciled, process a limited number of steps or deterministic aggregated events and expose backlog; never execute an unbounded loop that can exhaust the runtime.

#### 6. Suggested server tick phases
A candidate logical order for one authoritative simulation step:
1. Drain and validate bounded inbound commands/input samples.
2. Apply accepted discrete commands in a deterministic commit order.
3. Advance authoritative player movement and collision.
4. Resolve interactions/combat/health effects whose preconditions depend on the new positions.
5. Advance nearby wildlife AI and immediate ecosystem interactions.
6. Advance active production, power, farming and survival timers.
7. Apply world clock, weather and environment transitions due for this step.
8. Resolve queued world events and update region/entity revisions.
9. Publish compact replication batches and command results after committed state is known.
10. Schedule persistence/metrics work without blocking the next critical step.

This order is a proposal; exact phase dependencies must be reviewed per system. Durable mutations still obey transaction boundaries and must not be assumed committed merely because a simulation phase ran.

#### 7. Restart, overload and provider failure
- On process/runtime restart, acquire a new fenced session epoch, load the latest verified checkpoint, replay only committed change records after its revision, restore due-event queues and validate schema/content/generator compatibility before accepting commands.
- Any uncommitted in-memory simulation work may be discarded and recomputed from the last committed state. Define acceptable recovery-point loss for transient movement separately from critical actions; accepted durable actions must not be lost.
- On database unavailable/timeout, stop accepting mutations that cannot be durably committed. Do not acknowledge success optimistically. The client should show a clear reconnect/saving state and retain command IDs for outcome queries.
- On high CPU/queue pressure, reduce distant/detail simulation and optional effects first, coalesce replaceable movement updates and apply backpressure. Preserve command validation, critical nearby simulation, world consistency and durable commits.
- If a provider limit is approached, reject/defer non-critical work with bounded retry rather than allowing memory/CPU/queue growth without limit.
- Record restart reason, session epoch, last committed revision, checkpoint ID, queue depth, tick duration, skipped/deferred work and error categories without logging secrets.
- Provider-specific behavior such as hibernation, alarms/timers, CPU accounting, websocket lifecycle, SQLite transaction limits and storage quotas must be tested before relying on it for this state machine.

#### 8. Required server-runtime verification
- [ ] Define exact state transitions, lease/grace rules and simultaneous disconnect behavior.
- [ ] Prove only one fenced runtime can commit a world at a time, including crash/restart races.
- [ ] Verify accepted commands are durable before acknowledgement and uncertain outcomes are recoverable by command ID.
- [ ] Test world pause/resume: all simulation domains stop when both players leave and resume without unintended offline catch-up.
- [ ] Decide whether limited plant regrowth during offline pause is retained, removed or implemented as bounded catch-up.
- [ ] Measure tick duration, CPU, memory, active entity counts and queue pressure for realistic worst-case worlds.
- [ ] Test tier changes as players travel between islands and when players are in different regions.
- [ ] Test overload, database outage, provider restart, app backgrounding, mobile disconnect and repeated reconnect.
- [ ] Verify distant/inactive simulation cannot change shared state in a way that surprises or disadvantages either player.
- [ ] Validate actual provider scheduling/hibernation/SQLite semantics and free quotas with a representative workload before selecting the runtime platform.

### Proposed world database, transaction and backup architecture (2026-12-13)

Status: logical storage proposal for architecture review only. Cloudflare Durable Objects with SQLite remains a candidate, not an approved provider or proven free deployment. No database, bucket, schema, credentials or backup job has been created. Provider-specific quotas, transaction behavior, maximum record sizes, export/restore mechanisms and pricing must be revalidated before approval.

#### 1. Storage responsibilities and source of truth
- The authoritative world is a server-owned aggregate identified by stable `worldId`. Neither phone is the source of truth. Local device storage is a disposable cache and may hold settings, downloaded region data and pending command IDs, but never overrides a newer server revision.
- Separate immutable game content definitions (items, recipes, building types, species, biome definitions, balance data) from mutable world instances. Version immutable content bundles and store the required content/ruleset version with the world.
- Store small, frequently queried authoritative records in transactional database rows. Store large checkpoint exports, backup packages and possibly generated immutable region payloads in object storage only if measured size/access patterns and provider limits justify it.
- Do not store one unbounded JSON document containing the entire archipelago, all entities and all player inventories. Partition by world and stable entity/region keys; page and bound every collection.
- Avoid introducing multiple databases or distributed transactions in the first version. Prefer one transactional authority boundary per shared world until measurements prove a need to partition it.

#### 2. Logical record/table catalogue
The following is a logical catalogue, not final SQL DDL. Exact columns, types, indexes, foreign keys and normalization remain to be formalized.

**World and access**
- `worlds`: world ID, seed, generator/content/ruleset versions, schema version, current committed world revision, session epoch/status, simulation clock, latest checkpoint ID/revision, creation/update timestamps.
- `world_members`: world ID, player ID, account subject reference, membership status, joined time, invitation reference and equal gameplay permission profile. Unique constraint on (world ID, player ID); enforce a maximum of two active members transactionally.
- `invitations`: invitation ID, world ID, inviter player ID, secret hash, created/expiry times, redemption/revocation state and attempt counters. Never store the raw invitation secret.
- `sessions`: world ID, session epoch, active connection/player leases, last heartbeat/activity, running/paused state, shutdown/checkpoint status and lifecycle timestamps. Connection leases expire; they do not prove durable world state.

**Player and shared world state**
- `player_profiles`: stable player ID, account subject reference, validated character appearance and permitted profile fields. Authentication secrets remain with the identity provider.
- `player_world_states`: world/player IDs, canonical position/rotation, island/chunk, health/status, needs, skills, equipment references and authoritative revision. Use a composite key and ensure exactly one current row per player/world.
- `world_chunks`: world/island/chunk key, generated content version, mutable revision, bounded terrain/region metadata, load/dirty state and references to larger payloads if required.
- `world_entities`: world/entity IDs, entity type/definition ID, island/chunk, canonical transform, state version/revision, lifecycle status and bounded type-specific state. Query by world+region and entity ID; do not make display name the key.
- `world_containers` and `container_items`: container identity/type/capacity and item definition/instance/count/condition/location/slot data. Enforce item quantity, capacity and unique ownership/location invariants in the same transaction as transfers.
- `world_system_state`: bounded per-world subsystem state such as shared research, story flags, discovered map metadata, world clock and weather. Split high-growth or high-churn collections into dedicated keyed tables rather than a giant row.
- `world_jobs`: crafting/production job IDs, station/container references, recipe version, inputs reservation, progress/state and completion result. Inputs and outputs are committed atomically with job transitions.
- `world_changes`: ordered committed change records with world revision, command ID, actor, change type, bounded payload/reference and commit timestamp. Retain only the window needed for reconnect/replay; prune only after a newer verified checkpoint makes the records unnecessary.
- `processed_commands`: world ID, command ID, authenticated actor, payload hash, result code, committed revision and bounded response reference. Unique (world ID, command ID); reject same ID with different payload hash. Retention must cover realistic retry/reconnect windows.
- `checkpoints`: checkpoint ID, world ID, covered revision, schema/content/generator versions, creation/commit status, checksum, byte size and data location. A checkpoint is not current until fully written and verified.
- `backup_manifests`: backup ID, world ID, source checkpoint/revision, format version, checksum, storage location, creation/verification/retention status. Keep backup metadata separate from live mutable rows.
- `schema_migrations`: migration ID/version, from/to schema versions, execution status and timestamps. Never mark a migration complete before validation and commit.

#### 3. Transaction boundaries and concurrency
- Treat one accepted discrete gameplay command as a transaction: validate membership/permissions, expected revisions, game rules and capacity; mutate all affected records; advance the world revision; record the command result and change record; then commit.
- The transaction must include every coupled effect. Example: transferring an item updates source and destination containers, item ownership/location, both relevant revisions, processed-command result and world change record together. There must be no state where the item is duplicated or lost.
- Crafting start reserves/consumes inputs and creates the job atomically. Completion creates outputs and updates job/station/container state atomically. A retry returns the prior result and never consumes inputs twice.
- Building placement/removal validates materials, placement/collision/structural rules and relevant region revision before committing entity state, inventory consumption/refund and change record together.
- Simultaneous commands touching the same resource/container/entity use optimistic revision checks and a serialized/transactional conflict policy. A stale expected revision is rejected with a stable conflict result or revalidated under an explicitly documented rule.
- Keep transaction scope bounded to a single world authority/storage boundary. Avoid multi-world or cross-provider atomic transactions. If an operation cannot fit one transaction, design it as a durable state machine with idempotent steps, explicit pending status and recovery.
- Do not hold database transactions open while waiting for network clients, external services, timers or user input. Validate and commit server-side, then publish the committed result.
- Publish deltas only after commit. If the connection drops after commit but before the response, the client queries/retries using the same command ID and receives the recorded outcome.

#### 4. Checkpoint creation and atomic publication
- A checkpoint captures a consistent committed world revision, not a mixture of records from different revisions. Define a snapshot boundary and ensure writes occurring during export are either included in that revision or represented by later change records.
- Build checkpoint data from a consistent database snapshot or a revision-fenced export. Include world metadata, member/player world state, mutable chunks/entities, containers/items, jobs, progression/story/ecology state and required version identifiers. Exclude credentials, connection tokens and client-only presentation state.
- Write the checkpoint to a temporary/unpublished location, calculate and verify checksum/size, then atomically publish a manifest/pointer referencing the complete artifact. Readers continue using the previous valid checkpoint until publication succeeds.
- After publication, retain all change records after the checkpoint revision. Prune older records only after restore verification and after no active reconnect/recovery operation needs them.
- Checkpoint cadence is a measured trade-off among world size, write amplification, storage, recovery time and provider quotas. Do not select a fixed interval before measuring representative worlds.
- When both players leave, stop accepting new gameplay mutations, resolve or reject in-flight commands, commit a final checkpoint, verify its committed marker, and only then mark the world paused. If checkpointing fails, preserve the last valid checkpoint and surface a recoverable error; never falsely report a successful save.

#### 5. Backup, restore and portability
- A checkpoint is operational recovery; a backup is an independently retained recovery copy. Do not count multiple references to the same underlying data as independent backups.
- Keep a small rolling set of automatic backups and selected user-confirmed milestone/manual backups. Retention count, age and total storage budget remain open until provider costs and export paths are known.
- Prefer an exportable, versioned backup package with manifest, checksums and documented content dependencies. Avoid a format that can only be read by a live provider-specific runtime.
- Candidate design: object storage (for example, Cloudflare R2) for immutable checkpoint/backup artifacts, with transactional SQLite rows holding manifests and current pointers. This is only a candidate; verify free allowances, egress/operation costs, object limits, retention behavior and portability before selecting.
- Restore must be explicit and create a new monotonically increasing world revision/restore event. Preserve the pre-restore state as a recovery point where possible. Do not silently roll back while the other player is connected; the proposed safe default is to require both players offline and confirmation before restore.
- Test backup download, checksum validation, restore into an empty test world, migration from older schema and cross-provider export/import before release.

#### 6. Indexing, growth and operational limits
- Define indexes around real access patterns: world ID + entity ID; world + island/chunk; world + container; world + revision; world + command ID; world + checkpoint revision; account subject + membership. Add indexes only where query plans and measurements justify their write/storage overhead.
- Use bounded pages and cursors for entity lists, inventory/container contents, change replay and backup listings. Never load every world entity into one response.
- Define per-world caps for members, active regions, entities, container items, queued jobs, change-log retention, pending commands and backup bytes. Caps must be gameplay-safe and derived from measured storage/CPU/network budgets.
- Track database size, row counts, query latency, transaction duration/conflicts, write volume, checkpoint duration/bytes, backup bytes, restore duration, storage operations and provider quota headroom.
- Apply TTL/retention only to data that is safe to expire (for example, old connection leases and expired/redeemed invitation metadata after audit retention). Never apply generic TTL to world entities, inventory, command deduplication still in retry window or recovery artifacts.
- Define privacy retention and deletion separately for account data, diagnostics and world saves. Do not log credentials, invitation secrets or full private account details.

#### 7. Required database and recovery verification
- [ ] Select the provider only after verifying current free-tier quotas, transaction/SQLite behavior, storage/object limits, backup/export and data portability.
- [ ] Convert the logical catalogue into formal schemas, indexes, constraints and migration scripts.
- [ ] Prove atomic item transfer, crafting reservation/completion, building placement and simultaneous resource claims under concurrent requests.
- [ ] Prove duplicate command retries return the same result and never duplicate or lose items/resources.
- [ ] Crash/fail during transaction, checkpoint export, checksum validation and manifest publication; verify previous valid state remains recoverable.
- [ ] Restore a backup into a clean environment and verify world/player/entity/container counts, revisions, checksums and both clients' resulting state.
- [ ] Test schema migration on a copy, including failed migration rollback and restoration from pre-migration backup.
- [ ] Measure realistic world growth, query patterns, write rate, checkpoint duration, storage, restore time and quota headroom.
- [ ] Test two simultaneous players performing conflicting actions, one-player disconnect, both-player shutdown and reconnect from stale local caches.
- [ ] Document independent export/import procedure and verify the project is not irreversibly locked to one provider.

### Proposed account, invitation and private-world security design (2026-12-13)

Status: proposal only; authentication provider and exact account UX are not selected. No auth service, credentials, secrets or code have been configured.

Identity and membership:
- Each player has an independent account and stable user ID. A world has one stable world ID and exactly two member slots for this co-op project.
- Both members have equal gameplay permissions: build, dismantle, craft, use shared storage, research, operate facilities and continue/resume the world. Technical account recovery and world security controls must not create an in-game progression advantage.
- Membership is an explicit server-side relationship between authenticated user IDs and the world ID. Knowing or guessing a world ID is never sufficient to join.
- The initial world creator does not become a privileged gameplay owner by default. Both members can initiate/resume the shared world once their membership is established, consistent with the earlier equal-access decision.
- No public matchmaking or public world discovery is required for the initial release.

Invitation flow proposal:
- An authenticated member creates an invitation for the one remaining member slot.
- Generate a high-entropy, single-use invitation token; display a human-enterable short code only as a presentation form if it retains sufficient entropy and is protected by strict attempt limits.
- Store only a cryptographic hash of the invitation secret server-side, with world ID, inviter ID, creation time, expiry and redemption status.
- Invitation expires after a short defined period, is invalidated after successful redemption or explicit revocation, and cannot be redeemed more than once.
- Redemption requires an authenticated account, server-side verification, an available member slot and explicit confirmation of joining the named world. Rate-limit failed guesses and avoid revealing whether a guessed code belongs to a particular world.
- Once redeemed, bind the invited account's stable user ID to the world membership. Reinstalling the app or changing phones must not remove membership.

Authentication and sessions:
- Prefer a maintained identity provider or a carefully reviewed authentication implementation rather than inventing password cryptography.
- Never store plaintext passwords or long-lived access tokens in game data, logs, analytics or repository files. Store provider secrets only in server-side secret storage; never commit them to GitHub.
- Use TLS for all authentication and game traffic. Use short-lived access credentials and a secure refresh/revocation strategy suitable for Android app lifecycle.
- Keep authentication credentials separate from the world save. Logging out, reinstalling or clearing local cache must not delete the canonical world or membership.
- Provide account recovery that does not depend solely on the original phone. Exact email/passkey/provider choice remains open and must be assessed for free-tier constraints, privacy, availability and ease of use.
- Do not request unnecessary personal information. Do not expose email addresses or private account details to the other player by default.

Authorization and abuse protection:
- Every WebSocket connection and every world command must be authenticated and checked against the world membership and action permissions on the server.
- Enforce the two-member limit server-side, not only in the user interface.
- Validate world IDs, entity ownership/permissions, command payload sizes, action rates and invitation attempts. Reject malformed, oversized, replayed or unauthorized commands.
- Use command IDs/nonces and session expiry to reduce replay risk. Revoke active sessions after account security events where supported.
- Keep security logs privacy-minimal: event type, time, world ID, relevant command/session identifier and outcome; never log passwords, invitation secrets or access tokens.
- Provide a way to revoke an unused invitation and a clear process for recovering access if one account is compromised. Removing a member or transferring world membership is a sensitive action and needs a separately designed confirmation/recovery policy.

Open decisions before implementation:
- Choose account sign-in method (email/password, passkey, or supported identity provider) after checking cost, availability, account recovery and Android compatibility.
- Decide invitation code length/format, expiry, retry limits and whether a link/QR is offered in addition to manual entry.
- Decide how account recovery and compromised-account recovery work without risking accidental loss of the shared world.
- Decide whether both players must approve any future member removal, account transfer or manual world restore; initial design should prohibit adding a third member.
- Validate provider security features, data location, free limits and privacy policy before selecting an authentication vendor.

Required security tests:
- Attempt joining with invalid, expired, redeemed, revoked and guessed invitation codes.
- Attempt third-member join, unauthorized world ID access, forged player IDs, expired/revoked tokens, replayed commands and cross-world requests.
- Verify both authorized accounts can independently resume the same world and have equal gameplay permissions.
- Verify reinstall/new-device login restores membership without uploading stale local world data.
- Verify a compromised/revoked session cannot continue sending commands and that secrets never appear in logs, builds or repository history.

### Proposed deterministic archipelago and island generation design (2026-12-13)

Status: proposal for review; no generator code or map assets have been created. The confirmed target is an archipelago of approximately 20–30 islands, with a hybrid procedural layout/terrain system and handcrafted story landmarks.

Design goals:
- Generate one coherent tropical archipelago, not a random scatter of identical island stamps.
- Preserve the confirmed mix of small, medium and a few large islands, with varied coastlines, elevation, vegetation, beaches, cliffs and navigable water.
- Keep the opening shipwreck beach and major narrative locations deliberately authored so the opening and mystery beats remain readable and reliable.
- Ensure both phones see exactly the same world layout, resource-node identities and persistent discoveries.
- Keep generation, simulation and rendering separate; a graphics-quality setting must not change gameplay geography or resource outcomes.

Deterministic world identity:
- At world creation, the authoritative service creates and stores a high-entropy world seed plus explicit world-generator, content and ruleset versions.
- Use a documented deterministic pseudo-random generator and stable generation order. Avoid platform-dependent floating-point decisions for authoritative placement where they could produce divergent results; use quantized/fixed-point decisions or server-authored results for critical placements.
- The seed alone is not enough: persist generator version, biome/content definitions version and relevant generation parameters. A later game update must not silently regenerate an existing world differently.
- The server owns the canonical generated world and persistent changes. Clients may reproduce static visual terrain from the same seed/version for efficiency, but must verify version and load authoritative changes for resources, buildings, discoveries and other mutable entities.
- Assign stable IDs to islands, regions, landmarks and generated resource nodes so save files and network deltas remain valid across reconnects and app restarts.

Macro archipelago layout proposal:
- Generate a broad archipelago shape using a few large-scale spatial influences (for example, island clusters, gaps, sheltered channels and open-water routes) rather than uniform random positions.
- Place approximately 20–30 islands using size classes: many small islands, a substantial number of medium islands and a few large islands. Exact counts and world dimensions remain open.
- Apply minimum separation and navigable-channel constraints so islands do not overlap and boats can pass through meaningful routes.
- Create a few natural clusters and distinctive travel corridors, with some remote islands reserved for later progression and higher-risk expeditions.
- Use authored placement constraints for the starting island, story-critical islands and major facilities; procedural placement fills the remaining space around those anchors.
- Avoid hard-coded progression walls in the world layout. Equipment-gated hazards and deep-water routes may provide progression, but players should retain freedom to explore accessible areas.

Island shape and terrain proposal:
- Generate island outlines from a small number of broad shape controls combined with multi-scale noise and erosion-like smoothing. Avoid obvious repeated circles, square edges or noisy coastlines.
- Build terrain from a low-frequency elevation field, then add localized ridges, hills, cliffs, valleys, beaches and sheltered coves. Use slope and elevation masks to guide vegetation, rock exposure, beaches and buildable areas.
- Use distinct coastline profiles: shallow sandy beaches, rocky shore, steep volcanic edges and mangrove wetlands where biome rules call for them.
- Use deterministic drainage/lowland rules to place streams, ponds or wet ground only where the island's elevation and rainfall support them; do not scatter water features without terrain logic.
- Keep freeform building placement compatible with terrain queries, slope checks and collision/navigation data. Visual terrain detail must not create invisible gameplay blockers.
- Generate underwater terrain as a continuation of island bathymetry, with reefs, shelves, drop-offs, underwater caves and deeper regions placed according to authored constraints and biome rules.

Biome assignment and transitions:
- Use the confirmed biome families: tropical jungle, white-sand beaches, volcanic, rocky, mangrove, mountainous, abandoned technological islands and underwater environments.
- Smaller islands are generally dominated by one primary biome; larger islands can contain multiple connected biome zones and gradual transitions.
- Select biome using island role, latitude/region, elevation, moisture, geology and authored story constraints rather than a single random label.
- Biome rules define vegetation palettes, ground materials, wildlife pools, resource families, weather modifiers and environmental hazards.
- Underwater is treated as a connected marine environment with depth zones, not as a normal land biome.
- Keep transitions blended through terrain/material/vegetation rules so biome boundaries do not appear as abrupt square patches.

Handcrafted content and points of interest:
- Reserve authored anchor locations for the starting shipwreck beach, major story labs, key ruins, unique landmarks and critical progression discoveries.
- Procedural placement may vary the surrounding terrain and secondary details, but must preserve required approach paths, interaction spaces, sightlines and quest prerequisites for authored locations.
- Use a set of designed landmark modules with constrained placement rules for secondary ruins, wrecks, caves, small camps and resource sites. Rotate/reflect only where the design remains valid; do not randomize away authored storytelling.
- Ensure critical story objects and required progression resources have guaranteed reachable placements. Optional rare loot and minor points of interest may use weighted random placement.
- Record each generated landmark's stable ID and seed-derived placement in world metadata so both clients and future saves refer to the same object.

Resources, ecology and navigation:
- Place resource nodes using biome suitability, terrain slope, water proximity, rarity and spacing rules. Avoid dense clumps beside empty expanses; use spatial distribution constraints and local density targets.
- Critical early-game resources must be available near the starting area in sufficient quantities, while rare materials can require expeditions and technology.
- Resource placement must respect traversal and construction: do not place harvestable nodes inside essential paths, story interactions or impossible-to-reach terrain.
- Generate wildlife habitat zones and initial populations from biome suitability and carrying-capacity rules. Persistent population changes are saved by the authoritative world, not regenerated on reconnect.
- Generate navigation data alongside terrain: walkable regions, steep-slope restrictions, water/boat passages, shoreline transitions, cave entrances and underwater access points.
- Discoverable map information can be shared by both players while unexplored regions remain hidden until discovered, consistent with the shared-map design.

Performance and streaming:
- Partition the archipelago into island/region chunks with stable coordinates and IDs. Load nearby high-detail terrain/entities and use progressively simpler representations for distant islands and inactive wildlife.
- Separate generation data from render assets. The same world data must support different graphics quality levels without changing collision, resource locations or gameplay.
- Generate static terrain in deterministic stages and cache reusable results locally; stream or activate only the regions needed around the players and relevant simulation.
- Keep expensive erosion, vegetation scattering and mesh construction out of the per-frame loop. Profile generation time, memory, draw calls, asset size, thermal load and battery use on both target phones.
- If generation is too expensive for an older device, the server can provide canonical compact island data or precomputed region data; do not require both phones to perform heavy identical generation at join time.

Generation and validation pipeline proposal:
1. Create world seed and pin generator/content versions.
2. Generate macro island positions and validate spacing, channels and required story anchors.
3. Generate island elevation/coastline and underwater bathymetry.
4. Assign biome zones and transition masks.
5. Place handcrafted landmarks and validate access/progression prerequisites.
6. Place resources, wildlife habitats and navigation/collision data.
7. Run deterministic validation checks and store canonical world metadata.
8. Stream the same versioned world to both clients and compare world/region hashes in development builds.

Required generation tests:
- Same seed and versions produce identical island IDs, positions, terrain decisions, landmark placements and resource IDs across repeated runs and both device classes.
- Different seeds produce meaningful variety without breaking required starting resources, story landmarks, boat routes or island count bounds.
- Automated checks detect overlapping islands, blocked required routes, unreachable mandatory items, malformed coastlines, invalid slopes, misplaced biome transitions and impossible spawn points.
- Stress-test large and dense islands, many active entities and region transitions for memory, frame-time spikes and battery/thermal behavior on both Android test phones.
- Verify that updating generator/content versions does not alter existing saved worlds and that migrations or explicit world-version compatibility rules are applied safely.

Open decisions before implementation:
- Exact total world dimensions, island count distribution and approximate travel distances.
- Whether world generation is fully server-computed or uses deterministic client-side reconstruction with server verification.
- Exact biome climate parameters, island size classes, terrain resolution and chunk dimensions.
- Which landmarks are fixed across all worlds and which are selected from authored variants.
- Starting island size/biome details and exact guaranteed early-resource quantities.
- How much procedural variation is acceptable before it harms navigation, building freedom or authored story pacing.

### Proposed world coordinates, stable IDs and chunk-streaming contract (2026-12-13)

Status: technical contract proposal for review. It establishes shared conventions so rendering, movement, construction, persistence and multiplayer do not invent incompatible coordinate systems. No code, terrain assets or chunk loader have been created. Numeric chunk/terrain resolutions below are benchmark candidates, not final limits.

#### 1. Canonical world coordinate system
- Use a right-handed world coordinate system independent of the camera and isometric projection:
  - **X** = east/west on the archipelago map.
  - **Y** = north/south on the archipelago map.
  - **Z** = elevation, positive upward.
- Store authoritative horizontal positions and heights as signed integer centimetres (1 unit = 1 cm) in domain/network/save contracts. Convert to floating-point renderer units only at the rendering/physics adapter boundary. This avoids saving screen pixels and reduces cross-platform rounding differences; use explicit bounded ranges and validate every incoming value.
- Use one documented world origin for the entire archipelago. Proposed origin is the centre of the generated archipelago bounds; island-local coordinates are derived from global coordinates and the island transform, never treated as a second competing authority.
- Define angle units and rotation direction once in the shared contract. Prefer integer sub-degree units or a documented normalized integer representation for persisted rotations; do not mix degrees, radians and sprite-frame indices in domain data.
- Distinguish position, direction, velocity, elevation and surface normal. A 2D map position must not silently encode elevation.
- Use explicit conversion functions between world, island-local, chunk-local, isometric-projected, camera and screen coordinates. Only rendering/input-picking code may convert to screen coordinates. Server rules, save data, collision and interaction range use world coordinates.
- Define distance units explicitly: centimetres for canonical positions, square centimetres or fixed-point units for area where needed, and documented conversion helpers for gameplay distances. Avoid ad-hoc pixel distances in gameplay logic.

#### 2. Isometric projection and camera separation
- The isometric projection is a rendering transform, not the physical shape of the world. It must be invertible for ground-plane picking when elevation is known, and picking must account for camera zoom/rotation and viewport scaling.
- Keep terrain height/elevation as a separate input to projection and depth sorting. Never infer collision height or movement from the projected screen Y coordinate.
- Camera zoom, follow smoothing, viewport aspect ratio, device pixel ratio and optional camera rotation are client presentation state. They must not alter world coordinates, server validation, object dimensions or save data.
- UI/world selection should use a single tested screen-to-world picking service, with explicit handling for elevated objects and overlapping selectable targets. Render depth ordering must be deterministic for a given authoritative world state but cannot decide collision.
- Add coordinate conversion golden tests (world→screen→world where mathematically possible), including negative coordinates, island edges, elevation, camera zoom/rotation and both phone aspect ratios.

#### 3. Deterministic generation and stable identity
- Define a named, versioned pseudo-random generator algorithm and seed-expansion procedure before implementation. Candidate: a small fixed-width 32-bit generator with explicitly specified unsigned overflow behavior; compare candidates for implementation portability and speed. Do not rely on language-default random functions or unspecified iteration order.
- Use separate deterministic random streams/domains for macro layout, island shape, biome, landmarks, resource placement and wildlife initialization. A change to decoration randomness must not reshuffle critical story landmarks or resource IDs.
- The authoritative world record stores a high-entropy seed, generator version, content-definition version, ruleset version and generation parameters. Existing worlds retain their original generation contract after updates.
- Stable IDs must be generated from a documented namespace and stable logical key (for example world + generator version + island + entity type + deterministic spawn key). Do not use array index, current load order, screen position or random client-generated IDs as persistent identity.
- Runtime-created entities (player-built structures, dropped items, trap contents) receive server-issued unique IDs. IDs must be collision-resistant and remain stable across save, reconnect, chunk unload/reload and migration.
- Separate immutable generated definitions from mutable entity state. For example, a generated resource node has a stable generated ID and definition; depletion/regrowth state is persisted as mutable state rather than causing the node to be regenerated with a new identity.
- Generator/content version changes require an explicit compatibility/migration policy. Never silently regenerate an existing island because a noise function or asset definition changed.

#### 4. Archipelago, island, region and chunk hierarchy
- Use a hierarchy: **world → island → region/chunk → entity**. Island identity is stable and independent of the chunks currently loaded on either phone.
- The archipelago macro layout is generated/stored once as compact world metadata. Island terrain can be reconstructed deterministically from the world seed and generation versions, then overlaid with persisted player/world mutations.
- Chunks are spatial streaming units, not separate save worlds and not independent gameplay authorities. Chunk boundaries must not change collision, ownership, interaction or resource rules.
- Each chunk has a stable coordinate/key, owning island/region where applicable, generation/content version, bounds, load state and revision/dirty metadata. Entities crossing a boundary keep the same ID; only their spatial membership changes.
- Proposed first benchmark candidate: square chunks around 64 m × 64 m in world space, with smaller/larger alternatives measured. This is only a starting benchmark value; island size, coastline shape, object density and memory pressure may require different sizes or non-square island-region partitions.
- Terrain should use a compact gameplay height/collision representation separate from the visual mesh. Candidate: quantized height samples plus slope/material/navigation masks, with visual terrain mesh detail generated at a higher or adaptive resolution. Exact sample spacing and chunk dimensions remain open until tested on both phones.
- Do not use one dense global tilemap for the whole archipelago. Stream terrain and entities around active players, with lower-detail distant island representations and no per-frame simulation for unloaded remote regions.
- Keep a configurable active radius around each connected player. Because players may travel separately, the active world set is the union of both players' relevant regions plus required connected simulation dependencies; define duplicate-load prevention and region activation/deactivation rules.
- When a chunk unloads, flush required authoritative mutations and retain persistent state in canonical storage. Unloading is not deletion. On reload, reconstruct static generated data and reapply current persisted mutations exactly once.
- Cross-chunk systems (boats, wildlife migration, projectiles, structures spanning boundaries, storage links) need explicit ownership and boundary rules. Do not duplicate entities or process the same simulation event in two chunks.

#### 5. Terrain queries, navigation and freeform placement
- Expose shared domain queries such as terrain height, surface type, slope, water depth, walkability, buildability and navigation connectivity. Rendering may approximate visual detail but must not invent gameplay terrain that disagrees with these queries.
- Use deterministic quantized terrain samples or authoritative server query results for gameplay-critical placement/collision. Clients can render interpolated terrain between samples.
- Freeform building placement uses world-space transforms and explicit footprint/collision geometry, not an isometric tile index. Validate terrain slope, support, overlap, access and structural stability on the authoritative side.
- Define how a footprint intersects multiple chunks and which system owns its canonical entity record. A building spanning chunks must have one entity ID and one authoritative mutation history.
- Resource nodes and blocking props use explicit collision/interaction metadata. Decorative foliage and visual mesh triangles do not automatically become blockers.
- Navigation data must support land, shoreline, boat routes, caves and underwater transitions as distinct movement domains. A chunk edge must never create a fake wall or allow an invalid teleport.

#### 6. Streaming and network behavior
- Clients request/load region data by stable island/chunk key and known revision. Server responses include world ID, generation/content versions, region key, authoritative revision and the required generated/mutable data contract.
- Send initial chunk data once when needed, then compact ordered deltas. Do not resend every entity every frame. Coalesce high-frequency transforms while preserving reliable discrete mutations.
- Use relevance filtering: replicate detailed nearby entities, simplified state at medium distance and only meaningful population/discovery changes for distant regions. Both players must still receive the same canonical outcome for shared actions.
- Prevent stale chunk responses from overwriting newer state: compare revisions and discard/re-request when the response is older than the client's known authoritative revision.
- Handle simultaneous entry by both players with one canonical region activation and shared server simulation, not two independent copies.
- On reconnect, restore the current session/world revision first, then load the player's relevant chunks. A local cached chunk is usable only if its world, generation/content versions and revision are compatible.
- Measure chunk request latency, decode/build time, memory, visible entity count, delta volume and hitch/frame-time spikes on both phones. Keep generation and mesh construction off the critical render frame where practical, with bounded incremental work.

#### 7. Required verification before implementation approval
- [ ] Approve the canonical X/Y/Z axes, origin, centimetre unit and rotation representation.
- [ ] Select and document the exact PRNG algorithm, seed expansion and independent random-stream scheme.
- [ ] Define stable-ID format for generated and runtime-created entities.
- [ ] Define world/island/region/chunk keys, bounds, ownership and cross-boundary entity rules.
- [ ] Benchmark candidate chunk dimensions and terrain sample spacing on both Android phones.
- [ ] Define active-region radius, two-player union behavior and chunk unload/reload persistence semantics.
- [ ] Define terrain query/collision/navigation contracts and freeform footprint intersection rules.
- [ ] Add deterministic golden tests for generation and coordinate conversion after implementation is authorized.
- [ ] Stress-test chunk streaming, two players in different regions, reconnect, stale responses and memory/thermal limits.

### Proposed player movement, collision, camera and input design (2026-12-13)

Status: proposal only; movement feel, physics parameters, camera limits and network rates are not final. No controls or movement code have been implemented.

Core movement model:
- Represent gameplay positions in a consistent world coordinate system independent of the isometric screen projection. The renderer projects world coordinates into the isometric view; camera angle/zoom must not change collision or server movement rules.
- Use continuous free movement rather than tile-by-tile movement. Movement should support all directions, gradual acceleration/deceleration and responsive direction changes without feeling slippery.
- Use a lightweight character controller rather than full rigid-body simulation for ordinary walking. Keep authoritative movement deterministic and inexpensive; reserve more complex physics for selected interactions such as boats, falling objects or structural events where justified.
- Separate horizontal movement, terrain height/grounding and vertical/fall state. Sample terrain and slope constraints from gameplay collision data, not visual mesh detail.
- Movement speed may be affected by terrain, carried load, fatigue, injuries and temporary environmental effects, but the server computes/validates the authoritative result.
- Define explicit movement states such as idle, walk, run, crouch/stealth if later approved, swim, climb or fall only when the corresponding gameplay feature is designed. Do not add unapproved movement modes by assumption.

Collision and traversal:
- Use simple collision shapes for characters and gameplay objects; avoid pixel-perfect collision against decorative foliage, tiny rocks or visual effects.
- Terrain collision/navigation data must agree with the generated island terrain: steep cliffs, water boundaries, caves, slopes, shorelines and underwater entry points need explicit traversal rules.
- Character controller should resolve movement against walls, rocks, buildings, trees and other blocking objects without snagging on small decorative details.
- Use a stable collision layer/mask contract for players, terrain, structures, resource nodes, wildlife, projectiles/interactions and triggers. Decorative-only objects should not block movement unless explicitly marked.
- Freeform construction must update collision and navigation safely when structures are placed, moved or dismantled. The server validates placement and resulting blocked passages; clients receive the authoritative change.
- Prevent players from walking through ore/resource nodes or solid structures where the design marks them as blocking, while allowing interaction reach to be checked separately from physical collision.
- Use slope thresholds and movement modes for beaches, hills and cliffs. Do not let visual slopes create impossible or contradictory movement; provide readable routes and optional steps/ramps where needed.
- Boats and swimming use separate movement/collision profiles from walking. Land/shore/water transitions need explicit entry/exit validation to avoid snapping, trapping or teleport-like movement.

Multiplayer movement synchronization:
- The server owns canonical player positions, movement validation, speed limits, collision outcomes and gameplay-affecting state. A client may predict its own immediate movement for responsiveness but cannot authoritatively teleport or set arbitrary speed.
- Send compact sequenced movement inputs or state updates at a measured cadence; do not send or persist a full world snapshot every rendered frame.
- For the local player, apply client-side prediction, then reconcile against server acknowledgements using sequence numbers and smoothly correct small errors. Large corrections should use a clear recovery policy rather than silently rubber-banding through obstacles.
- For the remote player, interpolate between timestamped authoritative states with a small adaptive buffer. Extrapolate only briefly during packet gaps, then stop or degrade gracefully rather than allowing unbounded drift.
- Discrete actions (interact, harvest, build, board boat, revive) use reliable commands with unique IDs and server validation; movement updates may use a lower-overhead replaceable/latest-input path where safe.
- Both clients must agree on important collision outcomes and interaction results. Cosmetic animation timing and camera smoothing can remain local.
- Treat render FPS, input sampling, local simulation frequency, server simulation tick and network send cadence as separate values. A 120 Hz screen does not imply 120 network updates per second.
- Begin technical prototyping with a modest server simulation candidate (for example 20–30 ticks/s) and measure latency, CPU, bandwidth, correction frequency and perceived smoothness before fixing the final rate. This is a test range, not a committed target.

Camera and isometric presentation:
- Use a local camera that follows the controlled character with smoothing, configurable zoom and a stable default isometric angle. Camera state is presentation-only and is not synchronized as shared gameplay state.
- Support zoom limits that preserve visibility and readability on both phones. Camera movement should not cause the character's world movement direction to change unexpectedly.
- Movement input is interpreted relative to the camera's ground-plane orientation so joystick up means screen/camera-forward consistently, regardless of camera rotation.
- Keep camera rotation optional until the gesture/button design and performance cost are validated. If enabled, use fixed, predictable rotation increments and a reset-to-default control.
- Keep the player visible near screen center without constantly snapping the camera; handle screen edges, safe areas and landscape orientation on different aspect ratios.
- Use depth sorting based on world position and explicit render layers so characters can pass behind/in front of objects correctly. Rendering order must never decide collision or authority.
- Large buildings/trees may use local visual occlusion/fade rules to keep the player visible, but these remain presentation-only and need visual review.

Touch, keyboard and accessibility:
- Android touch controls use a configurable virtual joystick for movement and separate contextual interaction/action buttons. The joystick should support analog direction and magnitude, dead zone, responsive return-to-center and adjustable size/position/opacity.
- Avoid requiring simultaneous multi-finger precision for routine actions. Important buttons must remain reachable in landscape orientation and not overlap system gesture areas or essential HUD elements.
- Tablet keyboard support maps movement to a configurable key set (WASD/arrows as a baseline candidate); mouse supports camera/UI interaction and world selection where appropriate.
- Touch and keyboard/mouse feed the same input abstraction so gameplay rules are not duplicated by device type.
- Provide sensitivity and control-layout settings, safe-area handling, scalable UI and clear visual feedback for blocked movement/interactions.
- Support reconnect/resume without leaving stuck joystick input or repeating a held action. Clear transient input on pause, app backgrounding, disconnect and focus loss.

Performance and diagnostics:
- Keep character collision shapes and nearby active collision queries simple. Use spatial partitioning/broad-phase checks so every player does not test against every world object each frame.
- Avoid allocating temporary objects or rebuilding collision structures every frame. Batch static collision/navigation data by island region and update only affected regions after construction changes.
- Instrument local frame time, simulation time, server round-trip time, packet loss/gaps, correction distance/frequency, input-to-visible-motion latency and active collision counts.
- Test on both target devices at realistic thermal/battery conditions and across weak or unstable mobile connections; report median and high-percentile behavior, not only best-case FPS.
- Add debug overlays for collision shapes, ground/slope state, authoritative vs predicted position, interpolation buffer and network corrections. Keep them development-only.

Required movement and multiplayer tests:
- Walk in all directions on flat ground, slopes, beaches, rocks, forest edges, caves, shallow water and around player-built structures.
- Verify there is no walking through blocking ore/structures, no snagging on decorative clutter and no impossible collision gaps at island/region boundaries.
- Test simultaneous movement and interactions by both players near the same object; verify the server resolves conflicts and both clients converge on the same state.
- Simulate latency, jitter, packet loss, temporary disconnect, app backgrounding and reconnect while moving; verify input resets and movement resumes without permanent drift.
- Compare both Android devices for deterministic collision outcomes and stable presentation; measure performance, temperature and battery during long sessions.
- Test touch joystick and keyboard/mouse through the same movement rules, including different screen aspect ratios, safe areas and user-customized control layouts.

Open decisions before implementation:
- Exact walk/run speeds, acceleration, friction, turn response, slope thresholds, collision radii and interaction distances.
- Whether sprint, crouch/stealth, jump, swimming and climbing are included in the initial movement scope.
- Whether camera rotation is included at launch or deferred; exact angle and rotation controls.
- Final authoritative movement model, server tick rate, client prediction/reconciliation parameters and network update cadence.
- Exact touch layout, default button sizes/positions and keyboard mappings.
- How to handle severe desynchronization, blocked-spawn recovery and movement while one player remains online after the other disconnects.

### Proposed freeform construction and shared-base building design (2026-12-13)

Status: proposal only; exact building catalog, dimensions, structural rules and costs are not finalized. No construction code, assets or placement tools have been implemented.

Design goals:
- Let both players create a personalized, expandable base without forcing the whole world onto a visible square grid.
- Support construction from individual architectural parts rather than only complete prefabricated rooms.
- Keep placement understandable and precise on Android touch screens while retaining keyboard/mouse support on tablets.
- Ensure both clients see the same accepted placement, costs, collision and structural-support result.
- Make the system performant on mobile and robust against invalid or conflicting multiplayer commands.

Placement model and building mode:
- Use continuous world-space placement with position, rotation and supported dimensions for each piece. Do not quantize every piece to a mandatory tile grid.
- Provide optional snapping assistance for edges, corners, foundation points, wall endpoints and compatible connection sockets. Snapping can be toggled or adjusted; the player can still place freely where rules permit.
- Separate normal play from a dedicated build mode. In build mode, the character does not move; the player can pan/zoom the camera, select a piece, preview placement, rotate, adjust height where allowed, confirm or cancel.
- Use a translucent placement preview with clear states: valid, invalid, missing materials, unsupported or obstructed. Show the final footprint/clearance and the resource cost before confirmation.
- Keep build controls contextual and touch-friendly: rotate, height/position adjustment, snap toggle, confirm, cancel and dismantle. Avoid tiny precision handles; allow drag plus coarse/fine adjustment controls.
- On tablets, support keyboard shortcuts and mouse placement using the same placement rules and command contract as touch.
- Build mode and camera controls are client presentation/input state. The server validates the final world-space placement and owns the canonical result.

Building piece families:
- Foundations and support elements: foundation blocks/piles, footings, pillars, beams and support frames adapted to uneven terrain.
- Floors and platforms: floor panels, raised platforms, balconies, walkways and ramps.
- Walls and openings: solid walls, partial walls, windows, shutters, doors, gates and frames.
- Roofs and upper structures: roof panels, slopes, ridges, ceilings and overhangs.
- Vertical circulation: stairs, ladders and later lifts where progression warrants them.
- Utility and facility modules: storage, workstations, power equipment, pipes/cables, lighting, defenses and decorative elements.
- Furniture and decoration: beds, tables, shelves, seating, signs, lights and personal details.
- Exact catalog, piece dimensions, variants and unlock tiers remain to be designed; do not assume all categories are available from the start.

Terrain adaptation and foundations:
- Query authoritative terrain height, normal, slope and ground material for each placement footprint.
- Allow foundations to adapt to uneven ground within supported limits using adjustable support heights or suitable foundation variants.
- Prevent placement when slope, water depth, unstable ground or clearance exceeds the piece's supported rules; explain the reason in the preview.
- Support construction above shallow water or shoreline only through appropriate foundation/pier pieces; do not let ordinary floor pieces float without support.
- Keep visual terrain meshes separate from gameplay placement/collision data so cosmetic detail cannot create false placement failures.
- Validate player access, doors, stairs and walkways after placement; avoid creating obvious blocked entrances or impossible connections.

Connections, alignment and structural support:
- Give compatible pieces stable connection points/sockets and typed connection rules (for example foundation-to-pillar, pillar-to-beam, wall-to-floor, roof-to-wall). Snapping assists alignment but does not force a grid.
- Use a clear support graph or equivalent lightweight structural model. Floors, walls and roofs must have valid support paths to foundations, terrain anchors or approved structural supports.
- Structural checks should be deterministic and server-authoritative. Avoid expensive full-world physics simulation for every placement; update only the affected connected structure/region.
- Provide understandable feedback for unsupported pieces and identify which support is missing. Do not silently accept a placement that will immediately collapse.
- If structural damage/collapse is part of gameplay, introduce it gradually and communicate risk before confirmation. Exact load limits, material strength and collapse behavior remain open.
- Dismantling a support must trigger a preview/validation of affected connected pieces; prevent accidental mass collapse through a clear warning and confirmation policy.

Collision, navigation and interaction:
- Each piece has a gameplay footprint, collision profile, interaction points and optional navigation openings separate from its visual mesh.
- Server validates overlap with terrain, existing structures, resource nodes, players and important landmarks according to piece-specific rules. Some pieces may intentionally overlap or attach to other pieces through valid sockets.
- Keep walkable openings through doors, gates, stairs and corridors consistent with character navigation/collision.
- Construction updates collision/navigation data only in the affected region; do not rebuild the entire island on every placement.
- Ensure players cannot walk through solid walls/foundations but can pass through valid openings. Decorative items should not block movement unless explicitly designed to do so.

Materials, crafting and progression:
- Each piece has a data-defined recipe, material cost, construction time if used, required tool/station and unlock condition.
- Begin with natural materials such as wood, branches and stone; later progression can introduce metal, concrete and advanced technological materials, consistent with the confirmed progression direction.
- Show a clear cost breakdown and missing materials before the player confirms construction.
- Deduct shared resources atomically on the server when a placement is accepted; two simultaneous builds must not spend the same final materials twice.
- If construction is multi-stage, represent it as a persistent construction site with visible progress and remaining requirements; exact labor, time and repair rules remain open.
- Dismantling returns a defined salvage amount based on material, condition and progression rules; do not duplicate items through concurrent dismantle/repair actions.

Co-op authority and conflict handling:
- Both authenticated members have equal permission to place, rotate, upgrade, repair and dismantle shared structures.
- A placement command includes a unique command ID, world revision or relevant region revision, piece definition/version, transform, selected snap/connection intent and expected material transaction.
- Server validates membership, unlocks, inventory, terrain, collision, support, connection compatibility and resource availability before committing the new piece and resource deduction atomically.
- The accepted structure receives a stable entity ID and authoritative transform/version. The server broadcasts a compact construction event/delta to both clients.
- If both players build in the same space or spend the same materials, the server serializes/validates commands; one may be rejected with a clear reason and updated preview.
- Dismantle, move, rotate, upgrade and repair are also authoritative commands with revision checks. A stale client cannot move or delete a newer version of a structure.
- Client previews are local only and never visible as completed shared structures until accepted by the server.

Performance, rendering and usability:
- Store building definitions as data and render them through reusable asset/material pipelines; avoid unique heavy runtime objects for every cosmetic variation.
- Use simple collision shapes and spatial indexing. Batch static visual geometry where safe, but preserve independent selection, damage and dismantle identity for each piece.
- Stream distant base regions with simplified visual detail while keeping canonical state and collision behavior correct when activated.
- Use clear selection outlines/highlights and an information panel showing piece name, condition, material, support status and available actions.
- Provide undo-like protection only for uncommitted previews or clearly reversible recent local UI actions; committed shared-world changes require explicit server commands and should not be silently rolled back.
- Test visual readability, touch precision and placement feedback on both phone aspect ratios and tablet keyboard/mouse.

Required construction tests:
- Place, rotate, snap and freely position each piece family on flat terrain, slopes, beaches, rock, shallow water and raised supports.
- Verify invalid overlaps, missing resources, locked recipes, unsupported structures and blocked paths are rejected with accurate feedback.
- Test support chains, dismantling load-bearing pieces, upgrades and any collapse behavior in seeded repeatable scenarios.
- Have both players build, move, upgrade and dismantle simultaneously; verify no duplicated pieces, item duplication, double spending or divergent client state.
- Disconnect during placement/resource deduction and reconnect; verify atomicity and exactly-once outcomes.
- Stress-test large bases with many independent pieces for memory, rendering, collision-query cost and edit responsiveness on both Android devices.
- Verify saved structures retain stable IDs, transforms, material state, support links and collision behavior after restart, restore and content updates.

Open decisions before implementation:
- Exact building piece catalog, sizes, material recipes, unlock order and construction-time rules.
- Whether construction uses optional snap points only or also offers a temporary fine alignment grid; default should remain freeform.
- Structural realism level: simple support rules vs material/load simulation, including whether unsupported structures can collapse.
- Whether players can move completed pieces directly or must dismantle and rebuild; if moving is allowed, define cost and conflict behavior.
- Exact terrain slope/water placement limits and how foundations adapt to terrain.
- Whether construction sites require active player work or progress over time while at least one player is online.
- How to handle access permissions for future guest/member features; initial two-player world keeps both members equal.

### Proposed inventory, item, shared storage and crafting design (2026-12-13)

Status: proposal only. The item catalog, exact capacities, stack sizes, weight values, spoilage rates, recipe costs and UI layout remain open. No code, data files or tests have been implemented or installed.

Design principles:
- Keep personal carried equipment distinct from shared base storage and from cargo carried by boats.
- Make item identity and properties data-driven so new resources, recipes and equipment can be added without rewriting inventory logic.
- Preserve the confirmed progression from primitive survival tools to advanced industry and automation.
- Both world members have equal access to shared storage, crafting and production.
- Make transfers and crafting atomic and server-authoritative to prevent duplication, loss and double spending.
- Keep routine inventory interactions usable on phone touchscreens and tablet keyboard/mouse.

Item model and categories:
- Give each item definition a stable item type ID, display name/localization key, category, icon/art reference, stackability, maximum stack, base weight, optional dimensions, tags, rarity, acquisition sources and applicable use/equipment rules.
- Represent each owned quantity as an authoritative stack/instance. Unique or condition-bearing equipment uses an instance ID and stores condition, durability, modifications and relevant metadata rather than merging unlike items.
- Categories include raw resources, processed materials, food/drink, seeds/plants, medical supplies, tools, weapons, clothing/armor, equipment, quest/documents/data, building components, ammunition where appropriate, and special technology.
- Separate item definition version from saved item instance state so balance/content updates can be migrated safely.
- Do not use display names as identifiers; stable IDs and versioned definitions are canonical.

Personal inventory and equipment:
- Each player has a personal backpack inventory with configurable slots/weight and item dimensions as a possible advanced packing rule. Exact slot layout and whether spatial packing is used remain open.
- Equipped clothing, backpack, tools and carried gear occupy dedicated equipment slots and can modify capacity, protection, utility or access to actions.
- Backpacks and baggage types can increase carrying capacity but should have understandable trade-offs such as weight, movement or equipment slot use; exact balance remains open.
- Show quantity, weight, condition/durability, item description and relevant use actions. Make full inventory and encumbrance states obvious before pickup.
- Allow quick slots for frequently used tools, food, medical items and lights; avoid requiring players to open the full inventory for every routine action.
- Support stack split, merge, move, drop, equip, unequip, compare and context actions with clear touch targets. Drag-and-drop may be supported, but every action must also have a reliable tap-based alternative.
- Validate item use, equipment changes and transfers on the server. Client UI may predict presentation but cannot create or destroy canonical items.

Shared storage and boat cargo:
- Shared base storage is accessible to both players with equal permissions. Players manually transfer items between personal inventory and containers; no personal ownership restriction applies to shared stock.
- Containers have explicit capacity limits and optional specializations (for example raw materials, food, medical, tools, components). Specialized containers may accept matching tags and reject incompatible items with a clear reason.
- Support player-defined container labels/names and sorting/filtering by category, name, quantity, weight and condition.
- Keep boat cargo separate from player inventory and base storage. Cargo capacity depends on vessel and installed upgrades; loading/unloading requires proximity and an explicit transfer.
- Provide nearby-container interaction and a concise transfer panel showing source, destination, available quantity and capacity before confirming.
- Avoid silently deleting overflow. If a container is full, leave the untransferred amount in the source and report the remaining quantity.
- Future automation may move items only through explicitly configured links/rules; never silently withdraw items from a player's personal inventory.

Crafting and recipe discovery:
- Recipes define stable recipe ID/version, input item quantities, output items, optional by-products, station/tool requirements, duration, unlock conditions and skill modifiers.
- Basic recipes can be learned through survival experience, observation and experimentation; advanced recipes can require research, documents, samples, plans or discoveries, consistent with confirmed progression.
- Recipe book records known recipes, missing ingredients, required station and unlock source. Unknown recipes may be hinted through found documents or equipment, but exact discovery UX remains open.
- Crafting from personal inventory consumes personal items. Crafting from shared storage is allowed only at an appropriate connected station or through an explicit withdrawal/selection action.
- Station crafting may draw automatically from connected shared storage, but the selected recipe and resource sources must be visible and configurable.
- Validate and reserve ingredients atomically when a job starts. If ingredients are unavailable or another player consumes them first, reject cleanly and refresh the displayed requirements.
- Cancel/refund behavior must be deterministic and defined per job state; do not duplicate ingredients or outputs during disconnect/retry.
- Skills may improve efficiency or unlock options but must not make the other player unable to use shared facilities.

Production stations and queues:
- Support progression through workbench, carpentry, stonework, blacksmith/smelting, chemical, electronics, textile/leather, kitchen, construction workshop and advanced production facilities.
- A station has defined input/output slots or buffers, recipe selection, queue, progress, power/fuel requirements where applicable, condition and interaction points.
- Multiple jobs may be queued where station design allows. Show job order, remaining time, blocked reason, input/output capacity and required power/fuel.
- Output must remain in the station buffer or route to a configured valid destination; never disappear when output storage is full.
- Production continues only under the agreed online-world simulation rules. When both players leave, the world pauses; do not advance production offline unless a later explicit design decision defines limited offline progression.
- Station upgrades can add queue size, speed, efficiency or supported recipes, with costs and effects clearly shown.

Durability, condition and perishables:
- Tools and equipment can lose durability through use and be repaired using defined materials/stations. Show condition and warn before an item breaks.
- Food freshness/spoilage depends on item type and storage conditions; preservation methods progress from drying/smoking/salting to refrigeration/freezing and expedition rations.
- Define whether spoilage advances while one player remains online and ensure it pauses when both leave, consistent with the world simulation policy. No real-time offline spoilage is assumed.
- Containers and stations should expose relevant storage conditions, such as temperature or preservation type, only when those systems exist in progression.
- Medical supplies, chemicals and other sensitive gameplay items may have special storage or handling rules if later justified; avoid adding complexity without gameplay value.

Co-op authority, transactions and recovery:
- Server owns canonical player inventories, container contents, boat cargo, station queues, recipe unlocks, item instances and crafting outcomes.
- Every transfer/craft/equip/drop/pickup/repair command carries a unique command ID and relevant expected revision. Server validates ownership/context, distance, capacity, recipe, ingredients and state.
- Commit input consumption, output creation and queue/state update as one atomic transaction. A retried command returns its previous result rather than applying twice.
- Simultaneous access to the same stack/container is serialized or revision-checked; rejected actions return a current state/delta and understandable message.
- Keep an append/change record or checkpoint strategy aligned with the world persistence proposal; do not save every UI drag movement as an independent world snapshot.
- On reconnect, restore authoritative inventory/container revisions and replay only confirmed pending command results. A stale local cache must never overwrite newer server data.
- Log transaction IDs and failure reasons for debugging without exposing authentication secrets.

UI and accessibility:
- Inventory is a dedicated screen with clear tabs/categories, search/filter, sort, equipment view, quick slots and weight/capacity indicator.
- Storage interaction uses a two-sided transfer view: player inventory on one side, selected container on the other, with quantity controls and transfer-all only for valid matching items.
- Crafting UI shows recipe, ingredients, available amounts, station requirements, skill effects, output and queue. Disabled actions explain exactly what is missing.
- On touch devices, provide tap-to-select then tap destination as a full alternative to drag-and-drop; large buttons and safe-area-aware panels are required.
- On tablets, support keyboard shortcuts and mouse selection without creating a separate gameplay implementation.
- Use concise feedback for full inventory, full container, insufficient materials, too heavy, out of range, station busy, missing power and stale state.

Performance and content management:
- Keep item/recipe definitions static data loaded by category or content bundle; avoid per-frame scans of every item in every container.
- Use indexed stack lookup and bounded container capacity; large storage systems should query/filter efficiently.
- Use stable item IDs, compact network deltas and batched UI refreshes. Do not send the full inventory every movement update.
- Keep icons and 3D/isometric item representations reusable; avoid unique heavy render objects for every stack.
- Profile large inventories, many containers, long production queues and repeated co-op transfers on both target Android devices.

Required tests:
- Stack split/merge, capacity/weight limits, item dimensions if used, equipment effects, quick slots and invalid item actions.
- Transfer between player, container and boat cargo; full destination, partial transfer, incompatible specialized storage and simultaneous access.
- Crafting with sufficient/insufficient ingredients, concurrent consumption, cancel/retry, station unavailable, queue full, output blocked and power/fuel interruption.
- Verify exactly-once consumption/output after duplicate commands, disconnect during transaction, reconnect and server restart.
- Test durability, repair, food spoilage/preservation and world pause/resume behavior.
- Verify both players see identical shared storage, station queues, recipe unlocks and transaction outcomes.
- Stress-test large inventories, many containers and production queues for memory, UI responsiveness, network traffic and server/database limits.
- Verify save/restore and schema migration preserve item IDs, stack quantities, unique instance metadata, container contents and active production jobs.

Open decisions before implementation:
- Exact personal inventory slot count, weight capacity, stack limits and whether item dimensions/spatial packing are used.
- Exact equipment slots, quick-slot count and backpack capacity progression.
- Which container types and specializations exist at launch; exact capacity and labeling rules.
- Whether station auto-pull uses only directly connected storage or a configurable shared-storage network, and how range/connectivity is represented.
- Exact recipe discovery and experimentation UX, including how failed experiments behave.
- Crafting durations, queue sizes, cancellation/refund policy and whether any work can progress while only one player is online.
- Food spoilage rates, preservation bonuses and storage-condition simulation.
- Exact item catalog, recipes, weights, durability values, balance and progression unlocks.

### Proposed versioned domain data model and entity contracts (2026-12-13)

Status: conceptual schema proposal for architecture review. This defines what the game must represent and the invariants between systems; it is not yet a final serialized JSON/SQL schema. Exact field types, indexes, table layout, payload limits and migrations remain open. No code or database has been created.

#### 1. Shared contract rules
- Every persistent record has an explicit schema version and stable identifier. Display names, array positions, screen coordinates and client-local object references are never canonical IDs.
- Every shared-world record is scoped to a `worldId`; every mutable record has an authoritative revision or equivalent concurrency token. World mutations are attributed to an authenticated `playerId` and carry a unique command ID.
- Separate immutable definitions (item/building/recipe/species/biome definitions) from mutable instances/state. Definitions have their own content version; saved instances reference stable definition IDs and retain enough version information for migration.
- Represent optional values explicitly as absent/null according to a documented rule; do not overload zero, empty string or false to mean "unknown".
- Use integer/fixed-point canonical values for quantities that must agree across devices: world positions in centimetres, item counts as integers, durability/condition in a documented integer scale, and time as a documented server timestamp/tick. Renderer floats are derived.
- Use explicit enums with an unknown/unsupported-value policy. Clients must safely ignore optional fields they do not understand, but reject incompatible major protocol/schema versions rather than silently misinterpreting state.
- Keep transient presentation state (camera, animation frame, open menu, joystick state, particles) out of persistent domain saves.
- Avoid duplicating derived values in storage unless there is a measured cache/index need. If cached, define which value is canonical and how the cache is rebuilt.
- Large collections are paged/partitioned by island, chunk, entity type or owner; do not put the entire archipelago and every entity into one unbounded record.

#### 2. World and session records
- **World metadata:** world ID, seed, generator/content/ruleset versions, creation time, world revision, schema version, member IDs, current shared simulation time, weather/season state, discovered-map revision, active session status and latest valid checkpoint reference.
- **World membership:** world ID, player ID, membership status, joined time, invitation provenance and permission set. Both members receive equal gameplay permissions; account security/administrative recovery is separate from in-world authority.
- **Session state:** world ID, session generation/epoch, connected member IDs, last activity, simulation pause/running state, last committed revision, reconnect grace state and shutdown/checkpoint status. The server owns this record; clients cannot declare the world saved or paused.
- **Player profile:** stable player ID, account identity reference, display name, character customization, accessibility/control preferences and unlocked cosmetic choices. Private account credentials/tokens are never stored in world state.
- **Player world state:** world/player IDs, position and rotation in canonical world units, current island/chunk, health/status effects, fatigue/hydration/temperature/needs, skills, equipment references, personal inventory reference, current boat/seat/action state and last authoritative revision. Do not persist transient input or camera smoothing.
- **Character appearance:** validated cosmetic IDs and bounded customization parameters, not arbitrary uploaded executable/content data. Both clients resolve the same approved appearance definitions.

#### 3. Geography and procedural world records
- **Island definition:** stable island ID, world ID, deterministic generation key, island transform/bounds, size class, primary biome and generator/content version. Immutable generated shape data may be reconstructed from seed/version.
- **Region/chunk metadata:** stable key, island ID, integer chunk coordinates, bounds, terrain data version, generated revision, mutable-state revision, load/dirty metadata and any required navigation/collision references.
- **Terrain representation:** quantized height samples or equivalent compact representation, surface/material masks, slope/walkability/buildability/water-depth query data and version. Visual mesh/foliage detail is derived and is not authoritative collision geometry.
- **Biome zone:** stable zone ID, island/chunk association, biome definition ID, bounds/mask, climate/elevation parameters and transition metadata.
- **Landmark/point of interest:** stable ID, authored/generated origin, landmark definition ID, world transform, required story/discovery flags, access/interaction anchors and mutable repair/loot state.
- **Discovery/map record:** world/player or shared-world scope, discovered island/region/POI IDs, map visibility level, discovery time and source. Shared-map behavior means canonical discoveries are visible to both players according to the agreed rules.
- **Resource node:** stable generated/runtime ID, resource definition ID, transform, quantity/depletion, regeneration state, blocking/interaction properties, spawn provenance and revision. Depletion must survive chunk unload/reload and reconnect.
- **Water/navigation region:** stable region ID, depth/surface classification, connectivity and allowed traversal modes (foot, boat, swim, dive); detailed navigation mesh may be derived per client/server build but critical traversal outcomes remain authoritative.

#### 4. Entity, construction and vehicle records
- **Common entity envelope:** entity ID, world ID, entity type, definition/content version, transform, owning island/chunk key, lifecycle state, created/updated revision and optional tags. Entity identity survives chunk unload/reload and movement across chunk boundaries.
- **Building instance:** building ID/definition ID, transform, component/attachment references, material/condition, construction stage, footprint/collision geometry version, support connections, access points, storage/production component references and revision.
- **Building piece:** piece ID, parent building/base grouping if any, piece definition, transform, material, attachment/support links and damage/condition. Individual foundations, floors, walls, windows, doors, roofs and stairs must be representable without forcing a fixed tile grid.
- **Structural graph:** support nodes/edges or equivalent relationships, evaluated revision and stability result. The server validates placement/removal and authoritative collapse/damage; clients render the result.
- **Boat/vehicle instance:** vehicle ID/definition, transform, condition, installed upgrades/parts, cargo reference, seats/occupants, control state and revision. Boat cargo is not merged into player inventory.
- **Wildlife entity:** stable creature ID/species definition, transform, health/behavior state, habitat/region, age/life stage where relevant, encounter flags and revision. Far-region population summaries are separate from active individual entities.
- **Trap/farm/livestock instance:** stable ID and definition, location, condition, assigned habitat/plot, inputs/bait/feed/water, output/contents, growth/production state and revision. Offline simulation remains paused when both players leave.
- **Dropped item/world loot:** stable entity ID, item definition/instance reference, quantity, transform, owner/claim policy if any, expiry/spoilage state and revision. Pickup is a server-validated atomic transfer.

#### 5. Items, inventories, storage and production records
- **Item definition:** stable item type ID, content version, category/tags, localization key, icon/art key, stackability/max stack, base weight, optional dimensions, rarity, use/equipment rules and acquisition metadata.
- **Item instance/stack:** instance ID when uniqueness/condition matters, item definition ID/version, integer quantity, durability/condition, freshness/spoilage state, modifiers and revision. Merge only compatible stacks; unique gear is not merged.
- **Inventory container:** container ID, owner type/reference (player, base storage, boat, station, loot), capacity rules, accepted tags, item stack references and revision. Personal inventory, shared storage and boat cargo remain distinct container types with explicit transfer commands.
- **Equipment loadout:** player ID, named equipment slots, item instance IDs and revision. Capacity/protection/utility are derived from equipped definitions and validated server-side.
- **Recipe definition:** recipe ID/version, input requirements, outputs/by-products, station/tool requirements, duration, unlock conditions, skill modifiers and content dependencies.
- **Recipe knowledge:** world/player scope according to shared progression rules, known recipe IDs, discovery source/time and revision. Shared lab research unlocks are world-scoped; personal skill levels remain player-scoped.
- **Crafting job:** job ID, station ID, recipe version, reserved input references, output specification, progress, queue order, status, cancellation/refund policy and revision. Input reservation, consumption and output creation must be atomic/idempotent.
- **Production station:** station entity ID, station definition, input/output buffers, queue, power/fuel/condition state, connected-storage links, automation configuration and revision. Full outputs remain buffered or visibly blocked; they are never silently discarded.
- **Storage/automation link:** stable link ID, source/destination IDs, allowed item filters, direction, priority, transfer limits and enabled state. Automatic production draws only from explicitly connected/configured shared storage; never from personal inventory without a deliberate transfer.

#### 6. Survival, health, skills, research and story records
- **Survival state:** player ID, health/stamina/hydration/fatigue/temperature and other selected needs, status-effect references and authoritative update revision. Derived UI bars are not canonical data.
- **Injury/illness instance:** effect ID/definition, severity, onset, progression stage, treatment history, recovery conditions and revision. Disease/injury timing uses shared simulation time, so it pauses when both players leave.
- **Medical treatment action:** command ID, actor/target IDs, item/resource costs, treatment definition and expected target revision; server validates range, requirements and outcome.
- **Skill state:** player ID, skill definition ID, level/progress and revision. Skill growth through use is personal; optional specialization cannot block the other player from shared content.
- **Research definition:** research ID/version, prerequisite research/discovery IDs, required data/samples/resources, duration or contribution rules, unlock outputs and content version.
- **Research project/state:** world ID, research ID/version, accumulated contributions, consumed resources, completion state, contributing player IDs and revision. Shared laboratory research belongs to the world.
- **Discovery/story flag:** world ID, stable flag/entry ID, source POI/item/event, discovery timestamp, prerequisites and revision. Story journal and major milestones are shared; each player's read/seen UI state can remain local.
- **Journal entry:** stable entry ID, content/localization version, source, unlock conditions, shared visibility and optional per-player read state. Never store sensitive account data in story records.

#### 7. Time, weather, ecology and world simulation
- **World clock:** authoritative simulation tick/time, day/night phase, season and pause state. Wall-clock time and simulation time are separate.
- **Weather state:** world/region ID, weather definition, intensity, start/end simulation ticks, transition state and revision. Regional variation is supported without clients independently deciding gameplay effects.
- **Climate/region state:** island/region ID, climate parameters and long-term seasonal context; static climate can be derived from world generation, mutable effects are persisted when needed.
- **Wildlife population record:** region/species IDs, population count/range, habitat capacity, reproduction/recovery/migration summary and revision. Do not create a full database entity for every distant animal.
- **Ecology/farm growth state:** region/plot/entity ID, species/crop, growth stage, health/soil/water/condition and next simulation update. Updates follow active-world pause rules.
- **Hazard event:** stable event ID, region, hazard definition, active interval in simulation time, intensity, affected entities and resolution state. Server owns damage/terrain changes and clients render warnings/effects.

#### 8. Persistence, network and audit metadata
- **World checkpoint:** world ID, schema version, generator/content/ruleset versions, world revision, checkpoint ID/time, included region/entity partitions, integrity metadata and committed status.
- **Change/event record:** world ID, ordered revision/sequence, event/command ID, actor ID, event type/schema version, affected entity IDs, validated payload and commit time. Store only what recovery/audit needs; do not turn every cosmetic movement frame into an unbounded event log.
- **Client cache metadata:** world ID, schema/content versions, last confirmed revision, cached region keys and local cache generation. A cache is disposable and can never overwrite canonical cloud state.
- **Network envelope:** protocol version, world/session ID, sender/player ID, message ID, sequence, acknowledgement/reference, message type, payload schema version and bounded payload. Authentication credentials are transported through secure session mechanisms, not repeated in every game message.
- **Command result:** command ID, accepted/rejected status, authoritative revision, result code, affected entity IDs and compact state delta/reference. Retries return the same committed result.
- **Diagnostic event:** correlation ID, timestamp, client/server build, device/runtime class, subsystem, error code and privacy-reviewed context. Exclude tokens, passwords, invite secrets and unnecessary personal data.

#### 9. Ownership and consistency rules
- World-scoped shared state: island changes, resource depletion, buildings, shared containers, boat cargo, station queues, research, discoveries, weather, wildlife populations and story progression.
- Player-scoped state: character appearance, personal inventory, equipment, health/needs, injuries and skill progression. Some player state affects the shared world but remains owned by that player.
- Client-only state: camera, input, UI, sound, graphics quality, animation presentation and local cache.
- Every state mutation is a command validated by the authoritative server. A client never sends a replacement copy of an entire inventory, building graph, wildlife population or world save.
- Atomic operations must cover all related records: item transfer changes source and destination together; crafting reserves/consumes inputs and creates output exactly once; building placement validates footprint/support and creates one canonical entity; revive consumes treatment resources and changes target state together.
- Simultaneous commands use entity/container/world revisions or transaction serialization. On conflict, reject one command with a clear result and current revision; never silently duplicate, overwrite or drop state.
- Deletion uses an explicit lifecycle/tombstone policy where needed so stale clients cannot resurrect removed entities after reconnect.
- All persistent collections have bounded growth, retention/compaction rules and migration tests. Large saves are partitioned by stable world/island/region/entity keys.

#### 10. Required schema work before implementation
- [ ] Convert this conceptual catalog into formal versioned schemas with exact field types, required/optional/null rules and validation bounds.
- [ ] Decide storage mapping and indexes for world, members, sessions, region/chunk metadata, entities, containers, jobs, events and checkpoints.
- [ ] Define all enum values, forward-compatibility policy and major/minor schema compatibility.
- [ ] Define stable references/foreign-key rules and deletion/tombstone behavior.
- [ ] Define transaction boundaries for inventory transfer, crafting, construction, research, health/treatment, harvesting and shared discoveries.
- [ ] Define which records are reconstructed deterministically and which require durable mutable-state persistence.
- [ ] Define partition/paging limits and maximum record/message sizes for the selected backend.
- [ ] Define migration fixtures from previous schema versions, rollback/backup behavior and compatibility tests.
- [ ] Review privacy and retention for account-linked, player and diagnostic records.
- [ ] Obtain architecture approval before implementing the schemas or database.

### Proposed survival, needs, health, injury and medical design (2026-12-13)

Status: proposal expanding previously confirmed survival choices. Exact rates, thresholds, status effects, medical recipes and balance remain open. No gameplay code, medical item data or tests have been implemented.

Design goals:
- Survival should create meaningful preparation and exploration decisions, not constant repetitive maintenance.
- Needs should interact with environment, equipment, activity and health in understandable ways.
- Most problems should be preventable or treatable through observation, preparation, gathering and crafting.
- Co-op should create useful rescue and treatment opportunities without making a solo-connected player helpless.
- Keep simulation authoritative and economical for Android and the shared online world.

Core needs:
- Track hunger, hydration, fatigue/rest, health and stamina as separate but interacting values. Do not collapse all survival into one generic bar.
- Hunger should progress gradually. Eating appropriate food restores hunger and may provide temporary nutrition or recovery benefits. Prolonged hunger reduces stamina recovery and eventually harms health; it should not cause sudden death after a short missed meal.
- Hydration should be more urgent than hunger, especially in tropical heat and during strenuous activity. Drinking unsafe water can create illness risk; clean water sources and treatment methods become important progression goals.
- Fatigue accumulates through prolonged wakefulness, heavy work, travel and stressful encounters. Sleep restores recovery and may improve stamina/health regeneration. Staying awake too long reduces maximum or recoverable stamina and can impair performance.
- Stamina is spent by sprinting, swimming, climbing, combat and heavy labor. It recovers through rest, suitable food/water and safe conditions; severe exhaustion should limit actions without creating an abrupt control lock.
- Needs should have clear stages with visual/audio cues and readable descriptions. Avoid constant alarm sounds or screen clutter.
- Exact depletion rates should be tuned to the intended long exploration sessions and should be tested over a full play session, not guessed from real-world time alone.

Environment and body condition:
- Heat, humidity, direct sun, rain, wind, elevation and shelter affect comfort and hydration/fatigue. Tropical lowlands and cool highlands should feel different.
- Heat exposure can lead to overheating/heat illness if the player ignores warning signs; shade, rest, suitable clothing and hydration help.
- Cold high elevations and wet exposure can cause chilling; appropriate clothing, shelter, warmth and drying help.
- Environmental hazards include storms, lightning, volcanic ash, earthquakes, contaminated areas, dehydration and heatstroke, as already selected in the world design.
- Clothing and equipment can provide protection from weather, terrain, hazards and disease vectors. Protection should be visible in item descriptions and character equipment.
- Use gradual warning stages before serious consequences whenever the hazard allows it. Some acute events may still cause immediate injury if the player makes a dangerous choice.

Health and injury model:
- Separate overall health from specific conditions. A player may have wounds, fractures, infection, poisoning or tropical disease that require different treatment.
- Wounds can result from falls, wildlife, combat, environmental hazards and accidents. Minor wounds may be cleaned and bandaged; serious wounds need more treatment and recovery time.
- Fractures reduce movement or use of the affected limb and require splinting, rest and possibly advanced treatment. Avoid making a fracture a permanent or unrecoverable soft-lock.
- Infection may develop from untreated or contaminated wounds. Early cleaning and suitable medicine reduce risk; advanced infection requires stronger treatment and time.
- Poisoning may come from unsafe food/plants, venom or contaminated environments. Correct identification and treatment should matter; do not make every unknown item arbitrarily lethal.
- Tropical illnesses can be linked to climate, water, insects, wildlife or contaminated locations. Provide discoverable symptoms, prevention and treatment paths rather than random unavoidable sickness.
- Conditions should have severity, progression, symptoms, treatment compatibility and recovery state. Store them as explicit state, not as opaque unexplained penalties.
- Avoid excessive simultaneous debuffs. Prioritize the most important condition in HUD and provide details in the health screen.

Medical progression and treatment:
- Early game: clean water, basic bandages, splints, rest, simple herbal remedies and basic first aid.
- Mid game: improved medical supplies, antiseptics, better protective clothing, prepared remedies and a dedicated medical workstation.
- Advanced game: diagnostics, manufactured medicine, advanced treatment equipment and improved recovery support unlocked through research and discoveries.
- Herbs and natural materials should have identifiable uses and be discoverable through observation, documents, experimentation and progression.
- Medical recipes should identify ingredients, required station, treatment effect, limits and possible side effects where relevant.
- Treatment should not instantly erase every serious condition. Use immediate stabilization plus gradual recovery when appropriate.
- Some treatments may require another player to assist, but basic first aid and emergency self-treatment should remain possible where sensible.
- Keep medical gameplay understandable; avoid real-world medical complexity that adds friction without meaningful gameplay.

Co-op downed, rescue and death:
- When health reaches a critical threshold, the player enters a downed state rather than immediately disappearing or losing all progress.
- The teammate can reach and revive the downed player within a configurable rescue window using an interaction and possibly a medical item.
- If the rescue window expires, the player undergoes emergency recovery/respawn with greater loss of carried items, as previously selected. The shared base, research and world progress remain preserved.
- Death/recovery should not delete the player's account, character identity or shared-world ownership.
- Define a safe and deterministic respawn/recovery location policy, including cases where the base is inaccessible or both players are downed.
- The player who remains connected must be able to continue safely while the other is downed/disconnected; a disconnect must not automatically count as death.
- Prevent item duplication or loss if a player disconnects during downed/revive/respawn transactions. Recovery and inventory changes must be atomic and idempotent.
- Exact rescue timer, revive cost, carried-item loss, respawn location and repeated-death balancing remain open.

Food, water and preparation:
- Food sources include gathering, farming, hunting, fishing and later production, consistent with the resource and wildlife design.
- Food can provide hunger restoration and optional nutrition/temporary benefits. Keep the system legible; do not require tracking many micronutrients.
- Raw food can spoil; cooking and preservation extend usability. Drying, smoking, salting, preserving, refrigeration/freezing and expedition rations unlock gradually.
- Water sources may be fresh, contaminated or saline depending on location. Drinking untreated unsafe water can create illness risk.
- Water collection and treatment progress from basic collection/boiling or simple filters to advanced purification and storage.
- Show food freshness and water safety clearly in inventory and container UI. Avoid hidden spoilage that destroys valuable supplies without warning.
- Spoilage and needs simulation follow the shared world pause rules: while both players are away the world pauses, unless a later explicit decision allows limited offline progression.

Feedback and interface:
- HUD should show compact hunger, hydration, stamina and health/condition indicators without dominating the screen.
- Fatigue and environmental warnings appear contextually when they become relevant.
- A detailed health screen lists active conditions, symptoms, severity, likely cause if known, treatment options and recovery progress.
- Use distinct icons and accessible color-plus-symbol cues; never communicate a critical state through color alone.
- Provide actionable feedback such as "water unsafe", "wound needs cleaning", "too exhausted to climb" or "cold exposure increasing".
- Touch actions for eating, drinking, healing and quick-slot use must have clear targets and prevent accidental consumption.
- Keyboard/mouse and touch use the same gameplay actions and server command rules.

Simulation, multiplayer and persistence:
- Server owns canonical needs, health, conditions, injuries, treatment, downed state, revive outcomes, food freshness and water safety.
- Clients may animate meters and effects locally but receive authoritative state changes and timestamps.
- Use bounded simulation steps and state-change events rather than per-frame network updates. Pause world-time-based progression when both players leave.
- When one player remains online, the shared world continues according to the agreed online-session policy; disconnected character state must be safely frozen or otherwise handled by an explicit rule.
- Treatment, food/water consumption, revive and respawn are discrete idempotent commands with unique IDs and atomic inventory/state updates.
- Persist condition severity, treatment progress, item freshness, downed/recovery state and relevant timestamps in versioned saves.
- Reconnect must restore server truth and must not replay old local consumption or treatment commands.

Required tests:
- Long-duration hunger, thirst and fatigue progression, including recovery and warning stages.
- Heat, cold, wetness, storms, elevation and shelter effects across multiple biomes.
- Wounds, fractures, infection, poisoning and disease progression, prevention and treatment paths.
- Verify treatments consume exactly the intended items and cannot be duplicated by retries or simultaneous use.
- Co-op revive success, timer expiry, both players downed, teammate disconnect and reconnect during rescue.
- Death/recovery inventory loss, safe respawn, persistent base/research and no item duplication/loss.
- Food spoilage and water safety through storage, preservation, world pause, one-player-online and reconnect cases.
- HUD readability and touch interaction on both Android devices, including landscape safe areas and accessibility cues.
- Balance tests for extended exploration and construction sessions to ensure needs are meaningful but not tedious.

Open decisions before implementation:
- Exact hunger, hydration, fatigue and stamina rates, thresholds, warning stages and recovery speed.
- Whether food has a small set of nutrition categories or only simple hunger/benefit effects.
- Exact heat/cold exposure model, clothing protection and environmental status thresholds.
- Condition catalog, symptom presentation, severity stages, infection/poisoning/disease causes and treatment recipes.
- Which treatments are self-administered and which can benefit from co-op assistance.
- Downed timer, revive costs, emergency recovery rules, carried-item loss and respawn location.
- Whether needs/conditions progress while one player remains online but the other is disconnected, and how the disconnected character is protected.
- Food freshness rates, water contamination rules and preservation/storage effects.
- Exact HUD layout and how much condition detail appears during active play.

### Proposed wildlife, ecosystem, hunting, fishing and trapping design (2026-12-13)

Status: proposal expanding previously confirmed wildlife and gathering choices. Exact species list, population sizes, reproduction rates, AI parameters, catch rates and balance remain open. No code, assets or tests have been implemented.

Design goals:
- Make every island feel inhabited by a coherent ecosystem rather than a collection of randomly spawned targets.
- Use recognizable, grounded tropical wildlife for common species, rare species for exploration rewards and a small number of mysterious creatures connected to the abandoned technology and sea-event story.
- Let wildlife respond to habitat, time, weather, player proximity, food, threats and population pressure.
- Support hunting, fishing and trapping as useful but not mandatory ways to obtain food and materials.
- Scale simulation by distance so both Android devices can explore a large archipelago without simulating every animal at full detail.

Species, habitats and population:
- Define species as data with stable species ID, habitat preferences, climate/biome range, activity periods, diet, social behavior, movement profile, threat response, reproduction rules, drops and conservation/population limits.
- Common wildlife should include suitable tropical birds, small mammals, reptiles, insects and marine life; exact species selection and regional distribution require a deliberate content pass.
- Rare species should have distinctive habitats or conditions and offer discovery value without being required for basic survival progression.
- A limited number of unusual creatures may be tied to research sites, contaminated zones or the central sea-event mystery. Keep them grounded in the established realistic-stylized tone rather than turning the whole ecosystem into fantasy monsters.
- Each island/region tracks a bounded population model by species and habitat. Avoid spawning unlimited animals whenever the player looks away.
- Population distribution should respond to habitat suitability, food/water availability, weather/season and previous hunting pressure.
- Important species and story creatures should have authored spawn constraints or encounter rules to ensure discoveries remain fair and reproducible.

Wildlife behavior and AI:
- Nearby animals use more detailed behavior: perception, hearing/smell or simplified sensory checks, navigation, fleeing, feeding, resting, social grouping, defense and interaction.
- Animals may wander, forage, drink, rest, shelter during severe weather, defend young or territory, flee from players and react to nearby predators.
- Predator/prey relationships should be limited and carefully designed. Do not simulate a complex unrestricted food web; use a small set of readable interactions.
- Passive species generally avoid players; some may become defensive when cornered or protecting offspring. Dangerous predators should communicate warning signs and give players a chance to retreat or prepare.
- Marine species use water-specific movement and habitat rules; shallow reef, shoreline, open sea and deep-water areas can have different populations.
- Animal navigation must respect terrain, cliffs, water boundaries and island/region transitions. Avoid animals becoming trapped in inaccessible geometry.
- Far-away wildlife should use lightweight population/behavior updates or abstract counts, not full per-animal pathfinding and animation.
- When a region becomes active, instantiate a bounded selection of individual animals from its population state. On deactivation, fold their meaningful state back into the regional model without duplicating or losing population.

Reproduction, offspring and ecosystem recovery:
- Wildlife populations can reproduce when species-specific habitat, food, season and population conditions are suitable.
- Offspring should appear only for species where young are meaningful and visually feasible; use simplified growth stages rather than expensive detailed simulation.
- Reproduction must have bounded rates, population caps and resource constraints to avoid exponential population growth.
- Hunting can reduce local populations. Repeated overhunting may make a species scarce in that region and reduce future yields.
- Natural recovery should take time and depend on habitat quality, reproduction and migration where applicable; do not instantly respawn hunted animals near the player.
- Some populations may move between neighboring regions/islands through abstract migration rules, while island-isolated species remain local.
- Habitat damage or restoration can influence local populations if the related world systems are implemented; avoid adding complex ecological simulation before it has clear gameplay value.
- Because the world pauses when both players leave, reproduction, migration and recovery should also pause unless a future explicit limited-offline rule is approved.

Hunting, harvesting and animal products:
- Hunting can use the confirmed progression from primitive tools/weapons to more advanced equipment, alongside traps and cooperative tactics.
- Animal products may include meat, hides, bones, feathers, shells, oils or species-specific materials where appropriate. Drops must be defined by species and harvesting method.
- Harvesting should use explicit interaction/actions and server validation. A single animal cannot be harvested twice by two clients.
- Hunting should involve preparation, tracking, approach, equipment choice and risk; avoid requiring precision aiming that is frustrating on touchscreens.
- Some animals can flee or hide when disturbed, making stealth and terrain useful. Dangerous animals may attack if threatened or cornered.
- Avoid rewarding indiscriminate killing. Use meaningful resource yields and local population consequences; optional ethical/conservation mechanics can be considered later, not assumed for initial release.
- Carcass harvesting should be clear and bounded, with spoilage and transport constraints consistent with food storage rules.

Fishing and marine gathering:
- Support shoreline fishing, boat fishing and later specialized equipment/underwater gathering as progression expands.
- Fishing locations and catches depend on biome, depth, time, weather, season and equipment; communicate likely catch without guaranteeing every attempt.
- Fishing input should be touch-friendly and skill-based without demanding rapid repeated tapping. Provide a readable tension/progress interaction or a simpler timed interaction if testing shows that is better on mobile.
- Nets, traps, rods and later advanced gear can provide different trade-offs in yield, time, location and resource cost.
- Marine plants, shellfish and other gathering opportunities should be region-specific and respect underwater access/oxygen hazards already selected.
- Prevent fishing gear from producing unlimited resources: use regional population/catch pressure and bounded yields.

Traps and passive collection:
- Traps can capture suitable small animals or fish depending on trap type, bait, location and species behavior.
- Placement must respect terrain, habitat and proximity rules; provide a preview and clear feedback if the location is unsuitable.
- Traps require bait or maintenance where appropriate and can fail, be emptied, damaged or disturbed by weather/wildlife.
- Passive traps should not generate unlimited offline resources. They update only while the shared world is active under the online-session rules.
- Collected items must enter a valid nearby container or remain at the trap until collected; full storage must never silently delete output.
- Trap ownership is shared base/world state, so both players can inspect, refill and harvest it.

Threats, safety and player interaction:
- Animal danger should be readable through behavior, sound, tracks, warning animations and environmental clues.
- Give players non-combat options such as retreat, hiding, distraction, barriers or avoiding the habitat; combat is not always required.
- Wildlife attacks, damage and status effects are server-authoritative and use the existing health/downed systems.
- Co-op players should be able to distract, defend or rescue each other, but AI must not unfairly target only one client due to network timing.
- Animals should not attack through solid player-built walls or teleport through collision boundaries.
- Rare/mysterious creatures should have consistent encounter logic and clear evidence; avoid random unavoidable attacks at the base.

World time, weather and multiplayer:
- Wildlife activity can vary by day/night, season, weather, temperature and local habitat, with simple tunable rules.
- Server owns population changes, individual animal state when active, hunting/fishing outcomes, traps and harvested resources.
- Clients render/interpolate animal movement and cosmetic animation; they do not independently create animals or award drops.
- Use stable entity IDs, bounded active-entity counts and compact state deltas. Do not broadcast full AI state every render frame.
- For far regions, replicate only meaningful population changes and discoveries rather than every abstract animal movement.
- Both players must see the same animal, health/harvest state, trap contents and catch result. Simultaneous harvest/catch commands must be resolved once.
- Persist regional population summaries, important individual creature state, trap state, rare encounters and discovery records.
- On reconnect, restore authoritative wildlife state and do not respawn already harvested animals or duplicate trap outputs.

Performance and content:
- Use tiered simulation: detailed near-player AI, simplified active-region behavior at medium distance, and population-level updates for distant regions.
- Limit active individual animals by region and species; use spawn/despawn hysteresis to avoid flicker at distance boundaries.
- Pool reusable animal visuals/animations where practical and keep collision/navigation simple.
- Avoid expensive perception checks for every animal every frame. Use staggered updates, spatial queries and event-driven reactions.
- Provide low/medium/high wildlife density or quality settings only if they do not change authoritative resource fairness between players.
- Profile crowded habitats, predators/prey interactions, boat travel, storms and two-player encounters on both Android devices.

Required tests:
- Verify species spawn only in valid habitats and population caps are respected across repeated region loads.
- Verify identical world seed/version yields consistent regional population initialization on both clients.
- Test nearby AI behaviors: feeding, resting, fleeing, defense, predator interaction and navigation around terrain/water.
- Test population changes after hunting, reproduction, migration, region unload/reload and long active sessions.
- Verify no population growth or resource production while both players are offline under the pause rule.
- Test fishing and trapping at different locations, weather/time conditions, bait/equipment combinations and full output storage.
- Test simultaneous hunting, harvesting and fishing by both players; ensure no duplicate drops or divergent state.
- Test disconnect/reconnect during an animal encounter, harvest, trap collection or boat fishing.
- Stress-test high-density regions and mixed wildlife on both Android devices for frame time, memory, heat and battery.
- Verify rare and story-linked creatures remain discoverable under deterministic seed and population rules.

Open decisions before implementation:
- Exact common and rare species list, island distribution, habitats and marine species.
- Which species have offspring, growth stages, migration and social groups.
- Predator/prey interactions and the acceptable level of animal aggression near the base.
- Exact population caps, reproduction/recovery rates, hunting pressure and migration rules.
- Fishing minigame style, equipment progression, catch tables and regional depletion/recovery.
- Trap types, bait, maintenance, collection intervals and failure conditions.
- Animal product/drop tables, carcass harvesting and spoilage interactions.
- Wildlife density settings and active-entity budgets for the two Android reference devices.
- Whether any animals can be domesticated or raised later; livestock farming is already selected as a farming feature, but species and care mechanics remain to be designed separately.

## Current handoff — authoritative next action (2026-12-13)

- **Approval state:** P1.13, P2.22 and P3.1–P3.3 are approved/recorded as of 2026-12-13. The approved scope is the presented design and provisional architecture with open validation items disclosed; no claim of completed engineering verification is implied.
- **Current phase:** P4 — toolchain, repository and CI foundation is now authorized. P1.10–P1.12 design consistency/detail/specification work remains open and should be completed in dependency-safe parallel.
- **Next exact action:** begin P4.1: revalidate current compatible versions and licensing/terms for the runtime, package manager, Phaser, Capacitor, Android SDK/JDK/Gradle and GitHub Actions runner/build action. Confirm both target Android devices' OS/WebView baseline from recorded device data. Do not install or pin a version until the complete compatibility set is checked.
- **After P4.1:** create the minimal modular project and quality-check configuration, then GitHub Actions; commit only coherent verified batches under the direct-commit policy. P4.5 must prove a clean checkout and reproducible Android debug build before P4.6 asks the user to install on both phones.
- **User action currently required:** none during P4.1–P4.5. At P4.6 provide the exact APK and short device test steps.
- **Remaining blockers:** provider/free-tier validation, formal technical contracts, measurable budgets and representative two-device performance proof. Approval does not waive these checks or authorize paid services.
- **Last verified plan commit:** `b8f575aec21a168484d49ff8a76bc76b09fd010c` (approval and P4 authorization recorded; the saved file was fetched again and its blob SHA verified).
- **Handoff rule:** the next conversation must fetch the current complete `plan.md` from `main`, confirm this handoff against the master register, then continue with P4.1 version/compatibility validation. P1.10–P1.12 remain open for dependency-safe parallel completion. If work changes the handoff, update it in the same commit and verify by fetching the saved file again.

## Verified direct-commit policy — avoid commit noise (2026-12-13)

This policy applies to all implementation, configuration, test, asset and documentation work. It supplements the mandatory execution loop above.

### Direct commit ownership
- The assistant owns repository changes and commits directly to `main`, unless the user explicitly requests a branch or pull request.
- The user should not need to manually copy code, prepare commits or manage Git history.
- Never claim a change was committed until GitHub confirms the resulting commit and a fresh read verifies the saved content.

### Commit only after verification
- Do not create a commit merely because a file was edited or a task was started.
- First finish the coherent task or independently verifiable batch, inspect the complete diff, run all checks applicable to the current phase, fix failures, and confirm the acceptance criteria.
- Commit only when the change is internally consistent, the relevant checks pass, and the resulting repository state is ready to keep.
- For code, this normally means formatting, lint, type-check, relevant unit/integration tests, build checks and regression checks required by that task. Run only checks already available and authorized in the current phase; never bypass the P3 approval gate.
- For design/documentation tasks, verify consistency against confirmed decisions, links/sources and the master register before committing.
- After committing, fetch the changed files or relevant repository state again and verify the exact saved result.

### Keep history useful, not noisy
- Prefer one meaningful commit per completed, verified task or tightly related set of subtasks that form one coherent deliverable.
- Do not create separate commits for every small edit, intermediate file save, formatting pass or minor correction made while completing the same task.
- Do not combine unrelated tasks merely to reduce commit count. Each commit must have a clear scope and descriptive message.
- Do not commit known-broken, incomplete, unreviewed or unverified work just to preserve progress. Keep unfinished work out of `main`; record blockers and remaining work in the plan.
- If a task is too large for one safe verified change, split it into smaller independently testable deliverables and commit each only after its own acceptance criteria pass.
- A necessary urgent security or data-loss fix may be committed as soon as its focused verification passes; record any broader checks still pending.
- Keep the main branch buildable and coherent after every commit. Never leave unrelated temporary files, generated logs, screenshots or test artifacts in the repository.

### Required commit record
For every commit, record in the plan or task evidence:
1. Task ID(s) and concise scope.
2. Commit SHA and descriptive commit message.
3. Checks actually run and their outcomes (including versions/commands where relevant).
4. Any checks not run and why.
5. Fresh-fetch verification result.
6. Remaining limitations or follow-up tasks.

**Rule of precedence:** a clean, verified, coherent deliverable is more important than frequent commits or a low commit count. The goal is a readable history of completed work, not a stream of intermediate edits.



## Detailed task-by-task execution plan — authoritative implementation checklist (2026-12-13)

**This section replaces the vague milestone bullets as the day-to-day execution sequence.** The broad P4–P8 items above remain parent milestones. They may only be checked after all listed child tasks and acceptance tests are complete. Existing design chapters remain the feature requirements; this section tells the implementation owner exactly how to turn those requirements into small, testable increments. Do not try to build a whole subsystem in one task.

### Mandatory small-step delivery rule

Every child task below is handled separately, in this order:

1. **Read before editing:** fetch current main, inspect the task's design requirements, dependencies, related code, tests and last known working state.
2. **Write a task card in this plan:** task ID, one-sentence behavior, files/modules expected to change, prerequisites, acceptance criteria, test cases, regression areas and risks. If the task cannot be described in a few observable outcomes, split it again.
3. **Implement one behavior only:** no unrelated refactors, art changes or dependency upgrades in the same task.
4. **Test at the narrowest level first:** unit test for pure rules; component/system test for interactions; integration test for module boundaries; browser test for visible flows; backend test for authority/persistence; Android test when device behavior matters.
5. **Test failure cases:** invalid input, missing resources, duplicate request, interruption, reconnect, full inventory/storage, boundary values and simultaneous actions as relevant. A happy-path-only test is not sufficient for state-changing systems.
6. **Run regression checks:** all existing tests that cover changed modules, then the complete CI quality suite before the task is considered verified.
7. **Inspect the result:** review the full diff, check logs for warnings/errors, check no unrelated files or secrets changed, and verify performance impact where relevant.
8. **Commit only the complete verified slice:** one meaningful direct commit to main; no commit for an unfinished or failing task. Fresh-fetch the commit and changed files afterward.
9. **Update evidence:** record test names/results, CI run, commit SHA, known limitations and the next eligible task. Only then mark the child task [x].
10. **User test gate:** if a result depends on touch feel, readability, visuals, heat, battery, network behavior or real two-phone play, provide the exact APK/build and a short test script. Do not mark user/device acceptance before the user reports the result.

**A failed test stops dependent work.** Record the failure, fix it in the same task, rerun the failing test and all relevant regressions, then proceed. Never conceal a failing check by skipping it, weakening the assertion or marking the parent complete.

### Node.js and package-manager baseline — mandatory project-wide

- **Selected runtime:** Node.js 24.24.0 LTS, exact patch pinned for reproducible CI. Do not silently switch to Node 26 or another major.
- **Selected package manager:** npm 11.21.3, the version bundled with Node.js 24.24.0. The package manifest, lockfile, CI and developer instructions must agree.
- Add .nvmrc containing 24.24.0; set package.json engines to node >=24.24.0 <25 and npm 11.21.3; retain packageManager npm@11.21.3.
- Both web-quality and Android jobs must use Node 24.24.0, print node --version and npm --version, and fail if either differs from v24.24.0 / 11.21.3.
- All local/cloud build instructions, future backend packages, scripts and CI jobs must use the same Node 24 line unless a separately reviewed compatibility task changes this decision.
- When upgrading Node 24 patch, update .nvmrc, package constraints, CI and lockfile together; run the full suite before committing.
- Node 26 CI runs already recorded above are historical evidence that the earlier toolchain worked under Node 26. They are **not** evidence that Node 24 is verified. A new complete CI run under Node 24 is required.
- Official version evidence: Node.js 24.24.0 is an LTS security release and bundles npm 11.21.3: https://nodejs.org/en/download/archive/v24.24.0 and https://github.com/nodejs/node/releases/tag/v24.24.0.

### P4 — Toolchain and CI: small implementation tasks

#### P4.1 — Pin and verify the toolchain
- [x] P4.1.1 Set Node.js 24.24.0 as the only project runtime in .nvmrc, package.json and both CI jobs. **Evidence:** clean Node 24 CI run `49148152995` asserted `node v24.24.0` in web and Android jobs; both passed. Repository manifests/workflows use the pinned version. [Commit under test: `d42c2b0192afe154f1663441744cfee212685897`](https://github.com/nosayy/Island-Survival-Coop/commit/d42c2b0192afe154f1663441744cfee212685897).
- [x] P4.1.2 Pin npm 11.21.3 and align packageManager, engines, lockfile metadata and CI. **Evidence:** both clean CI jobs asserted `npm 11.21.3`; `npm ci` passed in both; lockfile update/check step and all downstream checks passed in run `49148152995`.
- [x] P4.1.3 Revalidate exact Phaser 4.3.0 and Capacitor 9.2.0 package versions against Node 24. **Evidence:** exact versions are pinned in `package.json` and lockfile; clean `npm ci` passed under Node 24; production build imported the Phaser game entry; Android job generated the Capacitor project and completed the debug APK build in run `49148152995`.
- [x] P4.1.4 Verify all developer dependencies (Vite, TypeScript, Vitest, Playwright, ESLint, typescript-eslint, Prettier) support Node 24. **Evidence:** run `49150263103` on source commit `47c3b78fd4937b63a2f718ba68085fc6032ee3b7`; web job `151195331742` and Android job `151195679013` both succeeded. CI printed Vite 8.4.2, TypeScript 6.0.3, Vitest 5.1.2, Playwright 1.65.2, ESLint 10.17.0, Prettier 3.10.2 and typescript-eslint 8.75.0 on Node `v24.24.0` / npm `11.21.3`. npm audit reported zero vulnerabilities; format, lint, typecheck, 3 Vitest tests, Playwright Chromium smoke test, production build and Android debug APK build passed. APK uploaded as artifact `island-survival-coop-debug-apk`; run: https://github.com/nosayy/Island-Survival-Coop/actions/runs/49150263103. **Follow-up:** log exposed `actions/cache@v4` running on Node 20 under forced Node 24; replace with a Node 24-compatible cache action in the CI action-maintenance task.
- [x] P4.1.5 Verify Capacitor-generated Android template versions for AGP, Gradle wrapper, JDK and Android plugin dependencies. **Evidence:** clean generation in run 49151958132 / Android job 151200985004 inspected Capacitor 9.2.0 output: AGP 9.4.1 in both root and Cordova plugin builds, Gradle wrapper 9.8.2, minSdk 26, compileSdk/targetSdk 37; CI aligned every generated AGP reference to stable 9.5.3 and wrapper to Gradle 9.9.3, then assembled the APK successfully on JDK 21.
- [x] P4.1.6 Verify API 37 platform and Build Tools package availability on the selected Ubuntu runner. **Evidence:** run 49151958132 / Android job 151200985004 installed `platforms;android-37.0`, `build-tools;37.0.0` and `platform-tools`; the debug APK build passed with these packages.
- [ ] P4.1.7 (deferred — native milestone) Confirm both phones' Android version, API level and WebView baseline. Both devices are confirmed on Android 16; API/WebView values remain unverified. Do not interrupt Pages-first work or ask the user now. **Test at native milestone:** record the remaining values from device diagnostics before APK/WebView acceptance.
- [x] P4.1.8 Create a single version matrix in the plan and make CI print the actual installed toolchain. **Evidence:** matrix committed in this plan; run `49155273736`, web job `151211238076` passed Node `v24.24.0` / npm `11.21.3`, direct dependency listing (Phaser `4.3.0`, Capacitor `9.2.0`, Playwright `1.66.0`, Vite `8.4.2`, TypeScript `6.0.3`, Vitest `5.1.2`, ESLint `10.17.0`, typescript-eslint `8.75.0`, Prettier `3.10.2`) and `npx cap --version` `9.2.0`; format, lint, typecheck, unit, browser and Pages build all passed. Native JDK/AGP/Gradle/SDK rows are cross-checked against the clean Android run `49151958132`; their explicit print steps run only during a manual native milestone. Ordinary run skipped Android as required. Run: https://github.com/nosayy/Island-Survival-Coop/actions/runs/49155273736.

#### P4.2 — Repository structure and engineering boundaries
- [x] P4.2.1 Define final top-level folders for client, shared contracts, backend, assets, tests and build scripts. **Evidence:** architecture document and actual folder layout committed in `adf6ddb9f0581cd298e94178998408243411df98`, stale test path removed in `0eab1db34ad5d9af148a20e8852e320a5d8862fc`; Node 24 CI run `49155817655`, web job `151213004100`, passed formatting, lint, strict typecheck, unit tests (3/3), Playwright browser smoke (1/1) and production Pages build. The Pages deployment is handled by the same run. No gameplay behavior was changed.
- [x] P4.2.2 Define and enforce import boundaries: rendering cannot own authoritative game rules; UI cannot import server internals; shared code cannot depend on Phaser, DOM or server adapters. **Evidence:** ESLint flat-config restrictions plus 9 programmatic boundary cases in `tests/unit/architecture.test.ts`; CI run `49156930895`, web job `151216544764` passed Prettier, ESLint, strict TypeScript, 12/12 unit tests (including allowed and forbidden import/global cases), Playwright 1/1 and Pages production build. Implementation commit `bf06ea011f02b885bde41dfc32ac75e82bb2408e`; strict-test correction `6a5de05d50310c2376a2ef5ba3e345faad8f16a6`.
- [ ] P4.2.3 Define naming, error handling, logging, units, coordinate conventions and serialization conventions. **Test:** representative modules follow the rules and lint catches violations where possible.
- [ ] P4.2.4 Add typed configuration loading and safe defaults. **Test:** missing, malformed and out-of-range configuration is rejected with a useful error.
- [ ] P4.2.5 Add a minimal application bootstrap with explicit lifecycle states. **Test:** start, shutdown, restart and failed initialization do not create duplicate scenes/listeners.
- [ ] P4.2.6 Add a minimal diagnostic screen/log export that excludes credentials and private tokens. **Test:** exported diagnostics contain build/device/runtime metadata but no secrets.

#### P4.3 — Quality checks and CI (existing baseline; verify again on Node 24)
- [x] P4.3.1 Run the existing Prettier check on Node 24. **Evidence:** `All matched files use Prettier code style!` in run `49148152995`.
- [x] P4.3.2 Run ESLint on Node 24. **Evidence:** `npm run lint` passed in run `49148152995`.
- [x] P4.3.3 Run strict TypeScript checking on Node 24. **Evidence:** `npm run typecheck` passed in run `49148152995`.
- [x] P4.3.4 Run Vitest unit tests on Node 24. **Evidence:** `vitest run` passed in run `49148152995`.
- [x] P4.3.5 Run Playwright browser smoke tests on Node 24. **Evidence:** Chromium browser smoke tests passed in run `49148152995`.
- [x] P4.3.6 Run production Vite build on Node 24. **Evidence:** `npm run build` (typecheck + Vite production build) passed in run `49148152995`; Android job also built web assets.
- [x] P4.3.7 Enforce dependency audit threshold. **Evidence:** `npm audit --audit-level=high` passed; audit reported `found 0 vulnerabilities` in run `49148152995`.
- [ ] P4.3.8 Verify CI fails when a test is intentionally made to fail, then restore the test. **Test:** one controlled failing assertion produces a red workflow; revert it and prove green.
- [ ] P4.3.9 Ensure test reports and APK artifacts have short, bounded retention and no secrets. **Test:** inspect artifact list, retention and contents.
- [x] P4.3.10 Establish the Pages-first playable web feedback loop. **Evidence:** push run `49153443613` on `main` / commit `e02e7aa1bb728ffe3cf2f841b3b4855e47697b6b` passed the Node 24 web quality suite, production Pages build, artifact upload and GitHub Pages deployment; the user then confirmed the live page opens on their Android device. Run: https://github.com/nosayy/Island-Survival-Coop/actions/runs/49153443613. This confirms page launch, not gameplay controls or full mobile UX.
- [x] P4.3.11 Make Android APK generation manual and milestone-only. **Evidence:** ordinary `push` run `49153443613` completed the web and Pages jobs successfully while Android job `151205629571` was `skipped`, as intended. Manual `workflow_dispatch` APK build remains available for milestone testing. Run: https://github.com/nosayy/Island-Survival-Coop/actions/runs/49153443613.

#### P4.4 — CI security and reliable operation
- [ ] P4.4.1 Set minimal GitHub Actions permissions per job. **Test:** quality job can read source and only the explicitly allowed verified artifact/commit action can write.
- [ ] P4.4.2 Remove unnecessary automatic writes to workflow files; never give a token extra workflows permission merely to auto-format YAML. **Test:** successful CI does not attempt unauthorized workflow pushes.
- [ ] P4.4.3 Pin third-party Actions to reviewed major versions and document upgrade review. **Test:** workflow scan lists every external action and its pin.
- [ ] P4.4.4 Keep signing keys, service credentials and account tokens out of source, logs and artifacts. **Test:** secret scan and deliberate test fixture confirm redaction.
- [ ] P4.4.5 Add concurrency cancellation for obsolete runs and avoid duplicate Android builds after failed web checks. **Test:** overlapping commits cancel superseded work as intended.
- [ ] P4.4.6 Verify cache keys include lockfile/toolchain inputs and cache misses do not break clean builds. **Test:** run once with empty cache and once with warm cache.
- [ ] P4.4.7 Verify workflow path filters still trigger for all source/config/test changes and skip only safe documentation-only changes. **Test:** inspect push events for representative source, workflow and plan-only commits.

#### P4.5 — Clean web and Android builds
- [ ] P4.5.1 Prove a clean checkout can install only from the committed lockfile using npm ci. **Test:** no pre-existing node_modules; no lockfile mutation.
- [ ] P4.5.2 Prove all web quality checks run from that clean checkout. **Test:** complete green CI run under Node 24.
- [ ] P4.5.3 Generate the Capacitor Android project from the committed configuration in a fresh runner. **Test:** generated Gradle project has expected package ID, SDK, plugin and wrapper versions.
- [ ] P4.5.4 Build the Android debug APK using the generated wrapper and pinned JDK/SDK only when explicitly requested for a milestone. **Test:** manual workflow dispatch runs assembleDebug successfully and APK exists at the expected path.
- [ ] P4.5.5 Install and inspect APK metadata/signature/package ID in CI. **Test:** package ID, version, minSdk, targetSdk and debug signing are as expected.
- [ ] P4.5.6 Rebuild from a second clean runner and compare build inputs/output metadata. **Test:** builds are reproducible to the documented level; explain any nondeterministic metadata.
- [ ] P4.5.7 Confirm the workflow uploads the APK only after a successful build and never uploads a stale artifact. **Test:** deliberately fail build and verify no APK artifact is published.
- [ ] P4.5.8 Measure CI runtime and artifact/cache usage. **Test:** record actual duration/size and compare with GitHub Free usage assumptions.

#### P4.6 — First APK and two-phone setup
- [ ] P4.6.1 Produce a versioned debug APK with commit SHA and build number visible in metadata/diagnostics. **Test:** inspect APK and in-app build information.
- [ ] P4.6.2 Provide the user a direct artifact link and a short install guide. **Test:** user confirms APK installs on phone A and phone B.
- [ ] P4.6.3 Verify first launch, orientation policy and correct landscape layout. **Test:** both phones start without crash or clipped critical controls.
- [ ] P4.6.4 Verify safe areas, status/navigation bars, screen cutouts and system back behavior. **Test:** screenshots from both phones at the agreed orientations.
- [ ] P4.6.5 Verify touch input, keyboard/mouse fallback where available and app pause/resume. **Test:** repeat input and lifecycle actions on both devices.
- [ ] P4.6.6 Record baseline FPS/frame-time, memory, heat and battery for a fixed 10-minute idle/scene run. **Test:** capture reproducible measurements; do not claim a target until the budget is approved from evidence.

### P5 — Two-device vertical slice: exact sequence
- [ ] P5.1.1 Implement account identity model and validation without adding social/public discovery. **Test:** valid/invalid identity and duplicate account cases.
- [ ] P5.1.2 Implement secure sign-in/session token storage and refresh. **Test:** expired, revoked, malformed and replayed token cases.
- [ ] P5.1.3 Implement private invite code/link creation, expiry and revocation. **Test:** valid invite works once; expired/revoked/guessed invite is rejected.
- [ ] P5.1.4 Enforce exactly two authorized members in the private world. **Test:** third account cannot join; both approved members can.
- [ ] P5.2.1 Implement authoritative world-session creation and durable session identity. **Test:** duplicate launch requests do not create two worlds.
- [ ] P5.2.2 Implement either-member resume with equal permissions. **Test:** either account can launch the same world after both were offline.
- [ ] P5.2.3 Implement single-writer/fencing protection for concurrent launch. **Test:** simultaneous launch from both phones results in one authoritative session.
- [ ] P5.2.4 Implement presence and disconnect grace period. **Test:** app background, network loss and force-stop have distinct, documented outcomes.
- [ ] P5.3.1 Implement player spawn and canonical world-space position. **Test:** both clients load the same spawn and coordinate conversion.
- [ ] P5.3.2 Replicate movement state at the selected measured cadence. **Test:** record RTT, jitter, update rate and bytes per second on real network.
- [ ] P5.3.3 Add interpolation and local prediction only where measurement demonstrates need. **Test:** compare perceived movement and correction magnitude under latency/loss simulation.
- [ ] P5.3.4 Resolve reconnect position and stale movement updates. **Test:** stale packets cannot rewind a player's authoritative position.
- [ ] P5.4.1 Implement one shared interactable object with server-side validation. **Test:** out-of-range and invalid target commands are rejected.
- [ ] P5.4.2 Implement one shared state mutation with command ID and idempotent result. **Test:** duplicate retries mutate state once and return the same result.
- [ ] P5.4.3 Implement simultaneous conflicting interaction handling. **Test:** both phones interact at once; final state is identical and valid.
- [ ] P5.5.1 Persist account membership, player state and the shared mutation atomically. **Test:** crash before/after commit never creates partial state.
- [ ] P5.5.2 Implement autosave/checkpoint and integrity metadata. **Test:** restore latest valid checkpoint and detect corrupted checkpoint.
- [ ] P5.5.3 Implement backup export and restore to a clean test environment. **Test:** restored world has matching revision, member IDs and object state.
- [ ] P5.6.1 Disconnect phone A while phone B remains active. **Test:** B continues; A's avatar follows documented grace/idle behavior.
- [ ] P5.6.2 Reconnect A and reconcile from authoritative state. **Test:** both clients converge without duplicate mutations or lost items.
- [ ] P5.6.3 Disconnect phone B and repeat with roles reversed. **Test:** no host-only privilege or asymmetric recovery.
- [ ] P5.7.1 Leave from phone A while B remains. **Test:** world continues and saves; A resumes later.
- [ ] P5.7.2 Leave from both phones and verify simulation pause. **Test:** world time, wildlife, production and resource state do not advance while both are offline, except any explicitly approved bounded exception.
- [ ] P5.7.3 Resume from either phone after a long offline interval. **Test:** no unintended offline simulation; checkpoint integrity remains valid.
- [ ] P5.8.1 Run automated protocol, persistence and reconnect tests. **Test:** all deterministic fixtures pass.
- [ ] P5.8.2 Run the full two-phone acceptance script on separate internet connections. **Test:** invite, join, movement, shared mutation, save, disconnect, reconnect, both-offline pause and resume pass.
- [ ] P5.8.3 Record measured network/performance results and user acceptance. **Test:** evidence includes device model, OS, build SHA, network conditions and observed defects.
- **P5 exit gate:** no full gameplay feature expansion until all P5 child tasks pass and the user accepts the vertical slice on both phones.

### P6 — Full gameplay: small, independently testable increments

#### P6.1 Platform and app lifecycle
- [ ] P6.1.1 Build the app shell and loading/error/retry states. **Test:** cold launch, failed asset load and retry.
- [ ] P6.1.2 Add settings persistence and reset-to-default. **Test:** values survive restart and reset correctly.
- [ ] P6.1.3 Add input abstraction for touch and keyboard/mouse. **Test:** identical actions produce the same game command.
- [ ] P6.1.4 Add safe-area-aware responsive landscape layout. **Test:** both phone aspect ratios and tablet layout.
- [ ] P6.1.5 Add pause/background/resume lifecycle handling. **Test:** app backgrounding does not duplicate simulation or lose input.
- [ ] P6.1.6 Add privacy-safe diagnostic export. **Test:** no access token, invite secret or private account data is exported.

#### P6.2 World coordinates, terrain and streaming
- [ ] P6.2.1 Implement canonical world coordinate math and unit conversions. **Test:** round-trip and boundary property tests.
- [ ] P6.2.2 Implement deterministic seeded random streams. **Test:** same seed/version produces identical golden output; different streams do not perturb each other.
- [ ] P6.2.3 Implement stable IDs for world, island, region, chunk and runtime entities. **Test:** IDs remain stable across reload and do not collide in generated fixtures.
- [ ] P6.2.4 Implement one hand-authored test island and terrain sampling. **Test:** coordinate, height, slope and biome queries.
- [ ] P6.2.5 Implement terrain rendering and camera culling. **Test:** visible terrain matches sampled world data; off-screen regions are not rendered unnecessarily.
- [ ] P6.2.6 Implement chunk load/unload with hysteresis. **Test:** crossing boundaries repeatedly does not flicker or duplicate entities.
- [ ] P6.2.7 Persist chunk mutations and tombstones. **Test:** modified terrain/resources survive unload/reload.
- [ ] P6.2.8 Implement collision and navigation queries independent of render tiles. **Test:** player cannot cross solid terrain/obstacles.
- [ ] P6.2.9 Implement the first island coast/beach/jungle transition. **Test:** no visible gaps, impossible slopes or collision/render mismatch.
- [ ] P6.2.10 Expand to the agreed island/biome variety only after the single-island tests pass. **Test:** golden seeds and cross-client consistency.

#### P6.3 Player characters and movement
- [ ] P6.3.1 Implement player spawn, facing and idle state. **Test:** both clients agree on identity and spawn.
- [ ] P6.3.2 Implement eight-direction movement relative to camera. **Test:** all directions, diagonals and camera rotations.
- [ ] P6.3.3 Implement acceleration, deceleration and movement bounds. **Test:** no speed exploit from diagonal input or rapid direction changes.
- [ ] P6.3.4 Implement collision against terrain and static obstacles. **Test:** walls, slopes, shorelines and narrow gaps.
- [ ] P6.3.5 Implement camera follow, zoom and rotation. **Test:** stable anchor, bounds and no input inversion.
- [ ] P6.3.6 Implement player animation state transitions. **Test:** idle/walk/run/interact transitions do not pop or desync.
- [ ] P6.3.7 Implement character appearance and equipment attachment points. **Test:** save/load and both-client appearance consistency.
- [ ] P6.3.8 Implement contextual interaction targeting. **Test:** correct nearest target chosen; occluded/out-of-range target rejected.
- [ ] P6.3.9 Implement downed/revive pose and co-op visibility. **Test:** both clients see identical state transitions.

#### P6.4 Survival, health and medical
- [ ] P6.4.1 Implement hunger as a server-authoritative value with tunable rates. **Test:** deterministic depletion and pause/resume.
- [ ] P6.4.2 Implement thirst and water consumption. **Test:** valid/invalid drink sources and inventory consumption.
- [ ] P6.4.3 Implement stamina and fatigue. **Test:** exertion, recovery and sleep thresholds.
- [ ] P6.4.4 Implement health and damage sources. **Test:** valid damage, immunity/boundaries and no client-side authority.
- [ ] P6.4.5 Implement one wound type and treatment item. **Test:** treatment consumes correct item and changes only the intended status.
- [ ] P6.4.6 Implement infection/poisoning as separate timed statuses. **Test:** stacking, treatment, expiry and offline pause.
- [ ] P6.4.7 Implement fracture/splint and movement penalty. **Test:** injury affects movement and treatment/recovery restores it.
- [ ] P6.4.8 Implement downed timer and teammate revive. **Test:** revive success, timer expiry and simultaneous revive commands.
- [ ] P6.4.9 Implement emergency recovery/death item-loss rules. **Test:** carried items loss is bounded; shared base/research remain intact.
- [ ] P6.4.10 Verify all survival timers pause when both players are offline. **Test:** long offline wait causes no unintended hunger, injury or death progression.

#### P6.5 Resources, items and inventory
- [ ] P6.5.1 Define item IDs, categories, stack limits and serialization. **Test:** schema validation and round-trip.
- [ ] P6.5.2 Implement one gatherable resource node. **Test:** range, tool requirement, depletion and respawn/persistence rules.
- [ ] P6.5.3 Implement gathering command authority and duplicate protection. **Test:** simultaneous gather does not duplicate output.
- [ ] P6.5.4 Implement inventory slots, stack merge and split. **Test:** full/partial stack, invalid count and no item loss.
- [ ] P6.5.5 Implement item dimensions and weight capacity. **Test:** capacity boundary and invalid transfer.
- [ ] P6.5.6 Implement equipment slots and stat modifiers. **Test:** equip/unequip, death/reconnect and modifier reset.
- [ ] P6.5.7 Implement durability and repair. **Test:** use at zero durability, repair cost and persistence.
- [ ] P6.5.8 Implement boat cargo as separate storage. **Test:** load/unload while moving and reconnect.
- [ ] P6.5.9 Implement mining, salvage and rare resource sources. **Test:** tool/zone gating, yield bounds and no duplicate drops.
- [ ] P6.5.10 Implement inventory UI drag/drop and touch alternatives. **Test:** small-screen usability, cancellation and full inventory.

#### P6.6 Freeform building and shared base
- [ ] P6.6.1 Implement placement preview and rotation in world space. **Test:** preview matches final position and rotation.
- [ ] P6.6.2 Implement footprint collision/overlap validation. **Test:** overlapping, out-of-bounds and unsupported placement rejected.
- [ ] P6.6.3 Implement first foundation piece. **Test:** placement, save/load and both-client visibility.
- [ ] P6.6.4 Implement one wall/floor/roof connection rule. **Test:** valid snap and invalid gap cases.
- [ ] P6.6.5 Implement support/stability calculation for a small structure. **Test:** supported build remains stable; unsupported extension is blocked or collapses predictably.
- [ ] P6.6.6 Implement door/window/stair interaction. **Test:** collision and open/close state synchronize.
- [ ] P6.6.7 Implement shared edit/demolish permissions. **Test:** both players can modify; no hidden host-only restriction.
- [ ] P6.6.8 Implement repair, salvage and material refund rules. **Test:** partial damage, repair cost and refund caps.
- [ ] P6.6.9 Implement building persistence and version migration. **Test:** reload after many connected pieces and interrupted save.
- [ ] P6.6.10 Profile a dense base on both phones. **Test:** frame time, draw calls, memory and collision cost recorded.

#### P6.7 Crafting, storage and automation
- [ ] P6.7.1 Implement recipe schema and recipe validation. **Test:** missing ingredient, invalid output and duplicate recipe ID.
- [ ] P6.7.2 Implement manual crafting with atomic ingredient reservation. **Test:** two players craft from shared stock simultaneously without negative inventory.
- [ ] P6.7.3 Implement one workstation and crafting queue. **Test:** queue start, cancel, completion and restart.
- [ ] P6.7.4 Implement shared storage with labels and capacity. **Test:** concurrent deposit/withdraw and full container.
- [ ] P6.7.5 Implement station access to connected shared storage. **Test:** ingredients are reserved once and never duplicated.
- [ ] P6.7.6 Implement power supply and consumption. **Test:** powered/unpowered transitions and restart.
- [ ] P6.7.7 Implement one conveyor/pipeline transfer. **Test:** throughput cap, blocked output and backpressure.
- [ ] P6.7.8 Implement one configurable automated production line. **Test:** recipe changes, input starvation and output full.
- [ ] P6.7.9 Implement machine wear/maintenance and safe shutdown. **Test:** interrupted production does not lose reserved materials.
- [ ] P6.7.10 Add further production stations only after the generic recipe/queue/storage contracts pass.

#### P6.8 Time, climate, weather and hazards
- [ ] P6.8.1 Implement authoritative world clock. **Test:** clients display the same time and server pause stops it.
- [ ] P6.8.2 Implement day/night lighting and visibility. **Test:** transition continuity and low-quality rendering.
- [ ] P6.8.3 Implement regional climate/temperature sampling. **Test:** island/elevation boundaries and deterministic results.
- [ ] P6.8.4 Implement rain and storm state. **Test:** start/stop, visual/audio cues and survival effects.
- [ ] P6.8.5 Implement heat/cold exposure. **Test:** clothing/shelter modifiers and safe recovery.
- [ ] P6.8.6 Implement one environmental hazard at a time (lightning, ash, quake, contamination). **Test:** warning, damage/avoidance and persistence.
- [ ] P6.8.7 Verify no world-time or hazard progression while both players are offline. **Test:** long offline interval and resume.

#### P6.9 Wildlife and ecology
- [ ] P6.9.1 Define species/habitat data and population caps. **Test:** invalid habitat and cap enforcement.
- [ ] P6.9.2 Implement one harmless animal with idle/wander/flee states. **Test:** deterministic behavior and region unload/reload.
- [ ] P6.9.3 Implement one predator and threat telegraphing. **Test:** aggro range, escape and no attack through walls.
- [ ] P6.9.4 Implement animal damage and server-authoritative health. **Test:** both clients agree after hit and reconnect.
- [ ] P6.9.5 Implement hunting/harvest and species-specific drops. **Test:** one harvest only and bounded yield.
- [ ] P6.9.6 Implement fishing at one shoreline location. **Test:** valid equipment, catch result and population effect.
- [ ] P6.9.7 Implement one trap and bait/collection loop. **Test:** invalid placement, full output and duplicate collection.
- [ ] P6.9.8 Implement reproduction/population recovery only after active-world rules are stable. **Test:** population bounds and no offline growth unless explicitly approved.
- [ ] P6.9.9 Add remaining wildlife tiers and species. **Test:** crowded-region performance and deterministic spawn consistency.

#### P6.10 Farming, food and preservation
- [ ] P6.10.1 Implement plantable soil and one crop. **Test:** invalid soil, planting cost and growth stages.
- [ ] P6.10.2 Implement watering/irrigation. **Test:** water consumption, range and crop response.
- [ ] P6.10.3 Implement harvest yield and seed return. **Test:** repeated harvest cannot duplicate resources.
- [ ] P6.10.4 Implement cooking recipe and food effect. **Test:** raw/cooked state and ingredient consumption.
- [ ] P6.10.5 Implement spoilage with explicit storage conditions. **Test:** shelf-life under ambient, chilled and preserved states.
- [ ] P6.10.6 Implement drying/smoking/salting. **Test:** conversion, time and output capacity.
- [ ] P6.10.7 Implement livestock only after species/care design is complete. **Test:** feeding, health, reproduction and bounded yields.
- [ ] P6.10.8 Verify crop/food timers follow shared-world pause rules. **Test:** offline interval does not cause unapproved spoilage/growth.

#### P6.11 Exploration, discovery and map
- [ ] P6.11.1 Implement fog-of-war/discovery for one island. **Test:** visibility only changes after valid exploration.
- [ ] P6.11.2 Implement shared map discovery. **Test:** either player discovery synchronizes once.
- [ ] P6.11.3 Implement points of interest and danger markers. **Test:** markers persist and are visible to both players.
- [ ] P6.11.4 Implement one ruin/wreck interaction. **Test:** loot/document claim is atomic and repeat visits behave correctly.
- [ ] P6.11.5 Implement shared journal entry and clue chain. **Test:** duplicate clue does not duplicate progress.
- [ ] P6.11.6 Implement cave and underwater access gates. **Test:** equipment/oxygen/pressure restrictions.
- [ ] P6.11.7 Expand handcrafted landmarks and procedural placement. **Test:** seeded world consistency and no blocked critical routes.

#### P6.12 Boats and diving
- [ ] P6.12.1 Implement rowboat spawn, boarding and disembarking. **Test:** no stuck states or position divergence.
- [ ] P6.12.2 Implement boat steering and two-player interaction. **Test:** both clients see identical heading/velocity.
- [ ] P6.12.3 Implement cargo, repair and durability. **Test:** transfer, damage and recovery.
- [ ] P6.12.4 Implement boat upgrade progression. **Test:** unlock requirements and persistence.
- [ ] P6.12.5 Implement shallow-water swimming and oxygen. **Test:** entry/exit, depletion and rescue.
- [ ] P6.12.6 Implement diving gear and underwater movement. **Test:** equipment gating and pressure/oxygen limits.
- [ ] P6.12.7 Implement underwater wreck/cave exploration. **Test:** loot authority, navigation and co-op rescue.
- [ ] P6.12.8 Profile boat travel and underwater scenes on both phones. **Test:** sustained frame-time and network update budget.

#### P6.13 Skills, research and technology
- [ ] P6.13.1 Implement skill progression from activity use. **Test:** deterministic gain, cap and reconnect.
- [ ] P6.13.2 Implement shared research data model and costs. **Test:** both players contribute without duplicate spend.
- [ ] P6.13.3 Implement research prerequisites and discovery gates. **Test:** locked node cannot be purchased early.
- [ ] P6.13.4 Implement research completion and shared unlock notification. **Test:** one completion event and both clients update.
- [ ] P6.13.5 Implement technology tier unlocks and crafting dependencies. **Test:** no recipe unlock without prerequisite.
- [ ] P6.13.6 Implement late-game automation unlocks. **Test:** progression can be reached in a seeded test world.

#### P6.14 Story and open-ended progression
- [ ] P6.14.1 Implement journal, documents and recordings. **Test:** shared discovery and readable persistence.
- [ ] P6.14.2 Implement first story landmark and clue. **Test:** clue triggers only once and can be found by either player.
- [ ] P6.14.3 Implement story milestone prerequisites. **Test:** out-of-order discovery does not corrupt progression.
- [ ] P6.14.4 Implement mystery reveal sequence. **Test:** both players receive the same canonical story state.
- [ ] P6.14.5 Implement post-revelation open-ended goals. **Test:** world remains playable and unlockable projects continue after the reveal.
- [ ] P6.14.6 Verify save migration for story progress. **Test:** old save fixture upgrades without losing discoveries.

#### P6.15 UI, controls and accessibility
- [ ] P6.15.1 Implement main menu, account and private-world screens. **Test:** loading, errors, retry and back navigation.
- [ ] P6.15.2 Implement HUD with readable health/needs and contextual prompts. **Test:** small phone screens, safe areas and localization expansion.
- [ ] P6.15.3 Implement inventory/equipment/storage UI. **Test:** drag/drop and accessible tap alternatives.
- [ ] P6.15.4 Implement build mode and construction palette. **Test:** no unintended movement while placing/rotating.
- [ ] P6.15.5 Implement map, journal and research interfaces. **Test:** pan/zoom, selection, return/back and shared updates.
- [ ] P6.15.6 Implement touch control customization. **Test:** positions/sizes persist and reset.
- [ ] P6.15.7 Implement keyboard/mouse mapping for tablets. **Test:** remapping, focus and touch still work.
- [ ] P6.15.8 Implement low/medium/high graphics settings. **Test:** settings change rendering only, not authoritative gameplay.
- [ ] P6.15.9 Verify all menus at both phone resolutions and tablet aspect ratios. **Test:** screenshot comparison and no clipped/overlapping controls.

#### P6.16 Art, animation, audio and content pipeline
- [ ] P6.16.1 Define source asset formats, naming, licenses and attribution metadata. **Test:** every imported asset has traceable provenance.
- [ ] P6.16.2 Create one complete representative biome asset set. **Test:** visual consistency, texture memory and loading.
- [ ] P6.16.3 Create one complete player animation set. **Test:** all movement/action states have correct pivots and no visible snapping.
- [ ] P6.16.4 Create one complete building family with shared scale/material rules. **Test:** footprint, depth sorting, lighting and hitbox alignment.
- [ ] P6.16.5 Create vegetation/resource/wildlife asset sets incrementally. **Test:** atlases, mip/filter behavior and memory limits.
- [ ] P6.16.6 Add sound categories and volume controls. **Test:** mute, focus/background and no repeated audio leaks.
- [ ] P6.16.7 Add effects/weather/lighting one category at a time. **Test:** low-end quality profile and sustained performance.
- [ ] P6.16.8 Automate asset validation (dimensions, missing files, duplicate IDs, license metadata). **Test:** deliberately malformed asset fails CI.

#### P6.17 Integration and regression
- [ ] P6.17.1 Integrate each subsystem through typed contracts only. **Test:** contract tests and no direct cross-module state mutation.
- [ ] P6.17.2 Verify each state-changing action is server-authoritative and idempotent. **Test:** duplicate/reordered command suite.
- [ ] P6.17.3 Verify each persistent entity survives save/load and chunk streaming. **Test:** unload/reload and backup restore.
- [ ] P6.17.4 Verify both clients converge after reconnect for each subsystem. **Test:** subsystem-specific reconnect fixture.
- [ ] P6.17.5 Run full automated regression after every integrated feature group. **Test:** no skipped or quarantined failures without an owner and expiry.
- [ ] P6.17.6 Run a short two-phone regression after every feature that affects multiplayer, UI input, persistence or performance. **Test:** exact device script and build SHA recorded.

### P7 — Release hardening: test groups and exit criteria
- [ ] P7.1.1 Unit/property tests cover deterministic math, generation, inventory, crafting, health and time rules. **Pass:** all seeded/property suites pass repeatedly.
- [ ] P7.1.2 Integration tests cover account/session, command processing, database transactions and migrations. **Pass:** clean test database and failure injection pass.
- [ ] P7.1.3 End-to-end tests cover menu → world → play → save → leave → resume. **Pass:** browser automation and Android smoke tests pass.
- [ ] P7.1.4 Multiplayer tests cover both players, simultaneous commands, reconnect and server restart. **Pass:** canonical state converges with no duplicate/lost mutations.
- [ ] P7.1.5 Security tests cover unauthorized third user, invalid invites, token expiry, replay and rate limits. **Pass:** all unauthorized actions rejected and logged safely.
- [ ] P7.2.1 Run the complete acceptance script on phone A. **Pass:** no release-blocking defect.
- [ ] P7.2.2 Run the same script on phone B. **Pass:** same behavior and no asymmetric device defect.
- [ ] P7.2.3 Run both phones on separate internet connections for a sustained session. **Pass:** measured network and sync remain within accepted budgets.
- [ ] P7.3.1 Inject latency, jitter and packet loss. **Pass:** no permanent divergence or unrecoverable session.
- [ ] P7.3.2 Restart backend during active play. **Pass:** accepted durable state is restored; uncertain command outcome is queryable.
- [ ] P7.3.3 Test simultaneous disconnect/reconnect and repeated network switching. **Pass:** one authoritative world and consistent member state.
- [ ] P7.4.1 Interrupt saves/checkpoints at each publication stage. **Pass:** previous valid checkpoint remains recoverable.
- [ ] P7.4.2 Restore backup into a clean environment. **Pass:** checksums, entity counts and both clients' view match.
- [ ] P7.4.3 Test migrations across every supported save version. **Pass:** migration is repeatable or safely rolled back.
- [ ] P7.5.1 Measure sustained frame-time/FPS and memory on both phones. **Pass:** agreed budgets met without thermal runaway.
- [ ] P7.5.2 Measure battery and thermal behavior over a representative long session. **Pass:** agreed thresholds met.
- [ ] P7.5.3 Stress large bases, wildlife, effects, boats and distant chunks. **Pass:** no crash, unbounded memory or unacceptable frame-time.
- [ ] P7.5.4 Measure bandwidth and cloud quota use for realistic two-player sessions. **Pass:** stays within approved free-tier/cost ceilings with headroom.
- [ ] P7.6.1 Run dependency, secret, authorization and data privacy review. **Pass:** no unresolved critical/high issue.
- [ ] P7.7.1 Complete the main mystery progression on a clean shared world. **Pass:** no softlocks or missing prerequisites.
- [ ] P7.7.2 Continue after the mystery reveal with long-term goals. **Pass:** world remains playable and progression remains meaningful.
- [ ] P7.7.3 Fix and retest every release-blocking defect. **Pass:** zero open release blockers; all accepted limitations listed.
- [ ] P7.8.1 Build signed release artifact using protected secrets. **Pass:** signature verified; no signing material in repository/logs.
- [ ] P7.8.2 Verify install/update/rollback and save compatibility. **Pass:** existing save preserved or migrated safely.
- [ ] P7.8.3 Prepare recovery, support and version notes. **Pass:** instructions tested against a clean device/account.

### P8 — User acceptance and release
- [ ] P8.1.1 Provide the user a test script for the complete release candidate. **Pass:** script covers all agreed player journeys and records build SHA.
- [ ] P8.1.2 User completes the script on phone A and reports defects. **Pass:** result recorded, not assumed.
- [ ] P8.1.3 User completes the script on phone B and reports defects. **Pass:** result recorded, not assumed.
- [ ] P8.2.1 Triage all user-reported issues by severity and reproducibility. **Pass:** every issue has a disposition.
- [ ] P8.2.2 Fix and retest critical/high issues. **Pass:** evidence links fix commit and passing regression.
- [ ] P8.3.1 Obtain explicit user acceptance of the release candidate. **Pass:** explicit approval recorded.
- [ ] P8.4.1 Publish release APK/AAB and source/build evidence. **Pass:** artifact downloads and installs.
- [ ] P8.4.2 Preserve backup/export, rollback and recovery instructions. **Pass:** recovery procedure rehearsed.

### Re-audit findings and precedence corrections (2026-12-13)

1. The old milestone checklist mixed design decisions, future features, broad intentions and implementation tests. It was too high-level to execute safely. The detailed P4–P8 child register above is now the execution checklist; broad milestone bullets are parent summaries only.
2. Some legacy checklist entries still say the user has not approved the design, that tests/tooling must not be installed, or that implementation remains blocked pending approval. Those statements describe the earlier pre-approval stage and are superseded by the explicit P3 approval recorded at the top. They must not be treated as current blockers.
3. P1.10–P1.12 remain useful documentation refinement tasks, but do not reopen already approved gameplay choices or block the authorized P4 work unless a concrete contradiction is found.
4. Node 26 CI results remain historical evidence only. The selected project baseline is Node 24.24.0 LTS / npm 11.21.3; all current CI jobs and future local/cloud instructions must use this baseline. The new Node 24 run must pass before P4.1 runtime compatibility is marked verified.
5. Existing broad P6 task names are not permission to implement all of a subsystem at once. The numbered P6.1.1 etc. tasks are the required incremental order; each has its own test and commit gate.
6. The Android pipeline has now successfully built and uploaded a debug APK in run `49148152995` (artifact ID `16690332420`). This proves CI compilation and artifact upload, but not artifact installation from that exact artifact, repeat-build reproducibility or two-device acceptance. Keep P4.5 and P4.6 open until their remaining criteria pass.
7. No physical-device acceptance is inferred from CI. P4.6 and P5 require real evidence from both phones, with the user only asked to install/test at those gates.
8. Do not mark the entire P4 parent complete merely because one web quality run passed. P4 requires Node 24 verification, secure CI, reproducible Android APK build and both-device installation evidence.

### Authoritative current execution order
1. Keep ordinary development on the web loop: web quality checks → Pages build → Pages deploy; test each gameplay change in the Android browser.
2. Verify Pages deployment and mobile asset loading; verify ordinary pushes do not trigger Gradle/Android builds.
3. Run a clean Android APK build only on explicit milestone dispatch, then complete the remaining P4 security/reproducibility and two-phone checks.
4. User-priority override (2026-12-13): build P6.1–P6.3 as a single-device playable core prototype before P5 multiplayer. Do not block core gameplay on nonessential CI hardening or APK work. Once movement, camera, collision and basic interaction work in the Pages build, return to P5 for private two-device co-op. Then continue P6.4 onward.
5. Continue P1/P2 documentation refinement only when it does not distract from or conflict with this authorized implementation sequence.



## Full technical baseline refresh (2026-12-13)

**Status: completed and verified in GitHub Actions.** The broad technical baseline update is committed to `main`; no gameplay feature code was changed in this maintenance pass.

- Runtime: Node.js 24.24.0 LTS + npm 11.21.3; pinned in .nvmrc, package engines, lockfile and both Actions jobs.
- Direct npm packages: Playwright Test updated 1.65.2 → 1.66.0. Phaser 4.3.0, Capacitor 9.2.0 (core/android/CLI), Vite 8.4.2, TypeScript 6.0.3, ESLint 10.17.0, Prettier 3.10.2, Vitest 5.1.2 and typescript-eslint 8.75.0 are current stable/compatible versions for this stack.
- TypeScript 6.0.3 remains intentionally pinned: current typescript-eslint parser support does not include TypeScript 7. Do not update TypeScript alone and break type-aware linting.
- GitHub Actions upgraded to checkout v7, setup-node v7, cache v6, setup-java v6 and upload-artifact v7; Gradle setup remains on major v6. The cache action no longer uses the old Node 20 runtime.
- Android toolchain: JDK Temurin 21.0.13+2, stable AGP 9.5.3 in every generated Gradle build file, Gradle 9.9.3, Android platform API 37, Build Tools 37.0.0; generated Capacitor 9.2.0 template baseline was AGP 9.4.1 / Gradle 9.8.2 / minSdk 26 / compileSdk 37 / targetSdk 37.
- AGP 9.6.0 was tested and rejected because its stable artifact was not available in Google Maven; the latest published stable version 9.5.3 was selected and passed the clean APK build.
- CI now reports direct dependency status and runs lockfile regeneration, npm ci, audit, formatting, lint, typecheck, unit tests, Playwright Chromium smoke tests, production build, clean Capacitor generation, template inspection and Android APK assembly.
- Final verification: run 49151958132 on source commit 201e0d84c749036a0e43f8ebe5d979799b2d3614; web job 151200655472 and Android job 151200985004 both succeeded. Web checks included 3 Vitest tests and 1 Chromium launch smoke test; npm audit found 0 vulnerabilities. Android `assembleDebug` succeeded with AGP 9.5.3 + Gradle 9.9.3 and all generated AGP references aligned.
- APK artifact `island-survival-coop-debug-apk`, artifact ID 16692745509, 7,780,828 bytes, SHA-256 `94d109c024e4ddbd6d87cc4f86d1e4be046f09726584d36f18752872cc4d29b6`, expires 2026-12-16. Run: https://github.com/nosayy/Island-Survival-Coop/actions/runs/49151958132.
- Remaining distinction: CI APK success is not a two-physical-phone acceptance test. The actual phones' Android/WebView versions remain to be recorded in P4.1.7.
## Current handoff — detailed execution register (2026-12-13)

- **Current approved state:** P3 approval is complete. Toolchain preparation and implementation are authorized; no paid services or physical-device testing are assumed.
- **Current runtime baseline:** Node.js 24.24.0 LTS + npm 11.21.3. The .nvmrc, package engines, lockfile and both Actions jobs must match. Node 26 run results are historical only.
- **Current phase:** playable core prototype, Pages-first. The Node 24 toolchain, modular folder structure and Pages deployment loop are established. Nonessential P4 hardening tasks remain tracked but are not blockers for the first single-device core. Native API/WebView and APK work remain deferred.
- **Device baseline update (2026-12-13):** the user confirmed that **both Android test devices run Android 16**. API level and WebView versions are not yet recorded. Keep P4.1.7 open only for those technical details; do not ask the user to collect them now or let this block Pages-first gameplay development. Revisit them when native APK/WebView validation becomes an active milestone.
- **Latest verified baseline before refresh:** run 49150263103 (web job 151195331742, Android job 151195679013) from commit 47c3b78fd4937b63a2f718ba68085fc6032ee3b7 passed. The old actions/cache@v4 Node 20 warning has been addressed by upgrading workflow actions; the refreshed action set is being validated in run 49150896595.
- **Next:** build the playable core in this order: P6.2.1 coordinate math; P6.2.2 deterministic seed streams; P6.2.4 hand-authored island; P6.2.5 terrain rendering; P6.1.3 touch/keyboard input abstraction; P6.3.1 spawn/facing; P6.3.2 movement; P6.3.3 movement feel; P6.2.8/P6.3.4 collision; P6.3.5 camera follow; P6.3.6 animation; P6.3.8 interaction. Then return to P5 multiplayer. Keep remaining P4 hardening and P4.6 native-only work deferred unless a concrete issue blocks core development.
- **User action now:** none. Both devices are confirmed on Android 16. Continue ordinary development and testing through GitHub Pages in the Android browser; do not ask for APK installation, API-level or WebView details during current Pages-first work.
- **Commit discipline:** one meaningful commit after the coherent task's checks pass; no commits for intermediate or failing states. Record exact task IDs, tests, CI run, commit SHA, fresh-fetch verification and remaining limitations.
- **Latest verified CI evidence:** run `49150263103` on source `47c3b78fd4937b63a2f718ba68085fc6032ee3b7`; web job `151195331742` and Android job `151195679013` both succeeded. Node 24 developer CLI verification, quality checks, browser smoke test, production build and Android debug APK build passed. Run: https://github.com/nosayy/Island-Survival-Coop/actions/runs/49150263103. Earlier clean Node 24 baseline run `49148152995` is retained as historical evidence.
- **Verified evidence source:** implementation commit `d42c2b0192afe154f1663441744cfee212685897`; evidence/plan commits `23ee1747fcd52790148558c7076dc26062647042` and `954a24482796292f16409f6103ea077969f592ec` were committed directly to `main` and fresh-fetched successfully.


## Web-first development workflow (2026-12-13)

**Decision:** ordinary development and gameplay testing happen on GitHub Pages first. Android APK generation is no longer part of every push or pull-request run. The user tests the latest main-branch build directly in the Android browser; an APK is produced only at a planned milestone or when a native Android-specific test is required.

- Main-branch changes run the web quality suite (Node 24.24.0 / npm 11.21.3, audit, format check, lint, typecheck, unit tests, Playwright Chromium smoke test and production web build).
- After the web suite passes, a separate least-privilege Pages job publishes the verified `dist/` artifact to `https://nosayy.github.io/Island-Survival-Coop/`.
- A dedicated `build:pages` script supplies the project-site base path. The normal `build` remains rooted for Capacitor/native packaging; this avoids breaking Android asset URLs.
- Android Gradle job is gated behind manual `workflow_dispatch` input `build_android=true`. Pushes and pull requests must not run Gradle or upload an APK.
- APK artifact retention is 7 days; it is a milestone deliverable, not the daily test mechanism.
- Verified in run `49153443613`: the production Pages artifact deployed successfully; the user confirmed the live URL opens on their Android browser; the ordinary push skipped the Android Gradle job. Broken-asset gameplay validation remains part of subsequent browser/device test cycles.
- Current change under validation: workflow commit `4d90689081c6008ceb3861c4839cd771d2c2e905`, Pages build script commit `c6b226ce63774ded88b838d7753646a0b88989a9`, native/local Vite base preserved in `60211c370711a939ce27bf2df42f7f816a92c7dd`.


## Pages-first workflow verification — 2026-12-13

- [x] The main-branch push workflow passed the Node 24 quality suite, built the production Pages bundle and deployed it successfully. Evidence: run `49153443613`, source commit `e02e7aa1bb728ffe3cf2f841b3b4855e47697b6b`; web job `151205382101` and Pages deploy job `151205627773` both completed with `success`.
- [x] Ordinary push did not run the Android Gradle build. Evidence: Android job `151205629571` completed with `skipped` in the same push run.
- [x] User opened `https://nosayy.github.io/Island-Survival-Coop/` on an Android device and explicitly confirmed that it loads.
- Scope limitation: this verifies deployment and page startup only. It does not verify character movement, touch gameplay, asset behavior through every scene, multiplayer, saving, APK installation or two-phone compatibility.
- The previous Pages deployment stall was resolved by the retry-safe unique artifact naming in commit `e02e7aa1bb728ffe3cf2f841b3b4855e47697b6b`; this run completed the deploy step successfully.
- **Superseded next-action note:** native API/WebView collection is deferred. The next development task is the playable core prototype, not device metadata.


## User-confirmed Pages-first development decision — 2026-12-13

- **Primary test and feedback target:** GitHub Pages at `https://nosayy.github.io/Island-Survival-Coop/`. The user confirmed that the page opens on their Android device. All normal development previews, gameplay iteration and user feedback should use the deployed Pages build, opened in the Android browser.
- **Do not make APKs part of the ordinary development loop.** No APK build, install or APK-related user task is needed now. APK generation is deferred until a planned native Android milestone, a specific native-only test, or the later two-device packaging/acceptance phase explicitly requires it. The Android workflow remains manual-only (`workflow_dispatch` with `build_android=true`); ordinary pushes and pull requests must continue to skip Android Gradle and APK artifact upload.
- Before any future APK milestone, run the web quality suite and Pages deployment as usual; only then trigger the manual Android build if the milestone actually needs it. Never imply that a Pages browser test proves native APK behavior.
- **Device fact supplied by the user:** both test devices run Android 16. API levels and Android System WebView versions have not been verified. This is recorded as partial device baseline only; it is not a blocker for current Pages-first work and must not trigger repeated requests to the user now.
- **Current working mode:** build and test the single-device core through GitHub Pages in the Android browser. The user should not be asked to make further design or technical decisions unless genuinely necessary. APK and native-only checks remain deferred. Do not mark multiplayer or two-phone acceptance complete.


## Toolchain version matrix and verification policy — 2026-12-13

| Layer | Selected version | Verification source / when logged |
|---|---:|---|
| Node.js | 24.24.0 | Every web-quality run; exact assertion |
| npm | 11.21.3 | Every web-quality run; exact assertion |
| Phaser | 4.3.0 | `npm ls --depth=0` |
| Capacitor core / Android / CLI | 9.2.0 | `npm ls --depth=0` and `npx cap --version` |
| Vite | 8.4.2 | `npx vite --version` |
| TypeScript | 6.0.3 | `npx tsc --version` |
| Vitest | 5.1.2 | `npx vitest --version` |
| Playwright Test | 1.66.0 | `npx playwright --version` |
| ESLint | 10.17.0 | `npx eslint --version` |
| typescript-eslint | 8.75.0 | `npm ls --depth=0` |
| Prettier | 3.10.2 | `npx prettier --version` |
| GitHub Actions | checkout v7; setup-node v7; cache v6; upload-artifact v7; configure-pages v5; upload-pages-artifact v4; deploy-pages v4; setup-java v6; Gradle setup v6 | Workflow source review; these are action major pins, not immutable SHA pins |
| JDK | Temurin 21.0.13+2 | Manual Android milestone job: `java -version` |
| Android Gradle Plugin | 9.5.3 | Manual Android milestone job inspects generated Gradle declarations and asserts all references |
| Gradle wrapper | 9.9.3 | Manual Android milestone job: `./gradlew --version` |
| Android compile / target API | 37 | Manual Android milestone job; generated Capacitor template and SDK installation |
| Android Build Tools | 37.0.0 | Manual Android milestone job; installed-package listing |
| Android minSdk | 26 | Generated Capacitor 9.2.0 template inspection |
| Android System WebView | Not yet measured on either device | Deferred until native APK/WebView milestone; both phones are Android 16 |

The routine Pages-first workflow must report and assert the JavaScript toolchain without invoking Android Gradle. Native-only versions are printed only when the manual Android milestone job is intentionally run. Updating any row requires a compatibility review and a passing clean CI run; do not silently upgrade a single related tool.



### P4.1.8 verification record — 2026-12-13

- [x] The version matrix is stored in this plan and the routine Pages-first CI prints the actual JavaScript dependency graph and exact tool versions. Evidence: commit `00e1fdc52ea7f1590627ce772ab0e584ae1febdc`; web job `151211238076` in run `49155273736` passed. The log shows Node 24.24.0, npm 11.21.3, Phaser 4.3.0, Capacitor 9.2.0, Vite 8.4.2, TypeScript 6.0.3, Vitest 5.1.2, Playwright 1.66.0, ESLint 10.17.0, typescript-eslint 8.75.0 and Prettier 3.10.2.
- [x] Existing native toolchain rows are backed by clean Android generation/build evidence in run `49151958132`; the normal workflow correctly skipped Android in run `49155273736`.
- Native-only version printout is deferred to the next intentionally triggered Android milestone; it is not part of daily Pages checks.


### P4.2.1 task card — modular repository layout

- **Behavior:** establish a provider-neutral folder layout separating Phaser presentation, pure shared code/contracts, authoritative server logic, source assets, tests and build scripts.
- **Expected paths:** `src/client`, `src/shared/contracts`, `src/server`, `assets`, `tests/unit`, `tests/integration`, `tests/e2e`, `scripts`.
- **Migration:** move the existing Phaser bootstrap/scene/styles into `src/client`, pure math into `src/shared`, its unit test into `tests/unit`, and the browser smoke test into `tests/e2e`; update HTML and test/build configuration without changing runtime behavior.
- **Boundaries:** client owns rendering/input; shared code contains serializable contracts and pure utilities with no Phaser/browser/server dependencies; server owns authoritative rules and persistence adapters; assets are data only; tests are grouped by level; scripts contain deterministic automation. Hosting provider remains unselected in this structural task.
- **Acceptance:** existing tests remain; Vite entry and Pages base path resolve; Vitest and Playwright discover the correct suites; strict TypeScript, lint and formatting pass; no stale imports/paths remain.
- **Regression risks:** HTML entry, relative imports, Vitest include, Playwright testDir, TypeScript include and GitHub Pages base path.
- **Candidate implementation:** pending CI verification.


### P4.2.1 verification record — 2026-12-13

- [x] The Phaser entry point, scene and styles now live under `src/client`; pure math lives under `src/shared`; contract/server/assets/scripts/integration-test folders are established; unit and browser tests live under `tests/unit` and `tests/e2e`.
- [x] HTML, TypeScript, Vitest and Playwright configuration point to the new paths. The old `src/core/math.test.ts` path was removed in cleanup commit `0eab1db34ad5d9af148a20e8852e320a5d8862fc`.
- [x] CI evidence: run `49155817655`, web job `151213004100` succeeded. Formatting, ESLint, TypeScript, all 3 unit assertions, browser smoke test and production Pages build passed. Android job was skipped, as intended.
- Architecture guide: `docs/ARCHITECTURE.md`. Main implementation commits: `adf6ddb9f0581cd298e94178998408243411df98` and `0eab1db34ad5d9af148a20e8852e320a5d8862fc`.


### Priority correction — playable core before multiplayer (2026-12-13)

The user correctly clarified that the game must have a real playable core before more technical administration or the two-device backend becomes the focus.

**New execution order**
1. Keep the existing Node 24 / Pages quality loop stable. Do not add more nonessential CI/architecture work while it does not block gameplay.
2. Build the single-device isometric island prototype using the existing detailed P6.1–P6.3 tasks: world coordinates and deterministic island data; render one coherent island; spawn a controllable character; touch and keyboard movement; camera follow; collision; basic contextual interaction.
3. Deploy each verified slice to GitHub Pages and test it in the Android browser. No APK work is required.
4. Only after the core is genuinely playable, return to P5 for private two-player accounts, shared world/session, authoritative synchronization, persistence and reconnect.
5. Then continue P6.4 onward with survival, gathering, inventory, construction, crafting, ecology, exploration and progression.

**Important scope distinction:** this is a single-device gameplay prototype first, not a decision to abandon the approved private two-player co-op design. Multiplayer is postponed until the core controls and world are real. Existing P5 two-device acceptance requirements remain mandatory before the full co-op game is considered complete.

**Current core task order:** P6.2.1 → P6.2.2 → P6.2.4 → P6.2.5 → P6.1.3 → P6.3.1 → P6.3.2 → P6.3.3 → P6.2.8/P6.3.4 → P6.3.5 → P6.3.6 → P6.3.8. Each remains a separate tested slice; do not mark a parent complete based on a static scene.

**User burden:** no more routine questions. The assistant owns implementation, testing, plan updates and Pages deployment. Ask only if a real product decision cannot be derived from the already approved design.

**P4.2.2 status correction:** the ESLint boundary rules and their nine positive/negative fixtures were implemented and verified in run `49156930895`; the earlier deferred/reverted note is obsolete.


### P4.2.2 task card and verification record — 2026-12-13

- **Behavior:** make dependency direction executable rather than relying on documentation.
- **Rules:** client may depend on shared contracts/utilities but not server internals; shared and server layers may not import Phaser/Capacitor or use browser globals; shared cannot import client/server modules.
- **Tests:** ESLint's programmatic API exercises nine virtual TypeScript fixtures, including an allowed client-to-shared import and forbidden cross-layer imports/browser globals.
- **Result:** 12/12 Vitest tests passed across 2 files; Prettier, ESLint, strict TypeScript, Playwright and production Pages build passed in run `49156930895`, web job `151216544764`. No test was weakened. The first attempts exposed formatter and strict TypeScript issues, both fixed before the passing run.

## Latest user instruction — complete technical foundations without further questions (2026-12-13)

The user explicitly instructed the assistant to finish all technical foundations autonomously and not ask further technical questions. Continue the approved technical task register, use existing decisions and current evidence, and ask only if a genuine product decision cannot be resolved from approved requirements. Keep Pages-first development and defer APK/API/WebView collection until a native milestone. Preserve the single-device playable-core priority before the two-device multiplayer implementation.
