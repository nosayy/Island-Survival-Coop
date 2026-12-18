import test from "node:test";
import assert from "node:assert/strict";
import { TerrainWearSystem } from "../src/archipelago/systems/TerrainWearSystem.js";
const island={getTile(x,y){if(x===2&&y===2)return{material:"water"};return{material:"grass",elevation:0};}};
test("terrain wear follows the player's path and remains bounded",()=>{
  const wear=new TerrainWearSystem({maxTiles:64,recoveryPerSecond:0});
  const player={x:1.2,y:2.2,floorLevel:0,isSprinting:false,isCrouching:false};
  wear.update(1/60,player,island);player.x=3.2;wear.update(.5,player,island);
  assert.ok(wear.getWearAt(1,2)>0);assert.ok(wear.getWearAt(3,2)>0);
  assert.equal(wear.getWearAt(2,2),0);
  const longPath=new TerrainWearSystem({maxTiles:64,recoveryPerSecond:0});
  const walker={x:1.2,y:8.2,floorLevel:0,isSprinting:false,isCrouching:false};
  longPath.update(.01,walker,island);walker.x=90.2;longPath.update(.5,walker,island);
  assert.ok(longPath.cells.size<=64);
});
test("sprinting wears terrain faster than crouch movement",()=>{
  const sprint=new TerrainWearSystem({recoveryPerSecond:0}),crouch=new TerrainWearSystem({recoveryPerSecond:0});
  const a={x:1.2,y:2.2,floorLevel:0,isSprinting:true,isCrouching:false},b={...a,isSprinting:false,isCrouching:true};
  sprint.update(.1,a,island);crouch.update(.1,b,island);a.x=1.8;b.x=1.8;
  sprint.update(.1,a,island);crouch.update(.1,b,island);
  assert.ok(sprint.getWearAt(1,2)>crouch.getWearAt(1,2));
});
test("terrain wear is distance-based and becomes visible after repeated passes",()=>{
  const wear=new TerrainWearSystem({recoveryPerSecond:0});
  const player={x:1.2,y:4.2,floorLevel:0,isSprinting:true,isCrouching:false};
  wear.update(1/60,player,island);
  for(let pass=0;pass<4;pass++){player.x=9.2;wear.update(.5,player,island);player.x=1.2;wear.update(.5,player,island);}
  assert.ok(wear.getWearAt(4,4)>.25,"repeated sprint passes should accumulate clearly visible wear");
  const before=wear.getWearAt(4,4);wear.resetTracking();player.x=30.2;wear.update(.01,player,island);
  assert.equal(wear.getWearAt(20,4),0,"resetting tracking must prevent a false wear trail after a scenario teleport");
  assert.equal(wear.getWearAt(4,4),before);
});

test("terrain wear ignores indoor floors and stationary players",()=>{
  const wear=new TerrainWearSystem({recoveryPerSecond:0});
  const player={x:2.2,y:2.2,floorLevel:1,isSprinting:false,isCrouching:false};
  wear.update(.1,player,island);player.x=3.2;wear.update(.1,player,island);
  assert.equal(wear.cells.size,0);
  player.floorLevel=0;wear.update(.1,player,island);wear.update(.1,player,island);
  assert.equal(wear.cells.size,0);
});
