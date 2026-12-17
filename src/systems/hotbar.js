import { ITEM_DATA, removeItem } from "./inventory.js";

export const HOTBAR_SIZE = 5;
export const DEFAULT_HOTBAR = Object.freeze([null, null, null, null, null]);

export function createHotbar() {
  return [...DEFAULT_HOTBAR];
}

export function normalizeHotbar(value) {
  const slots = Array.isArray(value) ? value.slice(0, HOTBAR_SIZE) : createHotbar();
  const normalized = Array(HOTBAR_SIZE).fill(null);
  const used = new Set();
  for (let index = 0; index < HOTBAR_SIZE; index += 1) {
    const itemId = slots[index];
    if (typeof itemId === "string" && Object.hasOwn(ITEM_DATA, itemId) && !used.has(itemId)) {
      normalized[index] = itemId;
      used.add(itemId);
    }
  }
  return normalized;
}

export function assignHotbarItem(hotbar, slot, itemId, inventory) {
  if (!Array.isArray(hotbar) || !Number.isInteger(slot) ||
      slot < 0 || slot >= HOTBAR_SIZE || !Object.hasOwn(ITEM_DATA, itemId) ||
      !inventory || !Number.isSafeInteger(inventory[itemId]) || inventory[itemId] < 1) {
    return false;
  }
  const normalized = normalizeHotbar(hotbar);
  for (let index = 0; index < HOTBAR_SIZE; index += 1) {
    if (normalized[index] === itemId) normalized[index] = null;
  }
  normalized[slot] = itemId;
  hotbar.splice(0, HOTBAR_SIZE, ...normalized);
  return true;
}

export function consumeCoconut(state) {
  if (!state?.inventory || !state?.player ||
      !Number.isSafeInteger(state.inventory.coconut) || state.inventory.coconut < 1 ||
      !removeItem(state.inventory, "coconut", 1)) {
    return { ok: false, reason: "missing_item" };
  }
  state.player.hunger = Math.min(100, Math.max(0, state.player.hunger) + 14);
  state.player.thirst = Math.min(100, Math.max(0, state.player.thirst) + 24);
  return { ok: true, item: "coconut" };
}

export function consumeCrabMeat(state) {
  if (!state?.inventory || !state?.player ||
      !Number.isSafeInteger(state.inventory.crab_meat) || state.inventory.crab_meat < 1 ||
      !removeItem(state.inventory, "crab_meat", 1)) {
    return { ok: false, reason: "missing_item" };
  }
  state.player.hunger = Math.min(100, Math.max(0, state.player.hunger) + 18);
  return { ok: true, item: "crab_meat" };
}

export function consumeCookedCrabMeat(state) {\n  if (!state?.inventory || !state?.player ||\n      !Number.isSafeInteger(state.inventory.cooked_crab_meat) || state.inventory.cooked_crab_meat < 1 ||\n      !removeItem(state.inventory, "cooked_crab_meat", 1)) {\n    return { ok: false, reason: "missing_item" };\n  }\n  state.player.hunger = Math.min(100, Math.max(0, state.player.hunger) + 28);\n  return { ok: true, item: "cooked_crab_meat" };\n}\n\nexport function useHotbarItem(state, hotbar, slot) {
  if (!Array.isArray(hotbar) || !Number.isInteger(slot) || slot < 0 || slot >= HOTBAR_SIZE) {
    return { ok: false, reason: "invalid_slot" };
  }
  const itemId = hotbar[slot];
  if (!itemId || !Object.hasOwn(ITEM_DATA, itemId)) return { ok: false, reason: "empty_slot" };
  if (itemId === "coconut") return consumeCoconut(state);
  if (itemId === "crab_meat") return consumeCrabMeat(state);\n  if (itemId === "cooked_crab_meat") return consumeCookedCrabMeat(state);
  return { ok: false, reason: "not_usable" };
}
