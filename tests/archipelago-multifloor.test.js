import test from "node:test";
import assert from "node:assert/strict";
import { FLOOR_HEIGHT_PX } from "../src/archipelago/math/isometric.js";
import { screenToWorldMovement } from "../src/archipelago/entities/playerMovement.js";
import { createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";
import {
  createThreeStoreyVilla,getFloorTile,getRoomId,getStairProgress,getBuildingEdgeProperties,
  hasBuildingLineOfSight,updateBuildingLineOfSight,updateWorldLineOfSight,
  updatePlayerVerticalTraversal,toggleBuildingDoor,canOccupyBuildingCell,
  isSafeFloorEdge,updateBuildingXRay,canPlaceFloorTile
} from "../src/archipelago/world/building/MultiFloorBuilding.js";


test("building boundaries separate movement blocking from vision blocking",()=>{
 const b=createThreeStoreyVilla();
 const window=b.windows[0];
 const windowEdge=getBuildingEdgeProperties(b,window.gx,window.gy,window.floorLevel,window.orientation);
 assert.equal(windowEdge.type,"window");
 assert.equal(windowEdge.blocksMovement,true,"A window must remain physically solid.");
 assert.equal(windowEdge.blocksVision,false,"A clear window must transmit vision.");
 const delta={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
 const [wx,wy]=delta[window.orientation];
 assert.equal(canOccupyBuildingCell(b,window.gx+wx,window.gy+wy,window.floorLevel,window.gx,window.gy),false,
  "The player must not pass through a window.");
 const scene=createEngineLabScene();
 const windowEntity=scene.buildingEntities.find(entity=>entity.modelPiece.type==="window");
 assert.ok(windowEntity,"The scene must create a collision entity for each window.");
 assert.equal(windowEntity.solid,true,"A window must remain a solid collision entity.");
 const wall=b.walls[0],wallEdge=getBuildingEdgeProperties(b,wall.gx,wall.gy,wall.floorLevel,wall.orientation);
 assert.equal(wallEdge.blocksMovement,true);
 assert.equal(wallEdge.blocksVision,true);
 const door=b.doors.find(item=>item.label==="living-to-store");
 const doorEdge=()=>getBuildingEdgeProperties(b,door.gx,door.gy,door.floorLevel,door.orientation);
 assert.equal(doorEdge().blocksMovement,true);
 assert.equal(doorEdge().blocksVision,true);
 const [dx,dy]=delta[door.orientation];
 assert.notEqual(getRoomId(b,door.floorLevel,door.gx,door.gy),
  getRoomId(b,door.floorLevel,door.gx+dx,door.gy+dy),"A closed door must separate the adjacent rooms.");
 assert.equal(toggleBuildingDoor(b,door.id,true),true);
 assert.equal(doorEdge().blocksMovement,false);
 assert.equal(doorEdge().blocksVision,false);
 assert.equal(getRoomId(b,door.floorLevel,door.gx,door.gy),
  getRoomId(b,door.floorLevel,door.gx+dx,door.gy+dy),"Opening the internal door must reconnect the rooms.");
 assert.equal(toggleBuildingDoor(b,door.id,false),true);
 assert.equal(doorEdge().blocksMovement,true);
 assert.equal(doorEdge().blocksVision,true);
});


test("line of sight respects opaque walls, open doors and transparent windows",()=>{
 const b=createThreeStoreyVilla();
 const x=b.x,y=b.y;
 assert.equal(hasBuildingLineOfSight(b,0,x+3.5,y+3.5,x+3.5,y+4.5),false,
  "A closed internal door must block the view.");
 const door=b.doors.find(piece=>piece.label==="living-to-store");
 assert.equal(toggleBuildingDoor(b,door.id,true),true);
 assert.equal(hasBuildingLineOfSight(b,0,x+3.5,y+3.5,x+3.5,y+4.5),true,
  "An open internal door must reveal the adjacent room.");
 assert.equal(hasBuildingLineOfSight(b,0,x+5.5,y-1.5,x+5.5,y+.5),false,
  "An opaque exterior wall must block the view.");
 assert.equal(hasBuildingLineOfSight(b,0,x+6.5,y-1.5,x+6.5,y+.5),true,
  "A window must transmit the view while remaining a movement blocker.");
});
test("line of sight does not leak diagonally through a pair of opaque corner edges",()=>{
 const b=createThreeStoreyVilla();
 assert.equal(hasBuildingLineOfSight(b,0,b.x+2.5,b.y+2.5,b.x+4.5,b.y+4.5),false,
  "A ray touching a blocked grid corner must not reveal the diagonal cell.");
});
test("building line-of-sight visibility marks only reachable cells and nearby boundaries",()=>{
 const b=createThreeStoreyVilla(),player={x:b.x+6.5,y:b.y-1.5,floorLevel:0};
 const result=updateBuildingLineOfSight(b,player);
 assert.ok(result.visibleCells.has((b.x+6)+","+(b.y)));
 assert.equal(getFloorTile(b,0,b.x+5,b.y).visibleByLOS,false,
  "The tile behind the solid wall next to the window must remain hidden.");
 const window=b.windows[0];
 assert.equal(window.visibleByLOS,true,"The window itself must be visible from outside.");
 assert.equal(b.furniture.find(piece=>piece.floorLevel===0&&piece.gx===b.x+5&&piece.gy===b.y+1).visibleByLOS,false,
  "Furniture behind the opaque wall must remain hidden.");
});

test("villa contains three exact grid floors, directional pieces and stairwell cutouts",()=>{
 const b=createThreeStoreyVilla({x:4,y:6});
 assert.equal(b.floorCount,3);
 assert.equal(b.windows.length,2);
 assert.ok(b.roofs.length<b.floors.filter(tile=>tile.floorLevel===2).length);
 assert.ok(b.pieces.every(p=>Number.isInteger(p.gx)&&Number.isInteger(p.gy)&&Number.isInteger(p.floorLevel)&&["N","E","S","W"].includes(p.orientation)));
 const lower=b.stairs.find(s=>s.floorLevel===0),upper=b.stairs.find(s=>s.floorLevel===1);
 const lowerLanding=b.pieces.find(p=>p.type==="stairs"&&p.isLanding&&p.stairId==="ground-to-first-landing");
 const upperLanding=b.pieces.find(p=>p.type==="stairs"&&p.isLanding&&p.stairId==="first-to-roof-landing");
 assert.ok(lowerLanding&&upperLanding,"Both staircases must be visibly represented on their destination floors.");
 assert.equal(lowerLanding.floorLevel,1);assert.equal(lowerLanding.indicatorDirection,"down");
 assert.equal(upperLanding.floorLevel,2);assert.equal(upperLanding.indicatorDirection,"down");
 assert.deepEqual([lower.gx,lower.gy],[5,11],"Ground-to-first cutout must occupy the documented one-tile opening.");
 assert.deepEqual([upper.gx,upper.gy],[10,12],"First-to-roof cutout must occupy the documented one-tile opening.");
 const lowerCutout=getFloorTile(b,1,lower.gx,lower.gy);assert.ok(lowerCutout?.isStairwellCutout);
 const upperCutout=getFloorTile(b,2,upper.gx,upper.gy);assert.ok(upperCutout?.isStairwellCutout);
 assert.equal(canPlaceFloorTile(b,lower.gx,lower.gy,1),false);
 assert.equal(canPlaceFloorTile(b,upper.gx,upper.gy,2),false);
 assert.ok(b.floors.some(t=>t.floorLevel===0));
 for(const stair of b.stairs){
  const cutout=getFloorTile(b,stair.floorCutout.floorLevel,stair.floorCutout.gx,stair.floorCutout.gy);
  assert.ok(cutout,"The stairwell cell remains a supporting floor cell.");
  assert.equal(cutout.isStairwellCutout,true,"The stairwell cell is hidden only by the floor renderer.");
 }
});

test("teleport landing tiles exist safely on the second floor and roof terrace",()=>{
 const b=createThreeStoreyVilla({x:4,y:6});
 const landings=[
  {floor:1,gx:b.x+3,gy:b.y+5},
  {floor:2,gx:b.x+3,gy:b.y+4}
 ];
 for(const landing of landings){
  const tile=getFloorTile(b,landing.floor,landing.gx,landing.gy);
  assert.ok(tile,"Teleport destination must have a real floor tile.");
  assert.notEqual(tile.roomId,null,"Teleport destination must belong to a resolved room.");
  assert.equal(b.furniture.some(piece=>piece.floorLevel===landing.floor&&piece.gx===landing.gx&&piece.gy===landing.gy&&piece.collision),false,
   "Teleport destination must not overlap collidable furniture.");
 }
});

test("stair geometry is shared by the ramp, floor cutout and landing trigger",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0];
 const landing=b.pieces.find(piece=>piece.type==="stairs"&&piece.isLanding&&piece.stairId===stair.stairId+"-landing");
 assert.ok(landing);
 assert.equal(landing.stairGeometry,stair.stairGeometry);
 assert.equal(landing.floorCutout,stair.floorCutout);
 assert.deepEqual(
  [stair.stairGeometry.x,stair.stairGeometry.y,stair.stairGeometry.width,stair.stairGeometry.length,stair.stairGeometry.direction],
  [stair.floorCutout.x,stair.floorCutout.y,stair.floorCutout.width,stair.floorCutout.length,stair.floorCutout.direction]
 );
 assert.equal(stair.floorCutout.floorLevel,stair.toFloor);
});

test("floorCutout is visual only and never changes floor ownership by itself",()=>{
 const b=createThreeStoreyVilla();
 for(const stair of b.stairs){
  const cutout=getFloorTile(b,stair.toFloor,stair.gx,stair.gy);
  assert.ok(cutout);assert.equal(cutout.isStairwellCutout,true);
  const p={x:stair.gx+.5,y:stair.gy+.5,floorLevel:stair.toFloor,wz:stair.toFloor*FLOOR_HEIGHT_PX,moveVectorX:0,moveVectorY:0};
  updatePlayerVerticalTraversal(p,b);
  assert.equal(p.floorLevel,stair.toFloor);assert.equal(p.wz,stair.toFloor*FLOOR_HEIGHT_PX);
  assert.equal(p.onStairs,false);assert.notEqual(b.activeRoomId,null);
 }
});

test("both staircases require directional entry at the correct lower and upper endpoints",()=>{
 const b=createThreeStoreyVilla(),deltas={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
 for(const stair of b.stairs){
  const g=stair.stairGeometry,[dx,dy]=deltas[g.direction],ax=-dx,ay=-dy;
  const lower={x:g.x+dx*g.length,y:g.y+dy*g.length,floorLevel:stair.floorLevel,wz:stair.floorLevel*FLOOR_HEIGHT_PX,moveVectorX:ax,moveVectorY:ay,collisionRadius:.22};
  updatePlayerVerticalTraversal(lower,b);assert.equal(lower.onStairs,true);assert.equal(lower.stairProgress,0);
  const upper={x:g.x,y:g.y,floorLevel:stair.toFloor,wz:stair.toFloor*FLOOR_HEIGHT_PX,moveVectorX:-ax,moveVectorY:-ay,collisionRadius:.22};
  updatePlayerVerticalTraversal(upper,b);assert.equal(upper.onStairs,true);assert.equal(upper.stairProgress,1);
  const stationary={x:g.x,y:g.y,floorLevel:stair.toFloor,wz:stair.toFloor*FLOOR_HEIGHT_PX,moveVectorX:0,moveVectorY:0};
  updatePlayerVerticalTraversal(stationary,b);assert.equal(stationary.onStairs,false);
 }
});

test("wrong-way and lateral movement cannot activate a stair endpoint",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const wrongWay={x:g.x+g.length,y:g.y,floorLevel:stair.floorLevel,moveVectorX:1,moveVectorY:0,wz:0};
 updatePlayerVerticalTraversal(wrongWay,b);assert.equal(wrongWay.onStairs,false);
 const lateral={x:g.x,y:g.y,floorLevel:stair.toFloor,moveVectorX:0,moveVectorY:1,wz:FLOOR_HEIGHT_PX};
 updatePlayerVerticalTraversal(lateral,b);assert.equal(lateral.onStairs,false);
});

test("ramp traversal locks height and room visibility and uses floor hysteresis",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const roomId=getRoomId(b,0,Math.floor(g.x+g.length*.5),Math.floor(g.y));
 b.activeRoomId=roomId;b.playerInside=true;
 const p={x:g.x+g.length*.75,y:g.y,floorLevel:0,wz:0,collisionRadius:.22,onStairs:true,stairId:stair.stairId,
  stairStartFloor:0,stairProgress:.25,stairMoveIntent:1,stairRoomState:{activeRoomId:roomId,playerInside:true,insideBuilding:true},insideBuilding:true};
 updatePlayerVerticalTraversal(p,b);assert.equal(p.stairProgress,.25);assert.equal(p.wz,FLOOR_HEIGHT_PX*.25);assert.equal(p.floorLevel,0);
 p.x=g.x+g.length*.04;updatePlayerVerticalTraversal(p,b);assert.ok(Math.abs(p.stairProgress-.96)<1e-8);
 assert.equal(p.floorLevel,1);assert.equal(p.wz,FLOOR_HEIGHT_PX*.96);
 p.x=g.x+g.length*.06;updatePlayerVerticalTraversal(p,b);assert.ok(Math.abs(p.stairProgress-.94)<1e-8);
 assert.equal(p.floorLevel,1);assert.equal(b.playerInside,true);assert.equal(b.activeRoomId,roomId);assert.equal(p.insideBuilding,true);
 p.x=g.x+g.length*.5;updatePlayerVerticalTraversal(p,b);assert.equal(p.floorLevel,1);
 p.x=g.x+g.length*.96;updatePlayerVerticalTraversal(p,b);assert.ok(Math.abs(p.stairProgress-.04)<1e-8);assert.equal(p.floorLevel,0);
 p.x=g.x+g.length;p.stairMoveIntent=-1;updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,0);assert.equal(p.onStairs,false);assert.equal(p.wz,0);
});

test("landing lock uses directional intent even when the floor collision sweep cannot move",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const p={x:g.x,y:g.y,floorLevel:1,wz:FLOOR_HEIGHT_PX,moveVectorX:1,moveVectorY:0,
  stairLandingId:stair.stairId,stairLandingProgress:1,stairLandingFloor:1,stairTransitionCooldown:0};
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,true,"Downward intent at the upper endpoint must attach even if position has not changed.");
 assert.equal(p.stairProgress,1);
});

test("landing cooldown prevents immediate re-entry but permits descent after expiry",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const p={x:g.x+.1,y:g.y,floorLevel:1,wz:FLOOR_HEIGHT_PX,collisionRadius:.22,moveVectorX:1,moveVectorY:0,
  stairLandingId:stair.stairId,stairLandingProgress:1,stairLandingFloor:1,stairTransitionCooldown:.3};
 updatePlayerVerticalTraversal(p,b,1/60);assert.equal(p.onStairs,false);assert.ok(Math.abs(p.x-g.x)<1e-8);
 p.stairTransitionCooldown=0;p.x=g.x+.1;updatePlayerVerticalTraversal(p,b,0);
 assert.equal(p.onStairs,true);assert.equal(p.stairProgress,1);
});

test("stair movement projects joystick input onto the ramp and supports immediate reversal",()=>{
 const scene=createEngineLabScene(),p=scene.player,b=scene.building,stair=b.stairs[0],g=stair.stairGeometry;
 p.x=g.x+g.length*.5;p.y=g.y;p.floorLevel=0;p.onStairs=true;p.stairId=stair.stairId;
 p.updateOnStairs(-1,1,1/60,-1,0);
 assert.ok(p.x<g.x+g.length*.5,"Diagonal input must advance along the ramp.");
 assert.equal(p.y,g.y,"Lateral joystick input must not push the player off the ramp.");
 const afterForward=p.x;
 p.updateOnStairs(1,0,1/60,-1,0);
 assert.ok(p.x>afterForward,"Opposite input must immediately reverse the player on the same ramp.");
 const stoppedX=p.x;
 p.updateOnStairs(0,1,1/60,-1,0);
 assert.equal(p.x,stoppedX,"Pure lateral input must not move the player along or across the ramp.");
 assert.equal(p.y,g.y);
});

test("physical movement can climb and descend both staircases without furniture blocking the upper entry",()=>{
 const scene=createEngineLabScene(),p=scene.player,b=scene.building,obstacles=[];
 const joystickForWorldDirection=(worldX,worldY)=>{
  // Convert the desired world axis back to the real screen-space joystick direction.
  const screenX=worldX-worldY,screenY=(worldX+worldY)*.5;
  const length=Math.hypot(screenX,screenY)||1;
  return screenToWorldMovement(screenX/length,screenY/length);
 };
 const moveUntilFloor=(worldX,worldY,targetFloor)=>{
  const input=joystickForWorldDirection(worldX,worldY);
  for(let i=0;i<240&&(p.floorLevel!==targetFloor||p.onStairs);i++){
   if(p.onStairs) {
    const stair=b.stairs.find(item=>item.stairId===p.stairId);
    const directions={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
    const [dx,dy]=directions[stair.stairGeometry.direction];
    p.updateOnStairs(input.x,input.y,1/60,-dx,-dy,scene.island,scene.spatialGrid,obstacles);
   } else p.update(input.x,input.y,1/60,scene.island,scene.spatialGrid,obstacles);
   updatePlayerVerticalTraversal(p,b,1/60);
  }
  assert.equal(p.floorLevel,targetFloor,"The player must reach floor "+targetFloor+" through normal collision-aware movement. State: "+JSON.stringify({x:p.x,y:p.y,floorLevel:p.floorLevel,onStairs:p.onStairs,stairId:p.stairId,progress:p.stairProgress,cooldown:p.stairTransitionCooldown,landing:p.stairLandingId,intent:p.stairMoveIntent}));
  assert.equal(p.onStairs,false,"The player must be released safely at the destination landing.");
 };
 const resetAt=(stair,floor,x,y)=>{
  p.x=x;p.y=y;p.floorLevel=floor;p.wz=floor*FLOOR_HEIGHT_PX;
  p.velocityX=0;p.velocityY=0;p.onStairs=false;p.stairId=null;
  p.stairStartFloor=null;p.stairProgress=0;p.stairLandingId=null;
   p.stairTransitionCooldown=0;p.stairRoomState=null;p.stairMoveIntent=0;p.moveVectorX=0;p.moveVectorY=0;
  p.stairLandingFloor=null;p.stairLandingProgress=null;
  updatePlayerVerticalTraversal(p,b);
 };
 const lower=b.stairs.find(stair=>stair.floorLevel===0),g=lower.stairGeometry;
 resetAt(lower,0,g.x+g.length+.1,g.y);
 moveUntilFloor(-1,0,1);
 moveUntilFloor(1,0,0);

 const upper=b.stairs.find(stair=>stair.floorLevel===1),u=upper.stairGeometry;
 resetAt(upper,1,u.x,u.y-u.length-.1);
 moveUntilFloor(0,1,2);
 moveUntilFloor(0,-1,1);
});

test("upper-floor cutout is a safe room tile and does not trigger a fall",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0];
 const p={x:stair.gx+.5,y:stair.gy+.5,floorLevel:stair.toFloor,wz:stair.toFloor*FLOOR_HEIGHT_PX,moveVectorX:0,moveVectorY:0};
 updatePlayerVerticalTraversal(p,b);assert.equal(p.floorLevel,stair.toFloor);assert.equal(p.wz,stair.toFloor*FLOOR_HEIGHT_PX);
 assert.equal(p.onStairs,false);assert.notEqual(b.activeRoomId,null);
});

test("the upper staircase carries the player through a continuous ramp height",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs.find(item=>item.floorLevel===1),g=stair.stairGeometry;
 const [dx,dy]=({N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]})[g.direction];
 const p={x:g.x+dx*g.length,y:g.y+dy*g.length,floorLevel:1,wz:FLOOR_HEIGHT_PX,collisionRadius:.22,
  moveVectorX:-dx,moveVectorY:-dy,stairMoveIntent:1};
 updatePlayerVerticalTraversal(p,b);assert.equal(p.onStairs,true);assert.equal(p.stairProgress,0);
 p.x=g.x+dx*g.length*.5;p.y=g.y+dy*g.length*.5;updatePlayerVerticalTraversal(p,b);
 assert.equal(p.stairProgress,.5);assert.equal(p.floorLevel,1);assert.equal(p.wz,FLOOR_HEIGHT_PX*1.5);
 p.x=g.x;p.y=g.y;p.stairMoveIntent=1;updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,2);assert.equal(p.wz,FLOOR_HEIGHT_PX*2);assert.equal(p.onStairs,false);assert.equal(p.stairLandingFloor,2);
});

test("ramp movement keeps collision checks while ignoring lateral joystick input",()=>{
 const scene=createEngineLabScene(),p=scene.player,stair=scene.building.stairs[0],g=stair.stairGeometry;
 p.x=g.x+g.length*.5;p.y=g.y;p.floorLevel=0;p.insideBuilding=true;p.onStairs=true;p.stairId=stair.stairId;
 const obstacle={x:p.x-.75,y:p.y,floorLevel:0,collisionShape:"circle",collisionRadius:.25,solid:true};
 scene.spatialGrid.clear();scene.spatialGrid.insert(obstacle);const beforeX=p.x;
 p.updateOnStairs(-1,1,.1,-1,0,scene.island,scene.spatialGrid,[]);
 assert.ok(p.x<beforeX);assert.ok(p.x>obstacle.x+.25+p.collisionRadius-.08);
 const beforeY=p.y;p.updateOnStairs(0,1,.1,-1,0,scene.island,scene.spatialGrid,[]);
 assert.ok(Math.abs(p.y-beforeY)<1e-8);
});

test("closed doors block movement and opening a door merges flood-filled rooms",()=>{
 const b=createThreeStoreyVilla(),door=b.doors.find(d=>d.label==="living-to-store");
 const left=getRoomId(b,0,door.gx,door.gy),right=getRoomId(b,0,door.gx,door.gy+1);
 assert.notEqual(left,right);
 assert.equal(canOccupyBuildingCell(b,door.gx,door.gy+1,0,door.gx,door.gy),false);
 const revision=b.roomRevision;
 assert.equal(toggleBuildingDoor(b,door.id,true),true);
 assert.ok(b.roomRevision>revision);
 assert.equal(canOccupyBuildingCell(b,door.gx,door.gy+1,0,door.gx,door.gy),true);
 assert.equal(getRoomId(b,0,door.gx,door.gy),getRoomId(b,0,door.gx,door.gy+1));
});

test("upper-floor perimeter has safe railing edges while unprotected openings stay unsafe",()=>{
 const b=createThreeStoreyVilla();
 assert.equal(isSafeFloorEdge(b,4,0,2,"N"),true);
 assert.equal(isSafeFloorEdge(b,7,4,2,"E"),true);
 assert.equal(isSafeFloorEdge(b,0,4,2,"W"),true);
 assert.equal(isSafeFloorEdge(b,4,7,2,"S"),true);
 assert.equal(isSafeFloorEdge(b,4,4,2,"N"),false);
});

test("upper floors are removed immediately when the player occupies the ground floor",()=>{
 const b=createThreeStoreyVilla(),p={x:2.5,y:2.5,floorLevel:0,wz:0};
 updatePlayerVerticalTraversal(p,b);
 updateBuildingXRay(b,p,0,true);
 assert.notEqual(b.activeRoomId,null);
 assert.ok(b.pieces.filter(piece=>piece.floorLevel>0).every(piece=>piece.targetAlpha===0&&piece.currentAlpha===0&&!piece.cutaway));
 assert.ok(b.floors.filter(tile=>tile.floorLevel>0).every(tile=>tile.currentAlpha===0));
});

test("indoor floor slicing is strict and room contrast uses dark overlays instead of alpha holes",()=>{
 const b=createThreeStoreyVilla(),p={x:2.5,y:2.5,floorLevel:0,wz:0};
 updatePlayerVerticalTraversal(p,b);
 updateBuildingXRay(b,p,.1,true);
 assert.ok(b.roofs.every(piece=>piece.targetAlpha===0));
 assert.ok(b.pieces.some(piece=>piece.type==="floor"&&piece.floorLevel===1&&piece.targetAlpha===0));
 assert.ok(b.pieces.some(piece=>piece.type==="wall"&&piece.orientation==="S"&&piece.cutaway&&piece.targetAlpha===1));
  assert.ok(b.pieces.some(piece=>piece.type==="wall"&&piece.orientation==="E"&&piece.cutaway&&piece.targetAlpha===1));
 assert.ok(b.pieces.some(piece=>piece.type==="wall"&&piece.orientation==="N"&&piece.targetAlpha===1));
 assert.ok(b.pieces.some(piece=>piece.type==="wall"&&piece.orientation==="W"&&piece.targetAlpha===1));
 const activeRoomFrontWalls=b.pieces.filter(piece=>piece.floorLevel===0&&piece.adjacentRoomIds?.includes(b.activeRoomId)&&piece.type==="wall"&&(piece.orientation==="S"||piece.orientation==="E"));
 assert.ok(activeRoomFrontWalls.length>0,"active room must contain camera-facing wall geometry");
 assert.ok(activeRoomFrontWalls.every(piece=>piece.cutaway===true),"all boundaries adjacent to the active room carry explicit cutaway geometry");
 const activeRoomCutaways=b.pieces.filter(piece=>piece.cutaway);
 assert.ok(activeRoomCutaways.length>0,"the active room must produce actual cutaway pieces");
 const isExteriorFront=piece=>(piece.orientation==="S"&&piece.gy===b.bounds.maxY-1)||
   (piece.orientation==="E"&&piece.gx===b.bounds.maxX-1);
 assert.ok(activeRoomCutaways.every(piece=>piece.floorLevel===0&&
   (piece.adjacentRoomIds?.includes(b.activeRoomId)||piece.roomId===b.activeRoomId||isExteriorFront(piece))&&
   ["wall","door","window","window-frame","railing"].includes(piece.type)&&(piece.orientation==="S"||piece.orientation==="E")),
   "cutaway geometry must belong to the active room or the complete exterior front facade");
 const otherRoomFrontWalls=b.pieces.filter(piece=>piece.floorLevel===0&&piece.type==="wall"&&
   (piece.orientation==="S"||piece.orientation==="E")&&!piece.adjacentRoomIds?.includes(b.activeRoomId)&&!isExteriorFront(piece));
 assert.ok(otherRoomFrontWalls.every(piece=>piece.targetAlpha===.88&&piece.cutaway===false),"unrelated interior room walls remain full-height and subtly subdued");
 const otherGroundRoom=b.floors.find(tile=>tile.floorLevel===0&&tile.roomId!==b.activeRoomId);
 assert.ok(otherGroundRoom,"The ground floor must contain a second room.");
 assert.equal(otherGroundRoom.targetAlpha,1,"Other rooms must not become transparent holes.");
 assert.equal(otherGroundRoom.targetDarkenAlpha,.86,"Other rooms use a dark surface overlay.");
 const rightRoomPlayer={x:5.5,y:2.5,floorLevel:1,wz:68};
 updatePlayerVerticalTraversal(rightRoomPlayer,b);
 const sharedPartition=b.pieces.find(piece=>piece.type==="wall"&&piece.floorLevel===1&&piece.gx===3&&piece.gy===2&&piece.orientation==="E");
 assert.ok(sharedPartition,"the upper-floor test fixture must contain its east-facing shared partition");
 assert.ok(sharedPartition.adjacentRoomIds?.includes(b.activeRoomId),"shared partition must know the active room on its opposite side");
 updateBuildingXRay(b,rightRoomPlayer,.1,true);
 assert.equal(sharedPartition.cutaway,true,"the same shared wall must cut away when the player enters the room on its opposite side");
 assert.ok(b.pieces.filter(piece=>piece.floorLevel>1).every(piece=>piece.currentAlpha===0));
 });

test("outside X-ray fades only actual foreground occluders and never outlines the player",()=>{
 const b=createThreeStoreyVilla(),p={x:4.5,y:-.5,floorLevel:0};
 const blocked=new Set(b.pieces.filter(piece=>piece.type==="wall").slice(0,3).map(piece=>piece.id));
 updateBuildingXRay(b,p,.1,false,{behindBuilding:true,occludedPieceIds:blocked});
 assert.ok([...blocked].every(id=>b.pieces.find(piece=>piece.id===id).targetAlpha===.25));
 assert.ok(b.pieces.filter(piece=>!blocked.has(piece.id)).every(piece=>piece.targetAlpha===1));
 assert.equal(b.behindBuildingOccluded,true);
 assert.equal(b.behindOccludedPieceCount,blocked.size);
 assert.equal(b.behindCulledPieces,blocked.size);
 updateBuildingXRay(b,p,.1,false,{behindBuilding:false});
 assert.equal(b.behindBuildingOccluded,false);
 assert.ok(b.pieces.every(piece=>piece.targetAlpha===1));
});

test("outside the villa footprint never inherits a nearby room or triggers indoor X-ray",()=>{
 const b=createThreeStoreyVilla(),p={x:-.25,y:2.5,floorLevel:0,wz:0};
 updatePlayerVerticalTraversal(p,b);
 assert.equal(b.playerInside,false,"A player just outside the west wall must remain outside.");
 assert.equal(b.activeRoomId,null,"Exterior proximity must not assign an interior room.");
 updateBuildingXRay(b,p,.2,false);
 assert.ok(b.roofs.every(piece=>piece.targetAlpha===1),"Exterior player must not hide the roof through indoor X-ray.");
 assert.ok(b.pieces.filter(piece=>piece.type==="wall").every(piece=>piece.cutaway===false),"Exterior player must not cut away interior walls.");
});

test("X-ray and camera-facing wall cutaway resolve independently on all three floors",()=>{
 const b=createThreeStoreyVilla();
 for(let floorLevel=0;floorLevel<=2;floorLevel++){
  const tile=b.floors.find(item=>item.floorLevel===floorLevel&&item.roomId!==null&&b.pieces.some(piece=>piece.floorLevel===floorLevel&&["wall","door","window","window-frame"].includes(piece.type)&&(piece.orientation==="S"||piece.orientation==="E")&&piece.adjacentRoomIds?.includes(item.roomId)));
  assert.ok(tile,"Floor "+floorLevel+" must have at least one room tile.");
  const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel,wz:floorLevel*FLOOR_HEIGHT_PX};
  updatePlayerVerticalTraversal(p,b);
  assert.notEqual(b.activeRoomId,null,"Floor "+floorLevel+" must resolve an active room.");
  updateBuildingXRay(b,p,.5,true);
  if(floorLevel<2) assert.ok(b.roofs.every(piece=>piece.targetAlpha===0),"Roof above floor "+floorLevel+" must be hidden.");
  else assert.ok(b.roofs.every(piece=>piece.targetAlpha===1),"Same-level roof panels must remain visible while standing on the roof.");
  assert.ok(b.pieces.filter(piece=>piece.floorLevel>floorLevel).every(piece=>piece.targetAlpha===0),"Floors above "+floorLevel+" must be hidden.");
  const cutaways=b.pieces.filter(piece=>piece.floorLevel===floorLevel&&piece.cutaway);
  const isExteriorFront=piece=>(piece.orientation==="S"&&piece.gy===b.bounds.maxY-1)||
    (piece.orientation==="E"&&piece.gx===b.bounds.maxX-1);
  if(floorLevel<2){
    assert.ok(cutaways.length>0,"Floor "+floorLevel+" must cut away camera-facing walls of the active room.");
    assert.ok(cutaways.every(piece=>(piece.adjacentRoomIds?.includes(b.activeRoomId)||piece.roomId===b.activeRoomId||
      isExteriorFront(piece))&&(piece.orientation==="S"||piece.orientation==="E")),
      "Floor "+floorLevel+" cutaways must belong to the active room or its exterior front facade.");
    const expectedFrontBoundaries=b.pieces.filter(piece=>piece.floorLevel===floorLevel&&["wall","door","window","window-frame","railing"].includes(piece.type)&&
      (piece.orientation==="S"||piece.orientation==="E")&&
      (piece.adjacentRoomIds?.includes(b.activeRoomId)||piece.roomId===b.activeRoomId||isExteriorFront(piece)));
    assert.ok(expectedFrontBoundaries.length>0,"Floor "+floorLevel+" must expose front-facing room boundaries.");
    assert.ok(expectedFrontBoundaries.every(piece=>piece.cutaway),"Every eligible front-facing boundary must cut away on floor "+floorLevel+".");
    assert.ok(b.pieces.filter(piece=>piece.floorLevel===floorLevel&&piece.type==="wall"&&
      !piece.adjacentRoomIds?.includes(b.activeRoomId)&&!isExteriorFront(piece)).every(piece=>!piece.cutaway),
      "Unrelated interior room walls must remain intact on floor "+floorLevel+".");
  }
 }
});
test("roof technical room cuts its own front wall only while the player is inside it",()=>{
 const b=createThreeStoreyVilla();
 const tile=b.floors.find(item=>item.floorLevel===2&&item.gx===b.x+6&&item.gy===b.y+1);
 assert.ok(tile);
 const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel:2,wz:FLOOR_HEIGHT_PX*2};
 updatePlayerVerticalTraversal(p,b);
 const roomId=b.activeRoomId;
 assert.notEqual(roomId,null);
 const front=b.pieces.filter(piece=>piece.floorLevel===2&&
   ["wall","door","window"].includes(piece.type)&&(piece.orientation==="S"||piece.orientation==="E")&&
   piece.roomId===roomId);
 assert.ok(front.length>0,"The technical room must have a camera-facing wall.");
 updateBuildingXRay(b,p,.1,true);
 assert.ok(front.every(piece=>piece.cutaway&&piece.targetAlpha===1),
   "When inside the technical room, its own camera-facing wall must cut away.");
});

test("second-floor cutaway resolves from the live player position even if cached inside state lags",()=>{
 const b=createThreeStoreyVilla();
 const tile=b.floors.find(item=>item.floorLevel===1&&item.roomId!==null&&
   b.pieces.some(piece=>piece.floorLevel===1&&piece.type==="wall"&&
     (piece.orientation==="S"||piece.orientation==="E")&&
     (piece.adjacentRoomIds?.includes(item.roomId)||piece.roomId===item.roomId)));
 assert.ok(tile);
 const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel:1,wz:FLOOR_HEIGHT_PX};
 updatePlayerVerticalTraversal(p,b);
 const roomId=b.activeRoomId;
 assert.notEqual(roomId,null);
 b.playerInside=false;
 updateBuildingXRay(b,p,.5,true);
 const front=b.pieces.filter(piece=>piece.floorLevel===1&&piece.type==="wall"&&
   (piece.orientation==="S"||piece.orientation==="E")&&
   (piece.adjacentRoomIds?.includes(roomId)||piece.roomId===roomId));
 assert.ok(front.length>0);
 assert.ok(front.every(piece=>piece.cutaway&&piece.targetAlpha===1),
   "Second-floor front walls must cut away from the active floor, not only on ground level.");
});
test("second-floor X-ray lowers every camera-facing boundary of the active room, including doors and windows",()=>{
 const b=createThreeStoreyVilla();
 const tile=b.floors.find(item=>item.floorLevel===1&&item.roomId!==null&&
   b.pieces.some(piece=>piece.floorLevel===1&&
     ["wall","door","window"].includes(piece.type)&&(piece.orientation==="S"||piece.orientation==="E")&&
     (piece.adjacentRoomIds?.includes(item.roomId)||piece.roomId===item.roomId)));
 assert.ok(tile);
 const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel:1,wz:FLOOR_HEIGHT_PX};
 updatePlayerVerticalTraversal(p,b);
 const roomId=b.activeRoomId;
 updateBuildingXRay(b,p,.1,true);
 const boundaries=b.pieces.filter(piece=>piece.floorLevel===1&&
   ["wall","door","window"].includes(piece.type)&&(piece.orientation==="S"||piece.orientation==="E")&&
   (piece.adjacentRoomIds?.includes(roomId)||piece.roomId===roomId));
 assert.ok(boundaries.length>0);
 assert.ok(boundaries.every(piece=>piece.cutaway&&piece.targetAlpha===1),
   "Second-floor front walls, doors and windows must all use the same low cutaway geometry as the ground floor.");
});
test("second-floor X-ray lowers the complete exterior front facade, including segments outside the active room",()=>{
 const b=createThreeStoreyVilla();
 const tile=b.floors.find(item=>item.floorLevel===1&&item.roomId!==null);
 assert.ok(tile);
 const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel:1,wz:FLOOR_HEIGHT_PX};
 updatePlayerVerticalTraversal(p,b);
 updateBuildingXRay(b,p,.1,true);
 const exteriorFront=b.pieces.filter(piece=>piece.floorLevel===1&&
   ["wall","door","window","window-frame"].includes(piece.type)&&
   ((piece.orientation==="S"&&piece.gy===b.bounds.maxY-1)||
    (piece.orientation==="E"&&piece.gx===b.bounds.maxX-1)));
 assert.ok(exteriorFront.length>0,"The second floor must contain a camera-facing exterior facade.");
 assert.ok(exteriorFront.every(piece=>piece.cutaway&&piece.targetAlpha===1),
   "Every exterior front segment on the occupied second floor must be reduced to the low cutaway height.");
});

test("roof terrace does not cut away the technical-room wall from the outside",()=>{
 const b=createThreeStoreyVilla();
 const terraceTile=b.floors.find(item=>item.floorLevel===2&&item.gx===b.x+1&&item.gy===b.y+1);
 assert.ok(terraceTile);
 const p={x:terraceTile.gx+.5,y:terraceTile.gy+.5,floorLevel:2,wz:FLOOR_HEIGHT_PX*2};
 updatePlayerVerticalTraversal(p,b);
 const terraceRoomId=b.activeRoomId;
 assert.notEqual(terraceRoomId,null);
 const technicalFront=b.pieces.filter(piece=>piece.floorLevel===2&&
   ["wall","door","window"].includes(piece.type)&&
   (piece.orientation==="S"||piece.orientation==="E")&&
   piece.adjacentRoomIds?.includes(terraceRoomId)&&piece.roomId!==terraceRoomId);
 assert.ok(technicalFront.length>0,"The technical room must share a front-facing boundary with the roof terrace.");
 updateBuildingXRay(b,p,.1,true);
 assert.ok(technicalFront.every(piece=>!piece.cutaway&&piece.targetAlpha===1),
   "Standing on the open terrace must not cut a triangular opening into the technical-room facade.");
 const perimeter=b.railings.filter(piece=>piece.floorLevel===2&&
   (piece.orientation==="S"||piece.orientation==="E"));
 assert.ok(perimeter.every(piece=>!piece.cutaway&&piece.targetAlpha===1),
   "Front terrace railings must retain their full height.");
});

test("upper-floor room identity resolves on the visual stairwell opening without changing floors",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0];
 const p={x:stair.gx+.5,y:stair.gy+.5,floorLevel:1,wz:FLOOR_HEIGHT_PX,moveVectorX:0,moveVectorY:0};
 updatePlayerVerticalTraversal(p,b);assert.equal(p.floorLevel,1);assert.equal(p.onStairs,false);
 assert.notEqual(b.activeRoomId,null);
});

test("wall and door collision edges are isolated by floorLevel",()=>{
 const b=createThreeStoreyVilla(),x=b.x,y=b.y;
 assert.equal(canOccupyBuildingCell(b,x+4,y+2,0,x+3,y+2),true);
 assert.equal(canOccupyBuildingCell(b,x+4,y+2,1,x+3,y+2),false);
});

test("second staircase starts at progress zero and reaches the roof only through the full ramp",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs.find(item=>item.floorLevel===1),g=stair.stairGeometry;
 const p={x:g.x,y:g.y-g.length,floorLevel:1,wz:FLOOR_HEIGHT_PX,moveVectorX:0,moveVectorY:1,stairMoveIntent:1,collisionRadius:.22};
 updatePlayerVerticalTraversal(p,b);assert.equal(p.onStairs,true);assert.equal(p.stairProgress,0);
 p.y=g.y-g.length*.5;updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1);assert.equal(p.stairProgress,.5);assert.equal(p.wz,FLOOR_HEIGHT_PX*1.5);
 p.y=g.y;p.stairMoveIntent=1;updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,2);assert.equal(p.wz,FLOOR_HEIGHT_PX*2);assert.equal(p.onStairs,false);
});

test("roof terrace keeps its full perimeter railing and a real stairwell opening",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs.find(item=>item.toFloor===2);
 assert.ok(stair,"Upper staircase must exist.");
 const stairwellTile=getFloorTile(b,2,stair.gx,stair.gy);
 assert.ok(stairwellTile,"The opening retains a safe floor/collision cell.");
 assert.equal(stairwellTile.isStairwellCutout,true,"Only the cached floor paint is omitted.");
 assert.equal(b.floors.filter(tile=>tile.floorLevel===2).length,64,"The full 8x8 roof remains physically supported.");
 const p={x:stair.gx+.5,y:stair.gy+.5,floorLevel:2,wz:FLOOR_HEIGHT_PX*2};
 updatePlayerVerticalTraversal(p,b);
 updateBuildingXRay(b,p,.5,true);
 const perimeter=b.railings.filter(piece=>piece.floorLevel===2);
 assert.equal(perimeter.length,32);
 assert.ok(perimeter.every(piece=>piece.cutaway===false&&piece.targetAlpha===1),
   "The complete white terrace railing must stay full-height on the roof.");
});

test("roof-level player keeps the complete roof surface and does not cut a triangular notch into the lower facade",()=>{
 const b=createThreeStoreyVilla();
 const tile=b.floors.find(item=>item.floorLevel===2&&
   !b.stairs.some(stair=>stair.toFloor===2&&stair.gx===item.gx&&stair.gy===item.gy)&&
   getRoomId(b,1,item.gx,item.gy)!==null&&
   b.pieces.some(piece=>piece.floorLevel===1&&(piece.type==="wall"||piece.type==="door"||piece.type==="window")&&
     (piece.orientation==="S"||piece.orientation==="E")&&
     (piece.adjacentRoomIds?.includes(getRoomId(b,1,item.gx,item.gy))||piece.roomId===getRoomId(b,1,item.gx,item.gy))));
 assert.ok(tile,"The roof fixture must overlap a second-storey room.");
 const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel:2,wz:FLOOR_HEIGHT_PX*2};
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,2);
 updateBuildingXRay(b,p,.5,true);
 const roomId=getRoomId(b,1,tile.gx,tile.gy);
 const lowerFront=b.pieces.filter(piece=>piece.floorLevel===1&&
   (piece.type==="wall"||piece.type==="door"||piece.type==="window")&&
   (piece.orientation==="S"||piece.orientation==="E")&&
   (piece.adjacentRoomIds?.includes(roomId)||piece.roomId===roomId));
 assert.ok(lowerFront.length>0);
 assert.ok(lowerFront.every(piece=>!piece.cutaway&&piece.targetAlpha===1),
   "Standing on the roof must not cut a diagonal notch into the second-storey facade below it.");
 const roofPanels=b.roofs.filter(piece=>piece.floorLevel===2);
 assert.ok(roofPanels.every(piece=>piece.targetAlpha===1),
   "Roof-level roof panels must remain visible when the player is on the roof.");
});


test("second-floor exterior facade cuts away even when the cached inside flag is stale",()=>{
 const b=createThreeStoreyVilla();
 const tile=b.floors.find(item=>item.floorLevel===1&&item.roomId!==null);
 assert.ok(tile);
 const p={x:tile.gx+.5,y:tile.gy+.5,floorLevel:1,wz:FLOOR_HEIGHT_PX};
 updatePlayerVerticalTraversal(p,b);
 b.playerInside=false;
 updateBuildingXRay(b,p,.1,false);
 const facade=b.pieces.filter(piece=>piece.floorLevel===1&&piece.type==="wall"&&
   ((piece.orientation==="S"&&piece.gy===b.bounds.maxY-1)||
    (piece.orientation==="E"&&piece.gx===b.bounds.maxX-1)));
 assert.ok(facade.length>0);
 assert.ok(facade.every(piece=>piece.cutaway&&piece.targetAlpha===1),
   "The occupied second-floor exterior facade must not depend on a stale playerInside flag.");
});


test("world visibility follows the survivor facing direction and keeps a wide mobile-friendly rear blind spot",()=>{
 const b=createThreeStoreyVilla({x:8,y:8});
 const island={width:32,height:32,getTile(x,y){return x>=0&&y>=0&&x<32&&y<32?{elevation:0}:null;}};
 const p={x:11.5,y:17.5,floorLevel:0,facingIndex:1};
 const result=updateWorldLineOfSight(b,p,island,[],{maxDistance:18,fieldOfView:Math.PI*1.5});
 assert.ok(result.visibleCells.has("11,16"),"A tile in front of the survivor should be visible.");
 assert.ok(!result.visibleCells.has("11,19"),"A tile directly behind the survivor remains outside the viewing cone.");
 assert.ok(result.visibleCells.has("8,17"),"A wide diagonal view should remain visible for comfortable mobile play.");
});

test("world LOS sees through an open entrance but not a closed entrance",()=>{
 const b=createThreeStoreyVilla({x:8,y:8});
 const island={width:32,height:32,getTile(x,y){return x>=0&&y>=0&&x<32&&y<32?{elevation:0}:null;}};
 const door=b.doors.find(item=>item.label==="entrance");
 const p={x:door.gx+.5,y:door.gy+1.5,floorLevel:0,facingIndex:1};
 const closed=updateWorldLineOfSight(b,p,island,[],{maxDistance:8,fieldOfView:Math.PI});
 assert.ok(!closed.visibleCells.has(door.gx+","+door.gy),"A closed door must block the room behind it.");
 toggleBuildingDoor(b,door.id,true);
 const opened=updateWorldLineOfSight(b,p,island,[],{maxDistance:8,fieldOfView:Math.PI});
 assert.ok(opened.visibleCells.has(door.gx+","+door.gy),"An open doorway must reveal the adjacent room.");
 assert.equal(opened.peekingIntoBuilding,true,"Looking through an exterior opening must activate the exterior peek cutaway.");
 assert.ok(b.floors.filter(tile=>tile.floorLevel>0).every(tile=>tile.visibleByLOS===false),
   "Upper floor surfaces must not cover the room seen through the entrance.");
});

test("world LOS passes through a window without allowing movement through it",()=>{
 const b=createThreeStoreyVilla({x:8,y:8});
 const island={width:32,height:32,getTile(x,y){return x>=0&&y>=0&&x<32&&y<32?{elevation:0}:null;}};
 const window=b.windows[0];
 const p={x:window.gx+.5,y:window.gy-1.5,floorLevel:0,facingIndex:5};
 const result=updateWorldLineOfSight(b,p,island,[],{maxDistance:8,fieldOfView:Math.PI});
 assert.ok(result.visibleCells.has(window.gx+","+window.gy),"A clear window must transmit the view into the room.");
 assert.equal(window.blocksMovement,true,"The same window remains a solid movement boundary.");
});

test("world LOS stops behind a tall outdoor tree occluder",()=>{
 const b=createThreeStoreyVilla({x:8,y:8});
 const island={width:32,height:32,getTile(x,y){return x>=0&&y>=0&&x<32&&y<32?{elevation:0}:null;}};
 const p={x:4.5,y:10.5,floorLevel:0,facingIndex:2};
 const tree={type:"tree",pivotWorldX:6.5,pivotWorldY:10.5,floorLevel:0,solid:true};
 const result=updateWorldLineOfSight(b,p,island,[tree],{maxDistance:8,fieldOfView:Math.PI});
 assert.ok(result.visibleCells.has("6,10"),"The tree's own tile remains visible.");
 assert.ok(!result.visibleCells.has("7,10"),"Terrain behind a tall tree must be occluded.");
});
