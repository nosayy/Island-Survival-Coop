import { addItem, ITEM_DATA, weightOf } from "./inventory.js";

const DISCOVERY_RANGE = 3.5;
const INTERACTION_RANGE = 1.55;
const LANDMARK_REWARDS = {
  wreck: { wood: 2, fiber: 2, coconut: 1 },
  camp: { stone: 2, fiber: 3, coconut: 1 },
  cache: { stone_axe: 1, fiber: 2 },
  cave: { stone: 2, fiber: 2 },
  suitcase: { wood: 1, coconut: 2, fiber: 1 }
};

export function revealNearbyTiles(state, radius = 4.5) {
  if (!state?.island?.landKeys || !(state.island.landKeys instanceof Set) ||
      !(state.exploredTiles instanceof Set) || !state.player ||
      !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) ||
      !Number.isFinite(radius) || radius <= 0) return 0;
  const anchor = state.explorationAnchor;
  if (anchor && Math.hypot(state.player.x - anchor.x, state.player.y - anchor.y) < 0.35) return 0;
  state.explorationAnchor = { x: state.player.x, y: state.player.y };
  const minX = Math.floor(state.player.x - radius);
  const maxX = Math.ceil(state.player.x + radius);
  const minY = Math.floor(state.player.y - radius);
  const maxY = Math.ceil(state.player.y + radius);
  let revealed = 0;
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const key = x + "," + y;
      if (!state.island.landKeys.has(key) ||
          Math.hypot(x + 0.5 - state.player.x, y + 0.5 - state.player.y) > radius ||
          state.exploredTiles.has(key)) continue;
      state.exploredTiles.add(key);
      revealed += 1;
    }
  }
  return revealed;
}
export function discoverNearbyLandmarks(state, range = DISCOVERY_RANGE) {
  if (!state?.island || !Array.isArray(state.island.landmarks) ||
      !state.player || !(state.discoveredLandmarks instanceof Set) ||
      !Number.isFinite(range) || range <= 0) return [];
  const discovered = [];
  for (const landmark of state.island.landmarks) {
    if (!landmark || typeof landmark.id !== "string" ||
        !Number.isFinite(landmark.x) || !Number.isFinite(landmark.y) ||
        state.discoveredLandmarks.has(landmark.id) ||
        (landmark.requiresDiscovery && !state.discoveredLandmarks.has(landmark.requiresDiscovery))) continue;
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
  let nearestUnlooted = null;
  let nearestUnlootedDistance = range;
  for (const landmark of state.island.landmarks) {
    if (!landmark || !(Object.hasOwn(LANDMARK_REWARDS, landmark.type) || landmark.type === "map_bottle") ||
        !Number.isFinite(landmark.x) || !Number.isFinite(landmark.y) ||
        !state.discoveredLandmarks?.has(landmark.id) ||
        (landmark.requiresDiscovery && !state.discoveredLandmarks.has(landmark.requiresDiscovery))) continue;
    const distance = Math.hypot(landmark.x - state.player.x, landmark.y - state.player.y);
    if (distance <= nearestDistance) {
      nearest = landmark;
      nearestDistance = distance;
    }
    if (!state.lootedLandmarks?.has(landmark.id) && distance <= nearestUnlootedDistance) {
      nearestUnlooted = landmark;
      nearestUnlootedDistance = distance;
    }
  }
  // Prefer available loot so a nearby completed landmark cannot mask another interaction.
  // Keep the nearest completed landmark as a fallback for the existing "already explored" feedback.
  return nearestUnlooted || nearest;
}

export function searchLandmark(state, landmark) {
  if (!state?.island?.landmarks?.includes(landmark) ||
      typeof landmark?.id !== "string" ||
      !(state.lootedLandmarks instanceof Set)) return { ok: false, reason: "invalid_landmark" };
  if (state.lootedLandmarks.has(landmark.id)) return { ok: false, reason: "already_looted" };
  if (landmark.type === "map_bottle") {
    state.mapClue = true;
    state.lootedLandmarks.add(landmark.id);
    return { ok: true, reward: {}, mapClue: true };
  }
  const reward = LANDMARK_REWARDS[landmark.type];
  if (!state?.inventory || !reward) return { ok: false, reason: "invalid_landmark" };

  const rewardWeight = Object.entries(reward).reduce(
    (total, [id, amount]) => total + ITEM_DATA[id].weight * amount, 0
  );
  if (weightOf(state.inventory) + rewardWeight > state.inventory.capacity) {
    return { ok: false, reason: "inventory_full" };
  }

  for (const [id, amount] of Object.entries(reward)) {
    if (!addItem(state.inventory, id, amount)) return { ok: false, reason: "inventory_full" };
  }
  state.lootedLandmarks.add(landmark.id);
  return { ok: true, reward: { ...reward } };
}

export function searchWreck(state, landmark) {
  if (landmark?.type !== "wreck") return { ok: false, reason: "invalid_landmark" };
  return searchLandmark(state, landmark);
}
