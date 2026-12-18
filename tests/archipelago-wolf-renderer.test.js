import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";
import { WolfRig } from "../src/archipelago/render/WolfRig.js";
import { DeerRig } from "../src/archipelago/render/DeerRig.js";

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
test("Engine Lab player has a layered articulated astronaut rig",()=>{
  const {renderer,calls}=drawPlayerPose({time:.4,moving:false});
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(c=>c.name==="createLinearGradient"),"helmet and suit use directional gradients");
  assert.ok(calls.some(c=>c.name==="quadraticCurveTo"),"limbs and torso use articulated curves");
  assert.ok(calls.some(c=>c.name==="ellipse"),"the player has a grounded contact shadow and helmet");
  assert.ok(calls.some(c=>c.name==="roundRect"),"the backpack and chest panel are separate details");
});
test("crouch lowers the helmet and changes the player silhouette",()=>{
  const idle=drawPlayerPose({time:.3,moving:false}).calls;
  const crouch=drawPlayerPose({time:.3,moving:false,crouchBlend:1}).calls;
  const idleHelmet=idle.filter(c=>c.name==="ellipse")[1].args;
  const crouchHelmet=crouch.filter(c=>c.name==="ellipse")[1].args;
  assert.ok(crouchHelmet[1]>idleHelmet[1],"crouched helmet is visibly lower");
  assert.notDeepEqual(idle.filter(c=>c.name==="lineTo").map(c=>c.args),crouch.filter(c=>c.name==="lineTo").map(c=>c.args));
});
test("sprint has a distinct faster arm and leg cycle from walking",()=>{
  const walk=drawPlayerPose({time:.37,moving:true}).calls;
  const sprint=drawPlayerPose({time:.37,moving:true,sprintBlend:1}).calls;
  assert.notDeepEqual(walk.filter(c=>c.name==="lineTo").map(c=>c.args),sprint.filter(c=>c.name==="lineTo").map(c=>c.args));
  assert.notDeepEqual(walk.filter(c=>c.name==="quadraticCurveTo").map(c=>c.args),sprint.filter(c=>c.name==="quadraticCurveTo").map(c=>c.args));
});
test("player rig rotates to all eight isometric directions",()=>{
  const rotations=[];
  for(let direction=0;direction<8;direction++){
    const {calls}=drawPlayerPose({time:0,moving:false},direction);
    rotations.push(calls.find(c=>c.name==="rotate").args[0]);
  }
  assert.equal(new Set(rotations.map(value=>value.toFixed(4))).size,8);
});
