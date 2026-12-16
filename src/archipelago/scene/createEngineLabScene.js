import { createTestIsland } from "../world/createTestIsland.js";
import { worldToScreen } from "../math/isometric.js";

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

  const playerTile = { x: width / 2, y: height / 2 };
  return {
    island,
    objects,
    player: playerTile,
    project(x, y, elevation = 0, options = {}) {
      return worldToScreen(x, y, { ...options, elevation, tileWidth: 48, tileHeight: 24, elevationStep: 7 });
    }
  };
}
