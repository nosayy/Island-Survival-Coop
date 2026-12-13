# Technical decisions and constraints

This document separates confirmed constraints from proposed architecture. Nothing below should be described as implemented until verified in the project.

## Confirmed constraints
- Target platform: Android phones.
- Two players connect online from separate devices and potentially different locations.
- No PC is available for the user's development workflow.
- Available development hardware includes an Android tablet with keyboard and two Android phones for testing.
- Development should use free tools and services wherever possible.
- No paid asset packs, subscriptions or mandatory paid hosting are assumed.
- No permanent third device should be required to keep the world running.
- The game is first-person and PvE co-op.
- Both players share world state, base permissions and progression.

## Architecture requirements
- Multiplayer must be designed into the project from the beginning.
- Both devices must agree on world identity, procedural generation seed and persistent changes.
- Shared world state must survive both players leaving.
- The world pauses when nobody is connected.
- Reconnection and interrupted-session recovery must be considered early.
- Host authority, ownership transfer, conflict handling and save validation need explicit design and testing.
- Do not assume direct peer-to-peer internet connectivity will always work; NAT and carrier-grade NAT may require a relay solution.
- Do not promise permanently free relay infrastructure without verifying its limits and terms.

## Save-system requirements
- Shared save with versioning and validation.
- Autosave at safe intervals and important events.
- Avoid corrupting the last valid save if a write is interrupted.
- Keep recoverable backups on both devices where feasible.
- Define which changes are confirmed and synchronized before reporting them as safely saved.
- Define how host departure, host migration and crash recovery work before relying on them.

## Android performance requirements
- Test on the actual target phones throughout development.
- Prefer scalable rendering and conservative memory use.
- Use distance-based simplification for wildlife and world simulation.
- Profile CPU, GPU, memory, network traffic, battery use and thermal behavior.
- Do not rely only on editor performance as proof of device performance.

## Open technical decisions
- Engine and exact version.
- Rendering backend and graphics settings.
- Multiplayer transport and session discovery.
- Whether a relay is needed and which free options are viable.
- Host migration and authoritative simulation details.
- Save format, synchronization protocol and conflict resolution.
- Build and deployment workflow from Android-only hardware.

## Proposed development approach (not yet approved)
Godot 4.x with GDScript was discussed as a possible zero-cost Android-friendly route. The Android editor has workflow limitations and must be tested on the available tablet before the engine is locked in. No engine choice is final until a small 3D and networking prototype has been built and tested.

## Security and reliability
- Never trust client-supplied inventory, crafting or progression results without server/host validation.
- Validate incoming network messages and keep message sizes bounded.
- Handle disconnects, duplicate messages and stale state safely.
- Do not store credentials or private tokens in the repository.
- Keep backups and document recovery procedures.