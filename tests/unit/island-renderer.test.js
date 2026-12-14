import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
import { createStarterIsland } from "../../src/shared/world/island";
import { getIslandDrawOrder } from "../../src/client/game/renderers/island-render-order";
import { IslandRenderer } from "../../src/client/game/renderers/island-renderer";
describe("island render order", () => {
  it("keeps every world cell in the draw list", () => {
    const island = createStarterIsland();
    const ordered = getIslandDrawOrder(island);
    expect(ordered).toHaveLength(island.width * island.height);
    expect(new Set(ordered.map((cell) => `${cell.x},${cell.y}`)).size).toBe(
      island.width * island.height,
    );
  });
  it("draws cells from the back of the isometric world to the front", () => {
    const ordered = getIslandDrawOrder(createStarterIsland());
    for (let index = 1; index < ordered.length; index += 1) {
      const previous = ordered[index - 1];
      const current = ordered[index];
      expect(previous).toBeDefined();
      expect(current).toBeDefined();
      if (previous && current) {
        expect(previous.x + previous.y).toBeLessThanOrEqual(current.x + current.y);
      }
    }
  });
  it("does not mutate the source island data", () => {
    const island = createStarterIsland();
    const originalFirstCell = island.cells[0];
    getIslandDrawOrder(island);
    expect(island.cells[0]).toBe(originalFirstCell);
  });
});

describe("island renderer camera offset", () => {
  it("moves every collectable with the world instead of leaving them fixed on screen", () => {
    const positions = [];
    const renderer = Object.create(IslandRenderer.prototype);
    renderer.graphics = {
      setPosition: (x, y) => positions.push(["world", x, y]),
    };
    renderer.collectableGraphics = new Map([
      [
        "first",
        {
          graphics: { setPosition: (x, y) => positions.push(["first", x, y]) },
          anchor: { x: 240, y: 180 },
        },
      ],
      [
        "second",
        {
          graphics: { setPosition: (x, y) => positions.push(["second", x, y]) },
          anchor: { x: 80, y: 40 },
        },
      ],
    ]);

    renderer.setCameraOffset({ x: -35, y: 22 });

    expect(positions).toEqual([
      ["world", -35, 22],
      ["first", 205, 202],
      ["second", 45, 62],
    ]);
  });

  it("does not reposition any collectable when the world has none", () => {
    const positions = [];
    const renderer = Object.create(IslandRenderer.prototype);
    renderer.graphics = {
      setPosition: (x, y) => positions.push(["world", x, y]),
    };
    renderer.collectableGraphics = new Map();

    renderer.setCameraOffset({ x: 10, y: -8 });

    expect(positions).toEqual([["world", 10, -8]]);
  });
});
