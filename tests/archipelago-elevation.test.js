import test from "node:test";
import assert from "node:assert/strict";
import { buildElevationFaces, Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";
import { createTestIsland } from "../src/archipelago/world/createTestIsland.js";
import { getTileCornerHeights } from "../src/archipelago/scene/createEngineLabScene.js";

test("flat tiles do not create elevation walls", () => {
  assert.deepEqual(buildElevationFaces(10, 20, 48, 24, 0, 0, 0), []);
});
test("raised tile creates only the exposed east and south faces", () => {
  const faces = buildElevationFaces(10, 20, 48, 24, 2, 2, 1, [1.5, 2, 1.75, 1]);
  assert.deepEqual(faces.map(face => face.side), ["east", "south"]);
  assert.equal(faces[0].points.length, 4);
  assert.equal(faces[1].points.length, 4);
  assert.equal(faces[0].points[0][1], 6);
  assert.equal(faces[0].points[2][1] - faces[0].points[1][1], 14);
  assert.equal(faces[1].points[2][1] - faces[1].points[1][1], 7);
});
test("neighbor at same or higher elevation creates no exposed wall", () => {
  assert.deepEqual(buildElevationFaces(0, 0, 48, 24, 2, 0.4, 0.6), []);
});


test("terrain top geometry supports four independently interpolated corner heights", () => {
  const renderer = Object.create(Canvas2DRenderer.prototype);
  renderer.tileWidth = 48;
  renderer.tileHeight = 24;
  renderer.lastDrawCount = 0;
  const calls = [];
  const ctx = {
    beginPath() {}, moveTo(x, y) { calls.push([x, y]); }, lineTo(x, y) { calls.push([x, y]); },
    closePath() {}, fill() {}, stroke() {}, set fillStyle(value) {}, set strokeStyle(value) {},
    set lineWidth(value) {}
  };
  renderer.context = ctx;
  renderer.drawTile(100, 200, "grass", 1, 0, 0, [0, 1, 2, 3]);
  const covered = calls.slice(-4);
  const expected = [[100, 187.55], [124.44528984147847, 193.0649381018823],
    [100, 198.45], [75.58772919929402, 178.81963152469112]];
  for (let i = 0; i < expected.length; i += 1) {
    for (let axis = 0; axis < 2; axis += 1) {
      assert.ok(Math.abs(covered[i][axis] - expected[i][axis]) < 1e-9);
    }
  }
  assert.equal(renderer.lastDrawCount, 1);
});

test("generated island contains gradual fractional elevation transitions", async () => {
  const { createTestIsland } = await import("../src/archipelago/world/createTestIsland.js");
  const island = createTestIsland({ seed: 1847, width: 64, height: 64 });
  const elevations = [];
  for (let y = 0; y < island.height; y++) for (let x = 0; x < island.width; x++) {
    const tile = island.getTile(x, y);
    if (tile?.material !== "water") elevations.push(tile.elevation);
  }
  assert.ok(elevations.some(value => value > 0 && value < 1));
  assert.ok(elevations.some(value => value > 1 && value < 2));
  assert.ok(elevations.some(value => value > 2));
});


test("shared terrain vertices stay identical across chunk boundaries", () => {
  const island = createTestIsland({ seed: 1847, width: 64, height: 64, chunkSize: 16 });
  const left = getTileCornerHeights(island, 15, 20);
  const right = getTileCornerHeights(island, 16, 20);
  const upper = getTileCornerHeights(island, 24, 15);
  const lower = getTileCornerHeights(island, 24, 16);
  assert.equal(left[1], right[0]);
  assert.equal(upper[3], lower[0]);
});

test("engine lab precomputes renderer data in stable depth order", async () => {
  const { createEngineLabScene } = await import("../src/archipelago/scene/createEngineLabScene.js");
  const scene = createEngineLabScene({ seed: 1847, width: 32, height: 32 });
  assert.equal(scene.renderTiles.length, 32 * 32);
  assert.ok(scene.renderTiles.every((item, index, list) => index === 0 || list[index - 1].depth <= item.depth));
  assert.equal(scene.renderables.filter(item => item.type === "player").length, 1);
});
