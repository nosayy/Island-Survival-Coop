const DIRS=[["north",0,-1,"south"],["east",1,0,"west"],["south",0,1,"north"],["west",-1,0,"east"]];
const key=(x,y)=>x+","+y;
const edge=(x,y,d)=>x+","+y+":"+d;
export class RoomSystem{
 constructor({width,height,floors=[],walls=[]}){if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)throw new RangeError("Invalid room grid");this.width=width;this.height=height;this.floors=new Set(floors.map(([x,y])=>key(x,y)));this.walls=new Set();this.rooms=[];this.roomIds=new Map();this.revision=0;for(const w of walls)this.addWall(w.x,w.y,w.direction,false);this.recalculate()}
 hasFloor(x,y){return this.floors.has(key(x,y))}
 addFloor(x,y){if(x<0||y<0||x>=this.width||y>=this.height||this.hasFloor(x,y))return false;this.floors.add(key(x,y));this.recalculate();return true}
 removeFloor(x,y){const changed=this.floors.delete(key(x,y));if(changed)this.recalculate();return changed}
 hasWall(x,y,d){return this.walls.has(edge(x,y,d))}
 addWall(x,y,d,recalc=true){const dir=DIRS.find(v=>v[0]===d);if(!dir||!this.hasFloor(x,y))return false;const nx=x+dir[1],ny=y+dir[2];const a=edge(x,y,d),b=edge(nx,ny,dir[3]);if(this.walls.has(a))return false;this.walls.add(a);this.walls.add(b);if(recalc)this.recalculate();return true}
 removeWall(x,y,d){const dir=DIRS.find(v=>v[0]===d);if(!dir)return false;const nx=x+dir[1],ny=y+dir[2];const changed=this.walls.delete(edge(x,y,d))|this.walls.delete(edge(nx,ny,dir[3]));if(changed)this.recalculate();return Boolean(changed)}
 canPass(x,y,nx,ny){const dir=DIRS.find(v=>v[1]===nx-x&&v[2]===ny-y);return Boolean(dir&&this.hasFloor(nx,ny)&&!this.hasWall(x,y,dir[0]))}
 getRoomId(x,y){return this.roomIds.get(key(x,y))??null}
 recalculate(){this.roomIds.clear();this.rooms.length=0;const q=[];for(const k of this.floors){if(this.roomIds.has(k))continue;const [sx,sy]=k.split(",").map(Number),id=this.rooms.length,cells=[];q.length=0;q.push([sx,sy]);this.roomIds.set(k,id);for(let h=0;h<q.length;h++){const [x,y]=q[h];cells.push({x,y});for(const d of DIRS){const nx=x+d[1],ny=y+d[2],nk=key(nx,ny);if(this.canPass(x,y,nx,ny)&&!this.roomIds.has(nk)){this.roomIds.set(nk,id);q.push([nx,ny])}}}this.rooms.push({id,cells})}this.revision++;return this.rooms}
}
export function createLargeBuildingLayout({x=0,y=0,size=8}={}){if(!Number.isInteger(size)||size<6)throw new RangeError("Building size must be at least 6");const floors=[],walls=[];for(let yy=0;yy<size;yy++)for(let xx=0;xx<size;xx++)floors.push([x+xx,y+yy]);const add=(cx,cy,direction)=>walls.push({x:cx,y:cy,direction});for(let i=0;i<size;i++){add(x+i,y,"north");add(x+i,y+size-1,"south");add(x,y+i,"west");add(x+size-1,y+i,"east")}const mid=Math.floor(size/2);for(let yy=0;yy<size;yy++)if(yy!==mid)add(x+mid-1,y+yy,"east");for(let xx=0;xx<size;xx++)if(xx!==mid)add(x+xx,y+mid-1,"south");const rooms=new RoomSystem({width:x+size+2,height:y+size+2,floors,walls});const doorways=[{x:x+mid-1,y:y+mid,direction:"east"},{x:x+mid,y:y+mid-1,direction:"south"}];for(const door of doorways)rooms.addWall(door.x,door.y,door.direction);return{x,y,size,floors,walls,rooms,doorways}}
