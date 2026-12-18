const WALKABLE_MATERIALS = new Set(["grass", "forest", "dirt", "sand"]);

export class TerrainWearSystem {
  constructor({ maxTiles = 1200, recoveryPerSecond = 0.000025 } = {}) {
    this.maxTiles = Math.max(64, Math.floor(maxTiles));
    this.recoveryPerSecond = Math.max(0, recoveryPerSecond);
    this.cells = new Map();
    this.lastPosition = null;
    this.elapsed = 0;
  }
  clear() {
    this.cells.clear();
    this.resetTracking();
    this.elapsed = 0;
  }
  resetTracking() {
    // Scenario teleports must not create a false wear trail across the island.
    this.lastPosition = null;
  }
  update(dt, player, island) {
    if (!Number.isFinite(dt) || dt <= 0 || !player || !island) return;
    this.elapsed += dt;
    for (const [key, cell] of this.cells) {
      cell.wear = Math.max(0, cell.wear - this.recoveryPerSecond * dt);
      if (cell.wear < 0.008) this.cells.delete(key);
    }
    if ((player.floorLevel ?? 0) !== 0 || !Number.isFinite(player.x) || !Number.isFinite(player.y)) {
      this.resetTracking();
      return;
    }
    const previous = this.lastPosition;
    this.lastPosition = { x: player.x, y: player.y };
    if (!previous) return;
    const dx = player.x - previous.x, dy = player.y - previous.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.015) return;
    // Wear is based on actual ground covered, not frame time. This makes it
    // consistent across frame rates and ensures repeated short passes accumulate.
    const steps = Math.max(1, Math.ceil(distance / 0.24));
    const ratePerWorldUnit = player.isCrouching ? 0.065 : player.isSprinting ? 0.30 : 0.14;
    const increment = distance * ratePerWorldUnit / steps;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const gx = Math.floor(previous.x + dx * t), gy = Math.floor(previous.y + dy * t);
      const tile = island.getTile(gx, gy);
      if (!tile || !WALKABLE_MATERIALS.has(tile.material)) continue;
      const key = gx + "," + gy;
      let cell = this.cells.get(key);
      if (!cell) { cell = { x: gx, y: gy, wear: 0, touchedAt: this.elapsed }; this.cells.set(key, cell); }
      const materialFactor = tile.material === "dirt" ? 1.15 : tile.material === "forest" ? 0.9 : tile.material === "sand" ? 0.78 : 1;
      cell.wear = Math.min(1, cell.wear + increment * materialFactor);
      cell.touchedAt = this.elapsed;
    }
    if (this.cells.size > this.maxTiles) {
      const oldest = [...this.cells.entries()]
        .sort((a, b) => a[1].wear - b[1].wear || a[1].touchedAt - b[1].touchedAt)
        .slice(0, this.cells.size - this.maxTiles);
      for (const [key] of oldest) this.cells.delete(key);
    }
  }
  getWearAt(x, y) {
    return this.cells.get(Math.floor(x) + "," + Math.floor(y))?.wear ?? 0;
  }
}
