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
function doorForEdge(building,gx,gy,floorLevel,direction) {
  const [dx,dy]=DELTAS[direction];
  return building.doors.find(door=>door.floorLevel===floorLevel&&(
    (door.gx===gx&&door.gy===gy&&door.orientation===direction)||
    (door.gx===gx+dx&&door.gy===gy+dy&&door.orientation===OPPOSITE[direction])
  ))??null;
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
        if(building.wallEdges.has(edgeKey(floorLevel,current.gx,current.gy,direction))) {
          const door=doorForEdge(building,current.gx,current.gy,floorLevel,direction);
          if(!door || !door.isOpen) continue;
        }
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
  const stair=addPiece(building,"stairs",gx,gy,floorLevel,direction,{
    toFloor, length, stairId:id, cutoutGX:gx, cutoutGY:gy,
    indicatorDirection:toFloor>floorLevel?"up":"down"
  });
  building.stairs.push(stair);
  const upper=building.floorLookup.get((floorLevel+1)+":"+key(gx,gy));
  if(upper) {
    upper.isStairwellCutout=true;
    building.floorLookup.delete((floorLevel+1)+":"+key(gx,gy));
    building.floors.splice(building.floors.indexOf(upper),1);
    building.pieces.splice(building.pieces.indexOf(upper),1);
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
  for(const [type,gx,gy] of [["bed",x+1,y+2],["wardrobe",x+2,y+2],["bed",x+5,y+2],["table",x+6,y+4]]) {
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
export function getStairProgress(stair,gx,gy) {
  const [dx,dy]=DELTAS[stair.orientation];
  const px=gx-(stair.gx+0.5),py=gy-(stair.gy+0.5);
  const progress=(px*dx+py*dy)/Math.max(1,stair.length);
  const perpendicular=Math.abs(px*dy-py*dx);
  if(progress<0||progress>1||perpendicular>0.55) return null;
  return clamp01(progress);
}
export function updatePlayerVerticalTraversal(player,building) {
  let onStair=null,progress=0;
  for(const stair of building.stairs) {
    if(player.floorLevel!==stair.floorLevel && player.floorLevel!==stair.toFloor) continue;
    const value=getStairProgress(stair,player.x,player.y);
    if(value!==null) {onStair=stair;progress=value;break;}
  }
  if(onStair) {
    player.onStairs=true;player.stairProgress=progress;
    player.stairFromFloor=onStair.floorLevel;player.stairToFloor=onStair.toFloor;
    player.wz=(onStair.floorLevel+progress)*FLOOR_HEIGHT_PX;
    player.floorLevel=progress>=0.5?onStair.toFloor:onStair.floorLevel;
  } else {
    player.onStairs=false;player.stairProgress=0;
    player.wz=player.floorLevel*FLOOR_HEIGHT_PX;
  }
  building.activeRoomId=resolvePlayerRoom(building,player);
  building.playerInside=building.activeRoomId!==null;
  player.insideBuilding=building.playerInside;
  if(player.insideBuilding) player.elevation=building.terrainElevation;
  return onStair;
}
export function toggleBuildingDoor(building,doorId,isOpen) {
  const door=building.doors.find(item=>item.id===doorId || item.label===doorId);
  if(!door) return false;
  door.isOpen=Boolean(isOpen);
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
  if(!building.wallEdges.has(edgeKey(floorLevel,fromGX,fromGY,direction))) return true;
  const door=doorForEdge(building,fromGX,fromGY,floorLevel,direction);
  return Boolean(door?.isOpen);
}
export function isSafeFloorEdge(building,gx,gy,floorLevel,direction) {
  validateLevel(floorLevel);
  if(floorLevel===0) return true;
  if(!BUILDING_DIRECTIONS.includes(direction)) throw new RangeError("Invalid edge direction");
  const [dx,dy]=DELTAS[direction],nx=gx+dx,ny=gy+dy;
  const hasWall=building.wallEdges.has(edgeKey(floorLevel,gx,gy,direction));
  const hasRailing=building.railings.some(piece=>piece.floorLevel===floorLevel&&piece.gx===gx&&piece.gy===gy&&piece.orientation===direction);
  if(!getFloorTile(building,floorLevel,nx,ny)) {
    const hasStair=building.stairs.some(stair=>stair.floorLevel===floorLevel&&stair.gx===gx&&stair.gy===gy&&stair.orientation===direction);
    const hasLift=building.pieces.some(piece=>piece.type==="elevator"&&piece.floorLevel===floorLevel&&piece.gx===gx&&piece.gy===gy);
    return hasWall||hasRailing||hasStair||hasLift;
  }
  return hasWall||hasRailing;
}
export function canPlaceFloorTile(building,gx,gy,floorLevel) {
  validateLevel(floorLevel);
  return !building.stairs.some(stair=>stair.floorLevel+1===floorLevel&&stair.gx===gx&&stair.gy===gy);
}
export function updateBuildingXRay(building,player,dt,isInside=building.playerInside,{behindBuilding=false,occludedPieceIds=[]}={}) {
  if(!Number.isFinite(dt)||dt<0) throw new RangeError("dt must be finite and non-negative");
  const floorLevel=validateLevel(player.floorLevel??0);
  const bounds=building.bounds;
  // A player can be inside the footprint while the room flag briefly lags
  // during a stair transition or while standing on the stairwell cutout.
  const insideFootprint=Boolean(bounds&&player.x>=bounds.minX&&player.x<bounds.maxX&&
    player.y>=bounds.minY&&player.y<bounds.maxY);
  const insideBuilding=Boolean(isInside||insideFootprint);
  const activeRoomId=insideBuilding
    ? (resolvePlayerRoom(building,player) ?? building.activeRoomId)
    : null;
  const speed=1-Math.exp(-10*dt);
  const occludedIds=occludedPieceIds instanceof Set?occludedPieceIds:new Set(occludedPieceIds??[]);
  const occludedFloorGroups=new Set();
  for(const piece of building.pieces) if(occludedIds.has(piece.id)&&piece.type==="floor") {
    occludedFloorGroups.add(piece.floorLevel+":"+piece.roomId);
  }
  let visibleFloors=0,fadedWallsCount=0,roofCulledCount=0,behindCulledPieces=0;
  const playerU=player.x-player.y,playerV=player.x+player.y;
  for(const piece of building.pieces) {
    let target=1,darken=0,cutaway=false;
    if(!building.buildingVisible) target=0;
    else if(!insideBuilding && behindBuilding) {
      // Fade only geometry proven to be in front of the exterior player.
      // Floor cache surfaces are grouped by level and room, so fade only the
      // affected room surface when one of its tiles is an actual occluder.
      const pieceU=piece.gx-piece.gy;
      const pieceV=piece.gx+piece.gy+1;
      const overlapsPlayerProjection=Math.abs(pieceU-playerU)<=1.25&&pieceV>playerV&&pieceV<=playerV+4;
      if(occludedIds.has(piece.id)) {
        target=(piece.type==="floor"||piece.type==="roof") ? 0.12 : 0.2;
        behindCulledPieces++;
      } else if((piece.type==="floor"&&occludedFloorGroups.has(piece.floorLevel+":"+piece.roomId))||
        (overlapsPlayerProjection&&(piece.type==="roof"||piece.floorLevel>floorLevel))) {
        target=.16;
        behindCulledPieces++;
      }
    }
    else if(insideBuilding) {
      // Hide only floors above the player. Roof pieces on the roof's own
      // level are part of the walkable terrace silhouette and must remain.
      if(piece.floorLevel>floorLevel) target=0;
      else if(piece.floorLevel<floorLevel) darken=0.18;
      else if(piece.type==="floor"&&activeRoomId!==null&&piece.roomId!==activeRoomId) {
        target=0.38;darken=0.2;
      }
      else if(piece.type!=="roof"&&piece.floorLevel===floorLevel&&activeRoomId!==null&&piece.roomId!==null&&piece.roomId!==activeRoomId) {
        // Keep room boundaries opaque; only the contents/floor of other rooms are subdued.
        const isBoundary=piece.type==="wall"||piece.type==="door"||piece.type==="window"||piece.type==="window-frame"||piece.type==="railing";
        if(!isBoundary){target=Math.min(target,piece.type==="floor"?0.38:0.28);darken=0.22;}
      }
      // Project-Zomboid-style cutaway: only camera-facing boundaries of the
      // player's current room become low stubs. Other rooms stay enclosed.
      const belongsToActiveRoom=activeRoomId!==null&&(piece.adjacentRoomIds?.includes(activeRoomId)||piece.roomId===activeRoomId);
      const isCameraFacingBoundary=piece.orientation==="S"||piece.orientation==="E";
      const isBoundary=piece.type==="wall"||piece.type==="door"||piece.type==="window"||piece.type==="window-frame"||piece.type==="railing";
      // Cut the complete exterior front facade on the active occupied floor,
      // not only the segment whose grid cell happens to own the active room.
      const isExteriorFrontBoundary=piece.floorLevel<2&&(
        (piece.orientation==="S"&&piece.gy===building.bounds?.maxY-1)||
        (piece.orientation==="E"&&piece.gx===building.bounds?.maxX-1));
      // The roof is an open terrace around a separate technical room. A wall
      // shared with the terrace must stay intact unless the player is inside
      // that technical room; otherwise it creates a diagonal notch above the facade.
      const belongsToCutawayRoom=floorLevel===2
        ? activeRoomId!==null&&piece.roomId===activeRoomId
        : belongsToActiveRoom;
      // The top terrace perimeter railing always remains full-height.
      const roofPerimeterRailing=floorLevel===2&&piece.floorLevel===2&&piece.type==="railing";
      const activeFloorBoundary=piece.floorLevel===floorLevel&&(isExteriorFrontBoundary||belongsToCutawayRoom);
      if(!roofPerimeterRailing&&activeFloorBoundary&&isBoundary&&isCameraFacingBoundary) {
        target=Math.min(target,0.22);cutaway=true;
      }
    }
    piece.cutaway=cutaway;
    piece.targetAlpha=target;piece.targetDarkenAlpha=darken;
    piece.currentAlpha=lerp(piece.currentAlpha,target,speed);
    piece.darkenAlpha=lerp(piece.darkenAlpha,darken,speed);
    if(piece.type==="wall"&&piece.currentAlpha<0.98) fadedWallsCount++;
    if(building.buildingVisible&&(isInside||behindBuilding)&&piece.type==="roof"&&piece.currentAlpha<0.05) roofCulledCount++;
  }
  const flags=building.visibleFloorFlags;
  flags[0]=false;flags[1]=false;flags[2]=false;
  for(const tile of building.floors) if(tile.currentAlpha>0.05) flags[tile.floorLevel]=true;
  visibleFloors=(flags[0]?1:0)+(flags[1]?1:0)+(flags[2]?1:0);
  building.visibleFloors=visibleFloors;
  building.hiddenUpperFloors=building.buildingVisible&&(insideBuilding||behindBuilding)?Math.max(0,2-floorLevel):0;
  building.fadedWallsCount=fadedWallsCount;
  building.roofCulledCount=roofCulledCount;
  building.behindCulledPieces=behindCulledPieces;
  building.activeRoomId=activeRoomId;
  return building;
}
export function getRoomVisualAlpha(piece) { return piece.currentAlpha; }
export function getRoomVisualState(piece) {
  return {alpha:piece.currentAlpha,darkenAlpha:piece.darkenAlpha,targetAlpha:piece.targetAlpha,targetDarkenAlpha:piece.targetDarkenAlpha};
}
