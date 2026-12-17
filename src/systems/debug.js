const DEBUG_RESOURCES = ["wood", "stone", "coconut", "fiber", "driftwood", "liana", "crab_meat"];

export function grantDebugResources(inventory, amount = 10) {
  if (!inventory || typeof inventory !== "object" ||
      !Number.isSafeInteger(amount) || amount < 1 || amount > 1000) return false;
  for (const id of DEBUG_RESOURCES) {
    if (!Number.isSafeInteger(inventory[id]) || inventory[id] < 0 ||
        inventory[id] + amount > Number.MAX_SAFE_INTEGER) return false;
  }
  for (const id of DEBUG_RESOURCES) inventory[id] += amount;
  return true;
}

export function toggleDebugTime(state) {
  if (!state || !Number.isFinite(state.worldTime) || state.worldTime < 0) return false;
  const dayStart = Math.floor(state.worldTime / 1200) * 1200;
  state.worldTime = dayStart + (state.worldTime - dayStart < 600 ? 900 : 300);
  return true;
}

export function healDebugPlayer(player) {
  if (!player || typeof player !== "object") return false;
  player.health = 100;
  player.hunger = 100;
  player.thirst = 100;
  player.temperature = 75;
  return true;
}

export function teleportDebugPlayerToSpawn(state) {
  if (!state?.island?.tiles?.length || !state.player) return false;
  const center = (state.island.size - 1) / 2;
  let destination = null;
  let bestDistance = Infinity;
  for (const tile of state.island.tiles) {
    const distance = (tile.x - center) ** 2 + (tile.y - center) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      destination = tile;
    }
  }
  if (!destination) return false;
  state.player.x = destination.x;
  state.player.y = destination.y;
  state.player.facing = { x: 0, y: 1 };
  return true;
}
