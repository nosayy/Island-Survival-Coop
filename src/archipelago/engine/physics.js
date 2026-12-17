export function terrainSpeedMultiplier(island,x,y,entity=null) {
  if(entity?.insideBuilding) return 1;
  const tile=island.getTile(x,y);
  if(!tile||tile.material==="water") return 0;
  if(tile.material==="shallow") return .65;
  if(tile.material==="cliff") return .76;
  if(tile.material==="peak") return .82;
  if(tile.material==="rock") return .9;
  if(tile.material==="forest"||tile.material==="wetSand") return .94;
  return 1;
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
    if(self.onStairs&&entity.type==="stairwell-collider") continue;
    if(entity!==self&&entity.solid&&(entity.floorLevel??0)===(self.floorLevel??0)&&
      overlaps(entity,x,y,radius)) return true;
  }
  return false;
}
export function moveWithSliding(entity,dx,dy,island,grid,out,radius=entity.collisionRadius??.22) {
  const sx=entity.x,sy=entity.y;
  // Sweep the actual movement vector in short steps. Resolve blocked diagonal
  // steps along the available axis so narrow doorways do not inherit a fixed
  // X-before-Y movement bias.
  const maxStep=Math.max(.05,Math.min(.12,radius*.5));
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/maxStep));
  const stepX=dx/steps,stepY=dy/steps;
  for(let i=0;i<steps;i++){
    const nextX=entity.x+stepX,nextY=entity.y+stepY;
    if(!blocked(nextX,nextY,radius,entity,island,grid,out)){
      entity.x=nextX;entity.y=nextY;
      continue;
    }
    const canX=stepX!==0&&!blocked(nextX,entity.y,radius,entity,island,grid,out);
    const canY=stepY!==0&&!blocked(entity.x,nextY,radius,entity,island,grid,out);
    if(canX&&canY){
      if(Math.abs(stepX)>=Math.abs(stepY)){
        entity.x=nextX;
        if(!blocked(entity.x,nextY,radius,entity,island,grid,out))entity.y=nextY;
      }else{
        entity.y=nextY;
        if(!blocked(nextX,entity.y,radius,entity,island,grid,out))entity.x=nextX;
      }
    }else if(canX)entity.x=nextX;
    else if(canY)entity.y=nextY;
  }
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
