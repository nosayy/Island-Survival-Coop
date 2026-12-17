function orient(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function onSegment(ax, ay, bx, by, px, py) {
  return px >= Math.min(ax, bx) - 1e-6 && px <= Math.max(ax, bx) + 1e-6 &&
    py >= Math.min(ay, by) - 1e-6 && py <= Math.max(ay, by) + 1e-6;
}

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const o1 = orient(ax, ay, bx, by, cx, cy);
  const o2 = orient(ax, ay, bx, by, dx, dy);
  const o3 = orient(cx, cy, dx, dy, ax, ay);
  const o4 = orient(cx, cy, dx, dy, bx, by);
  if (((o1 > 1e-6 && o2 < -1e-6) || (o1 < -1e-6 && o2 > 1e-6)) &&
      ((o3 > 1e-6 && o4 < -1e-6) || (o3 < -1e-6 && o4 > 1e-6))) {
    return true;
  }
  if (Math.abs(o1) <= 1e-6 && onSegment(ax, ay, bx, by, cx, cy)) return true;
  if (Math.abs(o2) <= 1e-6 && onSegment(ax, ay, bx, by, dx, dy)) return true;
  if (Math.abs(o3) <= 1e-6 && onSegment(cx, cy, dx, dy, ax, ay)) return true;
  if (Math.abs(o4) <= 1e-6 && onSegment(cx, cy, dx, dy, bx, by)) return true;
  return false;
}

function getBoundarySegment(piece) {
  switch (piece.orientation) {
    case "N": return [piece.gx, piece.gy, piece.gx + 1, piece.gy];
    case "E": return [piece.gx + 1, piece.gy, piece.gx + 1, piece.gy + 1];
    case "S": return [piece.gx, piece.gy + 1, piece.gx + 1, piece.gy + 1];
    case "W": return [piece.gx, piece.gy, piece.gx, piece.gy + 1];
    default: return null;
  }
}

/**
 * Checks whether a structural wall/window/closed door obstructs interaction reach
 * between (ax, ay) and (bx, by) on floorLevel (not directional LOS fog).
 */
export function hasClearInteractionLine(ax, ay, bx, by, floorLevel, building, ignorePieceId = null) {
  if (!building?.pieces) return true;
  for (const piece of building.pieces) {
    if (piece.floorLevel !== floorLevel) continue;
    if (ignorePieceId !== null && piece.id === ignorePieceId) continue;
    const isBlocker = piece.type === "wall" || piece.type === "window" ||
      (piece.type === "door" && piece.blocksMovement);
    if (!isBlocker) continue;
    const seg = getBoundarySegment(piece);
    if (!seg) continue;
    if (segmentsIntersect(ax, ay, bx, by, seg[0], seg[1], seg[2], seg[3])) {
      return false;
    }
  }
  return true;
}

/**
 * Floor-aware, obstruction-checked 2.5D Interaction System for doors, pickups,
 * containers, and interactive world stations.
 */
export class InteractionSystem {
  constructor({ eventBus = null, defaultReach = 1.9 } = {}) {
    this.eventBus = eventBus;
    this.defaultReach = defaultReach;
    this.targets = new Map();
  }

  registerTarget(target) {
    if (!target || !target.id) throw new TypeError("Interaction target requires an id");
    this.targets.set(target.id, {
      reach: this.defaultReach,
      priority: 1,
      floorLevel: 0,
      enabled: true,
      ...target
    });
    return this.targets.get(target.id);
  }

  unregisterTarget(id) {
    return this.targets.delete(id);
  }

  getTarget(id) {
    return this.targets.get(id) ?? null;
  }

  canInteract(actor, target, building = null) {
    if (!actor || !target || target.enabled === false) return false;
    const floorLevel = actor.floorLevel ?? 0;
    const targetFloor = target.floorLevel ?? 0;
    if (targetFloor !== floorLevel && !target.allowAdjacentFloors) return false;
    const reach = target.reach ?? this.defaultReach;
    const distance = Math.hypot(target.x - actor.x, target.y - actor.y);
    if (distance > reach) return false;
    if (target.requireClearLine !== false && building) {
      return hasClearInteractionLine(
        actor.x, actor.y, target.x, target.y, floorLevel, building, target.ignorePieceId ?? null
      );
    }
    return true;
  }

  findBestTarget(actor, { building = null, extraTargets = [] } = {}) {
    if (!actor) return null;
    let best = null;
    let bestScore = -Infinity;

    const inspect = (target) => {
      if (!this.canInteract(actor, target, building)) return;
      const dist = Math.hypot(target.x - actor.x, target.y - actor.y);
      const priority = target.priority ?? 1;
      const score = priority * 10 - dist;
      if (score > bestScore) {
        bestScore = score;
        best = {
          target,
          distance: Number(dist.toFixed(3)),
          label: typeof target.getLabel === "function" ? target.getLabel(actor) : (target.label ?? target.id)
        };
      }
    };

    for (const target of this.targets.values()) inspect(target);
    for (const target of extraTargets) inspect(target);
    return best;
  }

  execute(actor, target, context = {}) {
    if (!target || !this.canInteract(actor, target, context.building ?? null)) {
      return { ok: false, reason: "unreachable" };
    }
    let result = { ok: true };
    if (typeof target.onInteract === "function") {
      const outcome = target.onInteract(actor, context);
      if (outcome && typeof outcome === "object") result = { ok: true, ...outcome };
      else if (outcome === false) result = { ok: false, reason: "declined" };
    }
    if (result.ok) {
      this.eventBus?.emit("interaction:executed", {
        actorId: actor.id ?? "player",
        targetId: target.id,
        kind: target.kind ?? "generic",
        result
      });
    }
    return result;
  }
}
