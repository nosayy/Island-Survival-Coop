export const CAMPFIRE_WARMTH_RADIUS = 5.5;
export const CAMPFIRE_MAX_WARMTH = 22;

export function getCampfireWarmth(player, placedObjects) {
  if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
      !Array.isArray(placedObjects)) return 0;

  let warmth = 0;
  for (const object of placedObjects) {
    if (object?.type !== "campfire" ||
        !Number.isFinite(object.x) || !Number.isFinite(object.y)) continue;
    const distance = Math.hypot(player.x - object.x, player.y - object.y);
    const influence = Math.max(0, 1 - distance / CAMPFIRE_WARMTH_RADIUS);
    warmth = Math.max(warmth, influence);
    if (warmth >= 1) return 1;
  }
  return warmth;
}

export function getCampfireLightStrength(worldTime) {
  if (!Number.isFinite(worldTime)) return 0;
  const cycle = ((worldTime % 1200) + 1200) % 1200;
  const night = cycle >= 600 ? 1 : 0;
  if (!night) return 0;
  return Math.min(1, Math.max(0, (cycle - 600) / 45, 0.18));
}
