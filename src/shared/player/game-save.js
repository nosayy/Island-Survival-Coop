import { createIslandQuery } from "../world/island-query";
import { addInventoryItem, createInventory } from "./inventory";
import { BUILDABLE_OBJECTS } from "./buildables";
import { createStarterCollectables } from "../world/collectable";

export const GAME_SAVE_KEY = "island-survival-coop.save.v1";

function getDefaultStorage() {
  try {
    return typeof globalThis !== "undefined" ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

function normalizeSave(data, island) {
  if (!data || ![1, 2].includes(data.version) || !island) return null;
  const query = createIslandQuery(island);
  const position = data.playerPosition;
  if (
    !position ||
    !Number.isFinite(position.x) ||
    !Number.isFinite(position.y) ||
    !query.isPassableAt(Math.round(position.x), Math.round(position.y))
  )
    return null;

  const rawInventory = data.inventory;
  if (
    !rawInventory ||
    !Number.isInteger(rawInventory.slotCapacity) ||
    rawInventory.slotCapacity < 1 ||
    rawInventory.slotCapacity > 100 ||
    !Number.isInteger(rawInventory.stackLimit) ||
    rawInventory.stackLimit < 1 ||
    rawInventory.stackLimit > 999 ||
    !Array.isArray(rawInventory.slots) ||
    rawInventory.slots.length > rawInventory.slotCapacity
  )
    return null;

  let inventory = createInventory({
    slotCapacity: rawInventory.slotCapacity,
    stackLimit: rawInventory.stackLimit,
  });
  for (const slot of rawInventory.slots) {
    if (
      !slot ||
      typeof slot.itemId !== "string" ||
      !slot.itemId.trim() ||
      !Number.isInteger(slot.amount) ||
      slot.amount < 1 ||
      slot.amount > rawInventory.stackLimit
    )
      return null;
    const result = addInventoryItem(inventory, slot.itemId, slot.amount);
    if (result.remainder !== 0) return null;
    inventory = result.inventory;
  }

  if (!Array.isArray(data.collectables) || data.collectables.length > 500) return null;
  const ids = new Set();
  const collectables = [];
  for (const entry of data.collectables) {
    if (
      !entry ||
      typeof entry.id !== "string" ||
      !entry.id.trim() ||
      ids.has(entry.id) ||
      typeof entry.itemId !== "string" ||
      !entry.itemId.trim() ||
      !Number.isInteger(entry.amount) ||
      entry.amount < 1 ||
      !entry.position ||
      !Number.isInteger(entry.position.x) ||
      !Number.isInteger(entry.position.y) ||
      typeof entry.collected !== "boolean" ||
      !query.isPassableAt(entry.position.x, entry.position.y)
    )
      return null;
    ids.add(entry.id);
    collectables.push({
      id: entry.id,
      itemId: entry.itemId,
      amount: entry.amount,
      position: { x: entry.position.x, y: entry.position.y },
      collected: entry.collected,
    });
  }

  for (const starterResource of createStarterCollectables(island)) {
    if (!ids.has(starterResource.id)) {
      ids.add(starterResource.id);
      collectables.push(starterResource);
    }
  }

  const rawPlacedObjects = data.version === 1 ? [] : (data.placedObjects ?? []);
  if (!Array.isArray(rawPlacedObjects) || rawPlacedObjects.length > 200) return null;
  const placedIds = new Set();
  const placedObjects = [];
  for (const entry of rawPlacedObjects) {
    if (
      !entry ||
      typeof entry.id !== "string" ||
      !entry.id.trim() ||
      placedIds.has(entry.id) ||
      !Object.values(BUILDABLE_OBJECTS).some((definition) => definition.id === entry.typeId) ||
      !entry.position ||
      !Number.isInteger(entry.position.x) ||
      !Number.isInteger(entry.position.y) ||
      !query.isPassableAt(entry.position.x, entry.position.y)
    )
      return null;
    placedIds.add(entry.id);
    placedObjects.push({
      id: entry.id,
      typeId: entry.typeId,
      position: { x: entry.position.x, y: entry.position.y },
    });
  }

  return {
    version: 2,
    playerPosition: { x: position.x, y: position.y },
    inventory,
    collectables,
    placedObjects,
  };
}

/** Saves the local single-player snapshot; multiplayer persistence will use the server later. */
export function saveGameState(state, island, storage = getDefaultStorage()) {
  if (!storage || typeof storage.setItem !== "function") return false;
  const normalized = normalizeSave({ ...state, version: 2 }, island);
  if (!normalized) return false;
  try {
    storage.setItem(GAME_SAVE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

/** Loads a validated local snapshot, or returns null when no safe save exists. */
export function loadGameState(island, storage = getDefaultStorage()) {
  if (!storage || typeof storage.getItem !== "function") return null;
  try {
    const raw = storage.getItem(GAME_SAVE_KEY);
    if (!raw) return null;
    return normalizeSave(JSON.parse(raw), island);
  } catch {
    return null;
  }
}
