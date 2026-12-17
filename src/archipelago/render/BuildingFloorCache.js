import { FLOOR_HEIGHT_PX } from "../math/isometric.js";

function createCanvas(width,height) {
  if(typeof OffscreenCanvas==="function") return new OffscreenCanvas(width,height);
  if(typeof document!=="undefined") {
    const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;return canvas;
  }
  const noop=()=>{};
  const context={
    beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,fill:noop,stroke:noop,
    drawImage:noop,save:noop,restore:noop,clip:noop
  };
  return {width,height,getContext:()=>context};
}

export class BuildingFloorCache {
  constructor(building,{tileWidth=48,tileHeight=24,canvasFactory=createCanvas}={}) {
    this.tileWidth=tileWidth;this.tileHeight=tileHeight;this.canvasFactory=canvasFactory;
    this.marginX=building.size*tileWidth/2+24;this.marginY=building.size*tileHeight/2+32;
    this.width=Math.ceil(building.size*tileWidth+48);
    // The isometric footprint extends to size * tileHeight + marginY at its south tip.
    // The previous size*tileHeight+64 canvas clipped the lower ~64px of an 8x8 villa.
    this.height=Math.ceil(building.size*tileHeight+this.marginY+8);
    this.entries=new Map();this.origin={x:0,y:0};this.tileScreen={x:0,y:0};this.buildCount=0;this.lastDrawCount=0;
    this.setBuilding(building);
  }
  setBuilding(building) {
    this.building=building;this.build();this.revision=building.roomRevision;
  }
  build() {
    this.entries.clear();
    const groups=new Map();
    for(const tile of this.building.floors) {
      const key=tile.floorLevel+":"+tile.roomId;
      let group=groups.get(key);
      if(!group) groups.set(key,group={floorLevel:tile.floorLevel,roomId:tile.roomId,tiles:[]});
      group.tiles.push(tile);
    }
    const halfW=this.tileWidth/2,halfH=this.tileHeight/2;
    for(const [key,group] of groups) {
      const canvas=this.canvasFactory(this.width,this.height),shade=this.canvasFactory(this.width,this.height);
      const ctx=canvas.getContext("2d"),shadeCtx=shade.getContext("2d");
      for(const tile of group.tiles) {
        // Keep the cell in room/alpha metadata, but leave its surface transparent.
        if(tile.isStairwellCutout) continue;
        const lx=tile.gx-this.building.x+.5,ly=tile.gy-this.building.y+.5;
        const px=(lx-ly)*halfW+this.marginX,py=(lx+ly)*halfH+this.marginY;
        for(const target of [ctx,shadeCtx]) {
          target.beginPath();target.moveTo(px,py-halfH);target.lineTo(px+halfW,py);
          target.lineTo(px,py+halfH);target.lineTo(px-halfW,py);target.closePath();
        }
        ctx.fillStyle=group.floorLevel===0?"#887052":group.floorLevel===1?"#9c8668":"#b3a17e";
        ctx.fill();
        // Warm, restrained timber grain is baked into the static floor cache.
        // Clip every mark to its diamond so visual detail never changes tile geometry.
        ctx.save();
        ctx.beginPath();ctx.moveTo(px,py-halfH);ctx.lineTo(px+halfW,py);
        ctx.lineTo(px,py+halfH);ctx.lineTo(px-halfW,py);ctx.closePath();ctx.clip();
        const grainSeed=(tile.gx*17+tile.gy*31+group.floorLevel*13)>>>0;
        ctx.strokeStyle="rgba(48,31,20,.20)";ctx.lineWidth=.75;
        for(let plank=0;plank<3;plank++){
          const offset=(plank-1)*halfH*.48;
          ctx.beginPath();
          ctx.moveTo(px-halfW,py-halfH*.48+offset);
          ctx.lineTo(px+halfW,py+halfH*.48+offset);
          ctx.stroke();
        }
        ctx.strokeStyle="rgba(231,202,157,.15)";ctx.lineWidth=.65;
        for(let grain=0;grain<3;grain++){
          const offset=((grainSeed>>>(grain*3))%9-4)*.7;
          const startX=px-halfW*.62+grain*halfW*.38;
          const startY=py-halfH*.25+offset;
          ctx.beginPath();ctx.moveTo(startX,startY);
          ctx.lineTo(startX+halfW*.25,startY+halfH*.12);ctx.stroke();
        }
        ctx.restore();
        // Seamless floor surface: no bright tile outlines or internal grid strokes.
        shadeCtx.fillStyle="rgba(5,10,16,.34)";
        shadeCtx.fill();
        // Restrained contact shadow along both rear-facing edges.
        shadeCtx.beginPath();
        shadeCtx.moveTo(px,py-halfH);
        shadeCtx.lineTo(px+halfW,py);
        shadeCtx.lineTo(px+halfW,py+2);
        shadeCtx.lineTo(px,py-halfH+2);
        shadeCtx.closePath();
        shadeCtx.fill();
        shadeCtx.beginPath();
        shadeCtx.moveTo(px,py-halfH);
        shadeCtx.lineTo(px-halfW,py);
        shadeCtx.lineTo(px-halfW,py+2);
        shadeCtx.lineTo(px,py-halfH+2);
        shadeCtx.closePath();
        shadeCtx.fill();
      }
      this.entries.set(key,{canvas,shade,floorLevel:group.floorLevel,roomId:group.roomId,tiles:group.tiles});
    }
    this.buildCount++;
  }
  draw(ctx,camera,floorLevelFilter=null) {
    if(this.revision!==this.building.roomRevision){this.build();this.revision=this.building.roomRevision;}
    this.lastDrawCount=0;
    for(const entry of this.entries.values()) {
      if(floorLevelFilter!==null&&entry.floorLevel!==floorLevelFilter) continue;
      const tiles=entry.tiles;
      if(!tiles.length) continue;
      camera.worldToScreenInto(this.origin,this.building.x,this.building.y,this.building.terrainElevation);
      const x=this.origin.x-this.marginX*camera.zoom;
      const y=this.origin.y-this.marginY*camera.zoom-entry.floorLevel*FLOOR_HEIGHT_PX*camera.zoom;
      const drawLayer=(surface,getAlpha)=>{
        const firstAlpha=getAlpha(tiles[0]);
        if(tiles.every(tile=>Math.abs(getAlpha(tile)-firstAlpha)<1e-4)) {
          if(firstAlpha>.005) {
            ctx.save();ctx.globalAlpha=firstAlpha;
            ctx.drawImage(surface,x,y,this.width*camera.zoom,this.height*camera.zoom);
            ctx.restore();this.lastDrawCount++;
          }
          return;
        }
        // A room cache can contain tiles with different X-ray targets. Clip the
        // cached image per tile so one faded front tile cannot erase/fill an
        // unrelated part of the roof or upper-floor surface.
        const halfW=this.tileWidth*camera.zoom*.5,halfH=this.tileHeight*camera.zoom*.5;
        for(const tile of tiles) {
          const alpha=getAlpha(tile);
          if(alpha<=.005) continue;
          camera.worldToScreenInto(this.tileScreen,tile.gx+.5,tile.gy+.5,this.building.terrainElevation);
          const cx=this.tileScreen.x,cy=this.tileScreen.y-entry.floorLevel*FLOOR_HEIGHT_PX*camera.zoom;
          ctx.save();ctx.globalAlpha=alpha;
          ctx.beginPath();ctx.moveTo(cx,cy-halfH);ctx.lineTo(cx+halfW,cy);
          ctx.lineTo(cx,cy+halfH);ctx.lineTo(cx-halfW,cy);ctx.closePath();ctx.clip();
          ctx.drawImage(surface,x,y,this.width*camera.zoom,this.height*camera.zoom);
          ctx.restore();this.lastDrawCount++;
        }
      };
      drawLayer(entry.canvas,tile=>tile.currentAlpha);
      if(tiles.some(tile=>tile.darkenAlpha>.005)) drawLayer(entry.shade,tile=>tile.darkenAlpha);
    }
    return this.lastDrawCount;
  }
  get count(){return this.entries.size;}
  get surfaces(){return this.entries.size;}
}
