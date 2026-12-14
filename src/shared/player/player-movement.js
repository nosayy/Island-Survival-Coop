export const DEFAULT_PLAYER_SPEED = 2.4;
export const DEFAULT_PLAYER_ACCELERATION = 18;
export const DEFAULT_PLAYER_DECELERATION = 20;
export const DEFAULT_ISOMETRIC_DIMENSIONS = Object.freeze({
  tileWidth: 2,
  tileHeight: 1,
});

const MAX_MOVEMENT_STEP_MS = 1000 / 60;
const STOP_SPEED_EPSILON = 0.001;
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
 * Advances a player with frame-rate-independent acceleration and braking.
 * Input follows the isometric world's ground axes; camera rotation is clockwise in radians.
 */
export function updatePlayerMovement(
  player,
  inputVector,
  deltaMs,
  {
    speed = DEFAULT_PLAYER_SPEED,
    acceleration = DEFAULT_PLAYER_ACCELERATION,
    deceleration = DEFAULT_PLAYER_DECELERATION,
    cameraRotation = 0,
    dimensions = DEFAULT_ISOMETRIC_DIMENSIONS,
  } = {},
) {
  assertFiniteVector(inputVector);
  assertFiniteVector(player.velocity);

  if (!Number.isFinite(deltaMs) || deltaMs < 0) {
    throw new RangeError("Movement delta must be a finite non-negative number.");
  }
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new RangeError("Player speed must be a finite positive number.");
  }
  if (!Number.isFinite(acceleration) || acceleration <= 0) {
    throw new RangeError("Player acceleration must be a finite positive number.");
  }
  if (!Number.isFinite(deceleration) || deceleration <= 0) {
    throw new RangeError("Player deceleration must be a finite positive number.");
  }
  if (!Number.isFinite(cameraRotation)) {
    throw new RangeError("Camera rotation must be a finite number.");
  }

  const inputStrength = Math.min(1, Math.hypot(inputVector.x, inputVector.y));
  // Controls describe screen-plane directions. Convert them to ground axes without
  // changing their projected length; normalize in screen space, not world space.
  const screenInput = normalizeVector(inputVector);
  const screenMagnitude = Math.hypot(screenInput.x, screenInput.y);
  const groundDirection = {
    x: screenInput.x / dimensions.tileWidth + screenInput.y / dimensions.tileHeight,
    y: screenInput.y / dimensions.tileHeight - screenInput.x / dimensions.tileWidth,
  };
  const input =
    screenMagnitude === 0
      ? { x: 0, y: 0 }
      : { x: groundDirection.x / screenMagnitude, y: groundDirection.y / screenMagnitude };
  const hasInput = input.x !== 0 || input.y !== 0;
  let direction = player.direction;
  let targetVelocity = { x: 0, y: 0 };

  if (hasInput) {
    const cosine = Math.cos(cameraRotation);
    const sine = Math.sin(cameraRotation);
    const normalizedInput = {
      x: input.x,
      y: input.y,
    };
    const worldDirection = {
      x: normalizedInput.x * cosine - normalizedInput.y * sine,
      y: normalizedInput.x * sine + normalizedInput.y * cosine,
    };
    const targetSpeed = speed * inputStrength;
    const projectedDirection = {
      x: ((worldDirection.x - worldDirection.y) * dimensions.tileWidth) / 2,
      y: ((worldDirection.x + worldDirection.y) * dimensions.tileHeight) / 2,
    };
    const projectedMagnitude = Math.hypot(projectedDirection.x, projectedDirection.y);

    targetVelocity =
      projectedMagnitude === 0
        ? { x: 0, y: 0 }
        : {
            x: (worldDirection.x * targetSpeed) / projectedMagnitude,
            y: (worldDirection.y * targetSpeed) / projectedMagnitude,
          };
    direction = getScreenDirection(projectedDirection);
  }

  const movementRate = hasInput ? acceleration : deceleration;
  const stepCount = Math.ceil(deltaMs / MAX_MOVEMENT_STEP_MS);
  const stepSeconds = stepCount > 0 ? deltaMs / 1000 / stepCount : 0;
  let velocity = { ...player.velocity };
  const position = { ...player.position };

  for (let step = 0; step < stepCount; step += 1) {
    const nextVelocity = moveTowardsVector(velocity, targetVelocity, movementRate * stepSeconds);
    position.x += ((velocity.x + nextVelocity.x) / 2) * stepSeconds;
    position.y += ((velocity.y + nextVelocity.y) / 2) * stepSeconds;
    velocity = nextVelocity;
  }

  if (!hasInput && Math.hypot(velocity.x, velocity.y) < STOP_SPEED_EPSILON) {
    velocity = { x: 0, y: 0 };
  }

  return {
    ...player,
    position,
    direction,
    velocity,
    motionState: Math.hypot(velocity.x, velocity.y) > STOP_SPEED_EPSILON ? "walking" : "idle",
  };
}

export function getScreenDirection(vector) {
  assertFiniteVector(vector);
  if (vector.x === 0 && vector.y === 0) return null;

  const angle = Math.atan2(vector.y, vector.x);
  const sector = Math.round(angle / (Math.PI / 4));
  return SCREEN_DIRECTIONS[((sector % 8) + 8) % 8];
}

function moveTowardsVector(current, target, maxDelta) {
  const deltaX = target.x - current.x;
  const deltaY = target.y - current.y;
  const distance = Math.hypot(deltaX, deltaY);

  if (distance === 0 || distance <= maxDelta) return { ...target };

  const scale = maxDelta / distance;
  return {
    x: current.x + deltaX * scale,
    y: current.y + deltaY * scale,
  };
}

function normalizeVector(vector) {
  const magnitude = Math.hypot(vector.x, vector.y);
  if (magnitude === 0) return { x: 0, y: 0 };
  const scale = Math.min(1, 1 / magnitude);
  return { x: vector.x * scale, y: vector.y * scale };
}

function assertFiniteVector(vector) {
  if (!vector || !Number.isFinite(vector.x) || !Number.isFinite(vector.y)) {
    throw new RangeError("Movement input must contain finite x and y values.");
  }
}
