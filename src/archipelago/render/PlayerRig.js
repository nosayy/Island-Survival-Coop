/**
 * User-supplied 2.5D isometric survivor rig.
 * Articulated limbs, backpack, survival clothing and weapon swing.
 */
function clamp(v,min,max){return v<min?min:v>max?max:v}
function lerp(a,b,t){return a+(b-a)*t}
const DIRECTION_POSES = [
  { name: "E",  view: "side",           backpack: .86, face: .9, torsoWidth: .78, headOffset: 1.5, limbSpread: .72 },
  { name: "SE", view: "front-quarter", backpack: .28, face: 1,  torsoWidth: .91, headOffset: .8, limbSpread: .9 },
  { name: "S",  view: "front",          backpack: 0,   face: 1,  torsoWidth: 1,   headOffset: 0,  limbSpread: 1 },
  { name: "SW", view: "front-quarter", backpack: .28, face: 1,  torsoWidth: .91, headOffset: .8, limbSpread: .9 },
  { name: "W",  view: "side",           backpack: .86, face: .9, torsoWidth: .78, headOffset: 1.5, limbSpread: .72 },
  { name: "NW", view: "back-quarter",   backpack: 1,   face: .12,torsoWidth: .91, headOffset: .8, limbSpread: .9 },
  { name: "N",  view: "back",           backpack: 1,   face: 0,  torsoWidth: 1,   headOffset: 0,  limbSpread: 1 },
  { name: "NE", view: "back-quarter",   backpack: 1,   face: .12,torsoWidth: .91, headOffset: .8, limbSpread: .9 }
];

function wrapDirection(index){return (index % 8 + 8) % 8}
function smoothStep(value){return value*value*(3-2*value)}

export function getPlayerFacingPose(angle=0){
  const safeAngle=Number.isFinite(angle)?angle:Math.PI/2;
  const direction=((safeAngle/(Math.PI/4))%8+8)%8;
  const lower=Math.floor(direction),upper=wrapDirection(lower+1);
  const blend=smoothStep(direction-lower);
  const a=DIRECTION_POSES[lower],b=DIRECTION_POSES[upper];
  const mix=(key)=>a[key]+(b[key]-a[key])*blend;
  const nearest=wrapDirection(Math.round(direction));
  const view=DIRECTION_POSES[nearest].view;
  return {
    directionIndex:nearest,
    directionName:DIRECTION_POSES[nearest].name,
    view,
    mirrorX:Math.cos(safeAngle)<0?-1:1,
    backpackVisibility:mix("backpack"),
    faceVisibility:mix("face"),
    torsoWidth:mix("torsoWidth"),
    headOffset:mix("headOffset"),
    limbSpread:mix("limbSpread")
  };
}
function drawLimb(ctx,x,y,a1,l1,a2,l2,width,color,outline,endColor){
  const jx=x+Math.sin(a1)*l1,jy=y+Math.cos(a1)*l1;
  const ex=jx+Math.sin(a1+a2)*l2,ey=jy+Math.cos(a1+a2)*l2;
  ctx.lineCap="round";ctx.lineJoin="round";
  ctx.strokeStyle=outline;ctx.lineWidth=width+2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(jx,jy);ctx.lineTo(ex,ey);ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(jx,jy);ctx.lineTo(ex,ey);ctx.stroke();
  if(endColor){ctx.fillStyle=endColor;ctx.beginPath();ctx.ellipse(ex+1,ey,width*.62,width*.45,0,0,Math.PI*2);ctx.fill()}
  return {ex,ey,endAngle:a1+a2};
}
function drawEquippedItem(ctx,x,y,angle,type,outline){
  if(!type||type==="none")return;
  ctx.save();ctx.translate(x,y);ctx.rotate(-angle+Math.PI*.5);
  if(type==="axe"){
    ctx.strokeStyle=outline;ctx.lineWidth=4;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(0,-17);ctx.stroke();
    ctx.strokeStyle="#7c5338";ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(0,-17);ctx.stroke();
    ctx.fillStyle="#aeb7ba";ctx.strokeStyle=outline;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-2,-16);ctx.lineTo(7,-19);ctx.quadraticCurveTo(9,-14,6.5,-10.5);ctx.lineTo(-2,-12.5);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="rgba(235,244,242,.5)";ctx.fillRect(2,-17,3.2,1);
  }else if(type==="knife"){
    ctx.fillStyle="#2d2926";ctx.fillRect(-1.5,-3,3,5);
    ctx.fillStyle="#c4ccce";ctx.strokeStyle=outline;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-1.2,-3);ctx.lineTo(1.2,-3);ctx.lineTo(.4,-12);ctx.lineTo(-1.2,-9);ctx.closePath();ctx.fill();ctx.stroke();
  }else if(type==="flashlight"){
    ctx.fillStyle="#2d3134";ctx.strokeStyle=outline;ctx.lineWidth=1;ctx.fillRect(-2,-8,4,9);ctx.strokeRect(-2,-8,4,9);
    ctx.fillStyle="#f3e3a2";ctx.fillRect(-2.2,-9.5,4.4,2);
  }
  ctx.restore();
}
function drawBackpack(ctx,x,y,outline,isBackView,loadRatio=0,visibility=1){
  if(visibility<=.01)return;
  ctx.save();ctx.globalAlpha*=visibility;ctx.translate(x,y);
  const load=clamp(loadRatio,0,1),w=(isBackView?12:7)+load*3.2,h=13+load*2;
  ctx.fillStyle=load>.72?"#697052":"#5c664a";ctx.strokeStyle=outline;ctx.lineWidth=1.25;
  ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,3);ctx.fill();ctx.stroke();
  ctx.fillStyle="#474f39";ctx.beginPath();ctx.roundRect(-w/2+1,-h/2+1,w-2,5,2);ctx.fill();
  ctx.fillStyle="#a99573";ctx.fillRect(-1.5,-2,3,2);
  ctx.strokeStyle="rgba(214,198,160,.55)";ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-w/2+1,1);ctx.lineTo(w/2-1,1);ctx.stroke();
  ctx.restore();
}
export function drawPlayerRig(ctx,x,y,opts={}){
  const {dirAngle=0,speed=0,time=0,state="IDLE",attackProgress=0,hasBackpack=true,equipped="axe",scale=1,healthRatio=1,bleeding=false,staminaRatio=1,exhausted=false,backpackLoadRatio=0}=opts;
  const facing=getPlayerFacingPose(dirAngle);
  const {mirrorX,view,backpackVisibility,faceVisibility,torsoWidth,headOffset,limbSpread}=facing;
  const isSideView=view==="side";
  const isBackView=view==="back"||view==="back-quarter";
  const isFrontView=view==="front"||view==="front-quarter";
  const isMoving=speed>.12&&state!=="IDLE";
  const isRunning=state==="RUN"||(state!=="WALK"&&speed>3.8);
  const isCrouching=state==="CROUCH";
  const isAttacking=state==="ATTACK",isInteracting=state==="INTERACT";
  const limp=healthRatio<.55?clamp((.55-healthRatio)/.55,0,1):0;
  const fatigue=exhausted||staminaRatio<.08;
  const gaitFreq=isRunning?12.5:isCrouching?5.2:8.2;
  const phase=Number.isFinite(opts.gaitPhase)?opts.gaitPhase:time*gaitFreq;
  const gaitBlend=clamp(Number.isFinite(opts.gaitBlend)?opts.gaitBlend:(isMoving?1:0),0,1);
  const stride=(isMoving?(isRunning?.65:isCrouching?.3:.42):0)*gaitBlend*(fatigue?.66:1);
  const movingBob=Math.abs(Math.sin(phase))*(isRunning?2.8:1.6);
  const idleBob=Math.sin(time*2.1)*.5;
  const bob=lerp(idleBob,movingBob,gaitBlend);
  const cOutline="#292623",cSkin="#cfa88c",cHair="#3e322a";
  const cJacket="#4c5b61",cJacketDark="#364146",cPants="#4b463d",cPantsDark="#36322b",cBoot="#262320";
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.fillStyle="rgba(12,16,14,.32)";ctx.beginPath();ctx.ellipse(0,2,isCrouching?12.5:10.5,5.2,0,0,Math.PI*2);ctx.fill();
  ctx.scale(mirrorX,1);
  const crouchDrop=isCrouching?6:0;
  const hipY=-14+crouchDrop-bob,torsoH=isCrouching?12:14.5;
  const shoulderY=hipY-torsoH;
  const torsoLean=((isRunning?.22:isCrouching?.34:isMoving?.08:0)*gaitBlend)+(fatigue?.2:0)+limp*.07;
  const legSwing=Math.sin(phase)*stride;
  const hipSpread=1.5*limbSpread;
  const shoulderSpread=2.2*limbSpread;
  const kneeBendA=isMoving?Math.max(0,-Math.cos(phase))*(isRunning?.7:.4):(isCrouching?.55:.06);
  const kneeBendB=isMoving?Math.max(0,Math.cos(phase))*(isRunning?.7:.4):(isCrouching?.55:.06);
  const armSwingFar=isMoving?Math.sin(phase)*stride*.85:.08;
  let armSwingNear=isMoving?-Math.sin(phase)*stride*.85:-.06;
  let elbowNear=isMoving?-.35:-.22;
  if(isAttacking){
    const p=clamp(attackProgress,0,1);
    armSwingNear=lerp(-1.35,1.15,p);
    elbowNear=lerp(-.8,-.1,p);
  }else if(isInteracting){
    const p=clamp(attackProgress,0,1);
    armSwingNear=lerp(-.2,.7,p);
    elbowNear=lerp(-.22,-.82,p);
  }else if(equipped==="flashlight"){armSwingNear=.85;elbowNear=-.35}
  drawLimb(ctx,-hipSpread,hipY,-legSwing+(isCrouching?.2:0),isCrouching?7.5:8.5,kneeBendA,8.2,4.4,cPantsDark,cOutline,cBoot);
  if(hasBackpack&&backpackVisibility>.01){
    const packX=isBackView?0:-6.5;
    ctx.save();ctx.rotate(torsoLean+Math.sin(phase-.55)*.07*gaitBlend);
    drawBackpack(ctx,packX,shoulderY+6.5,cOutline,isBackView,backpackLoadRatio,backpackVisibility);
    ctx.restore();
  }
  drawLimb(ctx,-shoulderSpread,shoulderY+2.5,armSwingFar,6.8,-.25,6.2,3.5,cJacketDark,cOutline,cSkin);
  ctx.save();ctx.rotate(torsoLean);
  const torsoHalfWidth=5.2*torsoWidth;
  const torsoGradient=ctx.createLinearGradient(-torsoHalfWidth,shoulderY,torsoHalfWidth,hipY);
  torsoGradient.addColorStop(0,"#87969a");torsoGradient.addColorStop(.52,cJacket);torsoGradient.addColorStop(1,cJacketDark);
  ctx.fillStyle=torsoGradient;ctx.strokeStyle=cOutline;ctx.lineWidth=1.25;
  ctx.beginPath();ctx.roundRect(-torsoHalfWidth,shoulderY,torsoHalfWidth*2,torsoH+1.5,3.2*torsoWidth);ctx.fill();ctx.stroke();
  if(isFrontView){
    ctx.strokeStyle="#343e3b";ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(.8,shoulderY+1);ctx.lineTo(.8,hipY+.5);ctx.stroke();
    ctx.fillStyle="#8c795c";ctx.fillRect(-torsoHalfWidth*.62,shoulderY+4,2.1,2.3);
  }
  const headY=shoulderY-5.2;
  const headX=isSideView?headOffset:headOffset*.55;
  const skinGradient=ctx.createLinearGradient(-4,headY-4,4,headY+4);
  skinGradient.addColorStop(0,"#e3c2a5");skinGradient.addColorStop(1,cSkin);
  ctx.fillStyle=skinGradient;ctx.strokeStyle=cOutline;ctx.lineWidth=1.2;
  ctx.beginPath();
  if(isSideView)ctx.ellipse(headX,headY,4.45,5.2,0,0,Math.PI*2);
  else ctx.arc(headX,headY,5.2,0,Math.PI*2);
  ctx.fill();ctx.stroke();
  ctx.fillStyle=cHair;ctx.beginPath();
  if(isBackView)ctx.arc(headX,headY-.5,5.3,0,Math.PI*2);
  else if(isSideView){
    ctx.arc(headX-.4,headY-1.2,5.1,Math.PI*.82,Math.PI*2.08);
    ctx.quadraticCurveTo(headX+4.8,headY-.3,headX+4.1,headY+1.1);
    ctx.quadraticCurveTo(headX+1.2,headY+.2,headX-.4,headY+1.1);
    ctx.closePath();
  }else{ctx.arc(headX,headY-1.2,5.3,Math.PI*.85,Math.PI*2.15);ctx.quadraticCurveTo(-2,headY+1,-4.6,headY+.5);ctx.closePath()}
  ctx.fill();ctx.stroke();
  if(!isBackView&&faceVisibility>.01){
    ctx.save();ctx.globalAlpha*=faceVisibility;
    ctx.fillStyle="#1b1d1e";
    if(view==="front"){
      ctx.fillRect(-2.2,headY-.8,1.1,1.5);ctx.fillRect(2.1,headY-.8,1.1,1.5);
      ctx.fillStyle="#d8ad90";ctx.beginPath();ctx.ellipse(0,headY+1.5,1.15,.8,0,0,Math.PI*2);ctx.fill();
    }else{
      ctx.fillRect(headX+2.2,headY-.8,1.25,1.5);
      if(isSideView){ctx.fillStyle="#d8ad90";ctx.beginPath();ctx.ellipse(headX+4.0,headY+.9,1.2,.7,.15,0,Math.PI*2);ctx.fill();}
    }
    ctx.restore();
  }
  ctx.restore();
  drawLimb(ctx,hipSpread,hipY,legSwing+(isCrouching?.25:0)+limp*Math.abs(Math.sin(phase))*.22,isCrouching?7.5:8.5,kneeBendB,8.2,4.6,cPants,cOutline,cBoot);
  if(bleeding||healthRatio<.4){ctx.fillStyle="rgba(142,35,30,.88)";ctx.beginPath();ctx.ellipse(2.5,hipY+10,1.55,2.35,.22,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(70,24,22,.72)";ctx.lineWidth=.55;ctx.stroke();}
  const hand=drawLimb(ctx,shoulderSpread,shoulderY+3,armSwingNear,7,-.0+elbowNear,6.4,3.7,cJacket,cOutline,cSkin);
  drawEquippedItem(ctx,hand.ex,hand.ey,hand.endAngle,equipped,cOutline);
  ctx.restore();
}
