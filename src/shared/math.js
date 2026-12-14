function assertFinitePoint(point) {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new RangeError("Point coordinates must be finite numbers.");
  }
}
function assertValidDimensions(dimensions) {
  if (
    !Number.isFinite(dimensions.tileWidth) ||
    !Number.isFinite(dimensions.tileHeight) ||
    dimensions.tileWidth <= 0 ||
    dimensions.tileHeight <= 0
  ) {
    throw new RangeError("Isometric tile dimensions must be finite positive numbers.");
  }
}
export function distance2D(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}
/**
 * Projects world-grid coordinates into the isometric plane.
 * Positive world X projects right/down; positive world Y projects left/down.
 * Camera offsets and zoom are deliberately handled by the renderer, not here.
 */
export function worldToIsometric(world, dimensions) {
  assertFinitePoint(world);
  assertValidDimensions(dimensions);
  return {
    x: ((world.x - world.y) * dimensions.tileWidth) / 2,
    y: ((world.x + world.y) * dimensions.tileHeight) / 2,
  };
}
/** Converts an isometric-plane point back into continuous world-grid coordinates. */
export function isometricToWorld(projected, dimensions) {
  assertFinitePoint(projected);
  assertValidDimensions(dimensions);
  const normalizedX = projected.x / dimensions.tileWidth;
  const normalizedY = projected.y / dimensions.tileHeight;
  return {
    x: normalizedX + normalizedY,
    y: normalizedY - normalizedX,
  };
}
