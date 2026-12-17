import test from "node:test";
import assert from "node:assert/strict";
import { canAnimalSee, canAnimalHear, canAnimalSmell, getAnimalFacingVector, hasAnimalLineOfSight, getAnimalPerception } from "../src/archipelago/systems/AnimalPerceptionSystem.js";
import { AiSystem } from "../src/archipelago/systems/AiSystem.js";
import { getFacingIndexFromWorldVector } from "../src/archipelago/entities/playerMovement.js";
import { SpatialGrid } from "../src/archipelago/engine/spatialGrid.js";

test("animal facing follows isometric screen directions",()=>{
  const facing=getAnimalFacingVector({facingIndex:2});
  assert.ok(facing.x>0&&facing.y<0);
  assert.ok(Math.abs(Math.hypot(facing.x,facing.y)-1)<1e-9);
});
test("animal sight uses a forward cone and finite range",()=>{
  const observer={x:4.5,y:4.5,floorLevel:0,facingIndex:2,senses:{visionRange:8,visionHalfAngle:Math.PI/4}};
  assert.equal(canAnimalSee(observer,{x:6.5,y:2.5,floorLevel:0}),true);
  assert.equal(canAnimalSee(observer,{x:2.5,y:6.5,floorLevel:0}),false);
  assert.equal(canAnimalSee(observer,{x:20,y:4.5,floorLevel:0}),false);
});
test("walls and closed doors block sight while windows and open doors do not",()=>{
  const observer={x:.5,y:1.5,floorLevel:0},target={x:2.5,y:1.5,floorLevel:0};
  const building=(type,extra={})=>({walls:type==="wall"?[{type,gx:1,gy:1,floorLevel:0,orientation:"E",...extra}]:[],windows:type==="window"?[{type,gx:1,gy:1,floorLevel:0,orientation:"E",...extra}]:[],doors:type==="door"?[{type,gx:1,gy:1,floorLevel:0,orientation:"E",...extra}]:[]});
  assert.equal(hasAnimalLineOfSight(observer,target,{building:building("wall")}),false);
  assert.equal(hasAnimalLineOfSight(observer,target,{building:building("door",{isOpen:false})}),false);
  assert.equal(hasAnimalLineOfSight(observer,target,{building:building("door",{isOpen:true})}),true);
  assert.equal(hasAnimalLineOfSight(observer,target,{building:building("window")}),true);
});
test("hearing responds to movement noise and is attenuated by walls",()=>{
  const listener={x:.5,y:1.5,floorLevel:0,senses:{hearingRange:10}};
  const noise={x:4.5,y:1.5,floorLevel:0,intensity:1};
  assert.equal(canAnimalHear(listener,noise),true);
  assert.equal(canAnimalHear(listener,{...noise,intensity:0}),false);
  const wall={walls:[{type:"wall",gx:1,gy:1,floorLevel:0,orientation:"E"}],windows:[],doors:[]};
  assert.equal(canAnimalHear(listener,noise,{building:wall,range:5}),false);
});
test("smell depends on wind direction, not distance alone",()=>{
  const source={x:5,y:5,floorLevel:0},wind={x:1,y:0,strength:1};
  assert.equal(canAnimalSmell({x:9,y:5,floorLevel:0},source,wind,{range:8}),true);
  assert.equal(canAnimalSmell({x:1,y:5,floorLevel:0},source,wind,{range:8}),false);
});
test("perception keeps sight, hearing and smell as separate channels",()=>{
  const observer={x:4.5,y:4.5,floorLevel:0,facingIndex:2,senses:{visionRange:9,visionHalfAngle:Math.PI/2,hearingRange:10,smellRange:12}};
  const player={x:6.5,y:2.5,floorLevel:0,velocityX:2,velocityY:0};
  const p=getAnimalPerception(observer,player,{wind:{x:0,y:-1,strength:1}});
  assert.equal(p.sight,true);assert.equal(p.hearing,true);assert.equal(typeof p.smell,"boolean");assert.equal(p.detected,true);
});
test("Threat pursues and Shy flees when both see the player",()=>{
  const island={width:40,height:40,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid(),player={x:12.5,y:10.5,floorLevel:0,velocityX:0,velocityY:0};
  const threat=ai.createAgent({id:"wolf-test",type:"wolf",animalProfile:"threat",x:10.5,y:10.5,floorLevel:0,state:"patrol",senses:{visionRange:9,visionHalfAngle:Math.PI/2}});
  const shy=ai.createAgent({id:"deer-test",type:"deer",animalProfile:"shy",x:10.5,y:14.5,floorLevel:0,state:"patrol",senses:{visionRange:9,visionHalfAngle:Math.PI/2}});
  threat.facingIndex=getFacingIndexFromWorldVector(player.x-threat.x,player.y-threat.y);
  shy.facingIndex=getFacingIndexFromWorldVector(player.x-shy.x,player.y-shy.y);
  grid.insert(threat);grid.insert(shy);
  ai.update(1/60,{island,player,spatialGrid:grid});
  assert.equal(threat.state,"chase");assert.equal(shy.state,"flee");
  assert.ok(threat.perception.sight&&shy.perception.sight);
});
