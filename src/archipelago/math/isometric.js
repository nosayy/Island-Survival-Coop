/**
 * Configurable 2:1 isometric projection.
 * World coordinates are continuous tile coordinates; elevation is in world levels.
 */

function assertProjection(options) {
  const tileWidth = options.tileWidth ?? 64;
  const tileHeight = options.tileHeight ?? 32;
  const elevationStep = options.elevationStep ?? 16;
  if (![tileWidth, tileHeight, elevationStep].every(Number.isFinite) ||
      tileWidth <= 0 || tileHeight <= 0 || elevationStep < 0) {
    throw new RangeError("Invalid isometric projection dimensions");
  }
  return { tileWidth, tileHeight, elevationStep };
}

export function worldToScreen(x, y, {
  originX = 0,
  originY = 0,
  elevation = 0,
  tileWidth = 64,
  tileHeight = 32,
  elevationStep = 16
} = {}) {
  const dimensions = assertProjection({ tileWidth, tileHeight, elevationStep });
  if (![x, y, originX, originY, elevation].every(Number.isFinite)) {
    throw new TypeError("World coordinates, origin and elevation must be finite");
  }

  return {
    x: originX + (x - y) * dimensions.tileWidth / 2,
    y: originY + (x + y) * dimensions.tileHeight / 2 -
      elevation * dimensions.elevationStep
  };
}

export function screenToWorld(screenX, screenY, {
  originX = 0,
  originY = 0,
  elevation = 0,
  tileWidth = 64,
  tileHeight = 32,
  elevationStep = 16
} = {}) {
  const dimensions = assertProjection({ tileWidth, tileHeight, elevationStep });
  if (![screenX, screenY, originX, originY, elevation].every(Number.isFinite)) {
    throw new TypeError("Screen coordinates, origin and elevation must be finite");
  }

  const localX = (screenX - originX) / (dimensions.tileWidth / 2);
  const localY = (screenY - originY + elevation * dimensions.elevationStep) /
    (dimensions.tileHeight / 2);

  return {
    x: (localX + localY) / 2,
    y: (localY - localX) / 2
  };
}

export function worldToTile(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new TypeError("World coordinates must be finite");
  }
  return { x: Math.round(x), y: Math.round(y) };
}
