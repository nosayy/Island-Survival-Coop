import test from "node:test";
import assert from "node:assert/strict";
import {
  FLOOR_HEIGHT_PX
} from "../src/archipelago/math/isometric.js";
import {
  createThreeStoreyVilla, getFloorTile, getRoomId, getStairProgress,
  updatePlayerVerticalTraversal, toggleBuildingDoor, canOccupyBuildingCell,
  isSafeFloorEdge, updateBuildingXRay, canPlaceFloorTile
} from "../src/archipelago/world/building/MultiFloorBuilding.js";

test("three-storey villa uses integer floor levels, directional pieces and a real stairwell cutout",()=>{
  const b=createThreeStoreyVilla({x:4,y:6});
  assert.equal(b.floorCount,3);
  assert.ok(b.pieces.every(p=>Number.isInteger(p.gx)&&Number.isInteger(p.gy)&&
    Number.isInteger(p.floorLevel)&&["N","E","S","W"].includes(p.orientation)));
  const stair=b.stairs.find(s=>s.floorLevel===0);
  assert.equal(getFloorTile(b,1,stair.gx,stair.gy),null);
  assert.equal(canPlaceFloorTile(b,stair.gx,stair.gy,1),false);
  assert.equal(getFloorTile(b,0,stair.gx,stair.gy).type,"floor");
});

test("stairs interpolate wz and change floor ownership at the midpoint",()=>{
  const b=createThreeStoreyVilla();
  const stair=b.stairs[0];
  const p={x:stair.gx+0.5,y:stair.gy+0.5,floorLevel:0,wz:0};
  p.x=stair.gx+0.5+stair.length*0.25;
  updatePlayerVerticalTraversal(p,b);
  assert.equal(p.wz,FLOOR_HEIGHT_PX*.25);
  assert.equal(p.floorLevel,0);
  p.x=stair.gx+0.5+stair.length*.5;
  updatePlayerVerticalTraversal(p,b);
  assert.equal(p.wz,FLOOR_HEIGHT_PX*.5);
  assert.equal(p.floorLevel,1);
  p.x=stair.gx+0.5+stair.length;
  updatePlayerVerticalTraversal(p,b);
  assert.equal(p.wz,FLOOR_HEIGHT_PX);
  assert.equal(p.floorLevel,1);
});

test("doors block adjacent room movement until opened and flood-fill updates",()=>{
  const b=createThreeStoreyVilla();
  const door=b.doors.find(d=>d.label==="living-to-store");
  const before=getRoomId(b,0,door.gx,door.gy);
  const next=getRoomId(b,0,door.gx+1,door.gy);
  assert.notEqual(before,next);
  assert.equal(canOccupyBuildingCell(b,door.gx+1,door.gy,0,door.gx,door.gy),false);
  assert.equal(toggleBuildingDoor(b,door.id,true),true);
  assert.equal(canOccupyBuildingCell(b,door.gx+1,door.gy,0,door.gx,door.gy),true);
  assert.equal(getRoomId(b,0,door.gx,door.gy),getRoomId(b,0,door.gx+1,door.gy));
});

test("upper floor edges are safe only with a wall, railing, stair or lift",()=>{
  const b=createThreeStoreyVilla();
  assert.equal(isSafeFloorEdge(b,4,6,0,"N"),true);
  assert.equal(isSafeFloorEdge(b,4,0,2,"N"),true);
  assert.equal(isSafeFloorEdge(b,7,4,2,"E"),true);
  assert.equal(isSafeFloorEdge(b,0,4,2,"W"),true);
  assert.equal(isSafeFloorEdge(b,4,7,2,"S"),true);
});

test("X-ray fades upper floors and roofs, dims lower floors and eases alpha",()=>{
  const b=createThreeStoreyVilla();
  const p={x:3.5,y:3.5,floorLevel:0,wz:0};
  updatePlayerVerticalTraversal(p,b);
  updateBuildingXRay(b,p,0.1,true);
  assert.ok(b.pieces.some(piece=>piece.floorLevel===1&&piece.targetAlpha===0));
  assert.ok(b.roofs.every(piece=>piece.targetAlpha===0));
  assert.ok(b.pieces.some(piece=>piece.type==="wall"&&piece.orientation==="S"&&piece.targetAlpha===0.22));
  assert.ok(b.pieces.some(piece=>piece.type==="wall"&&piece.orientation==="N"&&piece.targetAlpha===1));
  assert.ok(b.pieces.every(piece=>piece.currentAlpha>0&&piece.currentAlpha<=1));
});

test("outside behind-building fade is gradual and restores when no longer occluded",()=>{
  const b=createThreeStoreyVilla();
  const p={floorLevel:0};
  updateBuildingXRay(b,p,0.1,false,{behindBuilding:true});
  assert.ok(b.pieces.every(piece=>piece.targetAlpha===0.35));
  assert.ok(b.pieces.every(piece=>piece.currentAlpha<1));
  updateBuildingXRay(b,p,0.1,false,{behindBuilding:false});
  assert.ok(b.pieces.every(piece=>piece.targetAlpha===1));
});

test("room X-ray dims adjacent rooms while preserving active room identity",()=>{
  const b=createThreeStoreyVilla();
  const p={x:2.5,y:2.5,floorLevel:1,wz:FLOOR_HEIGHT_PX};
  updatePlayerVerticalTraversal(p,b);
  updateBuildingXRay(b,p,0.1,true);
  assert.notEqual(b.activeRoomId,null);
  assert.ok(b.pieces.some(piece=>piece.floorLevel===1&&piece.targetAlpha<1));
});
