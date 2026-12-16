import { addItem } from "./inventory.js";

export function findNearbyResource(resources, collected, player, range = 1.55) {
  if (!Array.isArray(resources) || !(collected instanceof Set) ||
      !player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
      !Number.isFinite(range) || range <= 0) {
    return null;
  }

  let nearest = null;
  let nearestDistance = range;

  for (const resource of resources) {
    if (!resource || collected.has(resource.id) ||
        !Number.isFinite(resource.x) || !Number.isFinite(resource.y)) {
      continue;
    }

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

  const resource = findNearbyResource(
    state.island.resources,
    state.collected,
    state.player,
    range
  );

  if (!resource) return { ok: false, reason: "none_nearby" };

  const amount = resource.amount ?? 1;
  if (!addItem(state.inventory, resource.type, amount)) {
    return { ok: false, reason: "inventory_rejected", resource };
  }

  state.collected.add(resource.id);
  return { ok: true, resource, amount };
}
