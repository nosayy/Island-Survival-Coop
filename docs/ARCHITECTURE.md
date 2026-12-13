# Repository architecture

## Module layout

```text
src/
  client/                 Phaser scenes, rendering, camera and platform input
  shared/
    contracts/            Versioned serializable domain/network contracts
    math.ts               Pure platform-independent utilities
  server/                 Authoritative commands, world simulation and persistence ports
assets/                   Source art, audio and provenance metadata
tests/
  unit/                   Pure rule and utility tests
  integration/            Cross-module and persistence/transport contract tests
  e2e/                    Browser-visible application flows
scripts/                  Deterministic build, validation and asset tooling
docs/                     Design, architecture and technical decisions
```

## Dependency direction

- `client -> shared`: presentation translates user input into typed commands and renders canonical state.
- `server -> shared`: authoritative logic validates commands and publishes canonical state.
- `shared -> no application layer`: contracts and pure utilities must not import client, server, Phaser, DOM or provider SDKs.
- `assets` are data, never a source of executable game rules.
- Tests may exercise multiple layers, but production modules must not import test code.
- Server hosting, session transport and database providers remain behind interfaces until the separate provider evaluation task is complete.

## Runtime responsibilities

The browser/Pages build hosts the client only. It is not authoritative for inventory, crafting, world progression or persistence. The server module will be adapted to a selected server runtime only after provider/cost/security evaluation. A Pages deployment is not a multiplayer backend.

## Testing layout

- Unit tests live under `tests/unit` and cover deterministic pure behavior.
- Integration tests live under `tests/integration` and cover typed boundaries and persistence adapters.
- Browser end-to-end tests live under `tests/e2e`.
- CI must discover each suite explicitly; adding a test outside its suite must not silently skip it.
