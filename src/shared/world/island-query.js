/**
 * Creates read-only gameplay queries over island data.
 * This module deliberately has no dependency on Phaser or rendering code.
 */
export function createIslandQuery(island) {
  const cellsByPosition = new Map(island.cells.map((cell) => [`${cell.x},${cell.y}`, cell]));
  const getCellAt = (x, y) => {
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
