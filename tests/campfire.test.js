import test from "node:test";
import assert from "node:assert/strict";
import { getCampfireWarmth, CAMPFIRE_WARMTH_RADIUS, CAMPFIRE_MAX_WARMTH } from "../src/systems/campfire.js";
import { createPlayer, updateNeeds } from "../src/entities/player.js";

test("campfire warmth falls off with distance and ignores other placed objects", () => {
  const player = { x: 10, y: 10 };
  const objects = [
    { type: "raft", x: 10, y: 10 },
    { type: "campfire", x: 12.75, y: 10 }
  ];
  assert.equal(getCampfireWarmth(player, objects), 0.5);
  assert.equal(getCampfireWarmth(player, [{ type: "campfire", x: 10 + CAMPFIRE_WARMTH_RADIUS, y: 10 }]), 0);
  assert.equal(getCampfireWarmth(player, [{ type: "campfire", x: 10, y: 10 }]), 1);
});

test("campfire warmth is bounded and safely handles invalid state", () => {
  assert.equal(getCampfireWarmth(null, []), 0);
  assert.equal(getCampfireWarmth({ x: 1, y: 1 }, null), 0);
  assert.equal(getCampfireWarmth({ x: 1, y: 1 }, [{ type: "campfire", x: NaN, y: 1 }]), 0);
  assert.ok(CAMPFIRE_MAX_WARMTH > 0 && CAMPFIRE_MAX_WARMTH <= 30);
});

test("player temperature returns to baseline without fire and rises near a campfire", () => {
  const coldPlayer = createPlayer();
  coldPlayer.temperature = 50;
  updateNeeds(coldPlayer, 1);
  assert.ok(coldPlayer.temperature > 50 && coldPlayer.temperature < 75);

  const warmPlayer = createPlayer();
  warmPlayer.temperature = 75;
  updateNeeds(warmPlayer, 1, 1);
  assert.ok(warmPlayer.temperature > 75);
  assert.ok(warmPlayer.temperature <= 97);
});

test("invalid campfire warmth cannot push temperature outside the valid range", () => {
  const player = createPlayer();
  player.temperature = 75;
  updateNeeds(player, 1, Infinity);
  assert.ok(player.temperature >= 0 && player.temperature <= 100);
});
