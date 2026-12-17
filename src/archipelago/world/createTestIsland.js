import { ChunkGrid } from "./ChunkGrid.js";

function hash2D(x, y, seed) {
  let value = Math.imul(x ^ seed, 0x45d9f3b);
  value = Math.imul(value ^ y, 0x45d9f3b);
  value ^= value >>> 16;
  return (value >>> 0) / 4294967295;
}

function smoothstep(edge0, edge1, value) {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function valueNoise2D(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const n00 = hash2D(ix, iy, seed);
  const n10 = hash2D(ix + 1, iy, seed);
  const n01 = hash2D(ix, iy + 1, seed);
  const n11 = hash2D(ix + 1, iy + 1, seed);
  return lerp(lerp(n00, n10, ux), lerp(n01, n11, ux), uy);
}

function fbm2D(x, y, seed, octaves = 4) {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise2D(x * frequency, y * frequency, seed + i * 1013) * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.03;
  }
  return sum / (norm || 1);
}

function ridged2D(x, y, seed, octaves = 4) {
  let sum = 0;
  let amplitude = 0.55;
  let frequency = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    let n = 1 - Math.abs(valueNoise2D(x * frequency, y * frequency, seed + i * 1973) * 2 - 1);
    n *= n * weight;
    weight = Math.max(0.25, Math.min(1, n * 1.45));
    sum += n * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.12;
  }
  return sum / (norm || 1);
}

function terraceElevation(height, stepSize = 1.35, blend = 0.42) {
  const stepped = Math.floor(height / stepSize) * stepSize +
    smoothstep(0.18, 0.88, (height % stepSize) / stepSize) * stepSize;
  return lerp(height, stepped, blend);
}

const SURFACE_PROPERTIES = Object.freeze({
  water: { passable: false, walkSpeed: 0, footstep: "none", biome: "ocean" },
  shallow: { passable: true, walkSpeed: 0.65, footstep: "splash", biome: "lagoon" },
  wetSand: { passable: true, walkSpeed: 0.94, footstep: "wet-sand", biome: "shore" },
  sand: { passable: true, walkSpeed: 0.96, footstep: "sand", biome: "beach" },
  grass: { passable: true, walkSpeed: 1, footstep: "grass", biome: "meadow" },
  forest: { passable: true, walkSpeed: 0.92, footstep: "forest", biome: "jungle" },
  rock: { passable: true, walkSpeed: 0.88, footstep: "stone", biome: "foothills" },
  cliff: { passable: true, walkSpeed: 0.76, footstep: "stone", biome: "cliff" },
  peak: { passable: true, walkSpeed: 0.82, footstep: "stone", biome: "alpine-peak" }
});

/**
 * Creates deterministic, renderer-independent archipelago terrain with coastal bays,
 * a central buildable valley, terraced mountain ridges, granite peaks, and biomes.
 * Tile data contains material, elevation, slope, moisture and bathymetry metadata.
 */
export function createTestIsland({
  seed = 1847,
  width = 64,
  height = 64,
  chunkSize = 16
} = {}) {
  if (!Number.isInteger(width) || !Number.isInteger(height) ||
      width < 8 || height < 8 || !Number.isInteger(seed)) {
    throw new RangeError("Island dimensions must be integers >= 8 and seed an integer");
  }

  const chunks = new ChunkGrid({ chunkSize });
  const collision = new Set();
  const tileLookup = new Map();
  const centerX = (width - 1) / 2;
  const centerY = (height - 1) / 2;
  const minDim = Math.min(width, height);
  const scaleFactor = minDim / 64;

  // Step 1: Sculpt island silhouette, mountain ridges, passes, and settlement valley.
  const rawGrid = Array.from({ length: height }, () => Array(width));
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const nx = (x - centerX) / (width * 0.46);
      const ny = (y - centerY) / (height * 0.46);
      const distance = Math.hypot(nx, ny);

      const warpX = fbm2D(nx * 2.1 + 3.4, ny * 2.1 - 1.7, seed ^ 0x13579bdf, 3) - 0.5;
      const warpY = fbm2D(nx * 2.1 - 4.2, ny * 2.1 + 2.8, seed ^ 0x2468ace0, 3) - 0.5;
      const wx = nx + warpX * 0.24;
      const wy = ny + warpY * 0.24;

      // Natural archipelago coastline with a sheltered southern harbor bay & eastern cove.
      const coastNoise = (fbm2D(wx * 2.6 + 11.2, wy * 2.6 - 7.3, seed ^ 0x3a7f91, 4) - 0.5) * 0.34;
      const microCoast = (hash2D(x, y, seed) - 0.5) * 0.035;
      const southBay = Math.exp(-(((nx - 0.05) ** 2) / 0.07 + ((ny - 0.72) ** 2) / 0.06)) * 0.16;
      const eastCove = Math.exp(-(((nx - 0.68) ** 2) / 0.055 + ((ny - 0.05) ** 2) / 0.06)) * 0.12;
      const effectiveDist = distance + coastNoise + microCoast + southBay + eastCove;
      const islandMask = 1 - smoothstep(0.76, 1.03, effectiveDist);
      const isLand = islandMask > 0.5;

      const moisture = fbm2D(nx * 3.1 - 5.1, ny * 3.1 + 8.4, seed ^ 0x6f4b3d, 3);
      const detail = hash2D(x + 97, y - 31, seed ^ 0x51f15e);

      let elevation = 0;
      let shoreFactor = 0;
      if (isLand) {
        const inlandFactor = smoothstep(0.5, 0.92, islandMask);
        shoreFactor = 1 - smoothstep(0.5, 0.66, islandMask);

        // Twin mountain massifs + connecting northern alpine ridge + western coastal bluff.
        const westMassif = Math.exp(-(((nx + 0.24) ** 2) / 0.082 + ((ny + 0.32) ** 2) / 0.072));
        const eastMassif = Math.exp(-(((nx - 0.31) ** 2) / 0.064 + ((ny + 0.22) ** 2) / 0.068));
        const ridgeBridge = Math.exp(-(((nx - 0.03) ** 2) / 0.14 + ((ny + 0.33) ** 2) / 0.028)) * 0.62;
        const bluffHill = Math.exp(-(((nx + 0.43) ** 2) / 0.048 + ((ny - 0.16) ** 2) / 0.058)) * 0.38;

        const mountainEnvelope = Math.max(westMassif * 1.08, eastMassif * 0.88, ridgeBridge, bluffHill);
        const ridgeCore = ridged2D(wx * 2.85 + 1.9, wy * 2.85 - 2.6, seed ^ 0x99d1c3, 4);
        const fbmHill = fbm2D(wx * 2.2 - 3.3, wy * 2.2 + 5.7, seed ^ 0x4b72e1, 3);

        // Sculpt dramatic mountain elevation (tall peaks ~8.5-9.8 scaled cleanly with island size).
        const maxPeakScale = Math.max(4.6, 9.6 * Math.min(1.05, Math.max(0.68, scaleFactor)));
        let rawElev = mountainEnvelope * (0.58 + ridgeCore * 0.66) * maxPeakScale;
        rawElev += fbmHill * 1.15 * inlandFactor;

        // Add subtle terraced rock shelves on mountain slopes while keeping foothill slopes smooth.
        const terraced = terraceElevation(rawElev, 1.35, 0.34);
        rawElev = lerp(rawElev, terraced, smoothstep(1.8, 4.5, rawElev));

        // Gently level the central-south settlement valley for the 3-storey villa & camp terrace.
        const villaZone = Math.exp(-(((nx - 0.0) ** 2) / 0.095 + ((ny - 0.02) ** 2) / 0.095));
        const valleyBlend = smoothstep(0.32, 0.62, villaZone);
        const terraceTarget = 0.45 + (fbmHill - 0.5) * 0.14;
        rawElev = lerp(rawElev, terraceTarget, valleyBlend * 0.96);

        // Taper smoothly into the beach shoreline except on dramatic NW sea bluffs.
        const bluffProtect = smoothstep(0.25, 0.75, westMassif + bluffHill);
        const coastTaper = smoothstep(0.5, lerp(0.76, 0.58, bluffProtect), islandMask);
        elevation = Math.max(0, Number((rawElev * coastTaper).toFixed(3)));
      }

      rawGrid[y][x] = {
        x, y, nx, ny,
        isLand,
        islandMask,
        effectiveDist,
        shoreFactor,
        moisture,
        detail,
        elevation,
        material: isLand ? "grass" : "water",
        slope: 0,
        waterDepth: isLand ? 0 : smoothstep(0.5, 0.02, islandMask)
      };
    }
  }

  // Step 2: Assign natural highland rock/cliff/peak, forest, meadow, and sandy coast biomes.
  const elevAt = (x, y) => (x >= 0 && y >= 0 && x < width && y < height ? rawGrid[y][x].elevation : 0);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const cell = rawGrid[y][x];
      if (!cell.isLand) continue;

      const maxDiff = Math.max(
        Math.abs(cell.elevation - elevAt(x + 1, y)),
        Math.abs(cell.elevation - elevAt(x - 1, y)),
        Math.abs(cell.elevation - elevAt(x, y + 1)),
        Math.abs(cell.elevation - elevAt(x, y - 1))
      );
      cell.slope = Number(maxDiff.toFixed(3));

      const isVillaClearing = Math.abs(cell.nx) < 0.24 && cell.ny > -0.18 && cell.ny < 0.24;
      const isBeach = cell.elevation < 0.22 && cell.shoreFactor > 0.35;
      const rockFleck = fbm2D(cell.nx * 5.2 + 9.1, cell.ny * 5.2 - 4.4, seed ^ 0x77b41f, 2);

      if (isBeach) {
        cell.material = "sand";
      } else if (cell.elevation >= 6.2 && cell.slope < 1.25) {
        cell.material = "peak";
      } else if ((cell.slope >= 0.82 && cell.elevation >= 1.25) || cell.elevation >= 4.25) {
        cell.material = "cliff";
      } else if (cell.elevation >= 1.65 || (cell.elevation >= 1.15 && rockFleck > 0.56)) {
        cell.material = "rock";
      } else if (!isVillaClearing && (cell.moisture > 0.54 || (cell.elevation > 0.65 && cell.detail > 0.62))) {
        cell.material = "forest";
      } else {
        cell.material = "grass";
      }
    }
  }

  // Step 3: Carve coastal shallow reef/lagoon belt + shoreline wetSand fringe.
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const cell = rawGrid[y][x];
      if (cell.material !== "water") continue;
      let near = false;
      for (let oy = -2; oy <= 2 && !near; oy += 1) {
        for (let ox = -2; ox <= 2; ox += 1) {
          const nx = x + ox, ny = y + oy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height && rawGrid[ny][nx].isLand) {
            near = true;
            break;
          }
        }
      }
      if (near) {
        cell.material = "shallow";
        cell.waterDepth = Number((cell.waterDepth * 0.35).toFixed(3));
      }
    }
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const cell = rawGrid[y][x];
      if (cell.material !== "sand") continue;
      let nearWater = false;
      for (let oy = -1; oy <= 1 && !nearWater; oy += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = x + ox, ny = y + oy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height && rawGrid[ny][nx].material === "shallow") {
            nearWater = true;
            break;
          }
        }
      }
      if (nearWater) cell.material = "wetSand";
    }
  }

  // Step 4: Populate deterministic chunk grid and tile lookup.
  for (let cy = 0; cy < Math.ceil(height / chunkSize); cy += 1) {
    for (let cx = 0; cx < Math.ceil(width / chunkSize); cx += 1) {
      const tiles = [];
      for (let localY = 0; localY < chunkSize; localY += 1) {
        for (let localX = 0; localX < chunkSize; localX += 1) {
          const x = cx * chunkSize + localX;
          const y = cy * chunkSize + localY;
          if (x >= width || y >= height) continue;
          const cell = rawGrid[y][x];
          const tile = {
            x,
            y,
            material: cell.material,
            elevation: cell.elevation,
            slope: cell.slope,
            moisture: Number(cell.moisture.toFixed(3)),
            waterDepth: Number(cell.waterDepth.toFixed(3))
          };
          tiles.push(tile);
          tileLookup.set(x + "," + y, tile);
          if (tile.material === "water") collision.add(x + "," + y);
        }
      }
      chunks.set(cx, cy, tiles);
    }
  }

  return {
    seed,
    width,
    height,
    bounds: Object.freeze({ minX: 0, minY: 0, maxX: width, maxY: height }),
    chunks,
    collision,
    getTile(x, y) {
      return tileLookup.get(Math.floor(x) + "," + Math.floor(y)) ?? null;
    },
    isBlocked(x, y) {
      return collision.has(Math.floor(x) + "," + Math.floor(y));
    },
    getSurfaceInfo(x, y) {
      const tile = tileLookup.get(Math.floor(x) + "," + Math.floor(y));
      if (!tile) return null;
      const meta = SURFACE_PROPERTIES[tile.material] ?? SURFACE_PROPERTIES.grass;
      return {
        x: tile.x,
        y: tile.y,
        material: tile.material,
        biome: meta.biome,
        elevation: tile.elevation,
        slope: tile.slope ?? 0,
        moisture: tile.moisture ?? 0,
        passable: meta.passable,
        walkSpeed: meta.walkSpeed,
        footstep: meta.footstep
      };
    }
  };
}
