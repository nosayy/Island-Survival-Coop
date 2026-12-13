import { describe, expect, it } from "vitest";
import {
  createStarterIsland,
  MAX_ISLAND_ELEVATION,
  validateIsland,
  type IslandDefinition,
} from "../../src/shared/world/island";

describe("starter island data", () => {
  it("creates a rectangular island with a water boundary", () => {
    const island = createStarterIsland();

    expect(island.width).toBe(24);
    expect(island.height).toBe(16);
    expect(island.cells).toHaveLength(island.width * island.height);

    for (const cell of island.cells) {
      const isBoundary =
        cell.x === 0 ||
        cell.y === 0 ||
        cell.x === island.width - 1 ||
        cell.y === island.height - 1;

      if (isBoundary) {
        expect(cell.terrain).toBe("water");
      }
    }
  });

  it("contains shoreline, jungle, elevated rock, and traversable land", () => {
    const island = createStarterIsland();
    const terrains = new Set(island.cells.map((cell) => cell.terrain));

    expect(terrains).toEqual(new Set(["water", "sand", "jungle", "rock"]));
    expect(
      island.cells.some((cell) => cell.terrain === "sand" && cell.passable),
    ).toBe(true);
    expect(
      island.cells.some((cell) => cell.terrain === "jungle" && cell.passable),
    ).toBe(true);
    expect(island.cells.some((cell) => cell.terrain === "rock" && cell.elevation > 1)).toBe(
      true,
    );
    expect(
      island.cells.every((cell) => cell.elevation <= MAX_ISLAND_ELEVATION),
    ).toBe(true);
  });

  it("passes the complete island validation", () => {
    expect(validateIsland(createStarterIsland())).toEqual([]);
  });

  it("rejects cells outside the island boundary", () => {
    const island = createStarterIsland();
    const invalid: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell, index) =>
        index === 1 ? { ...cell, x: island.width } : cell,
      ),
    };

    expect(validateIsland(invalid).join(" ")).toContain(
      "outside island bounds",
    );
  });

  it("rejects missing and duplicate grid cells", () => {
    const island = createStarterIsland();
    const missing: IslandDefinition = { ...island, cells: island.cells.slice(1) };
    const duplicate: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell, index) =>
        index === 1 ? island.cells[0]! : cell,
      ),
    };

    expect(validateIsland(missing).join(" ")).toContain("cell count");
    expect(validateIsland(duplicate).join(" ")).toContain("Duplicate cell");
  });

  it("rejects invalid elevation and terrain-height mismatches", () => {
    const island = createStarterIsland();
    const invalid: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell, index) =>
        index === 100 ? { ...cell, elevation: MAX_ISLAND_ELEVATION + 1 } : cell,
      ),
    };

    expect(validateIsland(invalid).join(" ")).toContain("invalid elevation");
  });

  it("rejects terrain passability mismatches", () => {
    const island = createStarterIsland();
    const invalid: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell) =>
        cell.terrain === "water" ? { ...cell, passable: true } : cell,
      ),
    };

    expect(validateIsland(invalid).join(" ")).toContain(
      "passability inconsistent",
    );
  });

  it("rejects land cells on the outer boundary", () => {
    const island = createStarterIsland();
    const invalid: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell) =>
        cell.x === 0 && cell.y === 0
          ? { ...cell, terrain: "sand", elevation: 0, passable: true }
          : cell,
      ),
    };

    expect(validateIsland(invalid).join(" ")).toContain("boundary cell");
  });

  it("rejects disconnected walkable areas", () => {
    const island = createStarterIsland();
    const disconnected: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell) =>
        cell.x === 11 && cell.y > 0 && cell.y < island.height - 1
          ? { ...cell, terrain: "water", elevation: 0, passable: false }
          : cell,
      ),
    };

    expect(validateIsland(disconnected).join(" ")).toContain("connected area");
  });
});
