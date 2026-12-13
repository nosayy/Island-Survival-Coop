import { describe, expect, it } from "vitest";
import {
  distance2D,
  isometricToWorld,
  worldToIsometric,
  type IsometricDimensions,
  type Point2D,
} from "../../src/shared/math";

const tile: IsometricDimensions = { tileWidth: 64, tileHeight: 32 };

describe("distance2D", () => {
  it("calculates distance between two world points", () => {
    expect(distance2D({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("returns zero for the same point", () => {
    expect(distance2D({ x: 12, y: -7 }, { x: 12, y: -7 })).toBe(0);
  });

  it("is symmetric", () => {
    const first = { x: -4, y: 9 };
    const second = { x: 8, y: 2 };
    expect(distance2D(first, second)).toBe(distance2D(second, first));
  });
});

describe("isometric coordinate conversion", () => {
  it("projects the world origin to the isometric origin", () => {
    expect(worldToIsometric({ x: 0, y: 0 }, tile)).toEqual({ x: 0, y: 0 });
  });

  it("projects the positive world axes in the expected directions", () => {
    expect(worldToIsometric({ x: 1, y: 0 }, tile)).toEqual({ x: 32, y: 16 });
    expect(worldToIsometric({ x: 0, y: 1 }, tile)).toEqual({ x: -32, y: 16 });
  });

  it("converts a known world point", () => {
    expect(worldToIsometric({ x: 2, y: 3 }, tile)).toEqual({ x: -32, y: 80 });
  });

  it.each([
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 2, y: 3 },
    { x: -2, y: 3 },
    { x: 3.5, y: -4.25 },
    { x: 1000, y: 1000 },
    { x: -1000, y: -1000 },
  ])("round-trips world point $x, $y", (world) => {
    const projected = worldToIsometric(world, tile);
    const restored = isometricToWorld(projected, tile);

    expect(restored.x).toBeCloseTo(world.x, 10);
    expect(restored.y).toBeCloseTo(world.y, 10);
  });

  it("round-trips projected points on positive and negative boundaries", () => {
    const projectedPoints: Point2D[] = [
      { x: -2048, y: -1024 },
      { x: 2048, y: -1024 },
      { x: -2048, y: 1024 },
      { x: 2048, y: 1024 },
      { x: 0, y: 0 },
    ];

    for (const projected of projectedPoints) {
      const restored = worldToIsometric(isometricToWorld(projected, tile), tile);
      expect(restored.x).toBeCloseTo(projected.x, 10);
      expect(restored.y).toBeCloseTo(projected.y, 10);
    }
  });

  it("rejects zero, negative, infinite, or non-finite tile dimensions", () => {
    for (const dimensions of [
      { tileWidth: 0, tileHeight: 32 },
      { tileWidth: 64, tileHeight: -32 },
      { tileWidth: Number.POSITIVE_INFINITY, tileHeight: 32 },
      { tileWidth: 64, tileHeight: Number.NaN },
    ]) {
      expect(() => worldToIsometric({ x: 0, y: 0 }, dimensions)).toThrow(RangeError);
    }
  });

  it("rejects non-finite coordinates in both directions", () => {
    expect(() =>
      worldToIsometric({ x: Number.NaN, y: 0 }, tile),
    ).toThrow(RangeError);
    expect(() =>
      isometricToWorld({ x: 0, y: Number.POSITIVE_INFINITY }, tile),
    ).toThrow(RangeError);
  });
});
