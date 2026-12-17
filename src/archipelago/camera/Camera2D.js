import { FLOOR_HEIGHT_PX, worldToScreen as projectIso, screenToWorld as unprojectIso, worldToTile } from "../math/isometric.js";

export class Camera2D {
  constructor({x=0,y=0,zoom=1,minZoom=.5,maxZoom=2,tileWidth=48,tileHeight=24,elevationStep=7,bounds=null}={}) {
    const values=[x,y,zoom,minZoom,maxZoom,tileWidth,tileHeight,elevationStep];
    if(!values.every(Number.isFinite)||minZoom<=0||maxZoom<minZoom||zoom<minZoom||zoom>maxZoom||
      tileWidth<=0||tileHeight<=0||elevationStep<0) throw new RangeError("Invalid isometric camera configuration");
    this.x=x;this.y=y;this.zoom=zoom;this.minZoom=minZoom;this.maxZoom=maxZoom;
    this.tileWidth=tileWidth;this.tileHeight=tileHeight;this.elevationStep=elevationStep;
    this.viewportWidth=0;this.viewportHeight=0;
    this.bounds=null;this.projectedBounds=null;
    if(bounds) this.setBounds(bounds);
  }
  resize(width,height) {
    if(![width,height].every(Number.isFinite)||width<0||height<0) throw new RangeError("Invalid viewport dimensions");
    this.viewportWidth=width;this.viewportHeight=height;
  }
  setBounds(bounds) {
    if(!bounds){this.bounds=null;this.projectedBounds=null;return null;}
    const {minX,minY,maxX,maxY}=bounds;
    if(![minX,minY,maxX,maxY].every(Number.isFinite)||maxX<=minX||maxY<=minY) {
      throw new RangeError("Invalid camera world bounds");
    }
    this.bounds={minX,minY,maxX,maxY};
    const corners=[[minX,minY],[maxX,minY],[maxX,maxY],[minX,maxY]].map(([wx,wy])=>
      projectIso(wx,wy,{tileWidth:this.tileWidth,tileHeight:this.tileHeight,elevationStep:this.elevationStep})
    );
    this.projectedBounds={
      minX:Math.min(...corners.map(c=>c.x)),maxX:Math.max(...corners.map(c=>c.x)),
      minY:Math.min(...corners.map(c=>c.y)),maxY:Math.max(...corners.map(c=>c.y))
    };
    this.clampToBounds();
    return this.bounds;
  }
  clearBounds(){this.bounds=null;this.projectedBounds=null;}
  clampToBounds() {
    if(!this.projectedBounds) return false;
    const prevX=this.x,prevY=this.y;
    this.x=Math.max(this.projectedBounds.minX,Math.min(this.projectedBounds.maxX,this.x));
    this.y=Math.max(this.projectedBounds.minY,Math.min(this.projectedBounds.maxY,this.y));
    return this.x!==prevX||this.y!==prevY;
  }
  setPosition(x,y) {
    if(![x,y].every(Number.isFinite)) throw new TypeError("Camera position must be finite");
    this.x=x;this.y=y;
    this.clampToBounds();
  }
  screenToProjectedWorld(sx,sy) {
    if(![sx,sy].every(Number.isFinite)) throw new TypeError("Screen coordinates must be finite");
    return {x:(sx-this.viewportWidth/2)/this.zoom+this.x,y:(sy-this.viewportHeight/2)/this.zoom+this.y};
  }
  projectedWorldToScreen(x,y) {
    if(![x,y].every(Number.isFinite)) throw new TypeError("Projected coordinates must be finite");
    return {x:(x-this.x)*this.zoom+this.viewportWidth/2,y:(y-this.y)*this.zoom+this.viewportHeight/2};
  }
  worldToScreenInto(out,wx,wy,elevation=0,floorLevel=0) {
    const px=(wx-wy)*this.tileWidth/2;
    const py=(wx+wy)*this.tileHeight/2-elevation*this.elevationStep-floorLevel*FLOOR_HEIGHT_PX;
    out.x=(px-this.x)*this.zoom+this.viewportWidth/2;
    out.y=(py-this.y)*this.zoom+this.viewportHeight/2;
    return out;
  }
  worldToScreenWZInto(out,wx,wy,elevation=0,wz=0) {
    const px=(wx-wy)*this.tileWidth/2,py=(wx+wy)*this.tileHeight/2-elevation*this.elevationStep-wz;
    out.x=(px-this.x)*this.zoom+this.viewportWidth/2;
    out.y=(py-this.y)*this.zoom+this.viewportHeight/2;
    return out;
  }
  screenToWorldInto(out,sx,sy,elevation=0,wz=0) {
    const px=(sx-this.viewportWidth/2)/this.zoom+this.x;
    const py=(sy-this.viewportHeight/2)/this.zoom+this.y+elevation*this.elevationStep+wz;
    const lx=px/(this.tileWidth/2),ly=py/(this.tileHeight/2);
    out.x=(lx+ly)/2;out.y=(ly-lx)/2;return out;
  }
  screenToWorldFloorInto(out,sx,sy,elevation=0,floorLevel=0) {
    return this.screenToWorldInto(out,sx,sy,elevation,floorLevel*FLOOR_HEIGHT_PX);
  }
  pickWorldAt(sx,sy,getElevation=null,{floorLevel=0,wz=0,iterations=5}={}) {
    let elevation=0;
    const totalWZ=wz+floorLevel*FLOOR_HEIGHT_PX;
    let world=this.screenToWorld(sx,sy,{elevation,wz:totalWZ});
    if(typeof getElevation==="function") {
      for(let i=0;i<iterations;i++) {
        const next=getElevation(world.x,world.y);
        const resolved=Number.isFinite(next)?next:0;
        if(Math.abs(resolved-elevation)<1e-4) break;
        elevation=resolved;
        world=this.screenToWorld(sx,sy,{elevation,wz:totalWZ});
      }
    }
    return {x:world.x,y:world.y,tileX:Math.floor(world.x),tileY:Math.floor(world.y),elevation};
  }
  getVisibleWorldBoundsInto(out,padding=0) {
    const sx0=-this.viewportWidth/2/this.zoom+this.x,sx1=this.viewportWidth/2/this.zoom+this.x;
    const sy0=-this.viewportHeight/2/this.zoom+this.y,sy1=this.viewportHeight/2/this.zoom+this.y;
    const ax=sx0/(this.tileWidth/2),ay=sy0/(this.tileHeight/2),bx=sx1/(this.tileWidth/2),by=sy0/(this.tileHeight/2);
    const cx=sx1/(this.tileWidth/2),cy=sy1/(this.tileHeight/2),dx=sx0/(this.tileWidth/2),dy=sy1/(this.tileHeight/2);
    const xs=[(ax+ay)/2,(bx+by)/2,(cx+cy)/2,(dx+dy)/2];
    const ys=[(ay-ax)/2,(by-bx)/2,(cy-cx)/2,(dy-dx)/2];
    out.minX=Math.min(...xs)-padding;out.maxX=Math.max(...xs)+padding;
    out.minY=Math.min(...ys)-padding;out.maxY=Math.max(...ys)+padding;return out;
  }
  worldToScreen(wx,wy,options={}) {
    const config=typeof options==="number"?{wz:options}:(options??{});
    const {elevation=0,floorLevel=0,wz=0}=config;
    const projected=projectIso(wx,wy,{tileWidth:this.tileWidth,tileHeight:this.tileHeight,
      elevationStep:this.elevationStep,elevation,wz:wz+floorLevel*FLOOR_HEIGHT_PX});
    return this.projectedWorldToScreen(projected.x,projected.y);
  }
  screenToWorld(sx,sy,options={}) {
    const config=typeof options==="number"?{wz:options}:(options??{});
    const {elevation=0,floorLevel=0,wz=0}=config,projected=this.screenToProjectedWorld(sx,sy);
    return unprojectIso(projected.x,projected.y,{tileWidth:this.tileWidth,tileHeight:this.tileHeight,
      elevationStep:this.elevationStep,elevation,wz:wz+floorLevel*FLOOR_HEIGHT_PX});
  }
  screenToTile(sx,sy,options={}) {const world=this.screenToWorld(sx,sy,options);return worldToTile(world.x,world.y);}
  setZoom(zoom,anchorX=this.viewportWidth/2,anchorY=this.viewportHeight/2) {
    if(![zoom,anchorX,anchorY].every(Number.isFinite)) throw new TypeError("Zoom and anchor must be finite");
    const next=Math.min(this.maxZoom,Math.max(this.minZoom,zoom)),anchor=this.screenToProjectedWorld(anchorX,anchorY);
    this.zoom=next;const after=this.screenToProjectedWorld(anchorX,anchorY);
    this.x+=anchor.x-after.x;this.y+=anchor.y-after.y;
    this.clampToBounds();
    return this.zoom;
  }
  panScreen(dx,dy) {
    if(![dx,dy].every(Number.isFinite))throw new TypeError("Pan delta must be finite");
    this.x-=dx/this.zoom;this.y-=dy/this.zoom;
    this.clampToBounds();
  }
  updateFollow(target,dt,{smoothing=8,lookAhead=.35}={}) {
    if(!target||![target.x,target.y,dt,smoothing,lookAhead].every(Number.isFinite)||dt<0||smoothing<0||lookAhead<0)
      throw new TypeError("Invalid camera follow target or settings");
    const vx=Number.isFinite(target.velocityX)?target.velocityX:0,vy=Number.isFinite(target.velocityY)?target.velocityY:0;
    const elevation=Number.isFinite(target.elevation)?target.elevation:0,wz=Number.isFinite(target.wz)?target.wz:0;
    const desired=projectIso(target.x+vx*lookAhead,target.y+vy*lookAhead,{tileWidth:this.tileWidth,tileHeight:this.tileHeight,
      elevationStep:this.elevationStep,elevation,wz});
    const alpha=1-Math.exp(-smoothing*Math.min(dt,.1)),oldX=this.x,oldY=this.y;
    this.x+=(desired.x-this.x)*alpha;this.y+=(desired.y-this.y)*alpha;
    this.clampToBounds();
    return Math.abs(this.x-oldX)>1e-5||Math.abs(this.y-oldY)>1e-5;
  }
  getVisibleWorldBounds(padding=0) {
    if(!Number.isFinite(padding)||padding<0)throw new RangeError("Padding must be non-negative");
    const corners=[this.screenToWorld(0,0),this.screenToWorld(this.viewportWidth,0),
      this.screenToWorld(this.viewportWidth,this.viewportHeight),this.screenToWorld(0,this.viewportHeight)];
    const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y);
    return {minX:Math.min(...xs)-padding,minY:Math.min(...ys)-padding,maxX:Math.max(...xs)+padding,maxY:Math.max(...ys)+padding};
  }
  getCenterWorld(){return this.screenToWorld(this.viewportWidth/2,this.viewportHeight/2);}
}




.env.example
# GEMINI_API_KEY: Required for Gemini AI API calls.
# AI Studio automatically injects this at runtime from user secrets.
# Users configure this via the Secrets panel in the AI Studio UI.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
# AI Studio automatically injects this at runtime with the Cloud Run service URL.
# Used for self-referential links, OAuth callbacks, and API endpoints.
APP_URL="MY_APP_URL"
