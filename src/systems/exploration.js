import { addItem, ITEM_DATA, weightOf } from "./inventory.js";

const DISCOVERY_RANGE = 3.5;
const INTERACTION_RANGE = 1.55;
const WRECK_REWARD = { wood: 2, fiber: 2, coconut: 1 };

export function discoverNearbyLandmarks(state, range = DISCOVERY_RANGE) {
  if (!state?.island || !Array.isArray(state.island.landmarks) ||
      !state.player || !(state.discoveredLandmarks instanceof Set) ||
      !Number.isFinite(range) || range <= 0) return [];
  const discovered = [];
  for (const landmark of state.island.landmarks) {
    if (!landmark || typeof landmark.id !== "string" ||
        !Number.isFinite(landmark.x) || !Number.isFinite(landmark.y) ||
        state.discoveredLandmarks.has(landmark.id)) continue;
    if (Math.hypot(landmark.x - state.player.x, landmark.y - state.player.y) <= range) {
      state.discoveredLandmarks.add(landmark.id);
      discovered.push(landmark);
    }
  }
  return discovered;
}

export function findNearbyLandmark(state, range = INTERACTION_RANGE) {
  if (!state?.island || !Array.isArray(state.island.landmarks) ||
      !state.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) ||
      !Number.isFinite(range) || range <= 0) return null;
  let nearest = null;
  let nearestDistance = range;
  for (const landmark of state.island.landmarks) {
    if (!landmark || landmark.type !== "wreck" ||
        !Number.isFinite(landmark.x) || !Number.isFinite(landmark.y)) continue;
    const distance = Math.hypot(landmark.x - state.player.x, landmark.y - state.player.y);
    if (distance <= nearestDistance) {
      nearest = landmark;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function searchWreck(state, landmark) {
  if (!state?.inventory || !state?.island?.landmarks?.includes(landmark) ||
      landmark.type !== "wreck" || !(state.lootedLandmarks instanceof Set)) {
    return { ok: false, reason: "invalid_landmark" };
  }
  if (state.lootedLandmarks.has(landmark.id)) return { ok: false, reason: "already_looted" };

  const rewardWeight = Object.entries(WRECK_REWARD).reduce(
    (total, [id, amount]) => total + ITEM_DATA[id].weight * amount, 0
  );
  if (weightOf(state.inventory) + rewardWeight > state.inventory.capacity) {
    return { ok: false, reason: "inventory_full" };
  }

  for (const [id, amount] of Object.entries(WRECK_REWARD)) {
    if (!addItem(state.inventory, id, amount)) return { ok: false, reason: "inventory_full" };
  }
  state.lootedLandmarks.add(landmark.id);
  return { ok: true, reward: { ...WRECK_REWARD } };
}
