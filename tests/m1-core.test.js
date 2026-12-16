import test from "node:test";
import assert from "node:assert/strict";
import { createIsland, isLand, resolveLandMovement } from "../src/world/islandGen.js";
import { createInventory, addItem, weightOf } from "../src/systems/inventory.js";
import { craft } from "../src/systems/crafting.js";
import { getNightOpacity } from "../src/engine/renderer.js";

test("island generation is deterministic and has a playable spawn tile", () => {
  const first = createIsland(1847);
  const second = createIsland(1847);
  assert.deepEqual(first.tiles, second.tiles);
  assert.deepEqual(first.resources, second.resources);
  assert.equal(isLand(first, 18, 18), true);
  assert.equal(isLand(first, -1, -1), false);
});

test("land lookup accepts the containing tile and rejects water", () => {
  const island = createIsland(1847);
  const landTile = island.tiles[0];
  assert.equal(isLand(island, landTile.x + 0.2, landTile.y + 0.2), true);
  assert.equal(isLand(island, -100, -100), false);
});

test("movement slides along a blocked horizontal edge", () => {
  const island = { landKeys: new Set(["1,1", "1,2"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 1, y: 2 });
});

test("movement slides along a blocked vertical edge", () => {
  const island = { landKeys: new Set(["1,1", "2,1"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 2, y: 1 });
});

test("movement stops when both axes lead into water", () => {
  const island = { landKeys: new Set(["1,1"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 1, y: 1 });
});

test("free diagonal movement advances on both axes", () => {
  const island = { landKeys: new Set(["1,1", "2,1", "2,2"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 2, y: 2 });
});

test("raft crafting respects the 8 kg inventory limit", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "wood", 7), true);
  assert.equal(addItem(inventory, "fiber", 4), true);
  const result = craft(inventory, "raft");
  assert.equal(result.ok, true);
  assert.equal(inventory.raft, 1);
  assert.equal(weightOf(inventory), 8);
});

test("failed crafting does not consume ingredients", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "wood", 7), true);
  assert.equal(addItem(inventory, "fiber", 4), true);
  assert.equal(addItem(inventory, "stone", 1), false);
  const before = { ...inventory };
  const result = craft(inventory, "campfire");
  assert.equal(result.ok, false);
  assert.deepEqual(inventory, before);
});

test("day-night transitions match the 10 minute day and 10 minute night", () => {
  assert.equal(getNightOpacity(0), 0.48);
  assert.equal(getNightOpacity(45), 0);
  assert.equal(getNightOpacity(300), 0);
  assert.equal(getNightOpacity(555), 0);
  assert.equal(getNightOpacity(600), 0.48);
  assert.equal(getNightOpacity(900), 0.48);
  assert.equal(getNightOpacity(1200), 0.48);
  assert.equal(getNightOpacity(1200 + 45), 0);
});
