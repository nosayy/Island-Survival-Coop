import { addItem, removeItem } from "./inventory.js";

const TRAP_RANGE = 1.55;
const CATCH_SECONDS = 90;

export function findNearbyCrabTrap(state, range = TRAP_RANGE) {
  if (!Array.isArray(state?.placedObjects) || !state?.player ||
      !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) ||
      !Number.isFinite(range) || range <= 0) return null;
  let nearest = null;
  let nearestDistance = range;
  for (const trap of state.placedObjects) {
    if (trap?.type !== "crab_trap" || !Number.isFinite(trap.x) || !Number.isFinite(trap.y)) continue;
    const distance = Math.hypot(trap.x - state.player.x, trap.y - state.player.y);
    if (distance <= nearestDistance) {
      nearest = trap;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function baitCrabTrap(state, trap) {
  if (!state?.inventory || !trap || trap.type !== "crab_trap" ||
      !state.placedObjects?.includes(trap)) return { ok: false, reason: "invalid_trap" };
  if (Number.isFinite(trap.readyAt)) return { ok: false, reason: "already_baited" };
  if (!removeItem(state.inventory, "coconut", 1)) return { ok: false, reason: "no_bait" };
  const now = Number.isFinite(state.worldTime) ? Math.max(0, state.worldTime) : 0;
  trap.baitedAt = now;
  trap.readyAt = now + CATCH_SECONDS;
  return { ok: true, readyAt: trap.readyAt };
}

export function collectCrabTrap(state, trap) {
  if (!state?.inventory || !trap || trap.type !== "crab_trap" ||
      !state.placedObjects?.includes(trap)) return { ok: false, reason: "invalid_trap" };
  if (!Number.isFinite(trap.readyAt)) return { ok: false, reason: "not_baited" };
  if (!Number.isFinite(state.worldTime) || state.worldTime < trap.readyAt) {
    return { ok: false, reason: "not_ready", remaining: Math.max(0, trap.readyAt - (state.worldTime || 0)) };
  }
  if (!addItem(state.inventory, "crab_meat", 1)) return { ok: false, reason: "inventory_full" };
  delete trap.baitedAt;
  delete trap.readyAt;
  return { ok: true, item: "crab_meat" };
}

export function interactWithCrabTrap(state, trap) {
  return Number.isFinite(trap?.readyAt) ? collectCrabTrap(state, trap) : baitCrabTrap(state, trap);
}
