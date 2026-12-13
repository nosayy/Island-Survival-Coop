import { describe, expect, it } from "vitest";
import { createRandomStream } from "../../src/shared/random";

describe("createRandomStream", () => {
  it("reproduces the same sequence for the same world seed and stream name", () => {
    const first = createRandomStream("island-alpha", "terrain");
    const second = createRandomStream("island-alpha", "terrain");

    expect(Array.from({ length: 12 }, () => first.next())).toEqual(
      Array.from({ length: 12 }, () => second.next()),
    );
  });

  it("creates different sequences for different world seeds", () => {
    const first = createRandomStream("island-alpha", "terrain");
    const second = createRandomStream("island-beta", "terrain");

    expect(first.next()).not.toBe(second.next());
  });

  it("isolates named streams from each other's consumption", () => {
    const untouchedTerrain = createRandomStream("island-alpha", "terrain");
    const mixedTerrain = createRandomStream("island-alpha", "terrain");
    const decoration = createRandomStream("island-alpha", "decoration");

    decoration.next();
    decoration.next();
    decoration.next();

    expect(mixedTerrain.next()).toBe(untouchedTerrain.next());
    expect(mixedTerrain.next()).toBe(untouchedTerrain.next());
  });

  it("creates different sequences for different stream names", () => {
    const terrain = createRandomStream("island-alpha", "terrain");
    const decoration = createRandomStream("island-alpha", "decoration");

    expect(terrain.next()).not.toBe(decoration.next());
  });

  it("returns values in the inclusive-zero, exclusive-one range", () => {
    const random = createRandomStream(12345, "resources");

    for (let index = 0; index < 1000; index += 1) {
      const value = random.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("supports numeric and string world seeds as distinct inputs", () => {
    const numeric = createRandomStream(42, "terrain");
    const textual = createRandomStream("42", "terrain");

    expect(numeric.next()).not.toBe(textual.next());
  });

  it("rejects empty seeds and stream names", () => {
    expect(() => createRandomStream("", "terrain")).toThrow(RangeError);
    expect(() => createRandomStream("seed", "  ")).toThrow(RangeError);
  });

  it("rejects non-finite numeric seeds", () => {
    expect(() => createRandomStream(Number.NaN, "terrain")).toThrow(RangeError);
    expect(() => createRandomStream(Number.POSITIVE_INFINITY, "terrain")).toThrow(
      RangeError,
    );
  });
});
