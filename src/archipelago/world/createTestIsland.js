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

/**
 * Creates deterministic, renderer-independent sample island chunks.
 * Tile data contains material and elevation only; collision is separate.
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

  for (let cy = 0; cy < Math.ceil(height / chunkSize); cy += 1) {
    for (let cx = 0; cx < Math.ceil(width / chunkSize); cx += 1) {
      const tiles = [];
      for (let localY = 0; localY < chunkSize; localY += 1) {
        for (let localX = 0; localX < chunkSize; localX += 1) {
          const x = cx * chunkSize + localX;
          const y = cy * chunkSize + localY;
          if (x >= width || y >= height) continue;

          const nx = (x - centerX) / (width * 0.47);
          const ny = (y - centerY) / (height * 0.47);
          const distance = Math.sqrt(nx * nx + ny * ny);
          const coastNoise = (hash2D(x, y, seed) - 0.5) * 0.22;
          const islandMask = 1 - smoothstep(0.78, 1.08, distance + coastNoise);
          const detail = hash2D(x + 97, y - 31, seed ^ 0x51f15e);
          const isLand = islandMask > 0.5;
          let material = "water";
          let elevation = 0;

          if (isLand) {
            const coast = distance > 0.76 + coastNoise;
            const hillA = Math.exp(-(((nx + 0.18) ** 2) / 0.075 + ((ny - 0.08) ** 2) / 0.12)) * 2.55;
            const hillB = Math.exp(-(((nx - 0.27) ** 2) / 0.055 + ((ny + 0.24) ** 2) / 0.085)) * 1.85;
            const ridgeNoise = (detail - 0.5) * 0.18 + (hash2D(x - 43, y + 71, seed ^ 0x2f6e2b1) - 0.5) * 0.12;
            elevation = coast ? 0 : Math.max(0, Math.min(3.2, (hillA + hillB + ridgeNoise) * smoothstep(0.82, 0.98, islandMask)));
            material = coast ? "sand" : elevation > 1.45 ? "rock" : detail > 0.78 ? "forest" : "grass";
          }

          const tile = { x, y, material, elevation };
          tiles.push(tile);
          tileLookup.set(x + "," + y, tile);
          if (!isLand) collision.add(x + "," + y);
        }
      }
      chunks.set(cx, cy, tiles);
    }
  }

  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const tile=tileLookup.get(x+","+y);if(!tile||tile.material!=="water")continue;let near=false;for(let oy=-2;oy<=2&&!near;oy++)for(let ox=-2;ox<=2;ox++){const n=tileLookup.get((x+ox)+","+(y+oy));if(n&&(n.material==="sand"||n.material==="grass"||n.material==="forest"||n.material==="rock")){near=true;break}}if(near){tile.material="shallow";collision.delete(x+","+y)}}
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const tile=tileLookup.get(x+","+y);if(!tile||tile.material!=="sand")continue;let nearWater=false;for(let oy=-1;oy<=1&&!nearWater;oy++)for(let ox=-1;ox<=1;ox++){if(tileLookup.get((x+ox)+","+(y+oy))?.material==="shallow"){nearWater=true;break}}if(nearWater)tile.material="wetSand"}

  return {
    seed,
    width,
    height,
    chunks,
    collision,
    getTile(x, y) {
      return tileLookup.get(Math.floor(x) + "," + Math.floor(y)) ?? null;
    },
    isBlocked(x, y) {
      return collision.has(Math.floor(x) + "," + Math.floor(y));
    }
  };
}
