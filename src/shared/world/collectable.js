import { createIslandQuery } from "./island-query";

const DROP_SEARCH_RADIUS = 2;

const STARTER_COLLECTABLES = [
  {
    id: "driftwood-01",
    itemId: "driftwood",
    amount: 1,
    position: { x: 12, y: 4 },
  },
  {
    id: "driftwood-02",
    itemId: "driftwood",
    amount: 1,
    position: { x: 6, y: 4 },
  },
  {
    id: "driftwood-03",
    itemId: "driftwood",
    amount: 1,
    position: { x: 16, y: 4 },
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

/** Creates a dropped resource on the nearest free, passable tile near a player. */
export function dropResource(collectables, island, position, itemId, amount = 1) {
  if (!Array.isArray(collectables)) throw new TypeError("Collectables must be an array.");
  if (!island || !island.cells || !position) {
    throw new TypeError("Island and player position are required.");
  }
  if (
    !Number.isFinite(position.x) ||
    !Number.isFinite(position.y) ||
    typeof itemId !== "string" ||
    !itemId.trim() ||
    !Number.isInteger(amount) ||
    amount < 1
  ) {
    throw new TypeError("Dropped resource data is invalid.");
  }

  const query = createIslandQuery(island);
  const occupied = new Set(
    collectables
      .filter((entry) => !entry.collected)
      .map((entry) => `${entry.position.x},${entry.position.y}`),
  );
  const candidates = [];
  const centerX = Math.round(position.x);
  const centerY = Math.round(position.y);

  for (let y = centerY - DROP_SEARCH_RADIUS; y <= centerY + DROP_SEARCH_RADIUS; y += 1) {
    for (let x = centerX - DROP_SEARCH_RADIUS; x <= centerX + DROP_SEARCH_RADIUS; x += 1) {
      const distance = Math.hypot(x - position.x, y - position.y);
      const key = `${x},${y}`;
      if (
        distance < 0.5 ||
        distance > DROP_SEARCH_RADIUS + 0.5 ||
        !query.isPassableAt(x, y) ||
        occupied.has(key)
      )
        continue;
      candidates.push({ x, y, distance });
    }
  }

  candidates.sort(
    (first, second) => first.distance - second.distance || first.y - second.y || first.x - second.x,
  );
  const tile = candidates[0];
  if (!tile) return { dropped: false, collectables, collectable: null };

  const existingIds = new Set(collectables.map((entry) => entry.id));
  let sequence = 1;
  let id = `dropped-${itemId}-${String(sequence).padStart(2, "0")}`;
  while (existingIds.has(id)) {
    sequence += 1;
    id = `dropped-${itemId}-${String(sequence).padStart(2, "0")}`;
  }

  const collectable = {
    id,
    itemId,
    amount,
    position: { x: tile.x, y: tile.y },
    collected: false,
  };
  return { dropped: true, collectables: [...collectables, collectable], collectable };
}
