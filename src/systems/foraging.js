import { addItem, removeItem } from "./inventory.js";

export function findNearbyResource(resources, collected, player, range = 1.55) {
  if (!Array.isArray(resources) || !(collected instanceof Set) ||
      !player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
      !Number.isFinite(range) || range <= 0) return null;
  let nearest = null;
  let nearestDistance = range;
  for (const resource of resources) {
    if (!resource || collected.has(resource.id) ||
        !Number.isFinite(resource.x) || !Number.isFinite(resource.y)) continue;
    const distance = Math.hypot(resource.x - player.x, resource.y - player.y);
    if (distance < nearestDistance) {
      nearest = resource;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function collectNearbyResource(state, range = 1.55) {
  if (!state || !state.island || !state.inventory ||
      !(state.collected instanceof Set) || !state.player) {
    return { ok: false, reason: "invalid_state" };
  }
  const resource = findNearbyResource(state.island.resources, state.collected, state.player, range);
  if (!resource) return { ok: false, reason: "none_nearby" };
  if (resource.requiresTool && (state.inventory[resource.requiresTool] ?? 0) < 1) {
    return { ok: false, reason: "tool_required", requiredTool: resource.requiresTool, resource };
  }
  const amount = resource.amount ?? 1;
  if (!addItem(state.inventory, resource.type, amount)) {
    return { ok: false, reason: "inventory_rejected", resource };
  }
  state.collected.add(resource.id);
  return { ok: true, resource, amount };
}

export function listNearbyItems(state, range = 3.5) {
  if (!state?.island || !state.player || !state.inventory ||
      !(state.collected instanceof Set) || !Array.isArray(state.groundItems) ||
      !Number.isFinite(range) || range <= 0) return [];
  const items = [];
  for (const resource of state.island.resources) {
    if (!resource || state.collected.has(resource.id)) continue;
    const distance = Math.hypot(resource.x - state.player.x, resource.y - state.player.y);
    if (distance <= range) items.push({
      key: "resource:" + resource.id, source: "resource", sourceId: resource.id,
      type: resource.type, amount: resource.amount ?? 1, distance,
      requiresTool: resource.requiresTool
    });
  }
  for (const item of state.groundItems) {
    if (!item || !Number.isFinite(item.x) || !Number.isFinite(item.y)) continue;
    const distance = Math.hypot(item.x - state.player.x, item.y - state.player.y);
    if (distance <= range) items.push({
      key: "ground:" + item.id, source: "ground", sourceId: item.id,
      type: item.type, amount: item.amount, distance
    });
  }
  return items.sort((a, b) => a.distance - b.distance);
}

export function collectNearbyItem(state, key, range = 3.5) {
  const item = listNearbyItems(state, range).find((candidate) => candidate.key === key);
  if (!item) return { ok: false, reason: "out_of_reach" };
  if (item.requiresTool && (state.inventory[item.requiresTool] ?? 0) < 1) {
    return { ok: false, reason: "tool_required", requiredTool: item.requiresTool };
  }
  if (!addItem(state.inventory, item.type, item.amount)) {
    return { ok: false, reason: "inventory_rejected" };
  }
  if (item.source === "resource") {
    state.collected.add(item.sourceId);
  } else {
    const index = state.groundItems.findIndex((entry) => entry.id === item.sourceId);
    if (index < 0) {
      state.inventory[item.type] -= item.amount;
      return { ok: false, reason: "out_of_reach" };
    }
    state.groundItems.splice(index, 1);
  }
  return { ok: true, item };
}

export function takeUsefulNearbyItems(state, range = 3.5) {
  const results = [];
  for (const item of listNearbyItems(state, range)) {
    const result = collectNearbyItem(state, item.key, range);
    if (result.ok) results.push(result.item);
  }
  return results;
}

export function dropInventoryItem(state, type, amount = 1) {
  if (!state || !state.player || !Array.isArray(state.groundItems) ||
      !Number.isSafeInteger(state.nextGroundItemId) || state.nextGroundItemId < 1 ||
      !removeItem(state.inventory, type, amount)) {
    return { ok: false, reason: "inventory_rejected" };
  }
  const item = {
    id: "drop-" + state.nextGroundItemId++, type, amount,
    x: state.player.x, y: state.player.y
  };
  state.groundItems.push(item);
  return { ok: true, item };
}


export function findNearbyItem(state, range = 1.55) {
  return listNearbyItems(state, range)[0] ?? null;
}
