import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";

function createRendererWithTrace(){
  const calls=[];
  const context=new Proxy({},{
    get(target,key){
      if(key in target)return target[key];
      if(key==="createLinearGradient")return (...args)=>{calls.push({name:key,args});return {addColorStop(){}};};
      return (...args)=>calls.push({name:key,args});
    },
    set(target,key,value){target[key]=value;return true;}
  });
  return {renderer:new Canvas2DRenderer({getContext:()=>context}),calls};
}

function drawWolf(facingIndex,animationTime=0,velocityX=0,velocityY=0){
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(120,80,{
    type:"wolf",species:"wolf",animalProfile:"threat",state:velocityX||velocityY?"chase":"patrol",
    facingIndex,animationTime,velocityX,velocityY,speed:2
  });
  return {renderer,calls};
}

test("masterpiece wolf uses a layered anatomical Canvas2D rig, not a flat image",()=>{
  for(let facingIndex=0;facingIndex<8;facingIndex++){
    const {renderer,calls}=drawWolf(facingIndex);
    assert.equal(renderer.lastDrawCount,1);
    assert.equal(calls.some(call=>call.name==="drawImage"),false,"wolf must not be a PNG/SVG bitmap");
    assert.equal(calls.some(call=>call.name==="rotate"),false,"wolf must not rotate a single flat body");
    assert.ok(calls.filter(call=>call.name==="beginPath").length>=90,"detailed anatomy, coat texture, paws and joints must be independent vector layers");
    assert.ok(calls.filter(call=>call.name==="createLinearGradient").length>=3,"coat, shoulder and limbs need material gradients");
    assert.ok(calls.some(call=>call.name==="ellipse"),"ground shadow and eyes must be present");
  }
});

test("eight directional views produce distinct projected anatomy",()=>{
  const signatures=[];
  for(let facingIndex=0;facingIndex<8;facingIndex++){
    const {calls}=drawWolf(facingIndex);
    const points=calls.filter(call=>call.name==="moveTo").slice(0,12).flatMap(call=>call.args);
    signatures.push(points.map(value=>Number(value).toFixed(2)).join(","));
  }
  assert.equal(new Set(signatures).size,8,"each direction must have its own projected anatomy and foreshortening");
});

test("wolf gait changes articulated limb geometry without moving its world anchor",()=>{
  const still=drawWolf(2,0,0,0).calls;
  const walking=drawWolf(2,.42,1.7,.2).calls;
  const stillMoves=still.filter(call=>call.name==="moveTo").flatMap(call=>call.args);
  const walkingMoves=walking.filter(call=>call.name==="moveTo").flatMap(call=>call.args);
  assert.notDeepEqual(walkingMoves,stillMoves,"walking must change upper/lower limb and paw poses");
  assert.ok(walking.some(call=>call.name==="quadraticCurveTo"));
});

test("deer keeps its existing renderer",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(40,30,{type:"deer",species:"deer",animalProfile:"shy",state:"patrol",facingIndex:4});
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="arc"));
  assert.equal(calls.some(call=>call.name==="drawImage"),false);
});
