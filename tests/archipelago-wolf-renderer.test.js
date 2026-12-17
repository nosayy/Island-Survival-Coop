import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";

function createRendererWithTrace(){
  const calls=[];
  const context=new Proxy({},{
    get(target,key){
      if(key in target)return target[key];
      if(key==="createLinearGradient")return ()=>({addColorStop(){}});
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

test("wolf is rendered as a vector rig, never as a rotated flat bitmap",()=>{
  for(let facingIndex=0;facingIndex<8;facingIndex++){
    const {renderer,calls}=drawWolf(facingIndex);
    assert.equal(renderer.lastDrawCount,1);
    assert.equal(calls.some(call=>call.name==="drawImage"),false,"wolf must not be a PNG/SVG bitmap");
    assert.equal(calls.some(call=>call.name==="rotate"),false,"wolf body must not be rotated as one flat profile");
    assert.ok(calls.filter(call=>call.name==="beginPath").length>=20,"body, coat, head, tail and four articulated legs must be separate vector layers");
    assert.ok(calls.some(call=>call.name==="ellipse"),"ground contact shadow and eye must be drawn");
  }
});

test("eight directional view profiles produce distinct projected anatomy",()=>{
  const signatures=[];
  for(let facingIndex=0;facingIndex<8;facingIndex++){
    const {calls}=drawWolf(facingIndex);
    const points=calls.filter(call=>call.name==="moveTo").slice(0,8).flatMap(call=>call.args);
    signatures.push(points.map(value=>Number(value).toFixed(2)).join(","));
  }
  assert.equal(new Set(signatures).size,8,"each facing index must have its own projected vector geometry");
});

test("wolf gait changes limb geometry over time without moving its world anchor",()=>{
  const still=drawWolf(2,0,0,0).calls;
  const walking=drawWolf(2,.42,1.7,.2).calls;
  const stillMoves=still.filter(call=>call.name==="moveTo").flatMap(call=>call.args);
  const walkingMoves=walking.filter(call=>call.name==="moveTo").flatMap(call=>call.args);
  assert.notDeepEqual(walkingMoves,stillMoves,"walking must change the articulated leg pose");
  assert.ok(walking.some(call=>call.name==="quadraticCurveTo"));
});

test("deer keeps its existing non-wolf placeholder renderer",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(40,30,{type:"deer",species:"deer",animalProfile:"shy",state:"patrol",facingIndex:4});
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="arc"));
  assert.equal(calls.some(call=>call.name==="drawImage"),false);
});
