import type { IslandCell, IslandDefinition } from "./island";

export type IslandQuery = Readonly<{
  getCellAt: (x: number, y: number) => IslandCell | undefined;
  isPassableAt: (x: number, y: number) => boolean;
  getElevationAt: (x: number, y: number) => number | undefined;
}>;

/**
 * Creates read-only gameplay queries over island data.
 * This module deliberately has no dependency on Phaser or rendering code.
 */
export function createIslandQuery(island: IslandDefinition): IslandQuery {
  const cellsByPosition = new Map(
    island.cells.map((cell) => [`${cell.x},${cell.y}`, cell] as const),
  );

  const getCellAt = (x: number, y: number): IslandCell | undefined => {
    if (
      !Number.isInteger(x) ||
      !Number.isInteger(y) ||
      x < 0 ||
      y < 0 ||
      x >= island.width ||
      y >= island.height
    ) {
      return undefined;
    }

    return cellsByPosition.get(`${x},${y}`);
  };

  return {
    getCellAt,
    isPassableAt: (x, y) => getCellAt(x, y)?.passable ?? false,
    getElevationAt: (x, y) => getCellAt(x, y)?.elevation,
  };
}
