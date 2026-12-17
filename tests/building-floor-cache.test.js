import test from "node:test";
import assert from "node:assert/strict";
import { createThreeStoreyVilla, getRoomId } from "../src/archipelago/world/building/MultiFloorBuilding.js";
import { BuildingFloorCache } from "../src/archipelago/render/BuildingFloorCache.js";

test("roof cache preserves the entrance floor tile and applies X-ray alpha per tile",()=>{
  const building=createThreeStoreyVilla();
  const entrance=building.doors.find(door=>door.label==="entrance");
  assert.ok(entrance);
  assert.ok(building.floors.some(tile=>tile.floorLevel===2&&tile.gx===entrance.gx&&tile.gy===entrance.gy),
    "The roof surface directly above the entrance must exist.");
  const stack=[];
  const draws=[];
  const context={
    globalAlpha:1,
    save(){stack.push(this.globalAlpha);},
    restore(){this.globalAlpha=stack.pop()??1;},
    beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},fill(){},stroke(){},
    drawImage(_surface){draws.push(this.globalAlpha);}
  };
  const canvasFactory=(width,height)=>({width,height,getContext:()=>context});
  const cache=new BuildingFloorCache(building,{canvasFactory});
  assert.equal(cache.width,432,"The 8x8 villa cache must retain its expected horizontal footprint.");
  assert.equal(cache.height,328,"The cache must include the complete south tip of the isometric footprint.");
  const roofEntries=[...cache.entries.values()].filter(entry=>entry.floorLevel===2);
  assert.ok(roofEntries.length>0);
  const target=roofEntries[0].tiles[0];
  target.currentAlpha=.2;
  draws.length=0;
  const camera={zoom:1,worldToScreenInto(out,x,y){out.x=x*48;out.y=y*24;return out;}};
  cache.draw(context,camera,2);
  assert.ok(draws.includes(.2),"The individually occluded roof tile must use its own alpha.");
  assert.ok(draws.includes(1),"Unaffected roof tiles must remain fully visible.");
  assert.ok(building.floors.some(tile=>tile.floorLevel===2&&tile.roomId===getRoomId(building,2,entrance.gx,entrance.gy)&&tile.gx===entrance.gx&&tile.gy===entrance.gy));
});
