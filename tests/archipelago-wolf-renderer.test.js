import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";
import { WolfRig } from "../src/archipelago/render/WolfRig.js";
import { DeerRig } from "../src/archipelago/render/DeerRig.js";
import { MeleeCombatSystem } from "../src/archipelago/systems/MeleeCombatSystem.js";

function createRendererWithTrace(){
  const calls=[];
  const context=new Proxy({},{
    get(target,key){
      if(key in target)return target[key];
      if(key==="createLinearGradient"||key==="createRadialGradient")return (...args)=>{calls.push({name:key,args});return {addColorStop(){}}};
      return (...args)=>calls.push({name:key,args});
    },
    set(target,key,value){target[key]=value;return true;}
  });
  return {renderer:new Canvas2DRenderer({getContext:()=>context}),calls};
}
function drawWolf(facingIndex=4,animationTime=0,velocityX=0,velocityY=0,state="patrol"){
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(120,80,{type:"wolf",species:"wolf",animalProfile:"threat",state,facingIndex,animationTime,velocityX,velocityY,speed:2});
  return {renderer,calls};
}
function drawDeer(state="patrol",speed=0,time=0,antlers=true){
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(40,30,{type:"deer",species:"deer",animalProfile:"shy",state,facingIndex:4,animationTime:time,velocityX:speed,velocityY:0,antlers});
  return {renderer,calls};
}
const lastTranslateY=calls=>calls.filter(call=>call.name==="translate").at(-1)?.args[1];

test("supplied articulated wolf rig is used by the game renderer",()=>{
  assert.equal(typeof WolfRig.draw,"function");
  const {renderer,calls}=drawWolf();
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="ellipse"),"wolf has a grounded contact shadow and paws");
  assert.ok(calls.some(call=>call.name==="quadraticCurveTo"),"wolf anatomy uses articulated vector curves");
  assert.ok(calls.some(call=>call.name==="lineTo"),"legs are drawn as separate articulated segments");
  assert.equal(calls.some(call=>call.name==="drawImage"),false,"wolf is procedural Canvas2D artwork");
});
test("wolf renderer preserves all eight AI facing directions",()=>{
  const flips=[];
  for(let facingIndex=0;facingIndex<8;facingIndex++){
    const {calls}=drawWolf(facingIndex);
    assert.deepEqual(calls.find(call=>call.name==="translate").args,[120,80]);
    flips.push(calls.some(call=>call.name==="scale"&&call.args[0]===-1));
  }
  assert.deepEqual(flips,[false,false,false,false,false,true,true,true]);
});
test("wolf walk and chase produce different articulated poses",()=>{
  const walk=drawWolf(2,.42,1.1,.2,"patrol").calls;
  const chase=drawWolf(2,.72,2.7,.3,"chase").calls;
  assert.notDeepEqual(walk.filter(c=>c.name==="lineTo").map(c=>c.args),chase.filter(c=>c.name==="lineTo").map(c=>c.args));
});
test("wolf TRACK state lowers its head to sniff the ground",()=>{
  const patrol=drawWolf(2,.4,0,0,"patrol").calls;
  const tracking=drawWolf(2,.4,0,0,"track").calls;
  assert.ok(lastTranslateY(tracking)>lastTranslateY(patrol),"tracking head is lowered toward the ground");
});
test("supplied articulated deer rig is used by the game renderer",()=>{
  assert.equal(typeof DeerRig.draw,"function");
  const {renderer,calls}=drawDeer();
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="ellipse"),"deer has a grounded contact shadow");
  assert.ok(calls.some(call=>call.name==="quadraticCurveTo"),"deer anatomy uses articulated vector curves");
  assert.equal(calls.some(call=>call.name==="drawImage"),false,"deer is procedural Canvas2D artwork");
});
test("stag antlers are optional for a doe",()=>{
  const stag=drawDeer("patrol",0,0,true).calls;
  const doe=drawDeer("patrol",0,0,false).calls;
  assert.ok(stag.filter(c=>c.name==="lineTo").length>doe.filter(c=>c.name==="lineTo").length);
});
test("deer flee state raises the tail and alert posture",()=>{
  const calm=drawDeer("patrol",0,.5).calls;
  const fleeing=drawDeer("flee",0,.5).calls;
  assert.notDeepEqual(calm.filter(c=>c.name==="rotate").map(c=>c.args),fleeing.filter(c=>c.name==="rotate").map(c=>c.args));
  assert.notEqual(lastTranslateY(calm),lastTranslateY(fleeing));
});
test("deer walking animates the legs",()=>{
  const idle=drawDeer("patrol",0,.2).calls;
  const walking=drawDeer("patrol",1.4,.2).calls;
  assert.notDeepEqual(idle.filter(c=>c.name==="lineTo").map(c=>c.args),walking.filter(c=>c.name==="lineTo").map(c=>c.args));
});
test("wolf and deer retain their approved smaller visual scales",()=>{
  const wolf=drawWolf().calls;
  const deer=drawDeer().calls;
  const wolfScale=wolf.find(c=>c.name==="scale").args[0];
  const deerScale=deer.find(c=>c.name==="scale").args[0];
  assert.equal(wolfScale,.66);
  assert.equal(deerScale,.72);
  assert.ok(deerScale>wolfScale);
});
test("wolf pawprints remain four-toed and aligned to isometric travel",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAnimalTrack(120,80,{species:"wolf",facingX:1,facingY:0},.6);
  assert.equal(renderer.lastDrawCount,1);
  assert.equal(calls.filter(c=>c.name==="ellipse").length,4);
  assert.equal(calls.filter(c=>c.name==="lineTo").length,8);
  assert.ok(calls.some(c=>c.name==="quadraticCurveTo"));
});
test("deer hoofprints remain split into two halves",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAnimalTrack(120,80,{species:"deer",facingX:1,facingY:0},.8);
  assert.equal(renderer.lastDrawCount,1);
  assert.equal(calls.filter(c=>c.name==="beginPath").length,2);
  assert.equal(calls.filter(c=>c.name==="fill").length,2);
  assert.equal(calls.filter(c=>c.name==="quadraticCurveTo").length,6);
});


function drawPlayerPose(motion={},facingIndex=4){
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawPlayer(120,80,"grass",0,facingIndex,motion);
  return {renderer,calls};
}
test("Engine Lab player uses the supplied layered human survival rig",()=>{
  const {renderer,calls}=drawPlayerPose({time:.4,moving:false});
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(c=>c.name==="createLinearGradient"),"skin and jacket use directional gradients");
  assert.ok(calls.some(c=>c.name==="quadraticCurveTo"),"limbs and torso use articulated curves");
  assert.ok(calls.some(c=>c.name==="ellipse"),"the player has a grounded contact shadow and helmet");
  assert.ok(calls.some(c=>c.name==="roundRect"),"the backpack and jacket are separate details");
  assert.ok(calls.some(c=>c.name==="arc"),"the survivor has a human head and hair silhouette");
});
test("crouch lowers the helmet and changes the player silhouette",()=>{
  const idle=drawPlayerPose({time:.3,moving:false}).calls;
  const crouch=drawPlayerPose({time:.3,moving:false,state:"CROUCH"}).calls;
  const idleHead=idle.filter(c=>c.name==="arc")[0].args;
  const crouchHead=crouch.filter(c=>c.name==="arc")[0].args;
  assert.ok(crouchHead[1]>idleHead[1],"crouched head is visibly lower");
  assert.notDeepEqual(idle.filter(c=>c.name==="lineTo").map(c=>c.args),crouch.filter(c=>c.name==="lineTo").map(c=>c.args));
});
test("sprint has a distinct faster arm and leg cycle from walking",()=>{
  const walk=drawPlayerPose({time:.37,moving:true,state:"WALK",speed:1}).calls;
  const sprint=drawPlayerPose({time:.37,moving:true,state:"RUN",speed:4.2}).calls;
  assert.notDeepEqual(walk.filter(c=>c.name==="lineTo").map(c=>c.args),sprint.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.notDeepEqual(walk.filter(c=>c.name==="quadraticCurveTo").map(c=>c.args),sprint.filter(c=>c.name==="quadraticCurveTo").map(c=>c.args));
});
test("human player rig preserves front/back and left/right facing across eight directions",()=>{
  const mirrored=[];
  for(let direction=0;direction<8;direction++){
    const {calls}=drawPlayerPose({time:0,moving:false},direction);
    mirrored.push(calls.some(c=>c.name==="scale"&&c.args[0]===-1));
  }
  assert.deepEqual(mirrored,[false,false,false,false,false,true,true,true]);
});
test("player attack animation moves the armed arm through a distinct swing",()=>{
  const ready=drawPlayerPose({time:.2,moving:false,state:"IDLE",equipped:"axe"}).calls;
  const swing=drawPlayerPose({time:.2,moving:false,state:"ATTACK",attackProgress:.62,equipped:"axe"}).calls;
  assert.notDeepEqual(ready.filter(c=>c.name==="lineTo").map(c=>c.args),swing.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.ok(swing.some(c=>c.name==="fillRect"),"equipped axe has a visible handle/blade detail");
});
test("wolf renderer displays health and hit feedback",()=>{
  const {calls}=drawWolf(4,0,0,0,"patrol");
  const {renderer:damagedRenderer,calls:damaged}=createRendererWithTrace();
  damagedRenderer.drawAiAgent(120,80,{type:"wolf",species:"wolf",state:"patrol",facingIndex:4,animationTime:0,velocityX:0,velocityY:0,maxHealth:100,health:66,hitFlashTimer:.15});
  assert.ok(damaged.some(c=>c.name==="fillRect"),"wolf health bar is rendered");
  assert.ok(damaged.some(c=>c.name==="ellipse"),"wolf hit feedback is rendered over the rig");
});


function runMelee(system,player,targets,steps=50){
  const hits=[];
  for(let i=0;i<steps;i++)hits.push(...system.update(1/60,player,targets));
  return hits;
}
function meleePlayer(facingIndex=4,equippedItem="axe"){
  return {x:0,y:0,floorLevel:0,facingIndex,equippedItem,attackProgress:0};
}
function meleeWolf(x=1,y=1){
  return {type:"wolf",species:"wolf",x,y,floorLevel:0,health:100,maxHealth:100,isDead:false};
}
test("axe attack damages a wolf once during the swing window",()=>{
  const system=new MeleeCombatSystem(),player=meleePlayer(),wolf=meleeWolf();
  assert.equal(system.start(player),true);
  const hits=runMelee(system,player,[wolf]);
  assert.equal(hits.length,1);
  assert.equal(hits[0].damage,34);
  assert.equal(wolf.health,66);
  assert.equal(system.active,false);
});
test("melee attack cannot hit a wolf behind the player",()=>{
  const system=new MeleeCombatSystem(),player=meleePlayer(),wolf=meleeWolf(-1,-1);
  system.start(player);
  assert.equal(runMelee(system,player,[wolf]).length,0);
  assert.equal(wolf.health,100);
});
test("melee attack respects weapon reach",()=>{
  const system=new MeleeCombatSystem(),player=meleePlayer(),wolf=meleeWolf(2.2,2.2);
  system.start(player);
  assert.equal(runMelee(system,player,[wolf]).length,0);
  assert.equal(wolf.health,100);
});
test("repeated swings reduce wolf health and mark it dead at zero",()=>{
  const system=new MeleeCombatSystem(),player=meleePlayer(),wolf=meleeWolf();
  for(let swing=0;swing<3;swing++){
    assert.equal(system.start(player),true);
    runMelee(system,player,[wolf]);
    if(swing<2)for(let i=0;i<20;i++)system.update(1/60,player,[wolf]);
  }
  assert.equal(wolf.health,0);
  assert.equal(wolf.isDead,true);
  assert.equal(wolf.state,"dead");
  assert.equal(runMelee(system,player,[wolf]).length,0);
});


test("player movement noise is drawn as a soft isometric ground ring",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawNoiseRadius(120,80,8);
  assert.ok(calls.some(call=>call.name==="ellipse"),"noise range uses an isometric ellipse");
  assert.ok(calls.some(call=>call.name==="fill"),"noise range has a subtle translucent fill");
  assert.ok(calls.some(call=>call.name==="stroke"),"noise range has a readable soft outline");
});

test("player footprints use a human heel-arch-ball shape with five toes",()=>{
  const player=createRendererWithTrace();
  player.renderer.drawAnimalTrack(120,80,{species:"player",facingX:1,facingY:0,side:1},.8);
  assert.equal(player.renderer.lastDrawCount,1);
  assert.equal(player.calls.filter(c=>c.name==="ellipse").length,7,"human print has heel, ball and five separate toes");
  assert.ok(player.calls.filter(c=>c.name==="quadraticCurveTo").length>=8,"the sole contour has a visible arch and rounded forefoot");
  assert.ok(player.calls.some(c=>c.name==="rotate"),"footprint follows the player's travel direction");
});
test("left and right human footprints mirror while deer hooves stay unchanged",()=>{
  const left=createRendererWithTrace(),right=createRendererWithTrace(),deer=createRendererWithTrace();
  left.renderer.drawAnimalTrack(120,80,{species:"player",facingX:1,facingY:0,side:-1},.8);
  right.renderer.drawAnimalTrack(120,80,{species:"player",facingX:1,facingY:0,side:1},.8);
  deer.renderer.drawAnimalTrack(120,80,{species:"deer",facingX:1,facingY:0},.8);
  const leftScale=left.calls.filter(c=>c.name==="scale").at(-1).args;
  const rightScale=right.calls.filter(c=>c.name==="scale").at(-1).args;
  assert.equal(leftScale[1],-rightScale[1],"opposite steps mirror across the travel axis");
  assert.equal(deer.calls.filter(c=>c.name==="beginPath").length,2,"deer still leaves a split hoof");
});


test("player rig shows a blood mark and changes gait when health is low",()=>{
  const healthy=drawPlayerPose({time:.5,moving:true,state:"WALK",healthRatio:1}).calls;
  const injured=drawPlayerPose({time:.5,moving:true,state:"WALK",healthRatio:.25,bleeding:true}).calls;
  assert.notDeepEqual(healthy.filter(c=>c.name==="lineTo").map(c=>c.args),injured.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.ok(injured.some(c=>c.name==="ellipse"&&c.args[2]<2),"blood stain is drawn on the leg");
});

test("player rig shows a fuller backpack from the back and a fatigued forward lean",()=>{
  const light=drawPlayerPose({time:.5,moving:true,state:"WALK",backpackLoadRatio:0,staminaRatio:1},0).calls;
  const loaded=drawPlayerPose({time:.5,moving:true,state:"WALK",backpackLoadRatio:1,staminaRatio:1},0).calls;
  const exhausted=drawPlayerPose({time:.5,moving:true,state:"WALK",backpackLoadRatio:1,staminaRatio:0,exhausted:true},0).calls;
  assert.notDeepEqual(light.filter(c=>c.name==="roundRect").map(c=>c.args),loaded.filter(c=>c.name==="roundRect").map(c=>c.args));
  assert.notDeepEqual(loaded.filter(c=>c.name==="rotate").map(c=>c.args),exhausted.filter(c=>c.name==="rotate").map(c=>c.args));
});


test("campfire flame and flashlight beam render as separate light effects",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawCampfireFlame(40,30,.4);
  renderer.drawFlashlightBeam(40,30,1,0,7,.2);
  assert.ok(calls.some(c=>c.name==="createRadialGradient"),"campfire has a soft radial glow");
  assert.ok(calls.filter(c=>c.name==="fill").length>=3,"campfire and flashlight produce visible filled effects");
});

test("animal renderer exposes ALERT, TRACK and FLEE through distinct body poses",()=>{
  const wolfPatrol=drawWolf(2,0,0,0,"patrol").calls;
  const wolfTrack=drawWolf(2,0,0,0,"search").calls;
  const wolfFireAlert=drawWolf(2,0,0,0,"avoid_fire").calls;
  assert.notDeepEqual(wolfPatrol.filter(c=>c.name==="lineTo").map(c=>c.args),wolfTrack.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.notDeepEqual(wolfPatrol.filter(c=>c.name==="quadraticCurveTo").map(c=>c.args),wolfFireAlert.filter(c=>c.name==="quadraticCurveTo").map(c=>c.args));
  const deerPatrol=drawDeer("patrol").calls;
  const deerAlert=drawDeer("alert").calls;
  const deerTrack=drawDeer("track").calls;
  const deerFlee=drawDeer("flee",2,.7).calls;
  assert.notDeepEqual(deerPatrol.filter(c=>c.name==="lineTo").map(c=>c.args),deerAlert.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.notDeepEqual(deerPatrol.filter(c=>c.name==="lineTo").map(c=>c.args),deerTrack.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.notDeepEqual(deerAlert.filter(c=>c.name==="lineTo").map(c=>c.args),deerFlee.filter(c=>c.name==="lineTo").map(c=>c.args));
});

