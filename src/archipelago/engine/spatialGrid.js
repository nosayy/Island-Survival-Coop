function key(x,y){return x+","+y}
export class SpatialGrid{
 constructor({cellSize=4}={}){if(!Number.isFinite(cellSize)||cellSize<=0)throw new RangeError("cellSize must be positive");this.cellSize=cellSize;this.cells=new Map();this.count=0}
 insert(e){if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.y))throw new TypeError("Entity requires finite x/y");if(e.__grid===this)return this.update(e);if(e.__grid)e.__grid.remove(e);const k=key(Math.floor(e.x/this.cellSize),Math.floor(e.y/this.cellSize));let b=this.cells.get(k);if(!b)this.cells.set(k,b=new Set());b.add(e);e.__grid=this;e.__cell=k;this.count++;return e}
 update(e){if(e.__grid!==this)return this.insert(e);const k=key(Math.floor(e.x/this.cellSize),Math.floor(e.y/this.cellSize));if(k===e.__cell)return false;const old=this.cells.get(e.__cell);if(old){old.delete(e);if(!old.size)this.cells.delete(e.__cell)}let b=this.cells.get(k);if(!b)this.cells.set(k,b=new Set());b.add(e);e.__cell=k;return true}
 remove(e){if(!e||e.__grid!==this)return false;const b=this.cells.get(e.__cell);if(b){b.delete(e);if(!b.size)this.cells.delete(e.__cell)}delete e.__grid;delete e.__cell;this.count--;return true}
 queryNeighborhood(x,y,out=[]){out.length=0;const cx=Math.floor(x/this.cellSize),cy=Math.floor(y/this.cellSize);for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const b=this.cells.get(key(cx+ox,cy+oy));if(b)for(const e of b)out.push(e)}return out}
 clear(){for(const b of this.cells.values())for(const e of b){delete e.__grid;delete e.__cell}this.cells.clear();this.count=0}
}