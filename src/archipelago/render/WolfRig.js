/**
 * WolfRig.js — user-supplied articulated 2.5D wolf rig.
 * Canvas2D module adapter; simulation and AI remain outside this file.
 */
function clamp(v,min,max){return v<min?min:v>max?max:v}
function lerp(a,b,t){return a+(b-a)*t}
function getIsoFacing(angle){
  const cos=Math.cos(angle),sin=Math.sin(angle);
  return {flipX:cos<0?-1:1,sin,cos,sideAmount:Math.abs(cos)};
}
function drawLeg(ctx,hipX,hipY,hipAngle,kneeAngle,upperLen,lowerLen,width,color,pawColor,outlineColor){
  const kneeX=hipX+Math.sin(hipAngle)*upperLen,kneeY=hipY+Math.cos(hipAngle)*upperLen;
  const footX=kneeX+Math.sin(hipAngle+kneeAngle)*lowerLen,footY=kneeY+Math.cos(hipAngle+kneeAngle)*lowerLen;
  ctx.lineCap="round";ctx.lineJoin="round";
  ctx.strokeStyle=outlineColor;ctx.lineWidth=width+2;ctx.beginPath();ctx.moveTo(hipX,hipY);ctx.lineTo(kneeX,kneeY);ctx.lineTo(footX,footY);ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(hipX,hipY);ctx.lineTo(kneeX,kneeY);ctx.lineTo(footX,footY);ctx.stroke();
  ctx.fillStyle=pawColor;ctx.beginPath();ctx.ellipse(footX+1.2,footY,width*.65,width*.45,0,0,Math.PI*2);ctx.fill();
}
function drawShadow(ctx,rx,ry,offsetY=0){
  ctx.save();ctx.fillStyle="rgba(12,16,14,.30)";ctx.beginPath();ctx.ellipse(0,offsetY,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawWolfRig(ctx,x,y,opts={}){
  const {dirAngle=0,speed=0,time=0,state="PATROL",scale=1}=opts;
  const {flipX,sideAmount}=getIsoFacing(dirAngle);
  const isMoving=speed>.15,runFactor=clamp(speed/4.5,0,1);
  const isTracking=state==="TRACK"||state==="SNIFF",isChasing=state==="CHASE"||state==="ATTACK",isAlert=state==="ALERT";
  const phase=time*(isChasing?13:isMoving?8.5:1.8);
  const stride=isMoving?lerp(.32,.68,runFactor):0;
  const bob=isMoving?Math.abs(Math.sin(phase))*lerp(1.5,3.2,runFactor):Math.sin(time*2.2)*.6;
  const breath=Math.sin(time*2.2)*.8;
  const cBack="#4a4d52",cBody="#6d7073",cBelly="#9fa19e",cFarLeg="#4d5054",cNearLeg="#6b6e72",cPaw="#343639",cOutline="#242628";
  const cEye=isChasing?"#e0b84c":"#d2d4ce";
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const bodyLenScale=lerp(.76,1,sideAmount);drawShadow(ctx,18*bodyLenScale,7.5,2);ctx.scale(flipX,1);
  const torsoY=-16-bob,hipX=-10*bodyLenScale,shoulderX=9*bodyLenScale;
  const flSwing=isMoving?Math.sin(phase)*stride:.04,brSwing=isMoving?Math.sin(phase+.35)*stride:-.04;
  const frSwing=isMoving?Math.sin(phase+Math.PI)*stride:-.02,blSwing=isMoving?Math.sin(phase+Math.PI+.35)*stride:.02;
  const flKnee=isMoving?Math.max(0,-Math.cos(phase))*.55*runFactor:.05;
  const brKnee=isMoving?Math.max(0,Math.cos(phase+.35))*.55*runFactor:-.05;
  const frKnee=isMoving?Math.max(0,-Math.cos(phase+Math.PI))*.55*runFactor:.05;
  const blKnee=isMoving?Math.max(0,Math.cos(phase+Math.PI+.35))*.55*runFactor:-.05;
  // Far limbs, tail, torso, near limbs, then neck and head.
  drawLeg(ctx,hipX+2,torsoY+3,blSwing,blKnee,8.5,8.5,3.3,cFarLeg,cPaw,cOutline);
  drawLeg(ctx,shoulderX-1,torsoY+3,flSwing,flKnee,8.5,8.5,3.2,cFarLeg,cPaw,cOutline);
  const tailWag=isMoving?Math.sin(phase*1.1)*.16:Math.sin(time*2.5)*.08;
  const tailAngle=(isChasing?.12:isAlert?.22:isTracking?.65:.48)+tailWag;
  ctx.save();ctx.translate(hipX-4*bodyLenScale,torsoY-1);ctx.rotate(tailAngle);ctx.fillStyle=cBack;ctx.strokeStyle=cOutline;ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-8,-3,-15,2);ctx.quadraticCurveTo(-9,5,-2,3);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle=cBody;ctx.strokeStyle=cOutline;ctx.lineWidth=1.25;ctx.beginPath();
  ctx.moveTo(hipX-5*bodyLenScale,torsoY-2);ctx.quadraticCurveTo(0,torsoY-7.5-breath*.4,shoulderX+6*bodyLenScale,torsoY-5);
  ctx.quadraticCurveTo(shoulderX+10*bodyLenScale,torsoY+1,shoulderX+4*bodyLenScale,torsoY+5.5);
  ctx.quadraticCurveTo(0,torsoY+6.5+breath*.4,hipX-4*bodyLenScale,torsoY+4);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=cBelly;ctx.beginPath();ctx.moveTo(hipX-2*bodyLenScale,torsoY+3.2);
  ctx.quadraticCurveTo(2,torsoY+5.5,shoulderX+5*bodyLenScale,torsoY+3.5);
  ctx.quadraticCurveTo(shoulderX+2*bodyLenScale,torsoY+.5,2,torsoY+1.5);ctx.closePath();ctx.fill();
  ctx.fillStyle=cBack;ctx.beginPath();ctx.moveTo(hipX-4.5*bodyLenScale,torsoY-1.5);
  ctx.quadraticCurveTo(0,torsoY-7.2,shoulderX+5*bodyLenScale,torsoY-4.8);
  ctx.quadraticCurveTo(1,torsoY-2.5,hipX-3*bodyLenScale,torsoY+.5);ctx.closePath();ctx.fill();
  drawLeg(ctx,hipX,torsoY+4,brSwing,brKnee,8.8,8.8,3.6,cNearLeg,cPaw,cOutline);
  drawLeg(ctx,shoulderX,torsoY+4,frSwing,frKnee,8.8,8.8,3.5,cNearLeg,cPaw,cOutline);
  const trackDrop=isTracking?10:0,sniffNod=isTracking?Math.sin(time*9)*1.8:0;
  const alertLift=isAlert?2.8:0;
  const headX=shoulderX+(isTracking?10:8.5)*bodyLenScale,headY=torsoY-6+trackDrop+sniffNod-alertLift;
  ctx.fillStyle=cBody;ctx.strokeStyle=cOutline;ctx.lineWidth=1.2;ctx.beginPath();
  ctx.moveTo(shoulderX-1,torsoY-5);ctx.lineTo(headX-1,headY-3);ctx.lineTo(headX-2,headY+4);ctx.lineTo(shoulderX+3,torsoY+4);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.save();ctx.translate(headX,headY);ctx.rotate(isTracking?.45:isChasing?.14:isAlert?-.22:-.05);
  ctx.fillStyle=cBody;ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(3,-3.5);ctx.lineTo(10,-.5);ctx.lineTo(9.5,2.2);ctx.lineTo(2,3.2);ctx.lineTo(-4.5,3);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=cBack;ctx.beginPath();ctx.moveTo(-3.5,-3.5);ctx.lineTo(-5.5,-9.5);ctx.lineTo(-.5,-4);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-1,-3.8);ctx.lineTo(-1.2,-9.2);ctx.lineTo(2.2,-3.5);ctx.closePath();ctx.fill();ctx.stroke();
  if(isAlert){
    ctx.fillStyle="#252729";ctx.beginPath();ctx.moveTo(5.2,1.8);ctx.quadraticCurveTo(8,4.2,10.1,1.7);ctx.quadraticCurveTo(8,2.4,5.2,1.8);ctx.fill();
  }
  ctx.fillStyle="#191a1c";ctx.beginPath();ctx.arc(9.8,.2,1.35,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=cEye;ctx.beginPath();ctx.arc(2.2,-1.2,1,0,Math.PI*2);ctx.fill();
  ctx.restore();ctx.restore();
}
export const WolfRig={draw(ctx,x,y,opts={}){return drawWolfRig(ctx,x,y,{dirAngle:opts.angle??opts.dirAngle??0,speed:opts.speed??0,time:opts.time??0,state:opts.state??"PATROL",scale:opts.scale??1})}};
