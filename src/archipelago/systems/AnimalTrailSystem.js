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

  update(dt, agents = [], environment = {}) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.elapsed += dt;
    const rainIntensity=Math.max(0,Math.min(1,Number(environment.rainIntensity)||0));
    const washSeconds=dt*rainIntensity*1.1;
    if(washSeconds>0)for(const mark of this.tracks)mark.washedSeconds=(mark.washedSeconds??0)+washSeconds;

    for (const agent of agents) {
      const sourceId=agent?.id??(agent?.type==="player"?"player":null);
      if ((!agent?.animalProfile&&!agent?.trackSource) || !sourceId || !Number.isFinite(agent.x) || !Number.isFinite(agent.y)) continue;
      const previous = this.lastPositions.get(sourceId);
      if (!previous) {
        this.lastPositions.set(sourceId, { x: agent.x, y: agent.y, carry: 0, stepIndex: 0 });
        continue;
      }

      const dx = agent.x - previous.x;
      const dy = agent.y - previous.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 1e-5) {
        const directionX = dx / distance;
        const directionY = dy / distance;
        const stepDistance=Math.max(.2,agent.trackStepDistance??this.stepDistance);
        const carry=Math.min(previous.carry,stepDistance*.999);
        const accumulated = carry + distance;
        const footfalls = Math.floor(accumulated / stepDistance);
        const firstFootfallDistance = stepDistance - carry;
        const species = agent.species || (agent.animalProfile === "threat" ? "wolf" : agent.type==="player"?"player":"deer");
        const lateralOffset = species === "wolf" ? 0.15 : 0.19;

        for (let i = 0; i < footfalls; i += 1) {
          const along = firstFootfallDistance + i * stepDistance;
          const t = Math.max(0, Math.min(1, along / distance));
          const side = previous.stepIndex % 2 === 0 ? -1 : 1;
          const centerX = previous.x + dx * t;
          const centerY = previous.y + dy * t;
          // Perpendicular offset produces alternating left/right footfalls around the travel line.
          const x = centerX - directionY * lateralOffset * side;
          const y = centerY + directionX * lateralOffset * side;
          this._addTrack(agent, sourceId, species, x, y, directionX, directionY, side, previous.stepIndex);
          previous.stepIndex += 1;
        }
        previous.carry = accumulated - footfalls * stepDistance;
      }

      previous.x = agent.x;
      previous.y = agent.y;
    }

    const activeIds = new Set(agents.map(agent => agent?.id??(agent?.type==="player"?"player":null)).filter(Boolean));
    this.lastPositions.forEach((_, id) => {
      if (!activeIds.has(id)) this.lastPositions.delete(id);
    });

    for(let i=this.tracks.length-1;i>=0;i--){
      const mark=this.tracks[i];
      if(this.elapsed-mark.createdAt+(mark.washedSeconds??0)>=(mark.lifetimeSeconds??this.lifetimeSeconds))this._removeTrackAt(i);
    }
    while (this.tracks.length > this.maxTracks) {
      this._removeOldestTrack();
    }
  }

  _removeOldestTrack() { this._removeTrackAt(0); }

  _removeTrackAt(index) {
    const [removed] = this.tracks.splice(index,1);
    if (!removed) return;
    const list = this.sources.get(removed.sourceId);
    if (!list) return;
    const sourceIndex = list.indexOf(removed);
    if (sourceIndex >= 0) list.splice(sourceIndex, 1);
    if (!list.length) this.sources.delete(removed.sourceId);
  }

  _addTrack(agent, sourceId, species, x, y, facingX, facingY, side, stepIndex) {
    const mark = {
      id: ++this.sequence,
      sourceId,
      species,
      x,
      y,
      floorLevel: agent.floorLevel ?? 0,
      elevation: agent.elevation ?? 0,
      facingX,
      facingY,
      side,
      stepIndex,
      createdAt: this.elapsed,
      strength: Math.max(0,Math.min(1,agent.trackStrength??1)),
      lifetimeSeconds: Math.max(1,agent.trackLifetimeSeconds??this.lifetimeSeconds),
      washedSeconds: 0
    };
    this.tracks.push(mark);
    if (!this.sources.has(agent.id)) this.sources.set(agent.id, []);
    this.sources.get(agent.id).push(mark);
  }

  getAlpha(mark) {
    const age = Math.max(0, this.elapsed - mark.createdAt + (mark.washedSeconds??0));
    const lifetime=mark.lifetimeSeconds??this.lifetimeSeconds;
    const fadeStart = lifetime * this.fadeStartRatio;
    const temporalAlpha=age<=fadeStart?1:Math.max(0,1-(age-fadeStart)/Math.max(.001,lifetime-fadeStart));
    return temporalAlpha*Math.max(0,Math.min(1,mark.strength??1));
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
          if (progress.visitedTracks?.has(mark.id) || mark.id <= progress.afterMarkId ||
              mark.createdAt <= (list[index]?.createdAt ?? -Infinity) || !validMark(mark)) continue;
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
        const sameProgressSource = progress?.sourceId && list[0]?.sourceId === progress.sourceId;
        if (progress?.visitedTracks?.has(mark.id) ||
            (sameProgressSource && progress.afterMarkId != null && mark.id <= progress.afterMarkId) ||
            mark.floorLevel !== (observer.floorLevel ?? 0) || this.getAlpha(mark) <= 0.08) continue;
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
