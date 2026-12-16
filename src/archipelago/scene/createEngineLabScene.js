import { createTestIsland } from "../world/createTestIsland.js";
import { worldToScreen } from "../math/isometric.js";

/**
 * Returns the four terrain corner heights in north/east/south/west order.
 * Each corner is sampled in one canonical world-coordinate order so both
 * tiles sharing a vertex receive exactly the same floating-point result.
 */
export function getTileCornerHeights(island, x, y) {
  const cornerHeight = (cornerX, cornerY) => {
    const values = [
      island.getTile(cornerX - 1, cornerY - 1)?.elevation ?? 0,
      island.getTile(cornerX, cornerY - 1)?.elevation ?? 0,
      island.getTile(cornerX - 1, cornerY)?.elevation ?? 0,
      island.getTile(cornerX, cornerY)?.elevation ?? 0
    ];
    return values.reduce((sum, value) => sum + value, 0) / 4;
  };
  return [
    cornerHeight(x, y),
    cornerHeight(x + 1, y),
    cornerHeight(x + 1, y + 1),
    cornerHeight(x, y + 1)
  ];
}

export function createEngineLabScene({ seed = 1847, width = 64, height = 64 } = {}) {
  const island = createTestIsland({ seed, width, height });
  const objects = [];
  for (let y = 5; y < height - 5; y += 1) {
    for (let x = 5; x < width - 5; x += 1) {
      const tile = island.getTile(x, y);
      if (tile?.material === "grass" && ((x * 17 + y * 31 + seed) % 97 === 0)) {
        objects.push({ type: "tree", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.8 + ((x + y) % 4) * 0.12 });
      }
    }
  }
  objects.sort((a, b) => (a.x + a.y) - (b.x + b.y));

  // Build renderer-ready data once. Pan/zoom only changes the camera transform;
  // it must not repeat neighbor lookups, corner averaging, allocations or sorts.
  const tileWidth = 48, tileHeight = 24;
  const renderTiles = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const tile = island.getTile(x, y);
      if (!tile) continue;
      const east = island.getTile(x + 1, y);
      const south = island.getTile(x, y + 1);
      renderTiles.push({
        tile, tileX: x, tileY: y, depth: x + y,
        isoX: (x - y) * tileWidth / 2,
        isoY: (x + y) * tileHeight / 2,
        corners: getTileCornerHeights(island, x, y),
        eastDrop: Math.max(0, tile.elevation - (east?.elevation ?? 0)),
        southDrop: Math.max(0, tile.elevation - (south?.elevation ?? 0))
      });
    }
  }
  renderTiles.sort((a, b) => a.depth - b.depth);

  const playerTile = { x: width / 2, y: height / 2 };
  const renderables = objects.map(object => ({
    type: "tree",
    tileX: object.x, tileY: object.y,
    isoX: (object.x - object.y) * tileWidth / 2,
    isoY: (object.x + object.y) * tileHeight / 2 - object.elevation * 7,
    depth: object.x + object.y,
    scale: object.scale
  }));
  renderables.push({
    type: "player",
    tileX: playerTile.x, tileY: playerTile.y,
    isoX: (playerTile.x - playerTile.y) * tileWidth / 2,
    isoY: (playerTile.x + playerTile.y) * tileHeight / 2,
    depth: playerTile.x + playerTile.y
  });
  renderables.sort((a, b) => a.depth - b.depth);

  return {
    island,
    objects,
    player: playerTile,
    renderTiles,
    renderables,
    project(x, y, elevation = 0, options = {}) {
      return worldToScreen(x, y, { ...options, elevation, tileWidth, tileHeight, elevationStep: 7 });
    }
  };
}
