import test from "node:test";
import assert from "node:assert/strict";
import { buildElevationFaces, Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";
import { createTestIsland } from "../src/archipelago/world/createTestIsland.js";
import { getTileCornerHeights, createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";

function createRecordingContext() {
  const calls = [];
  return {
    calls,
    beginPath() {},
    moveTo(x, y) { calls.push(["moveTo", x, y]); },
    lineTo(x, y) { calls.push(["lineTo", x, y]); },
    closePath() {},
    fill() {},
    stroke() {},
    fillRect() {},
    ellipse() {},
    arc() {},
    setTransform() {},
    set fillStyle(value) {},
    set strokeStyle(value) {},
    set lineWidth(value) {}
  };
}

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

test("terrain top vertices are pixel-snapped at the active DPR", () => {
  const renderer = Object.create(Canvas2DRenderer.prototype);
  renderer.tileWidth = 48;
  renderer.tileHeight = 24;
  renderer.elevationStep = 7;
  renderer.zoom = 1.37;
  renderer.dpr = 2;
  renderer.lastDrawCount = 0;
  const ctx = createRecordingContext();
  renderer.context = ctx;
  renderer.drawTile(120.123, 200.456, "grass", 1, 0, 0, [0.5, 0.75, 1, 0.25]);
  const points = ctx.calls.filter(call => call[0] === "moveTo" || call[0] === "lineTo").slice(-4);
  assert.equal(points.length, 4);
  for (const [, x, y] of points) {
    assert.equal(x * renderer.dpr, Math.round(x * renderer.dpr));
    assert.equal(y * renderer.dpr, Math.round(y * renderer.dpr));
  }
  assert.equal(renderer.lastDrawCount, 1);
});

test("renderer clamps DPR to 2 and applies device-pixel transform", () => {
  const ctx = createRecordingContext();
  const canvas = { width: 0, height: 0, style: {}, getContext: () => ctx };
  const renderer = new Canvas2DRenderer(canvas);
  renderer.resize(400, 300, 3.25);
  assert.equal(renderer.dpr, 2);
  assert.equal(canvas.width, 800);
  assert.equal(canvas.height, 600);
});

test("renderer scales tile geometry with camera zoom", () => {
  const renderer = Object.create(Canvas2DRenderer.prototype);
  renderer.tileWidth = 48;
  renderer.tileHeight = 24;
  renderer.elevationStep = 7;
  renderer.zoom = 2;
  renderer.dpr = 1;
  renderer.lastDrawCount = 0;
  const ctx = createRecordingContext();
  renderer.context = ctx;
  renderer.drawTile(100, 100, "grass");
  const vertices = ctx.calls.filter(call => call[0] === "moveTo" || call[0] === "lineTo").slice(-4);
  const xs = vertices.map(call => call[1]);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 95);
});

test("generated island contains gradual fractional elevation transitions", () => {
  const island = createTestIsland({ seed: 1847, width: 64, height: 64 });
  const elevations = [];
  for (let y = 0; y < island.height; y += 1) {
    for (let x = 0; x < island.width; x += 1) {
      const tile = island.getTile(x, y);
      if (tile?.material !== "water") elevations.push(tile.elevation);
    }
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
  assert.equal(left[2], right[3]);
  assert.equal(upper[3], lower[0]);
});

test("render entities sort by their ground contact pivot", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 32, height: 32 });
  assert.ok(scene.renderables.every((item, index, list) => index === 0 || list[index - 1].sortDepth <= item.sortDepth));
  for (const item of scene.renderables) { assert.ok(Number.isFinite(item.pivotWorldX)); assert.ok(Number.isFinite(item.pivotWorldY)); assert.ok(Number.isFinite(item.sortDepth)); }
});

test("render data is precomputed per tile and per chunk", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 32, height: 32 });
  assert.equal(scene.renderTiles.length, 32 * 32);
  assert.equal(scene.renderTileGrid.length, 32);
  assert.equal(scene.renderTileGrid[0].length, 32);
  assert.ok(scene.renderables.some(item => item.type === "wall" && item.collisionShape === "box"));
  assert.equal(scene.renderChunks.size, scene.island.chunks.size);
  assert.ok(scene.renderTiles.every((item, index, list) => index === 0 || list[index - 1].depth <= item.depth));
});


test("viewport culling rejects off-screen tiles and keeps intersecting edge tiles", async () => {
  const { intersectsViewportRect } = await import("../src/archipelago/render/Canvas2DRenderer.js");
  assert.equal(intersectsViewportRect(50, 50, 20, 10, 100, 100), true);
  assert.equal(intersectsViewportRect(-21, 50, 20, 10, 100, 100), false);
  assert.equal(intersectsViewportRect(110, 50, 20, 10, 100, 100), true);
  assert.equal(intersectsViewportRect(110.1, 50, 10, 10, 100, 100), false);
});


test("terrain viewport bounds are tight for flat cells and include elevated edges", async () => {
  const { getTerrainCullVerticalBounds } = await import("../src/archipelago/render/Canvas2DRenderer.js");
  const flat = getTerrainCullVerticalBounds(100, 24, 7, 1, [0, 0, 0, 0], 0);
  assert.equal(flat.centerY, 100);
  assert.equal(flat.halfHeight, 14);
  const slope = getTerrainCullVerticalBounds(100, 24, 7, 1, [0, 1, 2, 3], 1);
  assert.equal(slope.centerY, 93);
  assert.equal(slope.halfHeight, 28);
});

test("island generator includes wet shoreline and forest biome materials",()=>{const island=createTestIsland({seed:1847,width:64,height:64});const materials=new Set();for(let y=0;y<64;y++)for(let x=0;x<64;x++){const t=island.getTile(x,y);if(t)materials.add(t.material)}assert.ok(materials.has("shallow"));assert.ok(materials.has("wetSand"));assert.ok(materials.has("forest"));assert.ok(materials.has("rock"))});
test("terrain chunk cache builds one reusable offscreen surface per chunk",async()=>{const {TerrainChunkCache}=await import("../src/archipelago/render/TerrainChunkCache.js");const factory=(w,h)=>({width:w,height:h,getContext:()=>({beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},set fillStyle(v){}})});const scene=createEngineLabScene({seed:1847,width:32,height:32});const cache=new TerrainChunkCache(scene,{canvasFactory:factory});assert.equal(cache.count,scene.renderChunks.size)});

test("offscreen terrain cache has one surface for each generated chunk",async()=>{const {TerrainChunkCache}=await import("../src/archipelago/render/TerrainChunkCache.js");const factory=(w,h)=>({width:w,height:h,getContext:()=>({beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},set fillStyle(v){}})});const scene=createEngineLabScene({seed:1847,width:32,height:32});const cache=new TerrainChunkCache(scene,{canvasFactory:factory});assert.equal(cache.count,scene.renderChunks.size)});
test("shoreline and forest materials are generated",()=>{const island=createTestIsland({seed:1847,width:64,height:64});const materials=new Set();for(let y=0;y<64;y++)for(let x=0;x<64;x++){const tile=island.getTile(x,y);if(tile)materials.add(tile.material)}assert.ok(materials.has("shallow"));assert.ok(materials.has("wetSand"));assert.ok(materials.has("forest"));assert.ok(materials.has("rock"))});
