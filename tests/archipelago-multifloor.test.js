import test from "node:test";
import assert from "node:assert/strict";
import { FLOOR_HEIGHT_PX } from "../src/archipelago/math/isometric.js";
import { screenToWorldMovement } from "../src/archipelago/entities/playerMovement.js";
import { createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";
import {
  createThreeStoreyVilla,getFloorTile,getRoomId,getStairProgress,
  updatePlayerVerticalTraversal,toggleBuildingDoor,canOccupyBuildingCell,
  isSafeFloorEdge,updateBuildingXRay,canPlaceFloorTile
} from "../src/archipelago/world/building/MultiFloorBuilding.js";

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
 assert.equal(getFloorTile(b,1,lower.gx,lower.gy),null);
 assert.equal(getFloorTile(b,2,upper.gx,upper.gy),null);
 assert.equal(canPlaceFloorTile(b,lower.gx,lower.gy,1),false);
 assert.equal(canPlaceFloorTile(b,upper.gx,upper.gy,2),false);
 assert.ok(b.floors.some(t=>t.floorLevel===0));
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

test("stair trigger rejects the cutout edge until the player enters the ramp footprint",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const outside={x:g.x-.2,y:g.y,floorLevel:stair.toFloor,wz:FLOOR_HEIGHT_PX};
 assert.equal(getStairProgress(stair,outside.x,outside.y),null);
 assert.equal(updatePlayerVerticalTraversal(outside,b),null);
 assert.equal(outside.onStairs,false);
 assert.equal(getFloorTile(b,stair.floorCutout.floorLevel,stair.floorCutout.gx,stair.floorCutout.gy),null);
 const inside={x:g.x+.25,y:g.y,floorLevel:stair.toFloor,wz:FLOOR_HEIGHT_PX};
 assert.notEqual(getStairProgress(stair,inside.x,inside.y),null);
 assert.ok(updatePlayerVerticalTraversal(inside,b));
 assert.equal(inside.onStairs,true);
});

test("entering a stair locks the player to its ramp and permits climbing to the next floor",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const p={x:g.x+g.length+.1,y:g.y,floorLevel:0,wz:0,collisionRadius:.22,onStairs:false,stairProgress:0};
 assert.equal(getStairProgress(stair,p.x,p.y),0,"The lower landing entry margin must catch a normal movement step.");
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,true);
 assert.ok(Math.abs(p.x-(g.x+g.length))<1e-8,"The player is attached to the lower ramp endpoint.");
 p.x=g.x+g.length*.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.stairProgress,.5);
 assert.equal(p.floorLevel,0,"Floor ownership stays on the lower floor during ascent.");
 assert.equal(p.wz,FLOOR_HEIGHT_PX*.5);
 p.y+=.8;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,true,"Sideways input cannot detach the player from the stair.");
 assert.ok(Math.abs(p.y-(g.y+(g.width/2-p.collisionRadius)))<1e-8,"The player is clamped inside the stair's safe width.");
 p.x=g.x;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1,"The player reaches the upper floor at the top endpoint.");
 assert.equal(p.wz,FLOOR_HEIGHT_PX);
 assert.equal(p.onStairs,false,"The ramp lock releases only after reaching the landing.");
 assert.equal(p.stairLandingId,stair.stairId,"The missing floor tile is registered as a safe stair landing.");
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,false,"Standing still on the landing must not reattach the player to the ramp.");
 p.y+=.8;
 updatePlayerVerticalTraversal(p,b);
 assert.ok(Math.abs(p.y-g.y)<=g.width/2-p.collisionRadius+1e-8,
   "The safe landing must prevent sideways movement across the open shaft.");
 p.y=g.y;
 p.x=g.x+.1;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,true,"Moving inward from the landing must allow the player to descend again.");
 assert.equal(p.floorLevel,1);
 p.x=g.x-.6;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,false,"Reaching the landing releases the ramp lock.");
 p.x=g.x-.6;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.stairLandingId,null,"The landing exemption clears once the player reaches a real floor tile.");
});

test("the lower landing stays stable and does not immediately retrigger the staircase",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0],g=stair.stairGeometry;
 const p={x:g.x+g.length+.1,y:g.y,floorLevel:0,wz:0,collisionRadius:.22,onStairs:false,stairProgress:0};
 updatePlayerVerticalTraversal(p,b);
 p.x=g.x+g.length*.5;
 updatePlayerVerticalTraversal(p,b);
 p.x=g.x;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1);
 p.x=g.x+.1;
 updatePlayerVerticalTraversal(p,b);
 p.x=g.x+g.length;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,0);
 assert.equal(p.onStairs,false);
 assert.equal(p.stairLandingProgress,0);
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,false,"Standing on the lower landing must not reattach the player.");
 assert.equal(p.stairLandingId,stair.stairId);
 p.x=g.x+g.length+.3;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.stairLandingId,null,"The landing lock clears after leaving its entry zone.");
 assert.equal(p.onStairs,false);
});

test("the upper staircase can also be climbed and holds the player inside its ramp",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs.find(item=>item.floorLevel===1),g=stair.stairGeometry;
 const p={x:g.x,y:g.y-g.length-.1,floorLevel:1,wz:FLOOR_HEIGHT_PX,collisionRadius:.22,onStairs:false,stairProgress:0};
 assert.equal(getStairProgress(stair,p.x,p.y),0);
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,true);
 p.y=g.y-g.length*.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.stairProgress,.5);
 assert.equal(p.floorLevel,1);
 assert.equal(p.wz,FLOOR_HEIGHT_PX*1.5);
 p.y=g.y;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,2);
 assert.equal(p.wz,FLOOR_HEIGHT_PX*2);
 assert.equal(p.onStairs,false);
 assert.equal(p.stairLandingFloor,2,"The roof stairwell opening is a valid safe landing.");
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.onStairs,false,"The roof landing must not pull the player back into the ramp while stationary.");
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
  for(let i=0;i<240&&p.floorLevel!==targetFloor;i++){
   if(p.onStairs) {
    const stair=b.stairs.find(item=>item.stairId===p.stairId);
    const directions={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
    const [dx,dy]=directions[stair.stairGeometry.direction];
    p.updateOnStairs(input.x,input.y,1/60,-dx,-dy);
   } else p.update(input.x,input.y,1/60,scene.island,scene.spatialGrid,obstacles);
   updatePlayerVerticalTraversal(p,b);
  }
  assert.equal(p.floorLevel,targetFloor,"The player must reach floor "+targetFloor+" through normal collision-aware movement.");
  assert.equal(p.onStairs,false,"The player must be released safely at the destination landing.");
 };
 const resetAt=(stair,floor,x,y)=>{
  p.x=x;p.y=y;p.floorLevel=floor;p.wz=floor*FLOOR_HEIGHT_PX;
  p.velocityX=0;p.velocityY=0;p.onStairs=false;p.stairId=null;
  p.stairStartFloor=null;p.stairProgress=0;p.stairLandingId=null;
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

test("stairs keep the player's floor ownership until the far endpoint",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0];
 const p={x:stair.gx+.5+stair.length*.75,y:stair.gy+.5,floorLevel:0,wz:0};
 assert.equal(getStairProgress(stair,p.x,p.y),.25);
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.wz,FLOOR_HEIGHT_PX*.25);
 assert.equal(p.floorLevel,0);
 p.x=stair.gx+.5+stair.length*.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.wz,FLOOR_HEIGHT_PX*.5);
 assert.equal(p.floorLevel,0);
 p.x=stair.gx+.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.wz,FLOOR_HEIGHT_PX);
 assert.equal(p.floorLevel,1);
 assert.notEqual(b.activeRoomId,null);
});

test("reversing direction at the top stair landing keeps floor ownership until the opposite endpoint",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0];
 const p={x:stair.gx+.5+stair.length*.5,y:stair.gy+.5,floorLevel:0,wz:0};
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,0);
 p.x=stair.gx+.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1);
 p.x=stair.gx+.5+stair.length*.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1,"Turning back onto the ramp must retain the upper floor.");
 assert.equal(p.wz,FLOOR_HEIGHT_PX*.5,"The player must descend smoothly through the same ramp height.");
 p.x=stair.gx+.5+stair.length;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,0,"The floor changes back only at the lower endpoint.");
 assert.equal(p.wz,0,"The lower landing must return to the ground-floor height.");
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

test("upper-floor room identity is resolved beside the stairwell cutout",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs[0];
 const p={x:stair.gx+.5,y:stair.gy+.5,floorLevel:0,wz:0};
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1);
 assert.notEqual(b.activeRoomId,null);
});

test("wall and door collision edges are isolated by floorLevel",()=>{
 const b=createThreeStoreyVilla(),x=b.x,y=b.y;
 assert.equal(canOccupyBuildingCell(b,x+4,y+2,0,x+3,y+2),true);
 assert.equal(canOccupyBuildingCell(b,x+4,y+2,1,x+3,y+2),false);
});

test("second staircase carries the player from floor 1 to floor 2 with continuous WZ",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs.find(item=>item.floorLevel===1);
 const p={x:stair.gx+.5,y:stair.gy+.5-stair.length*.75,floorLevel:1,wz:FLOOR_HEIGHT_PX};
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1);
 assert.equal(p.wz,FLOOR_HEIGHT_PX*1.25);
 p.y=stair.gy+.5-stair.length*.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,1,"Floor ownership remains on the starting floor halfway up.");
 assert.equal(p.wz,FLOOR_HEIGHT_PX*1.5);
 assert.notEqual(b.activeRoomId,null);
 p.y=stair.gy+.5;
 updatePlayerVerticalTraversal(p,b);
 assert.equal(p.floorLevel,2);
 assert.equal(p.wz,FLOOR_HEIGHT_PX*2);
});

test("roof terrace keeps its full perimeter railing and a real stairwell opening",()=>{
 const b=createThreeStoreyVilla(),stair=b.stairs.find(item=>item.toFloor===2);
 assert.ok(stair,"Upper staircase must exist.");
 assert.equal(getFloorTile(b,2,stair.gx,stair.gy),null,"The stairwell collision opening must remain empty.");
 const stairwellTile=b.floors.find(tile=>tile.floorLevel===2&&tile.gx===stair.gx&&tile.gy===stair.gy);
 assert.equal(stairwellTile,undefined,"The roof must retain one real stairwell opening and no visual cap.");
 assert.equal(b.floors.filter(tile=>tile.floorLevel===2).length,63,"The roof must be a complete 8x8 surface except for the stairwell opening.");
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
