import { createIslandQuery } from "../world/island-query";
export const PLAYER_DIRECTIONS = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isFinitePoint(value) {
  return (
    isRecord(value) &&
    typeof value.x === "number" &&
    Number.isFinite(value.x) &&
    typeof value.y === "number" &&
    Number.isFinite(value.y)
  );
}
/** Picks a reproducible passable spawn, preferring sand near the island centre. */
function findDefaultSpawn(island) {
  const centerX = (island.width - 1) / 2;
  const centerY = (island.height - 1) / 2;
  const candidates = island.cells
    .filter((cell) => cell.passable)
    .sort((first, second) => {
      const terrainPriority = Number(first.terrain !== "sand") - Number(second.terrain !== "sand");
      if (terrainPriority !== 0) return terrainPriority;
      const firstDistance = Math.abs(first.x - centerX) + Math.abs(first.y - centerY);
      const secondDistance = Math.abs(second.x - centerX) + Math.abs(second.y - centerY);
      return firstDistance - secondDistance || first.y - second.y || first.x - second.x;
    });
  const spawn = candidates[0];
  if (!spawn) {
    throw new Error(`Island "${island.id}" has no passable cell for a player spawn.`);
  }
  return { x: spawn.x, y: spawn.y };
}
/** Creates renderer-independent player data at a deterministic safe island spawn. */
export function createPlayerEntity(id, island) {
  if (!id.trim()) {
    throw new Error("Player id must not be empty.");
  }
  return {
    id,
    islandId: island.id,
    position: findDefaultSpawn(island),
    direction: "south",
    velocity: { x: 0, y: 0 },
    motionState: "idle",
  };
}
/** Returns all structural and world-position problems found in a player entity. */
export function validatePlayerEntity(entity, island) {
  const errors = [];
  if (!isRecord(entity)) {
    return ["Player entity must be an object."];
  }
  if (typeof entity.id !== "string" || !entity.id.trim()) {
    errors.push("Player id must not be empty.");
  }
  if (entity.islandId !== island.id) {
    errors.push("Player island id does not match the current island.");
  }
  if (!isFinitePoint(entity.position)) {
    errors.push("Player position must contain finite x and y coordinates.");
  } else {
    const query = createIslandQuery(island);
    const cell = query.getCellAt(Math.round(entity.position.x), Math.round(entity.position.y));
    if (!cell?.passable) {
      errors.push("Player position must be on passable island terrain.");
    }
  }
  if (
    typeof entity.direction !== "string" ||
    !PLAYER_DIRECTIONS.some((direction) => direction === entity.direction)
  ) {
    errors.push("Player direction is invalid.");
  }
  if (!isFinitePoint(entity.velocity)) {
    errors.push("Player velocity must contain finite x and y coordinates.");
  } else if (
    entity.motionState === "idle" &&
    (entity.velocity.x !== 0 || entity.velocity.y !== 0)
  ) {
    errors.push("An idle player must have zero velocity.");
  }
  if (entity.motionState !== "idle" && entity.motionState !== "walking") {
    errors.push("Player motion state is invalid.");
  }
  if (
    entity.motionState === "walking" &&
    isFinitePoint(entity.velocity) &&
    entity.velocity.x === 0 &&
    entity.velocity.y === 0
  ) {
    errors.push("A walking player must have non-zero velocity.");
  }
  return errors;
}
export function serializePlayerEntity(entity) {
  return JSON.stringify(entity);
}
/** Parses saved player data and rejects malformed or world-incompatible values. */
export function deserializePlayerEntity(serialized, island) {
  let parsed;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Player entity data is not valid JSON.");
  }
  const errors = validatePlayerEntity(parsed, island);
  if (errors.length > 0) {
    throw new Error(`Invalid player entity: ${errors.join(" ")}`);
  }
  return parsed;
}
