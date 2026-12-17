/**
 * Lightweight animal footprint and scent-trail simulation for Engine Lab.
 * Lifetime is intentionally a tuning value; it is not a final gameplay balance.
 */
export class AnimalTrailSystem {
  constructor({ lifetimeSeconds = 180, fadeStartRatio = 0.55, stepDistance = 0.72, maxTracks = 2200 } = {}) {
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

  update(dt, agents = []) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.elapsed += dt;
    for (const agent of agents) {
      if (!agent?.animalProfile || !Number.isFinite(agent.x) || !Number.isFinite(agent.y)) continue;
      const previous = this.lastPositions.get(agent.id);
      if (!previous) {
        this.lastPositions.set(agent.id, { x: agent.x, y: agent.y, carry: 0 });
        continue;
      }
      const dx = agent.x - previous.x, dy = agent.y - previous.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 1e-5) {
        previous.carry += distance;
        if (previous.carry >= this.stepDistance) {
          const count = Math.min(3, Math.floor(previous.carry / this.stepDistance));
          for (let i = 0; i < count; i += 1) {
            const t = (i + 1) / count;
            this._addTrack(agent, previous.x + dx * t, previous.y + dy * t);
          }
          previous.carry %= this.stepDistance;
        }
      }
      previous.x = agent.x;
      previous.y = agent.y;
    }
    this.lastPositions.forEach((_, id) => {
      if (!agents.some(agent => agent?.id === id)) this.lastPositions.delete(id);
    });
    const cutoff = this.elapsed - this.lifetimeSeconds;
    while (this.tracks.length && this.tracks[0].createdAt <= cutoff) {
      const removed = this.tracks.shift();
      const list = this.sources.get(removed.sourceId);
      if (list) {
        const index = list.indexOf(removed);
        if (index >= 0) list.splice(index, 1);
        if (!list.length) this.sources.delete(removed.sourceId);
      }
    }
    if (this.tracks.length > this.maxTracks) {
      const excess = this.tracks.length - this.maxTracks;
      for (let i = 0; i < excess; i += 1) {
        const removed = this.tracks.shift();
        const list = this.sources.get(removed.sourceId);
        if (list) {
          const index = list.indexOf(removed);
          if (index >= 0) list.splice(index, 1);
          if (!list.length) this.sources.delete(removed.sourceId);
        }
      }
    }
  }

  _addTrack(agent, x, y) {
    const species = agent.species || (agent.animalProfile === "threat" ? "wolf" : "deer");
    const mark = {
      id: ++this.sequence, sourceId: agent.id, species, x, y,
      floorLevel: agent.floorLevel ?? 0,
      elevation: agent.elevation ?? 0,
      facingIndex: agent.facingIndex ?? 4,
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

  findNextTrack(observer, species = "deer", range = 13, wind = null) {
    if (!observer || !Number.isFinite(observer.x) || !Number.isFinite(observer.y)) return null;
    const windLength = wind ? Math.hypot(wind.x, wind.y) : 0;
    let best = null, bestDistance = Infinity;
    for (const list of this.sources.values()) {
      if (!list.length || list[0].species !== species) continue;
      for (let i = 0; i < list.length; i += 1) {
        const mark = list[i];
        if (mark.floorLevel !== (observer.floorLevel ?? 0) || this.getAlpha(mark) <= 0.08) continue;
        const dx = observer.x - mark.x, dy = observer.y - mark.y;
        const distance = Math.hypot(dx, dy);
        if (distance > range || distance >= bestDistance) continue;
        if (wind && windLength > 1e-6) {
          const downwind = distance < 1e-6 ? 1 : (dx * wind.x + dy * wind.y) / (distance * windLength);
          if (downwind < 0.08) continue;
        }
        const next = list[i + 1] ?? mark;
        if (Math.hypot(next.x - observer.x, next.y - observer.y) < 0.65 && i === list.length - 1) continue;
        best = {
          x: next.x, y: next.y, floorLevel: next.floorLevel,
          sourceId: mark.sourceId, species, markId: next.id,
          distance, age: this.elapsed - mark.createdAt
        };
        bestDistance = distance;
      }
    }
    return best;
  }
}
