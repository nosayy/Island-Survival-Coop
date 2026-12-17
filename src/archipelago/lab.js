import { Camera2D } from "./camera/Camera2D.js";
import { Canvas2DRenderer, getTerrainCullVerticalBounds, getTerrainCullVerticalBoundsInto, intersectsViewportRect } from "./render/Canvas2DRenderer.js";
import { createEngineLabScene, getTileCornerHeights } from "./scene/createEngineLabScene.js";
import { SpriteCache } from "./engine/spriteCache.js";
import { moveWithSliding } from "./engine/physics.js";
import { TerrainChunkCache } from "./render/TerrainChunkCache.js";
import { WebGL2DepthMapRenderer } from "./render/WebGL2DepthMapRenderer.js";
import { buildTerrainChunkGeometry } from "./render/TerrainChunkGeometry.js";
import { getChunkCompositeRect } from "./render/WebGL2ChunkProjection.js";
import { FLOOR_HEIGHT_PX } from "./math/isometric.js";
import { FixedStepClock } from "./core/FixedStepClock.js";
import {
  updatePlayerVerticalTraversal, updateBuildingXRay, toggleBuildingDoor,
  getFloorTile
} from "./world/building/MultiFloorBuilding.js";

const canvas = document.querySelector("#lab");
const stats = document.querySelector("#stats");
const debugButton = document.querySelector("#debug-toggle");
const followButton = document.querySelector("#follow-toggle");
const copyReportButton=document.querySelector("#copy-report");
const copyStatus=document.querySelector("#copy-status");
const panel=document.querySelector("#panel");
const panelHideButton=document.querySelector("#panel-hide");
const panelToggleButton=document.querySelector("#panel-toggle");
const moveStick=document.querySelector("#move-stick");
const moveKnob=document.querySelector("#move-knob");
const renderer = new Canvas2DRenderer(canvas);
renderer.setSpriteCache(new SpriteCache());
const scene = createEngineLabScene();
const terrainCache = new TerrainChunkCache(scene,{tileWidth:renderer.tileWidth,tileHeight:renderer.tileHeight,elevationStep:renderer.elevationStep});
const camera = new Camera2D({
  x: 0, y: (scene.island.width + scene.island.height) * 6,
  zoom: 0.82, minZoom: 0.5, maxZoom: 2,
  tileWidth: renderer.tileWidth, tileHeight: renderer.tileHeight,
  elevationStep: renderer.elevationStep
});

// Opt-in integration: WebGL2 renders the real static terrain chunks; the existing
// Canvas2D renderer remains responsible for shoreline, buildings, sprites and UI.
const webgl2TerrainRequested = new URLSearchParams(location.search).get("renderer") === "webgl2-terrain";
const webgl2TerrainCanvas = webgl2TerrainRequested ? document.createElement("canvas") : null;
let webgl2TerrainRenderer = null;
let webgl2TerrainEnabled = false;
let webgl2TerrainError = null;
let webgl2TerrainStats = { drawCalls: 0, chunks: 0, dynamicDrawCalls: 0, transparentDrawCalls: 0 };
const terrainChunkSize = scene.island.chunks.chunkSize;
const terrainChunkMarginX = terrainChunkSize * renderer.tileWidth / 2 + 8;
const terrainChunkMarginY = 64;
const terrainChunkTextureWidth = terrainChunkSize * renderer.tileWidth + 16;
const terrainChunkTextureHeight = terrainChunkSize * renderer.tileHeight + 128;
if (webgl2TerrainRequested) {
  try {
    webgl2TerrainRenderer = new WebGL2DepthMapRenderer(webgl2TerrainCanvas, { maxCacheBytes: 64 * 1024 * 1024 });
    webgl2TerrainEnabled = webgl2TerrainRenderer.supported;
    if (!webgl2TerrainEnabled) webgl2TerrainError = "WebGL2 is unavailable; using Canvas2D terrain fallback.";
  } catch (error) {
    webgl2TerrainError = error.message;
  }
}
canvas.dataset.renderer = webgl2TerrainEnabled ? "webgl2-terrain" : "canvas2d";
window.__engineLabRendererState = () => ({
  requested: webgl2TerrainRequested,
  active: webgl2TerrainEnabled && Boolean(webgl2TerrainRenderer?.supported),
  mode: canvas.dataset.renderer,
  supported: Boolean(webgl2TerrainRenderer?.supported),
  chunkCount: webgl2TerrainRenderer?.chunkCount ?? 0,
  cacheBytes: webgl2TerrainRenderer?.cacheUsageBytes ?? 0,
  stats: { ...webgl2TerrainStats },
  error: webgl2TerrainError
});

function resizeWebGL2TerrainCanvas() {
  if (!webgl2TerrainCanvas) return;
  if (webgl2TerrainCanvas.width !== renderer.canvas.width) webgl2TerrainCanvas.width = renderer.canvas.width;
  if (webgl2TerrainCanvas.height !== renderer.canvas.height) webgl2TerrainCanvas.height = renderer.canvas.height;
}

function drawTerrainChunks(width, height, bounds, chunks) {
  if (webgl2TerrainEnabled && webgl2TerrainRenderer?.supported) {
    try {
      resizeWebGL2TerrainCanvas();
      const chunkDraws = [];
      for (const chunk of chunks) {
        const key = chunk.x + "," + chunk.y;
        if (!webgl2TerrainRenderer.chunks.has(key)) {
          const tiles = scene.renderChunks.get(key);
          if (!tiles?.length) continue;
          const vertices = buildTerrainChunkGeometry({
            tiles,
            chunkX: chunk.x,
            chunkY: chunk.y,
            chunkSize: terrainChunkSize,
            tileWidth: renderer.tileWidth,
            tileHeight: renderer.tileHeight,
            elevationStep: renderer.elevationStep,
            marginX: terrainChunkMarginX,
            marginY: terrainChunkMarginY,
            textureWidth: terrainChunkTextureWidth,
            textureHeight: terrainChunkTextureHeight,
            depthRange: scene.island.width + scene.island.height
          });
          webgl2TerrainRenderer.buildChunk(key, {
            vertices,
            version: 1,
            width: terrainChunkTextureWidth,
            height: terrainChunkTextureHeight
          });
        }
        chunkDraws.push({
          key,
          rect: getChunkCompositeRect({
            camera,
            chunkX: chunk.x,
            chunkY: chunk.y,
            chunkSize: terrainChunkSize,
            textureWidth: terrainChunkTextureWidth,
            textureHeight: terrainChunkTextureHeight,
            marginX: terrainChunkMarginX,
            marginY: terrainChunkMarginY,
            viewportWidth: width,
            viewportHeight: height
          })
        });
      }
      webgl2TerrainStats = webgl2TerrainRenderer.render({ chunks: chunkDraws });
      renderer.context.drawImage(webgl2TerrainCanvas, 0, 0, width, height);
      canvas.dataset.renderer = "webgl2-terrain";
      return true;
    } catch (error) {
      webgl2TerrainError = error.message;
      webgl2TerrainEnabled = false;
      webgl2TerrainRenderer.dispose();
    }
  }
  canvas.dataset.renderer = "canvas2d";
  for (const chunk of chunks) terrainCache.draw(renderer.context, camera, chunk);
  return false;
}

let frameHandle = 0;
let dirty = true;
let debugEnabled = false;
let followEnabled = false;
let buildingTestScenario = "inside";
let fps = 0;
let fpsLastFrameTime = 0;
let lastFrameTime = 0;
const fixedStepClock = new FixedStepClock({ stepSeconds: 1 / 60, maxFrameSeconds: 0.25, maxStepsPerFrame: 5 });
let lastDrawMs = 0;
let lastUpdateMs = 0;
let renderScale = 1.5;
let inputX = 0, inputY = 0;
const collisionCandidates = [];
const visibleChunks = [];
const visibleBounds = {}, cullBounds = {}, screenPoint = {}, centerWorld = {}, pointerWorld = {};
const sortRenderables = (a,b)=>a.sortDepth-b.sortDepth;
let visibleTileCount = 0;
let visibleEntityCount = 0;
let visibleChunkCount = 0;
const pointers = new Map();
let pinchDistance = 0;
let previousPinchCenter = null;
let lastPointer = null;


function isPlayerBehindBuilding(player,building) {
  if(player.floorLevel!==0) return false;
  const bounds=building.bounds;
  const minU=bounds.minX-bounds.maxY;
  const maxU=bounds.maxX-bounds.minY;
  const playerU=player.x-player.y;
  const playerV=player.x+player.y;
  const buildingCenterV=(bounds.minX+bounds.maxX+bounds.minY+bounds.maxY)/2;
  const insideFootprint=player.x>=bounds.minX&&player.x<bounds.maxX&&player.y>=bounds.minY&&player.y<bounds.maxY;
  // Isometric screen-space overlap: the building silhouette is in front of the player.
  return !insideFootprint&&playerU>=minU&&playerU<=maxU&&playerV<buildingCenterV;
}

function buildDiagnosticReport(){
  const center=camera.screenToWorldInto(centerWorld,window.innerWidth/2,window.innerHeight/2);
  let pointerTile="not available";
  if(lastPointer){const p=camera.screenToWorldInto(pointerWorld,lastPointer.x,lastPointer.y);const first=scene.island.getTile(Math.round(p.x),Math.round(p.y));camera.screenToWorldInto(pointerWorld,lastPointer.x,lastPointer.y,first?.elevation??0);pointerTile="["+Math.round(pointerWorld.x)+", "+Math.round(pointerWorld.y)+"]"}
  const playerTile=scene.island.getTile(scene.player.x,scene.player.y);
  const memory=performance.memory?{usedJSHeapMB:(performance.memory.usedJSHeapSize/1048576).toFixed(1),totalJSHeapMB:(performance.memory.totalJSHeapSize/1048576).toFixed(1),heapLimitMB:(performance.memory.jsHeapSizeLimit/1048576).toFixed(1)}:"not exposed by this browser";
  const report={
    reportType:"ARCHIPELAGO_ENGINE_LAB_DIAGNOSTICS",
    capturedAt:new Date().toISOString(),
    build:{page:location.href,commit:"see current GitHub main commit",userAgent:navigator.userAgent,platform:navigator.platform??"unknown",language:navigator.language},
    device:{viewportCSS:{width:window.innerWidth,height:window.innerHeight},screen:{width:screen.width,height:screen.height,orientation:screen.orientation?.type??"unknown"},devicePixelRatio:window.devicePixelRatio??1,renderScale,canvasBacking:{width:canvas.width,height:canvas.height},touchPoints:navigator.maxTouchPoints??0,hardwareConcurrency:navigator.hardwareConcurrency??"unknown",deviceMemoryGB:navigator.deviceMemory??"not exposed",online:navigator.onLine,memory},
    performance:{fps:fps?Number(fps.toFixed(1)):null,updateMs:Number(lastUpdateMs.toFixed(3)),renderMs:Number(lastDrawMs.toFixed(3)),totalMeasuredMs:Number((lastUpdateMs+lastDrawMs).toFixed(3)),drawCalls:renderer.lastDrawCount,rendererMode:canvas.dataset.renderer,webgl2DrawCalls:webgl2TerrainStats.drawCalls,webgl2Chunks:webgl2TerrainStats.chunks,webgl2CacheBytes:webgl2TerrainRenderer?.cacheUsageBytes??0,webgl2Error:webgl2TerrainError,visibleEntities:visibleEntityCount,totalEntities:scene.renderables.length,spatialGridEntities:scene.spatialGrid.count,visibleTiles:visibleTileCount,visibleChunks:visibleChunkCount},
    camera:{zoom:Number(camera.zoom.toFixed(4)),worldCenter:[Number(center.x.toFixed(3)),Number(center.y.toFixed(3))],followEnabled,activePointers:pointers.size,lastPointer:lastPointer?{x:Number(lastPointer.x.toFixed(1)),y:Number(lastPointer.y.toFixed(1))}:null,pointerTile,debugOverlay:debugEnabled},
    player:{x:Number(scene.player.x.toFixed(3)),y:Number(scene.player.y.toFixed(3)),velocity:[Number(scene.player.velocityX.toFixed(3)),Number(scene.player.velocityY.toFixed(3))],terrain:scene.player.terrain,tileMaterial:playerTile?.material??"outside map",elevation:Number((scene.player.elevation??0).toFixed(3)),playerFloorLevel:scene.player.floorLevel,playerWZ:Number(scene.player.wz.toFixed(2)),onStairs:scene.player.onStairs,stairProgress:Number(scene.player.stairProgress.toFixed(3))},
    building:{testScenario:buildingTestScenario,behindBuilding:isPlayerBehindBuilding(scene.player,scene.building),visible:scene.buildingVisible,buildingPiecesCount:scene.building.pieces.length,activeRoomId:scene.building.activeRoomId??null,isInside:scene.building.playerInside,visibleFloors:scene.building.visibleFloors,hiddenUpperFloors:scene.building.hiddenUpperFloors,fadedWallsCount:scene.building.fadedWallsCount,roofCulledCount:scene.building.roofCulledCount,behindCulledPieces:scene.building.behindCulledPieces??0,roomCount:[0,1,2].reduce((sum,floor)=>sum+(scene.building.roomsByFloor.get(floor)?.length??0),0),floorCutouts:scene.building.stairs.length,floorCacheSurfaces:scene.buildingFloorCache.surfaces,doorsOpen:scene.building.doors.filter(door=>door.isOpen).length,terrainChunkCacheCount:terrainCache.count,updateMs:Number(lastUpdateMs.toFixed(3)),renderMs:Number(lastDrawMs.toFixed(3)),drawCalls:renderer.lastDrawCount},
    stressTest:{active:scene.stressEnabled,staticObstacles:scene.stressStaticEntities.length,dynamicEntities:scene.dynamicEntities.length,expectedTotal:scene.stressEntityCount,scenario:scene.stressEntityCount===2000?"heavy":scene.stressEntityCount===500?"standard":"custom"},
    instructions:"Vlož celý tento JSON do ChatGPT. Ak testuješ problém, pridaj jednu vetu čo si práve urobil (napr. rýchly pinch, pohyb pri pobreží, 500 alebo 2 000 entít)."
  };
  return JSON.stringify(report,null,2);
}
async function copyDiagnostics(){
  const report=buildDiagnosticReport();
  try{
    if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(report);
    else{const area=document.createElement("textarea");area.value=report;area.setAttribute("readonly","");area.style.position="fixed";area.style.opacity="0";area.style.pointerEvents="none";document.body.append(area);area.select();const copied=document.execCommand("copy");area.remove();if(!copied)throw new Error("Clipboard permission unavailable")}
    copyStatus.textContent="Diagnostika skopírovaná. Vlož ju sem do chatu.";
    copyReportButton.textContent="Skopírované ✓";
  }catch(error){
    copyStatus.textContent="Automatické kopírovanie blokuje prehliadač. Označ a skopíruj JSON nižšie.";
    let output=document.querySelector("#diagnostic-output");
    if(!output){output=document.createElement("textarea");output.id="diagnostic-output";output.setAttribute("aria-label","Diagnostický report na ručné kopírovanie");output.readOnly=true;output.style.cssText="display:block;width:100%;height:130px;margin-top:7px;background:#07171d;color:#d9eeee;border:1px solid #58717a;border-radius:6px;font:10px ui-monospace,monospace";document.querySelector("#panel").append(output)}
    output.value=report;output.focus();output.select();
  }
}

function requestDraw() {
  dirty = true;
  if (!frameHandle && !document.hidden) frameHandle = requestAnimationFrame(drawFrame);
}

function updateButtons() {
  debugButton.setAttribute("aria-pressed", String(debugEnabled));
  debugButton.textContent = debugEnabled ? "Debug overlay: ON" : "Debug overlay: OFF";
  followButton.setAttribute("aria-pressed", String(followEnabled));
  followButton.textContent = followEnabled ? "Sledovať hráča: ON" : "Sledovať hráča: OFF";
}

function updateBuildingVisibilityState(stepSeconds) {
  scene.activeRoomId = scene.building.activeRoomId;
  scene.isInsideBuilding = scene.building.playerInside;
  const behindBuilding = isPlayerBehindBuilding(scene.player, scene.building);
  updateBuildingXRay(scene.building, scene.player, stepSeconds, scene.isInsideBuilding, { behindBuilding });
}

function updateSimulation(stepSeconds) {
  const previousPlayer = {
    x: scene.player.x, y: scene.player.y,
    floorLevel: scene.player.floorLevel, wz: scene.player.wz
  };
  if (inputX || inputY) {
    scene.player.update(inputX, inputY, stepSeconds, scene.island, scene.spatialGrid, collisionCandidates);
  }
  updatePlayerVerticalTraversal(scene.player, scene.building);
  if (scene.player.floorLevel > 0 && !scene.player.onStairs &&
      !getFloorTile(scene.building, scene.player.floorLevel, Math.floor(scene.player.x), Math.floor(scene.player.y))) {
    scene.player.x = previousPlayer.x;
    scene.player.y = previousPlayer.y;
    scene.player.floorLevel = previousPlayer.floorLevel;
    scene.player.wz = previousPlayer.wz;
    scene.player.velocityX = 0;
    scene.player.velocityY = 0;
    updatePlayerVerticalTraversal(scene.player, scene.building);
  }

  updateBuildingVisibilityState(stepSeconds);

  if (scene.stressEnabled) {
    for (const entity of scene.dynamicEntities) {
      entity.phase += stepSeconds * 2;
      const steer = Math.sin(entity.phase * 0.7);
      const dx = (entity.directionX * entity.speed + steer * 0.18) * stepSeconds;
      const dy = (entity.directionY * entity.speed - steer * 0.18) * stepSeconds;
      const moved = moveWithSliding(entity, dx, dy, scene.island, scene.spatialGrid, collisionCandidates, entity.collisionRadius);
      if (!moved) {
        entity.directionX = -entity.directionX;
        entity.directionY = -entity.directionY;
      }
      scene.spatialGrid.update(entity);
      entity.pivotWorldX = entity.x;
      entity.pivotWorldY = entity.y;
      entity.sortDepth = entity.x + entity.y;
      entity.elevation = scene.island.getTile(entity.x, entity.y)?.elevation ?? 0;
    }
  }

  if (scene.stressEnabled || inputX || inputY) scene.renderables.sort(sortRenderables);
}

function drawFrame(timestamp) {
  frameHandle = 0;
  const needsBuildingFade = scene.building.pieces.some(piece =>
    Math.abs(piece.currentAlpha - piece.targetAlpha) > 0.004 ||
    Math.abs(piece.darkenAlpha - piece.targetDarkenAlpha) > 0.004
  );
  if (!dirty && !followEnabled && pointers.size === 0 && !scene.stressEnabled &&
      !inputX && !inputY && !needsBuildingFade) return;

  const frameDeltaSeconds = lastFrameTime
    ? Math.max(0, (timestamp - lastFrameTime) / 1000)
    : 0;
  lastFrameTime = timestamp;
  const updateStarted = performance.now();
  const timing = fixedStepClock.advance(frameDeltaSeconds);
  for (let step = 0; step < timing.steps; step += 1) {
    updateSimulation(fixedStepClock.stepSeconds);
  }
  // A render can be requested before the first fixed step (or after a UI/lifecycle
  // change). Synchronize derived room/X-ray targets without advancing simulation.
  if (timing.steps === 0) {
    updatePlayerVerticalTraversal(scene.player, scene.building);
    updateBuildingVisibilityState(0);
  }
  lastUpdateMs = performance.now() - updateStarted;

  const playerDraw = scene.playerRenderable;
  playerDraw.x = scene.player.x;
  playerDraw.y = scene.player.y;
  playerDraw.pivotWorldX = scene.player.x;
  playerDraw.pivotWorldY = scene.player.y;
  playerDraw.sortDepth = scene.player.x + scene.player.y + scene.player.floorLevel * 0.001;
  playerDraw.elevation = scene.player.elevation;
  playerDraw.floorLevel = scene.player.floorLevel;
  playerDraw.wz = scene.player.wz;

  for (const entity of scene.buildingEntities) {
    const piece = entity.modelPiece;
    entity.roomId = piece.roomId;
    entity.solid = piece.type === "wall" || piece.type === "window" || piece.type === "railing" ||
      (piece.type === "door" && !piece.isOpen) ||
      (piece.type === "furniture" && piece.collision);
  }

  if (followEnabled) {
    camera.updateFollow(scene.player, frameDeltaSeconds, { smoothing: 8, lookAhead: 0.4 });
  }
  draw(timestamp);

  const buildingFading = scene.building.pieces.some(piece =>
    Math.abs(piece.currentAlpha - piece.targetAlpha) > 0.004 ||
    Math.abs(piece.darkenAlpha - piece.targetDarkenAlpha) > 0.004
  );
  if ((followEnabled || pointers.size > 0 || scene.stressEnabled || inputX || inputY || buildingFading) &&
      !document.hidden) {
    frameHandle = requestAnimationFrame(drawFrame);
  }
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(width, height, renderScale);
  resizeWebGL2TerrainCanvas();
  camera.resize(width, height);
  requestDraw();
}

function drawDebugOverlay(width, height, bounds) {
  const ctx = renderer.context;
  const zoom = camera.zoom;
  const minX = Math.max(0, Math.floor(bounds.minX) - 1);
  const maxX = Math.min(scene.island.width - 1, Math.ceil(bounds.maxX) + 1);
  const minY = Math.max(0, Math.floor(bounds.minY) - 1);
  const maxY = Math.min(scene.island.height - 1, Math.ceil(bounds.maxY) + 1);

  ctx.save();
  ctx.lineWidth = 0.65;
  ctx.strokeStyle = "rgba(180,225,230,.24)";
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const tile = scene.island.getTile(x, y);
      const corners = getTileCornerHeights(scene.island, x, y);
      const worldCorners = [
        [x - 0.5, y - 0.5, corners[0]],
        [x + 0.5, y - 0.5, corners[1]],
        [x + 0.5, y + 0.5, corners[2]],
        [x - 0.5, y + 0.5, corners[3]]
      ];
      const points = worldCorners.map(([worldX, worldY, elevation]) =>
        camera.worldToScreen(worldX, worldY, { elevation })
      );
      const center = camera.worldToScreen(x, y);
      const eastDrop = Math.max(0, (tile?.elevation ?? 0) - (scene.island.getTile(x + 1, y)?.elevation ?? 0));
      const southDrop = Math.max(0, (tile?.elevation ?? 0) - (scene.island.getTile(x, y + 1)?.elevation ?? 0));
      const verticalBounds = getTerrainCullVerticalBounds(
        center.y, renderer.tileHeight, renderer.elevationStep, zoom, corners,
        Math.max(eastDrop, southDrop)
      );
      if (!intersectsViewportRect(
        center.x, verticalBounds.centerY, renderer.tileWidth * zoom / 2 + 2,
        verticalBounds.halfHeight, width, height
      )) continue;
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index) ctx.lineTo(renderer.snap(point.x), renderer.snap(point.y));
        else ctx.moveTo(renderer.snap(point.x), renderer.snap(point.y));
      });
      ctx.closePath();
      ctx.stroke();
    }
  }

  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(66,220,245,.9)";
  ctx.strokeRect(1, 1, width - 2, height - 2);
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "rgba(245,190,75,.9)";
  const chunks = scene.island.chunks.getVisible(bounds, 0);
  visibleChunkCount = chunks.length;
  for (const chunk of chunks) {
    const x0 = chunk.x * scene.island.chunks.chunkSize;
    const y0 = chunk.y * scene.island.chunks.chunkSize;
    const x1 = Math.min(scene.island.width, x0 + scene.island.chunks.chunkSize);
    const y1 = Math.min(scene.island.height, y0 + scene.island.chunks.chunkSize);
    const points = [
      camera.worldToScreen(x0, y0), camera.worldToScreen(x1, y0),
      camera.worldToScreen(x1, y1), camera.worldToScreen(x0, y1)
    ];
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index) ctx.lineTo(point.x, point.y);
      else ctx.moveTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (const entity of scene.renderables) {
    if (!scene.buildingVisible && entity.roomId !== undefined) continue;
    if (entity.pivotWorldX < bounds.minX - 1 || entity.pivotWorldX > bounds.maxX + 1 ||
        entity.pivotWorldY < bounds.minY - 1 || entity.pivotWorldY > bounds.maxY + 1) continue;
    const pivot = camera.worldToScreen(entity.pivotWorldX, entity.pivotWorldY, { elevation: entity.elevation });
    const visualPad = entity.type === "tree" || entity.type === "rock" ? 42 * (entity.scale ?? 1) * zoom : 20 * zoom;
    if (!intersectsViewportRect(pivot.x, pivot.y, visualPad, visualPad, width, height)) continue;
    ctx.strokeStyle = "rgba(80,240,130,.95)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (entity.collisionShape === "box") {
      const halfWidth = (entity.collisionWidth ?? 0.8) / 2;
      const halfHeight = (entity.collisionHeight ?? 0.2) / 2;
      const corners = [
        camera.worldToScreen(entity.pivotWorldX - halfWidth, entity.pivotWorldY - halfHeight, { elevation: entity.elevation }),
        camera.worldToScreen(entity.pivotWorldX + halfWidth, entity.pivotWorldY - halfHeight, { elevation: entity.elevation }),
        camera.worldToScreen(entity.pivotWorldX + halfWidth, entity.pivotWorldY + halfHeight, { elevation: entity.elevation }),
        camera.worldToScreen(entity.pivotWorldX - halfWidth, entity.pivotWorldY + halfHeight, { elevation: entity.elevation })
      ];
      corners.forEach((point, index) => {
        if (index) ctx.lineTo(point.x, point.y);
        else ctx.moveTo(point.x, point.y);
      });
      ctx.closePath();
    } else {
      const radiusX = (entity.collisionRadius ?? 0.2) * renderer.tileWidth * zoom / Math.SQRT2;
      const radiusY = (entity.collisionRadius ?? 0.2) * renderer.tileHeight * zoom / Math.SQRT2;
      ctx.ellipse(pivot.x, pivot.y, radiusX, radiusY, 0, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,65,75,.98)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pivot.x - 5, pivot.y);
    ctx.lineTo(pivot.x + 5, pivot.y);
    ctx.moveTo(pivot.x, pivot.y - 5);
    ctx.lineTo(pivot.x, pivot.y + 5);
    ctx.stroke();
  }

  if (lastPointer) {
    let world = camera.screenToWorld(lastPointer.x, lastPointer.y);
    let tileX = Math.round(world.x);
    let tileY = Math.round(world.y);
    let tile = scene.island.getTile(tileX, tileY);
    world = camera.screenToWorld(lastPointer.x, lastPointer.y, { elevation: tile?.elevation ?? 0 });
    tileX = Math.round(world.x);
    tileY = Math.round(world.y);
    tile = scene.island.getTile(tileX, tileY);
    const activeCorners = getTileCornerHeights(scene.island, tileX, tileY);
    const activeWorldCorners = [
      [tileX - 0.5, tileY - 0.5, activeCorners[0]],
      [tileX + 0.5, tileY - 0.5, activeCorners[1]],
      [tileX + 0.5, tileY + 0.5, activeCorners[2]],
      [tileX - 0.5, tileY + 0.5, activeCorners[3]]
    ];
    const activePoints = activeWorldCorners.map(([worldX, worldY, elevation]) =>
      camera.worldToScreen(worldX, worldY, { elevation })
    );
    ctx.fillStyle = "rgba(255,220,75,.2)";
    ctx.strokeStyle = "rgba(255,220,75,1)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    activePoints.forEach((point, index) => {
      if (index) ctx.lineTo(point.x, point.y);
      else ctx.moveTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(245,250,245,.9)";
    for (let y = tileY - 2; y <= tileY + 2; y += 1) {
      for (let x = tileX - 2; x <= tileX + 2; x += 1) {
        const nearby = scene.island.getTile(x, y);
        if (!nearby) continue;
        const point = camera.worldToScreen(x, y, { elevation: nearby.elevation });
        ctx.fillText("[" + x + "," + y + "]", point.x, point.y);
      }
    }
  }
  ctx.restore();
}

function draw(timestamp) {
  const drawStarted = performance.now();
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setZoom(camera.zoom);
  renderer.clear(width, height);
  const bounds = camera.getVisibleWorldBoundsInto(visibleBounds,2);
  visibleTileCount = 0;
  visibleEntityCount = 0;
  visibleChunkCount = 0;

  const chunks=scene.island.chunks.getVisibleInto(visibleChunks,bounds,0);
  chunks.sort((a,b)=>a.x+a.y-b.x-b.y);
  visibleChunkCount=chunks.length;
  drawTerrainChunks(width,height,bounds,chunks);
  for(const item of scene.renderTiles){
    if(item.tile.material!=="shallow"&&item.tile.material!=="wetSand")continue;
    if(item.tileX<bounds.minX-1||item.tileX>bounds.maxX+1||item.tileY<bounds.minY-1||item.tileY>bounds.maxY+1)continue;
    const point=camera.worldToScreenInto(screenPoint,item.tileX,item.tileY,item.tile.elevation);
    if(intersectsViewportRect(point.x,point.y,renderer.tileWidth*camera.zoom/2,renderer.tileHeight*camera.zoom/2,width,height))renderer.drawShoreline(point.x,point.y,item.tile.material,timestamp/1000);
    visibleTileCount++;
  }

  function drawFloorEntity(entity,renderFloor) {
    if((entity.floorLevel??0)!==renderFloor) return;
    if(entity.pivotWorldX<bounds.minX-1||entity.pivotWorldX>bounds.maxX+1||
      entity.pivotWorldY<bounds.minY-1||entity.pivotWorldY>bounds.maxY+1) return;
    const screen=camera.worldToScreenInto(screenPoint,entity.pivotWorldX,entity.pivotWorldY,entity.elevation);
    const verticalOffset=entity.type==="player"?scene.player.wz:(entity.floorLevel??0)*FLOOR_HEIGHT_PX;
    screen.y-=verticalOffset*camera.zoom;
    const piece=entity.modelPiece;
    if(piece&&piece.currentAlpha<=.005) return;
    const visualPad=["tree","palm","rock","bush","fern","pebble","shell","grass-tuft","root","shelter","workbench","chest","campfire","collector","drying-rack","raft"].includes(entity.type)?58*(entity.scale??1)*camera.zoom:20*camera.zoom;
    if(!intersectsViewportRect(screen.x,screen.y,visualPad,visualPad,width,height)) return;
    if(piece) renderer.context.save();
    if(piece) renderer.context.globalAlpha=piece.currentAlpha*(1-piece.darkenAlpha);
    if(entity.type==="room-floor") renderer.drawRoomFloor(screen.x,screen.y);
    else if(entity.type==="room-roof") renderer.drawRoomRoof(screen.x,screen.y);
    else if(entity.type==="room-wall") renderer.drawRoomWall(screen.x,screen.y,({n:"north",e:"east",s:"south",w:"west"})[entity.side]??entity.side,1,entity.windowed,piece?.cutaway??false);
    else if(entity.type==="room-furniture") renderer.drawRoomFurniture(screen.x,screen.y,entity.furniture);
    else if(entity.type==="room-door") renderer.drawRoomDoor(screen.x,screen.y,({n:"north",e:"east",s:"south",w:"west"})[entity.side]??entity.side,piece?.isOpen??false,piece?.cutaway??false);
    else if(entity.type==="room-stairs") renderer.drawRoomStairs(screen.x,screen.y,entity.orientation,piece?.indicatorDirection??"up");
    else if(entity.type==="room-railing") renderer.drawRoomRailing(screen.x,screen.y,entity.side);
    else if(entity.type==="room-light") renderer.drawRoomLight(screen.x,screen.y,piece?.radius??3,piece?.intensity??.5);
    if(piece) renderer.context.restore();
    else if(entity.type==="tree") renderer.drawTree(screen.x,screen.y,entity.scale);
    else if(entity.type==="palm") renderer.drawPalm(screen.x,screen.y,entity.scale);
    else if(entity.type==="bush") renderer.drawBush(screen.x,screen.y,entity.scale);
    else if(entity.type==="fern") renderer.drawFern(screen.x,screen.y,entity.scale);
    else if(entity.type==="rock") renderer.drawRock(screen.x,screen.y,entity.scale);
    else if(entity.type==="pebble") renderer.drawPebble(screen.x,screen.y,entity.scale);
    else if(entity.type==="shell") renderer.drawShell(screen.x,screen.y,entity.scale);
    else if(entity.type==="grass-tuft") renderer.drawGrassTuft(screen.x,screen.y,entity.scale);
    else if(entity.type==="root") renderer.drawRoots(screen.x,screen.y,entity.scale);
    else if(entity.type==="test-entity") renderer.drawTestEntity(screen.x,screen.y,entity.phase);
    else if(["shelter","workbench","chest","campfire","collector","drying-rack","raft"].includes(entity.type)) {
      const dims={shelter:[112,92],workbench:[64,48],chest:[48,38],campfire:[52,42],collector:[62,66],"drying-rack":[70,58],raft:[96,66]}[entity.type];
      renderer.drawBuilding(entity.type,screen.x,screen.y,entity.scale,...dims);
    } else if(entity.type==="wall") renderer.drawWall(screen.x,screen.y);
    else if(entity.type==="player") renderer.drawPlayer(screen.x,screen.y,scene.player.terrain,scene.player.rippleTime);
    visibleEntityCount++;
  }
  const isWallPiece=entity=>entity.type==="room-wall"||entity.type==="room-door"||entity.type==="room-railing";
  const isRearWall=entity=>isWallPiece(entity)&&(entity.side==="n"||entity.side==="w");
  const isFrontWall=entity=>isWallPiece(entity)&&(entity.side==="s"||entity.side==="e");
  for(let renderFloor=0;renderFloor<=2;renderFloor++) {
    // 1. Complete floor surface for this level.
    renderer.lastDrawCount+=scene.buildingFloorCache.draw(renderer.context,camera,renderFloor);
    // 2. Rear NW/NE walls frame the room before anything inside it is drawn.
    for(const entity of scene.renderables) if(isRearWall(entity)) drawFloorEntity(entity,renderFloor);
    // 3. Interior contents, stairs and player retain their x+y depth sort.
    for(const entity of scene.renderables) if(!isRearWall(entity)&&!isFrontWall(entity)) drawFloorEntity(entity,renderFloor);
    // 4. Front SW/SE walls are always last so cutaway walls cannot cover the player.
    for(const entity of scene.renderables) if(isFrontWall(entity)) drawFloorEntity(entity,renderFloor);
  }

  if (debugEnabled) { drawDebugOverlay(width,height,bounds); drawSpatialGridOverlay(); }
  const center = camera.screenToWorldInto(centerWorld,window.innerWidth/2,window.innerHeight/2);
  let pointerTile = "—";
  if (lastPointer) {
    let point = camera.screenToWorldInto(pointerWorld,lastPointer.x,lastPointer.y);
    let tile = scene.island.getTile(Math.round(point.x), Math.round(point.y));
    point = camera.screenToWorldInto(pointerWorld,lastPointer.x,lastPointer.y,tile?.elevation??0);
    pointerTile = "[" + Math.round(point.x) + ", " + Math.round(point.y) + "]";
  }
  const isAnimating = followEnabled || pointers.size > 0 || scene.stressEnabled || inputX !== 0 || inputY !== 0;
  if (isAnimating && fpsLastFrameTime > 0) {
    const frameDelta = Math.max(1, timestamp - fpsLastFrameTime);
    const instantaneousFps = 1000 / frameDelta;
    fps = fps ? fps * 0.8 + instantaneousFps * 0.2 : instantaneousFps;
  }
  fpsLastFrameTime = isAnimating ? timestamp : 0;
  lastDrawMs = performance.now() - drawStarted;
  stats.textContent = [
    "FPS: " + (fps ? fps.toFixed(0) : "—") + " · Update: " + lastUpdateMs.toFixed(2) + " ms · Render: " + lastDrawMs.toFixed(2) + " ms",
    "Renderer: " + canvas.dataset.renderer + " · Draw ops: " + renderer.lastDrawCount + " (Canvas) · WebGL: " + webgl2TerrainStats.drawCalls + " calls / " + webgl2TerrainStats.chunks + " chunks · Entity: " + visibleEntityCount + "/" + scene.renderables.length + " · Grid: " + scene.spatialGrid.count + " · Scale: " + renderScale.toFixed(1) + "×",
    "Tiles: " + visibleTileCount + " · Chunks: " + visibleChunkCount + " · Stress: " + scene.stressEntityCount,
    "Floor: " + scene.player.floorLevel + " · WZ: " + scene.player.wz.toFixed(1) + " px · Room: " + (scene.building.activeRoomId ?? "outside") + " · Visible floors: " + scene.building.visibleFloors,
    "Faded walls: " + scene.building.fadedWallsCount + " · Zoom: " + camera.zoom.toFixed(2) + "× · Camera: [" + center.x.toFixed(1) + ", " + center.y.toFixed(1) + "] · Tile: " + pointerTile
  ].join("\n");
  dirty = false;
}

function drawSpatialGridOverlay() {
  const ctx=renderer.context,size=scene.spatialGrid.cellSize;
  const bounds=camera.getVisibleWorldBounds(0);
  const minX=Math.floor(bounds.minX/size),maxX=Math.floor(bounds.maxX/size);
  const minY=Math.floor(bounds.minY/size),maxY=Math.floor(bounds.maxY/size);
  ctx.save();ctx.lineWidth=1;ctx.strokeStyle="rgba(255,185,65,.4)";
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const p0=camera.worldToScreen(x*size,y*size),p1=camera.worldToScreen((x+1)*size,y*size);
    const p2=camera.worldToScreen((x+1)*size,(y+1)*size),p3=camera.worldToScreen(x*size,(y+1)*size);
    ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.lineTo(p3.x,p3.y);ctx.closePath();ctx.stroke();
  }
  const px=Math.floor(scene.player.x/size),py=Math.floor(scene.player.y/size);
  ctx.fillStyle="rgba(255,80,65,.2)";ctx.strokeStyle="rgba(255,90,75,.95)";
  for(let y=py-1;y<=py+1;y++)for(let x=px-1;x<=px+1;x++){
    const p0=camera.worldToScreen(x*size,y*size),p1=camera.worldToScreen((x+1)*size,y*size);
    const p2=camera.worldToScreen((x+1)*size,(y+1)*size),p3=camera.worldToScreen(x*size,(y+1)*size);
    ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.lineTo(p3.x,p3.y);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.restore();
}

function localPointer(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function pointerDown(event) {
  canvas.setPointerCapture(event.pointerId);
  const point = localPointer(event);
  pointers.set(event.pointerId, point);
  lastPointer = point;
  if (pointers.size === 1 && followEnabled) {
    followEnabled = false;
    updateButtons();
  }
  if (pointers.size === 2) {
    const values = [...pointers.values()];
    pinchDistance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
    previousPinchCenter = {
      x: (values[0].x + values[1].x) / 2,
      y: (values[0].y + values[1].y) / 2
    };
  }
  requestDraw();
}

function pointerMove(event) {
  const previous = pointers.get(event.pointerId);
  const current = localPointer(event);
  lastPointer = current;
  if (!previous) {
    requestDraw();
    return;
  }
  pointers.set(event.pointerId, current);
  if (pointers.size >= 2) {
    const values = [...pointers.values()];
    const distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
    const center = {
      x: (values[0].x + values[1].x) / 2,
      y: (values[0].y + values[1].y) / 2
    };
    if (pinchDistance > 0 && previousPinchCenter) {
      camera.setZoom(camera.zoom * distance / pinchDistance, previousPinchCenter.x, previousPinchCenter.y);
      camera.panScreen(center.x - previousPinchCenter.x, center.y - previousPinchCenter.y);
    }
    pinchDistance = distance;
    previousPinchCenter = center;
  } else {
    camera.panScreen(current.x - previous.x, current.y - previous.y);
  }
  requestDraw();
}

function pointerUp(event) {
  pointers.delete(event.pointerId);
  if (pointers.size < 2) {
    pinchDistance = 0;
    previousPinchCenter = null;
  }
  if (pointers.size === 1) {
    const [remainingId, remainingPoint] = pointers.entries().next().value;
    pointers.clear();
    pointers.set(remainingId, remainingPoint);
  }
  requestDraw();
}

function setScreenMovement(screenX,screenY){
  const magnitude=Math.hypot(screenX,screenY);
  if(magnitude>1){screenX/=magnitude;screenY/=magnitude}
  let worldX=screenX+2*screenY;
  let worldY=2*screenY-screenX;
  const worldLength=Math.hypot(worldX,worldY)||1;
  inputX=worldX/worldLength*Math.min(1,magnitude);
  inputY=worldY/worldLength*Math.min(1,magnitude);
}
function stopMove(){inputX=0;inputY=0;moveKnob.style.transform="translate(0px,0px)";requestDraw()}
let stickPointerId=null;
function updateStick(event){
  const rect=moveStick.getBoundingClientRect();
  const radius=Math.max(1,rect.width*.34);
  let dx=event.clientX-(rect.left+rect.width/2);
  let dy=event.clientY-(rect.top+rect.height/2);
  const distance=Math.hypot(dx,dy);
  if(distance>radius){dx=dx/distance*radius;dy=dy/distance*radius}
  setScreenMovement(dx/radius,dy/radius);
  moveKnob.style.transform="translate("+dx+"px,"+dy+"px)";
  requestDraw();
}
moveStick.addEventListener("pointerdown",event=>{
  event.preventDefault();
  event.stopPropagation();
  if(stickPointerId!==null)return;
  stickPointerId=event.pointerId;
  try{moveStick.setPointerCapture(event.pointerId)}catch{}
  updateStick(event);
});
moveStick.addEventListener("contextmenu",event=>event.preventDefault());
moveStick.addEventListener("lostpointercapture",event=>{
  if(event.pointerId===stickPointerId)releaseStick(event);
});
window.addEventListener("pointermove",event=>{
  if(event.pointerId!==stickPointerId)return;
  event.preventDefault();
  updateStick(event);
},{passive:false});
function releaseStick(event){
  if(event.pointerId!==stickPointerId)return;
  stickPointerId=null;
  stopMove();
}
window.addEventListener("pointerup",releaseStick);
window.addEventListener("pointercancel",releaseStick);
for(const button of document.querySelectorAll("[data-move]")){
  const values=button.dataset.move.split(",");const x=Number(values[0]),y=Number(values[1]);
  button.addEventListener("pointerdown",e=>{e.preventDefault();setScreenMovement(x,y);button.setPointerCapture(e.pointerId);requestDraw()});
  button.addEventListener("pointerup",stopMove);button.addEventListener("pointercancel",stopMove);button.addEventListener("lostpointercapture",stopMove);
}
const movementKeys=new Set();
function updateKeyboardMovement(){
  const x=(movementKeys.has("d")||movementKeys.has("arrowright")?1:0)-(movementKeys.has("a")||movementKeys.has("arrowleft")?1:0);
  const y=(movementKeys.has("s")||movementKeys.has("arrowdown")?1:0)-(movementKeys.has("w")||movementKeys.has("arrowup")?1:0);
  setScreenMovement(x,y);requestDraw();
}
window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){movementKeys.add(k);updateKeyboardMovement()}});
window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(movementKeys.delete(k))updateKeyboardMovement()});
function setBuildingTestScenario(scenario) {
  const bounds=scene.building.bounds;
  const positions={
    inside:{x:bounds.minX+1.5,y:bounds.minY+5.5,label:"Vnútri miestnosti",side:"inside"},
    outside:{x:bounds.minX+4.5,y:bounds.maxY+1.5,label:"Pred budovou",side:"south"},
    behind:{x:bounds.minX+4.5,y:bounds.minY-1.5,label:"Za budovou",side:"north"}
  };
  const target=positions[scenario];
  if(!target) return;

  // Resolve integer island cells and keep exterior scenarios on the intended side.
  let chosen=null;
  for(let radius=0;radius<=6&&!chosen;radius++) {
    for(let oy=-radius;oy<=radius&&!chosen;oy++) for(let ox=-radius;ox<=radius;ox++) {
      if(Math.max(Math.abs(ox),Math.abs(oy))!==radius) continue;
      const gx=Math.floor(target.x)+ox,gy=Math.floor(target.y)+oy;
      if(target.side==="south"&&gy<bounds.maxY) continue;
      if(target.side==="north"&&gy>=bounds.minY) continue;
      if(target.side==="inside"&&(gx<bounds.minX||gx>=bounds.maxX||gy<bounds.minY||gy>=bounds.maxY)) continue;
      const tile=scene.island.getTile(gx,gy);
      if(!tile||["water","shallow","deepWater"].includes(tile.material)) continue;
      chosen={x:gx+0.5,y:gy+0.5,tile};
      break;
    }
  }
  if(!chosen) {
    document.querySelector("#scenario-status").textContent="Test sa nedá spustiť: v požadovanej oblasti nie je vhodná pevnina.";
    return;
  }

  buildingTestScenario=scenario;
  scene.player.x=chosen.x;scene.player.y=chosen.y;
  scene.player.velocityX=0;scene.player.velocityY=0;
  scene.player.floorLevel=0;scene.player.wz=0;scene.player.elevation=chosen.tile.elevation;
  updatePlayerVerticalTraversal(scene.player,scene.building);
  followEnabled=true;
  camera.updateFollow(scene.player,.5,{smoothing:30,lookAhead:0});
  updateButtons();
  for(const id of ["scenario-inside","scenario-outside","scenario-behind"]) {
    const button=document.querySelector("#"+id);
    button.setAttribute("aria-pressed",String(id==="scenario-"+scenario));
  }
  const status=document.querySelector("#scenario-status");
  status.textContent="Test: "+target.label+" · dlaždica ["+Math.floor(chosen.x)+", "+Math.floor(chosen.y)+"] · X-ray podľa aktuálnej logiky.";
  lastFrameTime=0;
  requestDraw();
}

function activateStressTest(staticCount, dynamicCount, button) {
  scene.createStressTest({ staticCount, dynamicCount });
  for (const id of ["stress-500", "stress-2000"]) {
    const control = document.querySelector("#" + id);
    control.setAttribute("aria-pressed", String(control === button));
  }
  requestDraw();
}
document.querySelector("#stress-500").addEventListener("click", event => activateStressTest(300, 200, event.currentTarget));
document.querySelector("#stress-2000").addEventListener("click", event => activateStressTest(1200, 800, event.currentTarget));
copyReportButton.addEventListener("click",copyDiagnostics);
for(const [id,scenario] of [["scenario-inside","inside"],["scenario-outside","outside"],["scenario-behind","behind"]]) {
  document.querySelector("#"+id).addEventListener("click",()=>setBuildingTestScenario(scenario));
}

scene.buildingVisible=true;
const buildingButton=document.querySelector("#building-toggle");
buildingButton.addEventListener("click",()=>{scene.buildingVisible=!scene.buildingVisible;buildingButton.setAttribute("aria-pressed",String(scene.buildingVisible));buildingButton.textContent=scene.buildingVisible?"Veľká budova: ON":"Veľká budova: OFF";requestDraw()});
document.querySelector("#spawn-villa").addEventListener("click",()=>{scene.spawnVilla();updatePlayerVerticalTraversal(scene.player,scene.building);requestDraw()});
document.querySelector("#door-toggle").addEventListener("click",()=>{
  let nearest=null,best=Infinity;
  for(const door of scene.building.doors) {
    if(door.floorLevel!==scene.player.floorLevel) continue;
    const doorX=door.gx+(door.orientation==="E"?1:door.orientation==="W"?0:.5);
    const doorY=door.gy+(door.orientation==="S"?1:door.orientation==="N"?0:.5);
    const distance=Math.hypot(doorX-scene.player.x,doorY-scene.player.y);
    if(distance<best){best=distance;nearest=door;}
  }
  const status=document.querySelector("#door-status");
  if(!nearest||best>3.5){status.textContent="Žiadne dvere v dosahu.";return;}
  toggleBuildingDoor(scene.building,nearest.id,!nearest.isOpen);
  const entity=scene.buildingEntities.find(item=>item.modelPiece===nearest);
  if(entity){entity.solid=!nearest.isOpen;scene.spatialGrid.update(entity);}
  for(const item of scene.buildingEntities)item.roomId=item.modelPiece.roomId;
  status.textContent=(nearest.label??"Dvere")+" · "+(nearest.isOpen?"otvorené":"zatvorené");
  requestDraw();
});
for(const [id,scale] of [["scale-1",1],["scale-15",1.5],["scale-2",2]]){
  document.querySelector("#"+id).addEventListener("click",()=>{renderScale=scale;renderer.setRenderScale(scale);resize();for(const b of ["scale-1","scale-15","scale-2"])document.querySelector("#"+b).setAttribute("aria-pressed",String(b===id))});
}
canvas.addEventListener("pointerdown", pointerDown);
canvas.addEventListener("pointermove", pointerMove);
canvas.addEventListener("pointerup", pointerUp);
canvas.addEventListener("pointercancel", pointerUp);
canvas.addEventListener("wheel", event => {
  event.preventDefault();
  const point = localPointer(event);
  camera.setZoom(camera.zoom * (event.deltaY < 0 ? 1.12 : 1 / 1.12), point.x, point.y);
  requestDraw();
}, { passive: false });

document.querySelector("#zoom-in").addEventListener("click", () => {
  camera.setZoom(camera.zoom * 1.2);
  requestDraw();
});
document.querySelector("#zoom-out").addEventListener("click", () => {
  camera.setZoom(camera.zoom / 1.2);
  requestDraw();
});
document.querySelector("#reset").addEventListener("click", () => {
  camera.setPosition(0, (scene.island.width + scene.island.height) * 6);
  camera.setZoom(0.82);
  followEnabled = false;
  updateButtons();
  requestDraw();
});
debugButton.addEventListener("click", () => {
  debugEnabled = !debugEnabled;
  updateButtons();
  requestDraw();
});
followButton.addEventListener("click", () => {
  followEnabled = !followEnabled;
  if (followEnabled) camera.updateFollow(scene.player, 0.1, { smoothing: 30, lookAhead: 0.4 });
  lastFrameTime = 0;
  fixedStepClock.reset();
  updateButtons();
  requestDraw();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (frameHandle) cancelAnimationFrame(frameHandle);
    frameHandle = 0;
    lastFrameTime = 0;
    fixedStepClock.reset();
  } else {
    requestDraw();
  }
});
window.addEventListener("resize", resize);
updateButtons();
resize();
