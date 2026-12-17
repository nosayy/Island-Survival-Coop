export class SpatialGrid {
  constructor({cellSize=4}={}) {
    if(!Number.isFinite(cellSize)||cellSize<=0) throw new RangeError("cellSize must be positive");
    this.cellSize=cellSize; this.rows=new Map(); this.count=0;
  }
  getLevel(floorLevel=0) {
    if(!Number.isInteger(floorLevel)||floorLevel<0) throw new RangeError("floorLevel must be a non-negative integer");
    return this.rows.get(floorLevel)??null;
  }
  _bucket(floorLevel,cellX,cellY,create=false) {
    let level=this.rows.get(floorLevel);
    if(!level&&create) this.rows.set(floorLevel,level=new Map());
    let row=level?.get(cellY);
    if(!row&&create) level.set(cellY,row=new Map());
    let bucket=row?.get(cellX);
    if(!bucket&&create) row.set(cellX,bucket=new Set());
    return bucket??null;
  }
  insert(entity) {
    if(!entity||!Number.isFinite(entity.x)||!Number.isFinite(entity.y)) throw new TypeError("Entity requires finite x/y");
    if(entity.__grid===this) return this.update(entity);
    if(entity.__grid) entity.__grid.remove(entity);
    const floor=entity.floorLevel??0,cx=Math.floor(entity.x/this.cellSize),cy=Math.floor(entity.y/this.cellSize);
    this._bucket(floor,cx,cy,true).add(entity);
    entity.__grid=this;entity.__cellX=cx;entity.__cellY=cy;entity.__cellFloorLevel=floor;
    this.count++;return entity;
  }
  update(entity) {
    if(entity.__grid!==this) return this.insert(entity);
    const floor=entity.floorLevel??0,cx=Math.floor(entity.x/this.cellSize),cy=Math.floor(entity.y/this.cellSize);
    if(cx===entity.__cellX&&cy===entity.__cellY&&floor===entity.__cellFloorLevel) return false;
    this._removeFromCell(entity);
    this._bucket(floor,cx,cy,true).add(entity);
    entity.__cellX=cx;entity.__cellY=cy;entity.__cellFloorLevel=floor;
    return true;
  }
  _removeFromCell(entity) {
    const level=this.rows.get(entity.__cellFloorLevel),row=level?.get(entity.__cellY),bucket=row?.get(entity.__cellX);
    if(bucket) {bucket.delete(entity);if(!bucket.size)row.delete(entity.__cellX);if(!row.size)level.delete(entity.__cellY);if(!level.size)this.rows.delete(entity.__cellFloorLevel);}
  }
  remove(entity) {
    if(!entity||entity.__grid!==this) return false;
    this._removeFromCell(entity);
    delete entity.__grid;delete entity.__cellX;delete entity.__cellY;delete entity.__cellFloorLevel;
    this.count--;return true;
  }
  queryNeighborhood(x,y,out=[],floorLevel=0) {
    if(typeof out==="number") {const requestedFloor=out;out=Array.isArray(floorLevel)?floorLevel:[];floorLevel=requestedFloor;}
    out.length=0;
    const level=this.rows.get(floorLevel);if(!level)return out;
    const cx=Math.floor(x/this.cellSize),cy=Math.floor(y/this.cellSize);
    for(let oy=-1;oy<=1;oy++) {
      const row=level.get(cy+oy);if(!row)continue;
      for(let ox=-1;ox<=1;ox++) {const bucket=row.get(cx+ox);if(bucket)for(const entity of bucket)out.push(entity);}
    }
    return out;
  }
  clear() {
    for(const level of this.rows.values())for(const row of level.values())for(const bucket of row.values())for(const entity of bucket) {
      delete entity.__grid;delete entity.__cellX;delete entity.__cellY;delete entity.__cellFloorLevel;
    }
    this.rows.clear();this.count=0;
  }
}
