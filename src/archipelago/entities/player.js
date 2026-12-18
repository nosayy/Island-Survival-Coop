import { moveWithSliding, stepEntity } from "../engine/physics.js";
import { getFacingIndexFromWorldVector, getFacingSprite } from "./playerMovement.js";

export class Player {
  constructor(x,y,elevation=0,floorLevel=0) {
    this.id="player";this.type="player";this.trackSource=true;this.x=x;this.y=y;this.elevation=elevation;
    this.maxHealth=100;this.health=100;this.bleeding=false;this.bleedTimer=0;this.hitFlashTimer=0;
    this.maxStamina=100;this.stamina=100;this.exhausted=false;this.staminaRegenDelay=0;
    this.backpackCapacity=16;this.inventory={wood:0,berries:0};this.interactionTimer=0;this.interactionProgress=0;this.pendingInteraction=null;
    this.floorLevel=floorLevel;this.wz=floorLevel*68;
    this.onStairs=false;this.stairProgress=0;this.stairFromFloor=floorLevel;this.stairToFloor=floorLevel;
    this.stairTargetFloor=floorLevel;this.stairRoomState=null;this.stairTransitionCooldown=0;this.stairMoveIntent=0;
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
  updateOnStairs(ix,iy,dt,ascentX,ascentY,island=null,grid=null,out=[]) {
    const inputLength=Math.hypot(ix,iy);
    if(inputLength>1){ix/=inputLength;iy/=inputLength;}
    const alongInput=ix*ascentX+iy*ascentY;
    const moveX=ascentX*alongInput*this.speed*dt;
    const moveY=ascentY*alongInput*this.speed*dt;
    const oldX=this.x,oldY=this.y;
    this.stairMoveIntent=alongInput;
    this.updateFacing(moveX,moveY);
    if(island&&grid) moveWithSliding(this,moveX,moveY,island,grid,out,this.collisionRadius);
    else {this.x+=moveX;this.y+=moveY;}
    if(dt>0){this.velocityX=(this.x-oldX)/dt;this.velocityY=(this.y-oldY)/dt;}
    else{this.velocityX=0;this.velocityY=0;}
    this.moveVectorX=dt>0?(this.x-oldX)/dt:0;
    this.moveVectorY=dt>0?(this.y-oldY)/dt:0;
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
    this.stairMoveIntent=0;
    stepEntity(this,ix,iy,dt,island,grid,out,this.speed);
    if(dt>0){this.velocityX=(this.x-oldX)/dt;this.velocityY=(this.y-oldY)/dt;}
    this.pivotWorldX=this.x;this.pivotWorldY=this.y;this.sortDepth=this.x+this.y;
    if(this.terrain==="shallow"&&this.moving)this.rippleTime+=dt;
  }
}
