import { describe, expect, it } from "vitest";
import { distance2D } from "../../src/shared/math";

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
