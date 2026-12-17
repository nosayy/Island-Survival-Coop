const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

function project(axis,side,forward,lateral,scale,x,y){
  return [x+(axis.x*forward+side.x*lateral)*scale,y+(axis.y*forward+side.y*lateral)*scale];
}

function shape(ctx,axis,side,x,y,scale,commands,fill,stroke="#30342f",lineWidth=1,alpha=1){
  ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();
  for(const [op,...v] of commands){
    if(op==="M"){const p=project(axis,side,v[0],v[1],scale,x,y);ctx.moveTo(p[0],p[1]);}
    else if(op==="L"){const p=project(axis,side,v[0],v[1],scale,x,y);ctx.lineTo(p[0],p[1]);}
    else if(op==="Q"){const a=project(axis,side,v[0],v[1],scale,x,y),b=project(axis,side,v[2],v[3],scale,x,y);ctx.quadraticCurveTo(a[0],a[1],b[0],b[1]);}
    else if(op==="C"){const a=project(axis,side,v[0],v[1],scale,x,y),b=project(axis,side,v[2],v[3],scale,x,y),c=project(axis,side,v[4],v[5],scale,x,y);ctx.bezierCurveTo(a[0],a[1],b[0],b[1],c[0],c[1]);}
    else if(op==="Z")ctx.closePath();
  }
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=Math.max(.65,lineWidth*scale);ctx.lineJoin="round";ctx.lineCap="round";ctx.stroke();}
  ctx.restore();
}

function furStroke(ctx,axis,side,x,y,scale,forward,lateral,length,curve,tone,width=.7,alpha=.55){
  shape(ctx,axis,side,x,y,scale,[["M",forward,lateral],["Q",forward+length*.48,lateral+curve,forward+length,lateral+curve*.28]],null,tone,width,alpha);
}

function drawPaw(ctx,axis,side,x,y,scale,forward,lateral,step,coat,outline){
  const spread=step>0?1.08:1;
  shape(ctx,axis,side,x,y,scale,[
    ["M",forward-2.6,lateral-2.2*spread],["Q",forward-1.6,lateral-3.1*spread,forward+.7,lateral-2.8*spread],
    ["Q",forward+3.1,lateral-2.2*spread,forward+3.6,lateral],["Q",forward+3.1,lateral+2.7*spread,forward+.2,lateral+2.9*spread],
    ["Q",forward-2.7,lateral+2.5*spread,forward-2.6,lateral-2.2*spread],["Z"]
  ],coat,outline,.8);
  shape(ctx,axis,side,x,y,scale,[
    ["M",forward+1.4,lateral-1.8],["Q",forward+3.4,lateral-1.2,forward+3.2,lateral],
    ["Q",forward+3.1,lateral+1.5,forward+1.2,lateral+1.8],["Q",forward+.1,lateral,forward+1.4,lateral-1.8],["Z"]
  ],"rgba(55,49,42,.35)",null);
  for(const toe of [-1.65,0,1.65])shape(ctx,axis,side,x,y,scale,[["M",forward+2.5,lateral+toe],["Q",forward+4.1,lateral+toe-.35,forward+4.4,lateral+toe+.1]],null,"rgba(35,34,30,.78)",.48);
  if(step>.35){const p=project(axis,side,forward+2.5,lateral,scale,x,y);ctx.fillStyle="rgba(226,215,194,.36)";ctx.beginPath();ctx.ellipse(p[0],p[1],1.2*scale,.55*scale,0,0,Math.PI*2);ctx.fill();}
}

function drawLeg(ctx,axis,side,x,y,scale,anchor,lateral,phase,kind,coat,outline){
  const swing=Math.sin(phase)*3.25,lift=Math.max(0,Math.cos(phase))*1.55,hind=kind==="hind";
  const kneeF=anchor+(hind?-4.5:2.5)+swing*.42,pawF=anchor+(hind?1.5:3.5)+swing;
  const kneeL=lateral*(hind?1.04:.94),pawL=lateral*(hind?1.13:1.04);
  const upper=hind?4.7:3.65,lower=hind?2.45:2.15,footY=y-lift*scale;
  shape(ctx,axis,side,x,y,scale,[
    ["M",anchor-3,lateral-upper*.68],["Q",anchor-1,lateral-upper*1.35,kneeF-2.5,kneeL-lower*.85],
    ["Q",kneeF+1,kneeL-lower*.85,kneeF+1.5,kneeL],["Q",kneeF,kneeL+lower*1.05,anchor+2,lateral+upper*.85],
    ["Q",anchor-2,lateral+upper*1.08,anchor-3,lateral-upper*.68],["Z"]
  ],coat,outline,.92);
  shape(ctx,axis,side,x,footY,scale,[
    ["M",kneeF-1.25,kneeL-lower*.82],["Q",kneeF+1.6,kneeL-lower*1.12,pawF-1.4,pawL-1.55],
    ["Q",pawF+1,pawL-1.35,pawF+1.25,pawL],["Q",pawF+.3,pawL+1.35,pawF-1.3,pawL+1.65],
    ["Q",kneeF+1.5,kneeL+lower*.82,kneeF-1.25,kneeL-lower*.82],["Z"]
  ],coat,outline,.72);
  shape(ctx,axis,side,x,y,scale,[
    ["M",kneeF-2,kneeL-1.8],["Q",kneeF+.4,kneeL-2.7,kneeF+2.1,kneeL-.3],
    ["Q",kneeF+1.8,kneeL+2,kneeF-.4,kneeL+2.2],["Q",kneeF-2.5,kneeL+1,kneeF-2,kneeL-1.8],["Z"]
  ],hind?"#77796c":"#858474",null,.5,.92);
  drawPaw(ctx,axis,side,x,footY,scale,pawF,pawL,lift,hind?"#555a53":"#62665d",outline);
  furStroke(ctx,axis,side,x,y,scale,anchor-1,lateral-upper*.45,3.8,-.6,"rgba(224,211,185,.66)",.7,.8);
  furStroke(ctx,axis,side,x,footY,scale,kneeF+1,kneeL-lower*.38,2.4,.4,"rgba(218,207,184,.48)",.55,.8);
}

/** Layered quadruped rig projected through isometric world axes; no whole-body bitmap rotation. */
export function drawWolfRig(ctx,x,y,agent,zoom=1,tileWidth=48,tileHeight=24){
  const directions=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
  const facingIndex=((agent.facingIndex??4)%8+8)%8,fallback=directions[facingIndex];
  const fx=Number.isFinite(agent.facingX)?agent.facingX:fallback[0],fy=Number.isFinite(agent.facingY)?agent.facingY:fallback[1];
  let ax=(fx-fy)*tileWidth*.5,ay=(fx+fy)*tileHeight*.5;
  const axisLength=Math.hypot(ax,ay)||1;ax/=axisLength;ay/=axisLength;
  const views=[
    {length:.9,width:1.18,headLength:.82,headWidth:1.22,eyePair:1},
    {length:1.01,width:1.04,headLength:.94,headWidth:1.1,eyePair:.55},
    {length:1.13,width:.91,headLength:1.1,headWidth:.91,eyePair:0},
    {length:1.02,width:1.05,headLength:1.02,headWidth:1.08,eyePair:.55},
    {length:.9,width:1.18,headLength:.84,headWidth:1.22,eyePair:1},
    {length:1.02,width:1.05,headLength:1.02,headWidth:1.08,eyePair:.55},
    {length:1.13,width:.91,headLength:1.1,headWidth:.91,eyePair:0},
    {length:1.01,width:1.04,headLength:.94,headWidth:1.1,eyePair:.55}
  ][facingIndex];
  const axis={x:ax*views.length,y:ay*views.length},side={x:-ay*views.width,y:ax*views.width};
  const headAxis={x:axis.x*views.headLength,y:axis.y*views.headLength},headSide={x:side.x*views.headWidth,y:side.y*views.headWidth};
  const n=zoom,t=Number.isFinite(agent.animationTime)?agent.animationTime:0;
  const speed=Math.hypot(agent.velocityX??0,agent.velocityY??0),moving=speed>.035&&!["idle","wait"].includes(agent.state);
  const gait=clamp(speed/Math.max(.1,agent.speed??2),.2,1.4),stride=t*8.6*gait,breath=Math.sin(t*2.05);
  const near=side.y>=0?1:-1,far=-near,bob=moving?Math.abs(Math.sin(stride*2))*.85:Math.max(0,breath)*.32;
  const bodyY=y-6*n-bob*n,headY=y-8.5*n-bob*n;

  ctx.save();
  ctx.fillStyle="rgba(8,10,9,.36)";ctx.beginPath();ctx.ellipse(x+side.x*1.2*n,y+2.1*n,34*n,8.2*n,Math.atan2(axis.y,axis.x),0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(10,12,10,.16)";ctx.beginPath();ctx.ellipse(x+side.x*1.5*n,y+1.2*n,23*n,4.4*n,Math.atan2(axis.y,axis.x),0,Math.PI*2);ctx.fill();

  const coat=ctx.createLinearGradient(x-25*n,y-26*n,x+29*n,y+18*n);
  coat.addColorStop(0,"#d7c8aa");coat.addColorStop(.2,"#b5aa92");coat.addColorStop(.48,"#858879");coat.addColorStop(.76,"#62685f");coat.addColorStop(1,"#3d4540");
  const shoulder=ctx.createLinearGradient(x+8*n,y-22*n,x+27*n,y+17*n);
  shoulder.addColorStop(0,"#d4c5a7");shoulder.addColorStop(.32,"#a69b83");shoulder.addColorStop(.7,"#77796d");shoulder.addColorStop(1,"#454d47");
  const leg=ctx.createLinearGradient(x-7*n,y-7*n,x+8*n,y+13*n);
  leg.addColorStop(0,"#c0b49a");leg.addColorStop(.42,"#898879");leg.addColorStop(1,"#444b44");
  const outline="#30342f";

  // Far-side legs sit behind the ribcage.
  drawLeg(ctx,axis,side,x,y-1*n,n,-24,far*7,stride+Math.PI,"hind",leg,outline);
  drawLeg(ctx,axis,side,x,y-1*n,n,20,far*7,stride,"fore",leg,outline);

  // Thick, tapered tail hangs naturally toward the hocks.
  const wag=Math.sin(t*2.7)*(moving?1.25:1.65);
  shape(ctx,axis,side,x,bodyY,n,[
    ["M",-31,-1],["Q",-39,-4+wag,-47,-3+wag],["Q",-54,-1+wag,-58,4+wag],
    ["Q",-57,10+wag,-51,10+wag],["Q",-44,8+wag,-38,5],["Q",-32,4,-29,2],["Z"]
  ],coat,outline,1.35);
  shape(ctx,axis,side,x,bodyY,n,[["M",-48,1+wag],["Q",-54,3+wag,-55,7+wag],["Q",-51,8+wag,-47,5+wag],["Z"]],"#4a514b",null);
  furStroke(ctx,axis,side,x,bodyY,n,-53,4+wag,8,1,"rgba(221,209,185,.66)",1,.85);
  furStroke(ctx,axis,side,x,bodyY,n,-50,7+wag,7,.6,"rgba(36,42,37,.58)",.8,.85);

  // Deep ribcage, tucked waist and rounded muscular haunch form the primary body volume.
  shape(ctx,axis,side,x,bodyY,n,[
    ["M",-35,-1],["Q",-34,-11,-24,-13],["Q",-17,-15,-9,-11],["Q",1,-12,10,-11],
    ["Q",20,-12,28,-6],["Q",34,-1,29,7],["Q",23,13,13,11],["Q",4,9,-4,10],
    ["Q",-16,12,-27,8],["Q",-36,6,-35,-1],["Z"]
  ],coat,outline,1.35);
  shape(ctx,axis,side,x,bodyY,n,[
    ["M",-31,-7],["Q",-23,-14,-13,-12],["Q",-2,-13,8,-11],["Q",19,-12,27,-5],
    ["Q",17,-5,7,-4],["Q",-6,-3,-18,-5],["Z"]
  ],"rgba(56,62,55,.72)",null);
  shape(ctx,axis,side,x,bodyY,n,[
    ["M",-27,3],["Q",-17,8,-5,6],["Q",7,8,20,4],["Q",25,4,27,1],
    ["Q",19,12,7,10],["Q",-11,12,-25,7],["Z"]
  ],"rgba(190,176,148,.62)",null);
  shape(ctx,axis,side,x,bodyY,n,[
    ["M",-21,8],["Q",-9,13,4,11],["Q",16,12,24,6],["Q",17,15,4,14],["Q",-12,14,-21,8],["Z"]
  ],"rgba(50,57,51,.55)",null);
  shape(ctx,axis,side,x,bodyY,n,[["M",-23,-8],["Q",-12,-12,-2,-10],["Q",12,-11,22,-6]],null,"rgba(239,225,199,.72)",1.05);
  for(let rib=0;rib<3;rib++)furStroke(ctx,axis,side,x,bodyY,n,3+rib*5,-5,5,.9,"rgba(44,49,43,.34)",.7,.75);

  // Near legs overlap the torso and remain independently articulated.
  drawLeg(ctx,axis,side,x,y-1*n,n,-24,near*8,stride+Math.PI,"hind",leg,outline);
  drawLeg(ctx,axis,side,x,y-1*n,n,20,near*8,stride,"fore",leg,outline);

  // Shoulder mass and chest ruff blend the neck into the ribcage.
  shape(ctx,axis,side,x,bodyY,n,[
    ["M",13,-8],["Q",20,-15,28,-11],["Q",36,-8,38,1],["Q",35,10,27,13],
    ["Q",17,12,12,5],["Q",9,-1,13,-8],["Z"]
  ],shoulder,outline,1.25);
  shape(ctx,axis,side,x,bodyY,n,[["M",22,-9],["Q",30,-12,35,-5],["Q",31,-2,28,5],["Q",24,9,20,3],["Z"]],"#c4b598",null);
  for(let i=0;i<7;i++){const f=20+i*2.25;shape(ctx,axis,side,x,bodyY,n,[["M",f,-5],["Q",f+2,1,f+1,7+i%2*2],["Q",f+4,3,f+4,-2]],i%2?"#77796c":"#a79c84",null);}

  // Neck, skull, cheek and long tapered muzzle are distinct anatomical masses.
  shape(ctx,headAxis,headSide,x,headY,n,[["M",25,-7],["Q",31,-13,39,-10],["Q",46,-7,47,1],["Q",43,9,35,9],["Q",27,6,24,0],["Z"]],shoulder,outline,1.15);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",29,4],["Q",37,10,44,4],["Q",42,11,36,13],["Q",30,10,29,4],["Z"]],"#d1c2a5",null);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",37,-6],["Q",39,-14,48,-14],["Q",57,-12,59,-5],["Q",59,3,51,7],["Q",42,8,37,2],["Z"]],shoulder,outline,1.1);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",44,3],["Q",52,7,59,1],["Q",58,8,51,10],["Q",45,9,44,3],["Z"]],"#d2c3a7",null);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",52,-3],["Q",60,-6,68,-3],["Q",73,0,69,4],["Q",62,7,54,4],["Q",49,1,52,-3],["Z"]],"#b9ad95",outline,.85);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",55,3],["Q",63,7,70,3],["Q",67,9,59,8],["Q",55,7,55,3],["Z"]],"#e0d1b6",null);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",68,-3],["Q",73,-4,74,0],["Q",73,4,69,4],["Q",66,1,68,-3],["Z"]],"#252a25",outline,.65);

  // Small upright ears with warm inner fur.
  shape(ctx,headAxis,headSide,x,headY,n,[["M",39,-11],["Q",37,-19,42,-25],["Q",48,-24,49,-14],["Q",46,-9,39,-11],["Z"]],"#596057",outline,.95);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",42,-19],["Q",41,-14,44,-13],["Q",46,-15,45,-20],["Z"]],"#b78372",null);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",51,-10],["Q",52,-17,57,-19],["Q",62,-15,59,-8],["Q",55,-5,51,-10],["Z"]],"#65695e",outline,.85,.82);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",55,-15],["Q",56,-11,57,-10],["Q",59,-12,57,-16],["Z"]],"#a9796d",null);

  // Eyes sit under a strong brow; front/rear views reveal both sides.
  for(const sign of [near,far]){
    const visibility=sign===near?1:views.eyePair;if(visibility<=.08)continue;
    const eye=project(headAxis,headSide,50,sign*4.25,n,x,headY);
    ctx.save();ctx.globalAlpha*=visibility;
    ctx.fillStyle="#3b342b";ctx.beginPath();ctx.ellipse(eye[0],eye[1],2.1*n,1.45*n,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#d8a34e";ctx.beginPath();ctx.ellipse(eye[0]+axis.x*.25*n,eye[1]+axis.y*.25*n,1.1*n,.92*n,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#1d211e";ctx.beginPath();ctx.ellipse(eye[0]+axis.x*.55*n,eye[1]+axis.y*.55*n,.48*n,.85*n,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="rgba(255,244,218,.85)";ctx.beginPath();ctx.arc(eye[0]-.35*n,eye[1]-.35*n,.35*n,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  shape(ctx,headAxis,headSide,x,headY,n,[["M",56,5],["Q",64,10,70,5]],null,"rgba(48,43,37,.8)",.8);
  shape(ctx,headAxis,headSide,x,headY,n,[["M",49,-7],["Q",58,-9,66,-5]],null,"rgba(235,222,198,.65)",.9);
  for(let i=0;i<3;i++)furStroke(ctx,headAxis,headSide,x,headY,n,60,5+i*.7,5,.55,"rgba(74,65,54,.58)",.42,.85);

  // Fine directional guard hairs, shoulder locks and haunch feathering.
  for(let i=0;i<18;i++){const f=-29+i*3.1,l=-10+((i*7)%5)*.8;furStroke(ctx,axis,side,x,bodyY,n,f,l,3.5+(i%3)*.65,-.65,i%3===0?"rgba(230,218,194,.62)":"rgba(39,46,40,.43)",.58,.82);}
  for(let i=0;i<12;i++){const f=-24+i*4.2;furStroke(ctx,axis,side,x,bodyY,n,f,8+(i%3)*.45,3.8,.65,i%2?"rgba(223,211,188,.42)":"rgba(43,49,43,.35)",.52,.8);}
  for(let i=0;i<5;i++){const f=-29+i*2.8;shape(ctx,axis,side,x,bodyY,n,[["M",f,7],["Q",f+1,12,f+4,13],["Q",f+2,9,f+3,7]],i%2?"#77796d":"#a39a84",null,.55,.9);}
  for(let i=0;i<6;i++){const f=17+i*2.5;shape(ctx,axis,side,x,bodyY,n,[["M",f,9],["Q",f+2,14,f+4,15],["Q",f+3,10,f+3,8]],i%2?"#62685f":"#b3a78e",null,.55,.9);}
  furStroke(ctx,headAxis,headSide,x,headY,n,40,-10,7,-1,"rgba(242,229,203,.72)",.85,.9);
  furStroke(ctx,headAxis,headSide,x,headY,n,47,-11,6,-.6,"rgba(229,216,190,.65)",.7,.9);
  furStroke(ctx,headAxis,headSide,x,headY,n,52,7,7,.6,"rgba(247,235,212,.62)",.65,.85);
  if(!moving)furStroke(ctx,axis,side,x,bodyY,n,-4,-10-breath*.35,11,-.4,"rgba(245,231,205,.36)",.7,.75);
  ctx.restore();
}
