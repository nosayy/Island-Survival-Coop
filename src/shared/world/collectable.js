import { createIslandQuery } from "./island-query";

const STARTER_COLLECTABLES = [
  {
    id: "driftwood-01",
    itemId: "driftwood",
    amount: 1,
    position: { x: 12, y: 4 },
  },
];

/** Creates the hand-authored starter resources on valid passable terrain. */
export function createStarterCollectables(island) {
  const query = createIslandQuery(island);
  return STARTER_COLLECTABLES.flatMap((source) => {
    if (!query.isPassableAt(source.position.x, source.position.y)) {
      return [];
    }
    return [
      {
        id: source.id,
        itemId: source.itemId,
        amount: source.amount,
        position: { ...source.position },
        collected: false,
      },
    ];
  });
}

/** Collects one available resource and returns immutable world state. */
export function collectResource(collectables, collectableId) {
  if (!Array.isArray(collectables)) {
    throw new TypeError("Collectables must be an array.");
  }
  if (typeof collectableId !== "string" || !collectableId.trim()) {
    throw new TypeError("Collectable id must be a non-empty string.");
  }

  let collected = false;
  const nextCollectables = collectables.map((collectable) => {
    if (collectable.id !== collectableId || collectable.collected) {
      return collectable;
    }
    collected = true;
    return { ...collectable, collected: true };
  });

  if (!collected) {
    return { collected: false, collectables, item: null };
  }

  const source = collectables.find((entry) => entry.id === collectableId);
  return {
    collected: true,
    collectables: nextCollectables,
    item: { itemId: source.itemId, amount: source.amount },
  };
}
