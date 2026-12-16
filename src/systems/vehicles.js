import { isLand } from "../world/islandGen.js";
import { hasItems, spendItems } from "./inventory.js";

export const RAFT_SPEED = 2.15;
const INTERACTION_RANGE = 2.1;
export const RAFT_UPGRADE_COST = Object.freeze({ driftwood: 4, liana: 3, fiber: 2 });

function raftSize(raft) { return raft.size === 3 ? 3 : 2; }

export function getRaftDimensions(raft) {
  const fallback = raftSize(raft);
  const width = Number.isSafeInteger(raft?.width) && raft.width >= 2 && raft.width <= 6
    ? raft.width : fallback;
  const height = Number.isSafeInteger(raft?.height) && raft.height >= 2 && raft.height <= 6
    ? raft.height : fallback;
  return { width, height };
}

function isValidRaft(state, raft) {
  return Boolean(raft && raft.type === "raft" &&
    Array.isArray(state?.placedObjects) && state.placedObjects.includes(raft));
}

function raftCenter(raft) {
  const { width, height } = getRaftDimensions(raft);
  return { x: raft.x + width / 2, y: raft.y + height / 2 };
}

function raftCells(x, y, width = 2, height = width) {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const cells = [];
  for (let dy = 0; dy < height; dy += 1) {
    for (let dx = 0; dx < width; dx += 1) cells.push([left + dx, top + dy]);
  }
  return cells;
}

function overlapsRaft(x, y, width, height, other) {
  const otherSize = getRaftDimensions(other);
  return other.type === "raft" &&
    x < other.x + otherSize.width && x + width > other.x &&
    y < other.y + otherSize.height && y + height > other.y;
}

function hasWaterFootprint(state, x, y, width = 2, height = width) {
  const mapSize = state.island?.size;
  if (!Number.isFinite(mapSize) || x < 0 || y < 0 ||
      Math.floor(x) + width > mapSize || Math.floor(y) + height > mapSize) return false;
  return raftCells(x, y, width, height).every(([cellX, cellY]) => !isLand(state.island, cellX, cellY));
}

export function getActiveRaft(state) {
  if (typeof state?.activeRaftId !== "string") return null;
  return state.placedObjects?.find((object) =>
    object.type === "raft" && object.id === state.activeRaftId
  ) ?? null;
}

export function findNearbyRaft(state, range = INTERACTION_RANGE) {
  if (!state?.player || !Array.isArray(state.placedObjects) ||
      !Number.isFinite(range) || range < 0) return null;
  const active = getActiveRaft(state);
  if (active) return active;
  return state.placedObjects
    .filter((object) => object.type === "raft")
    .map((raft) => {
      const center = raftCenter(raft);
      return { raft, distance: Math.hypot(
        state.player.x - center.x, state.player.y - center.y
      ) };
    })
    .filter((entry) => entry.distance <= range)
    .sort((a, b) => a.distance - b.distance)[0]?.raft ?? null;
}

export function boardRaft(state, raft) {
  if (!state?.player || !isValidRaft(state, raft)) {
    return { ok: false, reason: "invalid_raft" };
  }
  if (getActiveRaft(state)) return { ok: false, reason: "already_aboard" };
  const center = raftCenter(raft);
  const distance = Math.hypot(state.player.x - center.x, state.player.y - center.y);
  if (distance > INTERACTION_RANGE) return { ok: false, reason: "too_far" };

  state.activeRaftId = raft.id;
  state.player.x = center.x;
  state.player.y = center.y;
  state.player.stealth = false;
  return { ok: true, raft };
}

export function disembarkRaft(state) {
  const raft = getActiveRaft(state);
  if (!raft || !state?.player || !state?.island) {
    return { ok: false, reason: "not_aboard" };
  }

  const facing = state.player.facing || { x: 0, y: 1 };
  const { width, height } = getRaftDimensions(raft);
  const offsets = [];
  for (let index = 0; index < height; index += 1) {
    offsets.push([-1, index], [width, index]);
  }
  for (let index = 0; index < width; index += 1) {
    offsets.push([index, -1], [index, height]);
  }
  offsets.push([-1, -1], [width, -1], [-1, height], [width, height]);
  offsets.sort((a, b) =>
    (b[0] * facing.x + b[1] * facing.y) -
    (a[0] * facing.x + a[1] * facing.y)
  );

  const landing = offsets
    .map(([dx, dy]) => ({ x: Math.floor(raft.x) + dx, y: Math.floor(raft.y) + dy }))
    .find((tile) => isLand(state.island, tile.x, tile.y) &&
      !state.placedObjects.some((object) =>
        object.id !== raft.id && object.type !== "raft" &&
        Math.hypot(object.x - tile.x, object.y - tile.y) < 0.55
      ));

  if (!landing) return { ok: false, reason: "no_shore" };
  state.player.x = landing.x;
  state.player.y = landing.y;
  state.activeRaftId = null;
  return { ok: true, position: landing, raft };
}

function canMoveRaftTo(state, raft, x, y) {
  const { width, height } = getRaftDimensions(raft);
  if (!hasWaterFootprint(state, x, y, width, height)) return false;
  return !state.placedObjects.some((object) =>
    object.id !== raft.id && overlapsRaft(x, y, width, height, object)
  );
}

export function setRaftAnchored(state, raft, anchored = !raft?.anchored) {
  if (!isValidRaft(state, raft)) return { ok: false, reason: "invalid_raft" };
  if (getActiveRaft(state) !== raft) {
    if (!state?.player) return { ok: false, reason: "too_far" };
    const center = raftCenter(raft);
    if (Math.hypot(state.player.x - center.x, state.player.y - center.y) > INTERACTION_RANGE) {
      return { ok: false, reason: "too_far" };
    }
  }
  raft.anchored = anchored === true;
  return { ok: true, raft, anchored: raft.anchored };
}

export function moveRaft(state, raft, dx, dy) {
  if (!isValidRaft(state, raft) || getActiveRaft(state) !== raft ||
      !Number.isFinite(dx) || !Number.isFinite(dy)) {
    return { ok: false, reason: "invalid_raft" };
  }
  if (raft.anchored) return { ok: false, reason: "anchored" };

  let movement = { x: dx, y: dy };
  let nextX = raft.x + dx;
  let nextY = raft.y + dy;
  if (!canMoveRaftTo(state, raft, nextX, nextY)) {
    const axes = Math.abs(dx) >= Math.abs(dy)
      ? [{ x: dx, y: 0 }, { x: 0, y: dy }]
      : [{ x: 0, y: dy }, { x: dx, y: 0 }];
    const slide = axes.find((step) =>
      Math.hypot(step.x, step.y) > 0.000001 &&
      canMoveRaftTo(state, raft, raft.x + step.x, raft.y + step.y)
    );
    if (!slide) return { ok: false, reason: "blocked" };
    movement = slide;
    nextX = raft.x + movement.x;
    nextY = raft.y + movement.y;
  }

  raft.x = nextX;
  raft.y = nextY;
  if (Math.hypot(movement.x, movement.y) > 0.0001) {
    const length = Math.hypot(movement.x, movement.y);
    raft.heading = { x: movement.x / length, y: movement.y / length };
  }
  const center = raftCenter(raft);
  state.player.x = center.x;
  state.player.y = center.y;
  return { ok: true, x: center.x, y: center.y, slid: movement.x !== dx || movement.y !== dy };
}


export function expandRaft(state, raft) {
  if (!isValidRaft(state, raft)) return { ok: false, reason: "invalid_raft" };
  if (raftSize(raft) >= 3) return { ok: false, reason: "max_size" };
  if (state.activeRaftId && state.activeRaftId !== raft.id) {
    return { ok: false, reason: "aboard_other_raft" };
  }
  const center = raftCenter(raft);
  if (!state.activeRaftId &&
      (!state.player || Math.hypot(state.player.x - center.x, state.player.y - center.y) > 3.2)) {
    return { ok: false, reason: "too_far" };
  }
  if (!hasWaterFootprint(state, raft.x, raft.y, 3, 3)) {
    return { ok: false, reason: "blocked" };
  }
  if (state.placedObjects.some((object) =>
    object.id !== raft.id && overlapsRaft(raft.x, raft.y, 3, 3, object)
  )) return { ok: false, reason: "occupied" };
  if (!hasItems(state.inventory, RAFT_UPGRADE_COST)) {
    return { ok: false, reason: "missing_materials" };
  }
  if (!spendItems(state.inventory, RAFT_UPGRADE_COST)) {
    return { ok: false, reason: "missing_materials" };
  }

  raft.size = 3;
  raft.width = 3;
  raft.height = 3;
  const upgradedCenter = raftCenter(raft);
  if (state.activeRaftId === raft.id) {
    state.player.x = upgradedCenter.x;
    state.player.y = upgradedCenter.y;
  }
  return { ok: true, raft, size: 3 };
}
