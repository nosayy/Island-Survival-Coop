import test from "node:test";
import assert from "node:assert/strict";
import { createTestIsland } from "../src/archipelago/world/createTestIsland.js";
import { createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";
import { TerrainChunkCache } from "../src/archipelago/render/TerrainChunkCache.js";
import { terrainSpeedMultiplier } from "../src/archipelago/engine/physics.js";
import { SpriteCache } from "../src/archipelago/engine/spriteCache.js";
import { AssetPipeline } from "../src/archipelago/engine/AssetPipeline.js";

test("archipelago island generates true mountain ranges, cliff strata, granite peaks and level villa valley", () => {
  const island = createTestIsland({ seed: 1847, width: 64, height: 64 });
  let maxElevation = 0;
  const materials = new Set();
  const biomes = new Set();
  let villaMinElev = Infinity;
  let villaMaxElev = -Infinity;

  for (let y = 0; y < island.height; y += 1) {
    for (let x = 0; x < island.width; x += 1) {
      const tile = island.getTile(x, y);
      materials.add(tile.material);
      if (tile.elevation > maxElevation) maxElevation = tile.elevation;
      const surface = island.getSurfaceInfo(x, y);
      biomes.add(surface.biome);
      if (x >= 28 && x < 36 && y >= 28 && y < 36) {
        villaMinElev = Math.min(villaMinElev, tile.elevation);
        villaMaxElev = Math.max(villaMaxElev, tile.elevation);
      }
    }
  }

  assert.ok(maxElevation >= 6.0, `Expected real mountain peaks >= 6.0, got ${maxElevation}`);
  assert.ok(materials.has("cliff"), "Expected rocky cliff terrain");
  assert.ok(materials.has("peak"), "Expected high mountain peak terrain");
  assert.ok(biomes.has("ocean") && biomes.has("lagoon") && biomes.has("beach") && biomes.has("meadow"));
  assert.ok(biomes.has("cliff") && biomes.has("alpine-peak"));
  assert.ok(villaMaxElev - villaMinElev <= 0.35, `Expected villa plateau to stay level, spread was ${villaMaxElev - villaMinElev}`);
});

test("mountain materials apply realistic traversal speed multipliers", () => {
  const mock = (material) => ({ getTile: () => ({ material, elevation: 3 }) });
  assert.equal(terrainSpeedMultiplier(mock("grass"), 0, 0), 1);
  assert.equal(terrainSpeedMultiplier(mock("shallow"), 0, 0), 0.65);
  assert.equal(terrainSpeedMultiplier(mock("cliff"), 0, 0), 0.76);
  assert.equal(terrainSpeedMultiplier(mock("peak"), 0, 0), 0.82);
  assert.equal(terrainSpeedMultiplier(mock("rock"), 0, 0), 0.9);
  assert.equal(terrainSpeedMultiplier(mock("water"), 0, 0), 0);
});

test("terrain chunk cache removes double-elevation offset and preserves ample mountain headroom", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const canvases = [];
  const factory = (w, h) => {
    const ops = [];
    const ctx = {
      ops,
      beginPath() {},
      moveTo(x, y) { ops.push(["moveTo", x, y]); },
      lineTo(x, y) { ops.push(["lineTo", x, y]); },
      closePath() {},
      fill() { ops.push(["fill"]); },
      stroke() { ops.push(["stroke"]); },
      ellipse() {},
      set fillStyle(v) {},
      set strokeStyle(v) {},
      set lineWidth(v) {}
    };
    const surface = { width: w, height: h, getContext: () => ctx };
    canvases.push(surface);
    return surface;
  };
  const cache = new TerrainChunkCache(scene, { canvasFactory: factory });
  const firstEntry = cache.entries.get("0,0");
  assert.ok(firstEntry.marginY >= 140, "Margin Y must accommodate high mountain elevations without clipping");
  for (const entry of cache.entries.values()) {
    const ctx = entry.canvas.getContext("2d");
    const ys = ctx.ops.filter(op => op[0] === "moveTo" || op[0] === "lineTo").map(op => op[2]);
    assert.ok(ys.every(y => y >= -2 && y <= entry.height + 2), "Terrain vertices must remain within chunk canvas bounds");
  }
});

test("scene populates biome-appropriate mountain conifers, granite boulders, coastal reeds, driftwood and wildflowers", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  for (const type of ["pine", "boulder", "reeds", "driftwood", "flowers"]) {
    assert.ok(scene.objects.some(item => item.type === type), `Missing biome flora/prop: ${type}`);
  }
  const boulderEntity = scene.renderables.find(e => e.type === "boulder");
  const pineEntity = scene.renderables.find(e => e.type === "pine");
  const reedEntity = scene.renderables.find(e => e.type === "reeds");
  assert.equal(boulderEntity.solid, true);
  assert.equal(pineEntity.solid, true);
  assert.equal(reedEntity.solid, false);
});

test("procedural SpriteCache & AssetPipeline register all new island and mountain assets cleanly", () => {
  const fakeDoc = typeof document !== "undefined";
  const createCanvasShim = (w, h) => ({
    width: w,
    height: h,
    getContext: () => new Proxy({}, {
      get: (_t, prop) => (prop === "canvas" ? null : () => {}),
      set: () => true
    })
  });
  const origOffscreen = globalThis.OffscreenCanvas;
  if (!origOffscreen && !fakeDoc) {
    globalThis.OffscreenCanvas = function (w, h) { return createCanvasShim(w, h); };
  }
  try {
    const cache = new SpriteCache();
    const pipeline = new AssetPipeline();
    pipeline.mountSpriteCache(cache);
    for (const key of ["pine", "boulder", "reeds", "driftwood", "flowers", "palm", "tree", "rock"]) {
      assert.ok(pipeline.has(key), `Missing SpriteCache asset in pipeline: ${key}`);
    }
  } finally {
    if (!origOffscreen && !fakeDoc) {
      delete globalThis.OffscreenCanvas;
    }
  }
});
