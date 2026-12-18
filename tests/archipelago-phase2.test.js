import test from "node:test";
import assert from "node:assert/strict";
import {
  Camera2D,
  pickElevatedWorld,
  createTestIsland,
  createEngineLabScene,
  TerrainChunkCache,
  AssetPipeline,
  SpriteCache,
  Canvas2DRenderer,
  LightingLayer,
  getDaylightState,
  collectSceneLights,
  normalizeTimeOfDay
} from "../src/archipelago/index.js";

function createMockContext(ops = []) {
  const gradientMock = () => ({ addColorStop() {} });
  return {
    ops,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    imageSmoothingEnabled: true,
    save() { ops.push(["save"]); },
    restore() { ops.push(["restore"]); },
    translate(x,y) { ops.push(["translate",x,y]); },
    rotate(angle) { ops.push(["rotate",angle]); },
    scale(x,y) { ops.push(["scale",x,y]); },
    roundRect(x,y,w,h,r) { ops.push(["roundRect",x,y,w,h,r]); },
    clearRect(x, y, w, h) { ops.push(["clearRect", x, y, w, h]); },
    fillRect(x, y, w, h) { ops.push(["fillRect", x, y, w, h, this.fillStyle]); },
    beginPath() { ops.push(["beginPath"]); },
    closePath() { ops.push(["closePath"]); },
    moveTo(x, y) { ops.push(["moveTo", x, y]); },
    lineTo(x, y) { ops.push(["lineTo", x, y]); },
    quadraticCurveTo(cx, cy, x, y) { ops.push(["quadraticCurveTo", cx, cy, x, y]); },
    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) { ops.push(["bezierCurveTo", c1x, c1y, c2x, c2y, x, y]); },
    rect(x, y, w, h) { ops.push(["rect", x, y, w, h]); },
    strokeRect(x, y, w, h) { ops.push(["strokeRect", x, y, w, h]); },
    setLineDash() {},
    arc(x, y, r) { ops.push(["arc", x, y, r, this.globalCompositeOperation]); },
    ellipse(x, y, rx, ry) { ops.push(["ellipse", x, y, rx, ry, this.fillStyle]); },
    fill() { ops.push(["fill"]); },
    stroke() { ops.push(["stroke"]); },
    createRadialGradient() { return gradientMock(); },
    createLinearGradient() { return gradientMock(); },
    drawImage(...args) { ops.push(["drawImage", args.length, ...args.slice(1)]); }
  };
}

function createMockCanvas(ops = [], width = 800, height = 600) {
  const ctx = createMockContext(ops);
  return {
    width,
    height,
    getContext() { return ctx; }
  };
}

test("pickElevatedWorld and Camera2D.pickWorldAt resolve elevated plateau coordinates", () => {
  const island = createTestIsland({ seed: 1847, width: 64, height: 64 });
  let hillTile = null;
  for (let y = 10; y < 54 && !hillTile; y += 1) {
    for (let x = 10; x < 54; x += 1) {
      const tile = island.getTile(x, y);
      if (tile && tile.elevation >= 2.2) {
        hillTile = tile;
        break;
      }
    }
  }
  assert.ok(hillTile, "Expected at least one elevated hill tile on the island");

  const camera = new Camera2D({ x: 0, y: 400, zoom: 1.2, tileWidth: 48, tileHeight: 24, elevationStep: 7 });
  camera.resize(800, 600);
  const screen = camera.worldToScreen(hillTile.x + 0.5, hillTile.y + 0.5, { elevation: hillTile.elevation });
  const projected = camera.screenToProjectedWorld(screen.x, screen.y);

  const pickedDirect = pickElevatedWorld(
    projected.x,
    projected.y,
    {
      tileWidth: camera.tileWidth,
      tileHeight: camera.tileHeight,
      elevationStep: camera.elevationStep
    },
    (wx, wy) => island.getTile(Math.floor(wx), Math.floor(wy))?.elevation ?? 0
  );
  assert.ok(Math.abs(pickedDirect.x - (hillTile.x + 0.5)) < 0.25);
  assert.ok(Math.abs(pickedDirect.y - (hillTile.y + 0.5)) < 0.25);

  const pickedCam = camera.pickWorldAt(screen.x, screen.y, (wx, wy) => island.getTile(Math.floor(wx), Math.floor(wy))?.elevation ?? 0);
  assert.ok(Math.abs(pickedCam.x - (hillTile.x + 0.5)) < 0.25);
  assert.ok(Math.abs(pickedCam.y - (hillTile.y + 0.5)) < 0.25);
});

test("Camera2D world bounds clamp panScreen and setPosition cleanly and can be cleared", () => {
  const camera = new Camera2D({
    x: 0,
    y: 400,
    zoom: 1,
    bounds: { minX: 0, minY: 0, maxX: 64, maxY: 64 }
  });
  camera.resize(800, 600);
  camera.panScreen(-50000, -50000);
  assert.ok(camera.x <= camera.projectedBounds.maxX + 1e-6);
  assert.ok(camera.y <= camera.projectedBounds.maxY + 1e-6);

  camera.setPosition(-99999, -99999);
  assert.equal(camera.x, camera.projectedBounds.minX);
  assert.equal(camera.y, camera.projectedBounds.minY);

  camera.clearBounds();
  camera.setPosition(-5000, -5000);
  assert.equal(camera.x, -5000);
});

test("createTestIsland exposes bounds and getSurfaceInfo gameplay metadata", () => {
  const island = createTestIsland({ seed: 1847, width: 64, height: 64 });
  assert.deepEqual(island.bounds, { minX: 0, minY: 0, maxX: 64, maxY: 64 });

  const outside = island.getSurfaceInfo(-1, 5);
  assert.equal(outside, null);

  const ocean = island.getSurfaceInfo(0, 0);
  assert.equal(ocean.material, "water");
  assert.equal(ocean.passable, false);

  const inland = island.getSurfaceInfo(32, 32);
  assert.equal(inland.passable, true);
  assert.ok(inland.walkSpeed > 0);
  assert.equal(typeof inland.footstep, "string");
});

test("TerrainChunkCache supports lazy building, LRU eviction, invalidation, pruning, and disposal", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const prevDoc = globalThis.document;
  let createdCanvases = 0;
  globalThis.document = {
    createElement() {
      createdCanvases += 1;
      return createMockCanvas([], 256, 256);
    }
  };
  try {
    const cache = new TerrainChunkCache(scene, { lazy: true, maxEntries: 3 });
    assert.equal(cache.count, 0);

    const camera = new Camera2D({ x: 0, y: 768, zoom: 1 });
    camera.resize(800, 600);
    const drawCtx = createMockContext();

    cache.draw(drawCtx, camera, { x: 0, y: 0 });
    assert.equal(cache.count, 1);

    cache.draw(drawCtx, camera, { x: 1, y: 0 });
    cache.draw(drawCtx, camera, { x: 0, y: 1 });
    cache.draw(drawCtx, camera, { x: 1, y: 1 });
    assert.equal(cache.count, 3);
    assert.equal(createdCanvases, 4);

    assert.equal(cache.invalidateChunk(1, 1), true);
    assert.equal(cache.count, 2);

    const pruned = cache.pruneOutside([{ x: 0, y: 1 }], 0);
    assert.equal(pruned, 1);
    assert.equal(cache.count, 1);

    cache.dispose();
    assert.equal(cache.count, 0);
  } finally {
    globalThis.document = prevDoc;
  }
});

test("AssetPipeline manages atlas regions, async loading deduplication, missing tracking, and reference cleanup", async () => {
  const prevDoc = globalThis.document;
  globalThis.document = { createElement: () => createMockCanvas([], 64, 64) };
  try {
    let loads = 0;
    const pipeline = new AssetPipeline({
      imageLoader: async (url) => {
        loads += 1;
        if (url.includes("missing")) throw new Error("404");
        return { width: 128, height: 128, src: url };
      }
    });

    const sprites = new SpriteCache();
    assert.ok(pipeline.mountSpriteCache(sprites) > 0);

    const atlasSource = { width: 256, height: 256 };
    const registered = pipeline.registerAtlas("props", atlasSource, {
      crate: { sx: 0, sy: 0, sw: 64, sh: 64, anchorX: 0.5, anchorY: 1 },
      barrel: { sx: 64, sy: 0, sw: 64, sh: 64, anchorX: 0.5, anchorY: 0.9 }
    });
    assert.equal(registered, 2);
    assert.equal(pipeline.get("crate").atlasId, "props");

    const [first, second] = await Promise.all([
      pipeline.loadImage("custom-hut", "/assets/hut.png", { width: 96, height: 80 }),
      pipeline.loadImage("custom-hut", "/assets/hut.png", { width: 96, height: 80 })
    ]);
    assert.equal(loads, 1);
    assert.equal(first.key, "custom-hut");
    assert.equal(second, first);

    const failed = await pipeline.loadImage("broken-prop", "/assets/missing.png");
    assert.equal(failed, null);
    assert.ok(pipeline.getMissingAssets().includes("broken-prop"));
    assert.equal(pipeline.getFailedAssets()[0].key, "broken-prop");

    pipeline.retain("custom-hut");
    pipeline.nextFrame();
    assert.equal(pipeline.pruneUnused({ maxIdleFrames: 0, keepProcedural: true }), 2);
    assert.equal(pipeline.has("custom-hut"), true);
    pipeline.release("custom-hut", { disposeUnreferenced: true });
    assert.equal(pipeline.has("custom-hut"), false);
  } finally {
    globalThis.document = prevDoc;
  }
});

test("Canvas2DRenderer draws atlas sub-rects, reports missing sprites, and applies sun shadow offsets", () => {
  const ops = [];
  const canvas = createMockCanvas(ops, 800, 600);
  const renderer = new Canvas2DRenderer(canvas);
  const pipeline = new AssetPipeline();
  pipeline.registerAtlas("atlas-1", { width: 128, height: 128 }, {
    crate: { sx: 16, sy: 32, sw: 48, sh: 48, width: 48, height: 48, anchorX: 0.5, anchorY: 1 }
  });
  renderer.setAssetPipeline(pipeline);

  renderer.drawSprite("crate", 200, 150, 1, 48, 48);
  const atlasDraw = ops.find((entry) => entry[0] === "drawImage" && entry[1] === 9);
  assert.ok(atlasDraw, "Expected 9-argument drawImage for atlas sub-rect");
  assert.deepEqual(atlasDraw.slice(2, 6), [16, 32, 48, 48]);

  renderer.drawSprite("nonexistent-sprite", 100, 100, 1, 40, 40);
  assert.ok(pipeline.getMissingAssets().includes("nonexistent-sprite"));

  ops.length = 0;
  renderer.setSunShadow({ offsetX: 6.5, offsetY: 2.8, alpha: 0.22 });
  renderer.setZoom(1);
  renderer.drawPlayer(300, 200, "grass", 0, 4);
  const shadowEllipse = ops.find((entry) => entry[0] === "ellipse" && String(entry[5]).includes("rgba(10,14,18"));
  assert.ok(shadowEllipse, "Expected player sun shadow ellipse");
  assert.ok(Math.abs(shadowEllipse[1] - 306.5) < 1e-6);
  assert.ok(Math.abs(shadowEllipse[2] - 202.8) < 1e-6);
});

test("LightingSystem computes day/dusk/night states, respects floor slicing without FOV, and composites offscreen lightmap", () => {
  assert.equal(normalizeTimeOfDay(25.5), 1.5);
  assert.equal(normalizeTimeOfDay(-2), 22);

  const day = getDaylightState(13.0);
  assert.equal(day.phase, "day");
  assert.equal(day.ambientAlpha, 0);
  assert.ok(day.shadowAlpha >= 0.24);

  const dusk = getDaylightState(18.75);
  assert.equal(dusk.phase, "dusk");
  assert.ok(dusk.ambientAlpha > 0.2);

  const night = getDaylightState(23.5);
  assert.equal(night.phase, "night");
  assert.ok(night.ambientAlpha >= 0.5);
  assert.ok(night.nightFactor > 0.8);

  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  scene.isInsideBuilding = true;
  const floor0Lights = collectSceneLights(scene, 1.2, {
    visualFloorLevel: 0,
    includePlayerAura: true,
    nightFactor: night.nightFactor
  });
  assert.ok(floor0Lights.some((l) => l.kind === "campfire"));
  assert.ok(floor0Lights.some((l) => l.kind === "player-aura"));
  assert.ok(floor0Lights.filter((l) => l.kind === "room-light").every((l) => l.floorLevel <= 0));

  const lightCanvasOps = [];
  const mainOps = [];
  const mainCtx = createMockContext(mainOps);
  const lighting = new LightingLayer({
    scale: 0.25,
    canvasFactory: (w, h) => createMockCanvas(lightCanvasOps, w, h)
  });
  const camera = new Camera2D({ x: 0, y: 400, zoom: 1 });
  camera.resize(800, 600);
  const renderedCount = lighting.render(mainCtx, camera, 800, 600, night, [
    { kind: "campfire", x: scene.player.x, y: scene.player.y, elevation: 0, wz: 10, radiusPx: 120, intensity: 0.9, rgb: [255, 180, 90] }
  ]);
  assert.equal(renderedCount, 1);
  assert.ok(lightCanvasOps.some((op) => op[0] === "arc" && op[4] === "destination-out"));
  assert.ok(mainOps.some((op) => op[0] === "drawImage"));
  assert.ok(mainOps.some((op) => op[0] === "arc" && op[4] === "lighter"));

  lighting.dispose();
  assert.equal(lighting.canvas, null);
});
