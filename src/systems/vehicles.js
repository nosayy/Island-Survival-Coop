import { isLand } from "../world/islandGen.js";

export const RAFT_SPEED = 2.15;
const INTERACTION_RANGE = 2.1;
const RAFT_SIZE = 2;

function isValidRaft(state, raft) {
  return Boolean(raft && raft.type === "raft" &&
    Array.isArray(state?.placedObjects) && state.placedObjects.includes(raft));
}

function raftCenter(raft) {
  return { x: raft.x + RAFT_SIZE / 2, y: raft.y + RAFT_SIZE / 2 };
}

function raftCells(x, y) {
  const left = Math.floor(x);
  const top = Math.floor(y);
  return [
    [left, top], [left + 1, top],
    [left, top + 1], [left + 1, top + 1]
  ];
}

function overlapsRaft(x, y, other) {
  return other.type === "raft" &&
    x < other.x + RAFT_SIZE && x + RAFT_SIZE > other.x &&
    y < other.y + RAFT_SIZE && y + RAFT_SIZE > other.y;
}

function hasWaterFootprint(state, x, y) {
  const size = state.island?.size;
  if (!Number.isFinite(size) || x < 0 || y < 0 ||
      Math.floor(x) + 1 >= size || Math.floor(y) + 1 >= size) return false;
  return raftCells(x, y).every(([cellX, cellY]) => !isLand(state.island, cellX, cellY));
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
  const offsets = [
    [-1, 0], [-1, 1], [2, 0], [2, 1],
    [0, -1], [1, -1], [0, 2], [1, 2],
    [-1, -1], [2, -1], [-1, 2], [2, 2]
  ].sort((a, b) =>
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

export function moveRaft(state, raft, dx, dy) {
  if (!isValidRaft(state, raft) || getActiveRaft(state) !== raft ||
      !Number.isFinite(dx) || !Number.isFinite(dy)) {
    return { ok: false, reason: "invalid_raft" };
  }
  const nextX = raft.x + dx;
  const nextY = raft.y + dy;
  if (!hasWaterFootprint(state, nextX, nextY)) {
    return { ok: false, reason: "blocked" };
  }
  const occupied = state.placedObjects.some((object) =>
    object.id !== raft.id && overlapsRaft(nextX, nextY, object)
  );
  if (occupied) return { ok: false, reason: "blocked" };

  raft.x = nextX;
  raft.y = nextY;
  if (Math.hypot(dx, dy) > 0.0001) {
    const length = Math.hypot(dx, dy);
    raft.heading = { x: dx / length, y: dy / length };
  }
  const center = raftCenter(raft);
  state.player.x = center.x;
  state.player.y = center.y;
  return { ok: true, x: center.x, y: center.y };
}
