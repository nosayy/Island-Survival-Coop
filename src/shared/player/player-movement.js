import { isometricToWorld } from "../math";

// Player movement uses world-grid units per second after the isometric transform.
// Analog input strength remains proportional after conversion.
// A normalized screen vector is converted before its world-space speed is applied.
export const DEFAULT_PLAYER_SPEED = 2.4;
export const DEFAULT_ISOMETRIC_DIMENSIONS = Object.freeze({
  tileWidth: 2,
  tileHeight: 1,
});

const SCREEN_DIRECTIONS = [
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
  "north",
  "north-east",
];

/** Adds input sources and caps the combined vector at unit length. */
export function combineMovementVectors(...vectors) {
  let x = 0;
  let y = 0;

  for (const vector of vectors) {
    assertFiniteVector(vector);
    x += vector.x;
    y += vector.y;
  }

  return normalizeVector({ x, y });
}

/**
 * Advances a player in world-grid coordinates.
 * Input is screen-relative; camera rotation is clockwise in radians.
 */
export function updatePlayerMovement(
  player,
  inputVector,
  deltaMs,
  {
    speed = DEFAULT_PLAYER_SPEED,
    cameraRotation = 0,
    dimensions = DEFAULT_ISOMETRIC_DIMENSIONS,
  } = {},
) {
  assertFiniteVector(inputVector);

  if (!Number.isFinite(deltaMs) || deltaMs < 0) {
    throw new RangeError("Movement delta must be a finite non-negative number.");
  }
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new RangeError("Player speed must be a finite positive number.");
  }
  if (!Number.isFinite(cameraRotation)) {
    throw new RangeError("Camera rotation must be a finite number.");
  }

  const inputStrength = Math.min(1, Math.hypot(inputVector.x, inputVector.y));
  const input = normalizeVector(inputVector);
  if (input.x === 0 && input.y === 0) {
    return {
      ...player,
      velocity: { x: 0, y: 0 },
      motionState: "idle",
    };
  }

  const cosine = Math.cos(cameraRotation);
  const sine = Math.sin(cameraRotation);
  const screenDirection = {
    x: input.x * cosine - input.y * sine,
    y: input.x * sine + input.y * cosine,
  };
  const worldDirection = normalizeUnitVector(isometricToWorld(screenDirection, dimensions));
  const effectiveSpeed = speed * inputStrength;
  const velocity = {
    x: worldDirection.x * effectiveSpeed,
    y: worldDirection.y * effectiveSpeed,
  };
  const elapsedSeconds = deltaMs / 1000;

  return {
    ...player,
    position: {
      x: player.position.x + velocity.x * elapsedSeconds,
      y: player.position.y + velocity.y * elapsedSeconds,
    },
    direction: getScreenDirection(screenDirection),
    velocity,
    motionState: "walking",
  };
}

export function getScreenDirection(vector) {
  assertFiniteVector(vector);
  if (vector.x === 0 && vector.y === 0) return null;

  const angle = Math.atan2(vector.y, vector.x);
  const sector = Math.round(angle / (Math.PI / 4));
  return SCREEN_DIRECTIONS[((sector % 8) + 8) % 8];
}

function normalizeVector(vector) {
  const magnitude = Math.hypot(vector.x, vector.y);
  if (magnitude === 0) return { x: 0, y: 0 };
  const scale = Math.min(1, 1 / magnitude);
  return { x: vector.x * scale, y: vector.y * scale };
}

function normalizeUnitVector(vector) {
  const magnitude = Math.hypot(vector.x, vector.y);
  if (magnitude === 0) return { x: 0, y: 0 };
  return { x: vector.x / magnitude, y: vector.y / magnitude };
}

function assertFiniteVector(vector) {
  if (!vector || !Number.isFinite(vector.x) || !Number.isFinite(vector.y)) {
    throw new RangeError("Movement input must contain finite x and y values.");
  }
}
