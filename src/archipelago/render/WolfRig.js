const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

function makePoint(axis,side,forward,lateral,scale,x,y){
  return [x+(axis.x*forward+side.x*lateral)*scale,y+(axis.y*forward+side.y*lateral)*scale];
}

function pathShape(ctx,axis,side,x,y,scale,commands,fill,stroke="#343832",lineWidth=1){
  ctx.beginPath();
  for(const [op,...v] of commands){
    if(op==="M"){const p=makePoint(axis,side,v[0],v[1],scale,x,y);ctx.moveTo(p[0],p[1]);}
    else if(op==="L"){const p=makePoint(axis,side,v[0],v[1],scale,x,y);ctx.lineTo(p[0],p[1]);}
    else if(op==="Q"){
      const a=makePoint(axis,side,v[0],v[1],scale,x,y),b=makePoint(axis,side,v[2],v[3],scale,x,y);
      ctx.quadraticCurveTo(a[0],a[1],b[0],b[1]);
    }else if(op==="C"){
      const a=makePoint(axis,side,v[0],v[1],scale,x,y),b=makePoint(axis,side,v[2],v[3],scale,x,y),d=makePoint(axis,side,v[4],v[5],scale,x,y);
      ctx.bezierCurveTo(a[0],a[1],b[0],b[1],d[0],d[1]);
    }else if(op==="Z")ctx.closePath();
  }
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=Math.max(.65,lineWidth*scale);ctx.lineJoin="round";ctx.lineCap="round";ctx.stroke();}
}

function drawLeg(ctx,axis,side,x,y,scale,forward,lateral,phase,coat,outline){
  const swing=Math.sin(phase)*2.7;
  const lift=Math.max(0,Math.cos(phase))*1.15;
  const kneeForward=forward+swing*.42;
  const pawForward=forward+swing;
  pathShape(ctx,axis,side,x,y,scale,[
    ["M",forward,lateral],["Q",forward-1,lateral*1.35,kneeForward-1,lateral*1.1],
    ["L",pawForward-1,lateral*.9],["Q",pawForward,lateral*.72,pawForward+2,lateral*.78],
    ["L",pawForward+3,lateral*.88],["Q",pawForward+4,lateral*1.02,pawForward+1,lateral*1.12],
    ["L",kneeForward+1,lateral*1.2],["Q",forward+2,lateral*1.5,forward,lateral],["Z"]
  ],coat,outline,.9);
  pathShape(ctx,axis,side,x,y,scale,[
    ["M",pawForward,lateral*.78],["Q",pawForward+2,lateral*.72,pawForward+4,lateral*.86],
    ["Q",pawForward+4.8,lateral*1.02,pawForward+2.5,lateral*1.1],
    ["Q",pawForward,lateral*1.13,pawForward-.5,lateral*.98],["Z"]
  ],"#77766a",outline,.65);
  if(lift>.2){
    const p=makePoint(axis,side,pawForward+1,lateral,scale,x,y);
    ctx.fillStyle="rgba(226,214,188,.42)";ctx.beginPath();ctx.ellipse(p[0],p[1],1.3*scale,.55*scale,0,0,Math.PI*2);ctx.fill();
  }
}

/** Draws an articulated, vector-only wolf. Its long axis is projected from world facing,
 * rather than rotating a flat profile. The four legs are independently animated. */
export function drawWolfRig(ctx,x,y,agent,zoom=1,tileWidth=48,tileHeight=24){
  const dirs=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
  const fallback=dirs[((agent.facingIndex??4)%8+8)%8];
  const fx=Number.isFinite(agent.facingX)?agent.facingX:fallback[0];
  const fy=Number.isFinite(agent.facingY)?agent.facingY:fallback[1];
  const facingIndex=((agent.facingIndex??4)%8+8)%8;
  let ax=(fx-fy)*tileWidth*.5,ay=(fx+fy)*tileHeight*.5;
  const length=Math.hypot(ax,ay)||1;ax/=length;ay/=length;
  // Eight hand-tuned view profiles: front/rear and diagonal views are broader
  // and shorter than the two side silhouettes, with a small per-angle correction.
  const viewProfiles=[
    {length:.91,width:1.09,headLength:.82,headWidth:1.12},
    {length:1.02,width:.96,headLength:.94,headWidth:1.04},
    {length:1.12,width:.86,headLength:1.08,headWidth:.88},
    {length:1.02,width:.96,headLength:1.02,headWidth:1.06},
    {length:.91,width:1.09,headLength:.84,headWidth:1.16},
    {length:1.02,width:.96,headLength:1.04,headWidth:1.02},
    {length:1.12,width:.86,headLength:1.12,headWidth:.9},
    {length:1.02,width:.96,headLength:.96,headWidth:1.08}
  ];
  const view=viewProfiles[facingIndex];
  const axis={x:ax*view.length,y:ay*view.length},side={x:-ay*view.width,y:ax*view.width};
  const headAxis={x:axis.x*view.headLength,y:axis.y*view.headLength};
  const headSide={x:side.x*view.headWidth,y:side.y*view.headWidth};
  const n=zoom,phase=Number.isFinite(agent.animationTime)?agent.animationTime:0;
  const speed=Math.hypot(agent.velocityX??0,agent.velocityY??0);
  const moving=speed>.035&&!["idle","wait"].includes(agent.state);
  const gaitRate=clamp(speed/Math.max(.1,agent.speed??2),.25,1.35);
  const stride=phase*8.2*gaitRate;
  const breathe=Math.sin(phase*2.15)*.42;
  const bob=moving?Math.abs(Math.sin(stride*2))*.75:Math.sin(phase*2.15)*.35;
  const nearSign=side.y>=0?1:-1;
  const farSign=-nearSign;

  ctx.save();
  const coatGradient=ctx.createLinearGradient(x-14*n,y-16*n,x+18*n,y+12*n);
  coatGradient.addColorStop(0,"#c0b59b");
  coatGradient.addColorStop(.34,"#898879");
  coatGradient.addColorStop(.72,"#656a61");
  coatGradient.addColorStop(1,"#3e4540");
  const shoulderGradient=ctx.createLinearGradient(x+5*n,y-14*n,x+20*n,y+10*n);
  shoulderGradient.addColorStop(0,"#c4b99e");
  shoulderGradient.addColorStop(.45,"#858678");
  shoulderGradient.addColorStop(1,"#4d544c");
  const legGradient=ctx.createLinearGradient(x-4*n,y-4*n,x+5*n,y+9*n);
  legGradient.addColorStop(0,"#a39c87");
  legGradient.addColorStop(.5,"#77796d");
  legGradient.addColorStop(1,"#414740");
  ctx.fillStyle="rgba(8,10,9,.34)";
  ctx.beginPath();ctx.ellipse(x+side.x*1.2*n,y+side.y*1.2*n+2*n,25*n,7*n,Math.atan2(axis.y,axis.x),0,Math.PI*2);ctx.fill();

  // Far limbs sit behind the torso; fore and hind pairs use opposite gait phases.
  drawLeg(ctx,axis,side,x,y,n,-12,farSign*6,stride+Math.PI,legGradient,"#30352f");
  drawLeg(ctx,axis,side,x,y,n,10,farSign*6,stride,legGradient,"#30352f");

  // Tail: tapered, low, bushy and independently wagging.
  const wag=Math.sin(phase*3.1)* (moving?1.2:1.9);
  pathShape(ctx,axis,side,x,y,n,[
    ["M",-21,-1],["Q",-27,-3+wag,-33,-2+wag],["Q",-39,-1+wag,-43,3+wag],
    ["Q",-42,7+wag,-37,6+wag],["Q",-31,3+wag,-25,4],["Q",-21,3,-19,1],["Z"]
  ],"#555b54","#303630",1);
  pathShape(ctx,axis,side,x,y,n,[
    ["M",-40,4+wag],["Q",-42,6+wag,-39,7+wag],["Q",-35,7+wag,-33,4+wag],["Z"]
  ],"#292f2b",null);

  // Hindquarters, deep ribcage and shoulder form one continuous muscular mass.
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",-29,-1],["Q",-27,-8,-18,-9],["Q",-9,-11,0,-8],
    ["Q",10,-9,17,-4],["Q",21,0,16,6],["Q",8,10,-3,9],
    ["Q",-17,11,-26,6],["Q",-32,4,-29,-1],["Z"]
  ],coatGradient,"#343a34",1.15);
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",-26,-4],["Q",-18,-10,-8,-8],["Q",3,-8,12,-4],
    ["Q",3,-2,-8,-2],["Q",-20,-1,-26,-4],["Z"]
  ],"#a29d8b",null);
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",-25,5],["Q",-14,9,-3,7],["Q",7,8,15,3],
    ["Q",8,11,-4,10],["Q",-18,11,-25,5],["Z"]
  ],"#b7aa91",null);
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",-17,-8],["Q",-7,-10,2,-7],["Q",9,-5,13,-1]
  ],null,"rgba(231,221,198,.65)",.9);

  // Near limbs are drawn over the body, with independent upper/lower joint contours.
  drawLeg(ctx,axis,side,x,y,n,-12,nearSign*7,stride,legGradient,"#343a34");
  drawLeg(ctx,axis,side,x,y,n,10,nearSign*7,stride+Math.PI,legGradient,"#343a34");

  // Shoulder cape and thick neck transition.
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",7,-7],["Q",12,-12,19,-9],["Q",25,-6,25,0],
    ["Q",23,7,16,8],["Q",9,6,6,1],["Z"]
  ],shoulderGradient,"#343a34",1);
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",9,-7],["Q",15,-10,20,-6],["Q",16,-4,13,1],["Q",9,0,9,-7],["Z"]
  ],"#b2a68e",null);
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",12,5],["L",10,10],["L",14,7],["L",17,11],["L",19,6],["L",22,8],["L",21,2]
  ],"#5a6058",null);

  // Head, cheek ruff and tapered muzzle are built as separate masses.
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",17,-5],["Q",21,-12,28,-10],["Q",34,-8,34,-2],
    ["Q",32,5,25,6],["Q",18,4,16,0],["Z"]
  ],shoulderGradient,"#343a34",.95);
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",23,-3],["Q",30,-6,39,-2],["Q",42,0,38,3],
    ["Q",31,5,24,2],["Z"]
  ],"#c0b49a","#454941",.8);
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",37,-1],["Q",41,-2,42,1],["Q",41,4,38,3],["Z"]
  ],"#242824",null);
  // Two ears are offset across the skull; the far ear is deliberately smaller.
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",20,-7],["Q",17,-15,21,-18],["Q",27,-16,27,-8],["Z"]
  ],"#555b54","#303630",.8);
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",27,3],["Q",28,-4,33,-5],["Q",36,-1,33,5],["Z"]
  ],"#555b54","#303630",.75);
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",21,-14],["L",23,-9],["Z"],["M",30,-2],["L",32,2],["Z"]
  ],null,"#bd9180",.85);

  // Eye and muzzle markings stay on the camera-facing cheek.
  const eye=makePoint(headAxis,headSide,29,nearSign*3.2,n,x,y-bob*n);
  ctx.fillStyle="#d49a4b";ctx.beginPath();ctx.ellipse(eye[0],eye[1],1.05*n,.82*n,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#191d19";ctx.beginPath();ctx.arc(eye[0]+axis.x*.25*n,eye[1]+axis.y*.25*n,.42*n,0,Math.PI*2);ctx.fill();
  pathShape(ctx,headAxis,headSide,x,y-bob*n,n,[
    ["M",26,4],["Q",32,6,38,4]
  ],null,"rgba(80,67,54,.75)",.7);

  // Fur breakup: controlled directional tufts, not random noise.
  for(let i=0;i<5;i++){
    const f=-21+i*7;
    pathShape(ctx,axis,side,x,y-bob*n,n,[["M",f,-7],["Q",f+2,-9,f+5,-7]],null,
      i%2?"rgba(226,218,197,.55)":"rgba(44,49,44,.48)",.65);
  }
  pathShape(ctx,axis,side,x,y-bob*n,n,[
    ["M",8,-8],["Q",13,-10,18,-7],["M",-22,5],["Q",-15,8,-8,7]
  ],null,"rgba(235,224,200,.58)",.8);

  // Subtle breathing and shoulder movement remain visible while standing.
  if(!moving){
    pathShape(ctx,axis,side,x,y-bob*n,n,[["M",-8,-8-breathe],["Q",1,-10-breathe,9,-7-breathe]],null,
      "rgba(224,215,193,.38)",.7);
  }
  ctx.restore();
}
