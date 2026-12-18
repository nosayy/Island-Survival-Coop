import test from "node:test";
import assert from "node:assert/strict";
import { createIsland } from "../src/world/islandGen.js";
import { revealNearbyTiles } from "../src/systems/exploration.js";
import { createPlayer } from "../src/entities/player.js";

test("nearby exploration reveals only land tiles inside the discovery radius", () => {
  const island = createIsland(1847);
  const player = createPlayer();
  const state = { island, player, exploredTiles: new Set() };
  const revealed = revealNearbyTiles(state, 4);
  assert.ok(revealed > 0);
  assert.equal(revealed, state.exploredTiles.size);
  for (const key of state.exploredTiles) {
    const [x, y] = key.split(",").map(Number);
    assert.ok(island.landKeys.has(key));
    assert.ok(Math.hypot(x + 0.5 - player.x, y + 0.5 - player.y) <= 4);
  }
});

test("exploration is idempotent and only reveals newly visited terrain", () => {
  const island = createIsland(1847);
  const state = { island, player: createPlayer(), exploredTiles: new Set() };
  const first = revealNearbyTiles(state, 4);
  assert.ok(first > 0);
  assert.equal(revealNearbyTiles(state, 4), 0);
  state.player.x += 5;
  const second = revealNearbyTiles(state, 4);
  assert.ok(second > 0);
  assert.equal(revealNearbyTiles(state, 4), 0);
});

test("invalid exploration input is ignored safely", () => {
  assert.equal(revealNearbyTiles(null), 0);
  assert.equal(revealNearbyTiles({ island: { tiles: [] }, player: createPlayer(), exploredTiles: [] }), 0);
});
