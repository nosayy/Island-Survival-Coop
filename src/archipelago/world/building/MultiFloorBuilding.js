import { FLOOR_HEIGHT_PX } from "../../math/isometric.js";

export const BUILDING_DIRECTIONS = Object.freeze(["N", "E", "S", "W"]);
const DELTAS = Object.freeze({ N:[0,-1], E:[1,0], S:[0,1], W:[-1,0] });
const OPPOSITE = Object.freeze({ N:"S", E:"W", S:"N", W:"E" });
const key = (gx,gy) => gx + "," + gy;
const edgeKey = (floorLevel,gx,gy,direction) => floorLevel + ":" + gx + "," + gy + ":" + direction;
const clamp01 = value => Math.max(0, Math.min(1, value));
const lerp = (a,b,t) => a + (b-a)*t;

function validateLevel(level) {
  if (!Number.isInteger(level) || level < 0 || level > 2) throw new RangeError("floorLevel must be 0, 1 or 2");
  return level;
}

function addPiece(building, type, gx, gy, floorLevel, orientation="N", extra={}) {
  validateLevel(floorLevel);
  if (!Number.isInteger(gx)||!Number.isInteger(gy)) throw new TypeError("Building grid coordinates must be integers");
  if (!BUILDING_DIRECTIONS.includes(orientation)) throw new RangeError("Invalid building-piece orientation");
  const piece = {
    id: building.nextPieceId++, type, gx, gy, floorLevel, orientation,
    x:gx+0.5, y:gy+0.5, elevation:building.terrainElevation, terrainElevation:building.terrainElevation,
    wz:floorLevel*FLOOR_HEIGHT_PX,
    currentAlpha:1, targetAlpha:1, darkenAlpha:0, targetDarkenAlpha:0,
    blocksMovement:type==="wall"||type==="window"||type==="railing"||(type==="door"&&!extra.isOpen),
    blocksVision:type==="wall"||(type==="door"&&!extra.isOpen),
    roomId:null, ...extra
  };
  building.pieces.push(piece);
  return piece;
}

function addEdge(building,gx,gy,floorLevel,direction) {
  building.wallEdges.add(edgeKey(floorLevel,gx,gy,direction));
  const [dx,dy]=DELTAS[direction];
  building.wallEdges.add(edgeKey(floorLevel,gx+dx,gy+dy,OPPOSITE[direction]));
}
function removeEdge(building,gx,gy,floorLevel,direction) {
  building.wallEdges.delete(edgeKey(floorLevel,gx,gy,direction));
  const [dx,dy]=DELTAS[direction];
  building.wallEdges.delete(edgeKey(floorLevel,gx+dx,gy+dy,OPPOSITE[direction]));
}
function addWall(building, gx, gy, floorLevel, orientation, extra={}) {
  const piece = addPiece(building,"wall",gx,gy,floorLevel,orientation,extra);
  building.walls.push(piece);
  addEdge(building,gx,gy,floorLevel,orientation);
  return piece;
}
function addWindow(building,gx,gy,floorLevel,orientation) {
  const [dx,dy]=DELTAS[orientation];
  const wallIndex=building.walls.findIndex(w=>w.floorLevel===floorLevel&&(
    (w.gx===gx&&w.gy===gy&&w.orientation===orientation)||
    (w.gx===gx+dx&&w.gy===gy+dy&&w.orientation===OPPOSITE[orientation])
  ));
  if(wallIndex>=0) {
    const wall=building.walls.splice(wallIndex,1)[0];
    const pieceIndex=building.pieces.indexOf(wall);if(pieceIndex>=0)building.pieces.splice(pieceIndex,1);
    removeEdge(building,gx,gy,floorLevel,orientation);
  }
  const piece=addPiece(building,"window",gx,gy,floorLevel,orientation,{windowed:true,collision:true});
  building.windows.push(piece);addEdge(building,gx,gy,floorLevel,orientation);return piece;
}
function addDoor(building,gx,gy,floorLevel,orientation,extra={}) {
  const [dx,dy]=DELTAS[orientation];
  const wallIndex=building.walls.findIndex(w=>
    w.floorLevel===floorLevel&&(
      (w.gx===gx&&w.gy===gy&&w.orientation===orientation)||
      (w.gx===gx+dx&&w.gy===gy+dy&&w.orientation===OPPOSITE[orientation])
    ));
  if(wallIndex>=0) {
    const wall=building.walls[wallIndex];
    building.walls.splice(wallIndex,1);
    const pieceIndex=building.pieces.indexOf(wall);
    if(pieceIndex>=0) building.pieces.splice(pieceIndex,1);
    removeEdge(building,gx,gy,floorLevel,orientation);
  }
  const piece=addPiece(building,"door",gx,gy,floorLevel,orientation,{isOpen:false, ...extra});
  building.doors.push(piece);
  addEdge(building,gx,gy,floorLevel,orientation);
  return piece;
}
function addFloorTile(building,gx,gy,floorLevel,extra={}) {
  const tile=addPiece(building,"floor",gx,gy,floorLevel,"N",extra);
  building.floors.push(tile);
  building.floorLookup.set(floorLevel+":"+key(gx,gy),tile);
  return tile;
}
function boundaryForEdge(building,gx,gy,floorLevel,direction) {
  const [dx,dy]=DELTAS[direction];
  for(const collection of [building.walls,building.windows,building.doors]) {
    for(const piece of collection) {
      if(piece.floorLevel===floorLevel&&(
        (piece.gx===gx&&piece.gy===gy&&piece.orientation===direction)||
        (piece.gx===gx+dx&&piece.gy===gy+dy&&piece.orientation===OPPOSITE[direction])
      )) return piece;
    }
  }
  return null;
}

export function hasBuildingLineOfSight(building,floorLevel,fromX,fromY,toX,toY,{ignoreBoundaryId=null,opaqueCells=null}={}) {
  validateLevel(floorLevel);
  if(![fromX,fromY,toX,toY].every(Number.isFinite)) throw new TypeError("Line-of-sight coordinates must be finite");
  let gx=Math.floor(fromX),gy=Math.floor(fromY);
  const targetGX=Math.floor(toX),targetGY=Math.floor(toY);
  if(gx===targetGX&&gy===targetGY) return true;
  const dx=toX-fromX,dy=toY-fromY;
  const stepX=Math.sign(dx),stepY=Math.sign(dy);
  const deltaX=stepX===0?Infinity:Math.abs(1/dx);
  const deltaY=stepY===0?Infinity:Math.abs(1/dy);
  let maxX=stepX>0?(gx+1-fromX)/dx:stepX<0?(fromX-gx)/-dx:Infinity;
  let maxY=stepY>0?(gy+1-fromY)/dy:stepY<0?(fromY-gy)/-dy:Infinity;
  const canCross=(x,y,direction)=>{
    const edge=getBuildingEdgeProperties(building,x,y,floorLevel,direction);
    return !edge.blocksVision||edge.piece?.id===ignoreBoundaryId;
  };
  const startGX=gx,startGY=gy;
  const maxSteps=Math.abs(targetGX-gx)+Math.abs(targetGY-gy)+2;
  for(let step=0;step<maxSteps&&(gx!==targetGX||gy!==targetGY);step++) {
    if(opaqueCells&&(gx!==startGX||gy!==startGY)&&!(gx===targetGX&&gy===targetGY)&&opaqueCells.has(key(gx,gy))) return false;
    if(Math.abs(maxX-maxY)<1e-10) {
      if(stepX&&!canCross(gx,gy,stepX>0?"E":"W")) return false;
      if(stepY&&!canCross(gx,gy,stepY>0?"S":"N")) return false;
      // A ray touching a grid corner cannot leak diagonally between two walls.
      if(stepX&&stepY&&(
        !canCross(gx+stepX,gy,stepY>0?"S":"N")||
        !canCross(gx,gy+stepY,stepX>0?"E":"W")
      )) return false;
      gx+=stepX;gy+=stepY;maxX+=deltaX;maxY+=deltaY;
    } else if(maxX<maxY) {
      if(!canCross(gx,gy,stepX>0?"E":"W")) return false;
      gx+=stepX;maxX+=deltaX;
    } else {
      if(!canCross(gx,gy,stepY>0?"S":"N")) return false;
      gy+=stepY;maxY+=deltaY;
    }
  }
  return gx===targetGX&&gy===targetGY;
}
export function updateBuildingLineOfSight(building,player,{maxDistance=14}={}) {
  if(!Number.isFinite(maxDistance)||maxDistance<0) throw new RangeError("Line-of-sight distance must be finite and non-negative");
  const floorLevel=validateLevel(player.floorLevel??0);
  const visibleCells=new Set(),visiblePieceIds=new Set();
  for(const tile of building.floors) {
    if(tile.floorLevel!==floorLevel) {tile.visibleByLOS=true;continue;}
    const dx=tile.gx+.5-player.x,dy=tile.gy+.5-player.y;
    const visible=dx*dx+dy*dy<=maxDistance*maxDistance&&
      hasBuildingLineOfSight(building,floorLevel,player.x,player.y,tile.gx+.5,tile.gy+.5);
    tile.visibleByLOS=visible;
    if(visible) visibleCells.add(key(tile.gx,tile.gy));
  }
  for(const piece of building.pieces) {
    if(piece.floorLevel!==floorLevel) {piece.visibleByLOS=true;continue;}
    let visible=false;
    if(["wall","door","window","window-frame","railing"].includes(piece.type)) {
      const [dx,dy]=DELTAS[piece.orientation];
      const targets=[[piece.gx+.5,piece.gy+.5],[piece.gx+dx+.5,piece.gy+dy+.5]];
      visible=targets.some(([x,y])=>{
        const ox=x-player.x,oy=y-player.y;
        return ox*ox+oy*oy<=maxDistance*maxDistance&&
          hasBuildingLineOfSight(building,floorLevel,player.x,player.y,x,y,{ignoreBoundaryId:piece.id});
      });
    } else {
      const x=piece.x??piece.gx+.5,y=piece.y??piece.gy+.5,ox=x-player.x,oy=y-player.y;
      visible=ox*ox+oy*oy<=maxDistance*maxDistance&&
        hasBuildingLineOfSight(building,floorLevel,player.x,player.y,x,y);
    }
    piece.visibleByLOS=visible;
    if(visible) visiblePieceIds.add(piece.id);
  }
  building.visibleCellsByLOS=visibleCells;
  building.visiblePieceIdsByLOS=visiblePieceIds;
  building.lineOfSightFloor=floorLevel;
  return {floorLevel,visibleCells,visiblePieceIds};
}
export function updateWorldLineOfSight(building,player,island,entities=[],{maxDistance=14,fieldOfView=Math.PI}={}) {
  if(!island||typeof island.getTile!=="function") throw new TypeError("World visibility requires an island tile lookup");
  if(!Number.isFinite(maxDistance)||maxDistance<0) throw new RangeError("Line-of-sight distance must be finite and non-negative");
  if(!Number.isFinite(fieldOfView)||fieldOfView<=0||fieldOfView>Math.PI*2) throw new RangeError("Field of view must be between 0 and 2π");
  const floorLevel=validateLevel(player.floorLevel??0);
  const facingVectors=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
  const [screenX,screenY]=facingVectors[((player.facingIndex??4)%8+8)%8];
  // Convert the sprite's screen-facing direction back into the isometric world axes.
  const facingX=screenX+2*screenY, facingY=2*screenY-screenX;
  const facingLength=Math.hypot(facingX,facingY)||1, fx=facingX/facingLength, fy=facingY/facingLength;
  const cosHalfFov=Math.cos(fieldOfView*.5);
  const opaqueCells=new Set();
  for(const entity of entities) {
    const type=entity.type;
    const blocksVision=type==="tree"||type==="palm"||type==="shelter"||type==="workbench"||
      type==="room-furniture"||entity.blocksVision===true;
    if(!blocksVision||(entity.floorLevel??0)!==floorLevel) continue;
    const x=entity.pivotWorldX??entity.x,y=entity.pivotWorldY??entity.y;
    if(Number.isFinite(x)&&Number.isFinite(y)) opaqueCells.add(key(Math.floor(x),Math.floor(y)));
  }
  const visibleCells=new Set();
  const minX=Math.max(0,Math.floor(player.x-maxDistance)),maxX=Math.min(island.width-1,Math.floor(player.x+maxDistance));
  const minY=Math.max(0,Math.floor(player.y-maxDistance)),maxY=Math.min(island.height-1,Math.floor(player.y+maxDistance));
  for(let gy=minY;gy<=maxY;gy++) for(let gx=minX;gx<=maxX;gx++) {
    if(!island.getTile(gx,gy)) continue;
    const dx=gx+.5-player.x,dy=gy+.5-player.y,distance=Math.hypot(dx,dy);
    if(distance>maxDistance) continue;
    if(distance>1e-8&&(dx*fx+dy*fy)/distance<cosHalfFov) continue;
    if(!hasBuildingLineOfSight(building,floorLevel,player.x,player.y,gx+.5,gy+.5,{opaqueCells})) continue;
    visibleCells.add(key(gx,gy));
  }
  const bounds=building.bounds;
  const playerOutside=Boolean(bounds&&(player.x<bounds.minX||player.x>=bounds.maxX||player.y<bounds.minY||player.y>=bounds.maxY));
  const peekingIntoBuilding=playerOutside&&[...visibleCells].some(cell=>{
    const comma=cell.indexOf(","),gx=Number(cell.slice(0,comma)),gy=Number(cell.slice(comma+1));
    return gx>=bounds.minX&&gx<bounds.maxX&&gy>=bounds.minY&&gy<bounds.maxY&&
      Boolean(getFloorTile(building,floorLevel,gx,gy));
  });
  const visiblePieceIds=new Set();
  for(const tile of building.floors) {
    if(tile.floorLevel!==floorLevel) {tile.visibleByLOS=!peekingIntoBuilding;continue;}
    tile.visibleByLOS=visibleCells.has(key(tile.gx,tile.gy));
    if(tile.visibleByLOS) visiblePieceIds.add(tile.id);
  }
  for(const piece of building.pieces) {
    if(piece.floorLevel!==floorLevel) {
      piece.visibleByLOS=!peekingIntoBuilding;
      if(piece.visibleByLOS) visiblePieceIds.add(piece.id);
      continue;
    }
    let visible=false;
    if(["wall","door","window","window-frame","railing"].includes(piece.type)) {
      const [dx,dy]=DELTAS[piece.orientation];
      visible=visibleCells.has(key(piece.gx,piece.gy))||visibleCells.has(key(piece.gx+dx,piece.gy+dy));
    } else visible=visibleCells.has(key(piece.gx,piece.gy));
    piece.visibleByLOS=visible;
    if(visible) visiblePieceIds.add(piece.id);
  }
  building.visibleCellsByLOS=visibleCells;
  building.visiblePieceIdsByLOS=visiblePieceIds;
  building.lineOfSightFloor=floorLevel;
  building.peekingIntoBuilding=peekingIntoBuilding;
  return {floorLevel,visibleCells,visiblePieceIds,peekingIntoBuilding};
}

export function getBuildingEdgeProperties(building,gx,gy,floorLevel,direction) {
  validateLevel(floorLevel);
  if(!BUILDING_DIRECTIONS.includes(direction)) throw new RangeError("Invalid building edge direction");
  const piece=boundaryForEdge(building,gx,gy,floorLevel,direction);
  if(!piece) return {type:null,piece:null,blocksMovement:false,blocksVision:false};
  return {type:piece.type,piece,blocksMovement:Boolean(piece.blocksMovement),blocksVision:Boolean(piece.blocksVision)};
}
function roomFloodFill(building,floorLevel) {
  const roomIds=new Map(), rooms=[];
  for(const tile of building.floors) {
    if(tile.floorLevel!==floorLevel) continue;
    const startKey=key(tile.gx,tile.gy);
    if(roomIds.has(startKey)) continue;
    const id=floorLevel*100+rooms.length+1, cells=[tile], queue=[tile];
    roomIds.set(startKey,id);
    for(let head=0;head<queue.length;head++) {
      const current=queue[head];
      for(const direction of BUILDING_DIRECTIONS) {
        const [dx,dy]=DELTAS[direction], nx=current.gx+dx, ny=current.gy+dy;
        const nextKey=key(nx,ny), next=building.floorLookup.get(floorLevel+":"+nextKey);
        if(!next || roomIds.has(nextKey)) continue;
        if(getBuildingEdgeProperties(building,current.gx,current.gy,floorLevel,direction).blocksMovement) continue;
        roomIds.set(nextKey,id); cells.push(next); queue.push(next);
      }
    }
    rooms.push({id,floorLevel,cells});
  }
  for(const tile of building.floors) if(tile.floorLevel===floorLevel) tile.roomId=roomIds.get(key(tile.gx,tile.gy))??null;
  for(const piece of building.pieces) {
    if(piece.floorLevel!==floorLevel || piece.type==="floor") continue;
    const ownRoomId=roomIds.get(key(piece.gx,piece.gy))??null;
    piece.roomId=ownRoomId;
    if(["wall","door","window","window-frame","railing"].includes(piece.type)) {
      const [dx,dy]=DELTAS[piece.orientation];
      const neighborRoomId=roomIds.get(key(piece.gx+dx,piece.gy+dy))??null;
      piece.adjacentRoomIds=[...new Set([ownRoomId,neighborRoomId].filter(id=>id!==null))];
    } else {
      piece.adjacentRoomIds=ownRoomId===null?[]:[ownRoomId];
    }
  }
  building.roomsByFloor.set(floorLevel,rooms);
  building.roomLookupByFloor.set(floorLevel,roomIds);
  return rooms;
}
function addRoomWalls(building,x,y,size,floorLevel,partitions=true) {
  for(let i=0;i<size;i++) {
    addWall(building,x+i,y,floorLevel,"N");
    addWall(building,x+i,y+size-1,floorLevel,"S");
    addWall(building,x,y+i,floorLevel,"W");
    addWall(building,x+size-1,y+i,floorLevel,"E");
  }
  if(partitions) {
    const mid=Math.floor(size/2);
    for(let i=0;i<size;i++) {
      if(i!==mid&&!(floorLevel===1&&i===1)) addWall(building,x+mid-1,y+i,floorLevel,"E");
      if(i!==mid) addWall(building,x+i,y+mid-1,floorLevel,"S");
    }
  }
}
function addStair(building,{gx,gy,floorLevel,toFloor,direction="E",length=2,id}) {
  // One world-space definition drives the visible flight, opening and trigger.
  const geometry={x:gx+0.5,y:gy+0.5,width:1.1,length,direction};
  const floorCutout={...geometry,gx,gy,floorLevel:toFloor};
  const stair=addPiece(building,"stairs",gx,gy,floorLevel,direction,{
    toFloor,length,stairId:id,stairGeometry:geometry,floorCutout,
    indicatorDirection:toFloor>floorLevel?"up":"down"
  });
  building.stairs.push(stair);
  // Destination landing shares the exact same geometry and cutout definition.
  addPiece(building,"stairs",gx,gy,toFloor,OPPOSITE[direction],{
    toFloor:floorLevel,length,stairId:id+"-landing",indicatorDirection:"down",
    isLanding:true,stairGeometry:geometry,floorCutout
  });
  const upper=building.floorLookup.get(floorCutout.floorLevel+":"+key(floorCutout.gx,floorCutout.gy));
  if(upper) {
    // The opening is visual only. Keep the floor cell in collision, room and
    // navigation data so stepping onto the shaft cannot drop the player.
    upper.isStairwellCutout=true;
    upper.stairId=id;
  }
  return stair;
}
function rebuildRooms(building) {
  for(let floor=0;floor<=2;floor++) roomFloodFill(building,floor);
  building.roomRevision++;
}
function resolvePlayerRoom(building,player) {
  const floor=player.floorLevel;
  const bounds=building.bounds;
  // Stairwell cutouts have no floor tile, so resolve nearby room cells only
  // while the player is still inside the building footprint. Without this
  // guard, standing just outside a wall could inherit a room within 1–2 tiles
  // and incorrectly trigger indoor X-ray/cutaway.
  if(bounds&&(player.x<bounds.minX||player.x>=bounds.maxX||player.y<bounds.minY||player.y>=bounds.maxY)) return null;
  const gx=Math.floor(player.x),gy=Math.floor(player.y);
  let room=getRoomId(building,floor,gx,gy);
  if(room!==null) return room;
  const lookup=building.roomLookupByFloor.get(floor);
  for(let radius=1;radius<=2;radius++) {
    for(let oy=-radius;oy<=radius;oy++) for(let ox=-radius;ox<=radius;ox++) {
      if(Math.max(Math.abs(ox),Math.abs(oy))!==radius) continue;
      room=lookup?.get(key(gx+ox,gy+oy));
      if(room!==undefined) return room;
    }
  }
  return null;
}

export function createThreeStoreyVilla({x=0,y=0,size=8,terrainElevation=0}={}) {
  if(!Number.isInteger(size)||size!==8) throw new RangeError("The Engine Lab villa uses an 8x8 footprint");
  if(!Number.isFinite(terrainElevation)) throw new TypeError("Building terrain elevation must be finite");
  const building={
    x,y,size,terrainElevation,nextPieceId:1,pieces:[],floors:[],walls:[],windows:[],doors:[],stairs:[],roofs:[],
    railings:[],furniture:[],lights:[],wallEdges:new Set(),floorLookup:new Map(),
    roomsByFloor:new Map(),roomLookupByFloor:new Map(),roomRevision:0,activeRoomId:null,
    visibleFloors:3,hiddenUpperFloors:0,fadedWallsCount:0,buildingVisible:true,
    roofCulledCount:0,drawCalls:0,playerInside:false,visibleFloorFlags:[false,false,false]
  };
  for(let floor=0;floor<=2;floor++) {
    for(let gy=0;gy<size;gy++) for(let gx=0;gx<size;gx++) addFloorTile(building,x+gx,y+gy,floor);
    if(floor<2) addRoomWalls(building,x,y,size,floor,floor===1);
  }
  addDoor(building,x+3,y+7,0,"S",{label:"entrance"});
  for(let i=0;i<size;i++) if(i!==3) addWall(building,x+i,y+3,0,"S");
  addDoor(building,x+3,y+3,0,"S",{label:"living-to-store"});
  addWindow(building,x+6,y,0,"N");
  addWindow(building,x+7,y+2,0,"E");
  addStair(building,{gx:x+1,gy:y+5,floorLevel:0,toFloor:1,direction:"E",length:2,id:"ground-to-first"});
  for(const [type,gx,gy] of [["chest",x+5,y+1],["chest",x+6,y+2],["table",x+2,y+4],["sofa",x+1,y+4]]) {
    const piece=addPiece(building,"furniture",gx,gy,0,"N",{furniture:type,collision:true}); building.furniture.push(piece);
  }
  building.lights.push(addPiece(building,"light",x+2,y+5,0,"N",{radius:4,intensity:0.75}));
  addDoor(building,x+3,y+3,1,"E",{label:"bedroom-east"});
  addDoor(building,x+3,y+5,1,"E",{label:"bedroom-west"});
  addStair(building,{gx:x+6,gy:y+6,floorLevel:1,toFloor:2,direction:"N",length:2,id:"first-to-roof"});
  for(const [type,gx,gy] of [["bed",x+1,y+2],["wardrobe",x+2,y+2],["bed",x+5,y+2],["table",x+5,y+4]]) {
    const piece=addPiece(building,"furniture",gx,gy,1,"N",{furniture:type,collision:true}); building.furniture.push(piece);
  }
  building.lights.push(addPiece(building,"light",x+5,y+2,1,"N",{radius:3,intensity:0.6}));
  for(let i=0;i<size;i++) {
    for(const [gx,gy,direction] of [[x+i,y,"N"],[x+i,y+size-1,"S"],[x,y+i,"W"],[x+size-1,y+i,"E"]]) {
      const railing=addPiece(building,"railing",gx,gy,2,direction); building.railings.push(railing);
    }
  }
  for(let gx=x+5;gx<x+8;gx++) { addWall(building,gx,y,2,"N"); addWall(building,gx,y+2,2,"S"); }
  for(let gy=y;gy<y+3;gy++) { addWall(building,x+5,gy,2,"W"); addWall(building,x+7,gy,2,"E"); }
  addDoor(building,x+5,y+1,2,"W",{label:"technical-room"});
  for(let gy=y;gy<y+3;gy++) for(let gx=x+5;gx<x+8;gx++) {
    const roof=addPiece(building,"roof",gx,gy,2,"N",{partial:true}); building.roofs.push(roof);
  }
  for(const [gx,gy] of [[x+6,y+1],[x+6,y+2]]) {
    const piece=addPiece(building,"furniture",gx,gy,2,"N",{furniture:"generator",collision:true}); building.furniture.push(piece);
  }
  rebuildRooms(building);
  building.floorCount=3;
  building.buildingPiecesCount=building.pieces.length;
  building.bounds={minX:x,minY:y,maxX:x+size,maxY:y+size};
  return building;
}
export function getFloorTile(building,floorLevel,gx,gy) {
  return building.floorLookup.get(validateLevel(floorLevel)+":"+key(gx,gy))??null;
}
export function getRoomId(building,floorLevel,gx,gy) {
  validateLevel(floorLevel);
  return building.roomLookupByFloor.get(floorLevel)?.get(key(gx,gy))??null;
}
function stairCoordinates(stair,worldX,worldY) {
  const geometry=stair.stairGeometry??{x:stair.gx+0.5,y:stair.gy+0.5,width:1.1,length:stair.length,direction:stair.orientation};
  const [dx,dy]=DELTAS[geometry.direction];
  const px=worldX-geometry.x,py=worldY-geometry.y;
  return {geometry,dx,dy,along:px*dx+py*dy,lateral:px*dy-py*dx};
}
export function getStairProgress(stair,worldX,worldY) {
  const {geometry,along,lateral}=stairCoordinates(stair,worldX,worldY);
  // Catch ordinary movement steps at the landings without making the whole
  // roof cutout an unrestricted trigger zone.
  const entryMargin=0.18;
  const progress=1-along/Math.max(1,geometry.length);
  if(progress < -entryMargin/geometry.length || progress > 1+entryMargin/geometry.length ||
     Math.abs(lateral)>geometry.width/2) return null;
  return clamp01(progress);
}
function constrainPlayerToStair(player,stair) {
  const {geometry,dx,dy,along,lateral}=stairCoordinates(stair,player.x,player.y);
  const safeAlong=Math.max(0,Math.min(geometry.length,along));
  const maxLateral=Math.max(0,geometry.width/2-(player.collisionRadius??0.22));
  const safeLateral=Math.max(-maxLateral,Math.min(maxLateral,lateral));
  player.x=geometry.x+dx*safeAlong+dy*safeLateral;
  player.y=geometry.y+dy*safeAlong-dx*safeLateral;
  return clamp01(1-safeAlong/Math.max(1,geometry.length));
}
function placePlayerAtStairProgress(player,stair,progress) {
  const {geometry,dx,dy,lateral}=stairCoordinates(stair,player.x,player.y);
  const maxLateral=Math.max(0,geometry.width/2-(player.collisionRadius??0.22));
  const safeLateral=Math.max(-maxLateral,Math.min(maxLateral,lateral));
  const along=(1-clamp01(progress))*geometry.length;
  player.x=geometry.x+dx*along+dy*safeLateral;
  player.y=geometry.y+dy*along-dx*safeLateral;
}
function constrainPlayerToLanding(player,stair,landingProgress) {
  const {geometry,dx,dy,along,lateral}=stairCoordinates(stair,player.x,player.y);
  const safeAlong=landingProgress>=0.5?Math.min(0,along):Math.max(geometry.length,along);
  const maxLateral=Math.max(0,geometry.width/2-(player.collisionRadius??0.22));
  const safeLateral=Math.max(-maxLateral,Math.min(maxLateral,lateral));
  player.x=geometry.x+dx*safeAlong+dy*safeLateral;
  player.y=geometry.y+dy*safeAlong-dx*safeLateral;
}
function clearStairLanding(player) {
  player.stairLandingId=null;
  player.stairLandingFloor=null;
  player.stairLandingProgress=null;
}
export function updatePlayerVerticalTraversal(player,building,dt=0) {
  if(!Number.isFinite(dt)||dt<0) throw new RangeError("Stair traversal dt must be finite and non-negative");
  player.stairTransitionCooldown=Math.max(0,(player.stairTransitionCooldown??0)-dt);
  let stair=player.onStairs?building.stairs.find(item=>item.stairId===player.stairId)??null:null;
  let entered=false;

  if(!stair) {
    player.onStairs=false;player.stairId=null;
    for(const candidate of building.stairs) {
      if(player.floorLevel!==candidate.floorLevel&&player.floorLevel!==candidate.toFloor) continue;
      const {geometry,dx,dy,along,lateral}=stairCoordinates(candidate,player.x,player.y);
      const rawProgress=1-along/Math.max(1,geometry.length),margin=0.18/Math.max(1,geometry.length);
      if(Math.abs(lateral)>geometry.width/2) continue;

      if(player.stairLandingId===candidate.stairId) {
        const landingProgress=player.stairLandingProgress??(player.floorLevel===candidate.toFloor?1:0);
        const ascentX=-dx,ascentY=-dy;
        const movementDot=(player.moveVectorX??0)*ascentX+(player.moveVectorY??0)*ascentY;
        // Use input intent, not displacement: a closed/nearby collider may
        // stop the normal floor sweep exactly on the threshold tile.
        const movingIntoRamp=landingProgress>=0.5?movementDot< -0.05:movementDot>0.05;
        if(movingIntoRamp) {
          if((player.stairTransitionCooldown??0)>0){constrainPlayerToLanding(player,candidate,landingProgress);continue;}
          clearStairLanding(player);
        } else {
          constrainPlayerToLanding(player,candidate,landingProgress);
          const safe=stairCoordinates(candidate,player.x,player.y);
          const safeProgress=1-safe.along/Math.max(1,geometry.length);
          const leftLandingZone=landingProgress>=0.5?safeProgress>landingProgress+margin:safeProgress<landingProgress-margin;
          if(leftLandingZone&&getFloorTile(building,player.floorLevel,Math.floor(player.x),Math.floor(player.y))) clearStairLanding(player);
          continue;
        }
      }

      if((player.stairTransitionCooldown??0)>0) continue;
      const ascentX=-dx,ascentY=-dy;
      const movementDot=(player.moveVectorX??0)*ascentX+(player.moveVectorY??0)*ascentY;
      const lowerEntry=player.floorLevel===candidate.floorLevel&&rawProgress>=-margin&&rawProgress<=margin&&movementDot>0.05;
      const upperEntry=player.floorLevel===candidate.toFloor&&rawProgress>=1-margin&&rawProgress<=1+margin&&movementDot< -0.05;
      if(!lowerEntry&&!upperEntry) continue;

      stair=candidate;entered=true;player.onStairs=true;player.stairId=stair.stairId;
      player.stairStartFloor=player.floorLevel;player.stairFromFloor=stair.floorLevel;player.stairToFloor=stair.toFloor;
      player.stairTargetFloor=player.floorLevel===stair.floorLevel?stair.toFloor:stair.floorLevel;
      player.stairProgress=upperEntry?1:0;
      player.stairRoomState={activeRoomId:building.activeRoomId,playerInside:Boolean(building.playerInside),insideBuilding:Boolean(player.insideBuilding)};
      placePlayerAtStairProgress(player,stair,player.stairProgress);
      break;
    }
  }

  if(stair) {
    const continuing=!entered;
    const progress=entered?player.stairProgress:constrainPlayerToStair(player,stair);
    player.onStairs=true;player.stairId=stair.stairId;player.stairProgress=progress;
    player.stairFromFloor=stair.floorLevel;player.stairToFloor=stair.toFloor;
    player.wz=(stair.floorLevel+progress)*FLOOR_HEIGHT_PX;

    // Hysteresis: retreating from 0.96 to 0.94 cannot toggle the floor back.
    // The reverse transition happens only after reaching the opposite end <0.05.
    if(player.floorLevel===stair.floorLevel&&progress>0.95){player.floorLevel=stair.toFloor;player.stairTransitionCooldown=0.3;}
    else if(player.floorLevel===stair.toFloor&&progress<0.05){player.floorLevel=stair.floorLevel;player.stairTransitionCooldown=0.3;}

    const roomState=player.stairRoomState??{activeRoomId:building.activeRoomId,playerInside:Boolean(building.playerInside),insideBuilding:Boolean(player.insideBuilding)};
    building.activeRoomId=roomState.activeRoomId;building.playerInside=roomState.playerInside;player.insideBuilding=roomState.insideBuilding;

    const outwardAtLower=progress<=1e-5&&(player.stairMoveIntent??0)<-0.001;
    const outwardAtUpper=progress>=1-1e-5&&(player.stairMoveIntent??0)>0.001;
    if(continuing&&(outwardAtLower||outwardAtUpper)&&
       ((outwardAtLower&&player.floorLevel===stair.floorLevel)||(outwardAtUpper&&player.floorLevel===stair.toFloor))) {
      player.onStairs=false;player.stairId=null;player.stairStartFloor=null;player.stairTargetFloor=player.floorLevel;
      player.stairProgress=0;player.stairLandingId=stair.stairId;player.stairLandingProgress=progress;
      player.stairLandingFloor=player.floorLevel;player.wz=player.floorLevel*FLOOR_HEIGHT_PX;
      player.stairRoomState=null;player.stairMoveIntent=0;stair=null;
    } else return stair;
  }

  if(!stair) {
    player.onStairs=false;player.stairId=null;player.stairStartFloor=null;player.stairProgress=0;
    player.wz=player.floorLevel*FLOOR_HEIGHT_PX;
    if(player.stairLandingId&&player.stairLandingFloor!==player.floorLevel) clearStairLanding(player);
  }
  building.activeRoomId=resolvePlayerRoom(building,player);
  building.playerInside=building.activeRoomId!==null;player.insideBuilding=building.playerInside;
  if(player.insideBuilding) player.elevation=building.terrainElevation;
  return stair;
}
export function toggleBuildingDoor(building,doorId,isOpen) {
  const door=building.doors.find(item=>item.id===doorId || item.label===doorId);
  if(!door) return false;
  door.isOpen=Boolean(isOpen);
  door.blocksMovement=!door.isOpen;
  door.blocksVision=!door.isOpen;
  if(door.isOpen) removeEdge(building,door.gx,door.gy,door.floorLevel,door.orientation);
  else addEdge(building,door.gx,door.gy,door.floorLevel,door.orientation);
  rebuildRooms(building);
  return true;
}
export function canOccupyBuildingCell(building,gx,gy,floorLevel,fromGX=null,fromGY=null) {
  validateLevel(floorLevel);
  if(!getFloorTile(building,floorLevel,gx,gy)) return false;
  if(fromGX===null||fromGY===null) return true;
  const dx=gx-fromGX,dy=gy-fromGY;
  const direction=dx===1&&dy===0?"E":dx===-1&&dy===0?"W":dx===0&&dy===1?"S":dx===0&&dy===-1?"N":null;
  if(!direction) return false;
  return !getBuildingEdgeProperties(building,fromGX,fromGY,floorLevel,direction).blocksMovement;
}
export function isSafeFloorEdge(building,gx,gy,floorLevel,direction) {
  validateLevel(floorLevel);
  if(floorLevel===0) return true;
  if(!BUILDING_DIRECTIONS.includes(direction)) throw new RangeError("Invalid edge direction");
  const [dx,dy]=DELTAS[direction],nx=gx+dx,ny=gy+dy;
  const hasWall=building.wallEdges.has(edgeKey(floorLevel,gx,gy,direction));
  const hasRailing=building.railings.some(piece=>piece.floorLevel===floorLevel&&piece.gx===gx&&piece.gy===gy&&piece.orientation===direction);
  if(!getFloorTile(building,floorLevel,nx,ny)) {
    const hasStair=building.stairs.some(stair=>{
      const cutout=stair.floorCutout??{gx:stair.gx,gy:stair.gy,floorLevel:stair.floorLevel+1,direction:stair.orientation};
      return cutout.floorLevel===floorLevel&&cutout.gx===gx&&cutout.gy===gy&&cutout.direction===direction;
    });
    const hasLift=building.pieces.some(piece=>piece.type==="elevator"&&piece.floorLevel===floorLevel&&piece.gx===gx&&piece.gy===gy);
    return hasWall||hasRailing||hasStair||hasLift;
  }
  return hasWall||hasRailing;
}
export function canPlaceFloorTile(building,gx,gy,floorLevel) {
  validateLevel(floorLevel);
  return !building.stairs.some(stair=>{
    const cutout=stair.floorCutout??{gx:stair.gx,gy:stair.gy,floorLevel:stair.floorLevel+1};
    return cutout.floorLevel===floorLevel&&cutout.gx===gx&&cutout.gy===gy;
  });
}
export function updateBuildingXRay(building,player,dt,isInside=building.playerInside,{behindBuilding=false,occludedPieceIds=[]}={}) {
  if(!Number.isFinite(dt)||dt<0) throw new RangeError("dt must be finite and non-negative");
  const floorLevel=validateLevel(player.floorLevel??0);
  const occludedIds=occludedPieceIds instanceof Set?occludedPieceIds:new Set(occludedPieceIds);
  const bounds=building.bounds;
  const insideFootprint=Boolean(bounds&&player.x>=bounds.minX&&player.x<bounds.maxX&&
    player.y>=bounds.minY&&player.y<bounds.maxY);
  const insideBuilding=Boolean(isInside||insideFootprint);
  const activeRoomId=insideBuilding
    ? (resolvePlayerRoom(building,player) ?? building.activeRoomId)
    : null;
  const speed=1-Math.exp(-10*dt);
  let fadedWallsCount=0,roofCulledCount=0,behindCulledPieces=0;
  for(const piece of building.pieces) {
    let targetAlpha=1,targetDarken=0,cutaway=false;
    if(!building.buildingVisible) targetAlpha=0;
    else if(insideBuilding) {
      // Upper storeys are removed as complete levels, never faded tile by tile.
      if(piece.floorLevel>floorLevel) {
        piece.currentAlpha=0;piece.darkenAlpha=0;piece.cutaway=false;
        piece.targetAlpha=0;piece.targetDarkenAlpha=0;
        if(piece.type==="roof") roofCulledCount++;
        continue;
      }
      if(piece.floorLevel<floorLevel) {
        if(piece.type==="floor") targetDarken=.38;
        else if(!["wall","door","window","window-frame","railing"].includes(piece.type)) targetAlpha=.84;
      } else {
        const isBoundary=["wall","door","window","window-frame","railing"].includes(piece.type);
        const belongsToActiveRoom=activeRoomId!==null&&
          (piece.adjacentRoomIds?.includes(activeRoomId)||piece.roomId===activeRoomId);
        if(piece.type==="floor"&&activeRoomId!==null&&piece.roomId!==activeRoomId) targetDarken=.86;
        else if(!isBoundary&&piece.type!=="roof"&&activeRoomId!==null&&
          piece.roomId!==null&&piece.roomId!==activeRoomId) targetAlpha=.76;
        else if(isBoundary&&activeRoomId!==null&&!belongsToActiveRoom&&!(piece.floorLevel===2&&piece.type==="railing")) targetAlpha=.88;
        const isCameraFacing=piece.orientation==="S"||piece.orientation==="E";
        const isExteriorFront=piece.floorLevel<2&&(
          (piece.orientation==="S"&&piece.gy===bounds?.maxY-1)||
          (piece.orientation==="E"&&piece.gx===bounds?.maxX-1));
        const roofPerimeterRailing=piece.floorLevel===2&&piece.type==="railing";
        const cutawayBelongs=floorLevel===2
          ? activeRoomId!==null&&piece.roomId===activeRoomId
          : belongsToActiveRoom||isExteriorFront;
        if(!roofPerimeterRailing&&isBoundary&&isCameraFacing&&cutawayBelongs) {
          targetAlpha=1;targetDarken=0;cutaway=true;
        }
      }
    } else if(behindBuilding) {
      // Fade only geometry proven to intersect the player from the camera side.
      if(occludedIds.has(piece.id)) {
        targetAlpha=0.25;
        behindCulledPieces++;
      }
    }
    piece.cutaway=cutaway;
    piece.targetAlpha=targetAlpha;
    piece.targetDarkenAlpha=targetDarken;
    piece.currentAlpha=lerp(piece.currentAlpha,targetAlpha,speed);
    piece.darkenAlpha=lerp(piece.darkenAlpha,targetDarken,speed);
    if(piece.type==="wall"&&cutaway) fadedWallsCount++;
    if(piece.type==="roof"&&targetAlpha===0) roofCulledCount++;
  }
  const flags=building.visibleFloorFlags;
  flags[0]=false;flags[1]=false;flags[2]=false;
  for(const tile of building.floors) if(tile.currentAlpha>.05) flags[tile.floorLevel]=true;
  building.visibleFloors=(flags[0]?1:0)+(flags[1]?1:0)+(flags[2]?1:0);
  building.hiddenUpperFloors=building.buildingVisible&&insideBuilding?Math.max(0,2-floorLevel):0;
  building.fadedWallsCount=fadedWallsCount;
  building.roofCulledCount=roofCulledCount;
  building.behindCulledPieces=behindCulledPieces;
  building.behindBuildingOccluded=Boolean(behindBuilding);
  building.behindOccludedPieceCount=occludedIds.size;
  building.activeRoomId=activeRoomId;
  return building;
}
export function getRoomVisualAlpha(piece) { return piece.currentAlpha; }
export function getRoomVisualState(piece) {
  return {alpha:piece.currentAlpha,darkenAlpha:piece.darkenAlpha,targetAlpha:piece.targetAlpha,targetDarkenAlpha:piece.targetDarkenAlpha};
}
