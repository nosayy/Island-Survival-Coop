import { stepEntity } from "../engine/physics.js";
import { getFacingIndexFromWorldVector, getFacingSprite } from "./playerMovement.js";

export class Player {
  constructor(x,y,elevation=0,floorLevel=0) {
    this.type="player";this.x=x;this.y=y;this.elevation=elevation;
    this.floorLevel=floorLevel;this.wz=floorLevel*68;
    this.onStairs=false;this.stairProgress=0;this.stairFromFloor=floorLevel;this.stairToFloor=floorLevel;
    this.velocityX=0;this.velocityY=0;this.collisionShape="circle";this.collisionRadius=.22;
    this.solid=false;this.speed=4.2;this.moving=false;this.terrain="grass";this.rippleTime=0;
    this.moveVectorX=0;this.moveVectorY=0;
    this.facingIndex=4;this.facingDirection="down";this.facingFrame=4;this.facingMirror=false;
    this.pivotWorldX=x;this.pivotWorldY=y;this.sortDepth=x+y;
  }
  updateFacing(ix,iy) {
    if(Math.hypot(ix,iy)<=0.0001) return;
    const facingIndex=getFacingIndexFromWorldVector(ix,iy);
    if(facingIndex<0) return;
    this.facingIndex=facingIndex;
    const sprite=getFacingSprite(facingIndex);
    this.facingDirection=sprite.direction;
    this.facingFrame=sprite.frame;
    this.facingMirror=sprite.flipX;
  }
  updateOnStairs(ix,iy,dt,ascentX,ascentY) {
    const inputLength=Math.hypot(ix,iy);
    if(inputLength>1){ix/=inputLength;iy/=inputLength;}
    this.updateFacing(ix,iy);
    const alongInput=ix*ascentX+iy*ascentY;
    const oldX=this.x,oldY=this.y;
    this.x+=ascentX*alongInput*this.speed*dt;
    this.y+=ascentY*alongInput*this.speed*dt;
    if(dt>0){this.velocityX=(this.x-oldX)/dt;this.velocityY=(this.y-oldY)/dt;}
    else{this.velocityX=0;this.velocityY=0;}
    this.moveVectorX=ascentX*alongInput;
    this.moveVectorY=ascentY*alongInput;
    this.moving=Math.abs(this.velocityX)+Math.abs(this.velocityY)>.0001;
    this.pivotWorldX=this.x;this.pivotWorldY=this.y;this.sortDepth=this.x+this.y;
  }
  update(ix,iy,dt,island,grid,out) {
    const oldX=this.x,oldY=this.y;
    const inputLength=Math.hypot(ix,iy);
    if(inputLength>1){ix/=inputLength;iy/=inputLength;}
    if(inputLength>0.0001) {
      const normalizedLength=Math.hypot(ix,iy)||1;
      this.moveVectorX=ix/normalizedLength;
      this.moveVectorY=iy/normalizedLength;
      const facingIndex=getFacingIndexFromWorldVector(ix,iy);
      if(facingIndex>=0) {
        this.facingIndex=facingIndex;
        const sprite=getFacingSprite(facingIndex);
        this.facingDirection=sprite.direction;
        this.facingFrame=sprite.frame;
        this.facingMirror=sprite.flipX;
      }
    } else {
      this.moveVectorX=0;
      this.moveVectorY=0;
    }
    stepEntity(this,ix,iy,dt,island,grid,out,this.speed);
    if(dt>0){this.velocityX=(this.x-oldX)/dt;this.velocityY=(this.y-oldY)/dt;}
    this.pivotWorldX=this.x;this.pivotWorldY=this.y;this.sortDepth=this.x+this.y;
    if(this.terrain==="shallow"&&this.moving)this.rippleTime+=dt;
  }
}
