import { createTestIsland } from "../world/createTestIsland.js";
import { worldToScreen } from "../math/isometric.js";
import { SpatialGrid } from "../engine/spatialGrid.js";
import { Player } from "../entities/player.js";
import { getFacingIndexFromWorldVector } from "../entities/playerMovement.js";
import { createThreeStoreyVilla } from "../world/building/MultiFloorBuilding.js";
import { BuildingFloorCache } from "../render/BuildingFloorCache.js";
import { AiSystem } from "../systems/AiSystem.js?v=terrain-wear-hide-fix-1";
import { AnimalTrailSystem } from "../systems/AnimalTrailSystem.js";
import { TerrainWearSystem } from "../systems/TerrainWearSystem.js?v=terrain-wear-hide-fix-1";

// Interior views keep wall junctions flush; corner posts are an exterior-only detail.
export function getVisibleBuildingWallCornerPosts(cornerPosts,isInsideBuilding) {
  return isInsideBuilding ? null : cornerPosts;
}

// Assign one timber post to each true perpendicular wall junction.
export function getBuildingWallCornerPosts(model) {
  const vertices=new Map();
  const endpointCoords=piece=>{
    const {gx,gy,orientation}=piece;
    switch(orientation){
      case "N": return [[gx,gy],[gx+1,gy]];
      case "E": return [[gx+1,gy],[gx+1,gy+1]];
      case "S": return [[gx,gy+1],[gx+1,gy+1]];
      case "W": return [[gx,gy],[gx,gy+1]];
      default: return [];
    }
  };
  for(const piece of model.pieces){
    if(!["wall","window","door","railing"].includes(piece.type)) continue;
    const axis=piece.orientation==="N"||piece.orientation==="S"?"x":"y";
    const endpoints=endpointCoords(piece);
    endpoints.forEach(([x,y],index)=>{
      const key=piece.floorLevel+":"+x+":"+y;
      let vertex=vertices.get(key);
      if(!vertex){vertex={axes:new Set(),candidates:[]};vertices.set(key,vertex);}
      vertex.axes.add(axis);
      if(piece.type==="wall"||piece.type==="window") vertex.candidates.push({piece,index});
    });
  }
  const assignments=new Map();
  for(const vertex of vertices.values()){
    if(vertex.axes.size<2||vertex.candidates.length===0) continue;
    vertex.candidates.sort((a,b)=>a.piece.id-b.piece.id);
    const owner=vertex.candidates[0];
    let flags=assignments.get(owner.piece.id);
    if(!flags){flags={start:false,end:false};assignments.set(owner.piece.id,flags);}
    flags[owner.index===0?"start":"end"]=true;
  }
  return assignments;
}

export function getTileCornerHeights(island, x, y) {
  const cornerHeight = (cornerX, cornerY) => {
    const values = [
      island.getTile(cornerX - 1, cornerY - 1)?.elevation ?? 0,
      island.getTile(cornerX, cornerY - 1)?.elevation ?? 0,
      island.getTile(cornerX - 1, cornerY)?.elevation ?? 0,
      island.getTile(cornerX, cornerY)?.elevation ?? 0
    ];
    return values.reduce((sum, value) => sum + value, 0) / 4;
  };
  return [
    cornerHeight(x, y), cornerHeight(x + 1, y),
    cornerHeight(x + 1, y + 1), cornerHeight(x, y + 1)
  ];
}

function hashDecoration(x,y,seed){let n=Math.imul(x^seed,0x45d9f3b);n=Math.imul(n^y,0x45d9f3b);n^=n>>>16;return (n>>>0)/4294967295}

function seededShuffle(items, seed) {
  let state = seed >>> 0;
  for (let i = items.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function createEngineLabScene({ seed = 1847, width = 64, height = 64 } = {}) {
  const island = createTestIsland({ seed, width, height });
  const objects = [];
  const decorationGrid = [];
  for (let y = 4; y < height - 4; y += 1) {
    for (let x = 4; x < width - 4; x += 1) {
      const tile = island.getTile(x, y);
      if (!tile) continue;
      const roll = hashDecoration(x, y, seed);
      const scaleJitter = ((x * 3 + y * 5) % 5) * 0.09;
      if (tile.material === "sand" || tile.material === "wetSand") {
        if (tile.material === "sand" && roll < 0.075) {
          objects.push({ type: "palm", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.92 + roll * 5 });
        } else if (roll >= 0.075 && roll < 0.115) {
          objects.push({ type: "driftwood", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.78 + scaleJitter });
        } else if (tile.material === "wetSand" && roll >= 0.115 && roll < 0.185) {
          objects.push({ type: "reeds", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.8 + scaleJitter });
        } else if (roll >= 0.185 && roll < 0.255) {
          objects.push({ type: roll < 0.22 ? "shell" : "pebble", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.62 + (roll - 0.18) * 3.5 });
        }
      } else if (tile.material === "grass" || tile.material === "forest") {
        if (tile.elevation >= 1.3 && roll < 0.065) {
          objects.push({ type: "pine", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.82 + scaleJitter });
        } else if (roll < (tile.material === "forest" ? 0.085 : 0.038)) {
          const palm = tile.elevation < 0.65 && roll < 0.015;
          objects.push({
            type: palm ? "palm" : "tree", x: x + 0.5, y: y + 0.5, elevation: tile.elevation,
            scale: palm ? 0.92 + roll * 8 : 0.76 + roll * 3.8
          });
        } else if (roll >= 0.17 && roll < 0.245) {
          // Shrubs are common enough to form usable hiding patches, while
          // ferns remain a lighter secondary ground-cover layer.
          objects.push({ type: roll < 0.205 ? "bush" : "fern", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: roll < 0.205 ? 0.92 + scaleJitter * 0.8 : 0.78 + scaleJitter });
        } else if (tile.material === "grass" && roll >= 0.255 && roll < 0.285) {
          objects.push({ type: "flowers", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.76 + scaleJitter });
        } else if (roll > 0.84 && roll < 0.93) {
          objects.push({ type: "grass-tuft", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.58 + ((x + y) % 4) * 0.1 });
        } else if (roll >= 0.97) {
          objects.push({ type: "root", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.65 + ((x * 3 + y) % 4) * 0.12 });
        }
      } else if (tile.material === "rock" || tile.material === "cliff" || tile.material === "peak") {
        if (roll < 0.04 && (tile.slope ?? 0) < 1.1) {
          objects.push({ type: "boulder", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.78 + scaleJitter });
        } else if (roll >= 0.04 && roll < 0.105) {
          objects.push({ type: "rock", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.72 + ((x + y) % 5) * 0.11 });
        } else if (tile.material === "rock" && tile.elevation < 4.5 && roll >= 0.105 && roll < 0.165) {
          objects.push({ type: "pine", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.75 + scaleJitter });
        } else if (roll > 0.92) {
          objects.push({ type: "pebble", x: x + 0.5, y: y + 0.5, elevation: tile.elevation, scale: 0.65 + scaleJitter });
        }
      }
    }
  }

  const tileWidth = 48, tileHeight = 24;
  const renderTiles = [];
  const renderTileGrid = Array.from({ length: height }, () => Array(width).fill(null));
  const renderChunks = new Map();
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const tile = island.getTile(x, y);
      if (!tile) continue;
      const east = island.getTile(x + 1, y);
      const south = island.getTile(x, y + 1);
      const item = {
        tile, tileX: x, tileY: y, depth: x + y,
        corners: getTileCornerHeights(island, x, y),
        eastDrop: Math.max(0, tile.elevation - (east?.elevation ?? 0)),
        southDrop: Math.max(0, tile.elevation - (south?.elevation ?? 0))
      };
      renderTiles.push(item);
      renderTileGrid[y][x] = item;
      const chunk = island.chunks.getChunkCoordinates(x, y);
      const key = chunk.x + "," + chunk.y;
      if (!renderChunks.has(key)) renderChunks.set(key, []);
      renderChunks.get(key).push(item);
    }
  }
  const depthSort = (a, b) => a.depth - b.depth || a.tileY - b.tileY || a.tileX - b.tileX;
  renderTiles.sort(depthSort);
  for (const chunkTiles of renderChunks.values()) chunkTiles.sort(depthSort);

  let wall = null;
  for (let y = 8; y < height - 8 && !wall; y += 1) {
    for (let x = 8; x < width - 8; x += 1) {
      const tile = island.getTile(x, y);
      if (tile?.material === "grass") {
        wall = { x: x + 0.5, y: y + 0.5, elevation: tile.elevation };
        break;
      }
    }
  }

  let playerX = width / 2, playerY = height / 2;
  while (island.getTile(playerX, playerY)?.material === "water" && playerX > 2) playerX -= 1;
  const player = new Player(playerX, playerY, island.getTile(playerX, playerY)?.elevation ?? 0);
  const campSpecs = [
    ["shelter",playerX-4,playerY-2,1.05,1.65,1.15],["workbench",playerX+2,playerY-3,.9,.95,.55],
    ["chest",playerX+4,playerY-1,.9,.55,.45],["campfire",playerX-1,playerY+2,.9,.5,.5],
    ["collector",playerX+4,playerY+3,.9,.75,.75],["drying-rack",playerX-4,playerY+4,.9,1,.45],
    ["raft",playerX-1,playerY+16,.9,1.8,.9]
  ];
  const campObjects=[];
  for(const [type,targetX,targetY,scale,footprintW,footprintH] of campSpecs){
    let chosen=null,best=Infinity;
    for(let radius=0;radius<=(type==="raft"?28:5)&&!chosen;radius++)for(let oy=-radius;oy<=radius;oy++)for(let ox=-radius;ox<=radius;ox++){
      if(Math.max(Math.abs(ox),Math.abs(oy))!==radius)continue;
      const x=Math.round(targetX+ox),y=Math.round(targetY+oy),tile=island.getTile(x,y);
      if(!tile||(type==="raft"?!["sand","shallow"].includes(tile.material):tile.material!=="grass"))continue;
      const occupied=objects.some(o=>Math.abs(o.x-(x+.5))<1.1&&Math.abs(o.y-(y+.5))<1.1)||campObjects.some(o=>Math.abs(o.x-(x+.5))<1.6&&Math.abs(o.y-(y+.5))<1.6);
      if(occupied)continue;
      const score=Math.hypot(x-targetX,y-targetY);
      if(score<best){best=score;chosen={type,x:x+.5,y:y+.5,elevation:tile.elevation,scale,footprintW,footprintH}}
    }
    if(chosen){campObjects.push(chosen);objects.push(chosen)}
  }

  const buildingX=Math.max(2,Math.min(width-10,Math.floor(playerX-4)));
  const buildingY=Math.max(2,Math.min(height-10,Math.floor(playerY-4)));
  const buildingElevation=island.getTile(buildingX,buildingY)?.elevation??0;
  let building=createThreeStoreyVilla({x:buildingX,y:buildingY,size:8,terrainElevation:buildingElevation});

  // Keep the Engine Lab villa and its entrance free of pre-generated scenery.
  // Camp fixtures are relocated to nearby valid terrain rather than deleted.
  const entrance=building.doors.find(door=>door.label==="entrance");
  const entranceX=entrance.gx+0.5;
  const entranceY=entrance.gy+1;
  const buildingClearance={minX:buildingX-0.4,maxX:buildingX+building.size+0.4,minY:buildingY-0.4,maxY:buildingY+building.size+0.4};
  const entranceClearance={minX:entrance.gx-0.85,maxX:entrance.gx+1.85,minY:entranceY-1.5,maxY:entranceY+2.6};
  const objectBounds=(object,x=object.x,y=object.y)=>{
    const pad=object.footprintW||object.footprintH?0.12:0.22;
    const halfW=(object.footprintW??0.45)/2+pad;
    const halfH=(object.footprintH??0.45)/2+pad;
    return {minX:x-halfW,maxX:x+halfW,minY:y-halfH,maxY:y+halfH};
  };
  const intersects=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY;
  const isReserved=(object,x=object.x,y=object.y)=>{
    const bounds=objectBounds(object,x,y);
    return intersects(bounds,buildingClearance)||intersects(bounds,entranceClearance);
  };
  const campSet=new Set(campObjects);
  const safeObjects=[];
  const canPlaceCampObject=(object,x,y)=>{
    const tile=island.getTile(Math.floor(x),Math.floor(y));
    if(!tile|| (object.type==="raft"?!["sand","shallow"].includes(tile.material):tile.material!=="grass")) return false;
    if(isReserved(object,x,y)) return false;
    const candidate=objectBounds(object,x,y);
    return safeObjects.every(other=>{
      const occupied=objectBounds(other);
      const expanded={minX:occupied.minX-0.3,maxX:occupied.maxX+0.3,minY:occupied.minY-0.3,maxY:occupied.maxY+0.3};
      return !intersects(candidate,expanded);
    });
  };
  for(const object of objects) {
    if(!isReserved(object)){safeObjects.push(object);continue;}
    if(!campSet.has(object)) continue;
    const maxRadius=object.type==="raft"?28:18;
    let relocated=null;
    for(let radius=1;radius<=maxRadius&&!relocated;radius++) {
      for(let oy=-radius;oy<=radius&&!relocated;oy++) {
        for(let ox=-radius;ox<=radius;ox++) {
          if(Math.max(Math.abs(ox),Math.abs(oy))!==radius) continue;
          const x=Math.floor(object.x)+ox+0.5,y=Math.floor(object.y)+oy+0.5;
          if(canPlaceCampObject(object,x,y)){relocated={x,y};break;}
        }
      }
    }
    if(relocated) {
      object.x=relocated.x;object.y=relocated.y;
      object.elevation=island.getTile(Math.floor(object.x),Math.floor(object.y))?.elevation??0;
      safeObjects.push(object);
    }
  }
  objects.splice(0,objects.length,...safeObjects);

  player.x=buildingX+3.5;player.y=buildingY+5.5;player.floorLevel=0;player.wz=0;player.elevation=buildingElevation;
  player.pivotWorldX=player.x;player.pivotWorldY=player.y;player.sortDepth=player.x+player.y;

  const buildingFloorCache=new BuildingFloorCache(building,{tileWidth,tileHeight});
  function createBuildingEntities(model) {
    const mapped=[];
    const cornerPosts=getBuildingWallCornerPosts(model);
    for(const piece of model.pieces) {
      if(piece.type==="floor") continue;
      const type=piece.type==="roof"?"room-roof":piece.type==="wall"||piece.type==="window"?"room-wall":
        piece.type==="door"?"room-door":piece.type==="furniture"?"room-furniture":
        piece.type==="stairs"?"room-stairs":piece.type==="railing"?"room-railing":"room-light";
      let worldX=piece.x,worldY=piece.y;
      // Every structural boundary occupies its actual grid edge. Windows are
      // solid wall segments too; leaving them at the tile center creates gaps.
      if(["wall","door","window","railing"].includes(piece.type)) {
        worldX=piece.gx+(piece.orientation==="E"?1:piece.orientation==="W"?0:.5);
        worldY=piece.gy+(piece.orientation==="S"?1:piece.orientation==="N"?0:.5);
      }
      const isFurniture=piece.type==="furniture";
      const isVerticalEdge=piece.orientation==="E"||piece.orientation==="W";
      const entity={
        type,modelPiece:piece,gx:piece.gx,gy:piece.gy,floorLevel:piece.floorLevel,
        orientation:piece.orientation,side:piece.orientation.toLowerCase(),stairGeometry:piece.stairGeometry??null,floorCutout:piece.floorCutout??null,
        // Collision centers stay on structural edges; render anchors stay at tile centers.
        x:worldX,y:worldY,pivotWorldX:piece.x,pivotWorldY:piece.y,
        elevation:piece.terrainElevation??model.terrainElevation,sortDepth:piece.x+piece.y+piece.floorLevel*.001,
        roomId:piece.roomId,isFront:piece.orientation==="S"||piece.orientation==="E",
        windowed:Boolean(piece.windowed)||piece.type==="window",cornerPosts:cornerPosts.get(piece.id)??null,furniture:piece.furniture,
        collisionShape:"box",
        // Furniture occupies a real 2D footprint; boundary pieces are thin
        // segments aligned to their N/E/S/W edge.
        collisionWidth:isFurniture?(piece.collisionWidth??.72):(isVerticalEdge?.16:1),
        collisionHeight:isFurniture?(piece.collisionHeight??.72):(!isVerticalEdge?.16:1),
        solid:Boolean(piece.blocksMovement)||(piece.type==="furniture"&&piece.collision),
        collisionRadius:.2
      };
      mapped.push(entity);
    }
    return mapped;
  }
  let buildingEntities=createBuildingEntities(building);
  const spatialGrid = new SpatialGrid({ cellSize: 4 });
  const staticEntities = [], dynamicEntities = [], stressStaticEntities = [];
  const renderables = objects.map(object => ({
    type: object.type,
    pivotWorldX: object.x,
    pivotWorldY: object.y,
    elevation: object.elevation,
    sortDepth: object.x + object.y,
    collisionShape: object.footprintW ? "box" : "circle",
    collisionWidth: object.footprintW ?? 0, collisionHeight: object.footprintH ?? 0,
    collisionRadius: (object.type === "boulder" ? 0.34 : object.type === "rock" ? 0.24 : object.type === "tree" || object.type === "palm" || object.type === "pine" ? 0.27 : 0.18) * object.scale,
    scale: object.scale, solid: !["shell","pebble","grass-tuft","root","reeds","driftwood","flowers","bush","fern"].includes(object.type)
  }));
  renderables.push(...buildingEntities);
  if (wall) {
    renderables.push({
      type: "wall",
      pivotWorldX: wall.x,
      pivotWorldY: wall.y,
      elevation: wall.elevation,
      sortDepth: wall.x + wall.y,
      collisionShape: "box",
      collisionWidth: 0.9,
      collisionHeight: 0.22, solid: true
    });
  }
  renderables.push({
    type: "player",
    pivotWorldX: player.x,
    pivotWorldY: player.y,
    elevation: player.elevation,
    sortDepth: player.x + player.y,
    collisionShape: "circle",
    collisionRadius: player.collisionRadius
  });
  renderables.sort((a, b) =>
    a.sortDepth - b.sortDepth || a.pivotWorldX - b.pivotWorldX || a.pivotWorldY - b.pivotWorldY
  );
  for (const entity of renderables) {
    // Building entities keep edge-centered collision coordinates in x/y;
    // their renderer uses the independent tile-center pivotWorldX/pivotWorldY.
    if (!entity.modelPiece) {
      entity.x = entity.pivotWorldX;
      entity.y = entity.pivotWorldY;
    }
    if (entity.solid) {
      staticEntities.push(entity);
      spatialGrid.insert(entity);
    }
  }
  const playerRenderable = renderables.find(entity => entity.type === "player");
  const buildingEntitySet = new Set(buildingEntities);
  const stressLand = [];
  for (let y = 3; y < height - 3; y += 1) {
    for (let x = 3; x < width - 3; x += 1) {
      const tile = island.getTile(x, y);
      if (tile && tile.material !== "water" && tile.material !== "shallow") stressLand.push(tile);
    }
  }
  seededShuffle(stressLand, seed ^ 0x2f6e2b1);

  function clearStressTest() {
    for (const entity of stressStaticEntities) {
      spatialGrid.remove(entity);
      const index = renderables.indexOf(entity);
      if (index >= 0) renderables.splice(index, 1);
      const staticIndex = staticEntities.indexOf(entity);
      if (staticIndex >= 0) staticEntities.splice(staticIndex, 1);
    }
    for (const entity of dynamicEntities) {
      spatialGrid.remove(entity);
      const index = renderables.indexOf(entity);
      if (index >= 0) renderables.splice(index, 1);
    }
    stressStaticEntities.length = 0;
    dynamicEntities.length = 0;
    stressEntityCount = 0;
    stressEnabled = false;
  }

  let stressEnabled = false;
  let stressEntityCount = 0;
  function createStressTest({ staticCount = 300, dynamicCount = 200 } = {}) {
    if (!Number.isInteger(staticCount) || !Number.isInteger(dynamicCount) ||
        staticCount < 0 || dynamicCount < 0 || staticCount + dynamicCount < 1) {
      throw new RangeError("Stress-test entity counts must be non-negative integers with a non-zero total");
    }
    if (!stressLand.length) throw new Error("Stress-test island has no walkable land");
    clearStressTest();
    const total = staticCount + dynamicCount;
    for (let i = 0; i < staticCount; i += 1) {
      const tile = stressLand[i % stressLand.length];
      const lane = Math.floor(i / stressLand.length);
      const offsetX = ((lane % 5) - 2) * 0.075;
      const offsetY = ((Math.floor(lane / 5) % 5) - 2) * 0.075;
      const entity = {
        type: i % 4 === 0 ? "rock" : "tree",
        x: tile.x + 0.5 + offsetX, y: tile.y + 0.5 + offsetY,
        pivotWorldX: tile.x + 0.5 + offsetX, pivotWorldY: tile.y + 0.5 + offsetY,
        elevation: tile.elevation, sortDepth: tile.x + tile.y + 1 + offsetX + offsetY,
        collisionShape: "circle", collisionRadius: i % 4 === 0 ? 0.25 : 0.21,
        scale: 0.72 + (i % 5) * 0.08, solid: true, stressEntity: true
      };
      stressStaticEntities.push(entity);
      staticEntities.push(entity);
      renderables.push(entity);
      spatialGrid.insert(entity);
    }
    for (let i = 0; i < dynamicCount; i += 1) {
      const tile = stressLand[(staticCount + i) % stressLand.length];
      const lane = Math.floor((staticCount + i) / stressLand.length);
      const offsetX = ((lane % 5) - 2) * 0.07;
      const offsetY = ((Math.floor(lane / 5) % 5) - 2) * 0.07;
      const x = tile.x + 0.5 + offsetX, y = tile.y + 0.5 + offsetY;
      const entity = {
        type: "test-entity", x, y, pivotWorldX: x, pivotWorldY: y,
        elevation: tile.elevation, sortDepth: x + y,
        collisionShape: "circle", collisionRadius: 0.16, solid: true, stressEntity: true,
        phase: i * 0.37, directionX: Math.cos(i * 0.73), directionY: Math.sin(i * 0.73),
        speed: 0.8 + (i % 5) * 0.16
      };
      dynamicEntities.push(entity);
      renderables.push(entity);
      spatialGrid.insert(entity);
    }
    renderables.sort((a, b) =>
      a.sortDepth - b.sortDepth || a.pivotWorldX - b.pivotWorldX || a.pivotWorldY - b.pivotWorldY
    );
    stressEnabled = true;
    stressEntityCount = total;
    return total;
  }

  const aiSystem = new AiSystem();
  const trailSystem = new AnimalTrailSystem();
  const terrainWearSystem = new TerrainWearSystem();
  const aiAgents = [];

  const aiSpawnScratch = [];
  function isAiSpawnPositionAvailable(x, y, floorLevel) {
    const tile = island.getTile(Math.floor(x), Math.floor(y));
    if (!tile || tile.material === "water") return false;
    const radius = 0.22;
    if (floorLevel === 0 &&
        x > buildingClearance.minX - radius && x < buildingClearance.maxX + radius &&
        y > buildingClearance.minY - radius && y < buildingClearance.maxY + radius) return false;
    spatialGrid.queryNeighborhood(x, y, aiSpawnScratch, floorLevel);
    for (const obstacle of aiSpawnScratch) {
      if (!obstacle.solid || (obstacle.floorLevel ?? 0) !== floorLevel) continue;
      if (obstacle.collisionShape === "box") {
        const halfW = (obstacle.collisionWidth ?? 0.8) / 2;
        const halfH = (obstacle.collisionHeight ?? 0.8) / 2;
        const nearX = Math.max(obstacle.x - halfW, Math.min(x, obstacle.x + halfW));
        const nearY = Math.max(obstacle.y - halfH, Math.min(y, obstacle.y + halfH));
        if ((x - nearX) ** 2 + (y - nearY) ** 2 < radius ** 2) return false;
      } else {
        const minDistance = radius + (obstacle.collisionRadius ?? 0.25);
        if ((x - obstacle.x) ** 2 + (y - obstacle.y) ** 2 < minDistance ** 2) return false;
      }
    }
    return true;
  }

  function findVisibleAiSpawnPosition(requestedX, requestedY, floorLevel, preferNearest = false) {
    if (isAiSpawnPositionAvailable(requestedX, requestedY, floorLevel)) {
      return { x: requestedX, y: requestedY };
    }
    const requestedInsideVilla = floorLevel === 0 &&
      requestedX >= buildingClearance.minX && requestedX <= buildingClearance.maxX &&
      requestedY >= buildingClearance.minY && requestedY <= buildingClearance.maxY;
    const anchorX = requestedInsideVilla && !preferNearest ? Math.ceil(buildingClearance.maxX) + 0.5 : requestedX;
    const anchorY = requestedInsideVilla && !preferNearest ? Math.ceil(buildingClearance.maxY) + 0.5 : requestedY;
    for (let radius = 0; radius <= 10; radius += 1) {
      for (let oy = -radius; oy <= radius; oy += 1) {
        for (let ox = -radius; ox <= radius; ox += 1) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) !== radius) continue;
          const x = Math.floor(anchorX) + ox + 0.5;
          const y = Math.floor(anchorY) + oy + 0.5;
          if (requestedInsideVilla && !preferNearest && (x <= buildingClearance.maxX + 0.22 || y <= buildingClearance.maxY + 0.22)) continue;
          if (isAiSpawnPositionAvailable(x, y, floorLevel)) return { x, y };
        }
      }
    }
    return null;
  }

  function spawnAiAgent({ type = "scout", x = player.x + 2, y = player.y + 2, floorLevel = player.floorLevel, state = "patrol", animalProfile = null, species = null, preferNearestSpawn = false } = {}) {
    const spawn = findVisibleAiSpawnPosition(x, y, floorLevel, preferNearestSpawn);
    if (!spawn) return null;
    x = spawn.x;
    y = spawn.y;
    const id = "ai_" + Math.random().toString(36).substring(2, 7);
    const elevation = island.getTile(Math.floor(x), Math.floor(y))?.elevation ?? 0;
    const agent = aiSystem.createAgent({
      id,
      type,
      x,
      y,
      floorLevel,
      elevation,
      speed: animalProfile === "threat" ? 2.35 : animalProfile === "shy" ? 2.8 : type === "guard" ? 1.8 : 2.4,
      state,
      animalProfile,
      species,
      patrolPoints: [
        { x: x + 3, y: y, floorLevel },
        { x: x - 3, y: y + 2, floorLevel }
      ],
      aggroRadius: animalProfile ? 0 : 7,
      leashRadius: 14
    });
    if (animalProfile) agent.facingIndex = getFacingIndexFromWorldVector(player.x - agent.x, player.y - agent.y);
    // The AI agent itself is the renderable and the SpatialGrid entity.
    agent.entityType = "ai-agent";
    aiAgents.push({ agent, renderable: agent });
    renderables.push(agent);
    spatialGrid.insert(agent);
    renderables.sort((a, b) =>
      a.sortDepth - b.sortDepth || a.pivotWorldX - b.pivotWorldX || a.pivotWorldY - b.pivotWorldY
    );
    return agent;
  }
  function clearAiAgents() {
    for (const item of aiAgents) {
      spatialGrid.remove(item.renderable);
      const rIndex = renderables.indexOf(item.renderable);
      if (rIndex >= 0) renderables.splice(rIndex, 1);
      const sIndex = staticEntities.indexOf(item.renderable);
      if (sIndex >= 0) staticEntities.splice(sIndex, 1);
      aiSystem.removeAgent(item.agent.id);
    }
    aiAgents.length = 0;
  }

  const scene = {
    island, objects, player, renderTiles, renderTileGrid, renderChunks, renderables, buildingEntities,
    buildingFloorCache, spatialGrid, staticEntities, dynamicEntities, stressStaticEntities, playerRenderable,
    aiSystem, aiAgents, trailSystem, terrainWearSystem, spawnAiAgent, clearAiAgents,
    spawnVilla() {
      for(const entity of buildingEntities) {
        spatialGrid.remove(entity);
        const renderIndex=renderables.indexOf(entity);if(renderIndex>=0)renderables.splice(renderIndex,1);
        const staticIndex=staticEntities.indexOf(entity);if(staticIndex>=0)staticEntities.splice(staticIndex,1);
      }
      building=createThreeStoreyVilla({x:buildingX,y:buildingY,size:8,terrainElevation:buildingElevation});
      buildingFloorCache.setBuilding(building);
      const nextEntities=createBuildingEntities(building);
      buildingEntities.length=0;buildingEntities.push(...nextEntities);
      for(const entity of buildingEntities) {
        renderables.push(entity);
        if(entity.solid){staticEntities.push(entity);spatialGrid.insert(entity)}
      }
      player.x=buildingX+3.5;player.y=buildingY+5.5;player.floorLevel=0;player.wz=0;player.elevation=buildingElevation;
      player.velocityX=0;player.velocityY=0;player.onStairs=false;
      playerRenderable.x=player.x;playerRenderable.y=player.y;
      playerRenderable.pivotWorldX=player.x;playerRenderable.pivotWorldY=player.y;
      playerRenderable.floorLevel=0;playerRenderable.wz=0;
      renderables.sort((a,b)=>a.sortDepth-b.sortDepth||a.pivotWorldX-b.pivotWorldX||a.pivotWorldY-b.pivotWorldY);
      return building;
    },
    get building(){return building;},
    get buildingVisible(){return building.buildingVisible;},
    set buildingVisible(value){building.buildingVisible=Boolean(value);},
    get stressEnabled() { return stressEnabled; },
    get stressEntityCount() { return stressEntityCount; },
    createStressTest,
    clearStressTest,
    project(x, y, elevation = 0, options = {}) {
      return worldToScreen(x, y, { ...options, elevation, tileWidth, tileHeight, elevationStep: 7 });
    }
  };
  return scene;
}
