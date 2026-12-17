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
export function hasAnimalLineOfSight(observer,target,options={}){
  if(!validPoint(observer)||!validPoint(target))return false;
  const floor=observer.floorLevel??options.floorLevel??0;
  if((target.floorLevel??floor)!==floor)return false;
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
      if(x!==px){const dir=EDGE_DIRECTIONS[`${x-px},0`];if(dir&&blocksAnimalVision(building,px,py,floor,dir))return false;}
    }
    if(twice<dx){
      error+=dx;y+=stepY;
      if(y!==py){const dir=EDGE_DIRECTIONS[`0,${y-py}`];if(dir&&blocksAnimalVision(building,x,py,floor,dir))return false;}
    }
  }
  return true;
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
  const lineOfSight=sameFloor&&inRange&&inCone?hasAnimalLineOfSight(observer,target,options):false;
  const visible=sameFloor&&inRange&&inCone&&lineOfSight;
  const reason=!sameFloor?"different-floor":!inRange?"out-of-range":!inCone?"outside-cone":!lineOfSight?"blocked":"visible";
  return{visible,sameFloor,inRange,inCone,lineOfSight,reason,distance,range,halfAngle,facingDot,angleRadians};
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
export function getAnimalPerception(observer,player,options={}){
  const wind=options.wind??getWindVector(options.worldTime,options.windSeed);
  if(!player||!validPoint(player))return{sight:false,hearing:false,smell:false,detected:false,noise:null,wind};
  const speed=Math.hypot(player.velocityX??0,player.velocityY??0);
  const noise=speed>.08?{x:player.x,y:player.y,floorLevel:player.floorLevel??0,intensity:clamp01(speed/4.2)}:null;
  const sightAssessment=getAnimalSightAssessment(observer,player,{building:options.building});
  const sight=sightAssessment.visible;
  const hearing=noise?canAnimalHear(observer,noise,{building:options.building}):false;
  const smell=canAnimalSmell(observer,player,wind);
  return{sight,hearing,smell,detected:sight||hearing||smell,noise,wind,distance:Math.hypot(player.x-observer.x,player.y-observer.y),sightAssessment};
}
