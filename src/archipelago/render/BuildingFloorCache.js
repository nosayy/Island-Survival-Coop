import { FLOOR_HEIGHT_PX } from "../math/isometric.js";

function createCanvas(width, height) {
  if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(width, height);
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  const noop = () => {};
  const context = {
    beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop, fill: noop, stroke: noop,
    drawImage: noop, save: noop, restore: noop
  };
  return { width, height, getContext: () => context };
}

function hashTile(gx, gy, floorLevel) {
  let n = Math.imul((gx + 37) ^ (floorLevel * 131), 0x45d9f3b);
  n = Math.imul(n ^ (gy + 73), 0x45d9f3b);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967295;
}

export class BuildingFloorCache {
  constructor(building, { tileWidth = 48, tileHeight = 24, canvasFactory = createCanvas } = {}) {
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.canvasFactory = canvasFactory;
    this.marginX = building.size * tileWidth / 2 + 24;
    this.marginY = building.size * tileHeight / 2 + 32;
    this.width = Math.ceil(building.size * tileWidth + 48);
    // Keep exact expected south tip margin for 8x8 villa footprint tests.
    this.height = Math.ceil(building.size * tileHeight + this.marginY + 8);
    this.entries = new Map();
    this.origin = { x: 0, y: 0 };
    this.tileScreen = { x: 0, y: 0 };
    this.buildCount = 0;
    this.lastDrawCount = 0;
    this.setBuilding(building);
  }

  setBuilding(building) {
    this.building = building;
    this.build();
    this.revision = building.roomRevision;
  }

  build() {
    this.entries.clear();
    const groups = new Map();
    for (const tile of this.building.floors) {
      const key = tile.floorLevel + ":" + tile.roomId;
      let group = groups.get(key);
      if (!group) groups.set(key, group = { floorLevel: tile.floorLevel, roomId: tile.roomId, tiles: [] });
      group.tiles.push(tile);
    }

    const halfW = this.tileWidth / 2;
    const halfH = this.tileHeight / 2;
    const bx = this.building.x;
    const by = this.building.y;
    const size = this.building.size;
    const floorLookup = this.building.floorLookup;

    const fillQuad = (target, p0, p1, p2, p3, fillStyle) => {
      target.beginPath();
      target.moveTo(p0[0], p0[1]);
      target.lineTo(p1[0], p1[1]);
      target.lineTo(p2[0], p2[1]);
      target.lineTo(p3[0], p3[1]);
      target.closePath();
      target.fillStyle = fillStyle;
      target.fill();
    };

    for (const [key, group] of groups) {
      const canvas = this.canvasFactory(this.width, this.height);
      const shade = this.canvasFactory(this.width, this.height);
      const ctx = canvas.getContext("2d");
      const shadeCtx = shade.getContext("2d");

      // Painter's order ensures upper-floor slab edges overlap cleanly.
      const orderedTiles = [...group.tiles].sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy) || a.gy - b.gy);

      for (const tile of orderedTiles) {
        if (tile.isStairwellCutout) continue;
        const lx = tile.gx - bx;
        const ly = tile.gy - by;
        const px = (lx + 0.5 - (ly + 0.5)) * halfW + this.marginX;
        const py = (lx + 0.5 + (ly + 0.5)) * halfH + this.marginY;
        const iso = (u, v, z = 0) => [
          px + (u - v) * halfW,
          py - halfH + (u + v) * halfH - z
        ];

        const roll = hashTile(tile.gx, tile.gy, group.floorLevel);
        const isGroundStorage = group.floorLevel === 0 && ly < Math.floor(size / 2);
        const isTechRoom = group.floorLevel === 2 && lx >= 5 && ly < 3;

        // 1. Upper-floor exterior slab fascia gives second storey & roof real 3D thickness.
        if (group.floorLevel >= 1) {
          const hasSouthNeighbor = floorLookup.has(group.floorLevel + ":" + tile.gx + "," + (tile.gy + 1));
          const hasEastNeighbor = floorLookup.has(group.floorLevel + ":" + (tile.gx + 1) + "," + tile.gy);
          const slabDepth = 5;
          if (!hasSouthNeighbor) {
            fillQuad(
              ctx,
              iso(0, 1, 0),
              iso(1, 1, 0),
              iso(1, 1, -slabDepth),
              iso(0, 1, -slabDepth),
              group.floorLevel === 2 ? "#656156" : "#5a4634"
            );
          }
          if (!hasEastNeighbor) {
            fillQuad(
              ctx,
              iso(1, 0, 0),
              iso(1, 1, 0),
              iso(1, 1, -slabDepth),
              iso(1, 0, -slabDepth),
              group.floorLevel === 2 ? "#524e45" : "#483728"
            );
          }
        }

        // 2. Base tile diamond.
        let baseColor = group.floorLevel === 0 ? "#887052" : group.floorLevel === 1 ? "#9c8668" : "#b3a17e";
        if (isGroundStorage) baseColor = roll > 0.5 ? "#7b7d75" : "#74766e";
        else if (isTechRoom) baseColor = roll > 0.5 ? "#7e827f" : "#777b78";
        else if (group.floorLevel === 2) baseColor = roll > 0.6 ? "#aba086" : "#b3a17e";

        fillQuad(ctx, iso(0, 0), iso(1, 0), iso(1, 1), iso(0, 1), baseColor);

        // 3. Procedural material detail strictly inside the tile diamond.
        if (isGroundStorage || isTechRoom) {
          // Flagstone / industrial concrete tile seams.
          const subTone = isTechRoom ? "rgba(255,255,255,.045)" : "rgba(240,242,232,.05)";
          fillQuad(ctx, iso(0.03, 0.03), iso(0.49, 0.03), iso(0.49, 0.49), iso(0.03, 0.49), subTone);
          fillQuad(ctx, iso(0.51, 0.51), iso(0.97, 0.51), iso(0.97, 0.97), iso(0.51, 0.97), "rgba(18,22,20,.055)");
          ctx.strokeStyle = isTechRoom ? "rgba(28,34,36,.24)" : "rgba(34,38,34,.2)";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          const h0 = iso(0, 0.5), h1 = iso(1, 0.5);
          const v0 = iso(0.5, 0), v1 = iso(0.5, 1);
          ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]);
          ctx.moveTo(v0[0], v0[1]); ctx.lineTo(v1[0], v1[1]);
          ctx.stroke();
        } else if (group.floorLevel === 2) {
          // Terrace stone pavers with subtle mortar lines & sunlit edge.
          if ((lx + ly) % 2 === 0) {
            fillQuad(ctx, iso(0.04, 0.04), iso(0.96, 0.04), iso(0.96, 0.96), iso(0.04, 0.96), "rgba(255,248,225,.04)");
          }
          ctx.strokeStyle = "rgba(56,50,40,.18)";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          const m0 = iso(0.5, 0), m1 = iso(0.5, 1);
          const n0 = iso(0, 0.5), n1 = iso(1, 0.5);
          ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]);
          ctx.moveTo(n0[0], n0[1]); ctx.lineTo(n1[0], n1[1]);
          ctx.stroke();
        } else {
          // Ground & upper storey hardwood floorboards (4 planks per tile).
          const plankColors = group.floorLevel === 0
            ? ["#82684b", "#8d7253", "#7b6246", "#937858"]
            : ["#978163", "#a28c6d", "#8f795c", "#a89272"];
          const planks = 4;
          for (let p = 0; p < planks; p += 1) {
            const u0 = p / planks;
            const u1 = (p + 1) / planks;
            const colorIdx = (tile.gx * 3 + tile.gy * 5 + p) % plankColors.length;
            fillQuad(ctx, iso(u0, 0), iso(u1, 0), iso(u1, 1), iso(u0, 1), plankColors[colorIdx]);
          }
          ctx.strokeStyle = group.floorLevel === 0 ? "rgba(42,27,16,.24)" : "rgba(48,33,20,.2)";
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          for (let p = 1; p < planks; p += 1) {
            const u = p / planks;
            const a = iso(u, 0), b = iso(u, 1);
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
          }
          // Staggered plank butt-joints add realism without grid noise.
          for (let p = 0; p < planks; p += 1) {
            const jointV = (((tile.gx * 7 + tile.gy * 11 + p * 3) % 7) + 1.5) / 9;
            const a = iso(p / planks, jointV), b = iso((p + 1) / planks, jointV);
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
          }
          ctx.stroke();

          // Living-room woven area rug (ground floor south-west lounge).
          if (group.floorLevel === 0 && lx >= 1 && lx <= 2 && ly >= 4 && ly <= 5) {
            fillQuad(ctx, iso(0.08, 0.08), iso(0.92, 0.08), iso(0.92, 0.92), iso(0.08, 0.92), "#734237");
            fillQuad(ctx, iso(0.16, 0.16), iso(0.84, 0.16), iso(0.84, 0.84), iso(0.16, 0.84), "#8c5243");
            ctx.strokeStyle = "rgba(214,180,126,.45)";
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            if (lx === 1) { const a = iso(0.12, 0.1), b = iso(0.12, 0.9); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
            if (lx === 2) { const a = iso(0.88, 0.1), b = iso(0.88, 0.9); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
            if (ly === 4) { const a = iso(0.1, 0.12), b = iso(0.9, 0.12); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
            if (ly === 5) { const a = iso(0.1, 0.88), b = iso(0.9, 0.88); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
            ctx.stroke();
          }
        }

        // 4. Clean uniform shadow veil for inactive rooms & shadowed lower floors.
        fillQuad(shadeCtx, iso(0, 0), iso(1, 0), iso(1, 1), iso(0, 1), "rgba(8,12,20,.38)");
      }

      this.entries.set(key, { canvas, shade, floorLevel: group.floorLevel, roomId: group.roomId, tiles: group.tiles });
    }
    this.buildCount++;
  }

  draw(ctx, camera, floorLevelFilter = null) {
    if (this.revision !== this.building.roomRevision) {
      this.build();
      this.revision = this.building.roomRevision;
    }
    this.lastDrawCount = 0;
    for (const entry of this.entries.values()) {
      if (floorLevelFilter !== null && entry.floorLevel !== floorLevelFilter) continue;
      const tiles = entry.tiles;
      if (!tiles.length) continue;
      camera.worldToScreenInto(this.origin, this.building.x, this.building.y, this.building.terrainElevation);
      const x = this.origin.x - this.marginX * camera.zoom;
      const y = this.origin.y - this.marginY * camera.zoom - entry.floorLevel * FLOOR_HEIGHT_PX * camera.zoom;
      const drawLayer = (surface, getAlpha) => {
        const visibleAlpha = getAlpha;
        const firstAlpha = visibleAlpha(tiles[0]);
        if (tiles.every(tile => Math.abs(visibleAlpha(tile) - firstAlpha) < 1e-4)) {
          if (firstAlpha > 0.005) {
            ctx.save();
            ctx.globalAlpha = firstAlpha;
            ctx.drawImage(surface, x, y, this.width * camera.zoom, this.height * camera.zoom);
            ctx.restore();
            this.lastDrawCount++;
          }
          return;
        }
        const halfW = this.tileWidth * camera.zoom * 0.5;
        const halfH = this.tileHeight * camera.zoom * 0.5;
        for (const tile of tiles) {
          const alpha = visibleAlpha(tile);
          if (alpha <= 0.005) continue;
          camera.worldToScreenInto(this.tileScreen, tile.gx + 0.5, tile.gy + 0.5, this.building.terrainElevation);
          const cx = this.tileScreen.x;
          const cy = this.tileScreen.y - entry.floorLevel * FLOOR_HEIGHT_PX * camera.zoom;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(cx, cy - halfH);
          ctx.lineTo(cx + halfW, cy);
          ctx.lineTo(cx, cy + halfH);
          ctx.lineTo(cx - halfW, cy);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(surface, x, y, this.width * camera.zoom, this.height * camera.zoom);
          ctx.restore();
          this.lastDrawCount++;
        }
      };
      drawLayer(entry.canvas, tile => tile.currentAlpha);
      if (tiles.some(tile => tile.darkenAlpha > 0.005)) drawLayer(entry.shade, tile => tile.darkenAlpha);
    }
    return this.lastDrawCount;
  }

  get count() { return this.entries.size; }
  get surfaces() { return this.entries.size; }
}
