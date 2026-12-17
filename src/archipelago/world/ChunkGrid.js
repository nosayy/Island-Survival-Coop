/**
 * Sparse, renderer-independent chunk storage.
 * Coordinates may be negative; keys are stable integer chunk coordinates.
 */
export class ChunkGrid {
  constructor({ chunkSize = 16 } = {}) {
    if (!Number.isInteger(chunkSize) || chunkSize < 1) {
      throw new RangeError("chunkSize must be a positive integer");
    }
    this.chunkSize = chunkSize;
    this.chunks = new Map();
  }

  static chunkCoordinate(value, chunkSize) {
    if (!Number.isFinite(value)) throw new TypeError("World coordinate must be finite");
    return Math.floor(value / chunkSize);
  }

  getChunkCoordinates(worldX, worldY) {
    return {
      x: ChunkGrid.chunkCoordinate(worldX, this.chunkSize),
      y: ChunkGrid.chunkCoordinate(worldY, this.chunkSize)
    };
  }

  key(chunkX, chunkY) {
    if (!Number.isInteger(chunkX) || !Number.isInteger(chunkY)) {
      throw new TypeError("Chunk coordinates must be integers");
    }
    return chunkX + "," + chunkY;
  }

  set(chunkX, chunkY, value) {
    if (value === undefined) throw new TypeError("Chunk value cannot be undefined");
    this.chunks.set(this.key(chunkX, chunkY), { x: chunkX, y: chunkY, value });
    return value;
  }

  get(chunkX, chunkY) {
    return this.chunks.get(this.key(chunkX, chunkY))?.value;
  }

  getAt(worldX, worldY) {
    const { x, y } = this.getChunkCoordinates(worldX, worldY);
    return this.get(x, y);
  }

  has(chunkX, chunkY) {
    return this.chunks.has(this.key(chunkX, chunkY));
  }

  delete(chunkX, chunkY) {
    return this.chunks.delete(this.key(chunkX, chunkY));
  }

  getVisibleInto(out, bounds, paddingChunks = 0) {
    const values=["minX","minY","maxX","maxY"].map(key=>bounds?.[key]);
    if(!Array.isArray(out)||!values.every(Number.isFinite)||bounds.maxX<bounds.minX||
      bounds.maxY<bounds.minY||!Number.isInteger(paddingChunks)||paddingChunks<0) {
      throw new RangeError("Invalid visible bounds, output buffer or chunk padding");
    }
    out.length=0;
    const minX=ChunkGrid.chunkCoordinate(bounds.minX,this.chunkSize)-paddingChunks;
    const minY=ChunkGrid.chunkCoordinate(bounds.minY,this.chunkSize)-paddingChunks;
    const maxX=ChunkGrid.chunkCoordinate(bounds.maxX,this.chunkSize)+paddingChunks;
    const maxY=ChunkGrid.chunkCoordinate(bounds.maxY,this.chunkSize)+paddingChunks;
    for(let y=minY;y<=maxY;y++) for(let x=minX;x<=maxX;x++) {
      const chunk=this.chunks.get(this.key(x,y));if(chunk)out.push(chunk);
    }
    return out;
  }

  getVisible(bounds,paddingChunks=0) {
    return this.getVisibleInto([],bounds,paddingChunks);
  }

  clear() {
    this.chunks.clear();
  }

  get size() {
    return this.chunks.size;
  }
}
