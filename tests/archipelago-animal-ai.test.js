import test from "node:test";
import assert from "node:assert/strict";
import { canAnimalSee, canAnimalHear, canAnimalSmell, getAnimalFacingVector, hasAnimalLineOfSight, getAnimalPerception, getAnimalSightAssessment, getPlayerConcealment, getPlayerNoiseIntensity } from "../src/archipelago/systems/AnimalPerceptionSystem.js";
import { AiSystem, needsPathRefresh } from "../src/archipelago/systems/AiSystem.js";
import { getFacingIndexFromWorldVector } from "../src/archipelago/entities/playerMovement.js";
import { SpatialGrid } from "../src/archipelago/engine/spatialGrid.js";
import { findPath } from "../src/archipelago/systems/PathfindingSystem.js";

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
test("AI animal perception uses the Engine Lab wind override for downwind scent only",()=>{
  const island={width:20,height:20,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({
    id:"wolf-wind-override",type:"wolf",species:"wolf",animalProfile:"threat",
    x:8.5,y:5.5,floorLevel:0,senses:{visionRange:0,visionHalfAngle:Math.PI/2,hearingRange:0,smellRange:8}
  });
  const deer=ai.createAgent({
    id:"deer-wind-source",type:"deer",species:"deer",animalProfile:"shy",
    x:4.5,y:5.5,floorLevel:0,senses:{visionRange:0,hearingRange:0,smellRange:0}
  });
  wolf.facingX=-1;wolf.facingY=0;
  grid.insert(wolf);grid.insert(deer);
  ai.update(.1,{island,player:null,spatialGrid:grid,wind:{x:1,y:0,strength:1}});
  assert.equal(wolf.animalPerception?.smell,true);
  assert.equal(wolf.animalPerception?.sight,false);
  assert.equal(wolf.lastDetectionChannel,"čuch");
  ai.update(.1,{island,player:null,spatialGrid:grid,wind:{x:-1,y:0,strength:1}});
  assert.equal(wolf.animalPerception,null);
});

test("perception keeps sight, hearing and smell as separate channels",()=>{
  const observer={x:4.5,y:4.5,floorLevel:0,facingIndex:2,senses:{visionRange:9,visionHalfAngle:Math.PI/2,hearingRange:10,smellRange:12}};
  const player={x:6.5,y:2.5,floorLevel:0,velocityX:2,velocityY:0};
  const p=getAnimalPerception(observer,player,{wind:{x:0,y:-1,strength:1}});
  assert.equal(p.sight,true);assert.equal(p.hearing,true);assert.equal(typeof p.smell,"boolean");assert.equal(p.detected,true);
});

test("dense bushes provide real crouched concealment while the player remains audible",()=>{
  const wolf={x:4.5,y:5.5,floorLevel:0,facingX:1,facingY:0,senses:{visionRange:8,visionHalfAngle:Math.PI/2,hearingRange:500,smellRange:0}};
  const player={x:10.5,y:5.5,floorLevel:0,velocityX:1,velocityY:0,isCrouching:true};
  const cover=[{type:"bush",x:10.5,y:5.5,floorLevel:0,scale:1}];
  player.concealment=getPlayerConcealment(player,cover);
  const hidden=getAnimalPerception(wolf,player,{wind:{x:1,y:0,strength:1}});
  assert.ok(player.concealment>.8,"standing in the center of a dense bush should provide strong cover");
  assert.equal(hidden.sight,false);
  assert.equal(hidden.hearing,true,"foliage must not make the survivor silent");
  const standing=getPlayerConcealment({...player,isCrouching:false},cover);
  const sprinting=getPlayerConcealment({...player,isCrouching:false,isSprinting:true},cover);
  assert.ok(standing<player.concealment,"crouching should improve cover");
  assert.ok(sprinting<standing,"sprinting should expose the survivor");
  assert.ok(getPlayerConcealment(player,[{...cover[0],type:"fern"}])<player.concealment,
    "a fern should provide less cover than a dense bush");
  assert.equal(getPlayerConcealment(player,[]),0);
  assert.equal(getPlayerConcealment({...player,x:15},cover),0,"cover must not work from outside the bush");
});

test("wolf cannot visually acquire a crouched survivor hidden in a dense bush",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const bush={type:"bush",x:10.5,y:10.5,floorLevel:0,scale:1};
  const player={id:"player",type:"player",x:10.5,y:10.5,floorLevel:0,velocityX:0,velocityY:0,isCrouching:true,isSprinting:false};
  player.concealment=getPlayerConcealment(player,[bush]);
  const wolf=ai.createAgent({id:"wolf-bush-occlusion",type:"wolf",species:"wolf",animalProfile:"threat",
    x:16.5,y:11,floorLevel:0,state:"patrol",
    senses:{visionRange:12,visionHalfAngle:Math.PI*.49,hearingRange:0,smellRange:0}});
  const dx=player.x-wolf.x,dy=player.y-wolf.y,distance=Math.hypot(dx,dy);
  wolf.facingX=dx/distance;wolf.facingY=dy/distance;grid.insert(wolf);
  for(let i=0;i<5;i++)ai.update(.1,{island,player,spatialGrid:grid,wind:{x:1,y:0,strength:1},objects:[bush]});
  assert.equal(wolf.perception.sight,false,"a crouched survivor centered in dense cover must not be visually acquired");
  assert.equal(wolf.state,"patrol","the wolf must not enter CHASE while the survivor remains hidden");
  player.isCrouching=false;player.concealment=getPlayerConcealment(player,[bush]);
  for(let i=0;i<5;i++)ai.update(.1,{island,player,spatialGrid:grid,wind:{x:1,y:0,strength:1},objects:[bush]});
  assert.equal(wolf.perception.sight,true,"standing in the same bush must expose the survivor at the prepared test distance");
  assert.equal(wolf.state,"chase","the wolf should reacquire the standing survivor");
});

test("wolf hears a thrown rock when the player throws it from a crouched bush",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const bush={type:"bush",x:10.5,y:10.5,floorLevel:0,scale:1};
  const player={id:"player",type:"player",x:10.5,y:10.5,floorLevel:0,velocityX:0,velocityY:0,isCrouching:true,isSprinting:false};
  player.concealment=getPlayerConcealment(player,[bush]);
  const wolf=ai.createAgent({id:"wolf-rock-from-bush",type:"wolf",species:"wolf",animalProfile:"threat",
    x:16.5,y:11,floorLevel:0,state:"patrol",
    senses:{visionRange:12,visionHalfAngle:Math.PI*.49,hearingRange:18,smellRange:0}});
  const dx=player.x-wolf.x,dy=player.y-wolf.y,distance=Math.hypot(dx,dy);
  wolf.facingX=dx/distance;wolf.facingY=dy/distance;grid.insert(wolf);
  for(let i=0;i<3;i++)ai.update(.1,{island,player,spatialGrid:grid,wind:{x:1,y:0,strength:1},objects:[bush]});
  assert.equal(wolf.perception.sight,false,"the crouched player must remain hidden before throwing");
  assert.equal(wolf.perception.hearing,false,"the crouched idle player must not be heard");
  const rock={id:"rock-from-bush",kind:"rock",x:13.5,y:7.5,floorLevel:0,intensity:.95};
  ai.update(.1,{island,player,spatialGrid:grid,wind:{x:1,y:0,strength:1},objects:[bush],noiseEvents:[rock]});
  assert.equal(wolf.state,"search","the wolf must investigate the loud impact while the player remains hidden");
  assert.deepEqual(wolf.lastKnownTarget,{x:rock.x,y:rock.y,floorLevel:0});
  assert.equal(wolf.lastDetectionChannel,"návnada · zvuk");
});

test("wolf investigates a heard thrown-rock decoy once without replacing it with the player position",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-rock-decoy",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",senses:{visionRange:0,visionHalfAngle:Math.PI/2,hearingRange:10,smellRange:0}});
  const player={x:18.5,y:18.5,floorLevel:0,velocityX:0,velocityY:0};
  const rock={id:"rock-decoy-test",kind:"rock",x:8.5,y:5.5,floorLevel:0,intensity:.95};
  grid.insert(wolf);
  ai.update(.1,{island,player,spatialGrid:grid,noiseEvents:[rock]});
  assert.equal(wolf.state,"search");
  assert.deepEqual(wolf.lastKnownTarget,{x:rock.x,y:rock.y,floorLevel:0});
  assert.equal(wolf.lastDetectionChannel,"návnada · zvuk");
  const timer=wolf.searchTimer;
  ai.update(.1,{island,player,spatialGrid:grid,noiseEvents:[rock]});
  assert.equal(wolf.searchTimer,timer,"the same active sound must not restart the investigation timer");
});

test("failed animal routes respect the repath cooldown instead of searching every frame",()=>{
  const island={width:40,height:40,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-no-route",type:"wolf",species:"wolf",animalProfile:"threat",x:10.5,y:10.5,floorLevel:0,state:"patrol",senses:{visionRange:9,visionHalfAngle:Math.PI/2}});
  const player={x:12.5,y:10.5,floorLevel:0,velocityX:0,velocityY:0};
  wolf.facingIndex=getFacingIndexFromWorldVector(player.x-wolf.x,player.y-wolf.y);
  grid.insert(wolf);
  let attempts=0;
  ai.setTargetPath=()=>{attempts+=1;return false;};
  ai.update(1/60,{island,player,spatialGrid:grid});
  const firstAttempts=attempts;
  assert.ok(firstAttempts>0);
  assert.equal(wolf.path.length,0);
  ai.update(1/60,{island,player,spatialGrid:grid});
  assert.equal(attempts,firstAttempts);
  assert.equal(needsPathRefresh(wolf),false);
  ai.update(.81,{island,player,spatialGrid:grid});
  assert.ok(attempts>firstAttempts);
  assert.equal(needsPathRefresh({...wolf,path:[{x:1,y:1}],pathIndex:1,repathTimer:10}),true);
});

test("Threat chases and Shy warns before fleeing when both see the player",()=>{
  const island={width:40,height:40,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid(),player={x:12.5,y:10.5,floorLevel:0,velocityX:0,velocityY:0};
  const threat=ai.createAgent({id:"wolf-test",type:"wolf",animalProfile:"threat",x:10.5,y:10.5,floorLevel:0,state:"patrol",senses:{visionRange:9,visionHalfAngle:Math.PI/2}});
  const shy=ai.createAgent({id:"deer-test",type:"deer",animalProfile:"shy",x:10.5,y:14.5,floorLevel:0,state:"patrol",senses:{visionRange:9,visionHalfAngle:Math.PI/2}});
  threat.facingIndex=getFacingIndexFromWorldVector(player.x-threat.x,player.y-threat.y);
  shy.facingIndex=getFacingIndexFromWorldVector(player.x-shy.x,player.y-shy.y);
  grid.insert(threat);grid.insert(shy);
  ai.update(.3,{island,player,spatialGrid:grid});
  assert.equal(threat.state,"chase");assert.equal(shy.state,"alert");
  assert.ok(threat.perception.sight&&shy.perception.sight);
  ai.update(1,{island,player,spatialGrid:grid});
  assert.equal(shy.state,"flee");
});


test("animal pathfinding routes around solid obstacles instead of crossing them",()=>{
  const island={width:12,height:12,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const grid=new SpatialGrid();
  const obstacle={id:"tree-blocker",x:4.5,y:4.5,floorLevel:0,solid:true,collisionShape:"circle",collisionRadius:.42};
  grid.insert(obstacle);
  const result=findPath({
    island,spatialGrid:grid,
    start:{x:2.5,y:4.5,floorLevel:0},
    goal:{x:6.5,y:4.5,floorLevel:0}
  });
  assert.equal(result.found,true);
  assert.ok(result.path.every(point=>!(Math.floor(point.x)===4&&Math.floor(point.y)===4)));
});

test("animal pursuit chooses a reachable tile beside the player",()=>{
  const island={width:20,height:20,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const player={x:8.5,y:8.5,floorLevel:0,solid:true,collisionShape:"circle",collisionRadius:.25};
  const wolf=ai.createAgent({id:"wolf-approach-test",type:"wolf",animalProfile:"threat",x:3.5,y:8.5,floorLevel:0});
  grid.insert(player);grid.insert(wolf);
  const found=ai.setTargetPath(wolf,player,{island,spatialGrid:grid,approach:true});
  assert.equal(found,true);
  const last=wolf.path.at(-1);
  assert.ok(Math.hypot(last.x-player.x,last.y-player.y)>=0.9);
  assert.ok(wolf.path.every(point=>!(Math.floor(point.x)===8&&Math.floor(point.y)===8)));
});

test("Threat investigation expires even while the player remains detectable by scent",()=>{
  const island={width:20,height:20,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({
    id:"wolf-investigate-timeout",type:"wolf",animalProfile:"threat",
    x:4.5,y:4.5,floorLevel:0,state:"investigate",
    senses:{visionRange:0,hearingRange:0,smellRange:30}
  });
  wolf.investigateTimer=.12;
  wolf.lastKnownTarget={x:5.5,y:4.5,floorLevel:0};
  const player={x:5.5,y:4.5,floorLevel:0,velocityX:0,velocityY:0};
  grid.insert(wolf);
  ai.update(.2,{island,player,spatialGrid:grid});
  assert.equal(wolf.state,"patrol");
  assert.equal(wolf.investigateTimer,0);
  assert.equal(wolf.ignoreTrailTimer,4);
  ai.update(.2,{island,player,spatialGrid:grid});
  assert.equal(wolf.state,"patrol");
});


import { AnimalTrailSystem } from "../src/archipelago/systems/AnimalTrailSystem.js";

test("animal trail system leaves species-specific tracks after movement",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.5,lifetimeSeconds:20});
  const deer={id:"deer-1",species:"deer",animalProfile:"shy",x:2,y:2,floorLevel:0,elevation:0,facingIndex:2};
  trails.update(1,[deer]);
  deer.x=3.2;
  trails.update(1,[deer]);
  assert.ok(trails.tracks.length>=2);
  assert.ok(trails.tracks.every(mark=>mark.species==="deer"));
  const wolf={id:"wolf-1",species:"wolf",animalProfile:"threat",x:5,y:5,floorLevel:0,facingIndex:4};
  trails.update(1,[deer,wolf]);
  wolf.y=6.2;
  trails.update(1,[deer,wolf]);
  assert.ok(trails.tracks.some(mark=>mark.species==="wolf"));
});

test("wolf can follow a downwind deer trail toward its newer prints",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.5,lifetimeSeconds:30});
  const deer={id:"deer-track",species:"deer",animalProfile:"shy",x:2,y:4,floorLevel:0,facingIndex:2};
  trails.update(1,[deer]);
  deer.x=3.2;
  trails.update(1,[deer]);
  const wolf={x:2.7,y:4,floorLevel:0};
  const target=trails.findNextTrack(wolf,"deer",8,{x:1,y:0,strength:1});
  assert.ok(target);
  assert.ok(target.x>wolf.x);
  assert.equal(target.species,"deer");
});

test("animal trail clear resets prints, source cursors and movement history",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.4});
  const deer={id:"deer-clear",species:"deer",animalProfile:"shy",x:1,y:1,floorLevel:0};
  trails.update(1,[deer]);deer.x=2;trails.update(1,[deer]);
  assert.ok(trails.tracks.length>0);
  trails.clear();
  assert.equal(trails.tracks.length,0);
  assert.equal(trails.sources.size,0);
  assert.equal(trails.lastPositions.size,0);
  assert.equal(trails.elapsed,0);
});

test("animal tracks use an 18-second default lifetime and begin fading before expiry",()=>{
  const trails=new AnimalTrailSystem();
  const deer={id:"deer-default-fade",species:"deer",animalProfile:"shy",x:1,y:1,floorLevel:0};
  trails.update(1,[deer]);deer.x=2;trails.update(1,[deer]);
  const mark=trails.tracks[0];
  assert.equal(trails.lifetimeSeconds,18);
  assert.equal(trails.fadeStartRatio,.45);
  trails.update(8.5,[]);
  assert.ok(trails.getAlpha(mark)<1,"footprints should visibly fade before their 18-second expiry");
  trails.update(10,[]);
  assert.equal(trails.tracks.length,0,"all footprints should be removed after 18 seconds");
});

test("animal tracks fade and are removed after the configurable lifetime",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.4,lifetimeSeconds:10,fadeStartRatio:.5});
  const deer={id:"deer-fade",species:"deer",animalProfile:"shy",x:1,y:1,floorLevel:0};
  trails.update(1,[deer]);deer.x=2;trails.update(1,[deer]);
  const mark=trails.tracks[0];
  assert.ok(trails.getAlpha(mark)>0);
  trails.update(11,[]);
  assert.equal(trails.tracks.length,0);
});


test("wolf detects and prioritizes a visible deer over the player after its reaction delay",()=>{
  const island={width:40,height:40,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-hunt",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",senses:{visionRange:12,visionHalfAngle:Math.PI*.5,hearingRange:12,smellRange:15}});
  const deer=ai.createAgent({id:"deer-prey",type:"deer",species:"deer",animalProfile:"shy",x:8.5,y:5.5,floorLevel:0,state:"patrol"});
  wolf.facingIndex=getFacingIndexFromWorldVector(deer.x-wolf.x,deer.y-wolf.y);
  const player={x:5.5,y:12.5,floorLevel:0,velocityX:0,velocityY:0};
  grid.insert(wolf);grid.insert(deer);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.1,{island,player,spatialGrid:grid});
  assert.equal(wolf.state,"patrol");
  assert.ok(wolf.reactionTimer>0);
  ai.update(.2,{island,player,spatialGrid:grid});
  assert.equal(wolf.state,"chase");
  assert.equal(wolf.targetEntity,deer);
  assert.equal(wolf.animalPerception.sight,true);
});

test("deer detects a visible wolf, holds ALERT, then flees",()=>{
  const island={width:40,height:40,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const deer=ai.createAgent({id:"deer-flee",type:"deer",species:"deer",animalProfile:"shy",x:8.5,y:5.5,floorLevel:0,state:"patrol",senses:{visionRange:12,visionHalfAngle:Math.PI*.5,hearingRange:12,smellRange:15}});
  const wolf=ai.createAgent({id:"wolf-threat",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol"});
  deer.facingIndex=getFacingIndexFromWorldVector(wolf.x-deer.x,wolf.y-deer.y);
  grid.insert(deer);grid.insert(wolf);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:agent.x+1,y:agent.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.1,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"patrol");
  assert.ok(deer.reactionTimer>0);
  ai.update(.12,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"alert");
  assert.equal(deer.velocityX,0);
  assert.equal(deer.targetEntity,wolf);
  ai.update(1.0,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"flee");
  assert.equal(deer.animalPerception.sight,true);
});


test("animal footfalls alternate left and right around the real movement direction",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.5,lifetimeSeconds:30});
  const deer={id:"deer-gait",species:"deer",animalProfile:"shy",x:2,y:2,floorLevel:0};
  trails.update(1,[deer]);
  deer.x=4.2;
  trails.update(1,[deer]);
  const marks=trails.tracks.filter(mark=>mark.sourceId===deer.id);
  assert.ok(marks.length>=4);
  assert.notEqual(marks[0].side,marks[1].side);
  assert.notEqual(marks[1].side,marks[2].side);
  assert.ok(marks.every(mark=>mark.facingX>.99&&Math.abs(mark.facingY)<1e-9));
  assert.ok(marks.some(mark=>mark.y>2));
  assert.ok(marks.some(mark=>mark.y<2));
});

test("large animal movement records every crossed footfall interval",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.4,lifetimeSeconds:30});
  const wolf={id:"wolf-long-step",species:"wolf",animalProfile:"threat",x:1,y:1,floorLevel:0};
  trails.update(1,[wolf]);
  wolf.x=4.25;
  trails.update(1,[wolf]);
  const marks=trails.tracks.filter(mark=>mark.sourceId===wolf.id);
  assert.equal(marks.length,8);
  assert.deepEqual(marks.map(mark=>mark.stepIndex),[0,1,2,3,4,5,6,7]);
});


test("animal sight trace identifies the exact wall or door blocking the target",()=>{
  const observer={x:.5,y:1.5,floorLevel:0,facingIndex:2,senses:{visionRange:8,visionHalfAngle:Math.PI/2}};
  const target={x:2.5,y:1.5,floorLevel:0};
  const wall={walls:[{id:"north-wall-7",label:"Severná stena",type:"wall",gx:1,gy:1,floorLevel:0,orientation:"E"}],windows:[],doors:[]};
  const blocked=getAnimalSightAssessment(observer,target,{building:wall});
  assert.equal(blocked.visible,false);assert.equal(blocked.reason,"blocked");
  assert.equal(blocked.blocker?.type,"wall");assert.equal(blocked.blocker?.id,"north-wall-7");
  assert.equal(blocked.blocker?.direction,"E");
});
test("animal sight assessment reports cone and wall occlusion separately",()=>{
  const observer={x:.5,y:1.5,floorLevel:0,facingIndex:2,senses:{visionRange:8,visionHalfAngle:Math.PI/4}};
  const target={x:2.5,y:1.5,floorLevel:0};
  const clear=getAnimalSightAssessment(observer,target);
  assert.equal(clear.visible,true);assert.equal(clear.inCone,true);assert.equal(clear.lineOfSight,true);
  const building={walls:[{type:"wall",gx:1,gy:1,floorLevel:0,orientation:"E"}],windows:[],doors:[]};
  const blocked=getAnimalSightAssessment(observer,target,{building});
  assert.equal(blocked.visible,false);assert.equal(blocked.inCone,true);assert.equal(blocked.lineOfSight,false);assert.equal(blocked.reason,"blocked");
});

test("wolf can pick up a nearby deer track even when the wind is against it",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.5,lifetimeSeconds:30});
  const deer={id:"deer-upwind-track",species:"deer",animalProfile:"shy",x:2,y:4,floorLevel:0};
  trails.update(1,[deer]);deer.x=4.2;trails.update(1,[deer]);
  const target=trails.findNextTrack({x:4.5,y:4,floorLevel:0},"deer",8,{x:-1,y:0,strength:1});
  assert.ok(target);assert.ok(target.downwindDot<0);
});

test("wolf trail scans are throttled instead of scanning every simulation frame",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),wolf=ai.createAgent({id:"wolf-trail-throttle",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol"});
  let scans=0;
  const trailSystem={findNextTrack:()=>{scans+=1;return null;}};
  ai.update(1/60,{island,player:null,trailSystem});
  assert.equal(scans,2,"each throttled scan checks deer and player trails");
  ai.update(1/60,{island,player:null,trailSystem});
  ai.update(1/60,{island,player:null,trailSystem});
  assert.equal(scans,2);
  ai.update(.2,{island,player:null,trailSystem});
  assert.equal(scans,4);
});

test("wolf follows deer tracks while the player-trail cooldown is active",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),wolf=ai.createAgent({id:"wolf-track-cooldown",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol"});
  const grid=new SpatialGrid();grid.insert(wolf);
  wolf.ignoreTrailTimer=4;
  const trailSystem={findNextTrack:(observer,species)=>species==="deer"?({x:8.5,y:5.5,floorLevel:0,sourceId:"deer-source",markId:4,distance:2,age:1,downwindDot:-.2,remainingMarks:3}):null};
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.3,{island,player:null,trailSystem,spatialGrid:grid});
  assert.equal(wolf.state,"track");assert.equal(wolf.trackSourceId,"deer-source");assert.ok(wolf.ignoreTrailTimer>0);
});

test("wolf continues to the next print when it is less than one tile away",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),wolf=ai.createAgent({id:"wolf-track-close",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"track"});
  const grid=new SpatialGrid();grid.insert(wolf);
  wolf.trackSourceId="deer-source";let pathCalls=0;
  ai.setTargetPath=(agent,target)=>{pathCalls++;agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  const trailSystem={findNextTrack:(observer,species)=>species==="deer"?({x:6.5,y:5.5,floorLevel:0,sourceId:"deer-source",markId:5,distance:.8,age:.5,downwindDot:.5,remainingMarks:2}):null};
  ai.update(1/60,{island,player:null,trailSystem,spatialGrid:grid});
  assert.equal(wolf.state,"track");assert.equal(pathCalls,1);
});


test("wolf tracking advances after reaching a deer footprint instead of selecting it forever",()=>{
  const trails=new AnimalTrailSystem({lifetimeSeconds:30});
  const marks=[1,2,3,4].map((x,index)=>({
    id:index+1,sourceId:"deer-chain",species:"deer",x,y:0,
    floorLevel:0,createdAt:0,facingX:1,facingY:0
  }));
  trails.tracks.push(...marks);
  trails.sources.set("deer-chain",marks);
  const wolf={x:2,y:0,floorLevel:0};
  const first=trails.findNextTrack(wolf,"deer",8,null);
  assert.equal(first.x,3);
  assert.equal(first.markId,3);
  wolf.x=3;
  const second=trails.findNextTrack(wolf,"deer",8,null);
  assert.equal(second.x,4);
  assert.equal(second.markId,4);
});

test("wolf walks directly to the selected footprint instead of stopping on an adjacent tile",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-track-direct",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"track"});
  grid.insert(wolf);
  wolf.trackScanTimer=1;
  wolf.trackLostTimer=2;
  wolf.lastKnownTarget={x:8.5,y:5.5,floorLevel:0};
  let approachValue=null;
  ai.setTargetPath=(agent,target,context)=>{approachValue=context.approach;agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(1/60,{island,player:null,spatialGrid:grid});
  assert.equal(approachValue,true);
  assert.equal(wolf.path.at(-1).x,8.5);
});


test("wolf reaction delay does not restart while it continuously follows a deer scent",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({
    id:"wolf-steady-track",type:"wolf",species:"wolf",animalProfile:"threat",
    x:5.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:0,hearingRange:100,smellRange:0}
  });
  const deer=ai.createAgent({
    id:"deer-audible-track",type:"deer",species:"deer",animalProfile:"shy",
    x:8.5,y:5.5,floorLevel:0,state:"patrol"
  });
  deer.velocityX=2;
  grid.insert(wolf);grid.insert(deer);
  const trailSystem={findNextTrack:()=>({
    x:7.5,y:5.5,floorLevel:0,sourceId:deer.id,markId:12,
    distance:2,age:.2,downwindDot:0,remainingMarks:4
  })};
  const context={island,building:null,spatialGrid:grid,player:null,trailSystem,agents:[wolf,deer]};
  ai._updateAnimalBehavior(wolf,.1,context);
  assert.ok(Math.abs(wolf.reactionTimer-.18)<1e-9);
  ai._updateAnimalBehavior(wolf,.1,context);
  assert.ok(Math.abs(wolf.reactionTimer-.08)<1e-9);
  ai._updateAnimalBehavior(wolf,.1,context);
  assert.equal(wolf.state,"track");
  assert.equal(wolf.trackSourceId,deer.id);
  assert.equal(wolf.trackMarkId,12);
});


test("wolf can pathfind to a reachable cell when the deer occupies the footprint tile",()=>{
  const island={width:24,height:24,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const grid=new SpatialGrid(),ai=new AiSystem();
  const wolf=ai.createAgent({id:"wolf-around-deer",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0});
  const deer={id:"deer-on-print",x:8.5,y:5.5,floorLevel:0,solid:true,collisionShape:"circle",collisionRadius:.22};
  grid.insert(wolf);grid.insert(deer);
  const found=ai.setTargetPath(wolf,{x:8.5,y:5.5,floorLevel:0},{island,spatialGrid:grid,approach:true});
  assert.equal(found,true);
  const endpoint=wolf.path.at(-1);
  assert.ok(Math.hypot(endpoint.x-deer.x,endpoint.y-deer.y)>=0.9);
  assert.ok(wolf.path.length>0);
});

test("wolf advances its scent cursor only after walking to a reachable waypoint",()=>{
  const island={width:24,height:24,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({
    id:"wolf-cursor-walk",type:"wolf",species:"wolf",animalProfile:"threat",
    x:5.5,y:5.5,floorLevel:0,state:"patrol",speed:2,
    senses:{visionRange:0,hearingRange:0,smellRange:0}
  });
  const deer={id:"deer-cursor-source",type:"deer",species:"deer",animalProfile:"shy",
    x:8.5,y:5.5,floorLevel:0,solid:true,collisionShape:"circle",collisionRadius:.22};
  grid.insert(wolf);grid.insert(deer);
  const calls=[];
  const trailSystem={
    findNextTrack(observer,species,range,wind,progress){
      if(species!=="deer")return null;
      calls.push(progress?.afterMarkId??null);
      if(progress?.afterMarkId==null) return {x:8.5,y:5.5,floorLevel:0,sourceId:deer.id,markId:10,distance:3,age:.2,remainingMarks:2};
      if(progress.afterMarkId===10) return {x:11.5,y:5.5,floorLevel:0,sourceId:deer.id,markId:11,distance:3,age:.1,remainingMarks:1};
      return null;
    }
  };
  for(let i=0;i<35;i++) ai.update(.05,{island,player:null,spatialGrid:grid,trailSystem});
  assert.ok(wolf.x>7.1,`wolf did not reach free waypoint: x=${wolf.x.toFixed(2)}, y=${wolf.y.toFixed(2)}, state=${wolf.state}, track=${wolf.trackMarkId}, progress=${wolf.trackProgressMarkId}, path=${wolf.pathIndex}/${wolf.path.length}`);
  assert.equal(wolf.trackProgressMarkId,10);
  assert.ok(calls.includes(10),"after reaching the first print, query must request the next newer print");
  assert.equal(wolf.trackMarkId,11);
  assert.ok(wolf.path.length>0,"wolf should already be walking toward the next print");
});


test("player leaves deer-style footprints with crouch-specific strength and lifetime",()=>{
  const trails=new AnimalTrailSystem({stepDistance:.5,lifetimeSeconds:30});
  const player={id:"player",type:"player",trackSource:true,x:2,y:3,floorLevel:0,trackStrength:.2,trackLifetimeSeconds:5,trackStepDistance:.5};
  trails.update(.1,[player]);player.x=3.4;trails.update(.1,[player]);
  assert.ok(trails.tracks.length>0);
  assert.ok(trails.tracks.every(mark=>mark.species==="player"));
  assert.ok(trails.tracks.every(mark=>mark.strength===.2&&mark.lifetimeSeconds===5));
  assert.ok(trails.getAlpha(trails.tracks[0])<=.2);
  trails.update(5,[]);
  assert.equal(trails.tracks.length,0);
});

test("player footstep noise is loud when sprinting, small when walking and nearly silent when crouched",()=>{
  const player={type:"player",velocityX:4.2,velocityY:0,isCrouching:false,isSprinting:false};
  const walking=getPlayerNoiseIntensity(player);
  player.isSprinting=true;
  const sprinting=getPlayerNoiseIntensity(player);
  player.isCrouching=true;player.isSprinting=false;
  const crouching=getPlayerNoiseIntensity(player);
  assert.equal(walking,.28);
  assert.equal(sprinting,.95);
  assert.equal(crouching,.015);
  assert.ok(sprinting>walking*3);
  assert.ok(crouching<walking*.1);
});

test("wolves hear sprinting farther than walking and crouching suppresses footsteps",()=>{
  const wolf={x:0,y:0,floorLevel:0,senses:{hearingRange:10,visionRange:0,smellRange:0}};
  const player={id:"player",type:"player",x:5,y:0,floorLevel:0,velocityX:4.2,velocityY:0,isCrouching:false,isSprinting:false};
  assert.equal(getAnimalPerception(wolf,player,{wind:{x:1,y:0,strength:1}}).hearing,false);
  player.isSprinting=true;
  assert.equal(getAnimalPerception(wolf,player,{wind:{x:1,y:0,strength:1}}).hearing,true);
  player.isCrouching=true;player.isSprinting=false;
  assert.equal(getAnimalPerception(wolf,player,{wind:{x:1,y:0,strength:1}}).hearing,false);
});

test("wolf follows fresh player footprints after losing direct sight",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const trails=new AnimalTrailSystem({stepDistance:.4,lifetimeSeconds:30});
  const player={id:"player",type:"player",trackSource:true,x:2,y:5,floorLevel:0,velocityX:0,velocityY:0,scentStrength:.5};
  trails.update(.1,[player]);player.x=5;trails.update(.1,[player]);
  assert.ok(trails.tracks.some(mark=>mark.species==="player"));
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-player-trail",type:"wolf",species:"wolf",animalProfile:"threat",x:3.5,y:5,floorLevel:0,senses:{visionRange:0,hearingRange:0,smellRange:10}});
  grid.insert(wolf);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.1,{island,player,spatialGrid:grid,trailSystem:trails,wind:{x:1,y:0,strength:1}});
  assert.equal(wolf.state,"track");
  assert.equal(wolf.trackSourceId,"player");
  assert.ok(wolf.lastKnownTarget);
  assert.equal(wolf.animalTrackDebug.playerTrackFound,true);
});


test("bleeding increases the range at which a wolf can smell the player",()=>{
  const wolf={x:0,y:0,floorLevel:0,species:"wolf",senses:{visionRange:0,hearingRange:0,smellRange:10}};
  const player={type:"player",x:13,y:0,floorLevel:0,velocityX:0,velocityY:0,isCrouching:false,bleeding:false};
  const wind={x:-1,y:0,strength:1};
  assert.equal(getAnimalPerception(wolf,player,{wind}).smell,false);
  player.bleeding=true;
  assert.equal(getAnimalPerception(wolf,player,{wind}).smell,true);
  const deer={...wolf,species:"deer"};
  assert.equal(getAnimalPerception(deer,player,{wind}).smell,false,"blood scent range bonus belongs to wolves");
});

test("deer freezes in ALERT for one second before switching to FLEE",()=>{
  const island={width:40,height:40,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const deer=ai.createAgent({id:"deer-alert-delay",type:"deer",species:"deer",animalProfile:"shy",x:8.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:12,visionHalfAngle:Math.PI/2,hearingRange:0,smellRange:0}});
  const wolf=ai.createAgent({id:"wolf-alert-delay",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:0,hearingRange:0,smellRange:0}});
  deer.facingIndex=getFacingIndexFromWorldVector(wolf.x-deer.x,wolf.y-deer.y);
  grid.insert(deer);grid.insert(wolf);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:agent.x+2,y:agent.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.1,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"patrol","short sensory reaction still runs first");
  ai.update(.1,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"alert");
  assert.equal(deer.velocityX,0);
  assert.equal(deer.velocityY,0);
  assert.ok(deer.alertTimer>.8&&deer.alertTimer<=1);
  ai.update(.6,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"alert","deer must hold its raised-head warning pose");
  ai.update(.45,{island,player:null,spatialGrid:grid});
  assert.equal(deer.state,"flee","flight begins only after the alert pause");
});

test("a nearby deer inherits another deer's alert and then its flee signal",()=>{
  const island={width:40,height:40,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const leader=ai.createAgent({id:"deer-herd-leader",type:"deer",species:"deer",animalProfile:"shy",x:8.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:4,visionHalfAngle:Math.PI/2,hearingRange:0,smellRange:0}});
  const follower=ai.createAgent({id:"deer-herd-follower",type:"deer",species:"deer",animalProfile:"shy",x:12.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:1,visionHalfAngle:Math.PI/2,hearingRange:0,smellRange:0}});
  const wolf=ai.createAgent({id:"wolf-herd-threat",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:0,hearingRange:0,smellRange:0}});
  leader.facingIndex=getFacingIndexFromWorldVector(wolf.x-leader.x,wolf.y-leader.y);
  grid.insert(leader);grid.insert(follower);grid.insert(wolf);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:agent.x+2,y:agent.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.3,{island,player:null,spatialGrid:grid});
  assert.equal(leader.state,"alert");
  assert.equal(follower.state,"alert","the nearby herd member should copy the alarm");
  ai.update(1.05,{island,player:null,spatialGrid:grid});
  assert.equal(leader.state,"flee");
  assert.equal(follower.state,"flee","the nearby herd member should copy the flight response");
  assert.ok(follower.path.length>0,"the follower should choose its own escape route");
});

test("herd alert sharing only resets the warning timer on an actual state transition",()=>{
  const island={width:20,height:20,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem();
  const source=ai.createAgent({id:"deer-alert-source",type:"deer",species:"deer",animalProfile:"shy",x:4,y:4,state:"alert"});
  const member=ai.createAgent({id:"deer-alert-member",type:"deer",species:"deer",animalProfile:"shy",x:5,y:4,state:"alert"});
  const firstThreat={id:"wolf-first",x:3,y:4,floorLevel:0};
  const newThreat={id:"wolf-second",x:3,y:5,floorLevel:0};
  source.targetEntity=firstThreat;
  member.targetEntity=firstThreat;
  source.alertTimer=.04;
  member.alertTimer=.015;
  ai._shareGroupState(source,[source,member],{island});
  assert.equal(member.alertTimer,.015,"an unchanged ALERT state must keep counting down instead of being refreshed");

  source.targetEntity=newThreat;
  source.alertTimer=.03;
  ai._shareGroupState(source,[source,member],{island});
  assert.equal(member.targetEntity,newThreat,"a changed threat target should still be shared");
  assert.equal(member.alertTimer,.015,"changing the target must not restart the ALERT timer");

  ai.setTargetPath=(agent,target)=>{agent.path=[{x:agent.x+1,y:agent.y,floorLevel:0}];agent.pathIndex=0;return true;};
  source.state="flee";
  source.alertTimer=2.5;
  ai._shareGroupState(source,[source,member],{island});
  assert.equal(member.state,"flee");
  assert.equal(member.alertTimer,2.5,"a genuine state transition must copy the new flee duration");
  assert.ok(member.path.length>0,"the herd member should receive its own escape route");
});

test("wolf prefers fresh deer tracks over player tracks when both are available",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-prey-priority",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:0,hearingRange:0,smellRange:0}});
  grid.insert(wolf);
  const trails={findNextTrack:(_observer,species)=>species==="deer"
    ?{x:8.5,y:5.5,floorLevel:0,sourceId:"deer-fresh-source",markId:20,distance:3,age:.1,remainingMarks:2}
    :{x:4.5,y:8.5,floorLevel:0,sourceId:"player",markId:21,distance:3,age:.1,remainingMarks:2}};
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.1,{island,player:null,spatialGrid:grid,trailSystem:trails});
  assert.equal(wolf.state,"track");
  assert.equal(wolf.trackSourceId,"deer-fresh-source");
  assert.equal(wolf.trackMarkId,20);
});

test("visited deer footprints are skipped and the scent cursor only advances to newer prints",()=>{
  const trails=new AnimalTrailSystem({lifetimeSeconds:30});
  const marks=[
    {id:1,sourceId:"deer-visited",species:"deer",x:1,y:0,floorLevel:0,createdAt:1},
    {id:2,sourceId:"deer-visited",species:"deer",x:2,y:0,floorLevel:0,createdAt:2},
    {id:3,sourceId:"deer-visited",species:"deer",x:3,y:0,floorLevel:0,createdAt:3}
  ];
  trails.elapsed=3;
  trails.tracks.push(...marks);
  trails.sources.set("deer-visited",marks);
  const next=trails.findNextTrack({x:2,y:0,floorLevel:0},"deer",8,null,
    {sourceId:"deer-visited",afterMarkId:1,visitedTracks:new Set([1,2])});
  assert.equal(next.markId,3);
  assert.equal(next.createdAt,undefined,"track results expose age, not internal timestamps");
});

test("wolf avoids the campfire glow and circles outside its light",()=>{
  const island={width:24,height:24,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-fire-fear",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:12,visionHalfAngle:Math.PI/2,hearingRange:0,smellRange:0}});
  const player={x:8.5,y:5.5,floorLevel:0,velocityX:0,velocityY:0};
  wolf.facingIndex=getFacingIndexFromWorldVector(player.x-wolf.x,player.y-wolf.y);
  grid.insert(wolf);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  const fire={id:"campfire-test",type:"campfire",x:6.5,y:5.5,floorLevel:0};
  ai.update(.1,{island,player,spatialGrid:grid,objects:[fire]});
  assert.equal(wolf.state,"avoid_fire");
  assert.equal(wolf.fireTarget.id,"campfire-test");
  assert.ok(wolf.path.length>0,"wolf should move around the light's perimeter, not through the fire");
});

test("wolf remembers its last known position and searches before returning to patrol",()=>{
  const island={width:30,height:30,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-last-known-search",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"chase",
    senses:{visionRange:1,hearingRange:0,smellRange:0}});
  wolf.lastSeenTimer=.1;
  wolf.lastKnownTarget={x:8.5,y:5.5,floorLevel:0};
  wolf.lastKnownPos={...wolf.lastKnownTarget};
  const player={x:20.5,y:20.5,floorLevel:0,velocityX:0,velocityY:0};
  grid.insert(wolf);
  ai.update(.2,{island,player,spatialGrid:grid});
  assert.equal(wolf.state,"search");
  assert.deepEqual(wolf.lastKnownPos,{x:8.5,y:5.5,floorLevel:0});
  assert.ok(wolf.searchTimer>2.5);
  wolf.x=8.5;wolf.y=5.5;
  ai.update(.5,{island,player:null,spatialGrid:grid});
  assert.equal(wolf.state,"search");
  assert.ok(wolf.searchTimer>1.5&&wolf.searchTimer<2.2);
  ai.update(2.2,{island,player:null,spatialGrid:grid});
  assert.equal(wolf.state,"patrol");
});

test("a wolf whose chase stamina is exhausted slows down and switches to search",()=>{
  const island={width:24,height:24,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const wolf=ai.createAgent({id:"wolf-out-of-breath",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"chase"});
  wolf.chaseStamina=.5;
  wolf.targetEntity={id:"deer-tired-target",x:9.5,y:5.5,floorLevel:0};
  grid.insert(wolf);
  ai.update(.1,{island,player:null,spatialGrid:grid});
  assert.equal(wolf.state,"search");
  assert.equal(wolf.chaseStamina,0);
  assert.ok(wolf.exhaustedTimer>2.8);
});

test("a closed door gives a wolf a reachable search point on its own side",()=>{
  const ai=new AiSystem();
  const wolf={x:8.5,y:5.5,floorLevel:0};
  const building={doors:[{id:"closed-door",gx:5,gy:5,floorLevel:0,isOpen:false}]};
  const target=ai._getDoorApproachTarget(wolf,{
    reason:"blocked",
    blocker:{id:"closed-door",gx:5,gy:5,floorLevel:0,direction:"E",type:"door"}
  },building);
  assert.ok(target);
  assert.ok(target.x>6&&target.x<wolf.x);
  assert.equal(target.floorLevel,0);
});

test("a nearby wolf inherits and maintains its pack leader's chase target",()=>{
  const island={width:32,height:32,seed:1,isBlocked:()=>false,getTile:()=>({material:"grass",elevation:0})};
  const ai=new AiSystem(),grid=new SpatialGrid();
  const leader=ai.createAgent({id:"wolf-pack-leader",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:12,visionHalfAngle:Math.PI/2,hearingRange:0,smellRange:0}});
  const follower=ai.createAgent({id:"wolf-pack-follower",type:"wolf",species:"wolf",animalProfile:"threat",x:5.5,y:9.5,floorLevel:0,state:"patrol",
    senses:{visionRange:0,hearingRange:0,smellRange:0}});
  const deer=ai.createAgent({id:"deer-pack-prey",type:"deer",species:"deer",animalProfile:"shy",x:9.5,y:5.5,floorLevel:0,state:"patrol",
    senses:{visionRange:0,hearingRange:0,smellRange:0}});
  leader.facingIndex=getFacingIndexFromWorldVector(deer.x-leader.x,deer.y-leader.y);
  grid.insert(leader);grid.insert(follower);grid.insert(deer);
  ai.setTargetPath=(agent,target)=>{agent.path=[{x:target.x,y:target.y,floorLevel:0}];agent.pathIndex=0;return true;};
  ai.update(.1,{island,player:null,spatialGrid:grid});
  ai.update(.2,{island,player:null,spatialGrid:grid});
  assert.equal(leader.state,"chase");
  assert.equal(follower.state,"chase");
  assert.equal(follower.targetEntity,deer);
  ai.update(.1,{island,player:null,spatialGrid:grid});
  assert.equal(follower.state,"chase","pack member should not drop the inherited target between updates");
  assert.equal(follower.targetEntity,deer);
  assert.ok(follower.path.length>0,"pack member should follow the same prey");
});



test("rain accelerates the fading of existing footprints", async () => {
  const { AnimalTrailSystem } = await import("../src/archipelago/systems/AnimalTrailSystem.js");
  const dry = new AnimalTrailSystem({ lifetimeSeconds: 10, fadeStartRatio: 0.45 });
  const wet = new AnimalTrailSystem({ lifetimeSeconds: 10, fadeStartRatio: 0.45 });
  for (const system of [dry, wet]) {
    const walker = { id: "player", type: "player", species: "player", x: 0, y: 0, trackSource: true };
    system.update(1 / 60, [walker]);
    walker.x = 1;
    system.update(1 / 60, [walker]);
  }
  assert.ok(dry.tracks.length > 0 && wet.tracks.length > 0);
  dry.update(5, [], { rainIntensity: 0 });
  wet.update(5, [], { rainIntensity: 1 });
  assert.ok(dry.getAlpha(dry.tracks[0]) > 0.9);
  assert.equal(wet.tracks.length, 0);
});

test("rain and fog reduce animal sensory range without mutating base senses", async () => {
  const { getAnimalPerception } = await import("../src/archipelago/systems/AnimalPerceptionSystem.js");
  const observer = {
    x: 0, y: 0, floorLevel: 0, species: "wolf", facingX: 1, facingY: 0,
    senses: { visionRange: 10, visionHalfAngle: Math.PI, hearingRange: 10, smellRange: 10 }
  };
  const target = { x: 8, y: 0, floorLevel: 0, velocityX: 4.2, velocityY: 0 };
  const wind = { x: -1, y: 0, strength: 1 };
  const clear = getAnimalPerception(observer, target, { wind, weather: { rain: 0, fog: 0 } });
  const rain = getAnimalPerception(observer, target, { wind, weather: { rain: 1, fog: 0 } });
  const fog = getAnimalPerception(observer, target, { wind, weather: { rain: 0, fog: 1 } });
  assert.equal(clear.hearing, true);
  assert.equal(rain.hearing, false);
  assert.equal(clear.smell, true);
  assert.equal(rain.smell, false);
  assert.equal(clear.sight, true);
  assert.equal(fog.sight, false);
  assert.deepEqual(observer.senses, { visionRange: 10, visionHalfAngle: Math.PI, hearingRange: 10, smellRange: 10 });
});
