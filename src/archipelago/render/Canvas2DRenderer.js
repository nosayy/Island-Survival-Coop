import { FLOOR_HEIGHT_PX } from "../math/isometric.js";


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
export function getPlayerBuildingOcclusion(building,player,{tileWidth=48,tileHeight=24,elevationStep=16,floorHeight=FLOOR_HEIGHT_PX,playerHalfWidth=7.5,playerTop=19,playerBottom=5.5}={}){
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
const MATERIALS = Object.freeze({water:"#164b64",shallow:"#37aeb0",wetSand:"#9e946f",sand:"#d0b77f",grass:"#5b8955",forest:"#356b45",rock:"#777d7a"});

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
  }

  setSpriteCache(cache) { this.sprites=cache; }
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

  drawWorldVisibilityMask(visibleCells,island,camera,width,height,opacity=.58) {
    const ctx=this.context;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,width,height);
    const halfW=this.tileWidth*this.zoom*.5+0.6,halfH=this.tileHeight*this.zoom*.5+0.6;
    for(const cell of visibleCells??[]) {
      const comma=cell.indexOf(",");
      const gx=Number(cell.slice(0,comma)),gy=Number(cell.slice(comma+1));
      const tile=island.getTile(gx,gy);
      if(!tile) continue;
      const p=camera.worldToScreen(gx,gy,{elevation:tile.elevation??0});
      ctx.moveTo(p.x,p.y-halfH);
      ctx.lineTo(p.x+halfW,p.y);
      ctx.lineTo(p.x,p.y+halfH);
      ctx.lineTo(p.x-halfW,p.y);
      ctx.closePath();
    }
    ctx.fillStyle="rgba(0,0,0,"+Math.max(0,Math.min(1,opacity))+")";
    ctx.fill("evenodd");
    ctx.restore();
    this.lastDrawCount++;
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

  drawSprite(name,x,y,scale,width,height){const sprite=this.sprites?.get(name);if(sprite){const n=scale*this.zoom;this.context.drawImage(sprite,x-width*n/2,y-height*n,width*n,height*n)}this.lastDrawCount++}
  drawTree(x,y,scale=1){this.drawSprite("tree",x,y,scale,64,78)}
  drawBuilding(name,x,y,scale=1,width=64,height=56){this.drawSprite(name,x,y,scale,width,height)}
  drawPalm(x,y,scale=1){this.drawSprite("palm",x,y,scale,68,82)}
  drawBush(x,y,scale=1){this.drawSprite("bush",x,y,scale,52,36)}
  drawFern(x,y,scale=1){this.drawSprite("fern",x,y,scale,42,44)}
  drawRock(x,y,scale=1){this.drawSprite("rock",x,y,scale,48,38)}
  drawPebble(x,y,scale=1){this.drawSprite("pebble",x,y,scale,24,16)}
  drawShell(x,y,scale=1){this.drawSprite("shell",x,y,scale,22,16)}
  drawGrassTuft(x,y,scale=1){this.drawSprite("grass-tuft",x,y,scale,28,26)}
  drawRoots(x,y,scale=1){this.drawSprite("root",x,y,scale,52,24)}
  drawTestEntity(x,y,phase=0){const c=this.context,n=this.zoom;c.fillStyle="#f0b75b";c.beginPath();c.arc(x,y-4*n,4*n,0,Math.PI*2);c.fill();c.strokeStyle="#ffe4a8";c.lineWidth=1;c.beginPath();c.arc(x,y-4*n,(6+Math.sin(phase)*1.2)*n,0,Math.PI*2);c.stroke();this.lastDrawCount++}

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
    const c=this.context,n=this.zoom,halfW=this.tileWidth*n*.5,halfH=this.tileHeight*n*.5,thickness=5*n;
    c.save();
    // A continuous, shallow slab gives the technical-room roof real edge depth.
    drawIsoBox(c,x,y,halfW,halfH,thickness,{
      top:"#777064",left:"#41413c",right:"#59564e",edge:"#302f2a",
      highlight:"rgba(238,226,199,.34)"
    },Math.max(.8,n));
    // Restrained membrane seams are clipped to the roof plane and do not alter its footprint.
    c.save();
    c.beginPath();
    c.moveTo(x,y-halfH-thickness);c.lineTo(x+halfW,y-thickness);
    c.lineTo(x,y+halfH-thickness);c.lineTo(x-halfW,y-thickness);c.closePath();c.clip();
    c.strokeStyle="rgba(34,32,28,.38)";c.lineWidth=Math.max(.8*n,.6);
    for(const offset of [-.34,0,.34]){
      const seamY=y-thickness+offset*halfH;
      c.beginPath();c.moveTo(x-halfW*.58,seamY);c.lineTo(x+halfW*.58,seamY);c.stroke();
    }
    c.strokeStyle="rgba(226,216,192,.16)";c.lineWidth=Math.max(.7*n,.5);
    c.beginPath();c.moveTo(x-halfW*.42,y-thickness-halfH*.42);c.lineTo(x+halfW*.42,y-thickness+halfH*.42);c.stroke();
    c.restore();
    c.restore();this.lastDrawCount++;
  }
  drawRoomWall(x,y,side,alpha=1,windowed=false,cutaway=false,cornerPosts=null,showWallJoints=true){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5;
    const floorHeight=FLOOR_HEIGHT_PX*n;
    const edge=getRoomBoundaryEndpoints(x,y,side,hw,hh);
    const [a,b]=edge;
    const wallHeight=cutaway?Math.max(4*n,3):floorHeight;
    const topA=[a[0],a[1]-wallHeight],topB=[b[0],b[1]-wallHeight];
    const shade=side==="north"?.82:side==="west"?.88:side==="east"?.98:1;
    const wallColor=side==="north"?"#76543d":side==="west"?"#806047":"#96704d";
    c.save();
    // Wall pieces own their cutaway opacity; the front cutaway remains solid and low.
    c.globalAlpha=cutaway?1:alpha;
    c.fillStyle=wallColor;
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(topB[0],topB[1]);c.lineTo(topA[0],topA[1]);c.closePath();c.fill();
    c.fillStyle="rgba(20,14,10,"+(1-shade)+")";c.fill();
    // Subtle weathered plaster/timber courses add scale without drawing a tile grid.
    c.save();
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
    c.lineTo(topB[0],topB[1]);c.lineTo(topA[0],topA[1]);c.closePath();c.clip();
    c.strokeStyle="rgba(35,24,17,.19)";c.lineWidth=Math.max(.8*n,.6);
    for(let course=1;course<=5;course++){
      const t=course/6;
      const ax=a[0]+(topA[0]-a[0])*t,ay=a[1]+(topA[1]-a[1])*t;
      const bx=b[0]+(topB[0]-b[0])*t,by=b[1]+(topB[1]-b[1])*t;
      c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
    }
    // Vertical panel joints are exterior-only; interior wall faces stay visually continuous.
    if(showWallJoints){
      c.strokeStyle="rgba(229,199,157,.12)";c.lineWidth=Math.max(.65*n,.5);
      for(let seam=1;seam<=2;seam++){
        const t=seam/3,px=a[0]+(b[0]-a[0])*t,py=a[1]+(b[1]-a[1])*t;
        c.beginPath();c.moveTo(px,py);c.lineTo(px,py-wallHeight);c.stroke();
      }
    }
    c.restore();
    // A shallow stone/timber plinth separates the wall from the floor without changing its footprint.
    const plinthDepth=3*n;
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
    c.lineTo(b[0],b[1]+plinthDepth);c.lineTo(a[0],a[1]+plinthDepth);c.closePath();
    c.fillStyle="#3d2b20";c.fill();
    c.strokeStyle="rgba(190,151,105,.62)";c.lineWidth=Math.max(.9*n,.65);
    c.beginPath();c.moveTo(a[0],a[1]+.65*n);c.lineTo(b[0],b[1]+.65*n);c.stroke();
    // Dark timber baseboard and a narrow, light top cap follow the exact wall edge.
    c.strokeStyle="#493526";c.lineWidth=Math.max(2*n,1.5);c.beginPath();c.moveTo(a[0],a[1]-1*n);c.lineTo(b[0],b[1]-1*n);c.stroke();
    if(cutaway){c.strokeStyle="#211710";c.lineWidth=Math.max(2.5*n,1.8);c.beginPath();c.moveTo(topA[0],topA[1]);c.lineTo(topB[0],topB[1]);c.stroke()}
    else{c.strokeStyle="rgba(225,194,151,.72)";c.lineWidth=Math.max(1*n,.8);c.beginPath();c.moveTo(topA[0],topA[1]);c.lineTo(topB[0],topB[1]);c.stroke()}
    // Corner posts are emitted only at real wall junctions. Adjacent tile-sized
    // wall segments no longer draw two overlapping posts at every shared endpoint.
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
      const alongX=(b[0]-a[0])*.19,alongY=(b[1]-a[1])*.19;
      const lowY=wy-wallHeight*.42,highY=wy-wallHeight*.78;
      const pts=[[wx-alongX,lowY],[wx+alongX,lowY+alongY],[wx+alongX,highY+alongY],[wx-alongX,highY]];
      // Recessed opening, inset glass and timber frame make the window read as part of the wall.
      c.fillStyle="rgba(20,14,10,.72)";c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fill();
      const center=pts.reduce((p,v)=>[p[0]+v[0]/4,p[1]+v[1]/4],[0,0]);
      const inset=pts.map(p=>[center[0]+(p[0]-center[0])*.78,center[1]+(p[1]-center[1])*.78]);
      c.fillStyle="#493526";c.beginPath();c.moveTo(...inset[0]);for(let i=1;i<inset.length;i++)c.lineTo(...inset[i]);c.closePath();c.fill();
      const glass=inset.map(p=>[center[0]+(p[0]-center[0])*.88,center[1]+(p[1]-center[1])*.88]);
      c.fillStyle="#6fa9bd";c.beginPath();c.moveTo(...glass[0]);for(let i=1;i<glass.length;i++)c.lineTo(...glass[i]);c.closePath();c.fill();
      c.fillStyle="rgba(224,248,255,.34)";c.beginPath();c.moveTo(glass[3][0],glass[3][1]);c.lineTo(glass[2][0],glass[2][1]);c.lineTo(center[0]+(glass[2][0]-center[0])*.38,center[1]+(glass[2][1]-center[1])*.38);c.lineTo(center[0]+(glass[3][0]-center[0])*.38,center[1]+(glass[3][1]-center[1])*.38);c.closePath();c.fill();
      c.strokeStyle="#c59b6d";c.lineWidth=Math.max(2*n,1.2);c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.stroke();
      c.strokeStyle="#e0c49a";c.lineWidth=Math.max(1*n,.8);c.beginPath();c.moveTo(...inset[0]);c.lineTo(...inset[1]);c.moveTo(...inset[3]);c.lineTo(...inset[2]);c.moveTo((inset[0][0]+inset[1][0])*.5,(inset[0][1]+inset[1][1])*.5);c.lineTo((inset[3][0]+inset[2][0])*.5,(inset[3][1]+inset[2][1])*.5);c.stroke();
      c.strokeStyle="rgba(35,25,18,.9)";c.lineWidth=Math.max(1.4*n,1);c.beginPath();c.moveTo(wx,lowY);c.lineTo(wx,highY);c.stroke();
    }
    c.restore();this.lastDrawCount++;
  }
  drawRoomDoor(x,y,side,isOpen=false,cutaway=false){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5,h=FLOOR_HEIGHT_PX*n;
    const [a,b]=getRoomBoundaryEndpoints(x,y,side,hw,hh);
    const mid=[(a[0]+b[0])*.5,(a[1]+b[1])*.5],dx=(b[0]-a[0])*.22,dy=(b[1]-a[1])*.22;
    const doorHeight=cutaway?Math.max(4*n,3):h*.82;
    const p0=[mid[0]-dx,mid[1]-dy],p1=[mid[0]+dx,mid[1]+dy],p2=[p1[0],p1[1]-doorHeight],p3=[p0[0],p0[1]-doorHeight];
    c.save();if(cutaway)c.globalAlpha=1;
    // Dark recess behind the leaf gives the doorway visible depth.
    c.fillStyle="#211a15";c.beginPath();c.moveTo(p0[0]-4*n,p0[1]);c.lineTo(p1[0]+4*n,p1[1]);c.lineTo(p1[0]+4*n,p1[1]-doorHeight);c.lineTo(p0[0]-4*n,p0[1]-doorHeight);c.closePath();c.fill();
    // Side jambs and lintel form a continuous timber frame around the opening.
    const frameW=Math.max(3*n,2);
    c.fillStyle="#493526";c.beginPath();c.moveTo(p0[0]-frameW,p0[1]);c.lineTo(p0[0]+frameW,p0[1]);c.lineTo(p0[0]+frameW,p3[1]);c.lineTo(p0[0]-frameW,p3[1]);c.closePath();c.fill();
    c.fillStyle="#b18455";c.beginPath();c.moveTo(p1[0]-frameW,p1[1]);c.lineTo(p1[0]+frameW,p1[1]);c.lineTo(p1[0]+frameW,p2[1]);c.lineTo(p1[0]-frameW,p2[1]);c.closePath();c.fill();
    c.fillStyle="#765236";c.fillRect(p0[0]-frameW,p3[1]-frameW*.7,(p1[0]-p0[0])+frameW*2,frameW*1.4);
    // Door leaf is offset inside the recess; an open door swings toward one jamb.
    if(isOpen){
      const hinge=[p0[0],p0[1]],swing=[p0[0]+(p1[0]-p0[0])*.22,p0[1]+(p1[1]-p0[1])*.22];
      c.fillStyle="#795438";c.beginPath();c.moveTo(...hinge);c.lineTo(...swing);c.lineTo(swing[0],swing[1]-doorHeight*.94);c.lineTo(hinge[0],hinge[1]-doorHeight*.94);c.closePath();c.fill();
      c.strokeStyle="#c19462";c.lineWidth=Math.max(1.2*n,1);c.stroke();
    }else{
      c.fillStyle="#8c5c37";c.beginPath();c.moveTo(...p0);c.lineTo(...p1);c.lineTo(...p2);c.lineTo(...p3);c.closePath();c.fill();
      c.strokeStyle="#c19462";c.lineWidth=Math.max(1.2*n,1);c.beginPath();c.moveTo(p3[0]+2*n,p3[1]+2*n);c.lineTo(p2[0]-2*n,p2[1]+2*n);c.stroke();
      c.fillStyle="#d6b47e";c.beginPath();c.arc(mid[0]+dx*.58,mid[1]+dy*.58-doorHeight*.43,Math.max(1.5*n,1),0,Math.PI*2);c.fill();
    }
    if(cutaway){c.strokeStyle="#211710";c.lineWidth=Math.max(2.5*n,1.8);c.beginPath();c.moveTo(p0[0],p0[1]-doorHeight);c.lineTo(p1[0],p1[1]-doorHeight);c.stroke()}
    // Raised threshold sits on the floor edge, not below the wall.
    c.fillStyle="#493526";c.beginPath();c.moveTo(p0[0]-3*n,p0[1]);c.lineTo(p1[0]+3*n,p1[1]);c.lineTo(p1[0]+3*n,p1[1]+2*n);c.lineTo(p0[0]-3*n,p0[1]+2*n);c.closePath();c.fill();
    c.restore();this.lastDrawCount++;
  }
  drawRoomFurniture(x,y,type){
    const c=this.context,n=this.zoom,scale=Math.max(.65,n);
    c.save();c.globalAlpha=1;
    c.fillStyle="rgba(0,0,0,.24)";c.beginPath();c.ellipse(x,y+5*n,12*n,6*n,0,0,Math.PI*2);c.fill();
    const box=(cx,cy,w,d,h,colors)=>drawIsoBox(c,cx,cy,w*n,d*n,h*n,colors,Math.max(.7,n));
    const timber={top:"#9a7048",left:"#60432f",right:"#795337",edge:"#3b291e",highlight:"rgba(255,226,183,.36)"};
    const paleWood={top:"#bd9464",left:"#79563a",right:"#96704a",edge:"#493322"};
    const fabric={top:"#b7b8a4",left:"#737b72",right:"#92988a",edge:"#454d47"};
    if(type==="chest"){
      box(x,y,9,5,7,timber);
      box(x,y-7*n,9,5,2,paleWood);
      c.strokeStyle="#d0ae79";c.lineWidth=1.2*n;c.beginPath();c.moveTo(x,y-8*n);c.lineTo(x,y-5*n);c.stroke();
      c.fillStyle="#d2b16e";c.fillRect(x-1.2*n,y-5*n,2.4*n,2.8*n);
      c.fillStyle="#493526";c.fillRect(x-.55*n,y-4.1*n,1.1*n,1.3*n);
    }else if(type==="table"){
      for(const [dx,dy] of [[-6,-3],[6,-3],[-6,3],[6,3]])box(x+dx*n,y+dy*n,1.5,1.5,10,{top:"#9a7048",left:"#4b3525",right:"#69482f",edge:"#39291d"});
      box(x,y-10*n,11,6,2,paleWood);
      c.strokeStyle="rgba(61,39,23,.5)";c.lineWidth=.8*n;c.beginPath();c.moveTo(x-7*n,y-10*n);c.lineTo(x+7*n,y-10*n);c.stroke();
    }else if(type==="sofa"){
      box(x,y,12,7,5,{top:"#53645f",left:"#354944",right:"#435952",edge:"#263631"});
      box(x,y-7*n,12,3,9,{top:"#64766e",left:"#3c514a",right:"#50665c",edge:"#293c36"});
      box(x-9*n,y-2*n,3,6,7,{top:"#718078",left:"#3d5048",right:"#53665d",edge:"#293c36"});
      box(x+9*n,y-2*n,3,6,7,{top:"#718078",left:"#3d5048",right:"#53665d",edge:"#293c36"});
      box(x-4*n,y-5*n,4,3,1,{top:"#aeb5a6",left:"#747e72",right:"#929c8c",edge:"#465147"});
      box(x+4*n,y-5*n,4,3,1,{top:"#aeb5a6",left:"#747e72",right:"#929c8c",edge:"#465147"});
    }else if(type==="bed"){
      box(x,y,11,7,5,{top:"#76583f",left:"#493629",right:"#624733",edge:"#33251c"});
      box(x,y-6*n,10,6,2,{top:"#d0c8b3",left:"#929487",right:"#b2ad9b",edge:"#65675d"});
      box(x,y-12*n,11,2,12,{top:"#79583c",left:"#4a3425",right:"#68482e",edge:"#332319"});
      box(x-4*n,y-8*n,3,2,1,{top:"#e6e0d0",left:"#aaa797",right:"#c9c4b5",edge:"#777467"});
      box(x+4*n,y-8*n,3,2,1,{top:"#e6e0d0",left:"#aaa797",right:"#c9c4b5",edge:"#777467"});
    }else if(type==="wardrobe"){
      box(x,y,9,6,19,{top:"#9b744e",left:"#5c422e",right:"#785639",edge:"#38291f"});
      c.strokeStyle="#3d2b1f";c.lineWidth=1*n;c.beginPath();c.moveTo(x,y-18*n);c.lineTo(x,y-1*n);c.stroke();
      c.strokeStyle="#c6a071";c.lineWidth=.8*n;c.beginPath();c.moveTo(x-4*n,y-16*n);c.lineTo(x-4*n,y-3*n);c.moveTo(x+4*n,y-16*n);c.lineTo(x+4*n,y-3*n);c.stroke();
      c.fillStyle="#d5b77f";c.beginPath();c.arc(x-1.4*n,y-9*n,1*n,0,Math.PI*2);c.arc(x+1.4*n,y-9*n,1*n,0,Math.PI*2);c.fill();
    }else if(type==="generator"){
      box(x,y,9,6,12,{top:"#738080",left:"#3f5052",right:"#586b6c",edge:"#263538",highlight:"rgba(224,246,238,.35)"});
      c.fillStyle="#24383b";c.fillRect(x-5*n,y-15*n,6*n,5*n);
      c.strokeStyle="#aab9ae";c.lineWidth=.8*n;
      for(let vent=0;vent<4;vent++){c.beginPath();c.moveTo(x-4*n,y-(14-vent)*n);c.lineTo(x-.5*n,y-(14-vent)*n);c.stroke();}
      c.fillStyle="#d8b86d";c.fillRect(x+2*n,y-14*n,2*n,2*n);
      c.fillStyle="#b94e3d";c.beginPath();c.arc(x+3*n,y-13*n,.7*n,0,Math.PI*2);c.fill();
    }else{
      box(x,y,8,5,8,timber);
    }
    c.restore();this.lastDrawCount++;
  }
  drawRoomStairs(x,y,direction="E",indicator="up",length=2){
    const c=this.context,n=this.zoom,hw=this.tileWidth*.5,hh=this.tileHeight*.5;
    const vectors={N:[hw,-hh],E:[hw,hh],S:[-hw,hh],W:[-hw,-hh]};
    const [vx,vy]=vectors[direction]??vectors.E;
    const magnitude=Math.hypot(vx,vy)||1,sideX=(-vy/magnitude)*8,sideY=(vx/magnitude)*8;
    // The opening is the upper endpoint; the connected flight descends from it
    // along the direction vector into the lower room and ends on the floor.
    const totalX=vx*Math.max(1,length),totalY=vy*Math.max(1,length);
    const steps=Math.max(6,Math.round(Math.max(1,length)*4)),stepHeight=FLOOR_HEIGHT_PX/steps;
    const point=(t,side,z)=>[x+(totalX*t+sideX*side)*n,y+(totalY*t+sideY*side-z)*n];
    c.save();c.lineJoin="round";c.lineCap="round";
    // Continuous side cheeks turn the individual treads into one solid ramp.
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(...point(0,side,FLOOR_HEIGHT_PX));
      for(let i=0;i<steps;i++)c.lineTo(...point((i+1)/steps,side,FLOOR_HEIGHT_PX-(i+1)*stepHeight));
      c.lineTo(...point(1,side,0));c.lineTo(...point(0,side,0));c.closePath();
      c.fillStyle=side<0?"#493426":"#5a402d";c.fill();
      c.strokeStyle="#2e2119";c.lineWidth=Math.max(1.2*n,1);c.stroke();
    }
    // Closed underside: no floating, disconnected stair blocks.
    c.beginPath();c.moveTo(...point(0,-1,0));c.lineTo(...point(1,-1,0));
    c.lineTo(...point(1,1,0));c.lineTo(...point(0,1,0));c.closePath();
    c.fillStyle="#39291e";c.fill();
    for(let i=0;i<steps;i++){
      const t0=i/steps,t1=(i+1)/steps,z=FLOOR_HEIGHT_PX-(i+1)*stepHeight;
      const a=point(t0,-1,z),b=point(t1,-1,z),d=point(t1,1,z),e=point(t0,1,z);
      const lower=z+stepHeight;
      c.beginPath();c.moveTo(...point(t1,-1,lower));c.lineTo(...point(t1,1,lower));
      c.lineTo(...d);c.lineTo(...b);c.closePath();
      c.fillStyle=i%2===0?"#65452f":"#765239";c.fill();
      c.strokeStyle="#39291e";c.lineWidth=Math.max(.9*n,1);c.stroke();
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e);c.closePath();
      c.fillStyle=i%2===0?"#b18a5c":"#c29a68";c.fill();
      c.strokeStyle="#e0c397";c.lineWidth=Math.max(1*n,1);c.stroke();
      c.beginPath();c.moveTo(...b);c.lineTo(...d);
      c.strokeStyle="rgba(245,220,177,.9)";c.lineWidth=Math.max(1.4*n,1);c.stroke();
    }
    // Timber handrails follow the stair incline; posts are part of the visual pass only.
    for(const side of [-1,1]){
      const railPoints=[];
      for(let post=0;post<=4;post++){
        const t=post/4,rampZ=FLOOR_HEIGHT_PX*(1-t);
        const base=point(t,side,rampZ),top=point(t,side,rampZ+10);
        railPoints.push(top);
        c.strokeStyle="#39291e";c.lineWidth=Math.max(2.6*n,1.8);
        c.beginPath();c.moveTo(...base);c.lineTo(...top);c.stroke();
        c.strokeStyle="#b58a5b";c.lineWidth=Math.max(1.1*n,.8);
        c.beginPath();c.moveTo(top[0]-.5*n,top[1]);c.lineTo(top[0]+.5*n,top[1]);c.stroke();
      }
      c.strokeStyle="#39291e";c.lineWidth=Math.max(3.2*n,2.2);
      c.beginPath();c.moveTo(...railPoints[0]);for(let i=1;i<railPoints.length;i++)c.lineTo(...railPoints[i]);c.stroke();
      c.strokeStyle="#c49a68";c.lineWidth=Math.max(1.25*n,.9);
      c.beginPath();c.moveTo(...railPoints[0]);for(let i=1;i<railPoints.length;i++)c.lineTo(...railPoints[i]);c.stroke();
    }
    const arrowX=x+totalX*n,arrowY=y+totalY*n-7*n;
    c.font="bold "+(15*n)+"px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.lineWidth=Math.max(2*n,1.4);c.strokeStyle="#332419";c.fillStyle="#fff0c8";
    c.strokeText(indicator==="up"?"↑":"↓",arrowX,arrowY);c.fillText(indicator==="up"?"↑":"↓",arrowX,arrowY);
    c.restore();this.lastDrawCount++;
  }
  drawRoomStairOpening(x,y,direction="E"){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.43,hh=this.tileHeight*n*.43;
    const vectors={N:[1,-.5],E:[1,.5],S:[-1,.5],W:[-1,-.5]};
    const [dx,dy]=vectors[direction]??vectors.E,mag=Math.hypot(dx,dy)||1;
    const ux=dx/mag,uy=dy/mag,px=-uy,py=ux;
    c.save();c.lineJoin="round";
    // Recess stays entirely inside the floorCutout; no geometry rises above roof level.
    c.beginPath();c.moveTo(x,y-hh);c.lineTo(x+hw,y);c.lineTo(x,y+hh);c.lineTo(x-hw,y);c.closePath();
    c.fillStyle="#211a14";c.fill();c.strokeStyle="#8d704f";c.lineWidth=Math.max(2*n,1.2);c.stroke();
    c.beginPath();c.moveTo(x-hw*.62,y);c.lineTo(x,y-hh*.62);c.lineTo(x+hw*.62,y);c.lineTo(x,y+hh*.62);c.closePath();
    c.fillStyle="#493526";c.fill();c.strokeStyle="#17110d";c.lineWidth=Math.max(1*n,1);c.stroke();
    for(let i=0;i<3;i++){
      const offset=(i-1)*5*n,cx=x+ux*offset+px*2*n,cy=y+uy*offset+py*2*n+i*1.6*n;
      c.beginPath();c.moveTo(cx-px*6*n,cy-py*6*n);c.lineTo(cx+px*6*n,cy+py*6*n);
      c.strokeStyle="#c29a68";c.lineWidth=Math.max(2*n,1.2);c.stroke();
    }
    c.font="bold "+(12*n)+"px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.fillStyle="#fff0c8";c.strokeStyle="#302117";c.lineWidth=Math.max(2*n,1);
    c.strokeText("↓",x,y+1*n);c.fillText("↓",x,y+1*n);
    c.restore();this.lastDrawCount++;
  }
  drawRoomRailing(x,y,side="north",cutaway=false){
    const c=this.context,n=this.zoom,hw=this.tileWidth*n*.5,hh=this.tileHeight*n*.5,[a,b]=getRoomBoundaryEndpoints(x,y,side,hw,hh);
    const railHeight=(cutaway?3:13)*n,topA=[a[0],a[1]-railHeight],topB=[b[0],b[1]-railHeight];
    c.save();c.strokeStyle="#d7d1bc";c.lineWidth=Math.max(1.25*n,1);c.lineCap="round";c.lineJoin="round";
    c.beginPath();c.moveTo(...topA);c.lineTo(...topB);c.stroke();
    for(let i=0;i<=2;i++){const t=i/2,bx=a[0]+(b[0]-a[0])*t,by=a[1]+(b[1]-a[1])*t;c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by-railHeight);c.stroke();}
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

  drawPlayer(x, y, terrain = "grass", rippleTime = 0, facingIndex = 4) {
    const ctx = this.context;
    const size = this.zoom;
    const facingVectors = [
      [0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],
      [Math.SQRT1_2,Math.SQRT1_2],[0,1],
      [-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]
    ];
    const [faceX,faceY] = facingVectors[((facingIndex%8)+8)%8];
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2 * size, 6 * size, 3 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    if (terrain === "shallow") { const pulse=(rippleTime*2.4)%1;ctx.strokeStyle="rgba(160,245,245,.75)";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y+size,(8+pulse*8)*size,(3+pulse*3)*size,0,0,Math.PI*2);ctx.stroke(); }
    ctx.fillStyle = "#d8e1e4";
    ctx.beginPath();
    ctx.arc(x, y - 11 * size, 5 * size, 0, Math.PI * 2);
    ctx.fill();
    // Directional visor gives the current eight-way facing a visible cue;
    // the same facing index maps to five unique sprite frames plus mirroring.
    ctx.fillStyle = "#426b78";
    ctx.beginPath();
    ctx.ellipse(x + faceX * 3 * size, y - 11 * size + faceY * 3 * size,
      2.1 * size, 1.45 * size, Math.atan2(faceY, faceX), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d17a43";
    ctx.fillRect(x - 4 * size, y - 7 * size, 8 * size, 11 * size);
    this.lastDrawCount += 1;
  }
}
