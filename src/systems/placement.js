import { isLand } from "../world/islandGen.js";
import { removeItem } from "./inventory.js";

const PLACEABLE_TYPES = new Set(["campfire", "raft", "crab_trap"]);
const RAFT_SIZE = 2;

function findRaftWaterTile(island, player, placedObjects) {
  const originX = Math.floor(player.x);
  const originY = Math.floor(player.y);
  const candidates = [];
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const x = originX + dx;
      const y = originY + dy;
      if (x < 0 || y < 0 || x + RAFT_SIZE > island.size || y + RAFT_SIZE > island.size) continue;
      const cells = [
        [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]
      ];
      if (cells.some(([cellX, cellY]) => isLand(island, cellX, cellY))) continue;
      const touchesShore = cells.some(([cellX, cellY]) =>
        isLand(island, cellX - 1, cellY) || isLand(island, cellX + 1, cellY) ||
        isLand(island, cellX, cellY - 1) || isLand(island, cellX, cellY + 1)
      );
      if (!touchesShore) continue;
      const occupied = placedObjects.some((object) =>
        object.type === "raft" &&
        x < object.x + RAFT_SIZE && x + RAFT_SIZE > object.x &&
        y < object.y + RAFT_SIZE && y + RAFT_SIZE > object.y
      );
      if (occupied) continue;
      const distance = Math.hypot(player.x - (x + 1), player.y - (y + 1));
      if (distance <= 3.2) candidates.push({ x, y, distance });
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
    if (!position) return { ok: false, reason: "Postav sa na okraj brehu, aby si mohol spustiť plť 2×2." };
  }

  if (!removeItem(state.inventory, type, 1)) {
    return { ok: false, reason: "Predmet sa nepodarilo odobrať z batohu." };
  }
  const object = {
    id: "placed-" + state.nextPlacedObjectId++,
    type,
    ...(type === "raft" ? { size: 2 } : {}),
    x: position.x,
    y: position.y,
    ...(type === "raft" ? { heading: { x: 1, y: 0 } } : {})
  };
  state.placedObjects.push(object);
  return { ok: true, object };
}
