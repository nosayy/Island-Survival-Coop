import { FLOOR_HEIGHT_PX } from "../math/isometric.js";
import { WolfRig } from "./WolfRig.js";
import { DeerRig } from "./DeerRig.js";
import { drawPlayerRig } from "./PlayerRig.js";

const WOLF_VISUAL_SCALE = 0.66;
const DEER_VISUAL_SCALE = 0.72;



export function getRoomBoundaryEndpoints(x,y,side,halfWidth,halfHeight){
  const normalized=({n:"north",e:"east",s:"south",w:"west"})[side]??side;
  const edges={north:[[x,y-halfHeight],[x+halfWidth,y]],east:[[x+halfWidth,y],[x,y+halfHeight]],south:[[x,y+halfHeight],[x-halfWidth,y]],west:[[x-halfWidth,y],[x,y-halfHeight]]};
  return edges[normalized]??edges.south;
}
function polygonIntersectsRect(polygon,rect){
  const corners=[[rect.left,rect.top],[rect.right,rect.top],[rect.right,rect.bottom],[rect.left,rect.bottom]],axes=[[1,0],[0,1]];
  for(let i=0;i<polygon.length;i++){const a=polygon[i],b=polygon[(i+1)%polygon.length],dx=b[0]-a[0],dy=b[1]-a[1];if(Math.abs(dx)+Math.abs(dy)>1e-8)axes.push([-dy,dx]);}
  for(const [ax,ay] of axes){let amin=Infinity,amax=-Infinity,bmin=Infinity,bmax=-Infinity;
    for(const [x,y] of polygon){const v=x*ax+y*ay;amin=Math.min(amin,v);amax=Math.max(amax,v);}
    for(const [x,y] of corners){const v=x*ax+y*ay;bmin=Math.min(bmin,v);bmax=Math.max(bmax,v);}
    if(amax<bmin-1e-6||bmax<amin-1e-6)return false;
  }return true;
}
export function getPlayerBuildingOcclusion(building,player,{tileWidth=48,tileHeight=24,elevationStep=16,floorHeight=FLOOR_HEIGHT_PX,playerHalfWidth=9,playerTop=22,playerBottom=6.5}={}){
  const occludedPieceIds=new Set();if(!building||!player)return {occluded:false,occludedPieceIds};
  const bounds=building.bounds;if(bounds&&player.x>=bounds.minX&&player.x<bounds.maxX&&player.y>=bounds.minY&&player.y<bounds.maxY)return {occluded:false,occludedPieceIds};
  const floorLevel=player.floorLevel??0,playerDepth=player.x+player.y;
  const project=(x,y,elevation,wz)=>[(x-y)*tileWidth*.5,(x+y)*tileHeight*.5-elevation*elevationStep-wz];
  const pp=project(player.x,player.y,player.elevation??building.terrainElevation??0,player.wz??floorLevel*floorHeight);
  const rect={left:pp[0]-playerHalfWidth,right:pp[0]+playerHalfWidth,top:pp[1]-playerTop,bottom:pp[1]+playerBottom},hw=tileWidth*.5,hh=tileHeight*.5;
  for(const piece of building.pieces){
    const boundary=["wall","window","door","railing"].includes(piece.type);
    const surface=piece.type==="floor"||piece.type==="roof";
    if(!boundary&&!surface)continue;
    // In this fixed isometric camera, larger x+y is closer to the camera.
    // Ignore geometry behind the player: only an actual foreground blocker
    // can trigger exterior X-ray.
    const pieceX=Number.isFinite(piece.x)?piece.x:piece.gx+.5;
    const pieceY=Number.isFinite(piece.y)?piece.y:piece.gy+.5;
    if(pieceX+pieceY<=playerDepth+.05)continue;
    if(surface&&piece.floorLevel<=floorLevel)continue;
    const base=project(pieceX,pieceY,piece.terrainElevation??building.terrainElevation??0,piece.floorLevel*floorHeight);
    let polygon=null;
    if(surface)polygon=[[base[0],base[1]-hh],[base[0]+hw,base[1]],[base[0],base[1]+hh],[base[0]-hw,base[1]]];
    else {
      const [a,b]=getRoomBoundaryEndpoints(base[0],base[1],piece.orientation.toLowerCase(),hw,hh);
      const h=piece.type==="railing"?13:piece.type==="door"?floorHeight*.82:floorHeight;
      polygon=[a,b,[b[0],b[1]-h],[a[0],a[1]-h]];
    }
    if(polygon&&polygonIntersectsRect(polygon,rect))occludedPieceIds.add(piece.id);
  }
  return {occluded:occludedPieceIds.size>0,occludedPieceIds};
}

export function getRenderEntityDepth(entity, player = null) {
  if (!entity) return 0;
  if (entity.type === "room-roof") return -1000;
  if (entity.type === "room-stairs" && entity.modelPiece?.isLanding) return -500;
  if (entity.type === "room-wall" || entity.type === "room-door" || entity.type === "room-railing") {
    return (entity.x ?? entity.pivotWorldX ?? 0) + (entity.y ?? entity.pivotWorldY ?? 0);
  }
  if (entity.type === "room-stairs") {
    const g = entity.stairGeometry ?? entity.modelPiece?.stairGeometry;
    const deltas = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
    const [dx, dy] = deltas[g?.direction ?? entity.orientation ?? "E"] ?? [1, 0];
    const len = Math.max(1, g?.length ?? 2);
    const midX = (entity.pivotWorldX ?? entity.x ?? 0) + dx * (len * 0.5);
    const midY = (entity.pivotWorldY ?? entity.y ?? 0) + dy * (len * 0.5);
    let depth = midX + midY - 0.005;
    if (player?.onStairs && entity.modelPiece?.stairId && entity.modelPiece.stairId === player.stairId) {
      const playerDepth = (player.x ?? 0) + (player.y ?? 0) + 0.001;
      depth = Math.min(depth, playerDepth - 0.01);
    }
    return depth;
  }
  const base = (entity.pivotWorldX ?? entity.x ?? 0) + (entity.pivotWorldY ?? entity.y ?? 0);
  if (entity.type === "room-light") return base - 0.01;
  if (entity.type === "player") return base + 0.001;
  return base;
}

export function isExteriorInFrontOfBuilding(entity, buildingBounds) {
  if (!entity || !buildingBounds || entity.modelPiece || (entity.floorLevel ?? 0) !== 0) return false;
  const x = entity.pivotWorldX ?? entity.x ?? 0;
  const y = entity.pivotWorldY ?? entity.y ?? 0;
  return (x >= buildingBounds.maxX && y >= buildingBounds.minY - 1) ||
    (y >= buildingBounds.maxY && x >= buildingBounds.minX - 1);
}

export function intersectsViewportRect(x, y, halfWidth, halfHeight, viewportWidth, viewportHeight) {
  return x + halfWidth >= 0 && x - halfWidth <= viewportWidth &&
    y + halfHeight >= 0 && y - halfHeight <= viewportHeight;
}

export function getTerrainCullVerticalBounds(baseY, tileHeight, elevationStep, zoom, corners, sideDrop = 0) {
  return getTerrainCullVerticalBoundsInto({},baseY,tileHeight,elevationStep,zoom,corners,sideDrop);
}
export function getTerrainCullVerticalBoundsInto(out,baseY,tileHeight,elevationStep,zoom,corners,sideDrop=0) {
  let maxCorner=0;
  if(corners)for(let i=0;i<4;i++){const v=corners[i];if(Number.isFinite(v)&&v>maxCorner)maxCorner=v}
  const half=tileHeight*zoom/2,top=half+maxCorner*elevationStep*zoom+2,bottom=half+Math.max(0,sideDrop)*elevationStep*zoom+2;
  out.centerY=baseY+(bottom-top)/2;out.halfHeight=(top+bottom)/2;return out
}



function drawIsoBox(ctx,x,y,halfW,halfH,height,colors,lineWidth=1){
  const n=[x,y-halfH],e=[x+halfW,y],s=[x,y+halfH],w=[x-halfW,y];
  const nt=[n[0],n[1]-height],et=[e[0],e[1]-height],st=[s[0],s[1]-height],wt=[w[0],w[1]-height];
  const polygon=(points,fill,stroke="#34271d")=>{
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
  };
  polygon([e,s,st,et],colors.right);
  polygon([s,w,wt,st],colors.left);
  polygon([nt,et,st,wt],colors.top,colors.edge??"#34271d");
  ctx.strokeStyle=colors.highlight??"rgba(255,235,199,.3)";
  ctx.lineWidth=Math.max(.65,lineWidth*.7);
  ctx.beginPath();ctx.moveTo(nt[0],nt[1]);ctx.lineTo(et[0],et[1]);ctx.stroke();
}
const MATERIALS = Object.freeze({water:"#14465f",shallow:"#3bb3b0",wetSand:"#a8976f",sand:"#d8c088",grass:"#5d8e52",forest:"#386d46",rock:"#747c78",cliff:"#5b6260",peak:"#9da49f"});

export function buildElevationFaces(
  x, baseY, tileWidth, tileHeight, elevation, eastDrop = 0, southDrop = 0, cornerElevations = null, elevationStep = 7
) {
  const halfW = tileWidth / 2;
  const halfH = tileHeight / 2;
  const corners = Array.isArray(cornerElevations) && cornerElevations.length === 4
    ? cornerElevations.map(value => Math.max(0, Number.isFinite(value) ? value : elevation))
    : [elevation, elevation, elevation, elevation];
  const north = [x, baseY - halfH - corners[0] * elevationStep];
  const east = [x + halfW, baseY - corners[1] * elevationStep];
  const south = [x, baseY + halfH - corners[2] * elevationStep];
  const west = [x - halfW, baseY - corners[3] * elevationStep];
  const faces = [];
  if (eastDrop > 0.65) {
    const drop = eastDrop * elevationStep;
    faces.push({ side: "east", points: [east, south, [south[0], south[1] + drop], [east[0], east[1] + drop]] });
  }
  if (southDrop > 0.65) {
    const drop = southDrop * elevationStep;
    faces.push({ side: "south", points: [south, west, [west[0], west[1] + drop], [south[0], south[1] + drop]] });
  }
  return faces;
}

function drawWolfPaw(ctx,x,y,angle,scale=1,alpha=.35){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(scale,scale*.72);
  ctx.fillStyle=`rgba(22, 32, 24, ${alpha})`;

  // Central pad.
  ctx.beginPath();
  ctx.moveTo(-2.6,0);
  ctx.quadraticCurveTo(-2.2,-1.8,-.5,-1.5);
  ctx.quadraticCurveTo(.8,0,-.5,1.5);
  ctx.quadraticCurveTo(-2.2,1.8,-2.6,0);
  ctx.fill();

  // Four toes with subtle claw tips.
  const toes=[
    {x:1.9,y:-.95,rx:1.15,ry:.7},
    {x:1.9,y:.95,rx:1.15,ry:.7},
    {x:.7,y:-2.2,rx:1.05,ry:.65},
    {x:.7,y:2.2,rx:1.05,ry:.65}
  ];
  for(const toe of toes){
    ctx.beginPath();
    ctx.ellipse(toe.x,toe.y,toe.rx,toe.ry,0,0,Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(toe.x+toe.rx*.9,toe.y-.2);
    ctx.lineTo(toe.x+toe.rx+.65,toe.y);
    ctx.lineTo(toe.x+toe.rx*.9,toe.y+.2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDeerHoof(ctx,x,y,angle,scale=1,alpha=.35){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(scale,scale*.72);
  ctx.fillStyle=`rgba(22, 32, 24, ${alpha})`;

  // Left half of the cloven hoof.
  ctx.beginPath();
  ctx.moveTo(-2.6,-.45);
  ctx.quadraticCurveTo(-2.2,-2,-.1,-1.85);
  ctx.quadraticCurveTo(1.8,-1.5,2.9,-.35);
  ctx.quadraticCurveTo(.8,-.25,-2.6,-.45);
  ctx.closePath();
  ctx.fill();

  // Right half of the cloven hoof.
  ctx.beginPath();
  ctx.moveTo(-2.6,.45);
  ctx.quadraticCurveTo(-2.2,2,-.1,1.85);
  ctx.quadraticCurveTo(1.8,1.5,2.9,.35);
  ctx.quadraticCurveTo(.8,.25,-2.6,.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHumanFootprint(ctx,x,y,angle,scale=1,alpha=.35,side=1){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  // Opposite feet mirror across the travel axis, so the pair reads as a
  // natural left/right human gait rather than two identical stamps.
  ctx.scale(scale,scale*.72*(side<0?-1:1));
  ctx.fillStyle=`rgba(22, 32, 24, ${alpha})`;

  // Heel-to-ball sole: broad heel, narrow medial arch and broad forefoot.
  ctx.beginPath();
  ctx.moveTo(-5.7,-1.05);
  ctx.quadraticCurveTo(-5.8,-2.35,-3.9,-2.55);
  ctx.quadraticCurveTo(-2.1,-2.7,-.55,-2.05);
  ctx.quadraticCurveTo(1.15,-2.85,3.35,-2.55);
  ctx.quadraticCurveTo(5.25,-2.1,5.55,-.75);
  ctx.quadraticCurveTo(5.9,.8,4.35,2.05);
  ctx.quadraticCurveTo(2.8,3.05,.95,2.45);
  ctx.quadraticCurveTo(-1.35,1.72,-2.85,2.2);
  ctx.quadraticCurveTo(-5.1,2.65,-5.7,1.15);
  ctx.quadraticCurveTo(-6,.05,-5.7,-1.05);
  ctx.closePath();
  ctx.fill();

  // Pressure zones: heel and metatarsal ball, with the arch left lighter.
  ctx.globalAlpha*=.58;
  ctx.beginPath();
  ctx.ellipse(-4.35,0,.95,1.35,-.08,0,Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2.85,0,1.55,2.05,.02,0,Math.PI*2);
  ctx.fill();

  // Five distinct human toes; the big toe is fuller and set slightly inward.
  const toes=[
    {x:5.25,y:-1.72,rx:.92,ry:.7},
    {x:5.75,y:-.78,rx:.72,ry:.58},
    {x:5.9,y:.12,rx:.65,ry:.53},
    {x:5.55,y:1.02,rx:.58,ry:.48},
    {x:5.12,y:1.82,rx:.5,ry:.42}
  ];
  ctx.globalAlpha/= .58;
  for(const toe of toes){
    ctx.beginPath();
    ctx.ellipse(toe.x,toe.y,toe.rx,toe.ry,-.08,0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

export class Canvas2DRenderer {
  constructor(canvas, { tileWidth = 48, tileHeight = 24, elevationStep = 7 } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("Canvas2DRenderer requires a canvas");
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!this.context) throw new Error("Canvas 2D context is unavailable");
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.elevationStep = elevationStep;
    this.dpr = 1;
    this.zoom = 1;
    this.lastDrawCount = 0;
    this.renderScale = 1.5;
    this.sprites = null;
    this.assetPipeline = null;
    this.sunShadow = { offsetX: 3.5, offsetY: 2.2, alpha: 0.24 };
    this.environment = { weather: { id: "clear", rain: 0, fog: 0 }, wind: { x: .6, y: .2, strength: .45 }, time: 0 };
  }

  setSpriteCache(cache) { this.sprites=cache; }
  setAssetPipeline(pipeline) { this.assetPipeline=pipeline; }
  setEnvironment({weather=this.environment.weather,wind=this.environment.wind,time=this.environment.time}={}) {
    this.environment={weather,wind,time:Number.isFinite(time)?time:0};
  }
  setSunShadow({offsetX=3.5,offsetY=2.2,alpha=0.24}={}) {
    this.sunShadow={offsetX,offsetY,alpha};
  }
  setRenderScale(scale) { if(![1,1.5,2].includes(scale))throw new RangeError("Render scale must be 1x, 1.5x or 2x");this.renderScale=scale; }
  resize(cssWidth, cssHeight, dpr = this.renderScale) {
    if (![cssWidth, cssHeight, dpr].every(Number.isFinite) || cssWidth <= 0 || cssHeight <= 0 || dpr <= 0) {
      throw new RangeError("Invalid renderer dimensions or device pixel ratio");
    }
    this.dpr = Math.min(dpr, 2);
    this.canvas.width = Math.round(cssWidth * this.dpr);
    this.canvas.height = Math.round(cssHeight * this.dpr);
    this.canvas.style.width = cssWidth + "px";
    this.canvas.style.height = cssHeight + "px";
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setZoom(zoom) {
    if (!Number.isFinite(zoom) || zoom <= 0) throw new RangeError("Renderer zoom must be positive");
    this.zoom = zoom;
  }

  snap(value) {
    return Math.round(value * this.dpr) / this.dpr;
  }

  clear(width, height) {
    this.context.fillStyle = "#183c49";
    this.context.fillRect(0, 0, width, height);
    this.lastDrawCount = 0;
  }

  drawDiamond(x, y, fill, stroke = null) {
    const ctx = this.context;
    const halfW = this.tileWidth * this.zoom / 2;
    const halfH = this.tileHeight * this.zoom / 2;
    ctx.beginPath();
    ctx.moveTo(this.snap(x), this.snap(y - halfH));
    ctx.lineTo(this.snap(x + halfW), this.snap(y));
    ctx.lineTo(this.snap(x), this.snap(y + halfH));
    ctx.lineTo(this.snap(x - halfW), this.snap(y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    this.lastDrawCount += 1;
  }

  drawTile(x,baseY,material,elevation=0,eastDrop=0,southDrop=0,corners=null,time=0){
    const c=this.context,z=this.zoom,hw=this.tileWidth*z*.5,hh=this.tileHeight*z*.5,step=this.elevationStep*z;
    const c0=corners?corners[0]:elevation,c1=corners?corners[1]:elevation,c2=corners?corners[2]:elevation,c3=corners?corners[3]:elevation;
    const nx=this.snap(x),ny=this.snap(baseY-hh-c0*step),ex=this.snap(x+hw),ey=this.snap(baseY-c1*step),sx=this.snap(x),sy=this.snap(baseY+hh-c2*step),wx=this.snap(x-hw),wy=this.snap(baseY-c3*step);
    if(eastDrop>.65){const d=eastDrop*step;c.beginPath();c.moveTo(ex,ey);c.lineTo(sx,sy);c.lineTo(sx,sy+d);c.lineTo(ex,ey+d);c.closePath();c.fillStyle="#4c514d";c.fill();this.lastDrawCount++}
    if(southDrop>.65){const d=southDrop*step;c.beginPath();c.moveTo(sx,sy);c.lineTo(wx,wy);c.lineTo(wx,wy+d);c.lineTo(sx,sy+d);c.closePath();c.fillStyle="#62675e";c.fill();this.lastDrawCount++}
    const cx=(nx+ex+sx+wx)*.25,cy=(ny+ey+sy+wy)*.25,cover=.6;
    let dx=nx-cx,dy=ny-cy,l=Math.hypot(dx,dy)||1;const ax=this.snap(nx+dx/l*cover),ay=this.snap(ny+dy/l*cover);
    dx=ex-cx;dy=ey-cy;l=Math.hypot(dx,dy)||1;const bx=this.snap(ex+dx/l*cover),by=this.snap(ey+dy/l*cover);
    dx=sx-cx;dy=sy-cy;l=Math.hypot(dx,dy)||1;const cx2=this.snap(sx+dx/l*cover),cy2=this.snap(sy+dy/l*cover);
    dx=wx-cx;dy=wy-cy;l=Math.hypot(dx,dy)||1;const dx2=this.snap(wx+dx/l*cover),dy2=this.snap(wy+dy/l*cover);
    c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineTo(cx2,cy2);c.lineTo(dx2,dy2);c.closePath();c.fillStyle=MATERIALS[material]??MATERIALS.grass;c.fill();if(material==="shallow"||material==="wetSand"){const wave=(time*.7+x*.013+baseY*.009)%1;c.strokeStyle=material==="shallow"?"rgba(194,249,239,.22)":"rgba(236,224,184,.22)";c.lineWidth=.8;c.beginPath();c.moveTo(nx+hw*.42,ny+hh*.2);c.quadraticCurveTo(nx,ny+hh*(.55+wave*.15),nx+hw*.78,ny+hh*.34);c.stroke()}if(material==="shallow"){const pulse=(time*1.1+x*.021+baseY*.017)%1;c.strokeStyle="rgba(226,255,246,"+(.18+(1-pulse)*.25)+")";c.beginPath();c.moveTo(nx-hw*.7,ny+hh*.35);c.quadraticCurveTo(nx,ny+hh*(.55+pulse*.15),nx+hw*.72,ny+hh*.38);c.stroke()}this.lastDrawCount++
  }

  drawSprite(name,x,y,scale=1,width=null,height=null,swayAmount=0){
    const asset=this.assetPipeline?.get(name);
    const environment=this.environment??{};
    const wind=environment.wind??{x:0,y:0,strength:0};
    const windProjection=(wind.x-wind.y)*.5+(wind.x+wind.y)*.12;
    const swayAngle=swayAmount>0
      ? windProjection*(wind.strength??0)*(.28+Math.sin((environment.time??0)*2.1+x*.17+y*.13)*.72)*swayAmount
      : 0;
    const ctx=this.context;
    if(Math.abs(swayAngle)>.0001){ctx.save();ctx.translate(x,y);ctx.rotate(swayAngle);ctx.translate(-x,-y);}
    if(asset){
      const n=scale*(asset.scale??1)*this.zoom;
      const drawW=(width??asset.width)*n,drawH=(height??asset.height)*n;
      const dx=x-drawW*(asset.anchorX??0.5),dy=y-drawH*(asset.anchorY??1);
      if(asset.sw&&asset.sh&&(asset.sx||asset.sy||asset.atlasId)){
        this.context.drawImage(asset.source,asset.sx,asset.sy,asset.sw,asset.sh,dx,dy,drawW,drawH);
      }else{
        this.context.drawImage(asset.source,dx,dy,drawW,drawH);
      }
      this.lastDrawCount++;
      if(Math.abs(swayAngle)>.0001)ctx.restore();
      return;
    }
    const sprite=this.sprites?.get(name);
    if(sprite){
      const n=scale*this.zoom;
      const w=(width??sprite.width??48)*n,h=(height??sprite.height??48)*n;
      this.context.drawImage(sprite,x-w/2,y-h,w,h);
      this.lastDrawCount++;
      if(Math.abs(swayAngle)>.0001)ctx.restore();
      return;
    }
    if(this.assetPipeline){
      this.assetPipeline.recordMissing(name);
      const n=scale*this.zoom,c=this.context;
      c.save();
      c.fillStyle="rgba(220,90,90,.55)";c.strokeStyle="#ffd7b0";c.lineWidth=Math.max(1,n);
      c.beginPath();c.moveTo(x,y-14*n);c.lineTo(x+8*n,y-7*n);c.lineTo(x,y);c.lineTo(x-8*n,y-7*n);c.closePath();
      c.fill();c.stroke();c.restore();
      this.lastDrawCount++;
    }
    if(Math.abs(swayAngle)>.0001)ctx.restore();
  }
  drawTree(x,y,scale=1){this.drawSprite("tree",x,y,scale,64,78,.035)}
  drawBuilding(name,x,y,scale=1,width=64,height=56){this.drawSprite(name,x,y,scale,width,height)}
  drawCampfireFlame(x,y,time=0){
    const c=this.context,n=this.zoom,pulse=.9+Math.sin(time*8)*.1;
    c.save();const glow=c.createRadialGradient(x,y-5*n,1*n,x,y-5*n,24*n);
    glow.addColorStop(0,"rgba(255,174,76,.32)");glow.addColorStop(1,"rgba(255,115,38,0)");
    c.fillStyle=glow;c.beginPath();c.ellipse(x,y-4*n,24*n,16*n,0,0,Math.PI*2);c.fill();
    c.fillStyle="#f28a38";c.beginPath();c.moveTo(x-5*n,y-2*n);c.quadraticCurveTo(x-9*n,y-13*n,x,y-21*n*pulse);c.quadraticCurveTo(x+8*n,y-12*n,x+5*n,y-2*n);c.closePath();c.fill();
    c.fillStyle="#ffd36c";c.beginPath();c.moveTo(x-2*n,y-2*n);c.quadraticCurveTo(x-4*n,y-10*n,x+1*n,y-15*n*pulse);c.quadraticCurveTo(x+5*n,y-8*n,x+3*n,y-2*n);c.closePath();c.fill();c.restore();this.lastDrawCount++;
  }
  drawPalm(x,y,scale=1){this.drawSprite("palm",x,y,scale,68,82,.07)}
  drawPine(x,y,scale=1){this.drawSprite("pine",x,y,scale,60,88,.028)}
  drawBush(x,y,scale=1){this.drawSprite("bush",x,y,scale,88,64,.055)}
  drawBushForeground(x,y,scale=1){this.drawSprite("bush-front",x,y,scale,88,36,.045)}
  drawFern(x,y,scale=1){this.drawSprite("fern",x,y,scale,42,44,.12)}
  drawReeds(x,y,scale=1){this.drawSprite("reeds",x,y,scale,36,46,.15)}
  drawDriftwood(x,y,scale=1){this.drawSprite("driftwood",x,y,scale,56,26)}
  drawFlowers(x,y,scale=1){this.drawSprite("flowers",x,y,scale,30,24)}
  drawRock(x,y,scale=1){this.drawSprite("rock",x,y,scale,48,38)}
  drawBoulder(x,y,scale=1){this.drawSprite("boulder",x,y,scale,66,54)}
  drawPebble(x,y,scale=1){this.drawSprite("pebble",x,y,scale,24,16)}
  drawShell(x,y,scale=1){this.drawSprite("shell",x,y,scale,22,16)}
  drawGrassTuft(x,y,scale=1){this.drawSprite("grass-tuft",x,y,scale,28,26,.18)}
  drawRoots(x,y,scale=1){this.drawSprite("root",x,y,scale,52,24)}
  drawTestEntity(x,y,phase=0){const c=this.context,n=this.zoom;c.fillStyle="#f0b75b";c.beginPath();c.arc(x,y-4*n,4*n,0,Math.PI*2);c.fill();c.strokeStyle="#ffe4a8";c.lineWidth=1;c.beginPath();c.arc(x,y-4*n,(6+Math.sin(phase)*1.2)*n,0,Math.PI*2);c.stroke();this.lastDrawCount++}
  drawFlashlightBeam(x,y,dirX,dirY,worldRange=7,alpha=.16){
    const c=this.context,n=this.zoom,length=Math.hypot(dirX,dirY)||1;
    const vx=(dirX/length-dirY/length)*this.tileWidth*.5*n,vy=(dirX/length+dirY/length)*this.tileHeight*.5*n;
    const mag=Math.hypot(vx,vy)||1,ux=vx/mag,uy=vy/mag,reach=worldRange*this.tileWidth*.5*n,side=reach*.24;
    c.save();c.fillStyle="rgba(255,224,151,"+Math.max(0,Math.min(.3,alpha)).toFixed(3)+")";
    c.beginPath();c.moveTo(x,y);c.lineTo(x+ux*reach-uy*side,y+uy*reach+ux*side);c.lineTo(x+ux*reach+uy*side,y+uy*reach-ux*side);c.closePath();c.fill();c.restore();this.lastDrawCount++;
  }
  drawNoiseRadius(x,y,worldRadius){
    if(!Number.isFinite(worldRadius)||worldRadius<=.01)return;
    const c=this.context,n=this.zoom,rx=worldRadius*this.tileWidth*.5*n,ry=worldRadius*this.tileHeight*.5*n;
    c.save();c.fillStyle="rgba(111,190,205,.045)";c.strokeStyle="rgba(142,218,224,.32)";c.lineWidth=Math.max(.8,.9*n);
    c.beginPath();c.ellipse(x,y+1*n,rx,ry,0,0,Math.PI*2);c.fill();c.stroke();c.restore();this.lastDrawCount++;
  }
  drawTerrainWear(x,y,wear,material="grass"){
    const amount=Math.max(0,Math.min(1,wear));
    if(amount<=.008)return;
    const c=this.context,n=this.zoom,rx=this.tileWidth*.39*n,ry=this.tileHeight*.31*n;
    const strength=Math.sqrt(amount);
    c.save();
    const centerAlpha=(.10+strength*.38).toFixed(3);
    const edgeAlpha=(.035+strength*.17).toFixed(3);
    const soil=material==="sand"?"104,83,56":material==="dirt"?"75,52,34":"67,62,43";
    const gradient=c.createRadialGradient(x,y,0,x,y,Math.max(rx,ry));
    gradient.addColorStop(0,"rgba("+soil+","+centerAlpha+")");
    gradient.addColorStop(.58,"rgba("+soil+","+edgeAlpha+")");
    gradient.addColorStop(1,"rgba(35,45,34,0)");
    c.fillStyle=gradient;c.beginPath();c.ellipse(x,y+1*n,rx,ry,0,0,Math.PI*2);c.fill();
    if(amount>.10){
      c.strokeStyle="rgba(42,35,27,"+(Math.min(.34,.08+strength*.24)).toFixed(3)+")";
      c.lineWidth=Math.max(.7,n*.65);
      c.beginPath();
      c.moveTo(x-rx*.52,y-ry*.12);
      c.quadraticCurveTo(x-rx*.08,y+ry*.36,x+rx*.42,y+ry*.04);
      c.moveTo(x-rx*.34,y+ry*.30);
      c.quadraticCurveTo(x+rx*.02,y+ry*.02,x+rx*.30,y-ry*.22);
      c.stroke();
    }
    c.restore();this.lastDrawCount++;
  }
  drawAnimalTrack(x,y,mark,alpha=1){
    const c=this.context;
    const n=Math.max(.72,this.zoom*1.45);
    const wolf=mark.species==="wolf";
    const fallbackAngle=((mark.facingIndex??4)%8)*Math.PI/4;
    const facingX=Number.isFinite(mark.facingX)?mark.facingX:Math.cos(fallbackAngle);
    const facingY=Number.isFinite(mark.facingY)?mark.facingY:Math.sin(fallbackAngle);
    // Project the world-space travel vector into isometric screen axes.
    const screenX=(facingX-facingY)*this.tileWidth*.5;
    const screenY=(facingX+facingY)*this.tileHeight*.5;

    c.save();
    c.globalAlpha*=Math.max(0,Math.min(1,alpha));
    if(wolf){
      // The wolf paw faces along local +X.
      drawWolfPaw(c,x,y,Math.atan2(screenY,screenX),n,.35);
    }else if(mark.species==="player"){
      // Player tracks are anatomically human: heel, arch, ball and five toes.
      drawHumanFootprint(c,x,y,Math.atan2(screenY,screenX),n,.35,mark.side??1);
    }else{
      // Deer tracks retain their split two-part hoof.
      drawDeerHoof(c,x,y,Math.atan2(screenY,screenX),n,.35);
    }
    c.restore();
    this.lastDrawCount++;
  }
  drawWolf(x,y,agent){
    // AI facingIndex is screen-relative (0=up, 2=right, 4=down, 6=left).
    // Convert world velocity back to screen-space so the supplied rig faces
    // the same direction as the existing AI navigation sprite.
    const movingSpeed=Math.hypot(agent.velocityX??0,agent.velocityY??0);
    const directionIndex=((agent.facingIndex??4)%8+8)%8;
    const angle=movingSpeed>0.035
      ? Math.atan2((agent.velocityX+agent.velocityY)*0.5,agent.velocityX-agent.velocityY)
      : directionIndex*Math.PI/4-Math.PI/2;
    const state=agent.state==="chase"||agent.state==="attack"?"CHASE":
      ["track","search","investigate"].includes(agent.state)?"TRACK":
      ["alert","avoid_fire"].includes(agent.state)?"ALERT":"PATROL";
    WolfRig.draw(this.context,x,y,{
      angle,
      speed:agent.isDead?0:movingSpeed,
      time:agent.animationTime??0,
      scale:this.zoom*WOLF_VISUAL_SCALE,
      state:agent.isDead?"TRACK":state,
      coat:agent.coat??"grey"
    });
    const ctx=this.context,n=this.zoom;
    if(Number.isFinite(agent.maxHealth)&&agent.maxHealth>0){
      const ratio=Math.max(0,Math.min(1,(agent.health??agent.maxHealth)/agent.maxHealth));
      const width=24*n,height=Math.max(2.4,3.2*n),left=x-width*.5,top=y-31*n;
      ctx.save();
      if((agent.hitFlashTimer??0)>0){
        ctx.globalAlpha=Math.min(.62,agent.hitFlashTimer*3.1);
        ctx.fillStyle="#fff4e8";ctx.beginPath();ctx.ellipse(x,y-15*n,17*n,7*n,0,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.fillStyle="rgba(12,15,16,.86)";ctx.fillRect(left,top,width,height);
      ctx.fillStyle=ratio>.6?"#79c875":ratio>.3?"#e2b65b":"#d75b55";
      ctx.fillRect(left+1,top+1,Math.max(0,(width-2)*ratio),Math.max(1,height-2));
      ctx.strokeStyle="rgba(240,245,236,.88)";ctx.lineWidth=Math.max(.55,.7*n);ctx.strokeRect(left,top,width,height);
      ctx.restore();
    }
    this.lastDrawCount++;
  }
  drawDeer(x,y,agent){
    const movingSpeed=Math.hypot(agent.velocityX??0,agent.velocityY??0);
    const directionIndex=((agent.facingIndex??4)%8+8)%8;
    const angle=movingSpeed>0.035
      ? Math.atan2((agent.velocityX+agent.velocityY)*0.5,agent.velocityX-agent.velocityY)
      : directionIndex*Math.PI/4-Math.PI/2;
    const state=agent.state==="flee"?"FLEE":
      agent.state==="alert"?"ALERT":
      ["track","search","investigate"].includes(agent.state)?"TRACK":
      ["chase","attack"].includes(agent.state)?"CHASE":"PATROL";
    DeerRig.draw(this.context,x,y,{
      angle,
      speed:movingSpeed,
      time:agent.animationTime??0,
      scale:this.zoom*DEER_VISUAL_SCALE,
      state,
      antlers:agent.hasAntlers??agent.antlers??agent.coat!=="doe"
    });
    this.lastDrawCount++;
  }

  drawAiAgent(x,y,agent){
    if(agent.species==="wolf"||agent.type==="wolf"){this.drawWolf(x,y,agent);return}
    if(agent.species==="deer"||agent.type==="deer"){this.drawDeer(x,y,agent);return}
    const c=this.context,n=this.zoom,animal=Boolean(agent.animalProfile);
    c.save();c.fillStyle="rgba(0,0,0,.28)";c.beginPath();c.ellipse(x,y+2*n,9*n,4.5*n,0,0,Math.PI*2);c.fill();
    const color=agent.state==="chase"?"#e05656":agent.state==="flee"?"#e8c66a":agent.animalProfile==="shy"?"#79a96b":agent.state==="patrol"?"#4ea8de":"#a8dadc";
    c.fillStyle=color;c.beginPath();c.arc(x,y-9*n,7*n,0,Math.PI*2);c.fill();c.strokeStyle="#1d3557";c.lineWidth=1.4*n;c.stroke();
    c.fillStyle="#fff";c.font="bold "+(10*n)+"px system-ui";c.textAlign="center";c.textBaseline="middle";
    const label=agent.state==="chase"?"!":agent.state==="flee"?"↗":animal?"J":agent.type==="guard"?"G":"AI";
    c.fillText(label,x,y-9*n);c.restore();this.lastDrawCount++;
  }

  drawShoreline(x,y,material,time=0){const c=this.context,n=this.zoom,p=(time*.8+x*.013+y*.017)%1;c.save();c.strokeStyle=material==="shallow"?"rgba(226,255,247,"+(.2+(1-p)*.35)+")":"rgba(244,231,190,.25)";c.lineWidth=Math.max(.6,n*.8);c.beginPath();c.ellipse(x,y+3*n,(8+p*8)*n,(2+p*2)*n,0,0,Math.PI*2);c.stroke();c.restore();this.lastDrawCount++}
  drawRoomFloor(x,y){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5;
    this.drawDiamond(x,y,"#8b7456",null);
    // Subtle contact shadow along the two rear edges; no tile outline/grid.
    c.save();c.globalAlpha*=.15;c.fillStyle="#17130f";
    c.beginPath();c.moveTo(x,y-hh);c.lineTo(x+hw,y);c.lineTo(x+hw,y+2*n);c.lineTo(x,y-hh+2*n);c.closePath();c.fill();
    c.beginPath();c.moveTo(x,y-hh);c.lineTo(x-hw,y);c.lineTo(x-hw,y+2*n);c.lineTo(x,y-hh+2*n);c.closePath();c.fill();
    c.restore();
  }
  drawRoomRoof(x,y){
    const c=this.context,n=this.zoom,halfW=this.tileWidth*n*.5,halfH=this.tileHeight*n*.5,thickness=6*n;
    c.save();
    // Overhang cornice slab gives the roof volume and edge depth.
    drawIsoBox(c,x,y,halfW*1.03,halfH*1.03,thickness,{
      top:"#777064",left:"#41413c",right:"#59564e",edge:"#2c2b26",
      highlight:"rgba(238,226,199,.38)"
    },Math.max(.8,n));
    // Clipped standing-seam metal/membrane ribbing across the roof plane.
    c.save();
    c.beginPath();
    c.moveTo(x,y-halfH-thickness);c.lineTo(x+halfW,y-thickness);
    c.lineTo(x,y+halfH-thickness);c.lineTo(x-halfW,y-thickness);c.closePath();c.clip();
    c.strokeStyle="rgba(34,32,28,.36)";c.lineWidth=Math.max(.85*n,.6);
    for(const offset of [-.5,-.16,.16,.5]){
      const seamY=y-thickness+offset*halfH;
      c.beginPath();c.moveTo(x-halfW*.78,seamY);c.lineTo(x+halfW*.78,seamY);c.stroke();
    }
    c.strokeStyle="rgba(234,224,200,.2)";c.lineWidth=Math.max(.75*n,.5);
    c.beginPath();c.moveTo(x-halfW*.48,y-thickness-halfH*.48);c.lineTo(x+halfW*.48,y-thickness+halfH*.48);c.stroke();
    c.restore();
    c.restore();this.lastDrawCount++;
  }
  drawRoomWall(x,y,side,alpha=1,windowed=false,cutaway=false,cornerPosts=null,showWallJoints=true){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5;
    const floorHeight=FLOOR_HEIGHT_PX*n;
    const normalized=({n:"north",e:"east",s:"south",w:"west"})[side]??side;
    const edge=getRoomBoundaryEndpoints(x,y,normalized,hw,hh);
    const [a,b]=edge;
    const wallHeight=cutaway?Math.max(4*n,3):floorHeight;
    const topA=[a[0],a[1]-wallHeight],topB=[b[0],b[1]-wallHeight];
    const shade=normalized==="north"?.85:normalized==="west"?.92:normalized==="east"?.98:1;
    // Interior view uses warm plaster; exterior view uses weathered cedar siding.
    const isInterior=!showWallJoints;
    const wallColor=isInterior
      ? (normalized==="north"?"#aba08a":normalized==="west"?"#b8ad96":"#c4b9a2")
      : (normalized==="north"?"#76543d":normalized==="west"?"#806047":"#96704d");
    const inwardMap={
      north:[0,hh*.14],
      west:[hw*.14,0],
      east:[-hw*.14,0],
      south:[0,-hh*.14]
    };
    const [capX,capY]=inwardMap[normalized]??[0,-hh*.12];

    c.save();
    // Preserve exact primary cutaway quad geometry (baseA - topA === 4 at zoom=1).
    c.globalAlpha=cutaway?1:alpha;
    c.fillStyle=wallColor;
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(topB[0],topB[1]);c.lineTo(topA[0],topA[1]);c.closePath();c.fill();
    if(shade<1){
      c.fillStyle="rgba(20,14,10,"+((1-shade)*(isInterior?.5:1)).toFixed(3)+")";
      c.fill();
    }

    if(!cutaway){
      c.save();
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
      c.lineTo(topB[0],topB[1]);c.lineTo(topA[0],topA[1]);c.closePath();c.clip();
      if(isInterior){
        // Interior architectural wainscot dado + warm timber lower paneling.
        const wainscotFrac=0.36;
        const wA=[a[0],a[1]-wallHeight*wainscotFrac],wB=[b[0],b[1]-wallHeight*wainscotFrac];
        c.fillStyle=normalized==="north"?"#624632":"#73533b";
        c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(wB[0],wB[1]);c.lineTo(wA[0],wA[1]);c.closePath();c.fill();
        // Subtle vertical wainscot stiles.
        c.strokeStyle="rgba(34,22,14,.22)";c.lineWidth=Math.max(.75*n,.55);
        for(let s=1;s<=3;s++){
          const st=s/4,px=a[0]+(b[0]-a[0])*st,py=a[1]+(b[1]-a[1])*st;
          c.beginPath();c.moveTo(px,py);c.lineTo(px,py-wallHeight*wainscotFrac);c.stroke();
        }
        // Chair rail molding + highlight edge.
        c.strokeStyle="#422d1e";c.lineWidth=Math.max(2*n,1.2);
        c.beginPath();c.moveTo(wA[0],wA[1]+.8*n);c.lineTo(wB[0],wB[1]+.8*n);c.stroke();
        c.strokeStyle="#b38a5e";c.lineWidth=Math.max(1.2*n,.8);
        c.beginPath();c.moveTo(wA[0],wA[1]);c.lineTo(wB[0],wB[1]);c.stroke();
        // Subtle ceiling AO along upper wall edge.
        c.strokeStyle="rgba(26,20,14,.18)";c.lineWidth=Math.max(3*n,1.6);
        c.beginPath();c.moveTo(topA[0],topA[1]+1.2*n);c.lineTo(topB[0],topB[1]+1.2*n);c.stroke();
      } else {
        // Exterior weathered clapboard siding courses + exterior panel joints.
        c.strokeStyle="rgba(35,24,17,.24)";c.lineWidth=Math.max(.85*n,.6);
        for(let course=1;course<=7;course++){
          const t=course/8;
          const ax=a[0]+(topA[0]-a[0])*t,ay=a[1]+(topA[1]-a[1])*t;
          const bx=b[0]+(topB[0]-b[0])*t,by=b[1]+(topB[1]-b[1])*t;
          c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
        }
        c.strokeStyle="rgba(229,199,157,.12)";c.lineWidth=Math.max(.7*n,.5);
        for(let seam=1;seam<=2;seam++){
          const t=seam/3,px=a[0]+(b[0]-a[0])*t,py=a[1]+(b[1]-a[1])*t;
          c.beginPath();c.moveTo(px,py);c.lineTo(px,py-wallHeight);c.stroke();
        }
      }
      c.restore();
    }

    // Distinct dark foundation plinth / interior skirting baseboard.
    const plinthDepth=3*n;
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
    c.lineTo(b[0],b[1]+plinthDepth);c.lineTo(a[0],a[1]+plinthDepth);c.closePath();
    c.fillStyle="#3d2b20";c.fill();
    c.strokeStyle="rgba(190,151,105,.55)";c.lineWidth=Math.max(.85*n,.65);
    c.beginPath();c.moveTo(a[0],a[1]+.65*n);c.lineTo(b[0],b[1]+.65*n);c.stroke();
    c.strokeStyle="#493526";c.lineWidth=Math.max(2*n,1.4);
    c.beginPath();c.moveTo(a[0],a[1]-1*n);c.lineTo(b[0],b[1]-1*n);c.stroke();

    if(cutaway){
      // 3D isometric cutaway top cap gives sliced front walls crisp architectural thickness.
      const capA=[topA[0]+capX,topA[1]+capY],capB=[topB[0]+capX,topB[1]+capY];
      c.fillStyle="#c9a87d";
      c.beginPath();c.moveTo(topA[0],topA[1]);c.lineTo(topB[0],topB[1]);c.lineTo(capB[0],capB[1]);c.lineTo(capA[0],capA[1]);c.closePath();c.fill();
      c.strokeStyle="#211710";c.lineWidth=Math.max(1.8*n,1.2);
      c.beginPath();c.moveTo(topA[0],topA[1]);c.lineTo(topB[0],topB[1]);c.lineTo(capB[0],capB[1]);c.lineTo(capA[0],capA[1]);c.closePath();c.stroke();
    }else{
      const capA=[topA[0]+capX*.7,topA[1]+capY*.7],capB=[topB[0]+capX*.7,topB[1]+capY*.7];
      c.fillStyle=isInterior?"#9b8e77":"#8b6a4b";
      c.beginPath();c.moveTo(topA[0],topA[1]);c.lineTo(topB[0],topB[1]);c.lineTo(capB[0],capB[1]);c.lineTo(capA[0],capA[1]);c.closePath();c.fill();
      c.strokeStyle="rgba(225,194,151,.72)";c.lineWidth=Math.max(1*n,.8);
      c.beginPath();c.moveTo(topA[0],topA[1]);c.lineTo(topB[0],topB[1]);c.stroke();
    }

    const postW=Math.max(4*n,3);
    const edgeX=b[0]-a[0],edgeY=b[1]-a[1],edgeLength=Math.hypot(edgeX,edgeY)||1;
    const tangent=[edgeX/edgeLength,edgeY/edgeLength],normal=[-tangent[1],tangent[0]];
    for(const {point:p,enabled} of [{point:a,enabled:cornerPosts?.start},{point:b,enabled:cornerPosts?.end}]){
      if(!enabled) continue;
      const corners=[
        [p[0]-tangent[0]*postW*.5-normal[0]*postW*.5,p[1]-tangent[1]*postW*.5-normal[1]*postW*.5],
        [p[0]+tangent[0]*postW*.5-normal[0]*postW*.5,p[1]+tangent[1]*postW*.5-normal[1]*postW*.5],
        [p[0]+tangent[0]*postW*.5+normal[0]*postW*.5,p[1]+tangent[1]*postW*.5+normal[1]*postW*.5],
        [p[0]-tangent[0]*postW*.5+normal[0]*postW*.5,p[1]-tangent[1]*postW*.5+normal[1]*postW*.5]
      ];
      c.fillStyle="#493526";c.beginPath();c.moveTo(corners[0][0],corners[0][1]);for(let i=1;i<4;i++)c.lineTo(corners[i][0],corners[i][1]);c.closePath();c.fill();
      c.fillStyle="#60452f";c.beginPath();c.moveTo(corners[1][0],corners[1][1]);c.lineTo(corners[2][0],corners[2][1]);c.lineTo(corners[2][0],corners[2][1]-wallHeight);c.lineTo(corners[1][0],corners[1][1]-wallHeight);c.closePath();c.fill();
      c.fillStyle="#76563a";c.beginPath();c.moveTo(corners[0][0],corners[0][1]);c.lineTo(corners[1][0],corners[1][1]);c.lineTo(corners[1][0],corners[1][1]-wallHeight);c.lineTo(corners[0][0],corners[0][1]-wallHeight);c.closePath();c.fill();
      c.fillStyle="#a27a53";c.beginPath();c.moveTo(corners[0][0],corners[0][1]-wallHeight);for(let i=1;i<4;i++)c.lineTo(corners[i][0],corners[i][1]-wallHeight);c.closePath();c.fill();
      c.strokeStyle="rgba(225,194,151,.55)";c.lineWidth=Math.max(.8*n,.6);c.beginPath();c.moveTo(corners[0][0],corners[0][1]-wallHeight);c.lineTo(corners[3][0],corners[3][1]-wallHeight);c.stroke();
    }
    if(windowed&&!cutaway){
      const t=.5,wx=a[0]+(b[0]-a[0])*t,wy=a[1]+(b[1]-a[1])*t;
      const alongX=(b[0]-a[0])*.22,alongY=(b[1]-a[1])*.22;
      const lowY=wy-wallHeight*.38,highY=wy-wallHeight*.78;
      const pts=[[wx-alongX,lowY-alongY],[wx+alongX,lowY+alongY],[wx+alongX,highY+alongY],[wx-alongX,highY-alongY]];
      c.fillStyle="rgba(20,14,10,.78)";c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fill();
      const center=pts.reduce((p,v)=>[p[0]+v[0]/4,p[1]+v[1]/4],[0,0]);
      const inset=pts.map(p=>[center[0]+(p[0]-center[0])*.82,center[1]+(p[1]-center[1])*.82]);
      c.fillStyle="#523a29";c.beginPath();c.moveTo(...inset[0]);for(let i=1;i<inset.length;i++)c.lineTo(...inset[i]);c.closePath();c.fill();
      const glass=inset.map(p=>[center[0]+(p[0]-center[0])*.86,center[1]+(p[1]-center[1])*.86]);
      c.fillStyle="#72acc0";c.beginPath();c.moveTo(...glass[0]);for(let i=1;i<glass.length;i++)c.lineTo(...glass[i]);c.closePath();c.fill();
      // Sky highlight streak + 4-pane window mullions.
      c.fillStyle="rgba(232,250,255,.36)";c.beginPath();
      c.moveTo(glass[3][0],glass[3][1]);c.lineTo(glass[2][0],glass[2][1]);
      c.lineTo(center[0]+(glass[2][0]-center[0])*.32,center[1]+(glass[2][1]-center[1])*.32);
      c.lineTo(center[0]+(glass[3][0]-center[0])*.32,center[1]+(glass[3][1]-center[1])*.32);c.closePath();c.fill();
      c.strokeStyle="#c9a06f";c.lineWidth=Math.max(2*n,1.2);c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.stroke();
      const midTop=[(glass[2][0]+glass[3][0])*.5,(glass[2][1]+glass[3][1])*.5];
      const midBot=[(glass[0][0]+glass[1][0])*.5,(glass[0][1]+glass[1][1])*.5];
      const midL=[(glass[0][0]+glass[3][0])*.5,(glass[0][1]+glass[3][1])*.5];
      const midR=[(glass[1][0]+glass[2][0])*.5,(glass[1][1]+glass[2][1])*.5];
      c.strokeStyle="#4b3525";c.lineWidth=Math.max(1.4*n,.9);
      c.beginPath();c.moveTo(...midBot);c.lineTo(...midTop);c.moveTo(...midL);c.lineTo(...midR);c.stroke();
      // Projecting wooden windowsill ledge.
      c.fillStyle="#b68c5e";
      c.beginPath();c.moveTo(pts[0][0],pts[0][1]+1*n);c.lineTo(pts[1][0],pts[1][1]+1*n);
      c.lineTo(pts[1][0],pts[1][1]+3.5*n);c.lineTo(pts[0][0],pts[0][1]+3.5*n);c.closePath();c.fill();
      c.strokeStyle="#39281c";c.lineWidth=Math.max(.8*n,.6);c.stroke();
    }
    c.restore();this.lastDrawCount++;
  }
  drawRoomDoor(x,y,side,isOpen=false,cutaway=false,showWallJoints=true){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5,h=FLOOR_HEIGHT_PX*n;
    const normalized=({n:"north",e:"east",s:"south",w:"west"})[side]??side;
    const [a,b]=getRoomBoundaryEndpoints(x,y,normalized,hw,hh);
    const pt=(t,z=0)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-z];
    const quad=(p0,p1,p2,p3,fill,stroke=null,lw=1)=>{
      c.beginPath();c.moveTo(...p0);c.lineTo(...p1);c.lineTo(...p2);c.lineTo(...p3);c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
    };
    const isInterior=!showWallJoints;
    const wallTopColor=isInterior
      ? (normalized==="north"?"#aba08a":normalized==="west"?"#b8ad96":"#c4b9a2")
      : (normalized==="north"?"#76543d":normalized==="west"?"#806047":"#96704d");
    const wainscotColor=normalized==="north"?"#624632":"#73533b";
    const inwardMap={north:[0,hh*.14],west:[hw*.14,0],east:[-hw*.14,0],south:[0,-hh*.14]};
    const [capX,capY]=inwardMap[normalized]??[0,-hh*.12];
    const openT0=0.23,openT1=0.77;
    const doorHeight=cutaway?Math.max(4*n,3):h*.82;

    c.save();
    if(cutaway){
      c.globalAlpha=1;
      // Cutaway doorway: render left and right wall stubs cleanly leaving a clear doorway pass-through.
      for(const [t0,t1] of [[0,openT0],[openT1,1]]){
        const ba=pt(t0,0),bb=pt(t1,0),tb=pt(t1,doorHeight),ta=pt(t0,doorHeight);
        quad(ba,bb,tb,ta,wallTopColor);
        quad(ba,bb,pt(t1,-3*n),pt(t0,-3*n),"#3d2b20");
        quad(ta,tb,[tb[0]+capX,tb[1]+capY],[ta[0]+capX,ta[1]+capY],"#c9a87d","#211710",Math.max(1.5*n,1));
      }
      // Low threshold sill marks the door opening cleanly.
      quad(pt(openT0,0),pt(openT1,0),pt(openT1,-2*n),pt(openT0,-2*n),isOpen?"#6d5239":"#4a3525");
      if(!isOpen){
        quad(pt(openT0,doorHeight*.65),pt(openT1,doorHeight*.65),pt(openT1,doorHeight*1.15),pt(openT0,doorHeight*1.15),"#9e6e44","#211710",Math.max(1*n,.8));
      }
      c.restore();this.lastDrawCount++;return;
    }

    // 1. Surrounding wall flanks + upper header transom above the doorway (fixes wall gaps).
    const renderWallSegment=(t0,t1,z0,z1)=>{
      if(isInterior){
        const wH=h*.36;
        if(z0<wH){
          quad(pt(t0,z0),pt(t1,z0),pt(t1,Math.min(z1,wH)),pt(t0,Math.min(z1,wH)),wainscotColor);
        }
        if(z1>wH){
          quad(pt(t0,Math.max(z0,wH)),pt(t1,Math.max(z0,wH)),pt(t1,z1),pt(t0,z1),wallTopColor);
        }
        if(z0<=wH&&z1>=wH){
          c.strokeStyle="#b38a5e";c.lineWidth=Math.max(1.1*n,.7);
          c.beginPath();c.moveTo(...pt(t0,wH));c.lineTo(...pt(t1,wH));c.stroke();
        }
      }else{
        quad(pt(t0,z0),pt(t1,z0),pt(t1,z1),pt(t0,z1),wallTopColor);
      }
      quad(pt(t0,h),pt(t1,h),[pt(t1,h)[0]+capX*.7,pt(t1,h)[1]+capY*.7],[pt(t0,h)[0]+capX*.7,pt(t0,h)[1]+capY*.7],isInterior?"#9b8e77":"#8b6a4b");
    };
    renderWallSegment(0,openT0,0,h);
    renderWallSegment(openT1,1,0,h);
    renderWallSegment(openT0,openT1,doorHeight,h);
    quad(pt(0,0),pt(openT0,0),pt(openT0,-3*n),pt(0,-3*n),"#3d2b20");
    quad(pt(openT1,0),pt(1,0),pt(1,-3*n),pt(openT1,-3*n),"#3d2b20");

    // 2. Isometric doorframe (left jamb, right jamb, and wall-aligned upper lintel).
    const jambW=0.045,lintelH=3.2*n;
    quad(pt(openT0,0),pt(openT0+jambW,0),pt(openT0+jambW,doorHeight),pt(openT0,doorHeight),"#563c29");
    quad(pt(openT1-jambW,0),pt(openT1,0),pt(openT1,doorHeight),pt(openT1-jambW,doorHeight),"#a87c4f");
    quad(pt(openT0,doorHeight-lintelH),pt(openT1,doorHeight-lintelH),pt(openT1,doorHeight),pt(openT0,doorHeight),"#7c5638","#3a281b",Math.max(.8*n,.6));
    quad(pt(openT0,0),pt(openT1,0),pt(openT1,-2.2*n),pt(openT0,-2.2*n),"#493526");

    // 3. Door leaf: recessed wooden paneled door when closed, swung 90Â° inward into room when open.
    const innerT0=openT0+jambW,innerT1=openT1-jambW,leafH=doorHeight-lintelH;
    if(isOpen){
      const leafInward={
        north:[-hw*.46,hh*.46],
        south:[hw*.46,-hh*.46],
        west:[hw*.46,hh*.46],
        east:[-hw*.46,-hh*.46]
      }[normalized]??[hw*.42,-hh*.42];
      const hBase=pt(innerT0,0),sBase=[hBase[0]+leafInward[0],hBase[1]+leafInward[1]];
      const hTop=[hBase[0],hBase[1]-leafH],sTop=[sBase[0],sBase[1]-leafH];
      quad(hBase,sBase,sTop,hTop,"#865937","#c49a68",Math.max(1.1*n,.8));
      // Panel inset & brass handle on opened door.
      const midTop=[(hTop[0]+sTop[0])*.5,(hTop[1]+sTop[1])*.5];
      c.strokeStyle="#543722";c.lineWidth=Math.max(1*n,.7);
      c.beginPath();c.moveTo(midTop[0],midTop[1]+6*n);c.lineTo(midTop[0],(hBase[1]+sBase[1])*.5-6*n);c.stroke();
      c.fillStyle="#e0be80";c.beginPath();c.arc(hBase[0]+leafInward[0]*.78,hBase[1]+leafInward[1]*.78-leafH*.45,Math.max(1.4*n,.9),0,Math.PI*2);c.fill();
    }else{
      const d0=pt(innerT0,0),d1=pt(innerT1,0),d2=pt(innerT1,leafH),d3=pt(innerT0,leafH);
      quad(d0,d1,d2,d3,"#8c5c37","#472f1e",Math.max(.9*n,.7));
      // Upper and lower recessed wood panels.
      for(const [zA,zB] of [[.12,.45],[.54,.88]]){
        const pA=pt(innerT0+.06,leafH*zA),pB=pt(innerT1-.06,leafH*zA),pC=pt(innerT1-.06,leafH*zB),pD=pt(innerT0+.06,leafH*zB);
        quad(pA,pB,pC,pD,"#774d2d","rgba(220,178,128,.35)",Math.max(.8*n,.55));
      }
      const knobPt=pt(innerT1-.09,leafH*.44);
      c.fillStyle="#dfc084";c.beginPath();c.arc(knobPt[0],knobPt[1],Math.max(1.6*n,1),0,Math.PI*2);c.fill();
    }
    c.restore();this.lastDrawCount++;
  }
  drawRoomFurniture(x,y,type){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5;
    c.save();
    // Preserves caller globalAlpha for dimmed/X-ray rooms; casts grounded shadow ellipse.
    c.fillStyle="rgba(0,0,0,.22)";c.beginPath();c.ellipse(x,y+4.5*n,13*n,6.5*n,0,0,Math.PI*2);c.fill();

    const iso=(u,v,z=0)=>[x+(u-v)*hw,y+(u+v)*hh-z*n];
    const poly=(pts,fill,stroke=null,lw=Math.max(.75*n,.55))=>{
      c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
      c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
    };
    // True tile-aligned isometric box: u in [-.5,.5], v in [-.5,.5], z in px.
    const isoBox=(u0,v0,u1,v1,z0,z1,colors)=>{
      const e0=iso(u1,v0,z0),s0=iso(u1,v1,z0),w0=iso(u0,v1,z0);
      const n1=iso(u0,v0,z1),e1=iso(u1,v0,z1),s1=iso(u1,v1,z1),w1=iso(u0,v1,z1);
      const edge=colors.edge??"#342419";
      poly([w0,s0,s1,w1],colors.left,edge);
      poly([s0,e0,e1,s1],colors.right,edge);
      poly([n1,e1,s1,w1],colors.top,edge);
      if(colors.highlight!==false){
        c.strokeStyle=colors.highlight??"rgba(255,235,199,.3)";
        c.lineWidth=Math.max(.65*n,.5);
        c.beginPath();c.moveTo(n1[0],n1[1]);c.lineTo(e1[0],e1[1]);c.stroke();
      }
    };

    const timber={top:"#9c7249",left:"#62442f",right:"#7c5639",edge:"#3b291e"};
    const paleWood={top:"#bf9767",left:"#7b573b",right:"#98724b",edge:"#493322"};

    if(type==="chest"){
      isoBox(-.28,-.22,.28,.22,0,9,timber);
      isoBox(-.30,-.24,.30,.24,9,12,paleWood);
      // Iron corner straps & brass clasp.
      for(const u of [-.22,.22]){
        const a=iso(u,-.24,12),b=iso(u,.24,12),d=iso(u,.24,9);
        c.strokeStyle="#4d5254";c.lineWidth=Math.max(1.4*n,.9);
        c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.stroke();
      }
      const clasp=iso(0,.25,8.5);
      c.fillStyle="#dbb770";c.fillRect(clasp[0]-1.5*n,clasp[1]-1.5*n,3*n,3.2*n);
    }else if(type==="table"){
      for(const [lu,lv] of [[-.32,-.26],[.24,-.26],[-.32,.18],[.24,.18]]){
        isoBox(lu,lv,lu+.08,lv+.08,0,11,{top:"#8b623f",left:"#4b3525",right:"#69482f",edge:"#36261a"});
      }
      isoBox(-.36,-.30,.36,.30,11,14,paleWood);
      // Center table runner & ceramic cup.
      poly([iso(-.10,-.29,14.2),iso(.10,-.29,14.2),iso(.10,.29,14.2),iso(-.10,.29,14.2)],"#87493c");
      const cup=iso(.14,.04,15.5);
      c.fillStyle="#dfd8c8";c.beginPath();c.arc(cup[0],cup[1],2*n,0,Math.PI*2);c.fill();
      c.strokeStyle="#543824";c.lineWidth=Math.max(.7*n,.5);c.stroke();
    }else if(type==="sofa"){
      const fabric={top:"#5c736b",left:"#374c45",right:"#496259",edge:"#253530"};
      const cushion={top:"#748b80",left:"#465d54",right:"#5b756b",edge:"#293b35"};
      isoBox(-.38,-.30,.38,.28,0,5,{top:"#4d3728",left:"#332319",right:"#402d20",edge:"#241710"});
      isoBox(-.38,-.30,.38,-.10,5,15,fabric);
      isoBox(-.38,-.12,-.24,.28,5,11,cushion);
      isoBox(.24,-.12,.38,.28,5,11,cushion);
      isoBox(-.24,-.10,.0,.26,5,8.5,cushion);
      isoBox(0,-.10,.24,.26,5,8.5,cushion);
      // Accent throw pillow.
      isoBox(-.23,-.10,-.08,.06,8.5,11.5,{top:"#b89e78",left:"#7a684f",right:"#9a8363",edge:"#4c3f2e"});
    }else if(type==="bed"){
      const oak={top:"#886240",left:"#513a29",right:"#6b4c35",edge:"#332418"};
      const sheet={top:"#dad3c0",left:"#979688",right:"#b8b3a2",edge:"#636358"};
      const blanket={top:"#556f73",left:"#364d52",right:"#466065",edge:"#26383b"};
      isoBox(-.36,-.40,.36,.40,0,5,oak);
      isoBox(-.36,-.40,.36,-.32,5,18,oak);
      isoBox(-.32,-.32,.32,.36,5,8.5,sheet);
      isoBox(-.32,-.04,.32,.36,6,9.2,blanket);
      // Two angled isometric pillows against the headboard.
      isoBox(-.27,-.28,-.03,-.12,8.5,10.5,{top:"#eee8d8",left:"#b4b0a2",right:"#d2cdc0",edge:"#7a776a"});
      isoBox(.03,-.28,.27,-.12,8.5,10.5,{top:"#eee8d8",left:"#b4b0a2",right:"#d2cdc0",edge:"#7a776a"});
      isoBox(-.36,.34,.36,.40,5,10,oak);
    }else if(type==="wardrobe"){
      isoBox(-.32,-.24,.32,.24,0,22,timber);
      isoBox(-.34,-.26,.34,.26,22,24.5,paleWood);
      // Front double-door seam & carved beveled panels.
      const midTop=iso(0,.245,21),midBot=iso(0,.245,2);
      c.strokeStyle="#3b291e";c.lineWidth=Math.max(1*n,.7);
      c.beginPath();c.moveTo(...midTop);c.lineTo(...midBot);c.stroke();
      for(const [uA,uB] of [[-.26,-.04],[.04,.26]]){
        poly([iso(uA,.243,4),iso(uB,.243,4),iso(uB,.243,19.5),iso(uA,.243,19.5)],null,"rgba(220,182,130,.38)",Math.max(.8*n,.55));
      }
      for(const u of [-.05,.05]){
        const k=iso(u,.248,12);
        c.fillStyle="#dfc084";c.beginPath();c.arc(k[0],k[1],1.1*n,0,Math.PI*2);c.fill();
      }
    }else if(type==="generator"){
      const steel={top:"#7c8a89",left:"#425254",right:"#5b6e70",edge:"#243336"};
      const cage={top:"#c9933b",left:"#8a5f22",right:"#a8762c",edge:"#4c3312"};
      isoBox(-.34,-.26,.34,.26,0,2,cage);
      isoBox(-.30,-.22,.30,.22,2,14,steel);
      // Top red/amber fuel tank + exhaust muffler.
      isoBox(-.24,-.16,.14,.14,14,17.5,{top:"#b84e3d",left:"#732f25",right:"#943e31",edge:"#451b15"});
      isoBox(.16,-.14,.28,.02,14,18,{top:"#636b6c",left:"#373d3e",right:"#4c5455",edge:"#202526"});
      // Side louvre vents & green running LED.
      c.strokeStyle="#b4c4b8";c.lineWidth=Math.max(.85*n,.6);
      for(let v=0;v<4;v++){
        const a=iso(-.24,.225,5+v*2),b=iso(-.02,.225,5+v*2);
        c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
      }
      const gauge=iso(.16,.225,10);
      c.fillStyle="#212d2f";c.fillRect(gauge[0]-2.2*n,gauge[1]-2.2*n,4.4*n,4.4*n);
      c.fillStyle="#66e38f";c.beginPath();c.arc(gauge[0],gauge[1],1.1*n,0,Math.PI*2);c.fill();
    }else{
      isoBox(-.28,-.22,.28,.22,0,9,timber);
    }
    c.restore();this.lastDrawCount++;
  }
  drawRoomStairs(x,y,direction="E",indicator="up",length=2){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5;
    const deltas={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
    const [dx,dy]=deltas[direction]??deltas.E;
    const len=Math.max(1,length),steps=Math.max(8,Math.round(len*5)),stepHeight=FLOOR_HEIGHT_PX/steps;
    const sideHalf=0.38;
    const point=(t,side,z)=>{
      const uAlong=t*len,uPerp=side*sideHalf;
      const wx=dx*uAlong+dy*uPerp,wy=dy*uAlong-dx*uPerp;
      return [x+(wx-wy)*hw,y+(wx+wy)*hh-z*n];
    };
    const poly=(pts,fill,stroke=null,lw=Math.max(.9*n,.65))=>{
      c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
    };

    c.save();c.lineJoin="round";c.lineCap="round";
    // 1. Solid enclosed under-stair carriage & recessed wood paneling.
    poly([point(0,-1,0),point(1,-1,0),point(1,1,0),point(0,1,0)],"#35261c");
    const sideOrder=(dy-dx)>=0?[-1,1]:[1,-1];
    for(const side of sideOrder){
      const cheek=[point(0,side,FLOOR_HEIGHT_PX)];
      for(let i=0;i<steps;i++)cheek.push(point((i+1)/steps,side,FLOOR_HEIGHT_PX-(i+1)*stepHeight));
      cheek.push(point(1,side,0),point(0,side,0));
      poly(cheek,side<0?"#4a3426":"#5d422f","#2d1f16",Math.max(1.1*n,.8));
      // Decorative diagonal carriage brace under the stringer.
      c.strokeStyle="rgba(220,185,136,.24)";c.lineWidth=Math.max(1*n,.7);
      c.beginPath();c.moveTo(...point(0.08,side,FLOOR_HEIGHT_PX*.82));c.lineTo(...point(0.92,side,FLOOR_HEIGHT_PX*.08));c.stroke();
    }

    // 2. Stepped wooden risers + nosing-highlighted treads.
    for(let i=0;i<steps;i++){
      const t0=i/steps,t1=(i+1)/steps,z=FLOOR_HEIGHT_PX-(i+1)*stepHeight,lower=z+stepHeight;
      const a=point(t0,-1,z),b=point(t1,-1,z),d=point(t1,1,z),e=point(t0,1,z);
      poly([point(t0,-1,lower),point(t0,1,lower),e,a],i%2===0?"#63442e":"#724f36","#39291e",Math.max(.8*n,.6));
      poly([a,b,d,e],i%2===0?"#b89162":"#c69e6d","#3c2a1d",Math.max(.85*n,.65));
      c.strokeStyle="rgba(247,225,186,.88)";c.lineWidth=Math.max(1.3*n,.85);
      c.beginPath();c.moveTo(...b);c.lineTo(...d);c.stroke();
    }

    // 3. Turned timber newel posts & continuous sloped handrails aligned to the tile flight.
    for(const side of sideOrder){
      const railPoints=[];
      for(let post=0;post<=4;post++){
        const t=post/4,rampZ=FLOOR_HEIGHT_PX*(1-t);
        const base=point(t,side,rampZ),top=point(t,side,rampZ+11);
        railPoints.push(top);
        c.strokeStyle="#39291e";c.lineWidth=Math.max(2.5*n,1.6);
        c.beginPath();c.moveTo(...base);c.lineTo(...top);c.stroke();
        c.strokeStyle="#b88d5d";c.lineWidth=Math.max(1*n,.7);
        c.beginPath();c.moveTo(base[0]-.4*n,base[1]);c.lineTo(top[0]-.4*n,top[1]);c.stroke();
      }
      c.strokeStyle="#39291e";c.lineWidth=Math.max(3.2*n,2);
      c.beginPath();c.moveTo(...railPoints[0]);for(let i=1;i<railPoints.length;i++)c.lineTo(...railPoints[i]);c.stroke();
      c.strokeStyle="#cc9f6b";c.lineWidth=Math.max(1.35*n,.9);
      c.beginPath();c.moveTo(...railPoints[0]);for(let i=1;i<railPoints.length;i++)c.lineTo(...railPoints[i]);c.stroke();
    }

    const arrowPt=point(0.95,0,0);
    c.font="bold "+(14*n)+"px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.lineWidth=Math.max(2*n,1.3);c.strokeStyle="#332419";c.fillStyle="#fff0c8";
    c.strokeText(indicator==="up"?"\u2191":"\u2193",arrowPt[0],arrowPt[1]-7*n);
    c.fillText(indicator==="up"?"\u2191":"\u2193",arrowPt[0],arrowPt[1]-7*n);
    c.restore();this.lastDrawCount++;
  }
  drawRoomStairOpening(x,y,direction="E",length=2,floorLevel=1){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5;
    const deltas={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
    const [dx,dy]=deltas[direction]??deltas.E;
    const isoPt=(uAlong,uPerp,z=0)=>{
      const wx=dx*uAlong+dy*uPerp,wy=dy*uAlong-dx*uPerp;
      return [x+(wx-wy)*hw,y+(wx+wy)*hh-z*n];
    };
    const fillPoly=(pts,fill,stroke=null,lw=1)=>{
      c.beginPath();c.moveTo(...pts[0]);
      for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
      c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
    };
    const floorColor=floorLevel>=2?"#b3a17e":"#9c8668";
    const cutStart=-0.08,cutEnd=0.46,sideHalf=0.38;
    const rearSide=(dy-dx)>=0?-sideHalf:sideHalf;

    c.save();c.lineJoin="round";c.lineCap="round";
    // 1. Upper landing strip and side floor margins frame the 1-tile cutout seamlessly.
    fillPoly([isoPt(-0.5,-0.5),isoPt(cutStart,-0.5),isoPt(cutStart,0.5),isoPt(-0.5,0.5)],floorColor);
    fillPoly([isoPt(cutStart,-0.5),isoPt(0.5,-0.5),isoPt(0.5,-sideHalf),isoPt(cutStart,-sideHalf)],floorColor);
    fillPoly([isoPt(cutStart,sideHalf),isoPt(0.5,sideHalf),isoPt(0.5,0.5),isoPt(cutStart,0.5)],floorColor);
    fillPoly([isoPt(cutEnd,-sideHalf),isoPt(0.5,-sideHalf),isoPt(0.5,sideHalf),isoPt(cutEnd,sideHalf)],floorColor);
    c.strokeStyle="rgba(36,24,15,.22)";c.lineWidth=Math.max(.8*n,.6);
    for(const seam of [-0.28,0,0.28]){
      const sa=isoPt(-0.48,seam),sb=isoPt(cutStart-0.02,seam);
      c.beginPath();c.moveTo(...sa);c.lineTo(...sb);c.stroke();
    }

    // 2. Clip the recessed descending flight cleanly inside the 1-tile stairwell bay.
    c.save();
    const bay=[isoPt(cutStart,-sideHalf),isoPt(cutEnd,-sideHalf),isoPt(cutEnd,sideHalf),isoPt(cutStart,sideHalf)];
    c.beginPath();c.moveTo(...bay[0]);for(let i=1;i<bay.length;i++)c.lineTo(...bay[i]);c.closePath();
    c.fillStyle="#291d14";c.fill();
    c.clip();

    const slabDepth=20;
    fillPoly([isoPt(cutStart,-sideHalf,0),isoPt(cutStart,sideHalf,0),isoPt(cutStart,sideHalf,-slabDepth),isoPt(cutStart,-sideHalf,-slabDepth)],"#4b3525","#261a12",Math.max(.8*n,.6));
    fillPoly([isoPt(cutStart,rearSide,0),isoPt(cutEnd,rearSide,0),isoPt(cutEnd,rearSide,-slabDepth),isoPt(cutStart,rearSide,-slabDepth)],"#3b2a1e","#261a12",Math.max(.8*n,.6));

    const treads=4,stepLen=(cutEnd-cutStart)/treads,dropPerStep=4.4;
    for(let i=0;i<treads;i++){
      const u0=cutStart+i*stepLen,u1=u0+stepLen;
      const topZ=-(i+1)*dropPerStep,prevZ=-i*dropPerStep;
      fillPoly([isoPt(u0,-sideHalf,prevZ),isoPt(u0,sideHalf,prevZ),isoPt(u0,sideHalf,topZ),isoPt(u0,-sideHalf,topZ)],i%2===0?"#5d402c":"#6b4b34","#2c1e15",Math.max(.7*n,.6));
      fillPoly([isoPt(u0,-sideHalf,topZ),isoPt(u1,-sideHalf,topZ),isoPt(u1,sideHalf,topZ),isoPt(u0,sideHalf,topZ)],i===0?"#c29b6a":i===1?"#a68055":i===2?"#866542":"#684e34","#e3c396",Math.max(.7*n,.6));
    }
    c.restore();

    // 3. Flush threshold lip + 3D timber stairwell curb framing the cutout cleanly.
    const tA=isoPt(cutStart,-sideHalf,0),tB=isoPt(cutStart,sideHalf,0);
    c.strokeStyle="#493526";c.lineWidth=Math.max(2*n,1.2);
    c.beginPath();c.moveTo(...tA);c.lineTo(...tB);c.stroke();
    c.strokeStyle="#dfc192";c.lineWidth=Math.max(.9*n,.65);
    c.beginPath();c.moveTo(tA[0],tA[1]-.5*n);c.lineTo(tB[0],tB[1]-.5*n);c.stroke();
    for(const [aAlong,aPerp,bAlong,bPerp] of [
      [cutStart,-sideHalf,cutEnd,-sideHalf],
      [cutStart,sideHalf,cutEnd,sideHalf],
      [cutEnd,-sideHalf,cutEnd,sideHalf]
    ]){
      const p0=isoPt(aAlong,aPerp,2.2),p1=isoPt(bAlong,bPerp,2.2);
      c.strokeStyle="#39291e";c.lineWidth=Math.max(2.6*n,1.5);
      c.beginPath();c.moveTo(...p0);c.lineTo(...p1);c.stroke();
      c.strokeStyle="#c99f6c";c.lineWidth=Math.max(1.1*n,.7);
      c.beginPath();c.moveTo(p0[0],p0[1]-.4*n);c.lineTo(p1[0],p1[1]-.4*n);c.stroke();
    }

    const ind=isoPt(-0.29,0,0);
    c.font="bold "+(10.5*n)+"px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.fillStyle="#fff0c8";c.strokeStyle="#302117";c.lineWidth=Math.max(2*n,1);
    c.strokeText("\u2193",ind[0],ind[1]);c.fillText("\u2193",ind[0],ind[1]);
    c.restore();this.lastDrawCount++;
  }
  drawRoomRailing(x,y,side="north",cutaway=false){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5,[a,b]=getRoomBoundaryEndpoints(x,y,side,hw,hh);
    const railHeight=(cutaway?3.5:13.5)*n,topA=[a[0],a[1]-railHeight],topB=[b[0],b[1]-railHeight];
    c.save();c.lineCap="round";c.lineJoin="round";
    // Base coping curb + vertical balusters + mid-rail + beveled top handrail.
    c.strokeStyle="#5c564a";c.lineWidth=Math.max(2.2*n,1.2);
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
    c.strokeStyle="#433e34";c.lineWidth=Math.max(1.6*n,1);
    for(let i=0;i<=4;i++){
      const t=i/4,bx=a[0]+(b[0]-a[0])*t,by=a[1]+(b[1]-a[1])*t;
      c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by-railHeight);c.stroke();
    }
    if(!cutaway){
      c.strokeStyle="#8b8473";c.lineWidth=Math.max(1.1*n,.75);
      c.beginPath();c.moveTo(a[0],a[1]-railHeight*.52);c.lineTo(b[0],b[1]-railHeight*.52);c.stroke();
    }
    c.strokeStyle="#3d362c";c.lineWidth=Math.max(2.6*n,1.5);
    c.beginPath();c.moveTo(...topA);c.lineTo(...topB);c.stroke();
    c.strokeStyle="#e0d8c0";c.lineWidth=Math.max(1.2*n,.8);
    c.beginPath();c.moveTo(topA[0],topA[1]-.4*n);c.lineTo(topB[0],topB[1]-.4*n);c.stroke();
    c.restore();this.lastDrawCount++;
  }
  drawRoomLight(x,y,radius=3,intensity=.5){
    const c=this.context,n=this.zoom,r=radius*18*n,a=Math.max(0,Math.min(.5,intensity));
    c.save();c.globalAlpha=a;c.fillStyle="rgba(255,215,132,.16)";
    c.beginPath();c.arc(x,y-10*n,r,0,Math.PI*2);c.fill();
    c.globalAlpha=a*.55;c.fillStyle="rgba(255,225,164,.2)";
    c.beginPath();c.arc(x,y-10*n,r*.58,0,Math.PI*2);c.fill();
    c.globalAlpha=a*.25;c.fillStyle="rgba(255,238,197,.3)";
    c.beginPath();c.arc(x,y-10*n,r*.24,0,Math.PI*2);c.fill();
    c.restore();this.lastDrawCount++;
  }

  drawWall(x,y){
    const c=this.context,n=this.zoom;
    const lx=x-12*n,ly=y-6*n,rx=x+12*n,ry=y+6*n,rt=ry-12*n,lt=ly-12*n;
    c.beginPath();c.moveTo(lx,ly);c.lineTo(rx,ry);c.lineTo(rx,rt);c.lineTo(lx,lt);c.closePath();
    c.fillStyle="#79583b";c.fill();c.strokeStyle="rgba(25,28,24,.65)";c.lineWidth=Math.max(.7,n);c.stroke();
    c.beginPath();c.moveTo(lx,lt);c.lineTo(rx,rt);c.strokeStyle="#c29a65";c.stroke();this.lastDrawCount++
  }

  drawWeatherOverlay(width,height,time=this.environment.time,weather=this.environment.weather,wind=this.environment.wind){
    const c=this.context,rain=Math.max(0,Math.min(1,weather?.rain??0)),fog=Math.max(0,Math.min(1,weather?.fog??0));
    if(rain>0){
      c.save();c.fillStyle="rgba(8,18,27,"+(rain*.13).toFixed(3)+")";c.fillRect(0,0,width,height);
      c.strokeStyle="rgba(190,216,225,"+(rain*.34).toFixed(3)+")";c.lineWidth=.8;
      const windLean=((wind?.x??0)-(wind?.y??0))*.5;
      const count=Math.round(72+rain*56),phase=time*190;
      for(let i=0;i<count;i++){
        const seed=i*73.17;
        const x=((seed*17+phase*(.72+rain*.28))%(width+70))-35;
        const y=((seed*31+phase*1.8)%(height+70))-35;
        const length=5+((i*13)%7)*.7;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+2+windLean*5,y+length);c.stroke();
      }
      c.restore();
    }
    if(fog>0){
      c.save();c.fillStyle="rgba(174,190,192,"+(fog*.105).toFixed(3)+")";c.fillRect(0,0,width,height);
      for(let i=0;i<5;i++){
        const cx=((i*197+time*(7+i*1.4))%(width+240))-120;
        const cy=height*(.18+(i%3)*.31)+Math.sin(time*.12+i)*18;
        const radius=Math.max(width,height)*(.22+(i%2)*.07);
        const gradient=c.createRadialGradient(cx,cy,0,cx,cy,radius);
        gradient.addColorStop(0,"rgba(218,228,226,"+(fog*.16).toFixed(3)+")");
        gradient.addColorStop(1,"rgba(218,228,226,0)");
        c.fillStyle=gradient;c.fillRect(cx-radius,cy-radius,radius*2,radius*2);
      }
      c.restore();
    }
    if(rain>0||fog>0)this.lastDrawCount++;
  }
  drawPlayer(x,y,terrain="grass",rippleTime=0,facingIndex=4,motion={}){
    const vectors=[[0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]];
    const [faceX,faceY]=vectors[((facingIndex%8)+8)%8];
    const crouch=motion.state==="CROUCH"?1:0;
    const sun=this.sunShadow??{offsetX:3.5,offsetY:2.2,alpha:.25};
    if(sun.alpha>.01){
      const ctx=this.context,n=this.zoom;
      ctx.save();
      ctx.fillStyle="rgba(10,14,18,"+sun.alpha.toFixed(3)+")";
      ctx.beginPath();
      ctx.ellipse(x+sun.offsetX*n,y+sun.offsetY*n,(6.2+crouch*.8)*n,3.1*n,0,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    if(terrain==="shallow"){
      const pulse=(rippleTime*2.4)%1,c=this.context,n=this.zoom;
      c.save();c.strokeStyle="rgba(160,245,245,.75)";c.lineWidth=1;c.beginPath();c.ellipse(x,y+2*n,(8+pulse*8)*n,(3+pulse*3)*n,0,0,Math.PI*2);c.stroke();c.restore();
    }
    const playerAlpha=Number.isFinite(motion.alpha)?Math.max(.18,Math.min(1,motion.alpha)):1;
    const ctx=this.context;
    if(playerAlpha<.999){ctx.save();ctx.globalAlpha*=playerAlpha;}
    drawPlayerRig(ctx,x,y,{
      dirAngle:Math.atan2(faceY,faceX),
      speed:Number.isFinite(motion.speed)?motion.speed:(motion.moving?1:0),
      time:Number.isFinite(motion.time)?motion.time:0,
      state:motion.state??(motion.crouching?"CROUCH":motion.sprinting?"RUN":motion.moving?"WALK":"IDLE"),
      attackProgress:motion.attackProgress??0,
      hasBackpack:motion.hasBackpack!==false,
      equipped:motion.equipped??"axe",
      healthRatio:motion.healthRatio??1,
      bleeding:Boolean(motion.bleeding),
      staminaRatio:motion.staminaRatio??1,
      exhausted:Boolean(motion.exhausted),
      backpackLoadRatio:motion.backpackLoadRatio??0,
      scale:this.zoom*1.15
    });
    if(playerAlpha<.999)ctx.restore();
    this.lastDrawCount++;
  }
}
