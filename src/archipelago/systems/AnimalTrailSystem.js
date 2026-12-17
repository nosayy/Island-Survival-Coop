/**
 * Lightweight animal footprint and scent-trail simulation for Engine Lab.
 * Each mark is one individual footfall; gait alternates left/right across the travel line.
 * Footprints remain briefly readable for players and usable by scent tracking.
 */
export class AnimalTrailSystem {
  constructor({ lifetimeSeconds = 18, fadeStartRatio = 0.45, stepDistance = 0.62, maxTracks = 2200 } = {}) {
    this.lifetimeSeconds = Math.max(10, lifetimeSeconds);
    this.fadeStartRatio = Math.max(0, Math.min(0.95, fadeStartRatio));
    this.stepDistance = Math.max(0.2, stepDistance);
    this.maxTracks = Math.max(100, maxTracks);
    this.elapsed = 0;
    this.sequence = 0;
    this.tracks = [];
    this.sources = new Map();
    this.lastPositions = new Map();
  }

  clear() {
    this.elapsed = 0;
    this.sequence = 0;
    this.tracks.length = 0;
    this.sources.clear();
    this.lastPositions.clear();
  }

  update(dt, agents = []) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.elapsed += dt;

    for (const agent of agents) {
      if (!agent?.animalProfile || !Number.isFinite(agent.x) || !Number.isFinite(agent.y)) continue;
      const previous = this.lastPositions.get(agent.id);
      if (!previous) {
        this.lastPositions.set(agent.id, { x: agent.x, y: agent.y, carry: 0, stepIndex: 0 });
        continue;
      }

      const dx = agent.x - previous.x;
      const dy = agent.y - previous.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 1e-5) {
        const directionX = dx / distance;
        const directionY = dy / distance;
        const accumulated = previous.carry + distance;
        const footfalls = Math.floor(accumulated / this.stepDistance);
        const firstFootfallDistance = this.stepDistance - previous.carry;
        const species = agent.species || (agent.animalProfile === "threat" ? "wolf" : "deer");
        const lateralOffset = species === "deer" ? 0.19 : 0.15;

        for (let i = 0; i < footfalls; i += 1) {
          const along = firstFootfallDistance + i * this.stepDistance;
          const t = Math.max(0, Math.min(1, along / distance));
          const side = previous.stepIndex % 2 === 0 ? -1 : 1;
          const centerX = previous.x + dx * t;
          const centerY = previous.y + dy * t;
          // Perpendicular offset produces alternating left/right footfalls around the travel line.
          const x = centerX - directionY * lateralOffset * side;
          const y = centerY + directionX * lateralOffset * side;
          this._addTrack(agent, x, y, directionX, directionY, side, previous.stepIndex);
          previous.stepIndex += 1;
        }
        previous.carry = accumulated - footfalls * this.stepDistance;
      }

      previous.x = agent.x;
      previous.y = agent.y;
    }

    const activeIds = new Set(agents.map(agent => agent?.id));
    this.lastPositions.forEach((_, id) => {
      if (!activeIds.has(id)) this.lastPositions.delete(id);
    });

    const cutoff = this.elapsed - this.lifetimeSeconds;
    while (this.tracks.length && this.tracks[0].createdAt <= cutoff) {
      this._removeOldestTrack();
    }
    while (this.tracks.length > this.maxTracks) {
      this._removeOldestTrack();
    }
  }

  _removeOldestTrack() {
    const removed = this.tracks.shift();
    if (!removed) return;
    const list = this.sources.get(removed.sourceId);
    if (!list) return;
    const index = list.indexOf(removed);
    if (index >= 0) list.splice(index, 1);
    if (!list.length) this.sources.delete(removed.sourceId);
  }

  _addTrack(agent, x, y, facingX, facingY, side, stepIndex) {
    const species = agent.species || (agent.animalProfile === "threat" ? "wolf" : "deer");
    const mark = {
      id: ++this.sequence,
      sourceId: agent.id,
      species,
      x,
      y,
      floorLevel: agent.floorLevel ?? 0,
      elevation: agent.elevation ?? 0,
      facingX,
      facingY,
      side,
      stepIndex,
      createdAt: this.elapsed
    };
    this.tracks.push(mark);
    if (!this.sources.has(agent.id)) this.sources.set(agent.id, []);
    this.sources.get(agent.id).push(mark);
  }

  getAlpha(mark) {
    const age = Math.max(0, this.elapsed - mark.createdAt);
    const fadeStart = this.lifetimeSeconds * this.fadeStartRatio;
    if (age <= fadeStart) return 1;
    return Math.max(0, 1 - (age - fadeStart) / Math.max(0.001, this.lifetimeSeconds - fadeStart));
  }

  findNextTrack(observer, species = "deer", range = 13, wind = null, progress = null) {
    if (!observer || !Number.isFinite(observer.x) || !Number.isFinite(observer.y)) return null;
    const windLength = wind ? Math.hypot(wind.x, wind.y) : 0;
    const validMark = mark => mark && mark.species === species &&
      mark.floorLevel === (observer.floorLevel ?? 0) && this.getAlpha(mark) > 0.08;
    const scoreMark = mark => {
      const dx = observer.x - mark.x, dy = observer.y - mark.y;
      const distance = Math.hypot(dx, dy);
      if (distance > range) return null;
      let downwindDot = 0;
      if (wind && windLength > 1e-6 && distance > 1e-6) {
        downwindDot = (dx * wind.x + dy * wind.y) / (distance * windLength);
        if (downwindDot < -0.15 && distance > Math.min(3.5, range * 0.4)) return null;
      }
      return { distance, downwindDot };
    };

    // Once a wolf has reached a print, follow the same deer's next newer
    // footfall. Do not reselect the closest old print and loop in place.
    if (progress?.sourceId && progress?.afterMarkId != null) {
      const list = this.sources.get(progress.sourceId);
      const index = list?.findIndex(mark => mark.id === progress.afterMarkId) ?? -1;
      if (index >= 0) {
        for (let i = index + 1; i < list.length; i += 1) {
          const mark = list[i];
          if (!validMark(mark)) continue;
          const scored = scoreMark(mark);
          if (!scored) continue;
          const age = Math.max(0, this.elapsed - mark.createdAt);
          return {
            x: mark.x, y: mark.y, floorLevel: mark.floorLevel,
            sourceId: mark.sourceId, species, markId: mark.id,
            anchorMarkId: list[i - 1]?.id ?? null, anchorIndex: i - 1,
            distance: scored.distance, age, downwindDot: scored.downwindDot,
            remainingMarks: list.length - i - 1
          };
        }
        return null;
      }
    }

    let best = null, bestScore = Infinity;
    for (const list of this.sources.values()) {
      if (!list.length || list[0].species !== species) continue;
      for (let i = 0; i < list.length; i += 1) {
        const mark = list[i];
        if (mark.floorLevel !== (observer.floorLevel ?? 0) || this.getAlpha(mark) <= 0.08) continue;
        const dx = observer.x - mark.x, dy = observer.y - mark.y;
        const distance = Math.hypot(dx, dy);
        if (distance > range) continue;
        let downwindDot = 0;
        if (wind && windLength > 1e-6 && distance > 1e-6) {
          downwindDot = (dx * wind.x + dy * wind.y) / (distance * windLength);
          if (downwindDot < -0.15 && distance > Math.min(3.5, range * 0.4)) continue;
        }
        const isNewest = i === list.length - 1;
        const next = list[i + 1] ?? mark;
        if (this.getAlpha(next) <= 0.08) continue;
        const targetDistance = Math.hypot(observer.x - next.x, observer.y - next.y);
        // Once the observer has reached the next print, advance to the following
        // footfall instead of repeatedly returning the same target forever.
        if (isNewest ? targetDistance < 0.65 : targetDistance < 0.32) continue;
        const age = Math.max(0, this.elapsed - mark.createdAt);
        const windPenalty = windLength > 1e-6 ? Math.max(0, 0.15 - downwindDot) * 1.4 : 0;
        const score = distance + age * 0.003 + windPenalty;
        if (score >= bestScore) continue;
        best = {x:next.x,y:next.y,floorLevel:next.floorLevel,sourceId:mark.sourceId,species,
          markId:next.id,anchorMarkId:mark.id,anchorIndex:i,distance,age,downwindDot,
          remainingMarks:list.length-i-1};
        bestScore = score;
      }
    }
    return best;
  }
}
