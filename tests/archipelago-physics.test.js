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
