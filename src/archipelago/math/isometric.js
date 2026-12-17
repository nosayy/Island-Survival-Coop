export const FLOOR_HEIGHT_PX = 68;

function dimensions(options={}) {
  const tileWidth=options.tileWidth??64,tileHeight=options.tileHeight??32,elevationStep=options.elevationStep??16;
  if(![tileWidth,tileHeight,elevationStep].every(Number.isFinite)||tileWidth<=0||tileHeight<=0||elevationStep<0)
    throw new RangeError("Invalid isometric projection dimensions");
  return {tileWidth,tileHeight,elevationStep};
}
function heightOptions(value) {
  return typeof value==="number"?{wz:value}:(value??{});
}
export function worldToScreen(wx,wy,options={}) {
  const config=heightOptions(options),d=dimensions(config);
  const {originX=0,originY=0,elevation=0,wz=0,floorLevel=0}=config;
  if(![wx,wy,originX,originY,elevation,wz,floorLevel].every(Number.isFinite))
    throw new TypeError("World coordinates and projection height must be finite");
  return {
    x:originX+(wx-wy)*d.tileWidth/2,
    y:originY+(wx+wy)*d.tileHeight/2-elevation*d.elevationStep-wz-floorLevel*FLOOR_HEIGHT_PX
  };
}
export function worldToScreen3D(wx,wy,wz=0,options={}) {
  if(!Number.isFinite(wz)) throw new TypeError("World height must be finite");
  return worldToScreen(wx,wy,{...options,wz});
}
export function screenToWorld(sx,sy,options={}) {
  const config=heightOptions(options),d=dimensions(config);
  const {originX=0,originY=0,elevation=0,wz=0,floorLevel=0}=config;
  if(![sx,sy,originX,originY,elevation,wz,floorLevel].every(Number.isFinite))
    throw new TypeError("Screen coordinates and projection height must be finite");
  const lx=(sx-originX)/(d.tileWidth/2);
  const ly=(sy-originY+elevation*d.elevationStep+wz+floorLevel*FLOOR_HEIGHT_PX)/(d.tileHeight/2);
  return {x:(lx+ly)/2,y:(ly-lx)/2};
}
export function worldToTile(x,y) {
  if(!Number.isFinite(x)||!Number.isFinite(y)) throw new TypeError("World coordinates must be finite");
  return {x:Math.round(x),y:Math.round(y)};
}
export function pickElevatedWorld(sx,sy,options={},getElevation=null,iterations=5) {
  const base=typeof options==="number"?{wz:options}:(options??{});
  let elevation=base.elevation??0;
  let picked=screenToWorld(sx,sy,{...base,elevation});
  if(typeof getElevation==="function") {
    for(let i=0;i<iterations;i++) {
      const nextElev=getElevation(picked.x,picked.y);
      const resolved=Number.isFinite(nextElev)?nextElev:0;
      if(Math.abs(resolved-elevation)<1e-4) break;
      elevation=resolved;
      picked=screenToWorld(sx,sy,{...base,elevation});
    }
  }
  return {x:picked.x,y:picked.y,tileX:Math.floor(picked.x),tileY:Math.floor(picked.y),elevation};
}
