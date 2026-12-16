import test from "node:test";
import assert from "node:assert/strict";
import { Camera2D, ChunkGrid } from "../src/archipelago/index.js";

test("camera transforms world and screen coordinates reversibly", () => {
  const camera = new Camera2D({ x: 120, y: -40, zoom: 1.5 });
  camera.resize(800, 600);
  const screen = camera.worldToScreen(250, 90);
  const world = camera.screenToWorld(screen.x, screen.y);
  assert.ok(Math.abs(world.x - 250) < 1e-10);
  assert.ok(Math.abs(world.y - 90) < 1e-10);
});

test("camera pan follows screen drag direction and zoom clamps", () => {
  const camera = new Camera2D({ x: 0, y: 0, zoom: 1, minZoom: 0.5, maxZoom: 2 });
  camera.resize(400, 300);
  camera.panScreen(20, -10);
  assert.deepEqual({ x: camera.x, y: camera.y }, { x: -20, y: 10 });
  assert.equal(camera.setZoom(9), 2);
  assert.equal(camera.setZoom(0.1), 0.5);
});

test("zoom around an anchor keeps the world point under the anchor fixed", () => {
  const camera = new Camera2D({ x: 30, y: 70, zoom: 1 });
  camera.resize(600, 400);
  const before = camera.screenToWorld(120, 90);
  camera.setZoom(1.8, 120, 90);
  const after = camera.screenToWorld(120, 90);
  assert.ok(Math.abs(before.x - after.x) < 1e-10);
  assert.ok(Math.abs(before.y - after.y) < 1e-10);
});

test("camera reports visible world bounds with padding", () => {
  const camera = new Camera2D({ x: 0, y: 0, zoom: 2 });
  camera.resize(400, 200);
  assert.deepEqual(camera.getVisibleWorldBounds(5), {
    minX: -105, minY: -55, maxX: 105, maxY: 55
  });
});

test("chunk grid handles negative coordinates and stores sparse chunks", () => {
  const grid = new ChunkGrid({ chunkSize: 16 });
  grid.set(-1, 0, { id: "west" });
  grid.set(0, 0, { id: "center" });
  assert.deepEqual(grid.getChunkCoordinates(-0.1, 15.9), { x: -1, y: 0 });
  assert.equal(grid.getAt(-0.1, 15.9).id, "west");
  assert.equal(grid.size, 2);
});

test("chunk grid returns only populated visible chunks in stable row order", () => {
  const grid = new ChunkGrid({ chunkSize: 10 });
  grid.set(0, 0, "a");
  grid.set(1, 0, "b");
  grid.set(0, 1, "c");
  grid.set(5, 5, "far");
  const visible = grid.getVisible({ minX: 0, minY: 0, maxX: 19, maxY: 19 });
  assert.deepEqual(visible.map(chunk => chunk.value), ["a", "b", "c"]);
});

test("chunk grid supports padding, deletion and clear", () => {
  const grid = new ChunkGrid({ chunkSize: 8 });
  grid.set(-1, -1, "near");
  grid.set(1, 1, "inside");
  assert.deepEqual(
    grid.getVisible({ minX: 0, minY: 0, maxX: 7, maxY: 7 }, 1)
      .map(chunk => chunk.value),
    ["near", "inside"]
  );
  assert.equal(grid.delete(-1, -1), true);
  grid.clear();
  assert.equal(grid.size, 0);
});
