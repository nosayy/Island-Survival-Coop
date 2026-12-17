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

test("user supplied DeerRig is used by the game renderer",()=>{
  assert.equal(typeof DeerRig.draw,"function");
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(40,30,{
    type:"deer",species:"deer",animalProfile:"shy",state:"patrol",
    facingIndex:4,animationTime:1.2,velocityX:0,velocityY:0
  });
  assert.equal(renderer.lastDrawCount,1);
  assert.ok(calls.some(call=>call.name==="createRadialGradient"),"deer casts its own soft grounded shadow");
  assert.ok(calls.filter(call=>call.name==="createLinearGradient").length>=3,
    "torso, neck and head use the supplied material gradients");
  assert.ok(calls.some(call=>call.name==="quadraticCurveTo"),"deer anatomy is drawn as articulated vector shapes");
  assert.equal(calls.some(call=>call.name==="drawImage"),false,"deer rig is rendered procedurally");
});

test("deer walk and flee states animate the legs and head",()=>{
  const render=(state,speed,time)=>{
    const {renderer,calls}=createRendererWithTrace();
    renderer.drawAiAgent(40,30,{
      type:"deer",species:"deer",animalProfile:"shy",state,
      facingIndex:2,animationTime:time,velocityX:speed,velocityY:0
    });
    return calls.filter(call=>call.name==="rotate").map(call=>call.args[0]);
  };
  const walk=render("patrol",1.1,.42);
  const flee=render("flee",2.8,.72);
  assert.notDeepEqual(walk,flee,"fleeing posture and faster gait must differ from walking");
});

test("deer coat options control antlers and pale coat palette",()=>{
  const render=coat=>{
    const {renderer,calls}=createRendererWithTrace();
    renderer.drawAiAgent(40,30,{
      type:"deer",species:"deer",animalProfile:"shy",state:"patrol",
      facingIndex:4,animationTime:0,coat
    });
    return calls;
  };
  const stag=render("stag");
  const doe=render("doe");
  const white=render("white");
  assert.ok(stag.filter(call=>call.name==="lineTo").length>doe.filter(call=>call.name==="lineTo").length,
    "stag antlers are present while the doe has none");
  assert.ok(white.some(call=>call.name==="createLinearGradient"));
});


test("wolf footprints use the supplied four-toe paw with claw tips and 2.5D flattening",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAnimalTrack(120,80,{species:"wolf",facingX:1,facingY:0},.6);
  assert.equal(renderer.lastDrawCount,1);
  assert.equal(calls.filter(call=>call.name==="ellipse").length,4,
    "The paw must contain exactly four individually drawn toe pads.");
  assert.equal(calls.filter(call=>call.name==="lineTo").length,8,
    "Each toe must include a small triangular claw tip.");
  assert.ok(calls.some(call=>call.name==="quadraticCurveTo"),
    "The central paw pad must use the supplied rounded contour.");
  const flatten=calls.find(call=>call.name==="scale");
  assert.ok(flatten);
  assert.ok(Math.abs(flatten.args[0]-1.45)<1e-9);
  assert.ok(Math.abs(flatten.args[1]-.72*1.45)<1e-9,
    "Paw impressions must be compressed vertically for the 2.5D ground plane.");
  const rotation=calls.find(call=>call.name==="rotate");
  assert.ok(Math.abs(rotation.args[0]-Math.atan2(12,24))<1e-9,
    "The paw's forward toes must align with the isometric projection of travel.");
});

test("deer footprints use the supplied two-part pointed hoof with 2.5D flattening",()=>{
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAnimalTrack(120,80,{species:"deer",facingX:1,facingY:0},.8);
  assert.equal(renderer.lastDrawCount,1);
  assert.equal(calls.filter(call=>call.name==="beginPath").length,2,
    "The hoof must be drawn as two separate halves.");
  assert.equal(calls.filter(call=>call.name==="fill").length,2,
    "Both halves of the cloven hoof must be filled.");
  assert.equal(calls.filter(call=>call.name==="quadraticCurveTo").length,6,
    "The two pointed halves must retain the supplied curved outline.");
  const flatten=calls.find(call=>call.name==="scale");
  assert.ok(flatten);
  assert.ok(Math.abs(flatten.args[0]-1.45)<1e-9);
  assert.ok(Math.abs(flatten.args[1]-.72*1.45)<1e-9,
    "The deer hoof must be compressed vertically for the 2.5D ground plane.");
  const rotation=calls.find(call=>call.name==="rotate");
  assert.ok(Math.abs(rotation.args[0]-Math.atan2(12,24))<1e-9,
    "The pointed toes must face along the projected direction of travel.");
});


test("wolf uses a four-beat walk, diagonal trot, and faster rotary gallop",()=>{
  const render=(state,speed,time)=>{
    const calls=[];
    const context=new Proxy({},{
      get(target,key){
        if(key in target)return target[key];
        if(key==="createLinearGradient"||key==="createRadialGradient")return ()=>({addColorStop(){}});
        return (...args)=>calls.push({name:key,args});
      },
      set(target,key,value){target[key]=value;return true;}
    });
    WolfRig.draw(context,0,0,{state,speed,time,angle:0});
    return calls;
  };
  const walk=render("PATROL",.8,.12);
  const trot=render("PATROL",2.35,.12);
  const gallop=render("CHASE",2.35,.12);
  const legAngles=calls=>{
    const rotations=calls.filter(call=>call.name==="rotate").map(call=>call.args[0]);
    return [rotations[1],rotations[2],rotations[4],rotations[5]];
  };
  assert.notDeepEqual(legAngles(walk),legAngles(trot),"walk and diagonal trot use different footfall timing");
  assert.notDeepEqual(legAngles(trot),legAngles(gallop),"pursuit switches to a rotary gallop");
  assert.ok(Math.max(...legAngles(gallop).map(Math.abs))>Math.max(...legAngles(trot).map(Math.abs)),
    "gallop has a longer, more forceful stride than trot");
});

test("wolf animation is deterministic when the caller supplies the same simulation time",()=>{
  const draw=()=>{
    const calls=[];
    const context=new Proxy({},{
      get(target,key){if(key in target)return target[key];if(key==="createLinearGradient"||key==="createRadialGradient")return ()=>({addColorStop(){}});return (...args)=>calls.push({name:key,args});},
      set(target,key,value){target[key]=value;return true;}
    });
    WolfRig.draw(context,10,20,{state:"CHASE",speed:2.35,time:1.25});
    return calls.filter(call=>call.name==="rotate").map(call=>call.args[0]);
  };
  assert.deepEqual(draw(),draw());
});


test("wolf and deer are scaled below the default tree sprite size",()=>{
  const wolf=drawWolf();
  const wolfScale=wolf.calls.find(call=>call.name==="scale").args[0];
  const {renderer,calls}=createRendererWithTrace();
  renderer.drawAiAgent(120,80,{
    type:"deer",species:"deer",animalProfile:"shy",state:"patrol",
    facingIndex:4,animationTime:0,velocityX:0,velocityY:0
  });
  const deerScale=calls.find(call=>call.name==="scale").args[0];
  assert.equal(wolfScale,.72,"wolf uses 72% of the former rig size");
  assert.equal(deerScale,.78,"deer uses 78% of the former rig size");
  assert.ok(wolfScale<1&&deerScale<1,"both animals are smaller than before");
  assert.ok(deerScale>wolfScale,"deer remains slightly larger than the wolf");
});


test("deer uses distinct walk, trot and rotary gallop leg cycles",()=>{
  const render=(state,speed,time)=>{
    const calls=[];
    const context=new Proxy({},{
      get(target,key){
        if(key in target)return target[key];
        if(key==="createLinearGradient"||key==="createRadialGradient")return ()=>({addColorStop(){}});
        return (...args)=>calls.push({name:key,args});
      },
      set(target,key,value){target[key]=value;return true;}
    });
    DeerRig.draw(context,0,0,{state,speed,time,angle:0});
    return calls;
  };
  const legAngles=calls=>calls.filter(call=>call.name==="rotate").map(call=>call.args[0]).slice(0,6);
  const walk=legAngles(render("PATROL",.7,.21));
  const trot=legAngles(render("PATROL",1.45,.21));
  const gallop=legAngles(render("BOUND",2.8,.21));
  assert.notDeepEqual(walk,trot,"trot uses a quicker diagonal rhythm than walking");
  assert.notDeepEqual(trot,gallop,"fleeing switches to a staggered rotary gallop");
});

test("deer bound gait visibly suspends the body and tightens its ground shadow",()=>{
  const render=(time)=>{
    const calls=[];
    const context=new Proxy({},{
      get(target,key){
        if(key in target)return target[key];
        if(key==="createLinearGradient"||key==="createRadialGradient")return ()=>({addColorStop(){}});
        return (...args)=>calls.push({name:key,args});
      },
      set(target,key,value){target[key]=value;return true;}
    });
    DeerRig.draw(context,0,0,{state:"BOUND",speed:2.8,time,angle:0});
    return calls;
  };
  const grounded=render(0);
  const airborne=render(.18);
  const groundedBody=grounded.filter(call=>call.name==="translate")[1].args[1];
  const airborneBody=airborne.filter(call=>call.name==="translate")[1].args[1];
  assert.ok(airborneBody<groundedBody,"gallop periodically lifts the deer above the ground");
  const groundShadow=grounded.find(call=>call.name==="ellipse").args;
  const airShadow=airborne.find(call=>call.name==="ellipse").args;
  assert.ok(airShadow[1]<groundShadow[1],"the contact shadow narrows during suspension");
});

test("deer jump state animates takeoff, airborne tuck and landing",()=>{
  const render=time=>{
    const calls=[];
    const context=new Proxy({},{
      get(target,key){
        if(key in target)return target[key];
        if(key==="createLinearGradient"||key==="createRadialGradient")return ()=>({addColorStop(){}});
        return (...args)=>calls.push({name:key,args});
      },
      set(target,key,value){target[key]=value;return true;}
    });
    DeerRig.draw(context,0,0,{state:"JUMP",speed:0,time,angle:0});
    return calls;
  };
  const takeoff=render(.12), flight=render(.48), landing=render(.91);
  const bodyY=calls=>calls.filter(call=>call.name==="translate")[1].args[1];
  assert.ok(bodyY(flight)<bodyY(takeoff),"flight lifts the torso");
  assert.notDeepEqual(
    flight.filter(call=>call.name==="rotate").map(call=>call.args[0]),
    landing.filter(call=>call.name==="rotate").map(call=>call.args[0]),
    "legs tuck in flight and extend for landing"
  );
});
