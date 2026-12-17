function makeCanvas(width, height) {
  if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(width, height);
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  throw new Error("Canvas support is required for terrain chunk caching");
}

const COLORS = Object.freeze({
  water: "#14465f",
  shallow: "#3bb3b0",
  wetSand: "#a8976f",
  sand: "#d8c088",
  grass: "#5d8e52",
  forest: "#386d46",
  rock: "#747c78",
  cliff: "#5b6260",
  peak: "#9da49f"
});

function tileToneHash(x, y, salt = 0) {
  let n = Math.imul((x + salt * 31) ^ 0x9e3779b1, 0x85ebca6b);
  n = Math.imul(n ^ (y + 17 + salt * 13), 0xc2b2ae35);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967295;
}

export class TerrainChunkCache {
  constructor(
    scene,
    {
      tileWidth = 48,
      tileHeight = 24,
      elevationStep = 7,
      canvasFactory = makeCanvas,
      lazy = false,
      maxEntries = Infinity
    } = {}
  ) {
    this.scene = scene;
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.elevationStep = elevationStep;
    this.canvasFactory = canvasFactory;
    this.lazy = Boolean(lazy);
    this.maxEntries = maxEntries;
    this.entries = new Map();
    this.origin = { x: 0, y: 0 };
    this.chunkSize = scene.island.chunks.chunkSize;
    this.useTick = 0;
    if (!this.lazy) this.build();
  }

  buildChunk(key) {
    const tiles = this.scene.renderChunks.get(key);
    if (!tiles) return null;
    const size = this.chunkSize;
    const hw = this.tileWidth / 2;
    const hh = this.tileHeight / 2;
    const step = this.elevationStep;
    // Ample vertical headroom so tall mountain ridges (elevation up to ~16+) never clip at chunk tops.
    const marginX = size * hw + 12;
    const marginY = 148;
    const width = size * this.tileWidth + 24;
    const height = size * this.tileHeight + 220;
    const canvas = this.canvasFactory(width, height);
    const ctx = canvas.getContext("2d");
    const canStroke = typeof ctx.stroke === "function";
    const canEllipse = typeof ctx.ellipse === "function";

    for (const item of tiles) {
      const tile = item.tile;
      const x = item.tileX - Math.floor(item.tileX / size) * size;
      const y = item.tileY - Math.floor(item.tileY / size) * size;
      const px = (x - y) * hw + marginX;
      // Corner heights c[0..3] already encode the true world elevation at each diamond vertex.
      const py = (x + y) * hh + marginY;
      const c = item.corners;
      const p = [
        [px, py - hh - c[0] * step],
        [px + hw, py - c[1] * step],
        [px, py + hh - c[2] * step],
        [px - hw, py - c[3] * step]
      ];

      const east = Math.max(0, item.eastDrop);
      const south = Math.max(0, item.southDrop);
      if (east > 0.65) {
        ctx.beginPath();
        ctx.moveTo(...p[1]);
        ctx.lineTo(...p[2]);
        ctx.lineTo(p[2][0], p[2][1] + east * step);
        ctx.lineTo(p[1][0], p[1][1] + east * step);
        ctx.closePath();
        ctx.fillStyle = "#414745";
        ctx.fill();
        if (canStroke && east > 1.0) {
          ctx.strokeStyle = "rgba(22,26,28,.35)";
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p[1][0], p[1][1] + east * step * 0.45);
          ctx.lineTo(p[2][0], p[2][1] + east * step * 0.45);
          ctx.stroke();
        }
      }
      if (south > 0.65) {
        ctx.beginPath();
        ctx.moveTo(...p[2]);
        ctx.lineTo(...p[3]);
        ctx.lineTo(p[3][0], p[3][1] + south * step);
        ctx.lineTo(p[2][0], p[2][1] + south * step);
        ctx.closePath();
        ctx.fillStyle = "#5a605b";
        ctx.fill();
        if (canStroke && south > 1.0) {
          ctx.strokeStyle = "rgba(220,214,196,.22)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p[2][0], p[2][1] + south * step * 0.45);
          ctx.lineTo(p[3][0], p[3][1] + south * step * 0.45);
          ctx.stroke();
        }
      }

      // Slightly expand top diamond vertices by 0.35px outward to eliminate sub-pixel seams on steep slopes.
      const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) * 0.25;
      const cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) * 0.25;
      ctx.beginPath();
      for (let i = 0; i < 4; i += 1) {
        const dx = p[i][0] - cx;
        const dy = p[i][1] - cy;
        const len = Math.hypot(dx, dy) || 1;
        const vx = p[i][0] + (dx / len) * 0.35;
        const vy = p[i][1] + (dy / len) * 0.35;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fillStyle = COLORS[tile.material] ?? COLORS.grass;
      ctx.fill();

      // Bathymetric ocean shading & turquoise lagoon reef gradient.
      if (tile.material === "water" && Number.isFinite(tile.waterDepth) && tile.waterDepth > 0.25) {
        const depthAlpha = Math.min(0.46, (tile.waterDepth - 0.2) * 0.56);
        ctx.fillStyle = "rgba(7,22,36," + depthAlpha.toFixed(3) + ")";
        ctx.fill();
      } else if (tile.material === "shallow") {
        const shallowTone = tileToneHash(item.tileX, item.tileY, 2);
        if (shallowTone > 0.48) {
          ctx.fillStyle = "rgba(130,242,230," + ((shallowTone - 0.48) * 0.18).toFixed(3) + ")";
          ctx.fill();
        }
      }

      // Altitude & biome tinting so highland meadows and granite summits read naturally.
      if (tile.material === "grass" && tile.elevation > 1.4) {
        ctx.fillStyle = "rgba(218,225,130," + Math.min(0.16, (tile.elevation - 1.4) * 0.05).toFixed(3) + ")";
        ctx.fill();
      } else if (tile.material === "peak" && tile.elevation > 7.1) {
        ctx.fillStyle = "rgba(244,248,246," + Math.min(0.28, (tile.elevation - 7.0) * 0.11).toFixed(3) + ")";
        ctx.fill();
      }

      // Directional 2.5D hillshading from NW sun vector based on corner slope gradient.
      const slopeShade = (c[1] + c[2]) - (c[0] + c[3]);
      if (tile.material !== "water" && tile.material !== "shallow") {
        if (slopeShade > 0.08) {
          ctx.fillStyle = "rgba(255,244,206," + Math.min(0.22, slopeShade * 0.095).toFixed(3) + ")";
          ctx.fill();
        } else if (slopeShade < -0.08) {
          ctx.fillStyle = "rgba(12,20,26," + Math.min(0.32, Math.abs(slopeShade) * 0.125).toFixed(3) + ")";
          ctx.fill();
        }
      }

      // Deterministic micro-tone variation.
      const tone = tileToneHash(item.tileX, item.tileY);
      if (tile.material !== "water" && tone > 0.54) {
        ctx.fillStyle = "rgba(255,248,220," + ((tone - 0.54) * 0.085).toFixed(3) + ")";
        ctx.fill();
      } else if (tone < 0.42) {
        ctx.fillStyle = "rgba(10,20,18," + ((0.42 - tone) * 0.085).toFixed(3) + ")";
        ctx.fill();
      }

      // Stratified cliff fissures, scree ledges, and organic ground details (real Canvas only).
      if (canStroke) {
        const slopeVal = tile.slope ?? Math.max(east, south);
        if (tile.material === "cliff" || (tile.material === "rock" && slopeVal >= 0.55) || (tile.material === "peak" && slopeVal >= 0.65)) {
          const midN = [(p[0][0] + p[1][0]) * 0.5, (p[0][1] + p[1][1]) * 0.5];
          const midS = [(p[2][0] + p[3][0]) * 0.5, (p[2][1] + p[3][1]) * 0.5];
          ctx.strokeStyle = "rgba(26,30,32,.26)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(midN[0] * 0.65 + cx * 0.35, midN[1] * 0.65 + cy * 0.35);
          ctx.lineTo(cx + (tone - 0.5) * 8, cy + 2);
          ctx.lineTo(midS[0] * 0.65 + cx * 0.35, midS[1] * 0.65 + cy * 0.35);
          ctx.stroke();

          ctx.strokeStyle = "rgba(232,228,214,.18)";
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(p[3][0] * 0.55 + cx * 0.45, p[3][1] * 0.55 + cy * 0.45);
          ctx.lineTo(p[1][0] * 0.45 + cx * 0.55, p[1][1] * 0.45 + cy * 0.55);
          ctx.stroke();
        }
        if (east > 0.65 || south > 0.65) {
          ctx.strokeStyle = "rgba(238,230,204,.24)";
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          if (east > 0.65) {
            ctx.moveTo(...p[1]);
            ctx.lineTo(...p[2]);
          }
          if (south > 0.65) {
            ctx.moveTo(...p[2]);
            ctx.lineTo(...p[3]);
          }
          ctx.stroke();
        }
      }

      if (canEllipse && tile.material !== "water" && tile.material !== "shallow") {
        const fleck = tileToneHash(item.tileX, item.tileY, 5);
        if (tile.material === "sand" && fleck > 0.66) {
          ctx.fillStyle = "rgba(252,240,205,.24)";
          ctx.beginPath();
          ctx.ellipse(cx + (tone - 0.5) * 10, cy + (fleck - 0.8) * 6, 3.2, 1.3, 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else if ((tile.material === "rock" || tile.material === "cliff") && fleck > 0.58) {
          ctx.fillStyle = "rgba(32,38,38,.20)";
          ctx.beginPath();
          ctx.ellipse(cx + (tone - 0.5) * 9, cy + (fleck - 0.75) * 6, 2.6, 1.2, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const entry = { canvas, marginX, marginY, width, height, lastUsed: ++this.useTick };
    this.entries.set(key, entry);
    this.evictToLimit();
    return entry;
  }

  build() {
    for (const key of this.scene.renderChunks.keys()) this.buildChunk(key);
  }

  ensureChunk(key) {
    return this.entries.get(key) ?? this.buildChunk(key);
  }

  evictToLimit() {
    if (!Number.isFinite(this.maxEntries) || this.entries.size <= this.maxEntries) return 0;
    let removed = 0;
    const sorted = [...this.entries.entries()].sort((a, b) => a[1].lastUsed - b[1].lastUsed);
    for (const [key, entry] of sorted) {
      if (this.entries.size <= this.maxEntries) break;
      if (entry.canvas && "width" in entry.canvas && "height" in entry.canvas) {
        entry.canvas.width = 0;
        entry.canvas.height = 0;
      }
      this.entries.delete(key);
      removed += 1;
    }
    return removed;
  }

  invalidateChunk(chunkX, chunkY) {
    const key = chunkX + "," + chunkY;
    const entry = this.entries.get(key);
    if (entry?.canvas && "width" in entry.canvas) {
      entry.canvas.width = 0;
      entry.canvas.height = 0;
    }
    return this.entries.delete(key);
  }

  pruneOutside(visibleChunks, paddingChunks = 1) {
    if (!Array.isArray(visibleChunks) || !visibleChunks.length) return 0;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of visibleChunks) {
      if (c.x < minX) minX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.x > maxX) maxX = c.x;
      if (c.y > maxY) maxY = c.y;
    }
    minX -= paddingChunks;
    minY -= paddingChunks;
    maxX += paddingChunks;
    maxY += paddingChunks;
    let removed = 0;
    for (const [key, entry] of this.entries.entries()) {
      const [cx, cy] = key.split(",").map(Number);
      if (cx < minX || cx > maxX || cy < minY || cy > maxY) {
        if (entry.canvas && "width" in entry.canvas) {
          entry.canvas.width = 0;
          entry.canvas.height = 0;
        }
        this.entries.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  dispose() {
    for (const entry of this.entries.values()) {
      if (entry.canvas && "width" in entry.canvas && "height" in entry.canvas) {
        entry.canvas.width = 0;
        entry.canvas.height = 0;
      }
    }
    this.entries.clear();
  }

  draw(ctx, camera, chunk) {
    const key = chunk.x + "," + chunk.y;
    const entry = this.ensureChunk(key);
    if (!entry) return false;
    entry.lastUsed = ++this.useTick;
    const origin = camera.worldToScreenInto(this.origin, chunk.x * this.chunkSize, chunk.y * this.chunkSize);
    const z = camera.zoom;
    ctx.drawImage(entry.canvas, origin.x - entry.marginX * z, origin.y - entry.marginY * z, entry.width * z, entry.height * z);
    return true;
  }

  get count() {
    return this.entries.size;
  }
}
