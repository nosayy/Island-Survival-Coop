import { moveWithSliding } from "../engine/physics.js";
import { getFacingIndexFromWorldVector } from "../entities/playerMovement.js";
import { FLOOR_HEIGHT_PX } from "../math/isometric.js";
import { findPath } from "./PathfindingSystem.js";
import { getAnimalPerception } from "./AnimalPerceptionSystem.js";

/**
 * Reusable AI Controller and Agent State Machine for Archipelago Engine.
 * Supports idle, patrol, wander, chase, and return states driven by multi-floor A*.
 */
export class AiSystem {
  constructor({ eventBus = null } = {}) {
    this.eventBus = eventBus;
    this.agents = new Map();
    this.collisionScratch = [];
    this.elapsedTime = 0;
  }

  createAgent({
    id,
    type = "scout",
    x,
    y,
    floorLevel = 0,
    elevation = 0,
    speed = 2.0,
    collisionRadius = 0.22,
    state = "patrol",
    patrolPoints = [],
    aggroRadius = 0,
    leashRadius = 14,
    animalProfile = null,
    species = null,
    senses = null
  }) {
    if (!id) throw new TypeError("AI agent requires an id");
    const agent = {
      id,
      type,
      x,
      y,
      pivotWorldX: x,
      pivotWorldY: y,
      floorLevel,
      elevation,
      wz: floorLevel * FLOOR_HEIGHT_PX,
      sortDepth: x + y,
      speed,
      collisionShape: "circle",
      collisionRadius,
      solid: true,
      state,
      homeX: x,
      homeY: y,
      homeFloor: floorLevel,
      patrolPoints: patrolPoints.map(p => ({ x: p.x, y: p.y, floorLevel: p.floorLevel ?? 0 })),
      patrolIndex: 0,
      aggroRadius,
      leashRadius,
      animalProfile,
      species,
      senses: animalProfile ? { visionRange: 9, visionHalfAngle: Math.PI * 0.31, hearingRange: 10, smellRange: 13, ...(senses ?? {}) } : null,
      perception: null,
      alertTimer: 0,
      investigateTimer: 0,
      lastSeenTimer: 0,
      lastKnownTarget: null,
      fleeTarget: null,
      path: [],
      pathIndex: 0,
      repathTimer: 0,
      waitTimer: 0,
      facingIndex: 4,
      velocityX: 0,
      velocityY: 0,
      terrain: "grass",
      rippleTime: 0
    };
    this.agents.set(id, agent);
    return agent;
  }

  removeAgent(id) {
    return this.agents.delete(id);
  }

  getAgent(id) {
    return this.agents.get(id) ?? null;
  }

  setTargetPath(agent, target, context) {
    const result = findPath({
      island: context.island,
      building: context.building ?? null,
      spatialGrid: context.spatialGrid ?? null,
      start: { x: agent.x, y: agent.y, floorLevel: agent.floorLevel },
      goal: { x: target.x, y: target.y, floorLevel: target.floorLevel ?? 0 },
      maxNodes: context.maxNodes ?? 900,
      allowClosedDoors: false,
      ignoreEntity: agent
    });
    if (result.found && result.path.length > 0) {
      agent.path = result.path;
      agent.pathIndex = result.path.length > 1 ? 1 : 0;
      return true;
    }
    agent.path = [];
    agent.pathIndex = 0;
    return false;
  }

  _setState(agent, nextState) {
    if (agent.state === nextState) return;
    const prev = agent.state;
    agent.state = nextState;
    this.eventBus?.emit("ai:stateChanged", { agentId: agent.id, from: prev, to: nextState });
  }

  _setFleePath(agent, player, context) {
    const baseAngle = Math.atan2(agent.y - player.y || 0.001, agent.x - player.x || 0.001);
    for (const offset of [0, 0.55, -0.55, 1.1, -1.1, Math.PI]) {
      const angle = baseAngle + offset;
      const target = { x: agent.x + Math.cos(angle) * 5.5, y: agent.y + Math.sin(angle) * 5.5, floorLevel: agent.floorLevel };
      const tile = context.island.getTile(Math.floor(target.x), Math.floor(target.y));
      if (!tile || tile.material === "water") continue;
      if (this.setTargetPath(agent, target, context)) { agent.fleeTarget = target; return true; }
    }
    agent.fleeTarget = null;
    return false;
  }

  _updateAnimalBehavior(agent, dt, context) {
    const player = context.player;
    if (!player) return;
    const perception = getAnimalPerception(agent, player, {
      building: context.building, worldTime: this.elapsedTime, windSeed: context.island.seed ?? 1847
    });
    agent.perception = perception;
    if (agent.animalProfile === "shy") {
      if (perception.detected) {
        agent.alertTimer = 2.5;
        if (agent.state !== "flee") { this._setState(agent, "flee"); agent.path = []; agent.repathTimer = 0; }
        if (agent.repathTimer <= 0 || agent.pathIndex >= agent.path.length) {
          this._setFleePath(agent, player, context);
          agent.repathTimer = 0.8;
        }
      } else if (agent.state === "flee") {
        agent.alertTimer = Math.max(0, agent.alertTimer - dt);
        if (agent.alertTimer <= 0 && agent.pathIndex >= agent.path.length) {
          this._setState(agent, "patrol"); agent.path = []; agent.fleeTarget = null;
        }
      }
      return;
    }
    if (agent.animalProfile === "threat") {
      if (perception.sight) {
        agent.lastKnownTarget = { x: player.x, y: player.y, floorLevel: player.floorLevel ?? 0 };
        agent.lastSeenTimer = 3.5;
        if (agent.state !== "chase") { this._setState(agent, "chase"); agent.path = []; agent.repathTimer = 0; }
      } else if (agent.state === "chase") {
        agent.lastSeenTimer = Math.max(0, agent.lastSeenTimer - dt);
        if (agent.lastSeenTimer <= 0) { this._setState(agent, "investigate"); agent.investigateTimer = 4; agent.path = []; agent.repathTimer = 0; }
      } else if (perception.hearing || perception.smell) {
        agent.lastKnownTarget = { x: player.x, y: player.y, floorLevel: player.floorLevel ?? 0 };
        agent.investigateTimer = 4;
        if (agent.state !== "investigate") { this._setState(agent, "investigate"); agent.path = []; agent.repathTimer = 0; }
      } else if (agent.state === "investigate") {
        agent.investigateTimer = Math.max(0, agent.investigateTimer - dt);
        if (agent.investigateTimer <= 0 && agent.pathIndex >= agent.path.length) { this._setState(agent, "patrol"); agent.path = []; }
      }
    }
  }

  update(dt, { island, building = null, spatialGrid = null, player = null } = {}) {
    if (!island || !Number.isFinite(dt) || dt <= 0) return;
    this.elapsedTime += dt;
    for (const agent of this.agents.values()) {
      agent.repathTimer = Math.max(0, agent.repathTimer - dt);
      agent.waitTimer = Math.max(0, agent.waitTimer - dt);
      agent.rippleTime += dt;

      if (agent.animalProfile) this._updateAnimalBehavior(agent, dt, { island, building, spatialGrid, player });

      if (!agent.animalProfile && agent.aggroRadius > 0 && player && (player.floorLevel ?? 0) === agent.floorLevel) {
        const distPlayer = Math.hypot(player.x - agent.x, player.y - agent.y);
        const distHome = Math.hypot(agent.x - agent.homeX, agent.y - agent.homeY);
        if (distPlayer <= agent.aggroRadius && distHome <= agent.leashRadius) {
          this._setState(agent, "chase");
        } else if (agent.state === "chase" && (distPlayer > agent.aggroRadius * 1.45 || distHome > agent.leashRadius)) {
          this._setState(agent, "return");
          agent.path = [];
        }
      }

      if (agent.state === "idle") {
        agent.velocityX = 0;
        agent.velocityY = 0;
        continue;
      }

      if (agent.state === "chase" && player) {
        if (agent.repathTimer <= 0 || agent.pathIndex >= agent.path.length) {
          this.setTargetPath(agent, player, { island, building, spatialGrid, maxNodes: 650 });
          agent.repathTimer = 0.45;
        }
      } else if (agent.state === "investigate" && agent.lastKnownTarget) {
        if (agent.repathTimer <= 0 || agent.pathIndex >= agent.path.length) {
          this.setTargetPath(agent, agent.lastKnownTarget, { island, building, spatialGrid, maxNodes: 650 });
          agent.repathTimer = 0.75;
        }
      } else if (agent.state === "return") {
        const distHome = Math.hypot(agent.x - agent.homeX, agent.y - agent.homeY);
        if (distHome < 0.45 && agent.floorLevel === agent.homeFloor) {
          this._setState(agent, agent.patrolPoints.length > 0 ? "patrol" : "idle");
          agent.path = [];
          continue;
        }
        if (agent.repathTimer <= 0 || agent.pathIndex >= agent.path.length) {
          this.setTargetPath(agent, { x: agent.homeX, y: agent.homeY, floorLevel: agent.homeFloor }, { island, building, spatialGrid, maxNodes: 900 });
          agent.repathTimer = 0.75;
        }
      } else if (agent.state === "patrol" && agent.patrolPoints.length > 0) {
        if (agent.waitTimer > 0) {
          agent.velocityX = 0;
          agent.velocityY = 0;
          continue;
        }
        if (agent.pathIndex >= agent.path.length && agent.repathTimer <= 0) {
          const wp = agent.patrolPoints[agent.patrolIndex % agent.patrolPoints.length];
          this.setTargetPath(agent, wp, { island, building, spatialGrid, maxNodes: 900 });
          agent.repathTimer = 0.6;
        }
      }

      if (agent.pathIndex < agent.path.length) {
        const target = agent.path[agent.pathIndex];
        if (target.floorLevel !== agent.floorLevel) {
          agent.floorLevel = target.floorLevel;
          agent.wz = agent.floorLevel * FLOOR_HEIGHT_PX;
        }
        const dx = target.x - agent.x;
        const dy = target.y - agent.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.22) {
          agent.pathIndex += 1;
          if (agent.pathIndex >= agent.path.length && agent.state === "patrol" && agent.patrolPoints.length > 0) {
            agent.patrolIndex = (agent.patrolIndex + 1) % agent.patrolPoints.length;
            agent.waitTimer = 0.85;
            agent.path = [];
          }
          continue;
        }
        const step = Math.min(dist, agent.speed * dt);
        const mx = (dx / dist) * step;
        const my = (dy / dist) * step;
        agent.facingIndex = getFacingIndexFromWorldVector(dx, dy);
        const moved = moveWithSliding(agent, mx, my, island, spatialGrid, this.collisionScratch, agent.collisionRadius);
        if (!moved && agent.repathTimer <= 0) {
          agent.path = [];
          agent.repathTimer = 0.7;
          if (agent.state === "patrol" && agent.patrolPoints.length > 1) {
            agent.patrolIndex = (agent.patrolIndex + 1) % agent.patrolPoints.length;
          }
        }
        spatialGrid?.update(agent);
        agent.pivotWorldX = agent.x;
        agent.pivotWorldY = agent.y;
        agent.sortDepth = agent.x + agent.y + agent.floorLevel * 0.001;
      } else {
        agent.velocityX = 0;
        agent.velocityY = 0;
      }
    }
  }
}
