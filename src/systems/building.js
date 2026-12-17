import { isLand } from "../world/islandGen.js";
import { spendItems, hasItems, ITEM_DATA, addItem, removeItem, weightOf } from "./inventory.js";

export const BUILDING_COSTS = Object.freeze({
  foundation: Object.freeze({ wood: 4 }),
  wall: Object.freeze({ wood: 2 }),
  door: Object.freeze({ wood: 3 }),
  roof: Object.freeze({ wood: 3 }),
  chest: Object.freeze({ wood: 5 })
});

const VALID_TYPES = new Set(Object.keys(BUILDING_COSTS));
export const BUILDING_UPGRADE_COSTS = Object.freeze({ foundation: Object.freeze({ stone: 4 }), wall: Object.freeze({ stone: 3, wood: 1 }) });
export const BUILD_RANGE = 12;

export function getOffsetBuildPosition(player, distance = 2) {
  if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
      !Number.isFinite(distance) || distance < 1 || distance > 3.5) {
    return null;
  }
  const facingX = Number.isFinite(player.facing?.x) ? player.facing.x : 0;
  const facingY = Number.isFinite(player.facing?.y) ? player.facing.y : 1;
  const length = Math.hypot(facingX, facingY);
  const directionX = length > 0.001 ? facingX / length : 0;
  const directionY = length > 0.001 ? facingY / length : 1;
  return {
    x: Math.round(player.x + directionX * distance),
    y: Math.round(player.y + directionY * distance)
  };
}

export function getBuildLineTiles(start, end, maxTiles = 12) {
  if (!start || !end || !Number.isFinite(start.x) || !Number.isFinite(start.y) ||
      !Number.isFinite(end.x) || !Number.isFinite(end.y) ||
      !Number.isSafeInteger(maxTiles) || maxTiles < 1 || maxTiles > 40) return [];
  let x = Math.round(start.x);
  let y = Math.round(start.y);
  const targetX = Math.round(end.x);
  const targetY = Math.round(end.y);
  const dx = Math.abs(targetX - x);
  const sx = x < targetX ? 1 : -1;
  const dy = -Math.abs(targetY - y);
  const sy = y < targetY ? 1 : -1;
  let error = dx + dy;
  const tiles = [];
  while (tiles.length < maxTiles) {
    tiles.push({ x, y });
    if (x === targetX && y === targetY) break;
    const doubled = 2 * error;
    if (doubled >= dy) { error += dy; x += sx; }
    if (doubled <= dx) { error += dx; y += sy; }
  }
  return tiles;
}

export function getBuildingEdgeKey(x, y, rotation) {
  if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) ||
      !Number.isSafeInteger(rotation) || rotation < 0 || rotation > 3) return null;
  const centerX = x - y;
  const centerY = x + y;
  const corners = [
    [centerX, centerY - 1],
    [centerX + 1, centerY],
    [centerX, centerY + 1],
    [centerX - 1, centerY]
  ];
  const first = corners[rotation];
  const second = corners[(rotation + 1) % 4];
  const ordered = [first, second].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return ordered.map(([px, py]) => px + "," + py).join("|");
}

function cellBuildings(state, x, y) {
  return state.buildings.filter((piece) => piece.x === x && piece.y === y);
}

function isBuildTileClear(state, x, y) {
  const hasResource = (state.island?.resources || []).some((resource) =>
    Math.round(resource.x) === x && Math.round(resource.y) === y && (resource.amount ?? 1) > 0);
  const hasLandmark = (state.island?.landmarks || []).some((landmark) =>
    Math.round(landmark.x) === x && Math.round(landmark.y) === y);
  const hasObject = (state.placedObjects || []).some((object) => {
    const width = object.type === "raft" ? (object.width || object.size || 2) : 1;
    const height = object.type === "raft" ? (object.height || object.size || 2) : 1;
    return x >= object.x && x < object.x + width && y >= object.y && y < object.y + height;
  });
  return !hasResource && !hasLandmark && !hasObject;
}

export function getBuildingPreview(state, type, x, y, rotation = 0) {
  if (!state?.island || !state?.player || !Array.isArray(state.buildings) ||
      !state?.inventory || !VALID_TYPES.has(type) ||
      !Number.isFinite(x) || !Number.isFinite(y) ||
      !Number.isSafeInteger(rotation) || rotation < 0 || rotation > 3) {
    return { valid: false, reason: "invalid_input", cost: BUILDING_COSTS[type] ?? null };
  }

  const tileX = Math.round(x);
  const tileY = Math.round(y);
  if (Math.hypot(tileX - state.player.x, tileY - state.player.y) > BUILD_RANGE) {
    return { valid: false, reason: "out_of_reach", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }
  if (!isLand(state.island, tileX, tileY)) {
    return { valid: false, reason: "not_land", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }

  const existing = cellBuildings(state, tileX, tileY);
  if (type === "foundation" && (existing.length || !isBuildTileClear(state, tileX, tileY))) {
    return { valid: false, reason: "occupied", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }
  if (type !== "foundation" && !existing.some((piece) => piece.type === "foundation")) {
    return { valid: false, reason: "needs_foundation", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }
  if ((type === "wall" || type === "door") &&
      state.buildings.some((piece) =>
        (piece.type === "wall" || piece.type === "door") &&
        getBuildingEdgeKey(piece.x, piece.y, piece.rotation) === getBuildingEdgeKey(tileX, tileY, rotation)
      )) {
    return { valid: false, reason: "edge_occupied", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }
  if (type === "chest" && existing.some((piece) => piece.type === "chest")) {
    return { valid: false, reason: "chest_exists", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }
  if (type === "roof" && existing.some((piece) => piece.type === "roof")) {
    return { valid: false, reason: "roof_exists", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }
  if (!hasBuildMaterials(state, BUILDING_COSTS[type])) {
    return { valid: false, reason: "missing_materials", x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
  }

  return { valid: true, reason: null, x: tileX, y: tileY, rotation, cost: BUILDING_COSTS[type] };
}


export function getBuildingUpgradePreview(state, pieceId) {
  if (!state?.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) || !state?.inventory || !Array.isArray(state.buildings) || typeof pieceId !== "string") return { valid: false, reason: "invalid_input" };
  const piece = state.buildings.find((item) => item.id === pieceId);
  if (!piece) return { valid: false, reason: "not_found" };
  if (!Object.hasOwn(BUILDING_UPGRADE_COSTS, piece.type)) return { valid: false, reason: "unsupported_type", piece };
  if (!Number.isFinite(piece.x) || !Number.isFinite(piece.y)) return { valid: false, reason: "invalid_input", piece };
  const level = piece.upgradeLevel ?? 1;
  if (level === 2) return { valid: false, reason: "max_level", piece };
  if (level !== 1) return { valid: false, reason: "invalid_level", piece };
  if (Math.hypot(piece.x - state.player.x, piece.y - state.player.y) > BUILD_RANGE) return { valid: false, reason: "out_of_reach", piece };
  const cost = BUILDING_UPGRADE_COSTS[piece.type];
  if (!hasBuildMaterials(state, cost)) return { valid: false, reason: "missing_materials", piece, cost };
  return { valid: true, reason: null, piece, cost };
}

export function upgradeBuildingPiece(state, pieceId) {
  const preview = getBuildingUpgradePreview(state, pieceId);
  if (!preview.valid) return { ok: false, reason: preview.reason, preview };
  if (!spendBuildMaterials(state, preview.cost)) return { ok: false, reason: "missing_materials", preview };
  preview.piece.upgradeLevel = 2;
  return { ok: true, piece: preview.piece, cost: preview.cost };
}

export function placeBuildingPiece(state, type, x, y, rotation = 0) {
  if (!state || !Array.isArray(state.buildings) ||
      !Number.isSafeInteger(state.nextBuildingId) || state.nextBuildingId < 1) {
    return { ok: false, reason: "invalid_state" };
  }
  const preview = getBuildingPreview(state, type, x, y, rotation);
  if (!preview.valid) return { ok: false, reason: preview.reason, preview };
  if (!spendBuildMaterials(state, preview.cost)) {
    return { ok: false, reason: "missing_materials", preview };
  }

  const piece = {
    id: "building-" + state.nextBuildingId++,
    type,
    x: preview.x,
    y: preview.y,
    rotation: preview.rotation,
    ...(type === "door" ? { open: false } : {}),
    ...(type === "chest" ? { storage: createStorageInventory() } : {})
  };
  state.buildings.push(piece);
  return { ok: true, piece };
}


export const STORAGE_CAPACITY = 30;

export function createStorageInventory() {
  return Object.fromEntries(Object.keys(ITEM_DATA).map((id) => [id, 0]));
}

function storageCount(storage) {
  return Object.keys(ITEM_DATA).reduce((sum, id) =>
    sum + (Number.isSafeInteger(storage?.[id]) && storage[id] > 0 ? storage[id] : 0), 0);
}

export function findNearbyStorage(state, range = 1.55) {
  if (!state?.player || !Array.isArray(state.buildings) || !Number.isFinite(range) || range < 0) return null;
  let nearest = null;
  let nearestDistance = range;
  for (const piece of state.buildings) {
    if (piece.type !== "chest") continue;
    const distance = Math.hypot(piece.x - state.player.x, piece.y - state.player.y);
    if (distance <= nearestDistance) {
      nearest = piece;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function transferToStorage(state, chest, itemId, amount = 1) {
  if (!state?.inventory || !Array.isArray(state.buildings) || !chest ||
      !state.buildings.includes(chest) || chest.type !== "chest" ||
      !Object.hasOwn(ITEM_DATA, itemId) || !Number.isSafeInteger(amount) || amount < 1) {
    return { ok: false, reason: "invalid_transfer" };
  }
  if (!chest.storage || typeof chest.storage !== "object") chest.storage = createStorageInventory();
  if (!removeItem(state.inventory, itemId, amount)) return { ok: false, reason: "missing_item" };
  if (storageCount(chest.storage) + amount > STORAGE_CAPACITY) {
    addItem(state.inventory, itemId, amount);
    return { ok: false, reason: "storage_full" };
  }
  chest.storage[itemId] = (Number.isSafeInteger(chest.storage[itemId]) ? chest.storage[itemId] : 0) + amount;
  return { ok: true, item: itemId, amount, count: chest.storage[itemId] };
}

export function transferFromStorage(state, chest, itemId, amount = 1) {
  if (!state?.inventory || !Array.isArray(state.buildings) || !chest ||
      !state.buildings.includes(chest) || chest.type !== "chest" ||
      !Object.hasOwn(ITEM_DATA, itemId) || !Number.isSafeInteger(amount) || amount < 1) {
    return { ok: false, reason: "invalid_transfer" };
  }
  if (!chest.storage || !Number.isSafeInteger(chest.storage[itemId]) || chest.storage[itemId] < amount) {
    return { ok: false, reason: "missing_item" };
  }
  if (!addItem(state.inventory, itemId, amount)) return { ok: false, reason: "inventory_full" };
  chest.storage[itemId] -= amount;
  return { ok: true, item: itemId, amount, count: chest.storage[itemId] };
}

export function transferAllToStorage(state, chest) {
  if (!state?.inventory || !Array.isArray(state.buildings) || !chest ||
      !state.buildings.includes(chest) || chest.type !== "chest") {
    return { ok: false, reason: "invalid_transfer", moved: {}, total: 0 };
  }
  if (!chest.storage || typeof chest.storage !== "object") chest.storage = createStorageInventory();

  let remaining = Math.max(0, STORAGE_CAPACITY - storageCount(chest.storage));
  const moved = {};
  let total = 0;
  for (const id of Object.keys(ITEM_DATA)) {
    const available = Number.isSafeInteger(state.inventory[id]) && state.inventory[id] > 0
      ? state.inventory[id] : 0;
    const amount = Math.min(available, remaining);
    if (amount < 1 || !removeItem(state.inventory, id, amount)) continue;
    chest.storage[id] = (Number.isSafeInteger(chest.storage[id]) && chest.storage[id] > 0
      ? chest.storage[id] : 0) + amount;
    moved[id] = amount;
    total += amount;
    remaining -= amount;
    if (remaining === 0) break;
  }
  return {
    ok: total > 0,
    reason: total > 0 ? null : remaining === 0 ? "storage_full" : "no_items",
    moved,
    total,
    remaining
  };
}

export function transferAllFromStorage(state, chest) {
  if (!state?.inventory || !Array.isArray(state.buildings) || !chest ||
      !state.buildings.includes(chest) || chest.type !== "chest") {
    return { ok: false, reason: "invalid_transfer", moved: {}, total: 0 };
  }
  if (!chest.storage || typeof chest.storage !== "object") chest.storage = createStorageInventory();

  const moved = {};
  let total = 0;
  for (const id of Object.keys(ITEM_DATA)) {
    const stored = Number.isSafeInteger(chest.storage[id]) && chest.storage[id] > 0
      ? chest.storage[id] : 0;
    if (stored < 1) continue;

    const item = ITEM_DATA[id];
    const freeWeight = Math.max(0, state.inventory.capacity - weightOf(state.inventory));
    const maxByWeight = Math.floor((freeWeight + 1e-9) / item.weight);
    const amount = Math.min(stored, maxByWeight);
    if (amount < 1 || !addItem(state.inventory, id, amount)) continue;

    chest.storage[id] -= amount;
    moved[id] = amount;
    total += amount;
  }

  const remaining = storageCount(chest.storage);
  return {
    ok: total > 0,
    reason: total > 0 ? null : remaining === 0 ? "empty_storage" : "inventory_full",
    moved,
    total,
    remaining
  };
}


const WALL_EDGE_FOR_STEP = Object.freeze({
  "0,-1": 0,
  "1,0": 1,
  "0,1": 2,
  "-1,0": 3
});

function hasBlockingWall(buildings, fromX, fromY, toX, toY) {
  const dx = Math.round(toX) - Math.round(fromX);
  const dy = Math.round(toY) - Math.round(fromY);
  if (Math.abs(dx) + Math.abs(dy) !== 1) return false;
  const edge = WALL_EDGE_FOR_STEP[dx + "," + dy];
  const opposite = (edge + 2) % 4;
  return buildings.some((piece) => {
    const blocks = piece.type === "wall" || (piece.type === "door" && piece.open !== true);
    return blocks && (
      (piece.x === Math.round(fromX) && piece.y === Math.round(fromY) && piece.rotation === edge) ||
      (piece.x === Math.round(toX) && piece.y === Math.round(toY) && piece.rotation === opposite)
    );
  });
}

export function findNearbyDoor(state, range = 1.55) {
  if (!state?.player || !Array.isArray(state.buildings) ||
      !Number.isFinite(range) || range < 0) return null;
  let nearest = null;
  let nearestDistance = range;
  for (const piece of state.buildings) {
    if (piece.type !== "door") continue;
    const distance = Math.hypot(piece.x - state.player.x, piece.y - state.player.y);
    if (distance <= nearestDistance) {
      nearest = piece;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function toggleBuildingDoor(state, door) {
  if (!state || !Array.isArray(state.buildings) || !door ||
      !state.buildings.includes(door) || door.type !== "door") {
    return { ok: false, reason: "invalid_door" };
  }
  door.open = door.open !== true;
  return { ok: true, open: door.open, door };
}

// Keeps coast sliding while closed walls and doors block their matching edge.
export function resolveBuildingMovement(island, buildings, x, y, dx, dy) {
  const pieces = Array.isArray(buildings) ? buildings : [];
  let nextX = x;
  let nextY = y;

  if (dx !== 0 && isLand(island, x + dx, y) &&
      !hasBlockingWall(pieces, x, y, x + dx, y)) {
    nextX = x + dx;
  }
  if (dy !== 0 && isLand(island, nextX, y + dy) &&
      !hasBlockingWall(pieces, nextX, y, nextX, y + dy)) {
    nextY = y + dy;
  }

  return { x: nextX, y: nextY };
}


export const BUILD_CATALOG = Object.freeze({
  base: Object.freeze([
    { id: "foundation", label: "Drevená podlaha", type: "foundation", cost: { wood: 4 } },
    { id: "wall", label: "Drevená stena", type: "wall", cost: { wood: 2 } },
    { id: "door", label: "Dvere", type: "door", cost: { wood: 3 } },
    { id: "window", label: "Okno", disabled: true, reason: "Okenný diel a kolízia ešte nie sú implementované." },
    { id: "roof", label: "Strecha", type: "roof", cost: { wood: 3 } },
    { id: "chest", label: "Truhlica", type: "chest", cost: { wood: 5 } }
  ]),
  survival: Object.freeze([
    { id: "campfire", label: "Ohnisko", type: "campfire", cost: { campfire: 1 }, inventoryItem: true },
    { id: "chest", label: "Truhlica", type: "chest", cost: { wood: 5 } },
    { id: "crab_trap", label: "Krabia pasca", type: "crab_trap", cost: { crab_trap: 1 }, inventoryItem: true },
    { id: "drying_rack", label: "Sušiak na kožu", disabled: true, reason: "Recept a funkcia ešte nie sú implementované." },
    { id: "water_collector", label: "Zberač vody", disabled: true, reason: "Recept a funkcia ešte nie sú implementované." },
    { id: "bed", label: "Posteľ", disabled: true, reason: "Recept a funkcia ešte nie sú implementované." }
  ]),
  vessel: Object.freeze([
    { id: "raft_log", label: "Brvno plte", disabled: true, reason: "Samostatný stavebný diel plte ešte nemá dátový model." },
    { id: "raft", label: "Plť 2×2", type: "raft", cost: { raft: 1 }, inventoryItem: true },
    { id: "rudder", label: "Kormidlo", disabled: true, reason: "Plť zatiaľ používa existujúce riadenie; samostatný diel nie je implementovaný." },
    { id: "sail", label: "Plachta", disabled: true, reason: "Recept a funkcia ešte nie sú implementované." },
    { id: "anchor", label: "Kotva", disabled: true, reason: "Kotvenie zatiaľ funguje ako ovládanie plte, nie samostatný stavebný diel." },
  ]),
  templates: Object.freeze([
    { id: "hut_2x2", label: "Chatrč 2×2", template: "hut_2x2", cost: { wood: 45 } },
    { id: "camp_corner", label: "Táborový kútik", template: "camp_corner", cost: { wood: 9, campfire: 1 } },
    { id: "raft_2x2", label: "Plť 2×2", template: "raft_2x2", cost: { raft: 1 } }
  ])
});

export const BUILD_CATEGORY_LABELS = Object.freeze({
  base: "Základňa",
  survival: "Prežitie",
  vessel: "Plť & Loď",
  templates: "Mini-šablóny"
});

export function getBuildMaterials(state, costs) {
  const available = {};
  for (const id of Object.keys(costs || {})) {
    const carried = Number.isSafeInteger(state?.inventory?.[id]) ? state.inventory[id] : 0;
    const stored = (state?.buildings || []).reduce((sum, piece) =>
      piece.type === "chest" ? sum + (Number.isSafeInteger(piece.storage?.[id]) ? piece.storage[id] : 0) : sum, 0);
    available[id] = carried + stored;
  }
  return available;
}

export function hasBuildMaterials(state, costs) {
  if (!state?.inventory || !costs || typeof costs !== "object") return false;
  const available = getBuildMaterials(state, costs);
  return Object.entries(costs).every(([id, amount]) =>
    Number.isSafeInteger(amount) && amount > 0 && (available[id] || 0) >= amount);
}

export function spendBuildMaterials(state, costs) {
  if (!hasBuildMaterials(state, costs)) return false;
  for (const [id, requested] of Object.entries(costs)) {
    let remaining = requested;
    const carried = Math.min(remaining, state.inventory[id] || 0);
    if (carried > 0) {
      removeItem(state.inventory, id, carried);
      remaining -= carried;
    }
    for (const chest of state.buildings || []) {
      if (remaining <= 0) break;
      if (chest.type !== "chest" || !chest.storage) continue;
      const stored = Math.min(remaining, Number.isSafeInteger(chest.storage[id]) ? chest.storage[id] : 0);
      if (stored > 0) {
        chest.storage[id] -= stored;
        remaining -= stored;
      }
    }
  }
  return true;
}

function rotateOffset(x, y, rotation) {
  let rx = x;
  let ry = y;
  for (let i = 0; i < rotation; i += 1) [rx, ry] = [-ry, rx];
  return { x: rx, y: ry };
}

export function getBuildTemplatePlan(templateId, x, y, rotation = 0) {
  if (![ "hut_2x2", "camp_corner", "raft_2x2" ].includes(templateId) ||
      !Number.isSafeInteger(Math.round(x)) || !Number.isSafeInteger(Math.round(y)) ||
      !Number.isSafeInteger(rotation) || rotation < 0 || rotation > 3) return null;
  const originX = Math.round(x);
  const originY = Math.round(y);
  if (templateId === "raft_2x2") return {
    kind: "raft",
    tiles: [{ x: originX, y: originY }, { x: originX + 1, y: originY }, { x: originX, y: originY + 1 }, { x: originX + 1, y: originY + 1 }],
    pieces: [], costs: { raft: 1 }
  };
  if (templateId === "camp_corner") {
    const fire = rotateOffset(1, 0, rotation);
    return {
      kind: "camp_corner",
      tiles: [{ x: originX, y: originY }, { x: originX + fire.x, y: originY + fire.y }],
      pieces: [{ type: "foundation", x: originX, y: originY, rotation: 0 }, { type: "chest", x: originX, y: originY, rotation: 0 }],
      placedItems: [{ type: "campfire", x: originX + fire.x, y: originY + fire.y }],
      costs: { wood: 9, campfire: 1 }
    };
  }

  const cells = [];
  for (let dy = 0; dy < 2; dy += 1) for (let dx = 0; dx < 2; dx += 1) {
    const offset = rotateOffset(dx, dy, rotation);
    cells.push({ x: originX + offset.x, y: originY + offset.y });
  }
  const cellSet = new Set(cells.map((cell) => cell.x + "," + cell.y));
  const edges = [];
  const neighborOffsets = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const cell of cells) {
    for (let edge = 0; edge < 4; edge += 1) {
      const [dx, dy] = neighborOffsets[edge];
      if (!cellSet.has((cell.x + dx) + "," + (cell.y + dy))) edges.push({ type: "wall", x: cell.x, y: cell.y, rotation: edge });
    }
  }
  const doorEdge = edges.findIndex((edge) => edge.rotation === 0);
  if (doorEdge >= 0) edges[doorEdge] = { ...edges[doorEdge], type: "door" };
  const pieces = [
    ...cells.map((cell) => ({ type: "foundation", ...cell, rotation: 0 })),
    ...edges,
    ...cells.map((cell) => ({ type: "roof", ...cell, rotation: 0 }))
  ];
  return { kind: "hut_2x2", tiles: cells, pieces, placedItems: [], costs: { wood: 45 } };
}

export function getBuildPlanPreview(state, plan) {
  if (!state || !plan || !Array.isArray(plan.pieces)) return { valid: false, reason: "invalid_input" };
  if (plan.tiles.some((tile) => Math.hypot(tile.x - state.player.x, tile.y - state.player.y) > BUILD_RANGE)) {
    return { valid: false, reason: "out_of_reach" };
  }
  if (plan.kind === "item") {
    const tile = plan.tiles[0];
    if (!isLand(state.island, tile.x, tile.y)) return { valid: false, reason: "not_land" };
    if (!isBuildTileClear(state, tile.x, tile.y)) return { valid: false, reason: "occupied" };
    if (plan.itemType === "crab_trap") {
      const shoreline = !isLand(state.island, tile.x - 1, tile.y) || !isLand(state.island, tile.x + 1, tile.y) || !isLand(state.island, tile.x, tile.y - 1) || !isLand(state.island, tile.x, tile.y + 1);
      if (!shoreline) return { valid: false, reason: "not_shoreline" };
    }
    if ((state.placedObjects || []).some((object) => object.type === plan.itemType && object.x === tile.x && object.y === tile.y)) return { valid: false, reason: "occupied" };
    return hasBuildMaterials(state, plan.costs) ? { valid: true, reason: null, cost: plan.costs, plan } : { valid: false, reason: "missing_materials", cost: plan.costs };
  }
  if (plan.kind === "raft") {
    const cells = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => [plan.tiles[0].x + dx, plan.tiles[0].y + dy]);
    if (cells.some(([x, y]) => x < 0 || y < 0 || x >= state.island.size || y >= state.island.size || isLand(state.island, x, y))) return { valid: false, reason: "not_water" };
    const overlapsRaft = (state.placedObjects || []).some((raft) => {
      if (raft.type !== "raft") return false;
      const width = raft.width || raft.size || 2;
      const height = raft.height || raft.size || 2;
      return plan.tiles[0].x < raft.x + width && plan.tiles[0].x + 2 > raft.x &&
        plan.tiles[0].y < raft.y + height && plan.tiles[0].y + 2 > raft.y;
    });
    if (overlapsRaft) return { valid: false, reason: "occupied" };
    const touchesShore = cells.some(([x, y]) =>
      isLand(state.island, x - 1, y) || isLand(state.island, x + 1, y) ||
      isLand(state.island, x, y - 1) || isLand(state.island, x, y + 1));
    const touchesRaft = (state.placedObjects || []).some((raft) => {
      if (raft.type !== "raft") return false;
      const width = raft.width || raft.size || 2;
      const height = raft.height || raft.size || 2;
      return cells.some(([x, y]) =>
        (x === raft.x - 1 && y >= raft.y && y < raft.y + height) ||
        (x === raft.x + width && y >= raft.y && y < raft.y + height) ||
        (y === raft.y - 1 && x >= raft.x && x < raft.x + width) ||
        (y === raft.y + height && x >= raft.x && x < raft.x + width));
    });
    if (!touchesShore && !touchesRaft) return { valid: false, reason: "raft_requires_shore" };
    return hasBuildMaterials(state, plan.costs)
      ? { valid: true, reason: null, cost: plan.costs, plan }
      : { valid: false, reason: "missing_materials", cost: plan.costs };
  }
  if (plan.tiles.some((tile) => !isLand(state.island, tile.x, tile.y))) return { valid: false, reason: "not_land" };
  for (const item of plan.placedItems || []) {
    if (!isBuildTileClear(state, item.x, item.y)) return { valid: false, reason: "occupied" };
  }
  const simulated = { ...state, buildings: [...state.buildings] };
  for (const piece of plan.pieces) {
    const result = getBuildingPreview({ ...simulated, inventory: state.inventory }, piece.type, piece.x, piece.y, piece.rotation);
    if (!result.valid && result.reason !== "missing_materials") return result;
    simulated.buildings.push({ id: "preview-" + simulated.buildings.length, ...piece });
  }
  if (!hasBuildMaterials(state, plan.costs)) return { valid: false, reason: "missing_materials", cost: plan.costs };
  return { valid: true, reason: null, cost: plan.costs, plan };
}

function refundToStorageOrWorld(state, id, amount, x, y) {
  let remaining = amount;
  for (const chest of state.buildings || []) {
    if (remaining <= 0) break;
    if (chest.type !== "chest" || !chest.storage) continue;
    const free = Math.max(0, STORAGE_CAPACITY - storageCount(chest.storage));
    const stored = Math.min(free, remaining);
    if (stored > 0) {
      chest.storage[id] = (chest.storage[id] || 0) + stored;
      remaining -= stored;
    }
  }
  if (remaining > 0 && addItem(state.inventory, id, remaining)) return;
  if (remaining > 0) {
    if (!Array.isArray(state.groundItems)) state.groundItems = [];
    if (!Number.isSafeInteger(state.nextGroundItemId)) state.nextGroundItemId = 1;
    state.groundItems.push({ id: "drop-" + state.nextGroundItemId++, type: id, amount: remaining, x: Math.round(x), y: Math.round(y) });
  }
}

export function demolishBuildingPiece(state, pieceId) {
  if (!state || !Array.isArray(state.buildings)) return { ok: false, reason: "invalid_state" };
  const index = state.buildings.findIndex((piece) => piece.id === pieceId);
  if (index < 0) return { ok: false, reason: "not_found" };
  const target = state.buildings[index];
  if (target.type === "foundation" && state.buildings.some((piece) =>
    piece.id !== target.id && piece.x === target.x && piece.y === target.y &&
    ["wall", "door", "roof", "chest"].includes(piece.type))) {
    return { ok: false, reason: "has_attached_parts" };
  }
  const [piece] = state.buildings.splice(index, 1);
  if (piece.type === "chest" && piece.storage) {
    for (const [id, amount] of Object.entries(piece.storage)) {
      if (Number.isSafeInteger(amount) && amount > 0) refundToStorageOrWorld(state, id, amount, piece.x, piece.y);
    }
  }
  const original = { ...(BUILDING_COSTS[piece.type] || {}) };
  if (piece.upgradeLevel === 2) {
    for (const [id, amount] of Object.entries(BUILDING_UPGRADE_COSTS[piece.type] || {})) {
      original[id] = (original[id] || 0) + amount;
    }
  }
  const refund = Object.fromEntries(Object.entries(original)
    .map(([id, amount]) => [id, Math.floor(amount * 0.5)])
    .filter(([, amount]) => amount > 0));
  for (const [id, amount] of Object.entries(refund)) refundToStorageOrWorld(state, id, amount, piece.x, piece.y);
  return { ok: true, piece, refund };
}

const PLACED_OBJECT_COSTS = Object.freeze({
  campfire: Object.freeze({ wood: 4, stone: 2 }),
  crab_trap: Object.freeze({ wood: 3, fiber: 3 }),
  raft: Object.freeze({ driftwood: 5, liana: 3, fiber: 4 })
});

export function demolishPlacedObject(state, objectId) {
  if (!state || !Array.isArray(state.placedObjects)) return { ok: false, reason: "invalid_state" };
  const index = state.placedObjects.findIndex((object) => object.id === objectId);
  if (index < 0) return { ok: false, reason: "not_found" };
  const object = state.placedObjects[index];
  if (object.type === "raft" && state.activeRaftId === object.id) return { ok: false, reason: "raft_occupied" };
  state.placedObjects.splice(index, 1);
  if (state.activeRaftId === object.id) state.activeRaftId = null;
  const refund = Object.fromEntries(Object.entries(PLACED_OBJECT_COSTS[object.type] || {})
    .map(([id, amount]) => [id, Math.floor(amount * 0.5)])
    .filter(([, amount]) => amount > 0));
  for (const [id, amount] of Object.entries(refund)) refundToStorageOrWorld(state, id, amount, object.x, object.y);
  return { ok: true, object, refund };
}



export function placeBuildPlan(state, plan) {
  const preview = getBuildPlanPreview(state, plan);
  if (!preview.valid) return { ok: false, reason: preview.reason, preview };
  if (!spendBuildMaterials(state, plan.costs)) return { ok: false, reason: "missing_materials", preview };
  const created = [];
  if (plan.kind === "item") {
    const object = { id: "placed-" + state.nextPlacedObjectId++, type: plan.itemType, x: plan.tiles[0].x, y: plan.tiles[0].y };
    state.placedObjects.push(object);
    created.push(object);
  } else if (plan.kind === "raft") {
    const raft = {
      id: "placed-" + state.nextPlacedObjectId++,
      type: "raft", size: 2, width: 2, height: 2,
      x: plan.tiles[0].x, y: plan.tiles[0].y,
      heading: { x: 1, y: 0 }, anchored: false
    };
    state.placedObjects.push(raft);
    created.push(raft);
  } else {
    for (const spec of plan.pieces) {
      const piece = {
        id: "building-" + state.nextBuildingId++,
        type: spec.type, x: spec.x, y: spec.y, rotation: spec.rotation,
        ...(spec.type === "door" ? { open: false } : {}),
        ...(spec.type === "chest" ? { storage: createStorageInventory() } : {})
      };
      state.buildings.push(piece);
      created.push(piece);
    }
    for (const spec of plan.placedItems || []) {
      const object = { id: "placed-" + state.nextPlacedObjectId++, type: spec.type, x: spec.x, y: spec.y };
      state.placedObjects.push(object);
      created.push(object);
    }
  }
  return { ok: true, created, plan };
}


export function getBuildSelectionPlan(selection, x, y, rotation = 0) {
  if (selection?.template) return getBuildTemplatePlan(selection.template, x, y, rotation);
  if (!selection?.type) return null;
  if (selection.type === "raft") {
    const raftX = Math.round(x);
    const raftY = Math.round(y);
    return {
      kind: "raft",
      tiles: [{ x: raftX, y: raftY }, { x: raftX + 1, y: raftY }, { x: raftX, y: raftY + 1 }, { x: raftX + 1, y: raftY + 1 }],
      pieces: [], costs: selection.cost
    };
  }
  if (selection.type === "campfire" || selection.type === "crab_trap") {
    return { kind: "item", itemType: selection.type, tiles: [{ x: Math.round(x), y: Math.round(y) }], pieces: [], costs: selection.cost };
  }
  return {
    kind: "piece", type: selection.type,
    tiles: [{ x: Math.round(x), y: Math.round(y) }],
    pieces: [{ type: selection.type, x: Math.round(x), y: Math.round(y), rotation }],
    costs: selection.cost
  };
}
