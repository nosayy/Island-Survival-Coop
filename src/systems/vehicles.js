import { isLand } from "../world/islandGen.js";

export const RAFT_SPEED = 2.15;
const INTERACTION_RANGE = 1.65;

function isValidRaft(state, raft) {
  return Boolean(raft && raft.type === "raft" &&
    Array.isArray(state?.placedObjects) && state.placedObjects.includes(raft));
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
    .map((raft) => ({ raft, distance: Math.hypot(
      state.player.x - raft.x, state.player.y - raft.y
    ) }))
    .filter((entry) => entry.distance <= range)
    .sort((a, b) => a.distance - b.distance)[0]?.raft ?? null;
}

export function boardRaft(state, raft) {
  if (!state?.player || !isValidRaft(state, raft)) {
    return { ok: false, reason: "invalid_raft" };
  }
  if (getActiveRaft(state)) return { ok: false, reason: "already_aboard" };
  const distance = Math.hypot(state.player.x - raft.x, state.player.y - raft.y);
  if (distance > INTERACTION_RANGE) return { ok: false, reason: "too_far" };

  state.activeRaftId = raft.id;
  state.player.x = raft.x;
  state.player.y = raft.y;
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
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, 1], [1, -1], [-1, -1]
  ].sort((a, b) =>
    (b[0] * facing.x + b[1] * facing.y) -
    (a[0] * facing.x + a[1] * facing.y)
  );

  const landing = offsets
    .map(([dx, dy]) => ({ x: Math.round(raft.x) + dx, y: Math.round(raft.y) + dy }))
    .find((tile) => isLand(state.island, tile.x, tile.y) &&
      !state.placedObjects.some((object) =>
        object.id !== raft.id && Math.hypot(object.x - tile.x, object.y - tile.y) < 0.55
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
  const size = state.island?.size;
  if (!Number.isFinite(size) || nextX < 0 || nextY < 0 ||
      nextX > size - 1 || nextY > size - 1 ||
      isLand(state.island, nextX, nextY)) {
    return { ok: false, reason: "blocked" };
  }
  const occupied = state.placedObjects.some((object) =>
    object.id !== raft.id && object.type === "raft" &&
    Math.hypot(object.x - nextX, object.y - nextY) < 0.9
  );
  if (occupied) return { ok: false, reason: "blocked" };

  raft.x = nextX;
  raft.y = nextY;
  if (Math.hypot(dx, dy) > 0.0001) {
    const length = Math.hypot(dx, dy);
    raft.heading = { x: dx / length, y: dy / length };
  }
  state.player.x = raft.x;
  state.player.y = raft.y;
  return { ok: true, x: raft.x, y: raft.y };
}
