import { createTestIsland } from "../world/createTestIsland.js";
import { worldToScreen } from "../math/isometric.js";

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
    cornerHeight(x, y), cornerHeight(x + 1, y),
    cornerHeight(x + 1, y + 1), cornerHeight(x, y + 1)
  ];
}

export function createEngineLabScene({ seed = 1847, width = 64, height = 64 } = {}) {
  const island = createTestIsland({ seed, width, height });
  const objects = [];
  for (let y = 5; y < height - 5; y += 1) {
    for (let x = 5; x < width - 5; x += 1) {
      const tile = island.getTile(x, y);
      if (tile?.material === "grass" && ((x * 17 + y * 31 + seed) % 97 === 0)) {
        objects.push({
          type: "tree", x: x + 0.5, y: y + 0.5, elevation: tile.elevation,
          scale: 0.8 + ((x + y) % 4) * 0.12
        });
      }
    }
  }

  const tileWidth = 48, tileHeight = 24;
  const renderTiles = [];
  const renderTileGrid = Array.from({ length: height }, () => Array(width).fill(null));
  const renderChunks = new Map();
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const tile = island.getTile(x, y);
      if (!tile) continue;
      const east = island.getTile(x + 1, y);
      const south = island.getTile(x, y + 1);
      const item = {
        tile, tileX: x, tileY: y, depth: x + y,
        corners: getTileCornerHeights(island, x, y),
        eastDrop: Math.max(0, tile.elevation - (east?.elevation ?? 0)),
        southDrop: Math.max(0, tile.elevation - (south?.elevation ?? 0))
      };
      renderTiles.push(item);
      renderTileGrid[y][x] = item;
      const chunk = island.chunks.getChunkCoordinates(x, y);
      const key = chunk.x + "," + chunk.y;
      if (!renderChunks.has(key)) renderChunks.set(key, []);
      renderChunks.get(key).push(item);
    }
  }
  const depthSort = (a, b) => a.depth - b.depth || a.tileY - b.tileY || a.tileX - b.tileX;
  renderTiles.sort(depthSort);
  for (const chunkTiles of renderChunks.values()) chunkTiles.sort(depthSort);

  let wall = null;
  for (let y = 8; y < height - 8 && !wall; y += 1) {
    for (let x = 8; x < width - 8; x += 1) {
      const tile = island.getTile(x, y);
      if (tile?.material === "grass") {
        wall = { x: x + 0.5, y: y + 0.5, elevation: tile.elevation };
        break;
      }
    }
  }

  const player = {
    x: width / 2, y: height / 2,
    elevation: island.getTile(width / 2, height / 2)?.elevation ?? 0,
    velocityX: 0, velocityY: 0
  };
  const renderables = objects.map(object => ({
    type: "tree",
    pivotWorldX: object.x,
    pivotWorldY: object.y,
    elevation: object.elevation,
    sortDepth: object.x + object.y,
    collisionShape: "circle",
    collisionRadius: 0.28 * object.scale,
    scale: object.scale
  }));
  if (wall) {
    renderables.push({
      type: "wall",
      pivotWorldX: wall.x,
      pivotWorldY: wall.y,
      elevation: wall.elevation,
      sortDepth: wall.x + wall.y,
      collisionShape: "box",
      collisionWidth: 0.9,
      collisionHeight: 0.22
    });
  }
  renderables.push({
    type: "player",
    pivotWorldX: player.x,
    pivotWorldY: player.y,
    elevation: player.elevation,
    sortDepth: player.x + player.y,
    collisionShape: "circle",
    collisionRadius: 0.2
  });
  renderables.sort((a, b) =>
    a.sortDepth - b.sortDepth || a.pivotWorldX - b.pivotWorldX || a.pivotWorldY - b.pivotWorldY
  );

  return {
    island, objects, player, renderTiles, renderTileGrid, renderChunks, renderables,
    project(x, y, elevation = 0, options = {}) {
      return worldToScreen(x, y, { ...options, elevation, tileWidth, tileHeight, elevationStep: 7 });
    }
  };
}
