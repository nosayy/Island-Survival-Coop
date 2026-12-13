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
      errors.push(
        `Cell (${cell.x}, ${cell.y}) has an elevation inconsistent with its terrain.`,
      );
    }

    if (cell.passable !== expected.passable) {
      errors.push(`Cell (${cell.x}, ${cell.y}) has passability inconsistent with its terrain.`);
    }

    if (cell.terrain !== "water") {
      landCellCount += 1;
    }

    const isBoundary =
      cell.x === 0 ||
      cell.y === 0 ||
      cell.x === island.width - 1 ||
      cell.y === island.height - 1;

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
        const neighbor = cellsByPosition.get(
          `${current.x + offsetX},${current.y + offsetY}`,
        );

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
