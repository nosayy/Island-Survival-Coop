import { getBuildingEdgeProperties, getFloorTile } from "../world/building/MultiFloorBuilding.js";
import { terrainSpeedMultiplier } from "../engine/physics.js";

const CARDINALS = Object.freeze([
  { dir: "N", dx: 0, dy: -1, cost: 1 },
  { dir: "E", dx: 1, dy: 0, cost: 1 },
  { dir: "S", dx: 0, dy: 1, cost: 1 },
  { dir: "W", dx: -1, dy: 0, cost: 1 }
]);

const STAIR_DELTAS = Object.freeze({ N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] });

class MinHeap {
  constructor() {
    this.items = [];
  }
  push(node) {
    this.items.push(node);
    this._bubbleUp(this.items.length - 1);
  }
  pop() {
    if (this.items.length === 0) return null;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this._sinkDown(0);
    }
    return top;
  }
  get size() {
    return this.items.length;
  }
  _bubbleUp(index) {
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.items[parent].f <= this.items[index].f) break;
      [this.items[parent], this.items[index]] = [this.items[index], this.items[parent]];
      index = parent;
    }
  }
  _sinkDown(index) {
    const len = this.items.length;
    while (true) {
      let smallest = index;
      const left = index * 2 + 1;
      const right = left + 1;
      if (left < len && this.items[left].f < this.items[smallest].f) smallest = left;
      if (right < len && this.items[right].f < this.items[smallest].f) smallest = right;
      if (smallest === index) break;
      [this.items[index], this.items[smallest]] = [this.items[smallest], this.items[index]];
      index = smallest;
    }
  }
}

function nodeKey(gx, gy, floorLevel) {
  return floorLevel + ":" + gx + "," + gy;
}

function isCellOccupiedBySolid(gx, gy, floorLevel, spatialGrid, building, ignoreEntity, scratch) {
  if (building?.furniture) {
    for (const f of building.furniture) {
      if (f.collision && f.floorLevel === floorLevel && f.gx === gx && f.gy === gy) {
        return true;
      }
    }
  }
  if (!spatialGrid) return false;
  const cx = gx + 0.5;
  const cy = gy + 0.5;
  scratch.length = 0;
  spatialGrid.queryNeighborhood(cx, cy, scratch, floorLevel);
  for (let i = 0; i < scratch.length; i += 1) {
    const entity = scratch[i];
    if (!entity || !entity.solid || entity === ignoreEntity) continue;
    if ((entity.floorLevel ?? 0) !== floorLevel) continue;
    // Boundary edges are checked explicitly via getBuildingEdgeProperties.
    if (["room-wall", "room-door", "room-railing", "stairwell-collider"].includes(entity.type)) continue;
    if (entity.collisionShape === "box") {
      const hw = (entity.collisionWidth ?? 0.5) * 0.5;
      const hh = (entity.collisionHeight ?? 0.5) * 0.5;
      if (Math.abs(cx - entity.x) < hw + 0.16 && Math.abs(cy - entity.y) < hh + 0.16) {
        return true;
      }
    } else {
      const r = entity.collisionRadius ?? 0.22;
      if (Math.hypot(cx - entity.x, cy - entity.y) < r + 0.12) {
        return true;
      }
    }
  }
  return false;
}

function isWalkableCell(gx, gy, floorLevel, island, building, spatialGrid, ignoreEntity, scratch, allowStartOrGoal = false) {
  if (gx < 0 || gy < 0 || gx >= island.width || gy >= island.height) return false;
  if (floorLevel === 0) {
    if (island.isBlocked(gx, gy)) return false;
  } else {
    if (!building || !building.floorLookup.get(floorLevel + ":" + gx + "," + gy)) return false;
  }
  if (!allowStartOrGoal && isCellOccupiedBySolid(gx, gy, floorLevel, spatialGrid, building, ignoreEntity, scratch)) {
    return false;
  }
  return true;
}

function canCrossEdge(gx, gy, floorLevel, direction, building, allowClosedDoors) {
  if (!building || !building.bounds || floorLevel > 0) return true;
  const inside = (x, y) =>
    x >= building.bounds.minX && x < building.bounds.maxX &&
    y >= building.bounds.minY && y < building.bounds.maxY;
  const [dx, dy] = STAIR_DELTAS[direction];
  const nx = gx + dx, ny = gy + dy;
  if (!inside(gx, gy) && !inside(nx, ny)) return true;

  const edge = getBuildingEdgeProperties(building, gx, gy, floorLevel, direction);
  if (!edge.blocksMovement) return true;
  return allowClosedDoors && edge.type === "door";
}

function buildStairLinkMap(building) {
  const map = new Map();
  if (!building?.stairs) return map;
  for (const stair of building.stairs) {
    if (stair.isLanding) continue;
    const baseKey = nodeKey(stair.gx, stair.gy, stair.floorLevel);
    const upperKey = nodeKey(stair.gx, stair.gy, stair.toFloor);

    if (!map.has(baseKey)) map.set(baseKey, []);
    if (!map.has(upperKey)) map.set(upperKey, []);
    map.get(baseKey).push({ gx: stair.gx, gy: stair.gy, floorLevel: stair.toFloor, cost: 1.5, stairId: stair.stairId });
    map.get(upperKey).push({ gx: stair.gx, gy: stair.gy, floorLevel: stair.floorLevel, cost: 1.5, stairId: stair.stairId });
  }
  return map;
}

/**
 * Multi-floor grid A* pathfinder across island terrain, building doorways,
 * and staircases. Returns world-centered waypoints [{ x, y, floorLevel, stairId? }].
 */
export function findPath({
  island,
  building = null,
  spatialGrid = null,
  start,
  goal,
  maxNodes = 2500,
  allowClosedDoors = false,
  ignoreEntity = null
}) {
  if (!island || !start || !goal) return { found: false, path: [], expandedNodes: 0 };
  const sx = Math.floor(start.x);
  const sy = Math.floor(start.y);
  const sf = start.floorLevel ?? 0;
  const gx = Math.floor(goal.x);
  const gy = Math.floor(goal.y);
  const gf = goal.floorLevel ?? 0;

  const scratch = [];
  if (!isWalkableCell(sx, sy, sf, island, building, spatialGrid, ignoreEntity, scratch, true) ||
      !isWalkableCell(gx, gy, gf, island, building, spatialGrid, ignoreEntity, scratch, false)) {
    return { found: false, path: [], expandedNodes: 0 };
  }

  const startKey = nodeKey(sx, sy, sf);
  const goalKey = nodeKey(gx, gy, gf);
  if (startKey === goalKey) {
    return { found: true, path: [{ x: gx + 0.5, y: gy + 0.5, floorLevel: gf }], expandedNodes: 0 };
  }

  const stairLinks = buildStairLinkMap(building);
  const open = new MinHeap();
  const gScore = new Map([[startKey, 0]]);
  const cameFrom = new Map();
  const closed = new Set();

  const heuristic = (x, y, f) => Math.abs(x - gx) + Math.abs(y - gy) + Math.abs(f - gf) * 4;
  open.push({ key: startKey, gx: sx, gy: sy, floorLevel: sf, g: 0, f: heuristic(sx, sy, sf) });

  let expanded = 0;
  while (open.size > 0 && expanded < maxNodes) {
    const current = open.pop();
    if (!current || closed.has(current.key)) continue;
    if (current.key === goalKey) {
      const reversed = [];
      let traceKey = current.key;
      let nodeInfo = { gx: current.gx, gy: current.gy, floorLevel: current.floorLevel, stairId: null };
      while (traceKey) {
        reversed.push({
          x: nodeInfo.gx + 0.5,
          y: nodeInfo.gy + 0.5,
          floorLevel: nodeInfo.floorLevel,
          ...(nodeInfo.stairId ? { stairId: nodeInfo.stairId } : {})
        });
        const prev = cameFrom.get(traceKey);
        if (!prev) break;
        traceKey = prev.parentKey;
        nodeInfo = prev;
      }
      reversed.reverse();
      return { found: true, path: reversed, expandedNodes: expanded };
    }
    closed.add(current.key);
    expanded += 1;

    for (const step of CARDINALS) {
      const nx = current.gx + step.dx;
      const ny = current.gy + step.dy;
      const nf = current.floorLevel;
      const nKey = nodeKey(nx, ny, nf);
      if (closed.has(nKey)) continue;
      if (!isWalkableCell(nx, ny, nf, island, building, spatialGrid, ignoreEntity, scratch, false)) continue;
      if (!canCrossEdge(current.gx, current.gy, nf, step.dir, building, allowClosedDoors)) continue;

      const speedMult = nf === 0 ? Math.max(0.35, terrainSpeedMultiplier(island, nx, ny)) : 1;
      const stepCost = step.cost / speedMult;
      const tentativeG = current.g + stepCost;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        gScore.set(nKey, tentativeG);
        cameFrom.set(nKey, { parentKey: current.key, gx: nx, gy: ny, floorLevel: nf, stairId: null });
        open.push({ key: nKey, gx: nx, gy: ny, floorLevel: nf, g: tentativeG, f: tentativeG + heuristic(nx, ny, nf) });
      }
    }

    const stairTargets = stairLinks.get(current.key);
    if (stairTargets) {
      for (const link of stairTargets) {
        const lKey = nodeKey(link.gx, link.gy, link.floorLevel);
        if (closed.has(lKey)) continue;
        const tentativeG = current.g + link.cost;
        if (tentativeG < (gScore.get(lKey) ?? Infinity)) {
          gScore.set(lKey, tentativeG);
          cameFrom.set(lKey, { parentKey: current.key, gx: link.gx, gy: link.gy, floorLevel: link.floorLevel, stairId: link.stairId });
          open.push({ key: lKey, gx: link.gx, gy: link.gy, floorLevel: link.floorLevel, g: tentativeG, f: tentativeG + heuristic(link.gx, link.gy, link.floorLevel) });
        }
      }
    }
  }

  return { found: false, path: [], expandedNodes: expanded };
}
