import test from "node:test";
import assert from "node:assert/strict";
import { SpatialGrid } from "../src/archipelago/engine/spatialGrid.js";

test("spatial grid isolates entities that share coordinates on different floors",()=>{
  const grid=new SpatialGrid({cellSize:4});
  const ground={x:2,y:2,floorLevel:0};
  const first={x:2,y:2,floorLevel:1};
  const second={x:2,y:2,floorLevel:2};
  grid.insert(ground);grid.insert(first);grid.insert(second);
  assert.equal(grid.count,3);
  assert.deepEqual(grid.queryNeighborhood(2,2,[],0),[ground]);
  assert.deepEqual(grid.queryNeighborhood(2,2,[],1),[first]);
  assert.deepEqual(grid.queryNeighborhood(2,2,[],2),[second]);
  assert.equal(grid.getLevel(0).size,1);
  assert.equal(grid.getLevel(1).size,1);
  assert.equal(grid.getLevel(2).size,1);
});

test("spatial grid moves an entity between floors without duplicating it",()=>{
  const grid=new SpatialGrid({cellSize:4});
  const entity={x:2,y:2,floorLevel:0};
  grid.insert(entity);
  entity.floorLevel=1;
  assert.equal(grid.update(entity),true);
  assert.equal(grid.count,1);
  assert.deepEqual(grid.queryNeighborhood(2,2,[],0),[]);
  assert.deepEqual(grid.queryNeighborhood(2,2,[],1),[entity]);
  assert.equal(grid.remove(entity),true);
  assert.equal(grid.count,0);
});

test("spatial grid keeps legacy floor-zero queries and caller-owned output buffers",()=>{
  const grid=new SpatialGrid({cellSize:4});
  const a={x:1,y:1},b={x:2,y:2,floorLevel:1};
  grid.insert(a);grid.insert(b);
  const out=[{stale:true}];
  assert.equal(grid.queryNeighborhood(1,1,out),out);
  assert.deepEqual(out,[a]);
  assert.deepEqual(grid.queryNeighborhood(1,1,1,[]),[b]);
});
