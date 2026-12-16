import { createPlayer } from "../entities/player.js";
import { createInventory, ITEM_DATA } from "./inventory.js";

const SAVE_KEY = "archipelago-survival-save-v1";
const SAVE_VERSION = 1;

function finiteNumber(value, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function normalizePlayer(value) {
  const defaults = createPlayer();
  if (!value || typeof value !== "object" || Array.isArray(value)) return defaults;
  return {
    x: finiteNumber(value.x, defaults.x, 0, 10000),
    y: finiteNumber(value.y, defaults.y, 0, 10000),
    speed: finiteNumber(value.speed, defaults.speed, 0.1, 20),
    health: finiteNumber(value.health, defaults.health, 0, 100),
    hunger: finiteNumber(value.hunger, defaults.hunger, 0, 100),
    thirst: finiteNumber(value.thirst, defaults.thirst, 0, 100),
    temperature: finiteNumber(value.temperature, defaults.temperature, 0, 100),
    stealth: value.stealth === true,
    facing: value.facing && Number.isFinite(value.facing.x) && Number.isFinite(value.facing.y)
      ? { x: Math.max(-1, Math.min(1, value.facing.x)), y: Math.max(-1, Math.min(1, value.facing.y)) }
      : defaults.facing
  };
}

function normalizeInventory(value) {
  const inventory = createInventory();
  if (!value || typeof value !== "object" || Array.isArray(value)) return inventory;
  for (const id of Object.keys(ITEM_DATA)) {
    inventory[id] = Number.isSafeInteger(value[id]) && value[id] >= 0 ? Math.min(value[id], 999999) : 0;
  }
  inventory.capacity = finiteNumber(value.capacity, inventory.capacity, 1, 1000);
  return inventory;
}

export function saveGame(state) {
  try {
    const data = {
      version: SAVE_VERSION,
      savedAt: Date.now(),
      player: normalizePlayer(state.player),
      inventory: normalizeInventory(state.inventory),
      seed: finiteNumber(state.island?.seed, 1847, 0, 2147483647),
      collected: Array.from(state.collected || []).filter(Number.isSafeInteger),
      worldTime: finiteNumber(state.worldTime, 0)
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data) || data.version !== SAVE_VERSION) return null;
    return {
      version: SAVE_VERSION,
      savedAt: finiteNumber(data.savedAt, 0),
      player: normalizePlayer(data.player),
      inventory: normalizeInventory(data.inventory),
      seed: finiteNumber(data.seed, 1847, 0, 2147483647),
      collected: Array.isArray(data.collected) ? data.collected.filter(Number.isSafeInteger) : [],
      worldTime: finiteNumber(data.worldTime, 0)
    };
  } catch {
    return null;
  }
}
