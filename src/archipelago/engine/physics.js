export function terrainSpeedMultiplier(island,x,y,entity=null) {
  if(entity?.insideBuilding) return 1;
  const tile=island.getTile(x,y);
  if(!tile||tile.material==="water") return 0;
  return tile.material==="shallow"?.65:1;
}
function overlaps(entity,x,y,radius) {
  if(entity.collisionShape==="box") {
    const hw=(entity.collisionWidth??.8)/2,hh=(entity.collisionHeight??.8)/2;
    const nx=Math.max(entity.x-hw,Math.min(x,entity.x+hw));
    const ny=Math.max(entity.y-hh,Math.min(y,entity.y+hh));
    const dx=x-nx,dy=y-ny;return dx*dx+dy*dy<radius*radius;
  }
  const combined=radius+(entity.collisionRadius??.25),dx=x-entity.x,dy=y-entity.y;
  return dx*dx+dy*dy<combined*combined;
}
function blocked(x,y,radius,self,island,grid,out) {
  if(terrainSpeedMultiplier(island,x,y,self)===0) return true;
  grid.queryNeighborhood(x,y,out,self.floorLevel??0);
  for(let i=0;i<out.length;i++) {
    const entity=out[i];
    if(entity!==self&&entity.solid&&(entity.floorLevel??0)===(self.floorLevel??0)&&
      overlaps(entity,x,y,radius)) return true;
  }
  return false;
}
export function moveWithSliding(entity,dx,dy,island,grid,out,radius=entity.collisionRadius??.22) {
  const sx=entity.x,sy=entity.y;
  // Sweep movement in short axis-aligned steps. Checking only the final
  // position lets fast entities tunnel through thin walls and door frames.
  const maxStep=Math.max(.05,Math.min(.12,radius*.5));
  const moveAxis=(axis,distance)=>{
    if(!distance)return;
    const steps=Math.max(1,Math.ceil(Math.abs(distance)/maxStep));
    const step=distance/steps;
    for(let i=0;i<steps;i++){
      const x=axis==="x"?entity.x+step:entity.x;
      const y=axis==="y"?entity.y+step:entity.y;
      if(blocked(x,y,radius,entity,island,grid,out))break;
      entity[axis]=axis==="x"?x:y;
    }
  };
  moveAxis("x",dx);
  moveAxis("y",dy);
  entity.velocityX=entity.x-sx;entity.velocityY=entity.y-sy;
  const tile=island.getTile(entity.x,entity.y);
  entity.elevation=tile?.elevation??0;entity.terrain=tile?.material??"water";
  return entity.x!==sx||entity.y!==sy;
}
export function stepEntity(entity,inputX,inputY,dt,island,grid,out,speed=3.2) {
  const length=Math.hypot(inputX,inputY);
  if(length>1){inputX/=length;inputY/=length;}
  const multiplier=terrainSpeedMultiplier(island,entity.x,entity.y,entity);
  moveWithSliding(entity,inputX*speed*multiplier*dt,inputY*speed*multiplier*dt,
    island,grid,out,entity.collisionRadius??.22);
  entity.moving=Math.abs(entity.velocityX)+Math.abs(entity.velocityY)>.0001;
  return entity.moving;
}
