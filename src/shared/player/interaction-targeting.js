import { createIslandQuery } from "../world/island-query";

const LINE_OF_SIGHT_STEP = 0.1;

/**
 * Selects the closest enabled interaction candidate within reach and line of sight.
 * Candidates are plain data objects: { id, position: { x, y }, enabled? }.
 */
export function selectInteractionTarget(
  player,
  candidates,
  island,
  { maxDistance = 1.5 } = {},
) {
  if (
    !player?.position ||
    !Number.isFinite(player.position.x) ||
    !Number.isFinite(player.position.y)
  ) {
    throw new TypeError("Player position must contain finite coordinates.");
  }
  if (!Array.isArray(candidates)) {
    throw new TypeError("Interaction candidates must be an array.");
  }
  if (!Number.isFinite(maxDistance) || maxDistance < 0) {
    throw new RangeError("Maximum interaction distance must be a non-negative number.");
  }

  const query = createIslandQuery(island);
  const origin = player.position;
  if (!query.isPassableAt(Math.round(origin.x), Math.round(origin.y))) {
    return null;
  }

  const eligible = candidates
    .filter(
      (candidate) =>
        candidate &&
        typeof candidate.id === "string" &&
        candidate.id.trim() &&
        candidate.enabled !== false &&
        Number.isFinite(candidate.position?.x) &&
        Number.isFinite(candidate.position?.y),
    )
    .map((candidate) => ({
      candidate,
      distance: Math.hypot(
        candidate.position.x - origin.x,
        candidate.position.y - origin.y,
      ),
    }))
    .filter(
      ({ candidate, distance }) =>
        distance <= maxDistance &&
        query.isPassableAt(
          Math.round(candidate.position.x),
          Math.round(candidate.position.y),
        ) &&
        hasLineOfSight(origin, candidate.position, query, distance),
    )
    .sort(
      (first, second) =>
        first.distance - second.distance ||
        first.candidate.id.localeCompare(second.candidate.id),
    );

  return eligible[0]?.candidate ?? null;
}

function hasLineOfSight(origin, target, query, distance) {
  const steps = Math.max(1, Math.ceil(distance / LINE_OF_SIGHT_STEP));
  for (let index = 1; index < steps; index += 1) {
    const progress = index / steps;
    const x = origin.x + (target.x - origin.x) * progress;
    const y = origin.y + (target.y - origin.y) * progress;
    if (!query.isPassableAt(Math.round(x), Math.round(y))) {
      return false;
    }
  }
  return true;
}
