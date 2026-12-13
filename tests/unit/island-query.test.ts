import { describe, expect, it } from "vitest";
import { getIslandDrawOrder } from "../../src/client/game/renderers/island-render-order";
import { createStarterIsland } from "../../src/shared/world/island";
import { createIslandQuery } from "../../src/shared/world/island-query";

describe("island gameplay queries", () => {
  it("returns terrain cells at valid integer world coordinates", () => {
    const island = createStarterIsland();
    const query = createIslandQuery(island);
    const sand = island.cells.find((cell) => cell.terrain === "sand");
    const jungle = island.cells.find((cell) => cell.terrain === "jungle");
    const rock = island.cells.find((cell) => cell.terrain === "rock");
    const water = island.cells.find((cell) => cell.terrain === "water");

    expect(sand).toBeDefined();
    expect(jungle).toBeDefined();
    expect(rock).toBeDefined();
    expect(water).toBeDefined();

    if (sand && jungle && rock && water) {
      expect(query.getCellAt(sand.x, sand.y)?.terrain).toBe("sand");
      expect(query.getCellAt(jungle.x, jungle.y)?.terrain).toBe("jungle");
      expect(query.getCellAt(rock.x, rock.y)?.terrain).toBe("rock");
      expect(query.getCellAt(water.x, water.y)?.terrain).toBe("water");
    }
  });

  it("reports passability and elevation from terrain data", () => {
    const island = createStarterIsland();
    const query = createIslandQuery(island);
    const sand = island.cells.find((cell) => cell.terrain === "sand");
    const jungle = island.cells.find((cell) => cell.terrain === "jungle");
    const rock = island.cells.find((cell) => cell.terrain === "rock");
    const water = island.cells.find((cell) => cell.terrain === "water");

    if (sand && jungle && rock && water) {
      expect(query.isPassableAt(sand.x, sand.y)).toBe(true);
      expect(query.isPassableAt(jungle.x, jungle.y)).toBe(true);
      expect(query.isPassableAt(rock.x, rock.y)).toBe(false);
      expect(query.isPassableAt(water.x, water.y)).toBe(false);
      expect(query.getElevationAt(sand.x, sand.y)).toBe(0);
      expect(query.getElevationAt(jungle.x, jungle.y)).toBe(1);
      expect(query.getElevationAt(rock.x, rock.y)).toBe(2);
    }
  });

  it("returns safe results outside the island and for invalid coordinates", () => {
    const island = createStarterIsland();
    const query = createIslandQuery(island);

    expect(query.getCellAt(-1, 0)).toBeUndefined();
    expect(query.getCellAt(island.width, 0)).toBeUndefined();
    expect(query.getCellAt(1.5, 2)).toBeUndefined();
    expect(query.getCellAt(Number.NaN, 2)).toBeUndefined();
    expect(query.getElevationAt(0, island.height)).toBeUndefined();
    expect(query.isPassableAt(-1, 0)).toBe(false);
  });

  it("keeps gameplay queries unchanged by visual draw ordering", () => {
    const island = createStarterIsland();
    const query = createIslandQuery(island);
    const expected = island.cells.map((cell) => ({
      x: cell.x,
      y: cell.y,
      terrain: query.getCellAt(cell.x, cell.y)?.terrain,
      passable: query.isPassableAt(cell.x, cell.y),
      elevation: query.getElevationAt(cell.x, cell.y),
    }));

    getIslandDrawOrder(island);

    const actual = island.cells.map((cell) => ({
      x: cell.x,
      y: cell.y,
      terrain: query.getCellAt(cell.x, cell.y)?.terrain,
      passable: query.isPassableAt(cell.x, cell.y),
      elevation: query.getElevationAt(cell.x, cell.y),
    }));

    expect(actual).toEqual(expected);
  });
});
