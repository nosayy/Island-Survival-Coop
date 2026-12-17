import test from "node:test";
import assert from "node:assert/strict";
import { createThreeStoreyVilla, updateBuildingXRay } from "../src/archipelago/world/building/MultiFloorBuilding.js";
import { createEngineLabScene, getBuildingWallCornerPosts, getVisibleBuildingWallCornerPosts } from "../src/archipelago/scene/createEngineLabScene.js";
import { Canvas2DRenderer, getPlayerBuildingOcclusion, getRoomBoundaryEndpoints, getRenderEntityDepth, isExteriorInFrontOfBuilding } from "../src/archipelago/render/Canvas2DRenderer.js";
import { BuildingFloorCache } from "../src/archipelago/render/BuildingFloorCache.js";


test("building floor cache renders the complete floor surface",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const tiles=building.floors.filter(tile=>tile.floorLevel===0);
  const cache=new BuildingFloorCache(building,{canvasFactory:(width,height)=>({
    width,height,getContext:()=>({beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},drawImage(){},save(){},restore(){}})
  })});
  let drawCalls=0;
  const context={save(){},restore(){},drawImage(){drawCalls++;},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){}};
  const camera={zoom:1,worldToScreenInto(out,x,y){out.x=x*48;out.y=y*24;return out;}};
  cache.draw(context,camera,0);
  const cachedTiles=[...cache.entries.values()].filter(entry=>entry.floorLevel===0).flatMap(entry=>entry.tiles);
  assert.equal(cachedTiles.length,tiles.length,"Every floor tile must remain in the cache.");
  assert.ok(drawCalls>0,"The complete cached floor surface must be drawn.");
});

test("corner posts are visible outside but hidden from interior views",()=>{
  const posts={start:true,end:false};
  assert.equal(getVisibleBuildingWallCornerPosts(posts,false),posts,
    "Exterior views must retain the assigned structural corner posts.");
  assert.equal(getVisibleBuildingWallCornerPosts(posts,true),null,
    "Interior views must hide exterior-only corner posts.");
});

test("vertical wall panel joints render outside but not from the interior",()=>{
  const drawStyles=(showWallJoints)=>{
    const strokes=[];
    const context=new Proxy({globalAlpha:1,strokeStyle:""},{ 
      get(target,key){
        if(key in target)return target[key];
        if(key==="stroke")return ()=>strokes.push(target.strokeStyle);
        return ()=>{};
      },
      set(target,key,value){target[key]=value;return true;}
    });
    const renderer=new Canvas2DRenderer({getContext:()=>context});
    renderer.drawRoomWall(100,100,"south",1,false,false,null,showWallJoints);
    return strokes;
  };
  const exterior=drawStyles(true),interior=drawStyles(false);
  assert.ok(exterior.includes("rgba(229,199,157,.12)"),
    "Exterior wall faces retain their vertical panel joints.");
  assert.ok(!interior.includes("rgba(229,199,157,.12)"),
    "Interior wall faces must not show exterior panel joints.");
});

test("villa corner posts are assigned once per perpendicular wall junction",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const assignments=getBuildingWallCornerPosts(building);
  const boundaryVertices=new Map();
  for(const piece of building.pieces){
    if(!["wall","window","door","railing"].includes(piece.type))continue;
    const {gx,gy,orientation}=piece;
    const endpoints=orientation==="N"?[[gx,gy],[gx+1,gy]]:
      orientation==="E"?[[gx+1,gy],[gx+1,gy+1]]:
      orientation==="S"?[[gx,gy+1],[gx+1,gy+1]]:[[gx,gy],[gx,gy+1]];
    const axis=orientation==="N"||orientation==="S"?"x":"y";
    for(const [x,y] of endpoints){
      const key=piece.floorLevel+":"+x+":"+y;
      let value=boundaryVertices.get(key);if(!value){value={axes:new Set(),walls:[]};boundaryVertices.set(key,value);}
      value.axes.add(axis);if(piece.type==="wall"||piece.type==="window")value.walls.push(piece.id);
    }
  }
  const claimed=new Set();
  for(const [id,flags] of assignments){
    const piece=building.pieces.find(item=>item.id===id);
    assert.ok(piece&&["wall","window"].includes(piece.type),"Only wall/window segments may own a corner post.");
    for(const [index,enabled] of [[0,flags.start],[1,flags.end]]){
      if(!enabled)continue;
      const {gx,gy,orientation}=piece;
      const [x,y]=(orientation==="N"?[[gx,gy],[gx+1,gy]]:
        orientation==="E"?[[gx+1,gy],[gx+1,gy+1]]:
        orientation==="S"?[[gx,gy+1],[gx+1,gy+1]]:[[gx,gy],[gx,gy+1]])[index];
      const key=piece.floorLevel+":"+x+":"+y;
      const vertex=boundaryVertices.get(key);
      assert.ok(vertex.axes.size>1,"A post must exist only where perpendicular boundaries meet.");
      assert.ok(!claimed.has(key),"A shared corner must have exactly one post owner.");
      claimed.add(key);
    }
  }
  const expected=[...boundaryVertices.values()].filter(v=>v.axes.size>1&&v.walls.length>0).length;
  assert.equal(claimed.size,expected,"Every structural junction receives one post, not one per adjoining segment.");
});

test("front south and east wall geometry shares one exact lower corner",()=>{
  const south=getRoomBoundaryEndpoints(120,80,"south",24,12),east=getRoomBoundaryEndpoints(120,80,"east",24,12);
  assert.deepEqual(south[0],east[1],"South and east wall segments must meet at the same projected corner.");
});
test("screen-space occlusion detects a player hidden behind the north-east villa walls",()=>{
  const building=createThreeStoreyVilla({x:10,y:10}),player={x:15.5,y:8.5,floorLevel:0,wz:0,elevation:0};
  const occlusion=getPlayerBuildingOcclusion(building,player);
  assert.equal(occlusion.occluded,true,"The player sprite intersects a camera-facing wall polygon.");
  assert.ok(occlusion.occludedPieceIds.size>0);updateBuildingXRay(building,player,.2,false,{behindBuilding:occlusion.occluded,occludedPieceIds:occlusion.occludedPieceIds});
  assert.ok([...occlusion.occludedPieceIds].every(id=>building.pieces.find(piece=>piece.id===id)?.targetAlpha===.25),
    "Only foreground pieces intersecting the player must fade to alpha 0.25.");
  assert.ok(building.pieces.filter(piece=>!occlusion.occludedPieceIds.has(piece.id)).every(piece=>piece.targetAlpha===1),
    "Every unrelated building piece must remain fully opaque.");
  const renderer=new Canvas2DRenderer({getContext:()=>({})});
  assert.equal(typeof renderer.drawPlayerSilhouette,"undefined","No colored player silhouette may be available.");
  assert.equal(building.behindBuildingOccluded,true);
  assert.equal(building.behindOccludedPieceCount,occlusion.occludedPieceIds.size);
});
test("exterior X-ray uses a slightly wider player coverage area",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const player={x:15.5,y:8.5,floorLevel:0,wz:0,elevation:0};
  const previous=getPlayerBuildingOcclusion(building,player,{
    playerHalfWidth:7.5,playerTop:19,playerBottom:5.5
  });
  const expanded=getPlayerBuildingOcclusion(building,player);
  assert.ok(expanded.occludedPieceIds.size>=previous.occludedPieceIds.size,
    "The expanded X-ray coverage must not detect fewer foreground blockers.");
  assert.equal(expanded.occluded,true,"The existing exterior occlusion case must remain covered.");
});

test("exterior X-ray restores every faded piece after the player leaves the occlusion area",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const hiddenPlayer={x:15.5,y:8.5,floorLevel:0,wz:0,elevation:0};
  const hidden=getPlayerBuildingOcclusion(building,hiddenPlayer);
  assert.equal(hidden.occluded,true,"The behind-villa position must detect a real foreground overlap.");
  assert.ok(hidden.occludedPieceIds.size>0);
  updateBuildingXRay(building,hiddenPlayer,.2,false,{
    behindBuilding:hidden.occluded,
    occludedPieceIds:hidden.occludedPieceIds
  });
  const faded=building.pieces.filter(piece=>piece.targetAlpha===.25);
  assert.equal(faded.length,hidden.occludedPieceIds.size,
    "Only pieces returned by the occlusion query may fade.");
  assert.ok(faded.every(piece=>hidden.occludedPieceIds.has(piece.id)));

  const clearPlayer={x:14.5,y:19.5,floorLevel:0,wz:0,elevation:0};
  const clear=getPlayerBuildingOcclusion(building,clearPlayer);
  assert.equal(clear.occluded,false,"The front-side position must no longer be occluded.");
  updateBuildingXRay(building,clearPlayer,.2,false,{
    behindBuilding:clear.occluded,
    occludedPieceIds:clear.occludedPieceIds
  });
  assert.ok(building.pieces.every(piece=>piece.targetAlpha===1),
    "Leaving the overlap must restore every building piece to full opacity.");
});

test("screen-space occlusion ignores building geometry that is behind the player",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const player={x:14.5,y:19.5,floorLevel:0,wz:0,elevation:0};
  const result=getPlayerBuildingOcclusion(building,player);
  assert.equal(result.occluded,false,"A wall behind the player must not activate exterior X-ray.");
});
test("screen-space occlusion does not trigger for a player standing in front of the villa",()=>{
  const building=createThreeStoreyVilla({x:10,y:10}),player={x:14.5,y:19.5,floorLevel:0,wz:0,elevation:0};
  assert.equal(getPlayerBuildingOcclusion(building,player).occluded,false);
});

test("screen-space occlusion also detects the rear north wall",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const player={x:14.5,y:8.5,floorLevel:0,wz:0,elevation:0};
  const result=getPlayerBuildingOcclusion(building,player);
  assert.equal(result.occluded,true,"The rear north wall must not leave the player hidden.");
  assert.ok([...result.occludedPieceIds].some(id=>building.pieces.find(piece=>piece.id===id)?.orientation==="N"),
    "At least one north-facing wall must be identified as an occluder.");
});

test("Canvas2D wall drawing preserves the X-ray alpha supplied by the building model",()=>{
  const assignedAlpha=[];
  const assignedStyles=[];
  const context=new Proxy({globalAlpha:1},{
    get(target,key){return key in target?target[key]:(()=>{});},
    set(target,key,value){if(key==="globalAlpha")assignedAlpha.push(value);if(key==="strokeStyle")assignedStyles.push(value);target[key]=value;return true;}
  });
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  renderer.drawRoomWall(100,100,"south",.2,false,false);
  assert.ok(assignedAlpha.includes(.2),
    "A faded foreground wall must remain translucent in the actual Canvas2D draw call.");
  assignedAlpha.length=0;
  renderer.drawRoomWall(100,100,"south",.2,false,true);
  assert.ok(assignedAlpha.includes(1),
    "A low cutaway wall should remain opaque while its height is reduced.");
  assert.ok(assignedStyles.includes("#211710"),"The top edge of the cutaway wall must have a dark cut line.");
});

test("second-floor cutaway wall geometry is rendered as a low opaque rail",()=>{
  const points=[];
  const context=new Proxy({globalAlpha:1},{
    get(target,key){return key in target?target[key]:(()=>{});},
    set(target,key,value){target[key]=value;return true;}
  });
  context.moveTo=(x,y)=>points.push([x,y]);
  context.lineTo=(x,y)=>points.push([x,y]);
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  renderer.drawRoomWall(100,100,"south",.2,false,true);
  assert.ok(points.length>=4);
  const baseA=points[0][1],topA=points[3][1];
  assert.ok(Math.abs((baseA-topA)-4)<=.01,
    "The cutaway wall body must be reduced to the 4px low rail, not the full 68px storey.");
});


test("villa furniture uses distinct isometric silhouettes and material faces",()=>{
  const calls=[];
  const context=new Proxy({globalAlpha:1},{
    get(target,key){if(key in target)return target[key];return (...args)=>calls.push(String(key));},
    set(target,key,value){target[key]=value;return true;}
  });
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  for(const type of ["chest","table","sofa","bed","wardrobe","generator"]){
    calls.length=0;renderer.lastDrawCount=0;renderer.drawRoomFurniture(100,100,type);
    assert.ok(calls.includes("ellipse"),type+" should cast a grounded contact shadow.");
    assert.ok(calls.filter(call=>call==="fill").length>=3,type+" should have separate 3D material faces.");
    assert.ok(calls.includes("stroke"),type+" should expose restrained edge detail.");
  }
  assert.equal(renderer.lastDrawCount,1);
});

test("villa roof renders as a layered isometric slab with restrained membrane seams",()=>{
  const calls=[],fillStyles=[];
  const context=new Proxy({globalAlpha:1},{
    get(target,key){if(key in target)return target[key];return (...args)=>calls.push({name:String(key),args});},
    set(target,key,value){if(key==="fillStyle")fillStyles.push(value);target[key]=value;return true;}
  });
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  renderer.drawRoomRoof(100,80);
  assert.ok(calls.filter(call=>call.name==="fill").length>=3,"Roof must expose separate slab faces.");
  assert.ok(calls.filter(call=>call.name==="stroke").length>=4,"Roof surface must include restrained membrane seams.");
  assert.ok(calls.some(call=>call.name==="clip"),"Roof seams must stay clipped to the unchanged diamond footprint.");
  assert.ok(fillStyles.includes("#777064"),"Roof top must use the weathered mineral surface material.");
  assert.equal(renderer.lastDrawCount,1,"A roof tile remains one render item.");
});

test("villa wall foundation plinth is a separate shallow material layer and respects X-ray alpha",()=>{
  const calls=[],fillStyles=[],alphas=[];
  const context=new Proxy({globalAlpha:1},{
    get(target,key){if(key in target)return target[key];return (...args)=>calls.push({name:String(key),args});},
    set(target,key,value){if(key==="fillStyle")fillStyles.push(value);if(key==="globalAlpha")alphas.push(value);target[key]=value;return true;}
  });
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  renderer.drawRoomWall(100,100,"south",.25,false,false);
  assert.ok(fillStyles.includes("#3d2b20"),"The wall must render its distinct dark foundation plinth.");
  assert.ok(calls.filter(call=>call.name==="fill").length>=3,"The wall and plinth must be separate filled layers.");
  assert.ok(alphas.includes(.25),"The plinth must inherit the wall's X-ray transparency.");
  assert.equal(renderer.lastDrawCount,1,"The plinth remains part of its existing wall render item.");
});


test("renderer no longer exposes a global world visibility darkness mask",()=>{
  const renderer=new Canvas2DRenderer({getContext:()=>({})});
  assert.equal(typeof renderer.drawWorldVisibilityMask,"undefined",
    "World visibility must not apply a global darkness overlay; X-ray and floor layering remain independent.");
});

test("leaving exterior occlusion snaps currentAlpha cleanly back to exact 1.0",()=>{
  const building=createThreeStoreyVilla({x:10,y:10});
  const hiddenPlayer={x:15.5,y:8.5,floorLevel:0,wz:0,elevation:0};
  const hidden=getPlayerBuildingOcclusion(building,hiddenPlayer);
  for(let i=0;i<60;i++){
    updateBuildingXRay(building,hiddenPlayer,1/60,false,{behindBuilding:hidden.occluded,occludedPieceIds:hidden.occludedPieceIds});
  }
  const clearPlayer={x:14.5,y:19.5,floorLevel:0,wz:0,elevation:0};
  for(let i=0;i<90;i++){
    updateBuildingXRay(building,clearPlayer,1/60,false,{behindBuilding:false,occludedPieceIds:new Set()});
  }
  assert.ok(building.pieces.every(piece=>piece.currentAlpha===1&&piece.darkenAlpha===0),
    "Every building piece must settle back to exact alpha 1 and darkenAlpha 0.");
});

test("drawRoomFurniture preserves caller globalAlpha instead of forcing opaque 1.0",()=>{
  const assignedAlpha=[];
  const context=new Proxy({globalAlpha:0.76},{
    get(target,key){return key in target?target[key]:(()=>{});},
    set(target,key,value){if(key==="globalAlpha")assignedAlpha.push(value);target[key]=value;return true;}
  });
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  renderer.drawRoomFurniture(100,100,"chest");
  assert.equal(assignedAlpha.includes(1),false,"Furniture must preserve the dimmed/X-ray globalAlpha set by the renderer.");
});

test("Project Zomboid depth sorting places rear walls behind contents, front walls in front, and exterior front players in front of the building",()=>{
  const scene=createEngineLabScene();
  const bounds=scene.building.bounds;
  const gx=bounds.minX+2,gy=bounds.minY+2;
  const rearWall={type:"room-wall",side:"n",x:gx+.5,y:gy,pivotWorldX:gx+.5,pivotWorldY:gy+.5};
  const furniture={type:"room-furniture",pivotWorldX:gx+.5,pivotWorldY:gy+.5};
  const frontWall={type:"room-wall",side:"s",x:gx+.5,y:gy+1,pivotWorldX:gx+.5,pivotWorldY:gy+.5};
  const playerBehind={type:"player",pivotWorldX:gx+.5,pivotWorldY:gy+.7};
  const playerInFront={type:"player",pivotWorldX:gx+.5,pivotWorldY:gy+1.2};

  assert.ok(getRenderEntityDepth(rearWall)<getRenderEntityDepth(furniture));
  assert.ok(getRenderEntityDepth(furniture)<getRenderEntityDepth(frontWall));
  assert.ok(getRenderEntityDepth(playerBehind)<getRenderEntityDepth(frontWall));
  assert.ok(getRenderEntityDepth(playerInFront)>getRenderEntityDepth(frontWall));

  assert.equal(isExteriorInFrontOfBuilding({type:"player",pivotWorldX:bounds.minX+4,pivotWorldY:bounds.maxY+.4},bounds),true);
  assert.equal(isExteriorInFrontOfBuilding({type:"player",pivotWorldX:bounds.minX+4,pivotWorldY:bounds.minY-.5},bounds),false);
});

test("stairwell opening draws matching landing flooring without an opaque shaft plug and sorts stairs behind the player",()=>{
  const fillStyles=[];
  const context=new Proxy({globalAlpha:1,fillStyle:"",strokeStyle:"",lineWidth:1,font:"",textAlign:"center",textBaseline:"middle"},{
    get(target,key){return key in target?target[key]:(()=>{});},
    set(target,key,value){if(key==="fillStyle")fillStyles.push(value);target[key]=value;return true;}
  });
  const renderer=new Canvas2DRenderer({getContext:()=>context});
  renderer.drawRoomStairOpening(120,100,"N",2,2);
  assert.equal(fillStyles.includes("#211a14"),false,"Stairwell shaft must remain open instead of painting an opaque dark plug.");
  assert.ok(fillStyles.includes("#b3a17e"),"Roof stairwell opening must draw matching top landing flooring.");

  const scene=createEngineLabScene();
  const northStair=scene.building.stairs.find(s=>s.floorLevel===1);
  const stairEntity=scene.buildingEntities.find(e=>e.modelPiece===northStair);
  const landingPiece=scene.building.pieces.find(p=>p.stairId===northStair.stairId+"-landing");
  const landingEntity=scene.buildingEntities.find(e=>e.modelPiece===landingPiece);
  assert.equal(getRenderEntityDepth(landingEntity),-500);
  const descendingPlayer={
    type:"player",
    x:northStair.stairGeometry.x,
    y:northStair.stairGeometry.y-northStair.stairGeometry.length*0.5,
    pivotWorldX:northStair.stairGeometry.x,
    pivotWorldY:northStair.stairGeometry.y-northStair.stairGeometry.length*0.5,
    onStairs:true,
    stairId:northStair.stairId
  };
  assert.ok(getRenderEntityDepth(stairEntity,descendingPlayer)<getRenderEntityDepth(descendingPlayer,descendingPlayer),
    "A North-bound staircase must sort behind the player walking on its steps.");
});
