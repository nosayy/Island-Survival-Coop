import test from "node:test";
import assert from "node:assert/strict";
import { createTestIsland } from "../src/archipelago/world/createTestIsland.js";
import { createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";

test("test island generation is deterministic for the same seed", () => {
  const a = createTestIsland({ seed: 42, width: 32, height: 32 });
  const b = createTestIsland({ seed: 42, width: 32, height: 32 });
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      assert.deepEqual(a.getTile(x, y), b.getTile(x, y));
    }
  }
});

test("test island exposes terrain, elevations and separate water collision", () => {
  const island = createTestIsland({ seed: 1847, width: 48, height: 48 });
  const materials = new Set();
  let elevated = 0;
  for (let y = 0; y < island.height; y += 1) {
    for (let x = 0; x < island.width; x += 1) {
      const tile = island.getTile(x, y);
      materials.add(tile.material);
      if (tile.elevation > 0) elevated += 1;
      assert.equal(island.isBlocked(x, y), tile.material === "water");
    }
  }
  assert.ok(materials.has("water"));
  assert.ok(materials.has("sand"));
  assert.ok(materials.has("grass"));
  assert.ok(materials.has("rock"));
  assert.ok(elevated > 0);
});

test("test island rejects invalid dimensions", () => {
  assert.throws(() => createTestIsland({ width: 4, height: 64 }), RangeError);
});

test("engine lab scene creates depth-sortable objects and player", () => {
  const scene = createEngineLabScene({ seed: 7, width: 48, height: 48 });
  assert.ok(scene.objects.length > 0);
  assert.ok(Number.isFinite(scene.player.x));
  assert.ok(scene.project(2, 3).x !== scene.project(2, 3).y);
});


test("engine lab builds and replaces the 2,000-entity stress scenario without leaking grid entries", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const baseGridCount = scene.spatialGrid.count;
  assert.equal(scene.createStressTest({ staticCount: 1200, dynamicCount: 800 }), 2000);
  assert.equal(scene.stressEntityCount, 2000);
  assert.equal(scene.stressStaticEntities.length, 1200);
  assert.equal(scene.dynamicEntities.length, 800);
  assert.equal(scene.spatialGrid.count, baseGridCount + 2000);
  assert.equal(scene.renderables.filter(entity => entity.stressEntity).length, 2000);
  assert.ok(scene.dynamicEntities.every(entity => entity.solid && entity.__grid === scene.spatialGrid));
  scene.createStressTest({ staticCount: 300, dynamicCount: 200 });
  assert.equal(scene.stressEntityCount, 500);
  assert.equal(scene.stressStaticEntities.length, 300);
  assert.equal(scene.dynamicEntities.length, 200);
  assert.equal(scene.spatialGrid.count, baseGridCount + 500);
  assert.equal(scene.renderables.filter(entity => entity.stressEntity).length, 500);
  scene.clearStressTest();
  assert.equal(scene.stressEnabled, false);
  assert.equal(scene.spatialGrid.count, baseGridCount);
  assert.equal(scene.renderables.filter(entity => entity.stressEntity).length, 0);
});

test("engine lab rejects invalid stress entity counts", () => {
  const scene = createEngineLabScene();
  assert.throws(() => scene.createStressTest({ staticCount: -1, dynamicCount: 2 }), RangeError);
  assert.throws(() => scene.createStressTest({ staticCount: 1.5, dynamicCount: 2 }), RangeError);
});


test("engine lab builds a dense deterministic island decoration layer", () => {
  const a = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const b = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const counts = (scene) => scene.objects.reduce((out, item) => {
    out[item.type] = (out[item.type] ?? 0) + 1;
    return out;
  }, {});
  assert.deepEqual(counts(a), counts(b));
  assert.ok(a.objects.length >= 100, "the sample island should have substantial visible decoration");
  for (const type of ["tree", "palm", "rock", "bush", "fern"]) {
    assert.ok(a.objects.some(item => item.type === type), "missing island decoration: " + type);
  }
  assert.ok(a.renderables.some(item => item.type === "palm"));
  assert.ok(a.renderables.some(item => item.type === "bush"));
});


test("starter camp contains game-relevant structures with collision footprints", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const expected = ["shelter","workbench","chest","campfire","collector","drying-rack","raft"];
  for (const type of expected) {
    const object = scene.objects.find(item => item.type === type);
    assert.ok(object, "missing starter-camp structure: " + type);
    const entity = scene.renderables.find(item => item.type === type);
    assert.ok(entity?.solid, type + " should participate in collision");
    assert.equal(entity.collisionShape, "box");
    assert.ok(entity.collisionWidth > 0 && entity.collisionHeight > 0);
  }
});

test("large building walls are solid collision entities and doors remain open gaps",()=>{const scene=createEngineLabScene({seed:1847,width:64,height:64});const walls=scene.buildingEntities.filter(e=>e.type==="room-wall");assert.ok(walls.length>0);assert.ok(walls.every(e=>e.solid&&e.collisionShape==="box"));assert.ok(scene.buildingEntities.some(e=>e.type==="room-door"))});

test("room flood fill creates four rooms and updates when a partition wall is removed",async()=>{const {createLargeBuildingLayout}=await import("../src/archipelago/systems/RoomSystem.js");const b=createLargeBuildingLayout({x:4,y:4,size:8});assert.equal(b.rooms.rooms.length,4);assert.ok(b.walls.length>=40);assert.equal(b.rooms.hasWall(7,8,"east"),true);assert.equal(b.rooms.hasWall(8,7,"south"),true);const revision=b.rooms.revision;assert.equal(b.rooms.removeWall(7,5,"east"),true);assert.ok(b.rooms.revision>revision);assert.ok(b.rooms.rooms.length<4)});
test("building render anchors use tile centers while collision centers remain on structural edges",()=>{
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const boundary=scene.buildingEntities.find(entity=>entity.modelPiece.type==="wall"&&entity.orientation==="S");
  assert.ok(boundary);assert.equal(boundary.pivotWorldX,boundary.modelPiece.x);assert.equal(boundary.pivotWorldY,boundary.modelPiece.y);
  assert.equal(boundary.x,boundary.modelPiece.gx+.5);assert.equal(boundary.y,boundary.modelPiece.gy+1);
});
test("lab scene contains 8x8 building roofs, walls, doors, furniture and solid wall collision",()=>{const scene=createEngineLabScene({seed:1847,width:64,height:64});assert.equal(scene.building.size,8);assert.ok(scene.buildingEntities.some(e=>e.type==="room-roof"));assert.ok(scene.buildingEntities.some(e=>e.type==="room-wall"&&e.windowed));assert.ok(scene.buildingEntities.some(e=>e.type==="room-door"));assert.ok(scene.buildingEntities.some(e=>e.type==="room-furniture"));assert.ok(scene.buildingEntities.filter(e=>e.type==="room-wall").every(e=>e.solid&&e.collisionShape==="box"))});

test("natural shoreline and forest micro-details are generated without collision",()=>{const scene=createEngineLabScene({seed:1847,width:64,height:64});for(const type of ["pebble","shell","grass-tuft","root"]){assert.ok(scene.objects.some(o=>o.type===type),"missing "+type);const entity=scene.renderables.find(e=>e.type===type);assert.ok(entity);assert.equal(entity.solid,false)}});


test("room X-ray hides only the active room roof and leaves neighboring room roofs visible", async () => {
  const { getRoomRenderState } = await import("../src/archipelago/systems/roomRenderState.js");
  const activeRoof = getRoomRenderState({ type: "room-roof", roomId: 2 }, 2);
  const neighborRoof = getRoomRenderState({ type: "room-roof", roomId: 3 }, 2);
  assert.deepEqual(activeRoof, { visible: false, roofHidden: true, wallAlpha: 1 });
  assert.deepEqual(neighborRoof, { visible: true, roofHidden: false, wallAlpha: 1 });
});

test("room X-ray makes only active-room front walls translucent", async () => {
  const { getRoomRenderState } = await import("../src/archipelago/systems/roomRenderState.js");
  assert.equal(getRoomRenderState({ type: "room-wall", roomId: 1, isFront: true }, 1).wallAlpha, 0.25);
  assert.equal(getRoomRenderState({ type: "room-wall", roomId: 1, isFront: false }, 1).wallAlpha, 1);
  assert.equal(getRoomRenderState({ type: "room-wall", roomId: 2, isFront: true }, 1).wallAlpha, 1);
});

test("building visibility toggle hides every building piece but not world entities", async () => {
  const { getRoomRenderState } = await import("../src/archipelago/systems/roomRenderState.js");
  for (const type of ["room-floor", "room-roof", "room-wall", "room-furniture", "room-door"]) {
    assert.equal(getRoomRenderState({ type, roomId: 1 }, 1, false).visible, false, type);
  }
  assert.equal(getRoomRenderState({ type: "player" }, 1, false).visible, true);
  assert.equal(getRoomRenderState({ type: "tree" }, 1, false).visible, true);
});

test("X-ray diagnostics count only active-room roofs hidden by the X-ray policy", async () => {
  const { getRoomRenderState } = await import("../src/archipelago/systems/roomRenderState.js");
  const roofs = [1, 1, 1, 2, 2].map(roomId => ({ type: "room-roof", roomId }));
  const hidden = roofs.filter(entity => getRoomRenderState(entity, 1).roofHidden).length;
  assert.equal(hidden, 3);
  assert.equal(roofs.filter(entity => getRoomRenderState(entity, 1, false).roofHidden).length, 0);
});


test("building collision geometry aligns windows with wall edges and gives furniture a real footprint",()=>{
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const windows=scene.buildingEntities.filter(entity=>entity.modelPiece.type==="window");
  assert.ok(windows.length>0);
  for(const entity of windows) {
    const piece=entity.modelPiece;
    const expectedX=piece.gx+(piece.orientation==="E"?1:piece.orientation==="W"?0:.5);
    const expectedY=piece.gy+(piece.orientation==="S"?1:piece.orientation==="N"?0:.5);
    assert.equal(entity.x,expectedX,"window collision must sit on its structural edge");
    assert.equal(entity.y,expectedY,"window collision must sit on its structural edge");
    assert.equal(entity.solid,true);
  }
  const furniture=scene.buildingEntities.filter(entity=>entity.modelPiece.type==="furniture");
  assert.ok(furniture.length>0);
  for(const entity of furniture) {
    assert.ok(entity.collisionWidth>=.6&&entity.collisionHeight>=.6,
      "furniture must block its footprint instead of an orientation-derived thin strip");
  }
});

test("building entrance is blocked by a closed door and passable when the door is opened",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const door=scene.building.doors.find(item=>item.label==="entrance");
  const entity=scene.buildingEntities.find(item=>item.modelPiece.id===door.id);
  assert.ok(entity);
  const grid=new SpatialGrid({cellSize:4});
  for(const obstacle of scene.buildingEntities) if(obstacle.solid) grid.insert(obstacle);
  assert.equal(entity.solid,true,"closed entrance door must be solid");
  assert.equal(entity.x,door.gx+.5,"entrance door X must be centered on its edge");
  assert.equal(entity.y,door.gy+1,"entrance door Y must be centered on its edge");
  assert.ok(grid.queryNeighborhood(entity.x,entity.y,[],0).includes(entity),"closed entrance door must be registered in the collision grid");
  const start={x:door.gx+.5,y:door.gy+1.5,floorLevel:0,collisionRadius:.22};
  const island={getTile:()=>({material:"grass",elevation:0})};
  const closed={...start};
  for(let i=0;i<20;i++) moveWithSliding(closed,0,-.05,island,grid,[],closed.collisionRadius);
  assert.ok(closed.y>door.gy+1.2,"closed entrance door must stop the player outside");
  door.isOpen=true;entity.solid=false;grid.update(entity);
  const open={...start};
  for(let i=0;i<20;i++) moveWithSliding(open,0,-.05,island,grid,[],open.collisionRadius);
  assert.ok(open.y<door.gy+.8,"opened entrance must allow the player to cross the doorway");
});


test("solid building walls block approach from both sides in all four orientations",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const island={getTile:()=>({material:"grass",elevation:0})};
  const walls=scene.buildingEntities.filter(entity=>
    entity.modelPiece.type==="wall"&&entity.modelPiece.floorLevel===0);
  for(const orientation of ["N","E","S","W"]) {
    const wall=walls.find(entity=>entity.orientation===orientation);
    assert.ok(wall,"missing wall orientation "+orientation);
    const vertical=orientation==="E"||orientation==="W";
    const axis=vertical?"x":"y";
    for(const side of [-1,1]) {
      const player={x:wall.x,y:wall.y,floorLevel:0,collisionRadius:.22};
      player[axis]+=side*.6;
      const grid=new SpatialGrid({cellSize:4});grid.insert(wall);
      const dx=vertical?-side*.05:0;
      const dy=vertical?0:-side*.05;
      for(let i=0;i<20;i++) moveWithSliding(player,dx,dy,island,grid,[],player.collisionRadius);
      const separation=Math.abs(player[axis]-wall[axis]);
      assert.ok(separation>=.25,
        orientation+" wall must block crossing from side "+side+" (separation "+separation+")");
    }
  }
});

test("solid window segments block crossing in their wall orientation",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const island={getTile:()=>({material:"grass",elevation:0})};
  for(const windowEntity of scene.buildingEntities.filter(entity=>entity.modelPiece.type==="window")) {
    const vertical=windowEntity.orientation==="E"||windowEntity.orientation==="W";
    const direction=windowEntity.orientation==="N"||windowEntity.orientation==="W"?1:-1;
    const player={x:windowEntity.x,y:windowEntity.y,floorLevel:0,collisionRadius:.22};
    if(vertical) player.x+=direction*.6; else player.y+=direction*.6;
    const grid=new SpatialGrid({cellSize:4});grid.insert(windowEntity);
    const dx=vertical?-direction*.05:0,dy=vertical?0:-direction*.05;
    for(let i=0;i<20;i++) moveWithSliding(player,dx,dy,island,grid,[],player.collisionRadius);
    const separation=vertical?Math.abs(player.x-windowEntity.x):Math.abs(player.y-windowEntity.y);
    assert.ok(separation>=.25,"window "+windowEntity.orientation+" must block the player");
  }
});


test("engine lab keeps scenery and camp fixtures out of the villa and entrance approach",()=>{
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const building=scene.building;
  const entrance=building.doors.find(door=>door.label==="entrance");
  const entranceY=entrance.gy+1;
  const buildingArea={minX:building.x-.4,maxX:building.x+building.size+.4,minY:building.y-.4,maxY:building.y+building.size+.4};
  const entryArea={minX:entrance.gx-.85,maxX:entrance.gx+1.85,minY:entranceY-1.5,maxY:entranceY+2.6};
  const intersects=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY;
  for(const object of scene.objects) {
    const pad=object.footprintW||object.footprintH?0.12:0.22;
    const bounds={minX:object.x-(object.footprintW??.45)/2-pad,maxX:object.x+(object.footprintW??.45)/2+pad,
      minY:object.y-(object.footprintH??.45)/2-pad,maxY:object.y+(object.footprintH??.45)/2+pad};
    assert.equal(intersects(bounds,buildingArea),false,object.type+" must not overlap the villa");
    assert.equal(intersects(bounds,entryArea),false,object.type+" must not block the entrance approach");
  }
  for(const type of ["shelter","workbench","chest","campfire","collector","drying-rack","raft"])
    assert.ok(scene.objects.some(object=>object.type===type),"relocation must preserve "+type);
});

test("every exterior wall and window blocks entry from both sides with the full building collision grid",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const island={getTile:()=>({material:"grass",elevation:0})};
  const grid=new SpatialGrid({cellSize:4});
  for(const entity of scene.buildingEntities) if(entity.solid) grid.insert(entity);
  const {x,y,size}=scene.building;
  const perimeter=scene.buildingEntities.filter(entity=>{
    const piece=entity.modelPiece;
    if(!["wall","window"].includes(piece.type)||piece.floorLevel!==0) return false;
    return (piece.orientation==="N"&&piece.gy===y)||
      (piece.orientation==="S"&&piece.gy===y+size-1)||
      (piece.orientation==="W"&&piece.gx===x)||
      (piece.orientation==="E"&&piece.gx===x+size-1);
  });
  assert.ok(perimeter.length>=24,"expected the complete exterior perimeter");
  for(const wall of perimeter) {
    const vertical=wall.orientation==="E"||wall.orientation==="W";
    const axis=vertical?"x":"y";
    for(const side of [-1,1]) {
      const player={x:wall.x,y:wall.y,floorLevel:0,collisionRadius:.22};
      player[axis]+=side*.6;
      const dx=vertical?-side*.04:0;
      const dy=vertical?0:-side*.04;
      for(let i=0;i<30;i++) moveWithSliding(player,dx,dy,island,grid,[],player.collisionRadius);
      const separation=Math.abs(player[axis]-wall[axis]);
      assert.ok(separation>=.29,
        wall.modelPiece.type+" "+wall.orientation+" edge ("+wall.gx+","+wall.gy+") must block side "+side+
        " with full scene colliders; separation="+separation);
    }
  }
});


test("interior partition walls block crossing on both sides and each occupied floor",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const island={getTile:()=>({material:"grass",elevation:0})};
  const grid=new SpatialGrid({cellSize:4});
  for(const entity of scene.buildingEntities) if(entity.solid) grid.insert(entity);
  const {x,y,size}=scene.building;
  for(const floorLevel of [0,1]) {
    const partitions=scene.buildingEntities.filter(entity=>{
      const piece=entity.modelPiece;
      if(piece.type!=="wall"||piece.floorLevel!==floorLevel) return false;
      return piece.gx>x&&piece.gx<x+size-1&&piece.gy>y&&piece.gy<y+size-1;
    });
    assert.ok(partitions.length>0,"expected interior partition walls on floor "+floorLevel);
    for(const wall of partitions) {
      const vertical=wall.orientation==="E"||wall.orientation==="W";
      const axis=vertical?"x":"y";
      for(const side of [-1,1]) {
        const player={x:wall.x,y:wall.y,floorLevel,collisionRadius:.22};
        player[axis]+=side*.6;
        const dx=vertical?-side*.04:0;
        const dy=vertical?0:-side*.04;
        for(let i=0;i<30;i++) moveWithSliding(player,dx,dy,island,grid,[],player.collisionRadius);
        const separation=Math.abs(player[axis]-wall[axis]);
        assert.ok(separation>=.29,
          "floor "+floorLevel+" "+wall.orientation+" partition ("+wall.modelPiece.gx+","+wall.modelPiece.gy+")"+
          " must block side "+side+"; separation="+separation);
      }
    }
  }
});

test("building exterior corners cannot be entered diagonally through wall junctions",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const grid=new SpatialGrid({cellSize:4});
  for(const entity of scene.buildingEntities) if(entity.solid) grid.insert(entity);
  const island={getTile:()=>({material:"grass",elevation:0})};
  const {x,y,size}=scene.building;
  const cases=[
    {name:"north-west",startX:x-.55,startY:y-.55,dx:.04,dy:.04,insideX:x+.25,insideY:y+.25},
    {name:"north-east",startX:x+size+.55,startY:y-.55,dx:-.04,dy:.04,insideX:x+size-.25,insideY:y+.25},
    {name:"south-west",startX:x-.55,startY:y+size+.55,dx:.04,dy:-.04,insideX:x+.25,insideY:y+size-.25},
    {name:"south-east",startX:x+size+.55,startY:y+size+.55,dx:-.04,dy:-.04,insideX:x+size-.25,insideY:y+size-.25}
  ];
  for(const corner of cases) {
    const player={x:corner.startX,y:corner.startY,floorLevel:0,collisionRadius:.22};
    for(let i=0;i<40;i++) moveWithSliding(player,corner.dx,corner.dy,island,grid,[],player.collisionRadius);
    const entered=player.x>=x&&player.x<x+size&&player.y>=y&&player.y<y+size;
    assert.equal(entered,false,corner.name+" corner must not allow diagonal entry; stopped at "+player.x+","+player.y);
  }
});


test("adjacent structural wall segments meet without collision gaps while the doorway stays wide enough",()=>{
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const boundaries=scene.buildingEntities.filter(entity=>["wall","window","door"].includes(entity.modelPiece.type));
  for(const entity of boundaries) {
    const vertical=entity.orientation==="E"||entity.orientation==="W";
    assert.equal(vertical?entity.collisionHeight:entity.collisionWidth,1,
      entity.modelPiece.type+" must span its complete one-tile wall edge");
    assert.equal(vertical?entity.collisionWidth:entity.collisionHeight,.16,
      "wall edge thickness must remain narrow");
  }
  const entrance=scene.building.doors.find(door=>door.label==="entrance");
  const doorEntity=scene.buildingEntities.find(entity=>entity.modelPiece.id===entrance.id);
  assert.equal(doorEntity.collisionWidth,1);
  assert.equal(doorEntity.collisionHeight,.16);
});


test("diagonal approach can pass through an opened entrance without fixed-axis snagging",async()=>{
  const {moveWithSliding}=await import("../src/archipelago/engine/physics.js");
  const {SpatialGrid}=await import("../src/archipelago/engine/spatialGrid.js");
  const scene=createEngineLabScene({seed:1847,width:64,height:64});
  const door=scene.building.doors.find(item=>item.label==="entrance");
  const doorEntity=scene.buildingEntities.find(item=>item.modelPiece.id===door.id);
  const grid=new SpatialGrid({cellSize:4});
  for(const obstacle of scene.buildingEntities)if(obstacle.solid)grid.insert(obstacle);
  const island={getTile:()=>({material:"grass",elevation:0})};
  for(const offset of [-.35,.35]){
    door.isOpen=true;doorEntity.solid=false;grid.update(doorEntity);
    const player={x:door.gx+.5+offset,y:door.gy+2.4,floorLevel:0,collisionRadius:.22};
    moveWithSliding(player,-offset,-2,island,grid,[],player.collisionRadius);
    assert.ok(player.y<door.gy+.7,
      "diagonal approach from offset "+offset+" should pass the open doorway; stopped at "+player.x+","+player.y);
  }
});


test("AI spawn creates one renderable SpatialGrid entity and clears it cleanly", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 64, height: 64 });
  const baseGridCount = scene.spatialGrid.count;
  const agent = scene.spawnAiAgent({
    type: "guard",
    x: scene.player.x + 2.5,
    y: scene.player.y + 1,
    floorLevel: scene.player.floorLevel,
    state: "idle"
  });

  assert.equal(agent.type, "guard", "AI role must remain available to the renderer");
  assert.equal(agent.entityType, "ai-agent");
  assert.ok(agent.x > scene.building.x + scene.building.size && agent.y > scene.building.y + scene.building.size,
    "AI requested from inside the villa must be relocated to the visible south-east exterior");
  assert.equal(agent.pivotWorldX, agent.x);
  assert.equal(agent.pivotWorldY, agent.y);
  assert.ok(scene.renderables.includes(agent), "spawned AI must be in the render list");
  assert.equal(agent.__grid, scene.spatialGrid, "the same agent object must be in SpatialGrid");
  assert.equal(scene.spatialGrid.count, baseGridCount + 1);

  scene.aiSystem.update(1 / 60, {
    island: scene.island,
    building: scene.building,
    spatialGrid: scene.spatialGrid,
    player: scene.player
  });
  assert.equal(agent.__grid, scene.spatialGrid);
  assert.equal(scene.spatialGrid.count, baseGridCount + 1,
    "AI updates must not insert a duplicate agent into SpatialGrid");

  scene.clearAiAgents();
  assert.ok(!scene.renderables.includes(agent));
  assert.equal(agent.__grid, undefined);
  assert.equal(scene.spatialGrid.count, baseGridCount);
  assert.equal(scene.aiAgents.length, 0);
});
