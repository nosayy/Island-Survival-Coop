import test from "node:test";
import assert from "node:assert/strict";
import { Camera2D } from "../src/archipelago/camera/Camera2D.js";
import {
  worldToChunkClip,
  getChunkCompositeRect
} from "../src/archipelago/render/WebGL2ChunkProjection.js";

test("chunk-local projection maps world origin and tile offsets into texture clip space", () => {
  const origin = worldToChunkClip({
    worldX: 16, worldY: 32, chunkX: 1, chunkY: 2, chunkSize: 16,
    marginX: 392, marginY: 64, textureWidth: 784, textureHeight: 512
  });
  assert.deepEqual(origin, { x: 0, y: 0.75 });

  const point = worldToChunkClip({
    worldX: 17, worldY: 34, chunkX: 1, chunkY: 2, chunkSize: 16,
    marginX: 392, marginY: 64, textureWidth: 784, textureHeight: 512
  });
  assert.ok(Math.abs(point.x - (368 / 784 * 2 - 1)) < 1e-12);
  assert.ok(Math.abs(point.y - (1 - 100 / 512 * 2)) < 1e-12);
});

test("chunk-local projection applies terrain elevation and continuous height", () => {
  const base = worldToChunkClip({
    worldX: 4, worldY: 7, chunkX: 0, chunkY: 0, chunkSize: 16,
    marginX: 392, marginY: 64, textureWidth: 784, textureHeight: 512
  });
  const raised = worldToChunkClip({
    worldX: 4, worldY: 7, chunkX: 0, chunkY: 0, chunkSize: 16,
    elevation: 2, elevationStep: 7, wz: 10,
    marginX: 392, marginY: 64, textureWidth: 784, textureHeight: 512
  });
  assert.ok(raised.y > base.y);
  assert.equal(raised.x, base.x);
});

test("camera composite rect follows camera pan and zoom", () => {
  const camera = new Camera2D({
    x: 0, y: 0, zoom: 1, minZoom: 0.5, maxZoom: 2,
    tileWidth: 48, tileHeight: 24, elevationStep: 7
  });
  camera.resize(640, 480);
  const options = {
    camera, chunkX: 0, chunkY: 0, chunkSize: 16,
    textureWidth: 784, textureHeight: 512, marginX: 392, marginY: 64
  };
  const initial = getChunkCompositeRect(options);
  camera.panScreen(80, 40);
  const panned = getChunkCompositeRect(options);
  assert.notDeepEqual(panned, initial);
  camera.setZoom(1.5);
  const zoomed = getChunkCompositeRect(options);
  assert.notDeepEqual(zoomed, panned);
  assert.ok(zoomed[2] > panned[2]);
  assert.ok(zoomed[3] > panned[3]);
});

test("chunk projection rejects invalid geometry metadata", () => {
  assert.throws(() => worldToChunkClip({
    worldX: 0, worldY: 0, chunkX: 0, chunkY: 0, chunkSize: 0,
    marginX: 0, marginY: 0, textureWidth: 64, textureHeight: 64
  }), RangeError);
  assert.throws(() => getChunkCompositeRect({}), TypeError);
});
