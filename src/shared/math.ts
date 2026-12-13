export type Point2D = Readonly<{ x: number; y: number }>;

export type IsometricDimensions = Readonly<{
  tileWidth: number;
  tileHeight: number;
}>;

function assertFinitePoint(point: Point2D): void {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new RangeError("Point coordinates must be finite numbers.");
  }
}

function assertValidDimensions(dimensions: IsometricDimensions): void {
  if (
    !Number.isFinite(dimensions.tileWidth) ||
    !Number.isFinite(dimensions.tileHeight) ||
    dimensions.tileWidth <= 0 ||
    dimensions.tileHeight <= 0
  ) {
    throw new RangeError("Isometric tile dimensions must be finite positive numbers.");
  }
}

export function distance2D(from: Point2D, to: Point2D): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

/**
 * Projects world-grid coordinates into the isometric plane.
 * Positive world X projects right/down; positive world Y projects left/down.
 * Camera offsets and zoom are deliberately handled by the renderer, not here.
 */
export function worldToIsometric(
  world: Point2D,
  dimensions: IsometricDimensions,
): Point2D {
  assertFinitePoint(world);
  assertValidDimensions(dimensions);

  return {
    x: ((world.x - world.y) * dimensions.tileWidth) / 2,
    y: ((world.x + world.y) * dimensions.tileHeight) / 2,
  };
}

/** Converts an isometric-plane point back into continuous world-grid coordinates. */
export function isometricToWorld(
  projected: Point2D,
  dimensions: IsometricDimensions,
): Point2D {
  assertFinitePoint(projected);
  assertValidDimensions(dimensions);

  const halfWidth = dimensions.tileWidth / 2;
  const halfHeight = dimensions.tileHeight / 2;

  return {
    x: projected.x / halfWidth / 2 + projected.y / halfHeight / 2,
    y: projected.y / halfHeight / 2 - projected.x / halfWidth / 2,
  };
}
