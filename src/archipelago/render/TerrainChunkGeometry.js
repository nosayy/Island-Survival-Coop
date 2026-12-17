const MATERIAL_COLORS = Object.freeze({
  water: [22 / 255, 75 / 255, 100 / 255, 1],
  shallow: [55 / 255, 174 / 255, 176 / 255, 1],
  wetSand: [158 / 255, 148 / 255, 111 / 255, 1],
  sand: [208 / 255, 183 / 255, 127 / 255, 1],
  grass: [91 / 255, 137 / 255, 85 / 255, 1],
  forest: [53 / 255, 107 / 255, 69 / 255, 1],
  rock: [119 / 255, 125 / 255, 122 / 255, 1]
});
const EAST_FACE = [76 / 255, 81 / 255, 77 / 255, 1];
const SOUTH_FACE = [98 / 255, 103 / 255, 94 / 255, 1];

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function pushVertex(out, x, y, depth, color, width, height) {
  out.push(
    x / width * 2 - 1,
    1 - y / height * 2,
    depth,
    color[0], color[1], color[2], color[3]
  );
}

function pushQuad(out, points, depth, color, width, height) {
  const [a, b, c, d] = points;
  pushVertex(out, ...a, depth, color, width, height);
  pushVertex(out, ...b, depth, color, width, height);
  pushVertex(out, ...c, depth, color, width, height);
  pushVertex(out, ...a, depth, color, width, height);
  pushVertex(out, ...c, depth, color, width, height);
  pushVertex(out, ...d, depth, color, width, height);
}

/**
 * Converts the same immutable tile records used by TerrainChunkCache into
 * chunk-local WebGL2 triangles. Depth is based on absolute world tile depth,
 * so neighboring chunks share one comparable depth range.
 */
export function buildTerrainChunkGeometry({
  tiles,
  chunkX,
  chunkY,
  chunkSize,
  tileWidth = 48,
  tileHeight = 24,
  elevationStep = 7,
  marginX = chunkSize * tileWidth / 2 + 8,
  marginY = 64,
  textureWidth = chunkSize * tileWidth + 16,
  textureHeight = chunkSize * tileHeight + 128,
  depthRange
} = {}) {
  if (!Array.isArray(tiles) ||
      ![chunkX, chunkY, chunkSize, tileWidth, tileHeight, elevationStep,
        marginX, marginY, textureWidth, textureHeight, depthRange].every(Number.isFinite) ||
      !Number.isInteger(chunkX) || !Number.isInteger(chunkY) ||
      !Number.isInteger(chunkSize) || chunkSize < 1 ||
      tileWidth <= 0 || tileHeight <= 0 || elevationStep < 0 ||
      marginX < 0 || marginY < 0 ||
      !Number.isInteger(textureWidth) || !Number.isInteger(textureHeight) ||
      textureWidth < 1 || textureHeight < 1 || depthRange <= 0) {
    throw new TypeError("Invalid terrain chunk geometry input");
  }

  const vertices = [];
  const halfWidth = tileWidth / 2;
  const halfHeight = tileHeight / 2;
  for (const item of tiles) {
    if (!item || !Number.isInteger(item.tileX) || !Number.isInteger(item.tileY) ||
        Math.floor(item.tileX / chunkSize) !== chunkX || Math.floor(item.tileY / chunkSize) !== chunkY ||
        !item.tile || !Number.isFinite(item.tile.elevation) ||
        !Array.isArray(item.corners) || item.corners.length !== 4 ||
        !item.corners.every(Number.isFinite)) {
      throw new TypeError("Terrain tiles require coordinates, elevation and four corner heights");
    }
    const localX = item.tileX - chunkX * chunkSize;
    const localY = item.tileY - chunkY * chunkSize;
    const px = (localX - localY) * halfWidth + marginX;
    const py = (localX + localY) * halfHeight + marginY - item.tile.elevation * elevationStep;
    const [northHeight, eastHeight, southHeight, westHeight] = item.corners;
    const points = [
      [px, py - halfHeight - northHeight * elevationStep],
      [px + halfWidth, py - eastHeight * elevationStep],
      [px, py + halfHeight - southHeight * elevationStep],
      [px - halfWidth, py - westHeight * elevationStep]
    ];
    const worldDepth = item.tileX + item.tileY;
    const depth = 1 - clamp01(worldDepth / depthRange);
    const color = MATERIAL_COLORS[item.tile.material] ?? MATERIAL_COLORS.grass;

    const eastDrop = Math.max(0, item.eastDrop ?? 0);
    const southDrop = Math.max(0, item.southDrop ?? 0);
    if (eastDrop > 0.65) {
      const drop = eastDrop * elevationStep;
      pushQuad(vertices, [
        points[1], points[2],
        [points[2][0], points[2][1] + drop],
        [points[1][0], points[1][1] + drop]
      ], depth, EAST_FACE, textureWidth, textureHeight);
    }
    if (southDrop > 0.65) {
      const drop = southDrop * elevationStep;
      pushQuad(vertices, [
        points[2], points[3],
        [points[3][0], points[3][1] + drop],
        [points[2][0], points[2][1] + drop]
      ], depth, SOUTH_FACE, textureWidth, textureHeight);
    }
    pushQuad(vertices, points, depth, color, textureWidth, textureHeight);
  }
  return new Float32Array(vertices);
}
