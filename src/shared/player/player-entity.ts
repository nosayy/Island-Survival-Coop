import type { Point2D } from "../math";
import type { IslandDefinition } from "../world/island";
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
] as const;

export type PlayerDirection = (typeof PLAYER_DIRECTIONS)[number];
export type PlayerMotionState = "idle";

export type PlayerEntity = Readonly<{
  id: string;
  islandId: string;
  position: Point2D;
  direction: PlayerDirection;
  /** World-grid units travelled per second. */
  velocity: Point2D;
  motionState: PlayerMotionState;
}>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFinitePoint(value: unknown): value is Point2D {
  return (
    isRecord(value) &&
    typeof value.x === "number" &&
    Number.isFinite(value.x) &&
    typeof value.y === "number" &&
    Number.isFinite(value.y)
  );
}

/** Selects a deterministic passable spawn near the island centre. */
function findDefaultSpawn(island: IslandDefinition): Point2D {
  const centerX = (island.width - 1) / 2;
  const centerY = (island.height - 1) / 2;
  const candidates = island.cells
    .filter((cell) => cell.passable)
    .sort((first, second) => {
      const terrainPriority =
        Number(first.terrain !== "sand") - Number(second.terrain !== "sand");
      if (terrainPriority !== 0) return terrainPriority;

      const firstDistance =
        Math.abs(first.x - centerX) + Math.abs(first.y - centerY);
      const secondDistance =
        Math.abs(second.x - centerX) + Math.abs(second.y - centerY);
      return (
        firstDistance - secondDistance ||
        first.y - second.y ||
        first.x - second.x
      );
    });
  const spawn = candidates[0];

  if (!spawn) {
    throw new Error(
      `Island "${island.id}" has no passable cell for a player spawn.`,
    );
  }

  return { x: spawn.x, y: spawn.y };
}

/** Creates renderer-independent data at a safe island spawn. */
export function createPlayerEntity(
  id: string,
  island: IslandDefinition,
): PlayerEntity {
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

/** Validates the player entity against island data. */
export function validatePlayerEntity(
  entity: unknown,
  island: IslandDefinition,
): string[] {
  const errors: string[] = [];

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
    const cell = query.getCellAt(
      Math.round(entity.position.x),
      Math.round(entity.position.y),
    );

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

  if (entity.motionState !== "idle") {
    errors.push("Player motion state is invalid.");
  }

  return errors;
}

export function serializePlayerEntity(entity: PlayerEntity): string {
  return JSON.stringify(entity);
}

/** Parses saved data and rejects invalid or incompatible values. */
export function deserializePlayerEntity(
  serialized: string,
  island: IslandDefinition,
): PlayerEntity {
  let parsed: unknown;

  try {
    parsed = JSON.parse(serialized) as unknown;
  } catch {
    throw new Error("Player entity data is not valid JSON.");
  }

  const errors = validatePlayerEntity(parsed, island);

  if (errors.length > 0) {
    throw new Error(`Invalid player entity: ${errors.join(" ")}`);
  }

  return parsed as PlayerEntity;
}
