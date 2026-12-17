import test from "node:test";
import assert from "node:assert/strict";
import { validateDepthGeometry } from "../src/archipelago/render/WebGL2DepthMapRenderer.js";

const vertex = (x, y, depth, color = [1, 1, 1, 1]) => [x, y, depth, ...color];

test("depth geometry accepts normalized triangle data", () => {
  const data = [...vertex(-1, -1, 0.1), ...vertex(1, -1, 0.8), ...vertex(0, 1, 0.4)];
  const result = validateDepthGeometry(data);
  assert.ok(result instanceof Float32Array);
  assert.equal(result.length, 21);
});

test("depth geometry rejects incomplete triangles and non-finite values", () => {
  assert.throws(() => validateDepthGeometry([0, 0, 0.5, 1, 1, 1, 1]), /complete triangles/);
  const invalid = [...vertex(-1, -1, 0.1), ...vertex(1, -1, 0.8), ...vertex(0, 1, Number.NaN)];
  assert.throws(() => validateDepthGeometry(invalid), /finite and normalized/);
});

test("depth geometry rejects values outside clip, depth and color ranges", () => {
  assert.throws(() => validateDepthGeometry([
    ...vertex(-1.1, -1, 0.1), ...vertex(1, -1, 0.8), ...vertex(0, 1, 0.4)
  ]), /finite and normalized/);
  assert.throws(() => validateDepthGeometry([
    ...vertex(-1, -1, 0.1), ...vertex(1, -1, 0.8), ...vertex(0, 1, 0.4, [1, 1, 1, 1.1])
  ]), /finite and normalized/);
});
