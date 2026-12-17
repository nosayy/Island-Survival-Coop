const hash = (x, y, seed) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};

const tileKey = (x, y) => `${x},${y}`;

export function createIsland(seed = 1847, size = 38) {
  const tiles = [];
  const resources = [];
  const landKeys = new Set();
  const center = (size - 1) / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - center) / (size * .48);
      const dy = (y - center) / (size * .43);
      const noise = (hash(x, y, seed) - .5) * .19;
      const edge = dx * dx + dy * dy + noise;
      if (edge > .88) continue;

      const beach = edge > .57;
      const roll = hash(x + 97, y - 41, seed);
      const type = beach ? "sand" : roll > .88 ? "rock" : "grass";
      tiles.push({ x, y, type });
      landKeys.add(tileKey(x, y));

      if (beach && roll > .91) {
        resources.push({ id: resources.length, x, y, type: roll > .99 ? "coconut" : roll > .96 ? "driftwood" : "wood", amount: 1 });
      } else if (!beach && roll > .94 && roll <= .965) {
        resources.push({ id: resources.length, x, y, type: "wood", amount: 2, requiresTool: "stone_axe" });
      } else if (!beach && roll > .965) {
        resources.push({ id: resources.length, x, y, type: "stone", amount: 1 });
      } else if (!beach && roll < .018) {
        resources.push({ id: resources.length, x, y, type: "liana", amount: 1 });
      } else if (!beach && roll < .04) {
        resources.push({ id: resources.length, x, y, type: "fiber", amount: 1 });
      }
    }
  }

  // Guarantee a small, visible starter supply close to the fixed player spawn.
  // This prevents the opening axe recipe from depending on a long shoreline search.
  const spawnX = Math.floor((size - 1) / 2);
  const spawnY = Math.floor((size - 1) / 2);
  const occupiedResourceTiles = new Set(resources.map((resource) => tileKey(resource.x, resource.y)));
  const starterWoodSites = tiles
    .filter((tile) => tile.type === "grass")
    .filter((tile) => {
      const distance = Math.hypot(tile.x - spawnX, tile.y - spawnY);
      return distance >= 2 && distance <= 4.5 &&
        !occupiedResourceTiles.has(tileKey(tile.x, tile.y));
    })
    .sort((a, b) =>
      hash(a.x + 211, a.y - 73, seed) - hash(b.x + 211, b.y - 73, seed) ||
      a.y - b.y || a.x - b.x
    );
  for (const tile of starterWoodSites.slice(0, 3)) {
    resources.push({
      id: resources.length, x: tile.x, y: tile.y,
      type: "wood", amount: 1, starterSupply: true
    });
  }

  for (const tile of starterWoodSites.slice(0, 3)) {
    occupiedResourceTiles.add(tileKey(tile.x, tile.y));
  }

  // Guarantee the distinct materials needed for the first 2x2 raft.
  // Driftwood is placed on the beach; lianas and fiber remain on nearby land.
  const starterDriftwoodSites = tiles
    .filter((tile) => tile.type === "sand")
    .filter((tile) => !occupiedResourceTiles.has(tileKey(tile.x, tile.y)))
    .sort((a, b) =>
      hash(a.x + 307, a.y - 131, seed) - hash(b.x + 307, b.y - 131, seed) ||
      a.y - b.y || a.x - b.x
    );
  for (const tile of starterDriftwoodSites.slice(0, 5)) {
    resources.push({
      id: resources.length, x: tile.x, y: tile.y,
      type: "driftwood", amount: 1, starterSupply: true
    });
    occupiedResourceTiles.add(tileKey(tile.x, tile.y));
  }

  const starterPlantSites = tiles
    .filter((tile) => tile.type === "grass")
    .filter((tile) => {
      const distance = Math.hypot(tile.x - spawnX, tile.y - spawnY);
      return distance >= 4.5 && distance <= 9 &&
        !occupiedResourceTiles.has(tileKey(tile.x, tile.y));
    })
    .sort((a, b) =>
      hash(a.x - 263, a.y + 197, seed) - hash(b.x - 263, b.y + 197, seed) ||
      a.y - b.y || a.x - b.x
    );
  for (const tile of starterPlantSites.slice(0, 3)) {
    resources.push({
      id: resources.length, x: tile.x, y: tile.y,
      type: "liana", amount: 1, starterSupply: true
    });
    occupiedResourceTiles.add(tileKey(tile.x, tile.y));
  }
  for (const tile of starterPlantSites.slice(3, 7)) {
    resources.push({
      id: resources.length, x: tile.x, y: tile.y,
      type: "fiber", amount: 1, starterSupply: true
    });
    occupiedResourceTiles.add(tileKey(tile.x, tile.y));
  }
  const starterStoneSites = tiles
    .filter((tile) => tile.type === "rock")
    .filter((tile) => {
      const distance = Math.hypot(tile.x - spawnX, tile.y - spawnY);
      return distance >= 2 && distance <= 6 &&
        !occupiedResourceTiles.has(tileKey(tile.x, tile.y));
    })
    .sort((a, b) =>
      hash(a.x - 157, a.y + 89, seed) - hash(b.x - 157, b.y + 89, seed) ||
      a.y - b.y || a.x - b.x
    );
  for (const tile of starterStoneSites.slice(0, 2)) {
    resources.push({
      id: resources.length, x: tile.x, y: tile.y,
      type: "stone", amount: 1, starterSupply: true
    });
  }

  const shorelineTiles = tiles.filter((tile) =>
    tile.type === "sand" &&
    [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) =>
      !landKeys.has(tileKey(tile.x + dx, tile.y + dy))
    )
  );
  const wreckSite = shorelineTiles
    .filter((tile) => Math.hypot(tile.x - center, tile.y - center) >= 7)
    .sort((a, b) =>
      Math.hypot(b.x - center, b.y - center) - Math.hypot(a.x - center, a.y - center) ||
      a.y - b.y || a.x - b.x
    )[0];
  const landmarks = wreckSite
    ? [{ id: "wreck-1", type: "wreck", x: wreckSite.x, y: wreckSite.y, name: "Vrak na pobreží" }]
    : [];
  const lookoutSite = tiles
    .filter((tile) => tile.type === "rock" && Math.hypot(tile.x - center, tile.y - center) >= 3)
    .filter((tile) => !wreckSite || Math.hypot(tile.x - wreckSite.x, tile.y - wreckSite.y) >= 5)
    .sort((a, b) =>
      Math.abs(Math.hypot(a.x - center, a.y - center) - 5) -
      Math.abs(Math.hypot(b.x - center, b.y - center) - 5) ||
      a.y - b.y || a.x - b.x
    )[0] || tiles
      .filter((tile) => tile.type === "grass" && Math.hypot(tile.x - center, tile.y - center) >= 3)
      .sort((a, b) => a.y - b.y || a.x - b.x)[0];
  if (lookoutSite) {
    landmarks.push({
      id: "lookout-1", type: "lookout", x: lookoutSite.x, y: lookoutSite.y,
      name: "Vyhliadka na útesoch"
    });
  }

  const campSite = tiles
    .filter((tile) => tile.type === "grass" && Math.hypot(tile.x - center, tile.y - center) >= 5)
    .filter((tile) => landmarks.every((point) => Math.hypot(tile.x - point.x, tile.y - point.y) >= 5))
    .sort((a, b) =>
      Math.abs(Math.hypot(a.x - center, a.y - center) - 6) -
      Math.abs(Math.hypot(b.x - center, b.y - center) - 6) ||
      a.y - b.y || a.x - b.x
    )[0];
  if (campSite) {
    landmarks.push({
      id: "camp-1", type: "camp", x: campSite.x, y: campSite.y,
      name: "Opustený tábor"
    });
  }

  const cacheSite = tiles
    .filter((tile) => tile.type === "grass" && Math.hypot(tile.x - center, tile.y - center) >= 4)
    .filter((tile) => landmarks.every((point) => Math.hypot(tile.x - point.x, tile.y - point.y) >= 4))
    .sort((a, b) =>
      Math.abs(Math.hypot(a.x - center, a.y - center) - 7) -
      Math.abs(Math.hypot(b.x - center, b.y - center) - 7) ||
      a.y - b.y || a.x - b.x
    )[0];
  if (cacheSite) {
    landmarks.push({
      id: "cache-1", type: "cache", x: cacheSite.x, y: cacheSite.y,
      name: "Zakopaná skrýša", requiresDiscovery: "lookout-1"
    });
  }

  const separatedSite = (type, minRadius, targetRadius, minLandmarkDistance = 4) => tiles
    .filter((tile) => tile.type === type && Math.hypot(tile.x - center, tile.y - center) >= minRadius)
    .filter((tile) => landmarks.every((point) => Math.hypot(tile.x - point.x, tile.y - point.y) >= minLandmarkDistance))
    .sort((a, b) =>
      Math.abs(Math.hypot(a.x - center, a.y - center) - targetRadius) -
      Math.abs(Math.hypot(b.x - center, b.y - center) - targetRadius) ||
      a.y - b.y || a.x - b.x
    )[0];
  const caveSite = separatedSite("rock", 4, 8) || separatedSite("grass", 4, 8);
  if (caveSite) landmarks.push({ id: "cave-1", type: "cave", x: caveSite.x, y: caveSite.y, name: "Vchod do jaskyne" });
  const bottleSite = separatedSite("sand", 4, 9);
  if (bottleSite) landmarks.push({ id: "map-1", type: "map_bottle", x: bottleSite.x, y: bottleSite.y, name: "Fľaša s mapou" });
  const suitcaseSite = separatedSite("grass", 4, 9);
  if (suitcaseSite) landmarks.push({ id: "suitcase-1", type: "suitcase", x: suitcaseSite.x, y: suitcaseSite.y, name: "Zabudnutý kufor" });

  return { seed, size, tiles, resources, landKeys, landmarks };
}

export function isLand(island, x, y) {
  return island.landKeys.has(tileKey(Math.round(x), Math.round(y)));
}

// Resolve each axis separately so a blocked diagonal step can slide along the coast.
export function resolveLandMovement(island, x, y, dx, dy) {
  let nextX = x;
  let nextY = y;

  if (dx !== 0 && isLand(island, x + dx, y)) {
    nextX = x + dx;
  }
  if (dy !== 0 && isLand(island, nextX, y + dy)) {
    nextY = y + dy;
  }

  return { x: nextX, y: nextY };
}
