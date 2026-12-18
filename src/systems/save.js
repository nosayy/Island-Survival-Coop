import { createPlayer } from "../entities/player.js";
import { createInventory, ITEM_DATA } from "./inventory.js";
import { createHotbar, normalizeHotbar } from "./hotbar.js";

const SAVE_KEY = "archipelago-survival-save-v1";
const SAVE_VERSION = 13;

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
  inventory.capacity = Math.max(16, finiteNumber(value.capacity, inventory.capacity, 1, 1000));
  return inventory;
}

function normalizeGroundItems(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) =>
    item && typeof item === "object" &&
    typeof item.id === "string" && item.id.length <= 64 &&
    Object.hasOwn(ITEM_DATA, item.type) &&
    Number.isSafeInteger(item.amount) && item.amount > 0 && item.amount <= 999999 &&
    Number.isFinite(item.x) && item.x >= 0 && item.x <= 10000 &&
    Number.isFinite(item.y) && item.y >= 0 && item.y <= 10000
  ).map((item) => ({
    id: item.id, type: item.type, amount: item.amount, x: item.x, y: item.y
  }));
}

function normalizePlacedObjects(value, sourceVersion = SAVE_VERSION) {
  if (!Array.isArray(value)) return [];
  return value.filter((object) =>
    object && typeof object === "object" &&
    typeof object.id === "string" && /^placed-\d+$/.test(object.id) &&
    ["campfire", "raft", "crab_trap"].includes(object.type) &&
    Number.isFinite(object.x) && object.x >= 0 && object.x <= 10000 &&
    Number.isFinite(object.y) && object.y >= 0 && object.y <= 10000
  ).slice(0, 1000).map((object) => ({
    id: object.id, type: object.type, x: object.x, y: object.y,
    ...(object.type === "raft" ? {
      size: object.size === 3 ? 3 : 2,
      width: Number.isSafeInteger(object.width) && object.width >= 2 && object.width <= 6 ? object.width : (object.size === 3 ? 3 : 2),
      height: Number.isSafeInteger(object.height) && object.height >= 2 && object.height <= 6 ? object.height : (object.size === 3 ? 3 : 2),
      anchored: object.anchored === true,
      heading: object.heading && Number.isFinite(object.heading.x) && Number.isFinite(object.heading.y)
        ? { x: Math.max(-1, Math.min(1, object.heading.x)), y: Math.max(-1, Math.min(1, object.heading.y)) }
        : { x: 1, y: 0 }
    } : {}),
    ...(object.type === "campfire" ? (() => {
      const legacyFire = sourceVersion < 12;
      const fuelSeconds = legacyFire
        ? 180
        : finiteNumber(object.fuelSeconds, 0, 0, 600);
      const cookingValid = ["cooking", "ready"].includes(object.cookingState) &&
        object.cookingItem === "crab_meat";
      return {
        fuelSeconds,
        lit: legacyFire || (object.lit === true && fuelSeconds > 0),
        ...(cookingValid ? {
          cookingState: object.cookingState,
          cookingItem: "crab_meat",
          cookingRemainingSeconds: object.cookingState === "ready"
            ? 0 : finiteNumber(object.cookingRemainingSeconds, 24, 0, 24)
        } : {})
      };
    })() : {}),
    ...(object.type === "crab_trap" && Number.isFinite(object.readyAt) && object.readyAt >= 0
      ? { baitedAt: finiteNumber(object.baitedAt, 0), readyAt: finiteNumber(object.readyAt, 0) }
      : {})
  }));
}

function normalizeBuildings(value) {
  if (!Array.isArray(value)) return [];
  const validTypes = ["foundation", "wall", "door", "roof", "chest"];
  return value.filter((piece) =>
    piece && typeof piece === "object" &&
    typeof piece.id === "string" && /^building-\d+$/.test(piece.id) &&
    validTypes.includes(piece.type) &&
    Number.isFinite(piece.x) && piece.x >= 0 && piece.x <= 10000 &&
    Number.isFinite(piece.y) && piece.y >= 0 && piece.y <= 10000 &&
    Number.isSafeInteger(piece.rotation) && piece.rotation >= 0 && piece.rotation <= 3
  ).slice(0, 4000).map((piece) => ({
    id: piece.id, type: piece.type, x: piece.x, y: piece.y, rotation: piece.rotation,
    ...(["foundation", "wall"].includes(piece.type) ? { upgradeLevel: piece.upgradeLevel === 2 ? 2 : 1 } : {}),
    ...(piece.type === "door" ? { open: piece.open === true } : {}),
    ...(piece.type === "chest" ? {
      storage: (() => {
        const storage = Object.fromEntries(Object.keys(ITEM_DATA).map((id) => [
          id, Number.isSafeInteger(piece.storage?.[id]) && piece.storage[id] > 0
            ? Math.min(piece.storage[id], 30) : 0
        ]));
        let remaining = 30;
        for (const id of Object.keys(ITEM_DATA)) {
          storage[id] = Math.min(storage[id], remaining);
          remaining -= storage[id];
        }
        return storage;
      })()
    } : {})
  }));
}

function normalizeExploredTiles(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((key) =>
    typeof key === "string" && /^\d{1,5},\d{1,5}$/.test(key)
  ))].slice(0, 10000);
}

function normalizeLandmarkIds(value) {
  return Array.isArray(value)
    ? [...new Set(value.filter((id) => typeof id === "string" && /^(wreck|lookout|camp|cache|cave|map|suitcase)-\d+$/.test(id)))].slice(0, 100)
    : [];
}

function normalizeTutorial(value) {
  const valid = ["stone_axe", "spear", "campfire", "raft"];
  const crafted = Array.isArray(value?.crafted)
    ? [...new Set(value.crafted.filter((id) => valid.includes(id)))]
    : [];
  const elapsedSeconds = Number.isFinite(value?.elapsedSeconds) && value.elapsedSeconds >= 0
    ? Math.min(value.elapsedSeconds, 604800) : 0;
  const milestoneTimes = {};
  for (const id of valid) {
    const time = value?.milestoneTimes?.[id];
    if (Number.isFinite(time) && time >= 0) milestoneTimes[id] = Math.min(time, elapsedSeconds);
  }
  const raftLaunchedAt = Number.isFinite(value?.raftLaunchedAt) && value.raftLaunchedAt >= 0
    ? Math.min(value.raftLaunchedAt, elapsedSeconds) : null;
  return { crafted, elapsedSeconds, milestoneTimes, raftLaunchedAt };
}

export function saveGame(state) {
  try {
    const data = {
      version: SAVE_VERSION, savedAt: Date.now(),
      player: normalizePlayer(state.player),
      inventory: normalizeInventory(state.inventory),
      hotbar: normalizeHotbar(state.hotbar),
      seed: finiteNumber(state.island?.seed, 1847, 0, 2147483647),
      collected: Array.from(state.collected || []).filter(Number.isSafeInteger),
      groundItems: normalizeGroundItems(state.groundItems),
      placedObjects: normalizePlacedObjects(state.placedObjects, SAVE_VERSION),
      activeRaftId: typeof state.activeRaftId === "string" && /^placed-\d+$/.test(state.activeRaftId) &&
        state.placedObjects?.some((object) => object.type === "raft" && object.id === state.activeRaftId)
        ? state.activeRaftId : null,
      buildings: normalizeBuildings(state.buildings),
      discoveredLandmarks: normalizeLandmarkIds(Array.from(state.discoveredLandmarks || [])),
      lootedLandmarks: normalizeLandmarkIds(Array.from(state.lootedLandmarks || [])),
      mapClue: state.mapClue === true,
      exploredTiles: normalizeExploredTiles(Array.from(state.exploredTiles || [])),
      tutorial: normalizeTutorial(state.tutorial),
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
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        ![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, SAVE_VERSION].includes(data.version)) return null;
    return {
      version: SAVE_VERSION,
      savedAt: finiteNumber(data.savedAt, 0),
      player: normalizePlayer(data.player),
      inventory: normalizeInventory(data.inventory),
      hotbar: Array.isArray(data.hotbar) ? normalizeHotbar(data.hotbar) : createHotbar(),
      seed: finiteNumber(data.seed, 1847, 0, 2147483647),
      collected: Array.isArray(data.collected) ? data.collected.filter(Number.isSafeInteger) : [],
      groundItems: normalizeGroundItems(data.groundItems),
      placedObjects: normalizePlacedObjects(data.placedObjects, data.version),
      activeRaftId: typeof data.activeRaftId === "string" && /^placed-\d+$/.test(data.activeRaftId) &&
        data.placedObjects?.some((object) => object?.type === "raft" && object.id === data.activeRaftId)
        ? data.activeRaftId : null,
      buildings: normalizeBuildings(data.buildings),
      discoveredLandmarks: normalizeLandmarkIds(data.discoveredLandmarks),
      lootedLandmarks: normalizeLandmarkIds(data.lootedLandmarks),
      mapClue: data.mapClue === true,
      exploredTiles: normalizeExploredTiles(data.exploredTiles),
      tutorial: normalizeTutorial(data.tutorial),
      worldTime: finiteNumber(data.worldTime, 0)
    };
  } catch {
    return null;
  }
}


export function clearGameSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}
