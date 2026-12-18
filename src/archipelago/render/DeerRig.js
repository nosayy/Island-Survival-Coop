/**
 * DeerRig.js — user-supplied articulated stag / doe 2.5D rig.
 * Canvas2D only; animal AI, navigation and collision are not modified.
 */
function clamp(v,min,max){return v<min?min:v>max?max:v}
function lerp(a,b,t){return a+(b-a)*t}
function getIsoFacing(angle){const cos=Math.cos(angle);return {flipX:cos<0?-1:1,sideAmount:Math.abs(cos)}}
function drawLeg(ctx,hipX,hipY,hipAngle,kneeAngle,upperLen,lowerLen,width,color,pawColor,outlineColor){
  const kneeX=hipX+Math.sin(hipAngle)*upperLen,kneeY=hipY+Math.cos(hipAngle)*upperLen;
  const footX=kneeX+Math.sin(hipAngle+kneeAngle)*lowerLen,footY=kneeY+Math.cos(hipAngle+kneeAngle)*lowerLen;
  ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=outlineColor;ctx.lineWidth=width+2;
  ctx.beginPath();ctx.moveTo(hipX,hipY);ctx.lineTo(kneeX,kneeY);ctx.lineTo(footX,footY);ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(hipX,hipY);ctx.lineTo(kneeX,kneeY);ctx.lineTo(footX,footY);ctx.stroke();
  ctx.fillStyle=pawColor;ctx.beginPath();ctx.ellipse(footX+1.2,footY,width*.65,width*.45,0,0,Math.PI*2);ctx.fill();
}
function drawShadow(ctx,rx,ry,offsetY=0){ctx.save();ctx.fillStyle="rgba(12,16,14,.30)";ctx.beginPath();ctx.ellipse(0,offsetY,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.restore()}
export function drawDeerRig(ctx,x,y,opts={}){
  const {dirAngle=0,speed=0,time=0,state="PATROL",hasAntlers=true,scale=1}=opts;
  const {flipX,sideAmount}=getIsoFacing(dirAngle),isMoving=speed>.15,runFactor=clamp(speed/5,0,1);
  const isFlee=state==="FLEE",isAlert=state==="ALERT",isTracking=state==="TRACK";
  const phase=time*(isFlee?14:isMoving?7.5:1.5),stride=isMoving?lerp(.26,.72,runFactor):0;
  const bob=isMoving?Math.abs(Math.sin(phase))*lerp(1.2,4,runFactor):Math.sin(time*1.9)*.4;
  const cBack="#6f4e37",cBody="#966f4d",cBelly="#cbb59a",cFarLeg="#6e5038",cNearLeg="#8f6948",cHoof="#2b241f",cOutline="#2e2219";
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);const bodyLenScale=lerp(.74,1,sideAmount);drawShadow(ctx,16*bodyLenScale,7,2);ctx.scale(flipX,1);
  const torsoY=-20-bob,hipX=-9*bodyLenScale,shoulderX=8.5*bodyLenScale;
  const flSwing=isMoving?Math.sin(phase)*stride:.02,brSwing=isMoving?Math.sin(phase+.3)*stride:-.02;
  const frSwing=isMoving?Math.sin(phase+Math.PI)*stride:-.01,blSwing=isMoving?Math.sin(phase+Math.PI+.3)*stride:.01;
  const flKnee=isMoving?Math.max(0,-Math.cos(phase))*.58*runFactor:.04;
  const brKnee=isMoving?Math.max(0,Math.cos(phase+.3))*.58*runFactor:-.04;
  const frKnee=isMoving?Math.max(0,-Math.cos(phase+Math.PI))*.58*runFactor:.04;
  const blKnee=isMoving?Math.max(0,Math.cos(phase+Math.PI+.3))*.58*runFactor:-.04;
  drawLeg(ctx,hipX+1.5,torsoY+3,blSwing,blKnee,10.5,10.5,2.4,cFarLeg,cHoof,cOutline);
  drawLeg(ctx,shoulderX-1,torsoY+3,flSwing,flKnee,10.5,10.5,2.3,cFarLeg,cHoof,cOutline);
  ctx.save();ctx.translate(hipX-4*bodyLenScale,torsoY-1);ctx.rotate(isAlert||isFlee?-.9:.25);ctx.fillStyle=isAlert?"#e8e2d5":cBelly;ctx.strokeStyle=cOutline;ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(-2.5,.5,4.2,2.2,.2,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle=cBody;ctx.strokeStyle=cOutline;ctx.lineWidth=1.15;ctx.beginPath();
  ctx.moveTo(hipX-5*bodyLenScale,torsoY-2.5);ctx.quadraticCurveTo(0,torsoY-6.5,shoulderX+5.5*bodyLenScale,torsoY-4.5);
  ctx.quadraticCurveTo(shoulderX+8.5*bodyLenScale,torsoY+1,shoulderX+4*bodyLenScale,torsoY+5);
  ctx.quadraticCurveTo(0,torsoY+5.5,hipX-4*bodyLenScale,torsoY+3.8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=cBelly;ctx.beginPath();ctx.ellipse(hipX-2.5*bodyLenScale,torsoY+1.2,3.2,3.6,-.2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(hipX-2*bodyLenScale,torsoY+3);ctx.quadraticCurveTo(1,torsoY+5.2,shoulderX+4*bodyLenScale,torsoY+3);
  ctx.quadraticCurveTo(1,torsoY+1.2,hipX-2*bodyLenScale,torsoY+1.5);ctx.closePath();ctx.fill();
  ctx.fillStyle=cBack;ctx.beginPath();ctx.moveTo(hipX-4.5*bodyLenScale,torsoY-2);ctx.quadraticCurveTo(0,torsoY-6.2,shoulderX+4.5*bodyLenScale,torsoY-4.3);
  ctx.quadraticCurveTo(0,torsoY-2.2,hipX-3*bodyLenScale,torsoY-.5);ctx.closePath();ctx.fill();
  drawLeg(ctx,hipX,torsoY+3.5,brSwing,brKnee,10.8,10.8,2.7,cNearLeg,cHoof,cOutline);
  drawLeg(ctx,shoulderX,torsoY+3.5,frSwing,frKnee,10.8,10.8,2.6,cNearLeg,cHoof,cOutline);
  const neckLift=isAlert?-16:isTracking?-5.5:isFlee?-9.5:-11.5,headX=shoulderX+(isAlert?6.5:isTracking?9:8)*bodyLenScale,headY=torsoY+neckLift;
  ctx.fillStyle=cBody;ctx.strokeStyle=cOutline;ctx.lineWidth=1.15;ctx.beginPath();
  ctx.moveTo(shoulderX-1.5,torsoY-4.5);ctx.lineTo(headX-2.5,headY-2);ctx.lineTo(headX+.5,headY+3);ctx.lineTo(shoulderX+4.5,torsoY+3.5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.save();ctx.translate(headX,headY);ctx.rotate(isAlert?-.32:isTracking?.38:.08);
  ctx.fillStyle=cBody;ctx.beginPath();ctx.moveTo(-3.5,-3);ctx.lineTo(2.5,-2.5);ctx.lineTo(7.5,-.2);ctx.lineTo(7.2,2);ctx.lineTo(1.5,2.5);ctx.lineTo(-3.8,2.2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=cBack;ctx.beginPath();ctx.ellipse(-2.8,-5.8,1.8,4.2,-.35,0,Math.PI*2);ctx.fill();ctx.stroke();
  if(hasAntlers){ctx.strokeStyle="#d4c8b4";ctx.lineWidth=1.4;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-1,-3);ctx.lineTo(-2.5,-9.5);ctx.lineTo(-5.5,-13);ctx.moveTo(-2.5,-9.5);ctx.lineTo(.8,-12.5);ctx.moveTo(-1.8,-6.5);ctx.lineTo(1.2,-8);ctx.stroke()}
  ctx.fillStyle="#1f1915";ctx.beginPath();ctx.arc(7.4,.3,1.15,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#1c1815";ctx.beginPath();ctx.arc(1.2,-.8,.9,0,Math.PI*2);ctx.fill();
  ctx.restore();ctx.restore();
}
export const DeerRig={draw(ctx,x,y,opts={}){return drawDeerRig(ctx,x,y,{dirAngle:opts.angle??opts.dirAngle??0,speed:opts.speed??0,time:opts.time??0,state:opts.state??"PATROL",hasAntlers:opts.antlers??opts.hasAntlers??true,scale:opts.scale??1})}};
