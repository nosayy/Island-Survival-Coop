import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import { getIslandDrawOrder } from "../../src/client/game/renderers/island-renderer";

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
        expect(previous.x + previous.y).toBeLessThanOrEqual(
          current.x + current.y,
        );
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
