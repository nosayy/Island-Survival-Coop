import test from "node:test";
import assert from "node:assert/strict";
import { buildElevationFaces } from "../src/archipelago/render/Canvas2DRenderer.js";

test("flat tiles do not create elevation walls", () => {
  assert.deepEqual(buildElevationFaces(10, 20, 48, 24, 0, 0, 0), []);
});
test("raised tile creates only the exposed east and south faces", () => {
  const faces = buildElevationFaces(10, 20, 48, 24, 2, 2, 1);
  assert.deepEqual(faces.map(face => face.side), ["east", "south"]);
  assert.equal(faces[0].points.length, 4);
  assert.equal(faces[1].points.length, 4);
  assert.equal(faces[0].points[0][1], 6);
});
test("neighbor at same or higher elevation creates no exposed wall", () => {
  assert.deepEqual(buildElevationFaces(0, 0, 48, 24, 2, 0, 0), []);
});
