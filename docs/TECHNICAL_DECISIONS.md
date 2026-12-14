# Technical decisions and constraints

## Confirmed project decisions
- Game: Android-first 2.5D isometric survival co-op for exactly two players.
- Engine/runtime: Phaser 4.3.0 with pure JavaScript ES modules; Capacitor 9.2.0 is reserved for Android packaging.
- Build toolchain: Node.js 24.24.0, npm 11.21.3, Vite 8.4.2, Vitest 5.1.2, Playwright 1.66.0.
- Main development and test delivery: GitHub repository and GitHub Pages. The Pages site hosts the client only, never authoritative game state.
- Players use separate Android phones over the internet and may be in different locations.
- Private shared world for two players, PvE only, equal permissions, shared base and progression.
- The world is persistent. If one player remains connected, that player can continue. If both leave, gameplay simulation pauses and the last confirmed state is retained.
- A disconnected player's character must be safe and non-interactive until reconnect.
- Development and operation should remain free or within free tiers. Do not enable billing, paid plans, or paid assets without explicit approval.
- No permanent third device or home-hosted server may be required.

## Architecture requirements
- The client sends intent/commands and renders canonical state; it must not authoritatively award inventory, crafting results, progression, or world mutations.
- A world must have exactly one authoritative session at a time.
- Validate authentication, world membership, command shape, range, resources, ownership, revision, and rate limits on the server.
- Handle reconnects, duplicate commands, stale revisions, abrupt disconnects, and interrupted persistence.
- Persist important mutations before acknowledging success; use versioned snapshots and recovery/export procedures.
- Position updates should be smooth and ephemeral; durable gameplay changes must be committed and reconciled.
- Never put service secrets, signing keys, or privileged tokens in the client or Git repository.
- Provider SDKs must not leak into pure shared game rules. Keep provider adapters behind server-side interfaces.

## Backend provider evaluation
- Current recommendation: Cloudflare Workers + SQLite-backed Durable Objects for authoritative world sessions, WebSocket transport, and persistent world state; Firebase Authentication for identity.
- This recommendation is documented in docs/BACKEND_DECISION.md and is not yet a production-approved implementation.
- B1 remains in progress until a real two-client prototype proves token verification, private membership, shared authoritative state, hibernation/reconnect, and free-tier usage limits.
- Firebase Cloud Functions are explicitly excluded from the Spark-tier design because they require the Blaze billing plan.
- Cloudflare Free limits must be monitored and tested; exceeding a limit can make further operations fail. No unlimited/free-forever claim is permitted.

## Android performance requirements
- Test on the actual POCO X7 Pro and HONOR 90 throughout development.
- Keep rendering scalable and memory use conservative.
- Profile CPU, GPU, memory, network traffic, battery use, and thermal behavior.
- Browser/CI results do not replace manual testing on both Android devices.

## Explicitly not decided or not implemented
- Firebase project creation, account-provider configuration, and production credentials.
- Cloudflare account configuration, Worker deployment, Durable Object namespace, and production database.
- World invitations, account linking, production authorization policies, and server-side save migration.
- Production backup/restore, host migration, public matchmaking, and support for more than two players.
- No backend should be marked complete until the B1 prototype acceptance checklist passes.