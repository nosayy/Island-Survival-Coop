import { describe, expect, it } from "vitest";
import { getPlayerCameraOffset } from "../../src/shared/player/player-camera";
const layout = {
  dimensions: { tileWidth: 32, tileHeight: 16 },
  offsetX: 100,
  offsetY: 80,
  zoom: 1.55,
};
describe("player camera offset", () => {
  it("places the player near the viewport centre", () => {
    expect(getPlayerCameraOffset({ position: { x: 4, y: 6 } }, layout, 400, 300)).toEqual({
      x: 94.6,
      y: -79.4,
    });
  });
  it("moves the world opposite to player movement", () => {
    const first = getPlayerCameraOffset({ position: { x: 4, y: 6 } }, layout, 400, 300);
    const next = getPlayerCameraOffset({ position: { x: 5, y: 6 } }, layout, 400, 300);
    expect(next.x).toBeLessThan(first.x);
    expect(next.y).toBeLessThan(first.y);
  });
  it("rejects invalid viewport dimensions", () => {
    expect(() => getPlayerCameraOffset({ position: { x: 0, y: 0 } }, layout, 0, 300)).toThrow(
      RangeError,
    );
  });
});
