[36;1mcat tests/unit/island.test.ts[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
src/shared/world/island.ts 94ms
tests/unit/island.test.ts 23ms
--- ISLAND SOURCE ---
export const MAX_ISLAND_ELEVATION = 3;

export type TerrainKind = "water" | "sand" | "jungle" | "rock";

export type IslandCell = Readonly<{
  x: number;
  y: number;
  terrain: TerrainKind;
  elevation: number;
  passable: boolean;
}>;

export type IslandDefinition = Readonly<{
  id: string;
  width: number;
  height: number;
  cells: readonly IslandCell[];
}>;

const STARTER_ISLAND_ROWS = [
  "~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~ssss~~~~~~~~~~~~",
  "~~~~~~ssssssss~~~~~~~~~~",
  "~~~~ssssjjjjssss~~~~~~~~",
  "~~~sssjjjjjjjjsss~~~~~~~",
  "~~sssjjjjjjjjjjjsss~~~~~",
  "~~ssjjjjjrrjjjjjjss~~~~~",
  "~sssjjjjrrrrjjjjjsss~~~~",
  "~ssjjjjjrrrrrjjjjjss~~~~",
  "~ssjjjjjjrrjjjjjjjss~~~~",
  "~sssjjjjjjjjjjjjjsss~~~~",
  "~~sssjjjjjjjjjjjsss~~~~~",
  "~~~ssssjjjjjjssss~~~~~~~",
  "~~~~~ssssssssss~~~~~~~~~",
  "~~~~~~~ssssss~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~",
] as const;

const TERRAIN_PROPERTIES: Readonly<
  Record<TerrainKind, Readonly<{ elevation: number; passable: boolean }>>
> = {
  water: { elevation: 0, passable: false },
  sand: { elevation: 0, passable: true },
  jungle: { elevation: 1, passable: true },
  rock: { elevation: 2, passable: false },
};

function createCell(symbol: string, x: number, y: number): IslandCell {
  const terrainBySymbol: Readonly<Record<string, TerrainKind>> = {
    "~": "water",
    s: "sand",
    j: "jungle",
    r: "rock",
  };
  const terrain = terrainBySymbol[symbol];

  if (!terrain) {
    throw new Error(`Unknown starter-island terrain symbol: ${symbol}`);
  }

  return {
    x,
    y,
    terrain,
    ...TERRAIN_PROPERTIES[terrain],
  };
}

/** A hand-authored starter island in integer world-grid coordinates. */
export function createStarterIsland(): IslandDefinition {
  const height = STARTER_ISLAND_ROWS.length;
  const width = STARTER_ISLAND_ROWS[0]?.length ?? 0;
  const cells = STARTER_ISLAND_ROWS.flatMap((row, y) =>
    Array.from(row, (symbol, x) => createCell(symbol, x, y)),
  );

  return {
    id: "starter-island",
    width,
    height,
    cells,
  };
}

/**
 * Returns all structural and gameplay-data problems found in an island.
 * Invalid data is reported rather than silently repaired.
 */
export function validateIsland(island: IslandDefinition): string[] {
  const errors: string[] = [];

  if (!island.id.trim()) {
    errors.push("Island id must not be empty.");
  }

  if (!Number.isInteger(island.width) || island.width < 3) {
    errors.push("Island width must be an integer of at least 3.");
  }

  if (!Number.isInteger(island.height) || island.height < 3) {
    errors.push("Island height must be an integer of at least 3.");
  }

  if (
    !Number.isInteger(island.width) ||
    !Number.isInteger(island.height) ||
    island.width < 1 ||
    island.height < 1
  ) {
    return errors;
  }

  if (island.cells.length !== island.width * island.height) {
    errors.push("Island cell count must match width multiplied by height.");
    return errors;
  }

  const cellsByPosition = new Map<string, IslandCell>();
  let landCellCount = 0;

  for (const cell of island.cells) {
    if (
      !Number.isInteger(cell.x) ||
      !Number.isInteger(cell.y) ||
      cell.x < 0 ||
      cell.y < 0 ||
      cell.x >= island.width ||
      cell.y >= island.height
    ) {
      errors.push(`Cell position (${cell.x}, ${cell.y}) is outside island bounds.`);
      continue;
    }

    const key = `${cell.x},${cell.y}`;

    if (cellsByPosition.has(key)) {
      errors.push(`Duplicate cell at (${cell.x}, ${cell.y}).`);
      continue;
    }

    cellsByPosition.set(key, cell);

    if (
      !Number.isInteger(cell.elevation) ||
      cell.elevation < 0 ||
      cell.elevation > MAX_ISLAND_ELEVATION
    ) {
      errors.push(`Cell (${cell.x}, ${cell.y}) has invalid elevation.`);
    }

    const expected = TERRAIN_PROPERTIES[cell.terrain];

    if (!expected) {
      errors.push(`Cell (${cell.x}, ${cell.y}) has unknown terrain.`);
      continue;
    }

    if (cell.elevation !== expected.elevation) {
      errors.push(`Cell (${cell.x}, ${cell.y}) has an elevation inconsistent with its terrain.`);
    }

    if (cell.passable !== expected.passable) {
      errors.push(`Cell (${cell.x}, ${cell.y}) has passability inconsistent with its terrain.`);
    }

    if (cell.terrain !== "water") {
      landCellCount += 1;
    }

    const isBoundary =
      cell.x === 0 || cell.y === 0 || cell.x === island.width - 1 || cell.y === island.height - 1;

    if (isBoundary && cell.terrain !== "water") {
      errors.push(`Island boundary cell (${cell.x}, ${cell.y}) must be water.`);
    }
  }

  if (cellsByPosition.size !== island.width * island.height) {
    errors.push("Island must contain exactly one cell at every grid position.");
  }

  if (landCellCount === 0) {
    errors.push("Island must contain at least one land cell.");
  }

  if (!island.cells.some((cell) => cell.passable)) {
    errors.push("Island must contain at least one passable cell.");
  }

  if (errors.length === 0) {
    const passableCells = island.cells.filter((cell) => cell.passable);
    const visited = new Set<string>();
    const pending = passableCells[0] ? [passableCells[0]] : [];

    while (pending.length > 0) {
      const current = pending.pop();

      if (!current) {
        continue;
      }

      const key = `${current.x},${current.y}`;

      if (visited.has(key)) {
        continue;
      }

      visited.add(key);

      for (const [offsetX, offsetY] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const neighbor = cellsByPosition.get(`${current.x + offsetX},${current.y + offsetY}`);

        if (neighbor?.passable) {
          pending.push(neighbor);
        }
      }
    }

    if (visited.size !== passableCells.length) {
      errors.push("All passable island cells must form one connected area.");
    }
  }

  return errors;
}
--- ISLAND TESTS ---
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
        cell.x === 0 || cell.y === 0 || cell.x === island.width - 1 || cell.y === island.height - 1;

      if (isBoundary) {
        expect(cell.terrain).toBe("water");
      }
    }
  });

  it("contains shoreline, jungle, elevated rock, and traversable land", () => {
    const island = createStarterIsland();
    const terrains = new Set(island.cells.map((cell) => cell.terrain));

    expect(terrains).toEqual(new Set(["water", "sand", "jungle", "rock"]));
    expect(island.cells.some((cell) => cell.terrain === "sand" && cell.passable)).toBe(true);
    expect(island.cells.some((cell) => cell.terrain === "jungle" && cell.passable)).toBe(true);
    expect(island.cells.some((cell) => cell.terrain === "rock" && cell.elevation > 1)).toBe(true);
    expect(island.cells.every((cell) => cell.elevation <= MAX_ISLAND_ELEVATION)).toBe(true);
  });

  it("passes the complete island validation", () => {
    expect(validateIsland(createStarterIsland())).toEqual([]);
  });

  it("rejects cells outside the island boundary", () => {
    const island = createStarterIsland();
    const invalid: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell, index) => (index === 1 ? { ...cell, x: island.width } : cell)),
    };

    expect(validateIsland(invalid).join(" ")).toContain("outside island bounds");
  });

  it("rejects missing and duplicate grid cells", () => {
    const island = createStarterIsland();
    const missing: IslandDefinition = { ...island, cells: island.cells.slice(1) };
    const duplicate: IslandDefinition = {
      ...island,
      cells: island.cells.map((cell, index) => (index === 1 ? island.cells[0]! : cell)),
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

    expect(validateIsland(invalid).join(" ")).toContain("passability inconsistent");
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
