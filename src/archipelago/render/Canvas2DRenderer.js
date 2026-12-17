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
  drawRoomFloor(x,y){this.drawDiamond(x,y,"#8b7456","rgba(43,32,22,.55)")}
  drawRoomRoof(x,y){this.drawDiamond(x,y,"#9a7951","rgba(48,34,24,.75)")}
  drawRoomWall(x,y,side,alpha=1,windowed=false){const c=this.context,n=this.zoom;let ax,ay,bx,by;if(side==="south"){ax=x-12*n;ay=y+6*n;bx=x+12*n;by=y+18*n}else if(side==="north"){ax=x-12*n;ay=y-6*n;bx=x+12*n;by=y+6*n}else if(side==="west"){ax=x-12*n;ay=y+6*n;bx=x;by=y-6*n}else{ax=x+12*n;ay=y+6*n;bx=x+24*n;by=y-6*n}c.save();c.globalAlpha=alpha;c.fillStyle="#765139";c.strokeStyle="#392d24";c.lineWidth=Math.max(.8,n);c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineTo(bx,by-17*n);c.lineTo(ax,ay-17*n);c.closePath();c.fill();c.stroke();if(windowed){const wx=(ax+bx)/2,wy=(ay+by)/2-9*n;c.fillStyle="#78b8c0";c.fillRect(wx-3*n,wy-3*n,6*n,6*n);c.fillStyle="rgba(255,225,164,.13)";c.beginPath();c.moveTo(wx-2*n,wy+2*n);c.lineTo(wx-18*n,wy+30*n);c.lineTo(wx+18*n,wy+30*n);c.lineTo(wx+2*n,wy+2*n);c.closePath();c.fill()}c.restore();this.lastDrawCount++}
  drawRoomDoor(x,y,side,isOpen=false){const c=this.context,n=this.zoom;c.save();c.fillStyle="#a77a4b";c.strokeStyle="#493322";c.lineWidth=Math.max(.8,n);if(side==="east"||side==="west"){c.translate(x,y);if(isOpen)c.rotate(-.65);c.fillRect(-3*n,-12*n,6*n,17*n)}else{c.translate(x,y);if(isOpen)c.rotate(.65);c.fillRect(-10*n,-7*n,20*n,5*n)}c.restore();this.lastDrawCount++}
  drawRoomFurniture(x,y,type){const c=this.context,n=this.zoom;c.fillStyle=type==="bed"?"#a8b7b0":type==="table"?"#8e623c":type==="generator"?"#68777b":"#65452e";c.fillRect(x-8*n,y-7*n,16*n,8*n);c.fillStyle="rgba(0,0,0,.2)";c.fillRect(x-7*n,y+1*n,3*n,5*n);c.fillRect(x+4*n,y+1*n,3*n,5*n);this.lastDrawCount++}
  drawRoomStairs(x,y,direction="E",indicator="up"){
    const c=this.context,n=this.zoom;
    c.save();c.fillStyle="#765b40";c.strokeStyle="#d4b78b";c.lineWidth=Math.max(.7,n);
    c.beginPath();
    if(direction==="E"){c.moveTo(x-15*n,y+5*n);c.lineTo(x+15*n,y-5*n);c.lineTo(x+15*n,y+5*n);c.lineTo(x-15*n,y+15*n)}
    else if(direction==="W"){c.moveTo(x+15*n,y+5*n);c.lineTo(x-15*n,y-5*n);c.lineTo(x-15*n,y+5*n);c.lineTo(x+15*n,y+15*n)}
    else if(direction==="N"){c.moveTo(x,y-16*n);c.lineTo(x+15*n,y-6*n);c.lineTo(x,y+5*n);c.lineTo(x-15*n,y-6*n)}
    else{c.moveTo(x,y+16*n);c.lineTo(x+15*n,y+6*n);c.lineTo(x,y-5*n);c.lineTo(x-15*n,y+6*n)}
    c.closePath();c.fill();c.stroke();
    for(let i=1;i<=4;i++){const t=i/5;c.beginPath();c.moveTo(x-10*n+t*20*n,y+8*n-t*12*n);c.lineTo(x+10*n-t*20*n,y+8*n-t*12*n);c.strokeStyle="rgba(35,25,18,.75)";c.stroke()}
    c.fillStyle="#f1dfb6";c.font="bold "+(11*n)+"px system-ui";c.textAlign="center";c.fillText(indicator==="up"?"↑":"↓",x,y-12*n);
    c.restore();this.lastDrawCount++;
  }
  drawRoomRailing(x,y,side="north"){
    const c=this.context,n=this.zoom;let ax=x-12*n,ay=y, bx=x+12*n,by=y;
    if(side==="south"){ay+=12*n;by+=12*n}
    else if(side==="west"){ax-=12*n;bx-=12*n;ay+=6*n;by-=6*n}
    else if(side==="east"){ax+=12*n;bx+=12*n;ay+=6*n;by-=6*n}
    c.save();c.strokeStyle="#d7d1bc";c.lineWidth=Math.max(1.5,n*1.6);c.beginPath();c.moveTo(ax,ay-13*n);c.lineTo(bx,by-13*n);c.stroke();
    for(let i=0;i<=2;i++){const t=i/2;c.beginPath();c.moveTo(ax+(bx-ax)*t,ay-13*n+(by-ay)*t);c.lineTo(ax+(bx-ax)*t,ay+2*n+(by-ay)*t);c.stroke()}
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

  drawPlayer(x, y, terrain = "grass", rippleTime = 0) {
    const ctx = this.context;
    const size = this.zoom;
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2 * size, 6 * size, 3 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    if (terrain === "shallow") { const pulse=(rippleTime*2.4)%1;ctx.strokeStyle="rgba(160,245,245,.75)";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y+size,(8+pulse*8)*size,(3+pulse*3)*size,0,0,Math.PI*2);ctx.stroke(); }
    ctx.fillStyle = "#d8e1e4";
    ctx.beginPath();
    ctx.arc(x, y - 11 * size, 5 * size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d17a43";
    ctx.fillRect(x - 4 * size, y - 7 * size, 8 * size, 11 * size);
    this.lastDrawCount += 1;
  }
}
