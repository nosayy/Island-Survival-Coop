import test from "node:test";
import assert from "node:assert/strict";
import { buildTerrainChunkGeometry } from "../src/archipelago/render/TerrainChunkGeometry.js";

const tile = (overrides = {}) => ({
  tile: { material: "grass", elevation: 0 },
  tileX: 2,
  tileY: 3,
  corners: [0, 0, 0, 0],
  eastDrop: 0,
  southDrop: 0,
  ...overrides
});

const options = {
  chunkX: 0, chunkY: 0, chunkSize: 16,
  depthRange: 160
};

test("terrain chunk geometry emits a normalized top diamond", () => {
  const vertices = buildTerrainChunkGeometry({ ...options, tiles: [tile()] });
  assert.equal(vertices.length, 6 * 7);
  for (let i = 0; i < vertices.length; i += 7) {
    assert.ok(vertices[i] >= -1 && vertices[i] <= 1);
    assert.ok(vertices[i + 1] >= -1 && vertices[i + 1] <= 1);
    assert.ok(vertices[i + 2] >= 0 && vertices[i + 2] <= 1);
    assert.equal(vertices[i + 6], 1);
  }
});

test("terrain chunk geometry adds east and south cliff faces", () => {
  const vertices = buildTerrainChunkGeometry({
    ...options,
    tiles: [tile({ eastDrop: 2, southDrop: 1 })]
  });
  assert.equal(vertices.length, 18 * 7);
  const sideColor = Array.from(vertices.slice(3, 6));
  assert.ok(sideColor.every((value, index) => Math.abs(value - [76 / 255, 81 / 255, 77 / 255][index]) < 1e-6));
});

test("terrain depth is globally consistent across adjacent chunk boundaries", () => {
  const left = buildTerrainChunkGeometry({
    ...options,
    chunkX: 0,
    tiles: [tile({ tileX: 15, tileY: 4 })]
  });
  const right = buildTerrainChunkGeometry({
    ...options,
    chunkX: 1,
    tiles: [tile({ tileX: 16, tileY: 4 })]
  });
  assert.ok(Math.abs(left[2] - (1 - 19 / 160)) < 1e-6);
  assert.ok(Math.abs(right[2] - (1 - 20 / 160)) < 1e-6);
  assert.ok(right[2] < left[2]);
  assert.throws(() => buildTerrainChunkGeometry({ ...options, depthRange: undefined, tiles: [tile()] }), /Invalid terrain chunk geometry input/);
  assert.throws(() => buildTerrainChunkGeometry({ ...options, tiles: [tile({ tileX: 16 })] }), /four corner heights|chunk/);
});

test("terrain geometry rejects incomplete tile corner metadata", () => {
  assert.throws(() => buildTerrainChunkGeometry({
    ...options,
    tiles: [tile({ corners: [0, 1, 2] })]
  }), /four corner heights/);
});
