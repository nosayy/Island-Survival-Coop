import { stepEntity } from "../engine/physics.js";

export class Player {
  constructor(x,y,elevation=0,floorLevel=0) {
    this.type="player";this.x=x;this.y=y;this.elevation=elevation;
    this.floorLevel=floorLevel;this.wz=floorLevel*68;
    this.onStairs=false;this.stairProgress=0;this.stairFromFloor=floorLevel;this.stairToFloor=floorLevel;
    this.velocityX=0;this.velocityY=0;this.collisionShape="circle";this.collisionRadius=.22;
    this.solid=false;this.speed=3.2;this.moving=false;this.terrain="grass";this.rippleTime=0;
    this.pivotWorldX=x;this.pivotWorldY=y;this.sortDepth=x+y;
  }
  update(ix,iy,dt,island,grid,out) {
    const oldX=this.x,oldY=this.y;
    stepEntity(this,ix,iy,dt,island,grid,out,this.speed);
    if(dt>0){this.velocityX=(this.x-oldX)/dt;this.velocityY=(this.y-oldY)/dt;}
    this.pivotWorldX=this.x;this.pivotWorldY=this.y;this.sortDepth=this.x+this.y;
    if(this.terrain==="shallow"&&this.moving)this.rippleTime+=dt;
  }
}
