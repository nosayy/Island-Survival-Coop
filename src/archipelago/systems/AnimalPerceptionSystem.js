import { getBuildingEdgeProperties } from "../world/building/MultiFloorBuilding.js";
const SCREEN_DIRECTIONS=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
const EDGE_DIRECTIONS={"0,-1":"N","1,0":"E","0,1":"S","-1,0":"W"};
const clamp01=v=>Math.max(0,Math.min(1,v));
const validPoint=p=>Boolean(p&&Number.isFinite(p.x)&&Number.isFinite(p.y));

export function getAnimalFacingVector(observer){
  if(Number.isFinite(observer?.facingX)&&Number.isFinite(observer?.facingY)){
    const length=Math.hypot(observer.facingX,observer.facingY);
    if(length>1e-9)return{x:observer.facingX/length,y:observer.facingY/length};
  }
  const index=Number.isInteger(observer?.facingIndex)&&observer.facingIndex>=0&&observer.facingIndex<8?observer.facingIndex:4;
  const [sx,sy]=SCREEN_DIRECTIONS[index];
  const x=sx+2*sy,y=2*sy-sx,length=Math.hypot(x,y)||1;
  return{x:x/length,y:y/length};
}
function blocksAnimalVision(building,gx,gy,floorLevel,direction){
  if(!building)return false;
  const edge=getBuildingEdgeProperties(building,gx,gy,floorLevel,direction);
  if(!edge.piece)return false;
  if(edge.type==="window"||edge.type==="window-frame")return false;
  if(edge.type==="door"&&edge.piece.isOpen===true)return false;
  return edge.type==="wall"||edge.type==="door";
}
export function getAnimalLineOfSightTrace(observer,target,options={}){
  if(!validPoint(observer)||!validPoint(target))return{clear:false,blocker:null,reason:"invalid-target"};
  const floor=observer.floorLevel??options.floorLevel??0;
  if((target.floorLevel??floor)!==floor)return{clear:false,blocker:null,reason:"different-floor"};
  const building=options.building??null;
  let x=Math.floor(observer.x),y=Math.floor(observer.y);
  const endX=Math.floor(target.x),endY=Math.floor(target.y);
  const dx=Math.abs(endX-x),dy=Math.abs(endY-y);
  const stepX=x<endX?1:-1,stepY=y<endY?1:-1;
  let error=dx-dy;
  while(x!==endX||y!==endY){
    const px=x,py=y,twice=error*2;
    if(twice>-dy){
      error-=dy;x+=stepX;
      if(x!==px){
        const direction=EDGE_DIRECTIONS[(x-px)+",0"];
        if(direction&&blocksAnimalVision(building,px,py,floor,direction)){
          const edge=getBuildingEdgeProperties(building,px,py,floor,direction);
          return{clear:false,reason:"blocked",blocker:{gx:px,gy:py,floorLevel:floor,direction,type:edge.type,id:edge.piece?.id??null,label:edge.piece?.label??null}};
        }
      }
    }
    if(twice<dx){
      error+=dx;y+=stepY;
      if(y!==py){
        const direction=EDGE_DIRECTIONS["0,"+(y-py)];
        if(direction&&blocksAnimalVision(building,x,py,floor,direction)){
          const edge=getBuildingEdgeProperties(building,x,py,floor,direction);
          return{clear:false,reason:"blocked",blocker:{gx:x,gy:py,floorLevel:floor,direction,type:edge.type,id:edge.piece?.id??null,label:edge.piece?.label??null}};
        }
      }
    }
  }
  return{clear:true,reason:"clear",blocker:null};
}
export function hasAnimalLineOfSight(observer,target,options={}){
  return getAnimalLineOfSightTrace(observer,target,options).clear;
}
export function getAnimalSightAssessment(observer,target,options={}){
  if(!validPoint(observer)||!validPoint(target))return{visible:false,sameFloor:false,inRange:false,inCone:false,lineOfSight:false,reason:"invalid-target",distance:Infinity};
  const floor=observer.floorLevel??0,targetFloor=target.floorLevel??floor;
  const sameFloor=targetFloor===floor;
  const range=Number.isFinite(options.range)?Math.max(0,options.range):(observer.senses?.visionRange??9);
  const halfAngle=Number.isFinite(options.halfAngle)?options.halfAngle:(observer.senses?.visionHalfAngle??Math.PI*.31);
  const dx=target.x-observer.x,dy=target.y-observer.y,distance=Math.hypot(dx,dy);
  const inRange=distance<=range;
  let facingDot=1,angleRadians=0;
  if(distance>1e-9){const facing=getAnimalFacingVector(observer);facingDot=Math.max(-1,Math.min(1,(dx*facing.x+dy*facing.y)/distance));angleRadians=Math.acos(facingDot);}
  const inCone=distance<=1e-9||facingDot+1e-12>=Math.cos(halfAngle);
  const sightTrace=sameFloor&&inRange&&inCone?getAnimalLineOfSightTrace(observer,target,options):{clear:false,reason:!sameFloor?"different-floor":!inRange?"out-of-range":"outside-cone",blocker:null};
  const lineOfSight=sightTrace.clear;
  const visible=sameFloor&&inRange&&inCone&&lineOfSight;
  const reason=!sameFloor?"different-floor":!inRange?"out-of-range":!inCone?"outside-cone":!lineOfSight?"blocked":"visible";
  return{visible,sameFloor,inRange,inCone,lineOfSight,reason,distance,range,halfAngle,facingDot,angleRadians,blocker:sightTrace.blocker};
}
export function canAnimalSee(observer,target,options={}){
  return getAnimalSightAssessment(observer,target,options).visible;
}
export function canAnimalHear(listener,noise,options={}){
  if(!validPoint(listener)||!validPoint(noise)||(noise.floorLevel??listener.floorLevel??0)!==(listener.floorLevel??0))return false;
  const intensity=clamp01(Number.isFinite(noise.intensity)?noise.intensity:0);
  if(intensity<=0)return false;
  const range=Number.isFinite(options.range)?Math.max(0,options.range):(listener.senses?.hearingRange??10);
  const distance=Math.hypot(noise.x-listener.x,noise.y-listener.y);
  const clear=hasAnimalLineOfSight(noise,listener,options);
  const attenuation=Number.isFinite(options.blockedRangeFactor)?clamp01(options.blockedRangeFactor):.55;
  return distance<=range*intensity*(clear?1:attenuation);
}
export function getWindVector(worldTime=0,seed=1847){
  const time=Number.isFinite(worldTime)?Math.max(0,worldTime):0;
  const safeSeed=Number.isFinite(seed)?seed:1847;
  const phase=(safeSeed*.61803398875)%(Math.PI*2);
  const angle=phase+time*(Math.PI*2/900);
  const strength=.55+.25*Math.sin(time*Math.PI*2/420+phase);
  return{x:Math.cos(angle),y:Math.sin(angle),strength:Math.max(.2,Math.min(1,strength))};
}
export function canAnimalSmell(observer,source,wind,options={}){
  if(!validPoint(observer)||!validPoint(source)||!validPoint(wind)||(source.floorLevel??observer.floorLevel??0)!==(observer.floorLevel??0))return false;
  const range=Number.isFinite(options.range)?Math.max(0,options.range):(observer.senses?.smellRange??13);
  const scent=clamp01(Number.isFinite(options.scentStrength)?options.scentStrength:1);
  const windStrength=clamp01(Number.isFinite(wind.strength)?wind.strength:1);
  const minimum=Number.isFinite(options.minimumDownwindDot)?Math.max(-1,Math.min(1,options.minimumDownwindDot)):.25;
  const dx=observer.x-source.x,dy=observer.y-source.y,distance=Math.hypot(dx,dy);
  if(distance<1e-9)return true;
  const windLength=Math.hypot(wind.x,wind.y);
  if(windLength<1e-9||windStrength<=0||scent<=0)return false;
  const dot=(dx*wind.x+dy*wind.y)/(distance*windLength);
  if(dot<minimum)return false;
  return distance<=range*scent*windStrength*(.65+Math.max(0,dot)*.35);
}
export function getPlayerConcealment(player, vegetation = [], radius = 1.6) {
  if (!validPoint(player) || !Array.isArray(vegetation)) return 0;
  const stance = player.isCrouching ? 1 : player.isSprinting ? .18 : .58;
  let remainingVisibility = 1;
  for (const object of vegetation) {
    if (!object || !["bush", "fern", "reeds"].includes(object.type) ||
        (object.floorLevel ?? 0) !== (player.floorLevel ?? 0)) continue;
    const distance = Math.hypot(object.x - player.x, object.y - player.y);
    const reach = radius + Math.max(0, object.scale ?? 1) * .55;
    if (distance >= reach) continue;
    // Dense shrubs are the primary visual cover; ferns and reeds provide
    // weaker concealment because their leaves leave more open sight lines.
    const density = object.type === "bush" ? .84 : object.type === "reeds" ? .46 : .34;
    const falloff = clamp01(1 - distance / reach);
    remainingVisibility *= 1 - density * falloff;
  }
  return clamp01(Math.min(.94, (1 - remainingVisibility) * stance));
}

export function getPlayerNoiseIntensity(player){
  if(!player)return 0;
  const speed=Math.hypot(player.velocityX??0,player.velocityY??0);
  if(speed<=.08)return 0;
  if(player.isCrouching)return .015;
  if(player.isSprinting)return .95;
  return .28;
}
export function getAnimalPerception(observer,player,options={}){
  const wind=options.wind??getWindVector(options.worldTime,options.windSeed);
  if(!player||!validPoint(player))return{sight:false,hearing:false,smell:false,detected:false,noise:null,wind};
  const speed=Math.hypot(player.velocityX??0,player.velocityY??0);
  const intensity=player.type==="player"?getPlayerNoiseIntensity(player):clamp01(speed/4.2);
  const noise=intensity>.001?{x:player.x,y:player.y,floorLevel:player.floorLevel??0,intensity}:null;
  const weather=options.weather??{};
  const rain=clamp01(Number(weather.rain)||0),fog=clamp01(Number(weather.fog)||0);
  const concealment = clamp01(Number(player.concealment) || 0);
  // Dense cover sharply breaks visual acquisition; standing/sprinting in the same bush remains detectable.
  const sightRange=(observer.senses?.visionRange??9)*(1-fog*.48)*(1-concealment*.9);
  const hearingRange=(observer.senses?.hearingRange??10)*(1-rain*.22);
  const smellBase=(observer.senses?.smellRange??13)*(1-rain*.4);
  const sightAssessment=getAnimalSightAssessment(observer,player,{building:options.building,range:sightRange});
  const sight=sightAssessment.visible;
  const hearing=noise?canAnimalHear(observer,noise,{building:options.building,range:hearingRange}):false;
  const smell=canAnimalSmell(observer,player,wind,{range:player.bleeding&&observer.species==="wolf"?smellBase*1.45:smellBase,scentStrength:player.isCrouching&&!player.bleeding?.55:1});
  return{sight,hearing,smell,detected:sight||hearing||smell,noise,wind,concealment,distance:Math.hypot(player.x-observer.x,player.y-observer.y),sightAssessment};
}
