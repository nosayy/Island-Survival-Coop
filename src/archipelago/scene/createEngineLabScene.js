import { createTestIsland } from "../world/createTestIsland.js";
import { worldToScreen } from "../math/isometric.js";
import { SpatialGrid } from "../engine/spatialGrid.js";
import { Player } from "../entities/player.js";
import { createLargeBuildingLayout } from "../systems/RoomSystem.js";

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
      const nearCoast = tile.material === "sand" || tile.material === "wetSand" || tile.material === "shallow";
      if ((tile.material === "grass" || tile.material === "forest") && roll < (tile.material === "forest" ? 0.14 : 0.075)) {
        const palm = roll < 0.012;
        objects.push({ type: palm ? "palm" : "tree", x:x+.5, y:y+.5, elevation:tile.elevation,
          scale: palm ? 0.9 + (roll * 8) : 0.72 + (roll * 4.2) });
      } else if ((tile.material === "grass" || tile.material === "forest") && roll >= 0.075 && roll < 0.2) {
        objects.push({ type: roll < 0.11 ? "bush" : "fern", x:x+.5, y:y+.5, elevation:tile.elevation,
          scale:0.72 + ((x*3+y*5)%5)*0.1 });
      } else if ((tile.material === "rock" && roll < 0.13) || (nearCoast && tile.material === "sand" && roll < 0.025)) {
        objects.push({ type:"rock", x:x+.5, y:y+.5, elevation:tile.elevation, scale:0.7 + ((x+y)%5)*0.12 });
      } else if ((tile.material === "sand" || tile.material === "wetSand") && roll < 0.07) {
        objects.push({type:roll<0.035?"shell":"pebble",x:x+.5,y:y+.5,elevation:tile.elevation,scale:.55+roll*4});
      } else if ((tile.material === "grass" || tile.material === "forest") && roll > .78 && roll < .94) {
        objects.push({type:"grass-tuft",x:x+.5,y:y+.5,elevation:tile.elevation,scale:.55+((x+y)%4)*.1});
      } else if ((tile.material === "grass" || tile.material === "forest") && roll > .94) {
        objects.push({type:"root",x:x+.5,y:y+.5,elevation:tile.elevation,scale:.65+((x*3+y)%4)*.12});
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
  const building=createLargeBuildingLayout({x:buildingX,y:buildingY,size:8});
  const buildingEntities=[];
  for(const [x,y] of building.floors){const tile=island.getTile(x,y);if(!tile)continue;const roomId=building.rooms.getRoomId(x,y);buildingEntities.push({type:"room-floor",x:x+.5,y:y+.5,elevation:tile.elevation,roomId,sortDepth:x+y+.01,solid:false});buildingEntities.push({type:"room-roof",x:x+.5,y:y+.5,elevation:tile.elevation,roomId,sortDepth:x+y+.03,solid:false})}
  for(const w of building.walls){const side=w.direction;const x=side==="east"?w.x+1:side==="west"?w.x:w.x+.5,y=side==="south"?w.y+1:side==="north"?w.y:w.y+.5,tile=island.getTile(w.x,w.y);if(!tile)continue;const roomId=building.rooms.getRoomId(w.x,w.y);buildingEntities.push({type:"room-wall",x,y,elevation:tile.elevation,roomId,side,isFront:side==="south"||side==="east",windowed:(w.x+w.y)%5===0,sortDepth:x+y+.025,solid:true,collisionShape:"box",collisionWidth:side==="east"||side==="west"?.14:.9,collisionHeight:side==="south"||side==="north"?.14:.9})}
  for(const d of building.doorways){const x=d.x+(d.direction==="east"?1:.5),y=d.y+(d.direction==="south"?1:.5),tile=island.getTile(d.x,d.y);if(tile)buildingEntities.push({type:"room-door",x,y,elevation:tile.elevation,roomId:building.rooms.getRoomId(d.x,d.y),side:d.direction,sortDepth:x+y+.026,solid:false})}
  for(const [kind,x,y] of [["table",buildingX+2,buildingY+2],["chest",buildingX+5,buildingY+2],["bed",buildingX+2,buildingY+5],["table",buildingX+5,buildingY+5],["chest",buildingX+4,buildingY+4]]){const tile=island.getTile(x,y);if(tile)buildingEntities.push({type:"room-furniture",furniture:kind,x:x+.5,y:y+.5,elevation:tile.elevation,roomId:building.rooms.getRoomId(x,y),sortDepth:x+y+.02,solid:true,collisionShape:"box",collisionWidth:.65,collisionHeight:.55})}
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
    collisionRadius: (object.type === "rock" ? 0.24 : object.type === "tree" || object.type === "palm" ? 0.28 : 0.18) * object.scale,
    scale: object.scale, solid: !["shell","pebble","grass-tuft","root"].includes(object.type)
  }));
  for(const entity of buildingEntities){entity.pivotWorldX=entity.x;entity.pivotWorldY=entity.y;}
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
    entity.x = entity.pivotWorldX;
    entity.y = entity.pivotWorldY;
    if (entity.solid) {
      staticEntities.push(entity);
      spatialGrid.insert(entity);
    }
  }
  const playerRenderable = renderables.find(entity => entity.type === "player");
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

  return {
    island, objects, player, renderTiles, renderTileGrid, renderChunks, renderables, building, buildingEntities,
    spatialGrid, staticEntities, dynamicEntities, stressStaticEntities, playerRenderable,
    get stressEnabled() { return stressEnabled; },
    get stressEntityCount() { return stressEntityCount; },
    createStressTest,
    clearStressTest,
    project(x, y, elevation = 0, options = {}) {
      return worldToScreen(x, y, { ...options, elevation, tileWidth, tileHeight, elevationStep: 7 });
    }
  };
}
