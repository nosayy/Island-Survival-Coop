import { createIslandQuery } from "../world/island-query";

export const BUILDABLE_OBJECTS = Object.freeze({
  starterShelter: Object.freeze({
    id: "starter-shelter",
    footprintRadius: 0.42,
    placementRange: 2.25,
  }),
});

const PLACEMENT_OFFSETS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];

function isValidPosition(position) {
  return (
    position &&
    Number.isFinite(position.x) &&
    Number.isFinite(position.y)
  );
}

/** Places a crafted shelter on nearby passable ground without overlapping another object. */
export function placeBuildableObject(
  placedObjects,
  island,
  playerPosition,
  objectId = BUILDABLE_OBJECTS.starterShelter.id,
) {
  const definition = Object.values(BUILDABLE_OBJECTS).find((entry) => entry.id === objectId);
  if (!definition) return { placed: false, reason: "unknown-object", placedObjects };
  if (!Array.isArray(placedObjects) || !isValidPosition(playerPosition)) {
    return { placed: false, reason: "invalid-placement", placedObjects };
  }

  const query = createIslandQuery(island);
  const candidates = PLACEMENT_OFFSETS.map(([x, y]) => ({
    x: Math.round(playerPosition.x) + x,
    y: Math.round(playerPosition.y) + y,
  })).filter((position) => {
    const distance = Math.hypot(position.x - playerPosition.x, position.y - playerPosition.y);
    if (distance > definition.placementRange || distance < 0.65) return false;
    if (!query.isPassableAt(position.x, position.y)) return false;
    return !placedObjects.some(
      (entry) =>
        Math.hypot(entry.position.x - position.x, entry.position.y - position.y) <
        definition.footprintRadius * 2 + 0.2,
    );
  });

  candidates.sort((a, b) => {
    const distanceA = Math.hypot(a.x - playerPosition.x, a.y - playerPosition.y);
    const distanceB = Math.hypot(b.x - playerPosition.x, b.y - playerPosition.y);
    return distanceA - distanceB || a.y - b.y || a.x - b.x;
  });

  const position = candidates[0];
  if (!position) return { placed: false, reason: "no-valid-ground", placedObjects };
  const object = {
    id: `starter-shelter-${placedObjects.length + 1}`,
    typeId: definition.id,
    position,
  };
  return { placed: true, reason: null, object, placedObjects: [...placedObjects, object] };
}

/** Checks whether a player position overlaps a placed buildable object. */
export function overlapsBuildableObject(position, objects, radius = 0.2) {
  if (!isValidPosition(position) || !Array.isArray(objects)) return false;
  return objects.some((object) => {
    const definition = Object.values(BUILDABLE_OBJECTS).find(
      (entry) => entry.id === object.typeId,
    );
    return (
      definition &&
      Math.hypot(position.x - object.position.x, position.y - object.position.y) <
        definition.footprintRadius + radius
    );
  });
}
