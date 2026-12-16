import { isLand } from "../world/islandGen.js";
import { removeItem } from "./inventory.js";

const PLACEABLE_TYPES = new Set(["campfire", "raft", "crab_trap"]);

function findRaftWaterTile(island, player, placedObjects) {
  const originX = Math.round(player.x);
  const originY = Math.round(player.y);
  const candidates = [];
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (dx === 0 && dy === 0) continue;
      const x = originX + dx;
      const y = originY + dy;
      if (x < 0 || y < 0 || x >= island.size || y >= island.size || isLand(island, x, y)) continue;
      const touchesShore = isLand(island, x - 1, y) || isLand(island, x + 1, y) ||
        isLand(island, x, y - 1) || isLand(island, x, y + 1);
      if (!touchesShore) continue;
      const occupied = placedObjects.some((object) =>
        object.type === "raft" && Math.hypot(object.x - x, object.y - y) < 1
      );
      if (!occupied) candidates.push({ x, y, distance: Math.hypot(player.x - x, player.y - y) });
    }
  }
  candidates.sort((a, b) => a.distance - b.distance);
  return candidates[0] ?? null;
}

export function placeInventoryObject(state, type) {
  if (!state?.island || !state?.player || !state?.inventory ||
      !Array.isArray(state.placedObjects) ||
      !Number.isSafeInteger(state.nextPlacedObjectId) || state.nextPlacedObjectId < 1 ||
      !PLACEABLE_TYPES.has(type)) {
    return { ok: false, reason: "Tento predmet sa nedá umiestniť." };
  }
  if (!Number.isSafeInteger(state.inventory[type]) || state.inventory[type] < 1) {
    return { ok: false, reason: "Nemáš tento predmet v batohu." };
  }

  let position;
  if (type === "campfire" || type === "crab_trap") {
    const x = Math.round(state.player.x);
    const y = Math.round(state.player.y);
    if (!isLand(state.island, x, y)) {
      return { ok: false, reason: type === "crab_trap" ? "Krabiu pascu musíš položiť na súš pri okraji pobrežia." : "Ohnisko môžeš rozložiť iba na pevnej zemi." };
    }
    if (type === "crab_trap") {
      const shoreline = !isLand(state.island, x - 1, y) || !isLand(state.island, x + 1, y) ||
        !isLand(state.island, x, y - 1) || !isLand(state.island, x, y + 1);
      if (!shoreline) return { ok: false, reason: "Krabiu pascu umiestni na okraj pobrežia." };
    }
    const occupied = state.placedObjects.some((object) =>
      object.type === type && Math.hypot(object.x - x, object.y - y) < 1
    );
    if (occupied) return { ok: false, reason: type === "crab_trap" ? "Na tomto mieste už stojí pasca." : "Na tomto mieste už stojí ohnisko." };
    position = { x, y };
  } else {
    position = findRaftWaterTile(state.island, state.player, state.placedObjects);
    if (!position) return { ok: false, reason: "Postav sa na okraj brehu, aby si mohol spustiť plť." };
  }

  if (!removeItem(state.inventory, type, 1)) {
    return { ok: false, reason: "Predmet sa nepodarilo odobrať z batohu." };
  }
  const object = {
    id: "placed-" + state.nextPlacedObjectId++,
    type,
    x: position.x,
    y: position.y,
    ...(type === "raft" ? { heading: { x: 1, y: 0 } } : {})
  };
  state.placedObjects.push(object);
  return { ok: true, object };
}
