# Backend decision record — B1

**Status: recommended architecture; prototype validation still required.**
**Reviewed:** 2026-12-14
**Scope:** private, persistent, two-player Android co-op; no always-on home server; free-tier-first.

## Decision candidate

Use a split architecture:
1. **Cloudflare Workers + one SQLite-backed Durable Object per private world** for the authoritative world session, WebSocket transport, server-side command validation, player presence, and durable world snapshots.
2. **Firebase Authentication** for player identity. The client obtains a Firebase ID token; the Worker verifies its signature, issuer, audience, expiry, and subject before allowing a connection. The Worker must never trust a client-supplied player ID.
3. **GitHub Pages** remains static client hosting only. It is not a game server.

This is a candidate, not an implemented or production-approved backend. Do not add provider SDKs or credentials to the game until the prototype passes the checks below.

## Why this is the current recommendation

- A Durable Object provides one coordination point for a world, fitting a strict two-player shared world and avoiding split-brain hosts.
- WebSockets provide continuous bidirectional updates rather than polling snapshots.
- The WebSocket Hibernation API allows an idle Durable Object to hibernate while connected sockets remain open; persistent state must be stored outside memory.
- SQLite-backed Durable Objects are available on Workers Free.
- Firebase lists most Authentication options among its no-cost products, while Cloud Functions require the Blaze billing plan. We therefore do not depend on Cloud Functions.
- The split keeps authoritative game rules on the server while the client remains an input/rendering layer.

## Verified free-tier constraints (review date: 2026-12-14)

### Cloudflare Workers / Durable Objects Free

- Workers: 100,000 requests/day; 10 ms CPU per HTTP request; 128 MB memory.
- Durable Objects: 100,000 requests/day, including HTTP requests, WebSocket messages (with a 20:1 billing ratio for incoming WebSocket messages), and alarms.
- Durable Object duration: 13,000 GB-s/day.
- SQLite-backed Durable Object storage: 5 million row reads/day, 100,000 row writes/day, 5 GB stored data total.
- Exceeding a Free limit can cause further Durable Object operations to fail. The game must handle this as a service-capacity error; never silently discard confirmed player actions.
- Use the Hibernation WebSocket API, not the standard non-hibernating accept path, for the world session.
- Do not use frequent timers that prevent hibernation. Persist authoritative changes before acknowledging them.

Official references:
- https://developers.cloudflare.com/durable-objects/platform/pricing/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/durable-objects/examples/websocket-hibernation-server/

### Firebase Authentication Spark

- Most Firebase Authentication options are listed as no-cost products.
- Cloud Functions are not available on Spark; they require Blaze.
- Do not enable billing or Blaze as part of this project without explicit approval.
- Verify current provider-specific quotas and email delivery restrictions during the prototype.
- Official reference: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans

## Proposed world-session model

- A stable private world ID maps to exactly one Durable Object ID.
- The server validates every state-changing command: player identity, world membership, command schema, distance, resources, ownership, and current world revision.
- Position updates are ephemeral, bounded, rate-limited, and broadcast to the other connected player. They are not written to SQLite on every movement frame.
- Inventory, collected resources, placed objects, crafting results, world revision, and player-safe reconnect state are durable.
- Persist important changes transactionally before sending a success acknowledgement.
- Save on important mutations and on a bounded checkpoint interval; use revision numbers and idempotency keys to reject duplicates.
- The server stores membership and invite records. A world is private and has a hard capacity of two distinct authenticated users.
- When both players disconnect, no gameplay simulation continues. The Durable Object may hibernate; the last confirmed state remains in SQLite.
- When one player remains connected, the session remains active for that player. The disconnected player's character must be placed in a safe, non-interactive state.
- Reconnection loads the last confirmed snapshot and reconciles the active session; it must not create a second world instance.

## Risks and constraints

- A free-tier limit is a ceiling, not a service-level guarantee. If a limit is exceeded, writes or connections may fail; implement backpressure, retry rules, and clear UI errors.
- The 10 ms Workers CPU limit needs measurement with real token verification and command validation. Keep heavy world generation off the request path and generate deterministic data from a seed.
- Firebase token verification needs key rotation handling and a short, safe JWKS cache. Never accept unsigned tokens or decode a JWT without verifying its signature.
- SQLite storage is persistent but must not be treated as a backup. Design export/restore and corruption recovery separately before production.
- The game must not rely on a single in-memory host or client-side authority.
- No provider can be described as permanently free or unlimited.

## B1 prototype acceptance checklist

B1 remains [~] until all of these are demonstrated:

- [ ] Create a Cloudflare Worker and SQLite-backed Durable Object in a test account without enabling a paid plan.
- [ ] Verify a Firebase ID token on the Worker; reject missing, expired, wrong-audience, wrong-issuer, and invalid-signature tokens.
- [ ] Connect two independent browser/device clients to the same private world over WebSocket.
- [ ] Reject a third user and reject a valid user who is not a member of that world.
- [ ] Send a validated test command; both clients receive the same committed revision exactly once.
- [ ] Disconnect both clients, allow the Durable Object to hibernate, reconnect, and recover the same persisted revision.
- [ ] Exercise duplicate commands, malformed/oversized messages, abrupt disconnects, and stale revisions.
- [ ] Record measured CPU time, request count, SQLite reads/writes, message rate, and a conservative two-player daily usage estimate.
- [ ] Confirm no payment method, paid tier, or billable feature is required for the prototype.

## Explicit non-decisions

- No production account provider configuration has been created.
- No Firebase or Cloudflare credentials belong in Git.
- No public matchmaking, more than two players, voice chat, or peer-to-peer NAT traversal is included.
- No production deployment or real-player data is authorized by this decision record.