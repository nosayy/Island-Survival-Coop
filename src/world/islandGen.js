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
        resources.push({ id: resources.length, x, y, type: roll > .97 ? "coconut" : "wood", amount: 1 });
      } else if (!beach && roll > .965) {
        resources.push({ id: resources.length, x, y, type: "stone", amount: 1 });
      } else if (!beach && roll < .025) {
        resources.push({ id: resources.length, x, y, type: "fiber", amount: 1 });
      }
    }
  }

  return { seed, size, tiles, resources, landKeys };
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
