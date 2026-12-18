import { moveWithSliding } from "../engine/physics.js";
import { getFacingIndexFromWorldVector } from "../entities/playerMovement.js";
import { FLOOR_HEIGHT_PX } from "../math/isometric.js";
import { findPath } from "./PathfindingSystem.js";
import { canAnimalHear, getAnimalPerception } from "./AnimalPerceptionSystem.js?v=terrain-wear-hide-fix-1";

export function needsPathRefresh(agent) {
  return (agent?.repathTimer ?? 0) <= 0 ||
    (Array.isArray(agent?.path) && agent.path.length > 0 && (agent.pathIndex ?? 0) >= agent.path.length);
}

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
      maxHealth: species==="wolf"||type==="wolf"?100:null,
      health: species==="wolf"||type==="wolf"?100:null,
      isDead: false,
      hitFlashTimer: 0,
      attackCooldown: 0,
      attackPoseTimer: 0,
      senses: animalProfile ? { visionRange: 9, visionHalfAngle: Math.PI * 0.31, hearingRange: 10, smellRange: 13, ...(senses ?? {}) } : null,
      perception: null,
      animalPerception: null,
      animalSightTarget: null,
      animalSightAssessment: null,
      animalTrackDebug: null,
      trackScanTimer: 0,
      cachedAnimalTrack: null,
      cachedPlayerTrack: null,
      targetEntity: null,
      reactionTimer: 0,
      reactionStartedAt: 0,
      pendingReactionTargetId: null,
      pendingReactionState: null,
      lastDetectionAt: 0,
      lastDetectionChannel: "",
      lastDetectionTarget: null,
      stateChangedAt: 0,
      alertTimer: 0,
      investigateTimer: 0,
      lastSeenTimer: 0,
      ignoreTrailTimer: 0,
      trackLostTimer: 0,
      trackSourceId: null,
      trackMarkId: null,
      trackProgressMarkId: null,
      trackPathFound: null,
      lastKnownTarget: null,
      lastKnownPos: null,
      visitedTracks: new Set(),
      searchTimer: 0,
      chaseStamina: 100,
      maxChaseStamina: 100,
      exhaustedTimer: 0,
      groupSourceId: null,
      groupSignalTimer: 0,
      fireTarget: null,
      fireTargetEntity: null,
      fireOrbitAngle: 0,
      fireAvoidTimer: 0,
      fireCooldown: 0,
      fleeTarget: null,
      path: [],
      pathIndex: 0,
      repathTimer: 0,
      stuckTimer: 0,
      waitTimer: 0,
      facingIndex: 4,
      velocityX: 0,
      velocityY: 0,
      terrain: "grass",
      rippleTime: 0,
      animationTime: 0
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
    const candidates = context.approach
      ? [
          [0, -1], [1, 0], [0, 1], [-1, 0],
          [1, -1], [1, 1], [-1, 1], [-1, -1]
        ].map(([dx, dy]) => ({
          x: Math.floor(target.x) + 0.5 + dx,
          y: Math.floor(target.y) + 0.5 + dy,
          floorLevel: target.floorLevel ?? 0
        }))
      : [{ x: target.x, y: target.y, floorLevel: target.floorLevel ?? 0 }];

    candidates.sort((a, b) =>
      Math.hypot(a.x - agent.x, a.y - agent.y) -
      Math.hypot(b.x - agent.x, b.y - agent.y)
    );

    for (const candidate of candidates) {
      const result = findPath({
        island: context.island,
        building: context.building ?? null,
        spatialGrid: context.spatialGrid ?? null,
        start: { x: agent.x, y: agent.y, floorLevel: agent.floorLevel },
        goal: candidate,
        maxNodes: context.maxNodes ?? 900,
        allowClosedDoors: false,
        ignoreEntity: agent
      });
      if (!result.found || result.path.length === 0) continue;
      agent.path = result.path;
      agent.pathIndex = result.path.length > 1 ? 1 : 0;
      agent.stuckTimer = 0;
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
    agent.stateChangedAt = this.elapsedTime;
    this.eventBus?.emit("ai:stateChanged", { agentId: agent.id, from: prev, to: nextState });
  }

  _setFleePath(agent, threat, context) {
    const baseAngle = Math.atan2(agent.y - threat.y || 0.001, agent.x - threat.x || 0.001);
    const previousTarget = agent.fleeTarget;
    let best = null;
    for (const offset of [0, 0.48, -0.48, 0.96, -0.96, 1.44, -1.44, Math.PI]) {
      const angle = baseAngle + offset;
      const target = {
        x: agent.x + Math.cos(angle) * 5.5,
        y: agent.y + Math.sin(angle) * 5.5,
        floorLevel: agent.floorLevel
      };
      const tile = context.island.getTile(Math.floor(target.x), Math.floor(target.y));
      if (!tile || tile.material === "water" || tile.material === "shallow") continue;
      if (!this.setTargetPath(agent, target, context)) continue;

      const path = agent.path.slice();
      const safety = Math.hypot(target.x - threat.x, target.y - threat.y);
      const routeCost = path.length * 0.18;
      const repetitionPenalty = previousTarget
        ? Math.max(0, 2.5 - Math.hypot(target.x - previousTarget.x, target.y - previousTarget.y)) * 0.35
        : 0;
      const score = safety - routeCost - repetitionPenalty;
      if (!best || score > best.score) {
        best = { score, target, path, pathIndex: agent.pathIndex };
      }
    }
    if (!best) {
      agent.path = [];
      agent.pathIndex = 0;
      agent.fleeTarget = null;
      return false;
    }
    agent.path = best.path;
    agent.pathIndex = best.pathIndex;
    agent.fleeTarget = best.target;
    agent.stuckTimer = 0;
    return true;
  }


  _startSearch(agent, target, duration = 2.6) {
    if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
      agent.lastKnownTarget = { x: target.x, y: target.y, floorLevel: target.floorLevel ?? agent.floorLevel ?? 0 };
      agent.lastKnownPos = { ...agent.lastKnownTarget };
    }
    agent.targetEntity = null;
    agent.searchTimer = duration;
    agent.path = [];
    agent.pathIndex = 0;
    agent.repathTimer = 0;
    agent.velocityX = 0;
    agent.velocityY = 0;
    this._setState(agent, "search");
  }

  _getDoorApproachTarget(agent, sightAssessment, building) {
    const blocker = sightAssessment?.blocker;
    if (sightAssessment?.reason !== "blocked" || blocker?.type !== "door" || !building?.doors) return null;
    const door = building.doors.find(item => (blocker.id && item.id === blocker.id) ||
      (item.gx === blocker.gx && item.gy === blocker.gy && item.floorLevel === blocker.floorLevel));
    if (!door || door.isOpen === true) return null;
    const edgeX = blocker.direction === "E" ? blocker.gx + 1 : blocker.direction === "W" ? blocker.gx : blocker.gx + .5;
    const edgeY = blocker.direction === "S" ? blocker.gy + 1 : blocker.direction === "N" ? blocker.gy : blocker.gy + .5;
    const dx = agent.x - edgeX, dy = agent.y - edgeY, length = Math.hypot(dx, dy) || 1;
    return { x: edgeX + dx / length * .72, y: edgeY + dy / length * .72, floorLevel: blocker.floorLevel ?? agent.floorLevel ?? 0 };
  }

  _findCampfire(agent, objects = []) {
    let best = null, bestDistance = Infinity;
    for (const object of objects) {
      if (object?.type !== "campfire" || object.isLit === false || object.burning === false) continue;
      const distance = Math.hypot(agent.x - object.x, agent.y - object.y);
      if (distance < 4.8 && distance < bestDistance) { best = object; bestDistance = distance; }
    }
    return best;
  }

  _enterFireAvoidance(agent, fire, target) {
    agent.fireTarget = { id: fire.id ?? null, x: fire.x, y: fire.y, floorLevel: fire.floorLevel ?? 0 };
    agent.fireTargetEntity = target ?? null;
    agent.fireOrbitAngle = Math.atan2(agent.y - fire.y, agent.x - fire.x);
    agent.fireAvoidTimer = 4.2;
    agent.path = [];
    agent.pathIndex = 0;
    agent.repathTimer = 0;
    agent.targetEntity = null;
    this._setState(agent, "avoid_fire");
  }

  _shareGroupState(source, agents, context) {
    if (!source?.animalProfile || !["alert", "flee", "chase"].includes(source.state)) return;
    const radius = source.animalProfile === "shy" ? 7.5 : 6.5;
    for (const member of agents) {
      if (member === source || member.state === "avoid_fire" || member.animalProfile !== source.animalProfile ||
          (member.floorLevel ?? 0) !== (source.floorLevel ?? 0)) continue;
      if (Math.hypot(member.x - source.x, member.y - source.y) > radius) continue;
      if (source.state === "chase" && !source.targetEntity) continue;
      const stateChanged = member.state !== source.state;
      const targetChanged = member.targetEntity !== source.targetEntity;
      const changed = stateChanged || targetChanged;
      member.groupSourceId = source.id;
      member.targetEntity = source.targetEntity ?? null;
      if (source.lastKnownTarget) {
        member.lastKnownTarget = { ...source.lastKnownTarget };
        member.lastKnownPos = { ...source.lastKnownTarget };
      }
      if (source.state === "chase") member.groupSignalTimer = 1.2;
      if (changed) {
        if (stateChanged) {
          this._setState(member, source.state);
          if (source.state === "alert" || source.state === "flee") {
            member.alertTimer = Math.max(source.alertTimer, source.state === "alert" ? 1 : .22);
          }
        }
        member.path = [];
        member.pathIndex = 0;
        member.repathTimer = 0;
        if (source.state === "flee") {
          member.fleeTarget = null;
          this._setFleePath(member, member.targetEntity ?? source, context);
          member.repathTimer = 0.8;
        }
        if (source.state === "chase") member.lastSeenTimer = Math.max(member.lastSeenTimer, 1.2);
      }
    }
  }

  _updateAnimalBehavior(agent, dt, context) {
    const windOptions = {
      building: context.building,
      worldTime: this.elapsedTime,
      windSeed: context.island.seed ?? 1847,
      wind: context.wind ?? undefined,
      weather: context.weather ?? null
    };
    const playerPerception = getAnimalPerception(agent, context.player, windOptions);
    agent.perception = playerPerception;
    const decoyHearingRange = (agent.senses?.hearingRange ?? 10) *
      (1 - Math.max(0, Math.min(1, context.weather?.rain ?? 0)) * .22);
    let heardDecoy = null, heardDecoyScore = Infinity;
    if (agent.species === "wolf" && !playerPerception.sight) {
      for (const noise of context.noiseEvents ?? []) {
        if (!noise || (noise.floorLevel ?? 0) !== (agent.floorLevel ?? 0) ||
            !canAnimalHear(agent, noise, { building: context.building, range: decoyHearingRange })) continue;
        const distance = Math.hypot(noise.x - agent.x, noise.y - agent.y);
        const score = distance / Math.max(.1, noise.intensity ?? 1);
        if (score < heardDecoyScore) { heardDecoy = noise; heardDecoyScore = score; }
      }
    }

    // Animals perceive one another through the exact same sight/hearing/smell model.
    const wantedProfile = agent.animalProfile === "shy" ? "threat" : "shy";
    let animalTarget = null, animalPerception = null, animalScore = -Infinity;
    let nearestAnimal = null, nearestAnimalPerception = null, nearestAnimalDistance = Infinity;
    for (const candidate of context.agents ?? []) {
      if (candidate === agent || candidate.animalProfile !== wantedProfile ||
          (candidate.floorLevel ?? 0) !== (agent.floorLevel ?? 0)) continue;
      const sensed = getAnimalPerception(agent, candidate, windOptions);
      const distance = sensed.distance ?? Math.hypot(candidate.x-agent.x,candidate.y-agent.y);
      if (distance < nearestAnimalDistance) {
        nearestAnimalDistance = distance; nearestAnimal = candidate; nearestAnimalPerception = sensed;
      }
      if (!sensed.detected) continue;
      const score = (sensed.sight ? 100 : 0) + (sensed.hearing ? 20 : 0) +
        (sensed.smell ? 10 : 0) - distance;
      if (score > animalScore) { animalScore = score; animalTarget = candidate; animalPerception = sensed; }
    }
    agent.animalSightTarget = nearestAnimal;
    agent.animalSightAssessment = nearestAnimalPerception?.sightAssessment
      ? {...nearestAnimalPerception.sightAssessment,targetId:nearestAnimal.id,targetSpecies:nearestAnimal.species??nearestAnimal.type}
      : null;
    agent.animalPerception = animalTarget ? {
      ...animalPerception,targetId:animalTarget.id,
      targetSpecies:animalTarget.species??animalTarget.type,targetState:animalTarget.state
    } : null;

    let animalTrack = null, playerTrack = null;
    if (agent.species === "wolf") {
      if (agent.trackScanTimer <= 0) {
        const progress = agent.trackSourceId && agent.trackProgressMarkId != null
          ? { sourceId: agent.trackSourceId, afterMarkId: agent.trackProgressMarkId }
          : null;
        const trackProgress = progress ? { ...progress, visitedTracks: agent.visitedTracks } : { visitedTracks: agent.visitedTracks };
        const trackSmellRange=(agent.senses?.smellRange??13)*(1-Math.max(0,Math.min(1,context.weather?.rain??0))*.4);
        agent.cachedAnimalTrack = context.trailSystem?.findNextTrack(
          agent, "deer", trackSmellRange, playerPerception.wind,
          trackProgress.sourceId!=="player"?trackProgress:null
        ) ?? null;
        agent.cachedPlayerTrack = context.trailSystem?.findNextTrack(
          agent, "player", trackSmellRange, playerPerception.wind,
          trackProgress.sourceId==="player"?trackProgress:null
        ) ?? null;
        agent.trackScanTimer = 0.2;
      }
      animalTrack = agent.cachedAnimalTrack;
      playerTrack = agent.cachedPlayerTrack;
    }
    const debugTrack=playerTrack??animalTrack;
    agent.animalTrackDebug = agent.species === "wolf" ? {
      found:Boolean(debugTrack),distance:debugTrack?.distance??null,age:debugTrack?.age??null,
      downwindDot:debugTrack?.downwindDot??null,sourceId:debugTrack?.sourceId??null,
      markId:debugTrack?.markId??null,remainingMarks:debugTrack?.remainingMarks??0,
      playerTrackFound:Boolean(playerTrack),
      pathFound:agent.trackPathFound,pathNodes:agent.path.length,pathIndex:agent.pathIndex,
      progressMarkId:agent.trackProgressMarkId,
      targetDistance:agent.lastKnownTarget?Math.hypot(agent.x-agent.lastKnownTarget.x,agent.y-agent.lastKnownTarget.y):null,
      stuckTimer:agent.stuckTimer
    } : null;

    // If a wolf has reached the latest known print, wait for the next print from
    // that same deer instead of switching to generic investigation at the same spot.
    if (agent.animalProfile === "threat" && agent.state === "track" &&
        animalTarget && !animalPerception.sight && !animalTrack &&
        agent.trackSourceId === animalTarget.id) {
      agent.trackLostTimer = Math.max(0, agent.trackLostTimer - dt);
      if (agent.trackLostTimer <= 0) {
        this._startSearch(agent, agent.lastKnownTarget ?? agent.lastKnownPos, 2.6);
        agent.trackSourceId = null;
        agent.trackMarkId = null;
        agent.trackProgressMarkId = null;
        agent.visitedTracks.clear();
      }
      return;
    }

    if (agent.species === "wolf" && agent.state === "avoid_fire") {
      const fire = context.objects?.find(item => item?.type === "campfire" &&
        (agent.fireTarget?.id ? item.id === agent.fireTarget.id : item.x === agent.fireTarget?.x && item.y === agent.fireTarget?.y));
      const target = agent.fireTargetEntity;
      const targetStillNear = fire && target && Math.hypot(target.x - fire.x, target.y - fire.y) <= 3.1;
      agent.fireAvoidTimer = Math.max(0, agent.fireAvoidTimer - dt);
      if (fire && targetStillNear && agent.fireAvoidTimer > 0) return;
      agent.fireCooldown = 5;
      agent.fireTarget = null;
      agent.fireTargetEntity = null;
      this._setState(agent, "patrol");
      agent.path = [];
      agent.pathIndex = 0;
      agent.repathTimer = 0;
    }

    const sensedTarget = animalTarget ?? (playerPerception.detected ? context.player : null) ?? (agent.state === "chase" ? agent.targetEntity : null);
    if (agent.species === "wolf" && agent.fireCooldown <= 0 && sensedTarget) {
      const fire = this._findCampfire(agent, context.objects);
      if (fire && Math.hypot(agent.x - fire.x, agent.y - fire.y) <= 4.8 &&
          Math.hypot(sensedTarget.x - fire.x, sensedTarget.y - fire.y) <= 3.0) {
        this._enterFireAvoidance(agent, fire, sensedTarget);
        return;
      }
    }

    const hasPackChase = agent.species === "wolf" && agent.state === "chase" &&
      agent.groupSignalTimer > 0 && Boolean(agent.targetEntity);
    if (hasPackChase) {
      const sharedTargetVisible = agent.targetEntity === context.player
        ? playerPerception.sight
        : animalTarget === agent.targetEntity && animalPerception?.sight;
      if (sharedTargetVisible) {
        agent.lastKnownTarget = { x: agent.targetEntity.x, y: agent.targetEntity.y, floorLevel: agent.targetEntity.floorLevel ?? agent.floorLevel };
        agent.lastKnownPos = { ...agent.lastKnownTarget };
        agent.lastSeenTimer = 2.4;
      }
      return;
    }

    // Deer prioritize a detected wolf; wolves prioritize a detected deer over the player.
    if (animalTarget && !(agent.species === "wolf" && agent.exhaustedTimer > 0)) {
      const targetChannels = [
        animalPerception.sight ? "zrak" : null,
        animalPerception.hearing ? "sluch" : null,
        animalPerception.smell ? "čuch" : null
      ].filter(Boolean);
      agent.lastDetectionAt = this.elapsedTime;
      agent.lastDetectionChannel = targetChannels.join(" + ");
      agent.lastDetectionTarget = animalTarget.id;

      const requiredState = agent.animalProfile === "shy" ? "alert" :
        (animalPerception.sight ? "chase" : animalTrack ? "track" : "search");
      const alreadyResponding = (
        agent.state === requiredState || (agent.animalProfile === "shy" && ["alert", "flee"].includes(agent.state))
      ) && (
        agent.targetEntity === animalTarget ||
        (requiredState === "track" && agent.trackSourceId === animalTrack?.sourceId) ||
        (requiredState === "search" && Boolean(agent.lastKnownTarget))
      );
      if (agent.pendingReactionTargetId !== animalTarget.id && !alreadyResponding) {
        agent.pendingReactionTargetId = animalTarget.id;
        agent.pendingReactionState = requiredState;
        agent.reactionTimer = agent.animalProfile === "shy" ? 0.18 : 0.28;
        agent.reactionStartedAt = this.elapsedTime;
      }
      if (agent.reactionTimer > 0) agent.reactionTimer = Math.max(0, agent.reactionTimer - dt);

      if (agent.reactionTimer <= 0) {
        agent.pendingReactionTargetId = null;
        agent.pendingReactionState = null;
        const previousTarget = agent.targetEntity;
        if (agent.animalProfile === "shy") {
          agent.targetEntity = animalTarget;
          agent.facingIndex = getFacingIndexFromWorldVector(animalTarget.x - agent.x, animalTarget.y - agent.y);
          if (agent.state !== "alert" && agent.state !== "flee") {
            this._setState(agent, "alert");
            agent.alertTimer = 1.0;
            agent.path = [];
            agent.pathIndex = 0;
            agent.velocityX = 0;
            agent.velocityY = 0;
          } else if (agent.state === "alert") {
            agent.alertTimer = Math.max(0, agent.alertTimer - dt);
            if (agent.alertTimer <= 0) {
              this._setState(agent, "flee");
              agent.alertTimer = 2.5;
              agent.path = [];
              agent.repathTimer = 0;
            }
          }
          if (agent.state === "flee" && needsPathRefresh(agent)) {
            this._setFleePath(agent, animalTarget, context);
            agent.repathTimer = 0.8;
          }
        } else if (animalPerception.sight) {
          agent.targetEntity = animalTarget;
          agent.lastKnownTarget = {
            x: animalTarget.x, y: animalTarget.y,
            floorLevel: animalTarget.floorLevel ?? 0
          };
          agent.lastKnownPos = { ...agent.lastKnownTarget };
          agent.lastSeenTimer = 2.4;
          if (agent.state !== "chase" || previousTarget !== animalTarget) {
            this._setState(agent, "chase");
            agent.path = [];
            agent.repathTimer = 0;
          }
        } else if (animalTrack) {
          agent.targetEntity = null;
          if (agent.trackSourceId && agent.trackSourceId !== animalTrack.sourceId) {
            agent.trackProgressMarkId = null;
            agent.visitedTracks.clear();
          }
          if (agent.state !== "track" || agent.trackSourceId !== animalTrack.sourceId || agent.trackMarkId !== animalTrack.markId) {
            this._setState(agent, "track");
            agent.path = [];
            agent.pathIndex = 0;
            agent.repathTimer = 0;
          }
          agent.lastKnownTarget = {
            x: animalTrack.x, y: animalTrack.y,
            floorLevel: animalTrack.floorLevel
          };
          agent.lastKnownPos = { ...agent.lastKnownTarget };
          agent.trackSourceId = animalTrack.sourceId;
          agent.trackMarkId = animalTrack.markId;
          agent.trackLostTimer = 2.2;
        } else {
          agent.targetEntity = null;
          this._startSearch(agent, animalTarget, 2.6);
        }
      }
      return;
    }

    agent.pendingReactionTargetId = null;
    agent.pendingReactionState = null;
    agent.reactionTimer = 0;

    if (agent.animalProfile === "shy") {
      const threat = nearestAnimal?.animalProfile === "threat" && nearestAnimalPerception?.detected ? nearestAnimal :
        (playerPerception.detected ? context.player : null);
      if (threat) {
        agent.targetEntity = threat;
        agent.facingIndex = getFacingIndexFromWorldVector(threat.x - agent.x, threat.y - agent.y);
        if (agent.state !== "alert" && agent.state !== "flee") {
          this._setState(agent, "alert");
          agent.alertTimer = 1.0;
          agent.path = [];
          agent.pathIndex = 0;
          agent.velocityX = 0;
          agent.velocityY = 0;
        } else if (agent.state === "alert") {
          agent.alertTimer = Math.max(0, agent.alertTimer - dt);
          if (agent.alertTimer <= 0) {
            this._setState(agent, "flee");
            agent.alertTimer = 2.5;
            agent.path = [];
            agent.repathTimer = 0;
          }
        }
        if (agent.state === "flee" && needsPathRefresh(agent)) {
          this._setFleePath(agent, threat, context);
          agent.repathTimer = 0.8;
        }
      } else if (agent.state === "alert") {
        agent.alertTimer = Math.max(0, agent.alertTimer - dt);
        if (agent.alertTimer <= 0) {
          const lastThreat = agent.targetEntity ?? agent.lastKnownTarget;
          this._setState(agent, "flee");
          agent.alertTimer = 2.5;
          agent.path = [];
          agent.repathTimer = 0;
          if (lastThreat) this._setFleePath(agent, lastThreat, context);
        }
      } else if (agent.state === "flee") {
        agent.alertTimer = Math.max(0, agent.alertTimer - dt);
        if (agent.alertTimer <= 0 && agent.pathIndex >= agent.path.length) {
          this._setState(agent, "patrol");
          agent.path = [];
          agent.fleeTarget = null;
          agent.targetEntity = null;
        }
      }
      return;
    }

    if (agent.animalProfile === "threat") {
      const hasTrail = (playerPerception.hearing || playerPerception.smell) && agent.ignoreTrailTimer <= 0;
      if (agent.state === "chase" && !playerPerception.sight && hasTrail && playerPerception.sightAssessment?.reason === "blocked") {
        const doorApproach = this._getDoorApproachTarget(agent, playerPerception.sightAssessment, context.building);
        if (doorApproach) {
          this._startSearch(agent, doorApproach, 2.6);
          return;
        }
      }
      if (playerPerception.sight && agent.exhaustedTimer <= 0) {
        agent.targetEntity = context.player;
        agent.lastKnownTarget = {
          x: context.player.x, y: context.player.y,
          floorLevel: context.player.floorLevel ?? 0
        };
        agent.lastSeenTimer = 2.4;
        if (agent.state !== "chase") {
          this._setState(agent, "chase");
          agent.path = [];
          agent.repathTimer = 0;
        }
      } else if (heardDecoy && agent.lastHeardDecoyId !== heardDecoy.id && agent.exhaustedTimer <= 0) {
        agent.lastHeardDecoyId = heardDecoy.id;
        agent.lastDetectionAt = this.elapsedTime;
        agent.lastDetectionChannel = "návnada · zvuk";
        agent.lastDetectionTarget = heardDecoy.id;
        agent.trackSourceId = null;
        agent.trackMarkId = null;
        agent.trackProgressMarkId = null;
        agent.visitedTracks.clear();
        this._startSearch(agent, heardDecoy, 3.4);
        return;
      } else if (animalTrack && agent.exhaustedTimer <= 0) {
        agent.targetEntity = null;
        if (agent.trackSourceId && agent.trackSourceId !== animalTrack.sourceId) {
          agent.trackProgressMarkId = null;
          agent.visitedTracks.clear();
        }
        if (agent.state !== "track" || agent.trackSourceId !== animalTrack.sourceId || agent.trackMarkId !== animalTrack.markId) {
          this._setState(agent, "track");
          agent.path = [];
          agent.pathIndex = 0;
          agent.repathTimer = 0;
        }
        agent.lastKnownTarget = { x: animalTrack.x, y: animalTrack.y, floorLevel: animalTrack.floorLevel };
        agent.lastKnownPos = { ...agent.lastKnownTarget };
        agent.trackSourceId = animalTrack.sourceId;
        agent.trackMarkId = animalTrack.markId;
        agent.trackLostTimer = 2.2;
      } else if (playerTrack && agent.exhaustedTimer <= 0) {
        agent.targetEntity = null;
        if (agent.trackSourceId && agent.trackSourceId !== playerTrack.sourceId) {
          agent.trackProgressMarkId = null;
          agent.visitedTracks.clear();
        }
        if (agent.state !== "track" || agent.trackSourceId !== playerTrack.sourceId || agent.trackMarkId !== playerTrack.markId) {
          this._setState(agent, "track");
          agent.path = [];
          agent.pathIndex = 0;
          agent.repathTimer = 0;
        }
        agent.lastKnownTarget = {
          x: playerTrack.x, y: playerTrack.y,
          floorLevel: playerTrack.floorLevel
        };
        agent.lastKnownPos = { ...agent.lastKnownTarget };
        agent.trackSourceId = playerTrack.sourceId;
        agent.trackMarkId = playerTrack.markId;
        agent.trackLostTimer = 2.2;
      } else if (agent.state === "track") {
        agent.trackLostTimer = Math.max(0, agent.trackLostTimer - dt);
        if (agent.trackLostTimer <= 0) {
          this._startSearch(agent, agent.lastKnownTarget ?? agent.lastKnownPos, 2.6);
          agent.trackSourceId = null;
          agent.trackMarkId = null;
          agent.trackProgressMarkId = null;
          agent.visitedTracks.clear();
          agent.trackPathFound = null;
        }
      } else if (agent.state === "chase") {
        if (agent.groupSignalTimer <= 0) agent.targetEntity = null;
        if (hasTrail && playerPerception.sightAssessment?.reason === "blocked") {
          const doorApproach = this._getDoorApproachTarget(agent, playerPerception.sightAssessment, context.building);
          if (doorApproach) {
            this._startSearch(agent, doorApproach, 2.6);
            return;
          }
        }
        agent.lastSeenTimer = Math.max(0, agent.lastSeenTimer - dt);
        if (agent.lastSeenTimer <= 0) this._startSearch(agent, agent.lastKnownTarget ?? agent.lastKnownPos, 2.6);
      } else if (agent.state === "search") {
        const distance = agent.lastKnownTarget ? Math.hypot(agent.x - agent.lastKnownTarget.x, agent.y - agent.lastKnownTarget.y) : 0;
        if (distance <= 1.45) {
          agent.searchTimer = Math.max(0, agent.searchTimer - dt);
          agent.velocityX = 0;
          agent.velocityY = 0;
          if (agent.searchTimer <= 0 && agent.exhaustedTimer <= 0) {
            this._setState(agent, "patrol");
            agent.path = [];
            agent.pathIndex = 0;
            agent.lastKnownTarget = null;
            agent.lastKnownPos = null;
          }
        }
      } else if (agent.state === "investigate") {
        if (hasTrail && context.player) {
          agent.lastKnownTarget = {
            x: context.player.x, y: context.player.y,
            floorLevel: context.player.floorLevel ?? 0
          };
          agent.lastKnownPos = { ...agent.lastKnownTarget };
        }
        agent.investigateTimer = Math.max(0, agent.investigateTimer - dt);
        if (agent.investigateTimer <= 0) {
          this._setState(agent, "patrol");
          agent.path = [];
          agent.pathIndex = 0;
          agent.lastKnownTarget = null;
          agent.ignoreTrailTimer = 4;
        }
      } else if (hasTrail && context.player) {
        const doorApproach = this._getDoorApproachTarget(agent, playerPerception.sightAssessment, context.building);
        if (doorApproach) this._startSearch(agent, doorApproach, 2.6);
        else {
          agent.lastKnownTarget = { x: context.player.x, y: context.player.y, floorLevel: context.player.floorLevel ?? 0 };
          agent.lastKnownPos = { ...agent.lastKnownTarget };
          agent.investigateTimer = 3.5;
          this._setState(agent, "investigate");
          agent.path = [];
          agent.repathTimer = 0;
        }
      }
    }
  }
  update(dt, { island, building = null, spatialGrid = null, player = null, trailSystem = null, wind = null, weather = null, objects = [], noiseEvents = [] } = {}) {
    if (!island || !Number.isFinite(dt) || dt <= 0) return;
    this.elapsedTime += dt;
    const agents = [...this.agents.values()];
    for (const agent of agents) {
      agent.hitFlashTimer = Math.max(0, (agent.hitFlashTimer ?? 0) - dt);
      if (agent.isDead) {
        agent.velocityX = 0;
        agent.velocityY = 0;
        continue;
      }
      agent.trackScanTimer = Math.max(0, agent.trackScanTimer - dt);
      agent.repathTimer = Math.max(0, agent.repathTimer - dt);
      agent.waitTimer = Math.max(0, agent.waitTimer - dt);
      agent.ignoreTrailTimer = Math.max(0, agent.ignoreTrailTimer - dt);
      agent.fireCooldown = Math.max(0, agent.fireCooldown - dt);
      agent.groupSignalTimer = Math.max(0, agent.groupSignalTimer - dt);
      agent.rippleTime += dt;
      agent.animationTime += dt;

      if (agent.species === "wolf") {
        if (agent.state === "chase") {
          agent.chaseStamina = Math.max(0, agent.chaseStamina - dt * 10);
          if (agent.chaseStamina <= 0) {
            agent.exhaustedTimer = 3.0;
            this._startSearch(agent, agent.targetEntity ?? player ?? agent.lastKnownTarget ?? agent.lastKnownPos, 2.6);
            agent.ignoreTrailTimer = Math.max(agent.ignoreTrailTimer, 2.5);
          }
        } else {
          agent.exhaustedTimer = Math.max(0, agent.exhaustedTimer - dt);
          agent.chaseStamina = Math.min(agent.maxChaseStamina, agent.chaseStamina + dt * 18);
        }
      }

      if (agent.animalProfile) {
        this._updateAnimalBehavior(agent, dt, { island, building, spatialGrid, player, trailSystem, wind, weather, objects, noiseEvents, agents });
        if (agent.lastKnownTarget) agent.lastKnownPos = { ...agent.lastKnownTarget };
      }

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

      if (agent.state === "idle" || agent.state === "alert") {
        agent.velocityX = 0;
        agent.velocityY = 0;
        continue;
      }

      if (agent.state === "avoid_fire" && agent.fireTarget) {
        if (needsPathRefresh(agent)) {
          const fire = agent.fireTarget;
          const distance = Math.hypot(agent.x - fire.x, agent.y - fire.y);
          if (distance > 2.8) agent.fireOrbitAngle = Math.atan2(agent.y - fire.y, agent.x - fire.x);
          else agent.fireOrbitAngle += .78;
          const target = { x: fire.x + Math.cos(agent.fireOrbitAngle) * 2.8,
            y: fire.y + Math.sin(agent.fireOrbitAngle) * 2.8, floorLevel: fire.floorLevel ?? agent.floorLevel };
          this.setTargetPath(agent, target, { island, building, spatialGrid, maxNodes: 500 });
          agent.repathTimer = .42;
        }
      } else if (agent.state === "chase" && (agent.targetEntity || (player && agent.perception?.sight))) {
        const chaseTarget = agent.targetEntity ?? player;
        if (needsPathRefresh(agent)) {
          this.setTargetPath(agent, chaseTarget, { island, building, spatialGrid, maxNodes: 650, approach: true });
          agent.repathTimer = 0.55;
        }
      } else if (agent.state === "chase" && agent.lastKnownTarget) {
        if (needsPathRefresh(agent)) {
          this.setTargetPath(agent, agent.lastKnownTarget, { island, building, spatialGrid, maxNodes: 650, approach: true });
          agent.repathTimer = 0.55;
        }
      } else if (agent.state === "track" && agent.lastKnownTarget) {
        // A print can share its tile with the living deer. Route to a reachable
        // neighboring cell and advance the scent cursor only after that waypoint.
        if (needsPathRefresh(agent)) {
          agent.trackPathFound = this.setTargetPath(agent, agent.lastKnownTarget, {
            island, building, spatialGrid, maxNodes: 650, approach: true
          });
          agent.repathTimer = 0.85;
        }
      } else if ((agent.state === "investigate" || agent.state === "search") && agent.lastKnownTarget) {
        const targetDistance = Math.hypot(agent.x - agent.lastKnownTarget.x, agent.y - agent.lastKnownTarget.y);
        if (targetDistance < 1.45) {
          agent.path = [];
          agent.pathIndex = 0;
          agent.velocityX = 0;
          agent.velocityY = 0;
        } else if (needsPathRefresh(agent)) {
          this.setTargetPath(agent, agent.lastKnownTarget, { island, building, spatialGrid, maxNodes: 650, approach: true });
          agent.repathTimer = 0.85;
        }
      } else if (agent.state === "return") {
        const distHome = Math.hypot(agent.x - agent.homeX, agent.y - agent.homeY);
        if (distHome < 0.45 && agent.floorLevel === agent.homeFloor) {
          this._setState(agent, agent.patrolPoints.length > 0 ? "patrol" : "idle");
          agent.path = [];
          continue;
        }
        if (needsPathRefresh(agent)) {
          this.setTargetPath(agent, { x: agent.homeX, y: agent.homeY, floorLevel: agent.homeFloor }, { island, building, spatialGrid, maxNodes: 900 });
          agent.repathTimer = 0.75;
        }
      } else if (agent.state === "patrol" && agent.patrolPoints.length > 0) {
        if (agent.waitTimer > 0) {
          agent.velocityX = 0;
          agent.velocityY = 0;
          continue;
        }
        if (needsPathRefresh(agent)) {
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
          if (agent.pathIndex >= agent.path.length && agent.state === "track" && agent.trackMarkId != null) {
            agent.trackProgressMarkId = agent.trackMarkId;
            agent.visitedTracks.add(agent.trackMarkId);
            agent.lastKnownTarget = null;
            agent.lastKnownPos = null;
            agent.cachedAnimalTrack = null;
            agent.trackScanTimer = 0;
            agent.trackPathFound = null;
          }
          if (agent.pathIndex >= agent.path.length && agent.state === "patrol" && agent.patrolPoints.length > 0) {
            agent.patrolIndex = (agent.patrolIndex + 1) % agent.patrolPoints.length;
            agent.waitTimer = 0.85;
            agent.path = [];
          }
          continue;
        }
        const staminaRatio = agent.maxChaseStamina > 0 ? agent.chaseStamina / agent.maxChaseStamina : 1;
        const chaseFatigue = agent.species === "wolf" && agent.state === "chase" ? .75 + .25 * staminaRatio : 1;
        const speedMultiplier = agent.state === "chase" ? 1.34 * chaseFatigue : agent.state === "track" ? 1 : agent.state === "avoid_fire" ? .58 : 1;
        const exhaustionMultiplier = agent.species === "wolf" && agent.exhaustedTimer > 0 ? .42 : 1;
        const step = Math.min(dist, agent.speed * speedMultiplier * exhaustionMultiplier * dt);
        const mx = (dx / dist) * step;
        const my = (dy / dist) * step;
        const beforeX = agent.x;
        const beforeY = agent.y;
        agent.facingIndex = getFacingIndexFromWorldVector(dx, dy);
        moveWithSliding(agent, mx, my, island, spatialGrid, this.collisionScratch, agent.collisionRadius);
        const actualMove = Math.hypot(agent.x - beforeX, agent.y - beforeY);
        agent.velocityX = dt > 0 ? (agent.x - beforeX) / dt : 0;
        agent.velocityY = dt > 0 ? (agent.y - beforeY) / dt : 0;
        if (actualMove < Math.max(0.008, step * 0.12) && dist > 0.3) {
          agent.stuckTimer += dt;
        } else {
          agent.stuckTimer = 0;
        }
        if (agent.stuckTimer >= 0.45) {
          agent.path = [];
          agent.pathIndex = 0;
          agent.repathTimer = 0;
          agent.stuckTimer = 0;
          if (agent.state === "patrol" && agent.patrolPoints.length > 1) {
            agent.patrolIndex = (agent.patrolIndex + 1) % agent.patrolPoints.length;
          }
          if (agent.state === "flee") agent.fleeTarget = null;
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
    const groupContext = { island, building, spatialGrid };
    for (const source of agents) this._shareGroupState(source, agents, groupContext);
  }
}
