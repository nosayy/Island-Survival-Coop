import { addItem, removeItem } from "./inventory.js";

export const CAMPFIRE_WARMTH_RADIUS = 5.5;
export const CAMPFIRE_MAX_WARMTH = 22;
export const CAMPFIRE_MAX_FUEL_SECONDS = 600;
export const CAMPFIRE_COOK_SECONDS = 24;

export const CAMPFIRE_FUEL = Object.freeze({
  wood: 180,
  driftwood: 120
});

function isPlacedCampfire(state, fire) {
  return Boolean(fire && fire.type === "campfire" &&
    Array.isArray(state?.placedObjects) && state.placedObjects.includes(fire));
}

export function findNearbyCampfire(state, range = 1.55) {
  if (!Array.isArray(state?.placedObjects) || !state?.player ||
      !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) ||
      !Number.isFinite(range) || range <= 0) return null;
  let nearest = null;
  let nearestDistance = range;
  for (const fire of state.placedObjects) {
    if (fire?.type !== "campfire" || !Number.isFinite(fire.x) || !Number.isFinite(fire.y)) continue;
    const distance = Math.hypot(fire.x - state.player.x, fire.y - state.player.y);
    if (distance <= nearestDistance) {
      nearest = fire;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function addCampfireFuel(state, fire, fuelId) {
  if (!state?.inventory || !isPlacedCampfire(state, fire)) return { ok: false, reason: "invalid_fire" };
  const seconds = CAMPFIRE_FUEL[fuelId];
  if (!seconds) return { ok: false, reason: "invalid_fuel" };
  const current = Number.isFinite(fire.fuelSeconds) ? Math.max(0, fire.fuelSeconds) : 0;
  if (current >= CAMPFIRE_MAX_FUEL_SECONDS) return { ok: false, reason: "fuel_full" };
  if (current + seconds > CAMPFIRE_MAX_FUEL_SECONDS) return { ok: false, reason: "fuel_capacity" };
  if (!removeItem(state.inventory, fuelId, 1)) return { ok: false, reason: "missing_fuel" };
  fire.fuelSeconds = current + seconds;
  return { ok: true, fuelSeconds: fire.fuelSeconds, addedSeconds: fire.fuelSeconds - current };
}

export function lightCampfire(state, fire) {
  if (!isPlacedCampfire(state, fire)) return { ok: false, reason: "invalid_fire" };
  if (fire.lit === true && Number.isFinite(fire.fuelSeconds) && fire.fuelSeconds > 0) {
    return { ok: false, reason: "already_lit" };
  }
  const fuelSeconds = Number.isFinite(fire.fuelSeconds) ? Math.max(0, fire.fuelSeconds) : 0;
  if (fuelSeconds <= 0) return { ok: false, reason: "no_fuel" };
  fire.fuelSeconds = Math.min(CAMPFIRE_MAX_FUEL_SECONDS, fuelSeconds);
  fire.lit = true;
  return { ok: true, fuelSeconds: fire.fuelSeconds };
}

export function extinguishCampfire(state, fire) {
  if (!isPlacedCampfire(state, fire)) return { ok: false, reason: "invalid_fire" };
  if (fire.lit !== true) return { ok: false, reason: "not_lit" };
  fire.lit = false;
  return { ok: true, fuelSeconds: Number.isFinite(fire.fuelSeconds) ? Math.max(0, fire.fuelSeconds) : 0 };
}

export function startCampfireCooking(state, fire) {
  if (!state?.inventory || !isPlacedCampfire(state, fire)) return { ok: false, reason: "invalid_fire" };
  if (fire.lit !== true || !(Number.isFinite(fire.fuelSeconds) && fire.fuelSeconds > 0)) {
    return { ok: false, reason: "fire_not_lit" };
  }
  if (fire.cookingState === "cooking" || fire.cookingState === "ready") {
    return { ok: false, reason: "already_cooking" };
  }
  if (!removeItem(state.inventory, "crab_meat", 1)) return { ok: false, reason: "missing_food" };
  fire.cookingState = "cooking";
  fire.cookingItem = "crab_meat";
  fire.cookingRemainingSeconds = CAMPFIRE_COOK_SECONDS;
  return { ok: true, remainingSeconds: CAMPFIRE_COOK_SECONDS };
}

export function collectCampfireCooking(state, fire) {
  if (!state?.inventory || !isPlacedCampfire(state, fire)) return { ok: false, reason: "invalid_fire" };
  if (fire.cookingState !== "ready" || fire.cookingItem !== "crab_meat") {
    return { ok: false, reason: "not_ready" };
  }
  if (!addItem(state.inventory, "cooked_crab_meat", 1)) {
    return { ok: false, reason: "inventory_full" };
  }
  delete fire.cookingState;
  delete fire.cookingItem;
  delete fire.cookingRemainingSeconds;
  return { ok: true, item: "cooked_crab_meat" };
}

export function updateCampfires(state, dt) {
  if (!Array.isArray(state?.placedObjects) || !Number.isFinite(dt) || dt <= 0) {
    return { changed: false, extinguished: 0 };
  }
  const elapsed = dt;
  let changed = false;
  let extinguished = 0;
  for (const fire of state.placedObjects) {
    if (fire?.type !== "campfire" || fire.lit !== true) continue;
    const fuel = Number.isFinite(fire.fuelSeconds) ? Math.max(0, fire.fuelSeconds) : 0;
    if (fuel <= 0) {
      fire.fuelSeconds = 0;
      fire.lit = false;
      changed = true;
      extinguished += 1;
      continue;
    }
    const burnSeconds = Math.min(elapsed, fuel);
    fire.fuelSeconds = Math.max(0, fuel - burnSeconds);
    if (fire.cookingState === "cooking" && fire.cookingItem === "crab_meat") {
      const remaining = Number.isFinite(fire.cookingRemainingSeconds)
        ? Math.max(0, fire.cookingRemainingSeconds) : CAMPFIRE_COOK_SECONDS;
      fire.cookingRemainingSeconds = Math.max(0, remaining - burnSeconds);
      if (fire.cookingRemainingSeconds <= 0) fire.cookingState = "ready";
    }
    changed = true;
    if (fire.fuelSeconds <= 0) {
      fire.lit = false;
      extinguished += 1;
    }
  }
  return { changed, extinguished };
}

export function getCampfireWarmth(player, placedObjects) {
  if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
      !Array.isArray(placedObjects)) return 0;

  let warmth = 0;
  for (const object of placedObjects) {
    if (object?.type !== "campfire" || object.lit !== true ||
        !Number.isFinite(object.fuelSeconds) || object.fuelSeconds <= 0 ||
        !Number.isFinite(object.x) || !Number.isFinite(object.y)) continue;
    const distance = Math.hypot(player.x - object.x, player.y - object.y);
    const influence = Math.max(0, 1 - distance / CAMPFIRE_WARMTH_RADIUS);
    warmth = Math.max(warmth, influence);
    if (warmth >= 1) return 1;
  }
  return warmth;
}
