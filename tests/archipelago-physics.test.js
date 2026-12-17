import test from "node:test";
import assert from "node:assert/strict";
import { SpatialGrid } from "../src/archipelago/engine/spatialGrid.js";
import { moveWithSliding, terrainSpeedMultiplier } from "../src/archipelago/engine/physics.js";
import { createTestIsland } from "../src/archipelago/world/createTestIsland.js";

test("SpatialGrid queries only the player's 3x3 cell neighborhood and updates membership",()=>{
 const g=new SpatialGrid({cellSize:4}),a={x:3.9,y:4.1},b={x:20,y:20},out=[];
 g.insert(a);g.insert(b);assert.deepEqual(g.queryNeighborhood(4,4,out),[a]);
 a.x=8.2;g.update(a);assert.deepEqual(g.queryNeighborhood(8,4,out),[a]);assert.equal(g.remove(b),true);assert.equal(g.count,1)
});
test("terrain movement differentiates land, shallow water and deep ocean",()=>{
 const island=createTestIsland({width:32,height:32});let land,shallow,deep;
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){const t=island.getTile(x,y);if(!t)continue;if(t.material==="grass"&&!land)land=t;if(t.material==="shallow"&&!shallow)shallow=t;if(t.material==="water"&&!deep)deep=t}
 assert.ok(land&&shallow&&deep);assert.equal(terrainSpeedMultiplier(island,land.x,land.y),1);assert.equal(terrainSpeedMultiplier(island,shallow.x,shallow.y),.65);assert.equal(terrainSpeedMultiplier(island,deep.x,deep.y),0)
});
test("large movement cannot tunnel through a thin wall and still slides along it",()=>{
 const island=createTestIsland({width:32,height:32}),grid=new SpatialGrid({cellSize:4}),out=[];
 const p={x:14,y:15,velocityX:0,velocityY:0,collisionRadius:.22};
 const wall={x:16,y:15,collisionShape:"box",collisionWidth:.16,collisionHeight:2,solid:true};
 grid.insert(wall);
 moveWithSliding(p,4,1,island,grid,out,p.collisionRadius);
 assert.ok(p.x<15.71,"swept movement must stop before the wall; x="+p.x);
 assert.ok(p.y>15.8,"blocked horizontal movement must still slide along the wall; y="+p.y);
});

test("circle collision allows sliding along a wall",()=>{
 const island=createTestIsland({width:32,height:32}),grid=new SpatialGrid({cellSize:4}),out=[];
 const p={x:15,y:15,velocityX:0,velocityY:0,collisionRadius:.2},wall={x:16,y:15,collisionShape:"box",collisionWidth:.5,collisionHeight:3,solid:true};
 grid.insert(wall);moveWithSliding(p,.8,.5,island,grid,out);assert.ok(p.x<15.8);assert.ok(p.y>15)
});

import { Player } from "../src/archipelago/entities/player.js";
import {
  screenToWorldMovement, getFacingIndexFromWorldVector, getFacingSprite
} from "../src/archipelago/entities/playerMovement.js";

const flatIsland = { getTile: () => ({ material: "grass", elevation: 0 }) };
function emptyGrid() { return { queryNeighborhood(_x,_y,out) { out.length=0; return out; } }; }

test("joystick converts all eight screen directions to normalized world movement",()=>{
 const directions=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
 for(const [sx,sy] of directions){
  const v=screenToWorldMovement(sx,sy);
  assert.ok(Math.abs(Math.hypot(v.x,v.y)-1)<1e-10);
  assert.ok(Math.abs(getFacingIndexFromWorldVector(v.x,v.y)-directions.indexOf(directions.find(d=>d[0]===sx&&d[1]===sy)))===0);
 }
});

test("joystick keeps continuous angles instead of snapping movement to eight directions",()=>{
 const v=screenToWorldMovement(.37,-.61);
 const expectedX=.37+2*(-.61),expectedY=2*(-.61)-.37;
 const expectedLength=Math.hypot(expectedX,expectedY);
 const expectedStrength=(Math.hypot(.37,-.61)-.12)/.88;
 assert.ok(Math.abs(v.x-expectedX/expectedLength*expectedStrength)<1e-10);
 assert.ok(Math.abs(v.y-expectedY/expectedLength*expectedStrength)<1e-10);
});

test("all eight facing directions select five frames and mirror the remaining three",()=>{
 const expected=[0,1,2,3,4,3,2,1];
 for(let i=0;i<8;i++){
  const frame=getFacingSprite(i);
  assert.equal(frame.frame,expected[i]);
  assert.equal(frame.flipX,i>=5);
 }
});

test("player moves at the same world speed in all eight directions",()=>{
 const directions=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
 const distances=[];
 for(const [sx,sy] of directions){
  const input=screenToWorldMovement(sx,sy),player=new Player(16,16);
  player.update(input.x,input.y,1,flatIsland,emptyGrid(),[]);
  distances.push(Math.hypot(player.x-16,player.y-16));
  assert.ok(Math.abs(player.velocityX**2+player.velocityY**2- player.speed**2)<1e-8);
 }
 for(const distance of distances)assert.ok(Math.abs(distance-distances[0])<1e-8);
});

test("player preserves facing on release and clears movement velocity",()=>{
 const player=new Player(16,16),grid=emptyGrid();
 const input=screenToWorldMovement(1,0);
 player.update(input.x,input.y,1,flatIsland,grid,[]);
 assert.equal(player.facingDirection,"right");
 player.update(0,0,1,flatIsland,grid,[]);
 assert.equal(player.moving,false);
 assert.equal(player.velocityX,0);
 assert.equal(player.velocityY,0);
 assert.equal(player.facingDirection,"right");
});
