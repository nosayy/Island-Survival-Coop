import { createIslandQuery } from "../world/island-query";

export const DEFAULT_PLAYER_COLLISION_RADIUS = 0.2;
const MAX_COLLISION_STEP = 0.08;
const COLLISION_SAMPLE_ANGLES = Array.from({ length: 8 }, (_, index) => (index * Math.PI) / 4);

/** Moves a player without crossing water, blocked terrain, or the island boundary. */
export function resolvePlayerCollisions(
  player,
  island,
  { radius = DEFAULT_PLAYER_COLLISION_RADIUS } = {},
) {
  if (!player?.position || !Number.isFinite(player.position.x) || !Number.isFinite(player.position.y)) {
    throw new TypeError("Player position must contain finite coordinates.");
  }
  if (!Number.isFinite(radius) || radius < 0 || radius >= 0.5) {
    throw new RangeError("Player collision radius must be between 0 and 0.5.");
  }

  const query = createIslandQuery(island);
  const start = player.position;
  if (!isPositionPassable(start.x, start.y, query, radius)) {
    throw new RangeError("Player must start on passable island terrain.");
  }

  const distance = Math.hypot(player.position.x - player.previousPosition?.x ?? 0, player.position.y - player.previousPosition?.y ?? 0);
  const steps = Math.max(1, Math.ceil(distance / MAX_COLLISION_STEP));
  const stepX = (player.position.x - (player.previousPosition?.x ?? player.position.x)) / steps;
  const stepY = (player.position.y - (player.previousPosition?.y ?? player.position.y)) / steps;
  let x = player.previousPosition?.x ?? player.position.x;
  let y = player.previousPosition?.y ?? player.position.y;
  let blockedX = false;
  let blockedY = false;

  for (let index = 0; index < steps; index += 1) {
    const nextX = x + stepX;
    if (isPositionPassable(nextX, y, query, radius)) {
      x = nextX;
    } else {
      blockedX = true;
    }

    const nextY = y + stepY;
    if (isPositionPassable(x, nextY, query, radius)) {
      y = nextY;
    } else {
      blockedY = true;
    }
  }

  return {
    ...player,
    position: { x, y },
    velocity: {
      x: blockedX ? 0 : player.velocity.x,
      y: blockedY ? 0 : player.velocity.y,
    },
    motionState:
      (blockedX ? 0 : player.velocity.x) === 0 && (blockedY ? 0 : player.velocity.y) === 0
        ? "idle"
        : "walking",
  };
}

function isPositionPassable(x, y, query, radius) {
  if (!query.isPassableAt(Math.round(x), Math.round(y))) return false;
  for (const angle of COLLISION_SAMPLE_ANGLES) {
    const sampleX = x + Math.cos(angle) * radius;
    const sampleY = y + Math.sin(angle) * radius;
    if (!query.isPassableAt(Math.round(sampleX), Math.round(sampleY))) return false;
  }
  return true;
}
