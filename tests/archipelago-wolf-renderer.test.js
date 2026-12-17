import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";
import { WolfRig } from "../src/archipelago/render/WolfRig.js";

function createRendererWithTrace(){
  const calls=[];
  const context=new Proxy({},{
    get(target,key){
      if(key in target)return target[key];
      if(key==="createLinearGradient"||key==="createRadialGradient"){
        return (...args)=>{calls.push({name:key,args});return {addColorStop(){}};};
      }
      return (...args)=>calls.push({name:key,args});
    },
    set(target,key,value){target[key]=value;return true;}
  });
  return {renderer:new Canvas2DRenderer({getContext:()=>context}),calls};
}

function drawWolf(facingIndex=4,animationTime=0,velocityX=0,velocityY=0,state="patrol"){
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(120,80,{
    type:"wolf",species:"wolf",animalProfile:"threat",state,
    facingIndex,animationTime,velocityX,velocityY,speed:2
  });
  return {renderer,calls};
}

test("user supplied WolfRig is used by the game renderer",()=>{
  assert.equal(typeof WolfRig.draw,"function");
  const {renderer,calls}=drawWolf();
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="createRadialGradient"),"contact shadow uses a radial gradient");
  assert.ok(calls.filter(call=>call.name==="createLinearGradient").length>=3,"body, tail and head use material gradients");
  assert.ok(calls.some(call=>call.name==="translate"),"rig is positioned at the world ground anchor");
  assert.ok(calls.some(call=>call.name==="quadraticCurveTo"),"wolf anatomy is drawn as vector curves");
  assert.equal(calls.some(call=>call.name==="drawImage"),false,"wolf is not a flat bitmap");
});

test("wolf renderer passes all eight AI facing directions into screen-space angles",()=>{
  const angles=[];
  for(let facingIndex=0;facingIndex<8;facingIndex++){
    const {calls}=drawWolf(facingIndex);
    const firstTranslate=calls.find(call=>call.name==="translate");
    assert.deepEqual(firstTranslate.args,[120,80]);
    // The flip transform is present only for left-facing quadrants.
    const hasHorizontalFlip=calls.some(call=>call.name==="scale"&&call.args[0]===-1);
    angles.push(hasHorizontalFlip);
  }
  assert.deepEqual(angles,[false,false,false,false,false,true,true,true]);
});

test("wolf walk and run change limb poses while idle keeps its breathing animation",()=>{
  const idle=drawWolf(2,0,0,0).calls;
  const walk=drawWolf(2,.42,1.1,.2).calls;
  const run=drawWolf(2,.72,2.7,.3).calls;
  const idleRotations=idle.filter(call=>call.name==="rotate").map(call=>call.args[0]);
  const walkRotations=walk.filter(call=>call.name==="rotate").map(call=>call.args[0]);
  const runRotations=run.filter(call=>call.name==="rotate").map(call=>call.args[0]);
  assert.notDeepEqual(walkRotations,idleRotations);
  assert.notDeepEqual(runRotations,walkRotations);
});

test("chase posture is passed into the supplied wolf rig",()=>{
  const patrol=drawWolf(2,1,0,0,"patrol").calls;
  const chase=drawWolf(2,1,0,0,"chase").calls;
  assert.notDeepEqual(
    patrol.filter(call=>call.name==="rotate").map(call=>call.args[0]),
    chase.filter(call=>call.name==="rotate").map(call=>call.args[0])
  );
});

test("deer keeps its existing renderer and does not invoke WolfRig",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(40,30,{type:"deer",species:"deer",animalProfile:"shy",state:"patrol",facingIndex:4});
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="arc"));
  assert.equal(calls.some(call=>call.name==="createRadialGradient"),false);
  assert.equal(calls.some(call=>call.name==="drawImage"),false);
});
