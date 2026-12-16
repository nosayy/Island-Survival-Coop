import test from "node:test";
import assert from "node:assert/strict";
import { createTestIsland } from "../src/archipelago/world/createTestIsland.js";
import { createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";

test("test island generation is deterministic for the same seed", () => {
  const a = createTestIsland({ seed: 42, width: 32, height: 32 });
  const b = createTestIsland({ seed: 42, width: 32, height: 32 });
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      assert.deepEqual(a.getTile(x, y), b.getTile(x, y));
    }
  }
});

test("test island exposes terrain, elevations and separate water collision", () => {
  const island = createTestIsland({ seed: 1847, width: 48, height: 48 });
  const materials = new Set();
  let elevated = 0;
  for (let y = 0; y < island.height; y += 1) {
    for (let x = 0; x < island.width; x += 1) {
      const tile = island.getTile(x, y);
      materials.add(tile.material);
      if (tile.elevation > 0) elevated += 1;
      assert.equal(island.isBlocked(x, y), tile.material === "water");
    }
  }
  assert.ok(materials.has("water"));
  assert.ok(materials.has("sand"));
  assert.ok(materials.has("grass"));
  assert.ok(materials.has("rock"));
  assert.ok(elevated > 0);
});

test("test island rejects invalid dimensions", () => {
  assert.throws(() => createTestIsland({ width: 4, height: 64 }), RangeError);
});

test("engine lab scene creates depth-sortable objects and player", () => {
  const scene = createEngineLabScene({ seed: 7, width: 48, height: 48 });
  assert.ok(scene.objects.length > 0);
  assert.ok(Number.isFinite(scene.player.x));
  assert.ok(scene.project(2, 3).x !== scene.project(2, 3).y);
});
