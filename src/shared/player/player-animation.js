const PLAYER_DIRECTIONS = new Set([
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
]);

/**
 * Selects a deterministic animation frame from the player's actual movement state.
 * The returned frame index is intended to address a directional sprite strip.
 */
export function getPlayerAnimationFrame(
  player,
  elapsedMs,
  { walkFrameCount = 4, frameDurationMs = 140 } = {},
) {
  if (!player || !PLAYER_DIRECTIONS.has(player.direction)) {
    throw new RangeError("Player animation requires a valid facing direction.");
  }
  if (player.motionState !== "idle" && player.motionState !== "walking") {
    throw new RangeError("Player animation requires an idle or walking state.");
  }
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
    throw new RangeError("Animation elapsed time must be finite and non-negative.");
  }
  if (!Number.isInteger(walkFrameCount) || walkFrameCount < 2) {
    throw new RangeError("Walking animation must contain at least two frames.");
  }
  if (!Number.isFinite(frameDurationMs) || frameDurationMs <= 0) {
    throw new RangeError("Animation frame duration must be finite and positive.");
  }

  const frameIndex =
    player.motionState === "idle" ? 0 : Math.floor(elapsedMs / frameDurationMs) % walkFrameCount;

  return {
    direction: player.direction,
    motionState: player.motionState,
    frameIndex,
  };
}

const PLAYER_FACING_ROTATIONS = Object.freeze({
  north: -Math.PI / 2,
  "north-east": -Math.PI / 4,
  east: 0,
  "south-east": Math.PI / 4,
  south: Math.PI / 2,
  "south-west": (Math.PI * 3) / 4,
  west: Math.PI,
  "north-west": -(Math.PI * 3) / 4,
});

/** Returns the screen-space rotation needed to face one of the eight directions. */
export function getPlayerFacingRotation(direction) {
  const rotation = PLAYER_FACING_ROTATIONS[direction];
  if (rotation === undefined) {
    throw new RangeError("Player facing rotation requires a valid direction.");
  }
  return rotation;
}
