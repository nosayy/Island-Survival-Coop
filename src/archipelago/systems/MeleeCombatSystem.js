const SCREEN_FACING=Object.freeze([
  [0,-1],[Math.SQRT1_2,-Math.SQRT1_2],[1,0],[Math.SQRT1_2,Math.SQRT1_2],
  [0,1],[-Math.SQRT1_2,Math.SQRT1_2],[-1,0],[-Math.SQRT1_2,-Math.SQRT1_2]
]);
const WEAPONS=Object.freeze({
  axe:{damage:34,reach:1.9},knife:{damage:22,reach:1.25},
  flashlight:{damage:10,reach:1.05},none:{damage:6,reach:.9}
});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function getPlayerAttackDirection(player){
  const [sx,sy]=SCREEN_FACING[((player.facingIndex??4)%8+8)%8];
  const x=sx+2*sy,y=2*sy-sx,length=Math.hypot(x,y)||1;
  return {x:x/length,y:y/length};
}
export function getMeleeWeaponStats(equipped="axe"){
  return WEAPONS[equipped]??WEAPONS.none;
}
export class MeleeCombatSystem{
  constructor({duration=.62,strikeProgress=.58,cooldown=.18,coneRadians=1.12}={}){
    this.duration=duration;this.strikeProgress=strikeProgress;this.cooldownDuration=cooldown;
    this.coneDot=Math.cos(coneRadians);this.cooldown=0;this.elapsed=0;
    this.active=false;this.hitResolved=false;
  }
  start(player){
    if(this.active||this.cooldown>0)return false;
    this.active=true;this.elapsed=0;this.hitResolved=false;player.attackProgress=0;
    return true;
  }
  update(dt,player,targets=[]){
    if(!Number.isFinite(dt)||dt<=0)return [];
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(!this.active){player.attackProgress=0;return []}
    this.elapsed+=dt;
    player.attackProgress=clamp(this.elapsed/this.duration,0,1);
    if(!this.hitResolved&&player.attackProgress>=this.strikeProgress){
      this.hitResolved=true;
      const hit=this.resolveHit(player,targets);
      if(hit)return [hit];
    }
    if(this.elapsed>=this.duration){
      this.active=false;player.attackProgress=0;this.cooldown=this.cooldownDuration;
    }
    return [];
  }
  resolveHit(player,targets){
    const facing=getPlayerAttackDirection(player);
    const weapon=getMeleeWeaponStats(player.equippedItem??"axe");
    const candidates=[];
    for(const target of targets){
      if(!target||target.isDead||!(target.species==="wolf"||target.type==="wolf"))continue;
      if((target.floorLevel??0)!==(player.floorLevel??0))continue;
      const dx=target.x-player.x,dy=target.y-player.y;
      const distance=Math.hypot(dx,dy);
      if(distance<=.0001||distance>weapon.reach)continue;
      const dot=(dx*facing.x+dy*facing.y)/distance;
      if(dot<this.coneDot)continue;
      candidates.push({target,distance});
    }
    candidates.sort((a,b)=>a.distance-b.distance);
    const target=candidates[0]?.target;
    if(!target)return null;
    const maxHealth=target.maxHealth??100;
    const health=target.health??maxHealth;
    target.maxHealth=maxHealth;
    target.health=Math.max(0,health-weapon.damage);
    target.hitFlashTimer=.2;
    const killed=target.health<=0;
    if(killed){target.isDead=true;target.state="dead";target.path=[];target.pathIndex=0;target.velocityX=0;target.velocityY=0}
    return {target,damage:Math.min(weapon.damage,health),remaining:target.health,killed};
  }
  reset(player=null){
    this.active=false;this.elapsed=0;this.cooldown=0;this.hitResolved=false;
    if(player)player.attackProgress=0;
  }
}
