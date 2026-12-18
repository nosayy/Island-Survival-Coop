import { Camera2D } from "./camera/Camera2D.js";
import { screenToWorldMovement } from "./entities/playerMovement.js";
import { Canvas2DRenderer, getTerrainCullVerticalBounds, getTerrainCullVerticalBoundsInto, intersectsViewportRect, getPlayerBuildingOcclusion, getRenderEntityDepth, isExteriorInFrontOfBuilding } from "./render/Canvas2DRenderer.js?v=terrain-wear-hide-fix-1";
import { createEngineLabScene, getTileCornerHeights, getVisibleBuildingWallCornerPosts } from "./scene/createEngineLabScene.js?v=terrain-wear-hide-fix-1";
import { SpriteCache } from "./engine/spriteCache.js";
import { AssetPipeline } from "./engine/AssetPipeline.js";
import { moveWithSliding } from "./engine/physics.js";
import { TerrainChunkCache } from "./render/TerrainChunkCache.js";
import { LightingLayer, getDaylightState, collectSceneLights, normalizeTimeOfDay } from "./render/LightingSystem.js";
import { FLOOR_HEIGHT_PX } from "./math/isometric.js";
import { getAnimalFacingVector, getAnimalSightAssessment, getPlayerConcealment, getPlayerNoiseIntensity, getWindVector } from "./systems/AnimalPerceptionSystem.js?v=terrain-wear-hide-fix-1";
import { FixedStepClock } from "./core/FixedStepClock.js";
import { EventBus } from "./core/EventBus.js";
import { MeleeCombatSystem } from "./systems/MeleeCombatSystem.js";
import { GameLoop } from "./core/GameLoop.js";
import {
  updatePlayerVerticalTraversal, updateBuildingXRay, toggleBuildingDoor,
  canCloseBuildingDoor, getFloorTile, getBuildingEdgeProperties, getVisualFloorLevel
} from "./world/building/MultiFloorBuilding.js";

const canvas = document.querySelector("#lab");
const stats = document.querySelector("#stats");
const debugButton = document.querySelector("#debug-toggle");
const followButton = document.querySelector("#follow-toggle");
const timeModeButton = document.querySelector("#time-mode");
const copyReportButton=document.querySelector("#copy-report");
const copyStatus=document.querySelector("#copy-status");
const panel=document.querySelector("#panel");
const panelHideButton=document.querySelector("#panel-hide");
const panelToggleButton=document.querySelector("#panel-toggle");
const moveStick=document.querySelector("#move-stick");
const moveKnob=document.querySelector("#move-knob");
const crouchButton=document.querySelector("#crouch-toggle");
const sprintButton=document.querySelector("#sprint-toggle");
const attackButton=document.querySelector("#attack-button");
const toolButton=document.querySelector("#tool-toggle");
const throwButton=document.querySelector("#throw-button");
const noiseDecoys=[],activeNoiseDecoys=[];
let throwCooldown=0,decoySequence=0,concealmentScanTimer=0;
let terrainWearTestRoute=null;
let crouchEnabled=false;
let sprintToggleEnabled=false;
let sprintKeyDown=false;
const renderer = new Canvas2DRenderer(canvas);
const spriteCache = new SpriteCache();
const assetPipeline = new AssetPipeline();
assetPipeline.mountSpriteCache(spriteCache);
renderer.setSpriteCache(spriteCache);
renderer.setAssetPipeline(assetPipeline);
const scene = createEngineLabScene();
const meleeCombat = new MeleeCombatSystem();
const terrainCache = new TerrainChunkCache(scene,{tileWidth:renderer.tileWidth,tileHeight:renderer.tileHeight,elevationStep:renderer.elevationStep,lazy:true,maxEntries:24});
const lightingLayer = new LightingLayer({ scale: 0.25 });
const camera = new Camera2D({
  x: 0, y: (scene.island.width + scene.island.height) * 6,
  zoom: 0.82, minZoom: 0.5, maxZoom: 2,
  tileWidth: renderer.tileWidth, tileHeight: renderer.tileHeight,
  elevationStep: renderer.elevationStep,
  bounds: { minX: -4, minY: -4, maxX: scene.island.width + 4, maxY: scene.island.height + 4 }
});

const TIME_PRESETS = [
  { id: "day", label: "Deň", hours: 13.5 },
  { id: "dusk", label: "Súmrak", hours: 18.75 },
  { id: "night", label: "Noc", hours: 23.25 },
  { id: "dawn", label: "Úsvit", hours: 6.25 },
  { id: "auto", label: "Auto cyklus", hours: null }
];
let timePresetIndex = 0;
let worldTimeHours = TIME_PRESETS[0].hours;
let lastLightingInfo = { phase: "day", activeLights: 0, ambientAlpha: 0 };

let dirty = true;
// Wolf is rendered as an articulated Canvas2D vector rig; no flat image asset is loaded.
let debugEnabled = false;
let showAnimalSenses = true;
let lastAnimalInspectorUpdate = 0;
let animalTestWind = null;
let animalTestMode = null;
const WEATHER_PRESETS=[
  {id:"clear",label:"JASNO",rain:0,fog:0},
  {id:"rain",label:"DAŽĎ",rain:1,fog:0},
  {id:"fog",label:"HMLA",rain:0,fog:1}
];
let weatherIndex=0,weatherElapsed=0;
const getWeather=()=>WEATHER_PRESETS[weatherIndex];
let contextTargetCache=null;
let contextScanTimer=0;
const actionButton = document.querySelector("#action-button");
const hint = document.querySelector("#hint");
let followEnabled = false;
let buildingTestScenario = "inside";
let fps = 0;
let fpsLastFrameTime = 0;
let lastRenderTimestamp = 0;
let stepsThisFrame = 0;
let updateStartMs = 0;
const fixedStepClock = new FixedStepClock({ stepSeconds: 1 / 60, maxFrameSeconds: 0.25, maxStepsPerFrame: 5 });
const eventBus = new EventBus();
let lastDrawMs = 0;
let lastUpdateMs = 0;
let renderScale = 1.5;
let inputX = 0, inputY = 0;
scene.player.baseSpeed=scene.player.speed;
scene.player.crouchBlend=0;
scene.player.sprintBlend=0;
scene.player.animationTime=0;
scene.player.equippedItem="axe";
scene.player.inventory={wood:0,berries:0};
scene.player.attackProgress=0;
const collisionCandidates = [];
const meleeTargetsScratch = [];
const trailAgentsScratch = [];
const visibleChunks = [];
const floorQueue = [];
const exteriorFrontQueue = [];
const roofQueue = [];
const visibleBounds = {}, cullBounds = {}, screenPoint = {}, centerWorld = {}, pointerWorld = {};
const sortRenderables = (a,b)=>a.sortDepth-b.sortDepth;
const sortByEntityDepth = (a,b)=>getRenderEntityDepth(a,scene.player)-getRenderEntityDepth(b,scene.player)||((a.pivotWorldX??a.x)-(b.pivotWorldX??b.x));
let visibleTileCount = 0;
let visibleEntityCount = 0;
let visibleChunkCount = 0;
const pointers = new Map();
let pinchDistance = 0;
let previousPinchCenter = null;
let lastPointer = null;


function getCurrentBuildingOcclusion() {
  return getPlayerBuildingOcclusion(scene.building,scene.player,{tileWidth:renderer.tileWidth,tileHeight:renderer.tileHeight,elevationStep:renderer.elevationStep});
}

function getElevationAtWorld(wx, wy) {
  return scene.island.getTile(Math.round(wx), Math.round(wy))?.elevation ?? 0;
}

function drawPlayerFlashlightOverlay(nightFactor){
  const player=scene.player;
  if(player.equippedItem!=="flashlight"||nightFactor<.12)return;
  const facing=getAnimalFacingVector(player);
  const center=camera.worldToScreen(player.x,player.y,{elevation:getElevationAtWorld(player.x,player.y),floorLevel:player.floorLevel??0});
  renderer.drawFlashlightBeam(center.x,center.y,facing.x,facing.y,7,.08+nightFactor*.12);
}
function drawPlayerNoiseOverlay(){
  const player=scene.player;
  const intensity=getPlayerNoiseIntensity(player);
  if(intensity<=.001)return;
  const radius=(player.senses?.hearingRange??10)*intensity;
  if(radius<=.05)return;
  const center=camera.worldToScreen(player.x,player.y,{elevation:getElevationAtWorld(player.x,player.y),floorLevel:player.floorLevel??0});
  renderer.drawNoiseRadius(center.x,center.y,radius);
}

function drawAnimalSensesOverlay(agent) {
  if (!showAnimalSenses || !agent?.senses) return;
  const ctx = renderer.context;
  const floor = agent.floorLevel ?? 0;
  const elevation = getElevationAtWorld(agent.x, agent.y);
  const center = camera.worldToScreen(agent.x, agent.y, { elevation, floorLevel: floor });
  const facing = getAnimalFacingVector(agent);
  const halfAngle = agent.senses.visionHalfAngle ?? Math.PI * .31;
  const baseAngle = Math.atan2(facing.y, facing.x);
  const range = agent.senses.visionRange ?? 9;
  const color = agent.species === "wolf" ? "255,95,85" : "245,210,105";
  const point = {};
  ctx.save();
  ctx.lineWidth = Math.max(1, camera.zoom * 1.1);
  ctx.fillStyle = `rgba(${color},.12)`;
  ctx.strokeStyle = `rgba(${color},.48)`;
  ctx.beginPath();
  ctx.moveTo(center.x, center.y);
  for (let i = 0; i <= 20; i++) {
    const angle = baseAngle - halfAngle + (halfAngle * 2 * i / 20);
    const wx = agent.x + Math.cos(angle) * range;
    const wy = agent.y + Math.sin(angle) * range;
    camera.worldToScreenInto(point, wx, wy, getElevationAtWorld(wx, wy), floor);
    ctx.lineTo(point.x, point.y);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Hearing radius (maximum range); wall attenuation is shown in the live readout.
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const angle = Math.PI * 2 * i / 32;
    const wx = agent.x + Math.cos(angle) * (agent.senses.hearingRange ?? 10);
    const wy = agent.y + Math.sin(angle) * (agent.senses.hearingRange ?? 10);
    camera.worldToScreenInto(point, wx, wy, getElevationAtWorld(wx, wy), floor);
    if (i === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "rgba(100,205,245,.55)";
  ctx.stroke();
  ctx.setLineDash([]);

  // Wind direction indicates the scent plume direction; its length is the configured smell range.
  const wind = agent.perception?.wind ?? agent.animalPerception?.wind;
  if (wind && Math.hypot(wind.x, wind.y) > 1e-6) {
    const endX = agent.x + wind.x * (agent.senses.smellRange ?? 13) * wind.strength;
    const endY = agent.y + wind.y * (agent.senses.smellRange ?? 13) * wind.strength;
    const end = camera.worldToScreen(endX, endY, { elevation: getElevationAtWorld(endX, endY), floorLevel: floor });
    ctx.strokeStyle = "rgba(130,235,170,.8)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(end.x, end.y); ctx.stroke();
    const angle = Math.atan2(end.y-center.y, end.x-center.x);
    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(end.x-Math.cos(angle-.45)*7, end.y-Math.sin(angle-.45)*7);
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(end.x-Math.cos(angle+.45)*7, end.y-Math.sin(angle+.45)*7);
    ctx.stroke();
  }
  const target=agent.animalSightTarget, assessment=agent.animalSightAssessment;
  if(target&&(target.floorLevel??0)===floor&&assessment){
    const targetPoint=camera.worldToScreen(target.x,target.y,{elevation:getElevationAtWorld(target.x,target.y),floorLevel:floor});
    const rayColor=assessment.visible?"rgba(80,245,145,.98)":assessment.reason==="blocked"?"rgba(255,125,65,.98)":assessment.reason==="outside-cone"?"rgba(250,215,85,.95)":"rgba(185,195,205,.72)";
    ctx.setLineDash(assessment.visible?[]:[5,4]);ctx.strokeStyle=rayColor;ctx.lineWidth=Math.max(1.5,camera.zoom*1.5);
    ctx.beginPath();ctx.moveTo(center.x,center.y);ctx.lineTo(targetPoint.x,targetPoint.y);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=rayColor;ctx.beginPath();ctx.arc(targetPoint.x,targetPoint.y,4.2,0,Math.PI*2);ctx.fill();
    if(assessment.blocker){
      const blocker=assessment.blocker;
      const bx=blocker.gx+(blocker.direction==="E"?1:blocker.direction==="W"?0:.5);
      const by=blocker.gy+(blocker.direction==="S"?1:blocker.direction==="N"?0:.5);
      const marker=camera.worldToScreen(bx,by,{elevation:getElevationAtWorld(bx,by),floorLevel:floor});
      ctx.strokeStyle="rgba(255,80,55,1)";ctx.fillStyle="rgba(255,65,45,.22)";ctx.lineWidth=2.5;
      ctx.beginPath();ctx.arc(marker.x,marker.y,7,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(marker.x-5,marker.y-5);ctx.lineTo(marker.x+5,marker.y+5);ctx.moveTo(marker.x+5,marker.y-5);ctx.lineTo(marker.x-5,marker.y+5);ctx.stroke();
    }
  }
  ctx.restore();
}

function updateAnimalInspector(timestamp) {
  if(timestamp-lastAnimalInspectorUpdate<250)return;
  lastAnimalInspectorUpdate=timestamp;
  const panel=document.querySelector("#animal-inspector");
  if(!panel)return;
  const animals=scene.aiAgents.map(item=>item.agent).filter(agent=>agent.animalProfile);
  if(!animals.length){
    const windLine = animalTestWind
      ? "TEST ČUCHU: " + animalTestMode + " · vietor " + animalTestWind.x.toFixed(2) + ", " + animalTestWind.y.toFixed(2)
      : "";
    panel.textContent = [windLine, "Zatiaľ bez zvierat. Použi test čuchu alebo spawnni vlka a jeleňa."].filter(Boolean).join("\n\n");
    return;
  }
  panel.textContent=animals.map(agent=>{
    const isWolf=agent.species==="wolf",name=isWolf?"🐺 Vlk":"🦌 Jeleň",p=agent.animalPerception;
    const channels=p?[p.sight?"ZRAK":null,p.hearing?"SLUCH":null,p.smell?"ČUCH":null].filter(Boolean).join(" + ")||"nič":"žiadny zachytený podnet";
    const target=p?(p.targetSpecies==="deer"?"jeleň":"vlk"):"—";
    const player=agent.perception?[agent.perception.sight?"hráč: zrak":null,agent.perception.hearing?"hráč: sluch":null,agent.perception.smell?"hráč: čuch":null].filter(Boolean).join(", "):"";
    const reaction=agent.reactionTimer>0?`reakcia za ${agent.reactionTimer.toFixed(2)} s`:"bez čakania";
    const sight=agent.animalSightAssessment;
    const sightReason=sight?.reason==="visible"?"VIDÍ CIEĽ":sight?.reason==="blocked"?"NEVIDÍ · PREKÁŽKA":sight?.reason==="outside-cone"?"NEVIDÍ · MIMO ZORNÉHO KUŽEĽA":sight?.reason==="out-of-range"?"NEVIDÍ · PRÍLIŠ ĎALEKO":sight?.reason==="different-floor"?"NEVIDÍ · INÉ PODLAŽIE":sight?.reason==="invalid-target"?"NEVIDÍ · NEPLATNÝ CIEĽ":"—";
    const blocker=sight?.blocker;
    const blockerLine=blocker?`Blokuje: ${blocker.label??blocker.type} · ${blocker.direction} · [${blocker.gx}, ${blocker.gy}]`:"";
    const sightLine=sight?`Zrak: ${sightReason} · ${sight.distance.toFixed(1)}/${sight.range} · ${sight.inCone?"v kuželi":"mimo kužeľa"} · ${sight.lineOfSight?"dráha voľná":sight.reason}`:"Zrak: bez zvieracieho cieľa";
    const track=agent.animalTrackDebug;
    const trackLine=isWolf?(track?.found
      ? `Stopa: NÁJDENÁ · ${track.distance.toFixed(1)} m · vek ${track.age.toFixed(1)} s · ďalšie: ${track.remainingMarks}`
      : "Stopa: nič v dosahu / vietor ju neprináša"):"";
    const routeLine=isWolf&&agent.state==="track"
      ? `Stopovanie: trasa ${track?.pathFound===null?"čaká":track?.pathFound?"nájdená":"BLOKOVANÁ"} · uzly ${track?.pathNodes??0} · krok ${track?.pathIndex??0} · cieľ ${track?.targetDistance==null?"—":track.targetDistance.toFixed(1)+" m"} · zaseknutie ${(track?.stuckTimer??0).toFixed(1)} s`
      : "";
    return [`${name} · ${agent.state.toUpperCase()}`,`Zachytil: ${target} / ${channels}`,sightLine,blockerLine,trackLine,routeLine,`Hráč: ${player||"nezachytený"}`,`Dosah Z/S/Č: ${agent.senses.visionRange}/${agent.senses.hearingRange}/${agent.senses.smellRange} · ${reaction}`].filter(Boolean).join("\n");
  }).join("\n\n");
  if (animalTestWind) {
    panel.textContent = "TEST ČUCHU: " + animalTestMode + " · vietor " +
      animalTestWind.x.toFixed(2) + ", " + animalTestWind.y.toFixed(2) + "\n\n" + panel.textContent;
  }
}
function buildDiagnosticReport(){
  const center=camera.screenToWorldInto(centerWorld,window.innerWidth/2,window.innerHeight/2);
  let pointerTile="not available";
  if(lastPointer){const picked=camera.pickWorldAt(lastPointer.x,lastPointer.y,getElevationAtWorld);pointerTile="["+Math.round(picked.x)+", "+Math.round(picked.y)+"]"}
  const playerTile=scene.island.getTile(scene.player.x,scene.player.y);
  const memory=performance.memory?{usedJSHeapMB:(performance.memory.usedJSHeapSize/1048576).toFixed(1),totalJSHeapMB:(performance.memory.totalJSHeapSize/1048576).toFixed(1),heapLimitMB:(performance.memory.jsHeapSizeLimit/1048576).toFixed(1)}:"not exposed by this browser";
  const report={
    reportType:"ARCHIPELAGO_ENGINE_LAB_DIAGNOSTICS",
    capturedAt:new Date().toISOString(),
    build:{page:location.href,commit:"see current GitHub main commit",userAgent:navigator.userAgent,platform:navigator.platform??"unknown",language:navigator.language},
    device:{viewportCSS:{width:window.innerWidth,height:window.innerHeight},screen:{width:screen.width,height:screen.height,orientation:screen.orientation?.type??"unknown"},devicePixelRatio:window.devicePixelRatio??1,renderScale,canvasBacking:{width:canvas.width,height:canvas.height},touchPoints:navigator.maxTouchPoints??0,hardwareConcurrency:navigator.hardwareConcurrency??"unknown",deviceMemoryGB:navigator.deviceMemory??"not exposed",online:navigator.onLine,memory},
    performance:{fps:fps?Number(fps.toFixed(1)):null,updateMs:Number(lastUpdateMs.toFixed(3)),renderMs:Number(lastDrawMs.toFixed(3)),totalMeasuredMs:Number((lastUpdateMs+lastDrawMs).toFixed(3)),drawCalls:renderer.lastDrawCount,visibleEntities:visibleEntityCount,totalEntities:scene.renderables.length,spatialGridEntities:scene.spatialGrid.count,visibleTiles:visibleTileCount,visibleChunks:visibleChunkCount},
    camera:{zoom:Number(camera.zoom.toFixed(4)),worldCenter:[Number(center.x.toFixed(3)),Number(center.y.toFixed(3))],followEnabled,activePointers:pointers.size,lastPointer:lastPointer?{x:Number(lastPointer.x.toFixed(1)),y:Number(lastPointer.y.toFixed(1))}:null,pointerTile,debugOverlay:debugEnabled},
    player:{x:Number(scene.player.x.toFixed(3)),y:Number(scene.player.y.toFixed(3)),velocity:[Number(scene.player.velocityX.toFixed(3)),Number(scene.player.velocityY.toFixed(3))],terrain:scene.player.terrain,tileMaterial:playerTile?.material??"outside map",biome:scene.island.getSurfaceInfo(scene.player.x,scene.player.y)?.biome??"unknown",elevation:Number((scene.player.elevation??0).toFixed(3)),playerFloorLevel:scene.player.floorLevel,playerWZ:Number(scene.player.wz.toFixed(2)),onStairs:scene.player.onStairs,stairProgress:Number(scene.player.stairProgress.toFixed(3)),facing:scene.player.facingDirection,facingIndex:scene.player.facingIndex,facingFrame:scene.player.facingFrame,facingMirror:scene.player.facingMirror},
    building:{testScenario:buildingTestScenario,behindBuilding:getCurrentBuildingOcclusion().occluded,behindOccludedPieceCount:getCurrentBuildingOcclusion().occludedPieceIds.size,visible:scene.buildingVisible,buildingPiecesCount:scene.building.pieces.length,activeRoomId:scene.building.activeRoomId??null,isInside:scene.building.playerInside,visibleFloors:scene.building.visibleFloors,hiddenUpperFloors:scene.building.hiddenUpperFloors,fadedWallsCount:scene.building.fadedWallsCount,roofCulledCount:scene.building.roofCulledCount,behindCulledPieces:scene.building.behindCulledPieces??0,behindBuildingOccluded:scene.building.behindBuildingOccluded??false,behindOccludedPieceCount:scene.building.behindOccludedPieceCount??0,roomCount:[0,1,2].reduce((sum,floor)=>sum+(scene.building.roomsByFloor.get(floor)?.length??0),0),floorCutouts:scene.building.stairs.map(stair=>({stairId:stair.stairId,openingFloor:stair.floorCutout.floorLevel,gx:stair.floorCutout.gx,gy:stair.floorCutout.gy,shape:"single-isometric-diamond-tile",center:{x:stair.floorCutout.x,y:stair.floorCutout.y},geometry:{x:stair.floorCutout.x,y:stair.floorCutout.y,width:stair.floorCutout.width,length:stair.floorCutout.length,direction:stair.floorCutout.direction}})),floorCacheCanvas:{width:scene.buildingFloorCache.width,height:scene.buildingFloorCache.height},floorCacheSurfaces:scene.buildingFloorCache.surfaces,doorsOpen:scene.building.doors.filter(door=>door.isOpen).length,terrainChunkCacheCount:terrainCache.count,updateMs:Number(lastUpdateMs.toFixed(3)),renderMs:Number(lastDrawMs.toFixed(3)),drawCalls:renderer.lastDrawCount},
    lighting:{preset:TIME_PRESETS[timePresetIndex].id,hours:Number(worldTimeHours.toFixed(2)),phase:lastLightingInfo.phase,activeLights:lastLightingInfo.activeLights,ambientAlpha:lastLightingInfo.ambientAlpha},
    assets:{registered:assetPipeline.size,missing:assetPipeline.getMissingAssets(),failed:assetPipeline.getFailedAssets()},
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

let lastEmittedFloor = scene.player.floorLevel;
let lastEmittedRoom = scene.building.activeRoomId;

function isBuildingFading() {
  return scene.building.pieces.some(piece =>
    Math.abs(piece.currentAlpha - piece.targetAlpha) > 0.004 ||
    Math.abs(piece.darkenAlpha - piece.targetDarkenAlpha) > 0.004
  );
}

function shouldKeepAnimating() {
  const player=scene.player;
  const locomotionTransition=Math.abs((player.crouchBlend??0)-(crouchEnabled?1:0))>.01||
    Math.abs((player.sprintBlend??0)-((sprintToggleEnabled||sprintKeyDown)&&!crouchEnabled&&Math.hypot(inputX,inputY)>.05?1:0))>.01;
  return followEnabled || pointers.size > 0 || scene.stressEnabled || scene.player.bleeding || scene.player.interactionTimer>0 || scene.player.stamina<scene.player.maxStamina ||
    scene.aiAgents.length > 0 || (scene.trailSystem?.tracks.length ?? 0) > 0 || noiseDecoys.length > 0 ||
    TIME_PRESETS[timePresetIndex].hours === null || weatherIndex!==0 ||
    inputX !== 0 || inputY !== 0 || locomotionTransition || meleeCombat.active || isBuildingFading();
}

function requestDraw() {
  dirty = true;
  if (!document.hidden) gameLoop.start();
}

function updateLocomotionButtons(){
  const sprintRequested=sprintToggleEnabled||sprintKeyDown;
  const sprintEffective=sprintRequested&&!crouchEnabled;
  crouchButton.setAttribute("aria-pressed",String(crouchEnabled));
  crouchButton.textContent=crouchEnabled?"CROUCH · ON":"CROUCH";
  sprintButton.setAttribute("aria-pressed",String(sprintEffective));
  sprintButton.textContent=crouchEnabled?"SPRINT · VSTAŇ":sprintEffective?"SPRINT · ON":"SPRINT";
  sprintButton.title=crouchEnabled?"Šprint sa aktivuje po postavení.":"Podrž Shift alebo ťukni pre prepnutie šprintu.";
  attackButton.textContent=meleeCombat.active?"SWING…":scene.player.equippedItem==="bandage"?"USE BANDAGE":"ATTACK";
  if(toolButton){toolButton.textContent="TOOL";toolButton.title="V ruke: "+(scene.player.equippedItem??"none");}
  if(throwButton){throwButton.disabled=throwCooldown>0;throwButton.textContent=throwCooldown>0?"KAMEŇ · "+throwCooldown.toFixed(1)+"s":"HODIŤ KAMEŇ";}
  attackButton.setAttribute("aria-pressed",String(meleeCombat.active));
}
function updateButtons() {
  updateLocomotionButtons();
  debugButton.setAttribute("aria-pressed", String(debugEnabled));
  debugButton.textContent = debugEnabled ? "Debug overlay: ON" : "Debug overlay: OFF";
  followButton.setAttribute("aria-pressed", String(followEnabled));
  followButton.textContent = followEnabled ? "Sledovať hráča: ON" : "Sledovať hráča: OFF";
  if (timeModeButton) {
    const preset = TIME_PRESETS[timePresetIndex];
    timeModeButton.setAttribute("aria-pressed", String(preset.hours !== 13.5));
    timeModeButton.textContent = "Doba: " + preset.label;
  }
}

function getNearestDoor() {
  let nearest=null,best=Infinity;
  for(const door of scene.building.doors){
    if(door.floorLevel!==scene.player.floorLevel)continue;
    const x=door.gx+(door.orientation==="E"?1:door.orientation==="W"?0:.5);
    const y=door.gy+(door.orientation==="S"?1:door.orientation==="N"?0:.5);
    const distance=Math.hypot(x-scene.player.x,y-scene.player.y);
    if(distance<best){best=distance;nearest=door;}
  }
  return nearest?{door:nearest,distance:best}:null;
}
function getNearestResourceObject(){
  let nearest=null,best=2.2;
  const types=new Set(["tree","palm","pine","bush","driftwood","campfire"]);
  for(const entity of scene.renderables){
    if(!types.has(entity.type)||(entity.floorLevel??0)!==(scene.player.floorLevel??0))continue;
    const distance=Math.hypot(entity.x-scene.player.x,entity.y-scene.player.y);
    if(distance<best){best=distance;nearest=entity;}
  }
  return nearest?{entity:nearest,distance:best}:null;
}
function getNearestContextTarget(force=false){
  if(!force&&contextScanTimer>0)return contextTargetCache;
  contextScanTimer=.12;
  const door=getNearestDoor(),object=getNearestResourceObject();
  const doorValid=door&&door.distance<=2.7;
  const objectValid=Boolean(object);
  contextTargetCache=doorValid&&(!objectValid||door.distance<=object.distance)?{kind:"door",...door}:objectValid?{kind:"object",...object}:null;
  return contextTargetCache;
}
function updateContextAction(){
  if(!actionButton)return;
  const target=getNearestContextTarget();
  if(!target){
    actionButton.hidden=true;actionButton.disabled=false;
    if(hint)hint.hidden=false;
    const status=document.querySelector("#door-status");if(status)status.textContent="Akcia: mimo dosahu";
    return;
  }
  if(target.kind==="door"){
    const blocked=target.door.isOpen&&!canCloseBuildingDoor(target.door,scene.player);
    actionButton.disabled=blocked||scene.player.interactionTimer>0;
    actionButton.textContent=blocked?"UVOĽNI PRIECHOD":target.door.isOpen?"ZAVRIEŤ DVERE":"OTVORIŤ DVERE";
    actionButton.setAttribute("aria-label",actionButton.textContent+" · "+(target.door.label??"dvere"));
    const status=document.querySelector("#door-status");
    if(status)status.textContent=(target.door.label??"Dvere")+" · "+(blocked?"priechod blokuješ":target.door.isOpen?"otvorené":"zatvorené");
  }else{
    const type=target.entity.type;
    const labels={tree:"SEKAŤ STROM",palm:"SEKAŤ PALMU",pine:"SEKAŤ BOROVICU",bush:"ZBIERAŤ BOBULE",driftwood:"ZOBRAŤ DREVO",campfire:"INTERAGOVAŤ S OHNISKOM"};
    const needsAxe=["tree","palm","pine"].includes(type)&&scene.player.equippedItem!=="axe";
    const noCampFuel=type==="campfire"&&(target.entity.fuel??0)<=0&&scene.player.inventory.wood<=0;
    actionButton.disabled=needsAxe||noCampFuel||scene.player.interactionTimer>0;
    actionButton.textContent=needsAxe?"POTREBUJEŠ SEKERU":noCampFuel?"CHÝBA DREVO":labels[type]??"INTERAGOVAŤ";
    actionButton.setAttribute("aria-label",actionButton.textContent);
    const status=document.querySelector("#door-status");
    if(status)status.textContent=type==="campfire"?"Ohnisko · "+((target.entity.isLit)?"horí":"zhasnuté"):"Okolie · "+type;
  }
  actionButton.hidden=false;
  if(hint)hint.hidden=true;
}
function removeWorldResource(entity){
  scene.spatialGrid.remove(entity);
  for(const list of [scene.renderables,scene.staticEntities]){
    const index=list.indexOf(entity);if(index>=0)list.splice(index,1);
  }
  const sourceIndex=scene.objects.findIndex(item=>item.type===entity.type&&Math.abs(item.x-entity.x)<.001&&Math.abs(item.y-entity.y)<.001);
  if(sourceIndex>=0)scene.objects.splice(sourceIndex,1);
}
function startPlayerInteraction(kind,entity){
  const player=scene.player;
  if(player.interactionTimer>0)return;
  player.pendingInteraction={kind,entity};
  player.interactionTimer=.52;
  player.interactionProgress=0;
  actionButton.disabled=true;
  document.querySelector("#scenario-status").textContent="Interakcia…";
  requestDraw();
}
function completePlayerInteraction(kind,entity){
  const player=scene.player,inventory=player.inventory;
  if(!scene.renderables.includes(entity))return;
  if(kind==="wood"){
    const amount=entity.type==="driftwood"?1:2;
    if(inventory.wood*1.25+inventory.berries*.25+amount*1.25>player.backpackCapacity){document.querySelector("#scenario-status").textContent="Batoh je plný.";return;}
    inventory.wood+=amount;
    removeWorldResource(entity);
    document.querySelector("#scenario-status").textContent="Drevo získané · "+inventory.wood+" ks.";
  }else if(kind==="berries"){
    if(inventory.wood*1.25+inventory.berries*.25+.5>player.backpackCapacity){document.querySelector("#scenario-status").textContent="Batoh je plný.";return;}
    inventory.berries+=2;removeWorldResource(entity);
    document.querySelector("#scenario-status").textContent="Bobule získané · "+inventory.berries+" ks.";
  }else if(kind==="campfire"){
    if(entity.isLit){entity.isLit=false;document.querySelector("#scenario-status").textContent="Ohnisko zhasnuté.";}else if(inventory.wood>0){
      inventory.wood--;entity.fuel=(entity.fuel??0)+60;entity.isLit=true;
      document.querySelector("#scenario-status").textContent="Priložil si drevo do ohniska · palivo 60 s.";
    }else if((entity.fuel??0)>0){
      entity.isLit=!entity.isLit;
      document.querySelector("#scenario-status").textContent=entity.isLit?"Ohnisko zapálené.":"Ohnisko zhasnuté.";
    }
  }
  contextScanTimer=0;contextTargetCache=null;
  requestDraw();
}
function performThrowDecoy(){
  const player=scene.player;
  if(throwCooldown>0||player.interactionTimer>0||player.onStairs)return;
  const facing=getAnimalFacingVector(player);
  let landing=null;
  for(let distance=4.2;distance>=2;distance-=.35){
    const x=player.x+facing.x*distance,y=player.y+facing.y*distance;
    const tile=scene.island.getTile(Math.floor(x),Math.floor(y));
    if(!tile||["water","shallow","deepWater"].includes(tile.material))continue;
    landing={x,y,elevation:tile.elevation};
    break;
  }
  if(!landing){
    document.querySelector("#scenario-status").textContent="Kameň sa nedá hodiť: pred hráčom nie je bezpečná pevnina.";
    requestDraw();return;
  }
  noiseDecoys.push({
    id:"rock-decoy-"+(++decoySequence),kind:"rock",x:landing.x,y:landing.y,
    startX:player.x,startY:player.y,floorLevel:player.floorLevel??0,
    elevation:landing.elevation,intensity:.95,flightElapsed:0,flightDuration:.38,
    active:false,expiresAt:Infinity
  });
  throwCooldown=5;
  document.querySelector("#scenario-status").textContent="Kameň odhodený · vlk môže ísť preveriť miesto dopadu.";
  updateLocomotionButtons();requestDraw();
}

function updatePlayerInteraction(dt){
  const player=scene.player;
  if(player.interactionTimer<=0||!player.pendingInteraction)return;
  player.interactionTimer=Math.max(0,player.interactionTimer-dt);
  player.interactionProgress=1-player.interactionTimer/.52;
  if(player.interactionTimer<=0){
    const pending=player.pendingInteraction;player.pendingInteraction=null;player.interactionProgress=0;
    completePlayerInteraction(pending.kind,pending.entity);
  }
}
function performContextAction(){
  if(scene.player.interactionTimer>0)return;
  const target=getNearestContextTarget(true);
  if(!target){updateContextAction();return;}
  if(target.kind==="door"){
    const door=target.door;
    if(door.isOpen&&!canCloseBuildingDoor(door,scene.player)){
      document.querySelector("#door-status").textContent="Zavrieť dvere nejde — stojíš v priechode.";
      updateContextAction();return;
    }
    toggleBuildingDoor(scene.building,door.id,!door.isOpen);
    const entity=scene.buildingEntities.find(item=>item.modelPiece===door);
    if(entity){entity.solid=door.blocksMovement;scene.spatialGrid.update(entity);}
    for(const item of scene.buildingEntities)item.roomId=item.modelPiece.roomId;
    eventBus.emit("building:doorToggled",{doorId:door.id,label:door.label,isOpen:door.isOpen,floorLevel:door.floorLevel});
    contextScanTimer=0;contextTargetCache=null;
    document.querySelector("#door-status").textContent=(door.label??"Dvere")+" · "+(door.isOpen?"otvorené":"zatvorené");
    requestDraw();updateContextAction();return;
  }
  const type=target.entity.type;
  if(["tree","palm","pine"].includes(type)){
    if(scene.player.equippedItem!=="axe"){updateContextAction();return;}
    startPlayerInteraction("wood",target.entity);
  }else if(type==="driftwood")startPlayerInteraction("wood",target.entity);
  else if(type==="bush")startPlayerInteraction("berries",target.entity);
  else if(type==="campfire")startPlayerInteraction("campfire",target.entity);
}
function updatePlayerVitals(dt,sprinting){
  const player=scene.player;
  if(sprinting){player.stamina=Math.max(0,player.stamina-25*dt);player.staminaRegenDelay=.7;}
  else{
    player.staminaRegenDelay=Math.max(0,player.staminaRegenDelay-dt);
    if(player.staminaRegenDelay<=0)player.stamina=Math.min(player.maxStamina,player.stamina+(inputX||inputY?9:16)*dt);
  }
  if(player.stamina<=.01)player.exhausted=true;
  else if(player.stamina>=28)player.exhausted=false;
  if(player.bleeding){
    player.bleedTimer=Math.max(0,player.bleedTimer-dt);
    player.health=Math.max(0,player.health-1.15*dt);
    if(player.bleedTimer<=0)player.bleeding=false;
  }
  player.hitFlashTimer=Math.max(0,(player.hitFlashTimer??0)-dt);
}
function updateWolfAttacks(dt){
  const player=scene.player;
  for(const item of scene.aiAgents){
    const wolf=item.agent;
    if(wolf.species!=="wolf"||wolf.isDead)continue;
    wolf.attackCooldown=Math.max(0,(wolf.attackCooldown??0)-dt);
    wolf.attackPoseTimer=Math.max(0,(wolf.attackPoseTimer??0)-dt);
    if(wolf.state!=="chase"||(wolf.floorLevel??0)!==(player.floorLevel??0))continue;
    const distance=Math.hypot(wolf.x-player.x,wolf.y-player.y);
    if(distance>1.15||wolf.attackCooldown>0)continue;
    if(!getAnimalSightAssessment(wolf,player,{building:scene.building}).lineOfSight)continue;
    player.health=Math.max(0,player.health-13);
    player.bleeding=true;player.bleedTimer=7;
    player.hitFlashTimer=.24;
    wolf.attackCooldown=1.45;wolf.attackPoseTimer=.28;
    document.querySelector("#scenario-status").textContent="Vlk ťa uhryzol · krvácanie aktívne. Použi obväz.";
    requestDraw();
  }
}

function updateBuildingVisibilityState(stepSeconds) {
  scene.activeRoomId = scene.building.activeRoomId;
  scene.isInsideBuilding = scene.building.playerInside;
  const occlusion=getCurrentBuildingOcclusion();
  updateBuildingXRay(scene.building,scene.player,stepSeconds,scene.isInsideBuilding,{behindBuilding:occlusion.occluded,occludedPieceIds:occlusion.occludedPieceIds});
  if (scene.player.floorLevel !== lastEmittedFloor) {
    const previousFloor = lastEmittedFloor;
    lastEmittedFloor = scene.player.floorLevel;
    eventBus.emit("player:floorChanged", { from: previousFloor, to: lastEmittedFloor });
  }
  if (scene.activeRoomId !== lastEmittedRoom) {
    const previousRoom = lastEmittedRoom;
    lastEmittedRoom = scene.activeRoomId;
    eventBus.emit("building:roomChanged", { from: previousRoom, to: lastEmittedRoom, floorLevel: scene.player.floorLevel });
  }
  // Directional line of sight is disabled; room and wall presentation uses X-ray only.
}


function getNearestAttackWolf(maxDistance=3.8){
  let nearest=null,best=maxDistance;
  for(const item of scene.aiAgents){
    const agent=item.agent;
    if(agent.species!=="wolf"||agent.isDead||(agent.floorLevel??0)!==(scene.player.floorLevel??0))continue;
    const distance=Math.hypot(agent.x-scene.player.x,agent.y-scene.player.y);
    if(distance<best){best=distance;nearest=agent}
  }
  return nearest;
}
function startPlayerAttack(){
  const player=scene.player;
  const target=getNearestAttackWolf();
  if(target)player.updateFacing(target.x-player.x,target.y-player.y);
  if(player.equippedItem==="bandage"){
    if(player.bleeding||player.health<player.maxHealth){player.health=Math.min(player.maxHealth,player.health+18);player.bleeding=false;player.bleedTimer=0;player.equippedItem="none";updateLocomotionButtons();document.querySelector("#scenario-status").textContent="Obväz použitý · krvácanie zastavené.";requestDraw();}
    return;
  }
  if(!meleeCombat.start(player))return;
  crouchEnabled=false;
  updateLocomotionButtons();
  requestDraw();
}
function updatePlayerCombat(stepSeconds){
  meleeTargetsScratch.length=0;
  for(const item of scene.aiAgents)meleeTargetsScratch.push(item.agent);
  const hits=meleeCombat.update(stepSeconds,scene.player,meleeTargetsScratch);
  for(const hit of hits){
    const target=hit.target;
    if(hit.killed&&!target.collisionRemoved){
      scene.spatialGrid.remove(target);
      target.solid=false;
      target.collisionRemoved=true;
    }
    const status=document.querySelector("#scenario-status");
    status.textContent=hit.killed
      ? "Vlk porazený · 0/"+target.maxHealth+" HP · môžeš ho znovu spawnúť."
      : "Zásah vlka · -"+hit.damage+" HP · zostáva "+hit.remaining+"/"+target.maxHealth+" HP.";
    requestDraw();
  }
  if(!meleeCombat.active&&attackButton.getAttribute("aria-pressed")==="true")updateLocomotionButtons();
}

function updateSimulation(stepSeconds) {
  const player=scene.player;
  weatherElapsed+=stepSeconds;
  const weather=getWeather();
  const wind=animalTestWind??getWindVector(weatherElapsed,scene.island.seed??1847);
  const sprintRequested=sprintToggleEnabled||sprintKeyDown;
  const movementX=player.interactionTimer>0?0:inputX,movementY=player.interactionTimer>0?0:inputY;
  const hasMoveIntent=Math.hypot(movementX,movementY)>.05;
  const sprinting=sprintRequested&&!crouchEnabled&&hasMoveIntent;
  const sprintAllowed=!player.exhausted&&player.stamina>0.5;
  const sprintingNow=sprinting&&sprintAllowed;
  player.speed=player.baseSpeed*(crouchEnabled ? 0.48 : sprintingNow ? 1.65 : player.exhausted ? .72 : 1);
  player.isCrouching=crouchEnabled;
  player.isSprinting=sprintingNow;
  player.animationTime=(player.animationTime??0)+stepSeconds;
  const blendRate=1-Math.exp(-stepSeconds*12);
  player.crouchBlend=(player.crouchBlend??0)+((crouchEnabled?1:0)-(player.crouchBlend??0))*blendRate;
  player.sprintBlend=(player.sprintBlend??0)+((sprintingNow?1:0)-(player.sprintBlend??0))*blendRate;
  updatePlayerVitals(stepSeconds,sprintingNow);
  const previousPlayer = {
    x: player.x, y: player.y,
    floorLevel: player.floorLevel, wz: player.wz
  };
  // Update even on release so velocity/moving state cannot remain stale.
  if(scene.player.onStairs) {
    const stair=scene.building.stairs.find(item=>item.stairId===scene.player.stairId);
    if(stair) {
      const directions={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
      const [dx,dy]=directions[stair.stairGeometry.direction];
      scene.player.updateOnStairs(movementX,movementY,stepSeconds,-dx,-dy,scene.island,scene.spatialGrid,collisionCandidates);
    } else {
      scene.player.update(movementX,movementY,stepSeconds,scene.island,scene.spatialGrid,collisionCandidates);
    }
  } else {
    scene.player.update(movementX,movementY,stepSeconds,scene.island,scene.spatialGrid,collisionCandidates);
  }
  updatePlayerVerticalTraversal(scene.player, scene.building, stepSeconds);
  const onSafeStairLanding=Boolean(scene.player.stairLandingId&&
    scene.player.stairLandingFloor===scene.player.floorLevel);
  if (scene.player.floorLevel > 0 && !scene.player.onStairs && !onSafeStairLanding &&
      !getFloorTile(scene.building, scene.player.floorLevel, Math.floor(scene.player.x), Math.floor(scene.player.y))) {
    scene.player.x = previousPlayer.x;
    scene.player.y = previousPlayer.y;
    scene.player.floorLevel = previousPlayer.floorLevel;
    scene.player.wz = previousPlayer.wz;
    scene.player.velocityX = 0;
    scene.player.velocityY = 0;
    updatePlayerVerticalTraversal(scene.player, scene.building, 0);
  }

  updatePlayerCombat(stepSeconds);
  updateBuildingVisibilityState(stepSeconds);
  throwCooldown=Math.max(0,throwCooldown-stepSeconds);
  if(throwButton){throwButton.disabled=throwCooldown>0;throwButton.textContent=throwCooldown>0?"KAMEŇ · "+throwCooldown.toFixed(1)+"s":"HODIŤ KAMEŇ";}
  for(const decoy of noiseDecoys){
    if(!decoy.active){
      decoy.flightElapsed=Math.min(decoy.flightDuration,decoy.flightElapsed+stepSeconds);
      if(decoy.flightElapsed>=decoy.flightDuration){decoy.active=true;decoy.expiresAt=weatherElapsed+5;decoy.impactTime=weatherElapsed;}
    }
  }
  for(let i=noiseDecoys.length-1;i>=0;i--)if(noiseDecoys[i].active&&noiseDecoys[i].expiresAt<=weatherElapsed)noiseDecoys.splice(i,1);
  concealmentScanTimer-=stepSeconds;
  if(concealmentScanTimer<=0){
    scene.player.concealment=getPlayerConcealment(scene.player,scene.objects);
    let nearestBush=null,nearestBushDistance=Infinity;
    for(const object of scene.objects){
      if(object.type!=="bush"||(object.floorLevel??0)!==(scene.player.floorLevel??0))continue;
      const distance=Math.hypot(object.x-scene.player.x,object.y-scene.player.y);
      const hideRadius=1.2+Math.max(0,object.scale??1)*.42;
      if(distance<hideRadius&&distance<nearestBushDistance){nearestBush=object;nearestBushDistance=distance;}
    }
    scene.player.hideBush=nearestBush;
    scene.player.coverAlpha=nearestBush?(scene.player.isCrouching?0.36:scene.player.isSprinting?0.86:0.62):1;
    concealmentScanTimer=.1;
  }
  activeNoiseDecoys.length=0;
  for(const decoy of noiseDecoys)if(decoy.active)activeNoiseDecoys.push(decoy);
  scene.aiSystem?.update(stepSeconds, {
    island: scene.island, building: scene.building, spatialGrid: scene.spatialGrid,
    player: animalTestWind ? null : scene.player, trailSystem: scene.trailSystem,
    wind, weather, objects: scene.objects, noiseEvents: activeNoiseDecoys
  });
  updateWolfAttacks(stepSeconds);
  updatePlayerInteraction(stepSeconds);
  contextScanTimer=Math.max(0,contextScanTimer-stepSeconds);
  updateContextAction();
  trailAgentsScratch.length=0;
  trailAgentsScratch.push(scene.player);
  for(const item of scene.aiAgents)trailAgentsScratch.push(item.agent);
  for(const entity of scene.renderables)if(entity.type==="campfire"&&entity.isLit){entity.fuel=Math.max(0,(entity.fuel??0)-stepSeconds);entity.animationTime=(entity.animationTime??0)+stepSeconds;if(entity.fuel<=0)entity.isLit=false;}
  scene.player.trackStrength=crouchEnabled ? .2 : sprintingNow ? .95 : .82;
  scene.player.trackLifetimeSeconds=crouchEnabled ? 5 : 18;
  scene.player.trackStepDistance=crouchEnabled ? .52 : sprintingNow ? .82 : .68;
  scene.player.scentStrength=scene.player.bleeding ? 1 : crouchEnabled ? .55 : 1;
  scene.trailSystem?.update(stepSeconds,trailAgentsScratch,{rainIntensity:weather.rain});
  scene.terrainWearSystem?.update(stepSeconds,scene.player,scene.island);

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

  if (TIME_PRESETS[timePresetIndex].hours === null) {
    worldTimeHours = normalizeTimeOfDay(worldTimeHours + stepSeconds * 0.25);
  }

  if (scene.stressEnabled || inputX || inputY) scene.renderables.sort(sortRenderables);
}

function drawTerrainWearTestRoute(){
  if(!terrainWearTestRoute)return;
  const start=camera.worldToScreen(terrainWearTestRoute.start.x,terrainWearTestRoute.start.y);
  const end=camera.worldToScreen(terrainWearTestRoute.end.x,terrainWearTestRoute.end.y);
  const ctx=renderer.context;ctx.save();
  ctx.setLineDash([8,6]);ctx.lineWidth=3;ctx.strokeStyle="rgba(244,214,105,.9)";
  ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.setLineDash([]);
  for(const [point,label] of [[start,"ŠTART"],[end,"CIEĽ"]]){
    ctx.fillStyle="rgba(20,36,28,.9)";ctx.strokeStyle="rgba(255,230,142,.98)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(point.x,point.y,10,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle="#fff4c4";ctx.font="bold 11px sans-serif";ctx.textAlign="center";ctx.fillText(label,point.x,point.y-15);
  }
  ctx.restore();
}
function renderFrame() {
  if (!dirty && !shouldKeepAnimating()) {
    lastRenderTimestamp = 0;
    stepsThisFrame = 0;
    gameLoop.stop();
    return;
  }

  const timestamp = performance.now();
  const frameDeltaSeconds = lastRenderTimestamp
    ? Math.max(0, (timestamp - lastRenderTimestamp) / 1000)
    : 0;
  lastRenderTimestamp = timestamp;

  // A render can be requested before the first fixed step (or after a UI/lifecycle
  // change). Synchronize derived room/X-ray targets without advancing simulation.
  if (stepsThisFrame === 0) {
    updatePlayerVerticalTraversal(scene.player, scene.building);
    updateBuildingVisibilityState(0);
    lastUpdateMs = 0;
  } else {
    lastUpdateMs = timestamp - updateStartMs;
  }
  stepsThisFrame = 0;

  const visualFloor = getVisualFloorLevel(scene.player);
  const playerDraw = scene.playerRenderable;
  playerDraw.x = scene.player.x;
  playerDraw.y = scene.player.y;
  playerDraw.pivotWorldX = scene.player.x;
  playerDraw.pivotWorldY = scene.player.y;
  playerDraw.sortDepth = scene.player.x + scene.player.y + visualFloor * 0.001;
  playerDraw.elevation = scene.player.elevation;
  playerDraw.floorLevel = visualFloor;
  playerDraw.wz = scene.player.wz;

  for (const entity of scene.buildingEntities) {
    const piece = entity.modelPiece;
    if (!piece) continue;
    entity.roomId = piece.roomId;
    entity.solid = Boolean(piece.blocksMovement) || (piece.type === "furniture" && piece.collision);
  }

  if (followEnabled) {
    camera.updateFollow(scene.player, frameDeltaSeconds, { smoothing: 8, lookAhead: 0.4 });
  }
  draw(timestamp);

  if (!shouldKeepAnimating() || document.hidden) {
    lastRenderTimestamp = 0;
    gameLoop.stop();
  }
}

const gameLoop = new GameLoop({
  clock: fixedStepClock,
  update(stepSeconds) {
    if (stepsThisFrame === 0) updateStartMs = performance.now();
    stepsThisFrame += 1;
    updateSimulation(stepSeconds);
  },
  render() {
    renderFrame();
  },
  requestFrame: (callback) => requestAnimationFrame(callback),
  cancelFrame: (id) => cancelAnimationFrame(id),
  onError(error) {
    console.error("Engine Lab loop error:", error);
  }
});

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(width, height, renderScale);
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
    const picked = camera.pickWorldAt(lastPointer.x, lastPointer.y, getElevationAtWorld);
    const tileX = Math.round(picked.x);
    const tileY = Math.round(picked.y);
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
  assetPipeline.nextFrame();
  const daylight = getDaylightState(worldTimeHours);
  renderer.setSunShadow({
    offsetX: daylight.shadowOffsetX,
    offsetY: daylight.shadowOffsetY,
    alpha: daylight.shadowAlpha
  });
  renderer.setZoom(camera.zoom);
  const weather=getWeather(),wind=animalTestWind??getWindVector(weatherElapsed,scene.island.seed??1847);
  renderer.setEnvironment({weather,wind,time:weatherElapsed});
  renderer.clear(width, height);
  const bounds = camera.getVisibleWorldBoundsInto(visibleBounds,2);
  visibleTileCount = 0;
  visibleEntityCount = 0;
  visibleChunkCount = 0;

  const chunks=scene.island.chunks.getVisibleInto(visibleChunks,bounds,0);
  chunks.sort((a,b)=>a.x+a.y-b.x-b.y);
  visibleChunkCount=chunks.length;
  for(const chunk of chunks)terrainCache.draw(renderer.context,camera,chunk);
  terrainCache.pruneOutside(chunks,3);
  for(const item of scene.renderTiles){
    const wear=scene.terrainWearSystem?.getWearAt(item.tileX,item.tileY)??0;
    if(wear>.008&&item.tileX>=bounds.minX-1&&item.tileX<=bounds.maxX+1&&item.tileY>=bounds.minY-1&&item.tileY<=bounds.maxY+1){
      const point=camera.worldToScreenInto(screenPoint,item.tileX,item.tileY,item.tile.elevation);
      if(intersectsViewportRect(point.x,point.y,renderer.tileWidth*camera.zoom/2,renderer.tileHeight*camera.zoom/2,width,height))
        renderer.drawTerrainWear(point.x,point.y,wear,item.tile.material);
    }
  }
  drawTerrainWearTestRoute();
  for(const item of scene.renderTiles){
    if(item.tile.material!=="shallow"&&item.tile.material!=="wetSand")continue;
    if(item.tileX<bounds.minX-1||item.tileX>bounds.maxX+1||item.tileY<bounds.minY-1||item.tileY>bounds.maxY+1)continue;
    const point=camera.worldToScreenInto(screenPoint,item.tileX,item.tileY,item.tile.elevation);
    if(intersectsViewportRect(point.x,point.y,renderer.tileWidth*camera.zoom/2,renderer.tileHeight*camera.zoom/2,width,height))renderer.drawShoreline(point.x,point.y,item.tile.material,timestamp/1000);
    visibleTileCount++;
  }

  const activeVisualFloor = getVisualFloorLevel(scene.player);
  function drawFloorEntity(entity,renderFloor) {
    if((entity.floorLevel??0)!==renderFloor) return;
    if(entity.type==="stairwell-collider") return;
    if(entity.pivotWorldX<bounds.minX-1||entity.pivotWorldX>bounds.maxX+1||
      entity.pivotWorldY<bounds.minY-1||entity.pivotWorldY>bounds.maxY+1) return;
    const screen=entity.type==="player"
      ? camera.worldToScreenWZInto(screenPoint,entity.pivotWorldX,entity.pivotWorldY,entity.elevation,scene.player.wz)
      : camera.worldToScreenInto(screenPoint,entity.pivotWorldX,entity.pivotWorldY,entity.elevation,
          entity.type==="room-roof"?(entity.floorLevel??2)+1:(entity.floorLevel??0));
    const piece=entity.modelPiece;
    if(piece&&scene.isInsideBuilding&&piece.floorLevel>activeVisualFloor) return;
    if(piece&&piece.currentAlpha<=.005) return;
    const visualPad=["tree","palm","pine","rock","boulder","bush","fern","reeds","driftwood","flowers","pebble","shell","grass-tuft","root","shelter","workbench","chest","campfire","collector","drying-rack","raft"].includes(entity.type)?64*(entity.scale??1)*camera.zoom:20*camera.zoom;
    if(!intersectsViewportRect(screen.x,screen.y,visualPad,visualPad,width,height)) return;
    if(piece) renderer.context.save();
    if(piece) renderer.context.globalAlpha=piece.currentAlpha*(1-piece.darkenAlpha);
    if(entity.type==="room-floor") renderer.drawRoomFloor(screen.x,screen.y);
    else if(entity.type==="room-roof") renderer.drawRoomRoof(screen.x,screen.y);
    else if(entity.type==="room-wall") renderer.drawRoomWall(screen.x,screen.y,({n:"north",e:"east",s:"south",w:"west"})[entity.side]??entity.side,piece?piece.currentAlpha*(1-piece.darkenAlpha):1,entity.windowed,piece?.cutaway??false,getVisibleBuildingWallCornerPosts(piece?.cornerPosts??null,scene.isInsideBuilding),!scene.isInsideBuilding);
    else if(entity.type==="room-furniture") renderer.drawRoomFurniture(screen.x,screen.y,entity.furniture);
    else if(entity.type==="room-door") renderer.drawRoomDoor(screen.x,screen.y,({n:"north",e:"east",s:"south",w:"west"})[entity.side]??entity.side,piece?.isOpen??false,piece?.cutaway??false,!scene.isInsideBuilding);
    else if(entity.type==="room-stairs") { const stairGeometry=piece?.stairGeometry; if(piece?.isLanding) renderer.drawRoomStairOpening(screen.x,screen.y,stairGeometry?.direction??entity.orientation,stairGeometry?.length??piece?.length??2,entity.floorLevel??1); else renderer.drawRoomStairs(screen.x,screen.y,stairGeometry?.direction??entity.orientation,piece?.indicatorDirection??"up",stairGeometry?.length??piece?.length??2); }
    else if(entity.type==="room-railing") {
      const edge=getBuildingEdgeProperties(scene.building,entity.gx,entity.gy,entity.floorLevel,entity.orientation);
      if(!edge.type) renderer.drawRoomRailing(screen.x,screen.y,entity.side,piece?.cutaway??false);
    }
    else if(entity.type==="room-light") renderer.drawRoomLight(screen.x,screen.y,piece?.radius??3,piece?.intensity??.5);
    if(piece) renderer.context.restore();
    else if(entity.type==="tree") renderer.drawTree(screen.x,screen.y,entity.scale);
    else if(entity.type==="palm") renderer.drawPalm(screen.x,screen.y,entity.scale);
    else if(entity.type==="pine") renderer.drawPine(screen.x,screen.y,entity.scale);
    else if(entity.type==="bush") renderer.drawBush(screen.x,screen.y,entity.scale);
    else if(entity.type==="fern") renderer.drawFern(screen.x,screen.y,entity.scale);
    else if(entity.type==="reeds") renderer.drawReeds(screen.x,screen.y,entity.scale);
    else if(entity.type==="driftwood") renderer.drawDriftwood(screen.x,screen.y,entity.scale);
    else if(entity.type==="flowers") renderer.drawFlowers(screen.x,screen.y,entity.scale);
    else if(entity.type==="rock") renderer.drawRock(screen.x,screen.y,entity.scale);
    else if(entity.type==="boulder") renderer.drawBoulder(screen.x,screen.y,entity.scale);
    else if(entity.type==="pebble") renderer.drawPebble(screen.x,screen.y,entity.scale);
    else if(entity.type==="shell") renderer.drawShell(screen.x,screen.y,entity.scale);
    else if(entity.type==="grass-tuft") renderer.drawGrassTuft(screen.x,screen.y,entity.scale);
    else if(entity.type==="root") renderer.drawRoots(screen.x,screen.y,entity.scale);
    else if(entity.type==="test-entity") renderer.drawTestEntity(screen.x,screen.y,entity.phase);
    else if(entity.entityType==="ai-agent") renderer.drawAiAgent(screen.x,screen.y,entity);
    else if(["shelter","workbench","chest","campfire","collector","drying-rack","raft"].includes(entity.type)) {
      const dims={shelter:[112,92],workbench:[64,48],chest:[48,38],campfire:[52,42],collector:[62,66],"drying-rack":[70,58],raft:[96,66]}[entity.type];
      renderer.drawBuilding(entity.type,screen.x,screen.y,entity.scale,...dims);
      if(entity.type==="campfire"&&entity.isLit)renderer.drawCampfireFlame(screen.x,screen.y,entity.animationTime??0);
    } else if(entity.type==="wall") renderer.drawWall(screen.x,screen.y);
    else if(entity.type==="player") {
      const player=scene.player;
      const state=meleeCombat.active?"ATTACK":player.interactionTimer>0?"INTERACT":player.isCrouching?"CROUCH":player.isSprinting?"RUN":player.moving?"WALK":"IDLE";
      renderer.drawPlayer(screen.x,screen.y,player.terrain,player.rippleTime,player.facingIndex,{
        time:player.animationTime??0,
        speed:Math.hypot(player.velocityX??0,player.velocityY??0),
        moving:player.moving,
        state,
        attackProgress:meleeCombat.active?(player.attackProgress??0):(player.interactionProgress??0),
        equipped:player.equippedItem??"axe",
        hasBackpack:true,
        healthRatio:player.health/Math.max(1,player.maxHealth),
        bleeding:player.bleeding,
        staminaRatio:player.stamina/Math.max(1,player.maxStamina),
        exhausted:player.exhausted,
        backpackLoadRatio:Math.min(1,(player.inventory.wood*1.25+player.inventory.berries*.25)/player.backpackCapacity),
        alpha:player.coverAlpha??1
      });
    }
    visibleEntityCount++;
  }
  const buildingBounds = scene.buildingVisible ? scene.building.bounds : null;
  const deferPlayerToExteriorFront = !scene.isInsideBuilding &&
    activeVisualFloor === 0 &&
    isExteriorInFrontOfBuilding(scene.playerRenderable, buildingBounds);
  exteriorFrontQueue.length = 0;
  roofQueue.length = 0;

  for(let renderFloor=0;renderFloor<=2;renderFloor++) {
    // Indoor floor slicing is categorical: never draw a partial upper level.
    if(scene.isInsideBuilding&&renderFloor>activeVisualFloor) continue;
    // 1. Complete floor surface for this level.
    renderer.lastDrawCount+=scene.buildingFloorCache.draw(renderer.context,camera,renderFloor);
    // Perception overlays show the actual configured sight/hearing/smell ranges.
    for (const item of scene.aiAgents) {
      const animal = item.agent;
      if ((animal.floorLevel ?? 0) === renderFloor) drawAnimalSensesOverlay(animal);
    }
    if((scene.player.floorLevel??0)===renderFloor){drawPlayerNoiseOverlay();drawPlayerFlashlightOverlay(daylight.nightFactor);}
    for(const decoy of noiseDecoys){
      if((decoy.floorLevel??0)!==renderFloor)continue;
      const progress=decoy.active?1:Math.max(0,Math.min(1,decoy.flightElapsed/decoy.flightDuration));
      const x=decoy.startX+(decoy.x-decoy.startX)*progress;
      const y=decoy.startY+(decoy.y-decoy.startY)*progress;
      const arc=Math.sin(progress*Math.PI)*(decoy.active?0:18);
      const point=camera.worldToScreenInto(screenPoint,x,y,decoy.elevation,renderFloor);
      if(decoy.active)renderer.drawNoiseRadius(point.x,point.y,2.1+.18*Math.sin(weatherElapsed*5));
      renderer.drawPebble(point.x,point.y-arc*camera.zoom,.46);
    }
    // Animal tracks are ground decals: draw them after terrain/floor and before entities.
    // This keeps prints visible while allowing trees, rocks and animals to overlap them naturally.
    if (!scene.isInsideBuilding || renderFloor === activeVisualFloor) {
      for (const mark of scene.trailSystem?.tracks ?? []) {
        if ((mark.floorLevel ?? 0) !== renderFloor) continue;
        const alpha = scene.trailSystem.getAlpha(mark);
        if (alpha <= 0.025) continue;
        const elevation = getElevationAtWorld(mark.x, mark.y);
        const point = camera.worldToScreenInto(screenPoint, mark.x, mark.y, elevation, renderFloor);
        const pad = 9 * camera.zoom;
        if (!intersectsViewportRect(point.x, point.y, pad, pad, width, height)) continue;
        renderer.drawAnimalTrack(point.x, point.y, mark, alpha);
      }
    }
    // 2. Collect all entities on this floor and sort by true isometric edge/pivot depth
    //    (Project Zomboid style: NW walls -> room contents/player -> SE walls).
    floorQueue.length = 0;
    for(const entity of scene.renderables) {
      if((entity.floorLevel??0)!==renderFloor) continue;
      if(entity.type==="room-roof") {
        if(!(scene.isInsideBuilding&&activeVisualFloor===2&&entity.roomId===scene.activeRoomId)) {
          roofQueue.push(entity);
        }
        continue;
      }
      if(entity.type==="player") {
        if(deferPlayerToExteriorFront) exteriorFrontQueue.push(entity);
        else floorQueue.push(entity);
        continue;
      }
      if(renderFloor===0 && isExteriorInFrontOfBuilding(entity, buildingBounds)) {
        exteriorFrontQueue.push(entity);
        continue;
      }
      floorQueue.push(entity);
    }
    floorQueue.sort(sortByEntityDepth);
    for(const entity of floorQueue) drawFloorEntity(entity,renderFloor);
  }
  if(roofQueue.length>0) {
    roofQueue.sort((a,b)=>((a.pivotWorldX??0)+(a.pivotWorldY??0))-((b.pivotWorldX??0)+(b.pivotWorldY??0)));
    for(const roofEntity of roofQueue) drawFloorEntity(roofEntity,roofEntity.floorLevel??2);
  }
  if(exteriorFrontQueue.length>0) {
    exteriorFrontQueue.sort(sortByEntityDepth);
    for(const entity of exteriorFrontQueue) drawFloorEntity(entity,0);
  }
  // The lower leaf skirt is a true foreground layer: it overlaps the player
  // only while the survivor is physically inside a bush, making the hiding
  // action readable instead of relying on an invisible stealth modifier.
  const hideBush=scene.player.hideBush;
  if(hideBush&&(scene.player.floorLevel??0)===activeVisualFloor){
    const bushPoint=camera.worldToScreenInto(screenPoint,hideBush.x,hideBush.y,hideBush.elevation,scene.player.floorLevel??0);
    renderer.drawBushForeground(bushPoint.x,bushPoint.y,hideBush.scale??1);
  }

  const sceneLights = collectSceneLights(scene, timestamp / 1000, {
    visualFloorLevel: activeVisualFloor,
    includePlayerAura: true,
    nightFactor: daylight.nightFactor
  });
  const activeLights = lightingLayer.render(renderer.context, camera, width, height, daylight, sceneLights);
  renderer.drawWeatherOverlay(width,height,timestamp/1000,weather,wind);
  lastLightingInfo = { phase: daylight.phase, activeLights, ambientAlpha: daylight.ambientAlpha };
  updateAnimalInspector(timestamp);

  if (debugEnabled) { drawDebugOverlay(width,height,bounds); drawSpatialGridOverlay(); }
  const center = camera.screenToWorldInto(centerWorld,window.innerWidth/2,window.innerHeight/2);
  let pointerTile = "—";
  if (lastPointer) {
    const picked = camera.pickWorldAt(lastPointer.x, lastPointer.y, getElevationAtWorld);
    pointerTile = "[" + Math.round(picked.x) + ", " + Math.round(picked.y) + "]";
  }
  const isAnimating = followEnabled || pointers.size > 0 || scene.stressEnabled || scene.aiAgents.length > 0 || TIME_PRESETS[timePresetIndex].hours === null || inputX !== 0 || inputY !== 0;
  if (isAnimating && fpsLastFrameTime > 0) {
    const frameDelta = Math.max(1, timestamp - fpsLastFrameTime);
    const instantaneousFps = 1000 / frameDelta;
    fps = fps ? fps * 0.8 + instantaneousFps * 0.2 : instantaneousFps;
  }
  fpsLastFrameTime = isAnimating ? timestamp : 0;
  lastDrawMs = performance.now() - drawStarted;
  stats.textContent = [
    "FPS: " + (fps ? fps.toFixed(0) : "—") + " · Update: " + lastUpdateMs.toFixed(2) + " ms · Render: " + lastDrawMs.toFixed(2) + " ms",
    "Draw ops: " + renderer.lastDrawCount + " (Canvas draw calls) · Entity: " + visibleEntityCount + "/" + scene.renderables.length + " · Grid: " + scene.spatialGrid.count + " · Scale: " + renderScale.toFixed(1) + "×",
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
  const movement=screenToWorldMovement(screenX,screenY);
  inputX=movement.x;
  inputY=movement.y;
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
window.addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();
  if(e.code==="Space"&&!e.repeat){e.preventDefault();startPlayerAttack();return}
  if(k==="shift"){
    if(!e.repeat){sprintKeyDown=true;crouchEnabled=false;updateLocomotionButtons();requestDraw()}
    return;
  }
  if(k==="c"&&!e.repeat){crouchEnabled=!crouchEnabled;updateLocomotionButtons();requestDraw();return}
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){
    movementKeys.add(k);updateKeyboardMovement();
  }
});
window.addEventListener("keyup",e=>{
  const k=e.key.toLowerCase();
  if(k==="shift"){sprintKeyDown=false;updateLocomotionButtons();requestDraw();return}
  if(movementKeys.delete(k))updateKeyboardMovement();
});
window.addEventListener("blur",()=>{
  sprintKeyDown=false;movementKeys.clear();updateKeyboardMovement();updateLocomotionButtons();
});
crouchButton.addEventListener("click",()=>{
  crouchEnabled=!crouchEnabled;
  updateLocomotionButtons();
  requestDraw();
});
sprintButton.addEventListener("click",()=>{
  sprintToggleEnabled=!sprintToggleEnabled;
  if(sprintToggleEnabled)crouchEnabled=false;
  updateLocomotionButtons();
  requestDraw();
});
attackButton.addEventListener("click",startPlayerAttack);
throwButton?.addEventListener("click",performThrowDecoy);
toolButton.addEventListener("click",()=>{
  const tools=["axe","flashlight","knife","bandage","none"];
  const index=tools.indexOf(scene.player.equippedItem??"axe");
  scene.player.equippedItem=tools[(index+1)%tools.length];
  updateLocomotionButtons();requestDraw();
});
window.addEventListener("keydown",event=>{
  if(event.code==="KeyE"&&!event.repeat){event.preventDefault();performContextAction();}
  if(event.code==="KeyQ"&&!event.repeat){event.preventDefault();toolButton.click();}
  if(event.code==="KeyG"&&!event.repeat){event.preventDefault();performThrowDecoy();}
});
function setBuildingTestScenario(scenario) {
  const bounds=scene.building.bounds;
  const positions={
    inside:{x:bounds.minX+3.5,y:bounds.minY+5.5,label:"Vnútri miestnosti",side:"inside"},
    outside:{x:bounds.minX+4.5,y:bounds.maxY+1.5,label:"Pred budovou",side:"south"},
    behind:{x:bounds.minX+5.5,y:bounds.minY-1.5,label:"Za budovou",side:"north"}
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
  scene.player.x=chosen.x;scene.player.y=chosen.y;contextScanTimer=0;contextTargetCache=null;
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
  lastRenderTimestamp=0;
  requestDraw();
}

function teleportToFloor(floorLevel) {
  if (floorLevel !== 1 && floorLevel !== 2) return;
  const building = scene.building;
  const preferred = floorLevel === 1
    ? { x: building.x + 3.5, y: building.y + 4.5 }
    : { x: building.x + 3.5, y: building.y + 4.5 };
  const candidates = building.floors.filter(tile =>
    tile.floorLevel === floorLevel &&
    tile.roomId !== null &&
    !building.furniture.some(piece => piece.collision && piece.floorLevel === floorLevel &&
      piece.gx === tile.gx && piece.gy === tile.gy)
  );
  candidates.sort((a, b) =>
    Math.hypot(a.gx + 0.5 - preferred.x, a.gy + 0.5 - preferred.y) -
    Math.hypot(b.gx + 0.5 - preferred.x, b.gy + 0.5 - preferred.y)
  );
  const landing = candidates[0];
  if (!landing) {
    document.querySelector("#scenario-status").textContent = "Teleport sa nepodaril: bezpečné miesto sa nenašlo.";
    return;
  }

  stopMove();
  scene.player.x = landing.gx + 0.5;contextScanTimer=0;contextTargetCache=null;
  scene.player.y = landing.gy + 0.5;
  scene.player.velocityX = 0;
  scene.player.velocityY = 0;
  scene.player.floorLevel = floorLevel;
  scene.player.wz = floorLevel * FLOOR_HEIGHT_PX;
  scene.player.elevation = landing.terrainElevation ?? building.terrainElevation ?? 0;
  updatePlayerVerticalTraversal(scene.player, building);
  scene.player.onStairs = false;
  scene.playerRenderable.x = scene.player.x;
  scene.playerRenderable.y = scene.player.y;
  scene.playerRenderable.pivotWorldX = scene.player.x;
  scene.playerRenderable.pivotWorldY = scene.player.y;
  scene.playerRenderable.floorLevel = floorLevel;
  scene.playerRenderable.wz = scene.player.wz;
  scene.playerRenderable.elevation = scene.player.elevation;
  scene.playerRenderable.sortDepth = scene.player.x + scene.player.y;
  scene.renderables.sort(sortRenderables);

  updateBuildingVisibilityState(0);
  followEnabled = true;
  camera.updateFollow(scene.player, 0.5, { smoothing: 30, lookAhead: 0 });
  updateButtons();
  document.querySelector("#scenario-status").textContent =
    "Teleport: " + (floorLevel + 1) + ". podlažie · dlaždica [" + landing.gx + ", " + landing.gy + "]";
  for (const id of ["teleport-floor-1", "teleport-floor-2"]) {
    document.querySelector("#" + id).setAttribute("aria-pressed", String(
      id === "teleport-floor-" + floorLevel
    ));
  }
  lastRenderTimestamp = 0;
  fixedStepClock.reset();
  requestDraw();
}

document.querySelector("#teleport-floor-1").addEventListener("click", () => teleportToFloor(1));
document.querySelector("#teleport-floor-2").addEventListener("click", () => teleportToFloor(2));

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
document.querySelector("#spawn-ai-scout").addEventListener("click",()=>{const agent=scene.spawnAiAgent({type:"scout",x:scene.player.x+2.5,y:scene.player.y+1,floorLevel:scene.player.floorLevel,state:"patrol"});document.querySelector("#scenario-status").textContent=agent?`AI Vyzvedač vytvorený na pozícii ${agent.x.toFixed(1)}, ${agent.y.toFixed(1)}.`:"Nenašlo sa voľné miesto pre AI Vyzvedača.";requestDraw()});
document.querySelector("#spawn-ai-guard").addEventListener("click",()=>{const agent=scene.spawnAiAgent({type:"guard",x:scene.player.x-2.5,y:scene.player.y-1,floorLevel:scene.player.floorLevel,state:"chase"});document.querySelector("#scenario-status").textContent=agent?`AI Strážnik vytvorený na pozícii ${agent.x.toFixed(1)}, ${agent.y.toFixed(1)}.`:"Nenašlo sa voľné miesto pre AI Strážnika.";requestDraw()});
document.querySelector("#weather-toggle").addEventListener("click",event=>{
  weatherIndex=(weatherIndex+1)%WEATHER_PRESETS.length;
  const weather=getWeather();
  event.currentTarget.textContent="POČASIE: "+weather.label;
  event.currentTarget.setAttribute("aria-pressed",String(weather.id!=="clear"));
  document.querySelector("#scenario-status").textContent=weather.id==="rain"
    ?"Dážď zmýva stopy rýchlejšie a skracuje dosah čuchu aj sluchu."
    :weather.id==="fog"?"Hmla skracuje dohľad zvierat a zahaľuje ostrov."
    :"Jasné počasie · vietor jemne kýva vegetáciou.";
  requestDraw();
});
document.querySelector("#animal-senses-toggle").addEventListener("click",event=>{
  showAnimalSenses=!showAnimalSenses;
  event.currentTarget.setAttribute("aria-pressed",String(showAnimalSenses));
  event.currentTarget.textContent=showAnimalSenses?"Zmysly: ZAPNUTÉ":"Zmysly: VYPNUTÉ";
  requestDraw();
});
function startAnimalSmellTest(mode) {
  scene.clearAiAgents();
  meleeCombat.reset(scene.player);
  scene.trailSystem?.clear();
  const building = scene.building;
  const row = building.y + building.size * 0.5 + 0.5;
  const deer = scene.spawnAiAgent({
    type: "deer", species: "deer", animalProfile: "shy",
    x: building.x - 1.6, y: row, floorLevel: 0, state: "patrol"
  });
  const wolf = scene.spawnAiAgent({
    type: "wolf", species: "wolf", animalProfile: "threat",
    x: building.x + building.size + 1.6, y: row, floorLevel: 0, state: "patrol"
  });
  const status = document.querySelector("#scenario-status");
  if (!deer || !wolf || deer.x >= building.x || wolf.x <= building.x + building.size) {
    scene.clearAiAgents();
    scene.trailSystem?.clear();
    animalTestWind = null;
    animalTestMode = null;
    status.textContent = "Test čuchu sa nepodarilo pripraviť: nenašli sa dve bezpečné miesta po opačných stranách budovy.";
    requestDraw();
    return;
  }

  const dx = wolf.x - deer.x, dy = wolf.y - deer.y;
  const distance = Math.hypot(dx, dy) || 1;
  const direction = { x: dx / distance, y: dy / distance };
  const downwind = mode === "downwind";
  animalTestWind = {
    x: direction.x * (downwind ? 1 : -1),
    y: direction.y * (downwind ? 1 : -1),
    strength: 1
  };
  animalTestMode = downwind ? "PO VETRE" : "PROTI VETRU";

  wolf.facingX = -direction.x;
  wolf.facingY = -direction.y;
  wolf.senses.visionRange = 18;
  wolf.senses.visionHalfAngle = Math.PI * 0.49;
  wolf.senses.hearingRange = 0;
  wolf.senses.smellRange = 13;
  wolf.speed = 1.35;
  deer.senses.visionRange = 0;
  deer.senses.hearingRange = 0;
  deer.senses.smellRange = 0;
  deer.speed = 0;
  const sightAssessment = getAnimalSightAssessment(wolf, deer, { building });
  if (distance > wolf.senses.smellRange || sightAssessment.reason !== "blocked") {
    scene.clearAiAgents();
    scene.trailSystem?.clear();
    animalTestWind = null;
    animalTestMode = null;
    status.textContent = "Test sa nedá spustiť: zvieratá nie sú v čuchovom dosahu alebo vila neblokuje zrak. Skús test znova.";
    requestDraw();
    return;
  }

  scene.player.velocityX = 0;
  scene.player.velocityY = 0;
  followEnabled = false;
  camera.setZoom(0.62);
  camera.updateFollow(
    { x: (deer.x + wolf.x) * 0.5, y: (deer.y + wolf.y) * 0.5 },
    0.5, { smoothing: 30, lookAhead: 0 }
  );
  updateButtons();
  status.textContent = downwind
    ? "Test čuchu: vlk je po vetre od jeleňa. Zrak blokuje vila; sleduj kanál ČUCH a stav vlka."
    : "Test čuchu: vietor fúka od vlka k jeleňovi. Vlk by jeleňa nemal zachytiť čuchom.";
  updateContextAction();
  requestDraw();
}

document.querySelector("#spawn-animal-threat").addEventListener("click",()=>{
  animalTestWind=null;animalTestMode=null;
  const agent=scene.spawnAiAgent({
    type:"wolf",species:"wolf",animalProfile:"threat",
    x:scene.player.x+1.5,y:scene.player.y+1.5,floorLevel:scene.player.floorLevel,
    state:"patrol",preferNearestSpawn:true
  });
  document.querySelector("#scenario-status").textContent=agent
    ?`🐺 Vlk vytvorený blízko hráča · [${agent.x.toFixed(1)}, ${agent.y.toFixed(1)}] · zrak, sluch a čuch aktívne.`
    :"Nenašlo sa voľné miesto pre vlka v okolí hráča.";
  requestDraw();
});
document.querySelector("#spawn-animal-shy").addEventListener("click",()=>{
  animalTestWind=null;animalTestMode=null;
  const agent=scene.spawnAiAgent({type:"deer",species:"deer",animalProfile:"shy",x:scene.player.x-5,y:scene.player.y+2,floorLevel:0,state:"patrol"});
  document.querySelector("#scenario-status").textContent=agent?"Plaché zviera (jeleň) spawnnuté · zrak, sluch a čuch aktívne.":"Nenašlo sa voľné miesto pre jeleňa.";
  requestDraw();
});
document.querySelector("#smell-test-downwind").addEventListener("click",()=>startAnimalSmellTest("downwind"));
document.querySelector("#smell-test-upwind").addEventListener("click",()=>startAnimalSmellTest("upwind"));
document.querySelector("#clear-ai").addEventListener("click",()=>{
  scene.clearAiAgents();scene.trailSystem?.clear();
  meleeCombat.reset(scene.player);
  animalTestWind=null;animalTestMode=null;
  document.querySelector("#scenario-status").textContent="Zvieratá a ich stopy vymazané.";
  updateContextAction();requestDraw();
});

function syncPreparedWeatherButton(){
  const button=document.querySelector("#weather-toggle");
  const weather=getWeather();
  button.textContent="POČASIE: "+weather.label;
  button.setAttribute("aria-pressed",String(weather.id!=="clear"));
}
function setPreparedWeather(index){
  weatherIndex=Math.max(0,Math.min(WEATHER_PRESETS.length-1,index));
  syncPreparedWeatherButton();
}
function resetPreparedScenario(){
  stopMove();
  scene.clearAiAgents();
  scene.trailSystem?.clear();
  noiseDecoys.length=0;
  activeNoiseDecoys.length=0;
  meleeCombat.reset(scene.player);
  animalTestWind=null;
  animalTestMode=null;
  terrainWearTestRoute=null;
  scene.terrainWearSystem?.resetTracking();
  setPreparedWeather(0);
  crouchEnabled=false;
  sprintToggleEnabled=false;
  sprintKeyDown=false;
  scene.player.isCrouching=false;
  scene.player.isSprinting=false;
  scene.player.concealment=0;
  scene.player.hideBush=null;
  scene.player.coverAlpha=1;
  scene.player.velocityX=0;
  scene.player.velocityY=0;
  throwCooldown=0;
  updateLocomotionButtons();
}
function isSafePreparedPosition(x,y,materials=null){
  const tile=scene.island.getTile(Math.floor(x),Math.floor(y));
  if(!tile||["water","shallow","deepWater"].includes(tile.material))return false;
  if(materials&&!materials.includes(tile.material))return false;
  const bounds=scene.building.bounds;
  if(x>bounds.minX-.1&&x<bounds.maxX+.1&&y>bounds.minY-.1&&y<bounds.maxY+.1)return false;
  scene.spatialGrid.queryNeighborhood(x,y,collisionCandidates,0);
  const playerRadius=scene.player.collisionRadius??.22;
  for(const obstacle of collisionCandidates){
    if(!obstacle?.solid||(obstacle.floorLevel??0)!==0)continue;
    if(obstacle.collisionShape==="box"){
      const halfW=(obstacle.collisionWidth??.8)/2;
      const halfH=(obstacle.collisionHeight??.8)/2;
      const nearX=Math.max(obstacle.x-halfW,Math.min(x,obstacle.x+halfW));
      const nearY=Math.max(obstacle.y-halfH,Math.min(y,obstacle.y+halfH));
      if((x-nearX)**2+(y-nearY)**2<playerRadius**2)return false;
    }else if(Math.hypot(x-obstacle.x,y-obstacle.y)<playerRadius+(obstacle.collisionRadius??.25))return false;
  }
  return true;
}
function findPreparedPosition(targetX,targetY,{materials=null,maxRadius=12}={}){
  for(let radius=0;radius<=maxRadius;radius++){
    for(let oy=-radius;oy<=radius;oy++){
      for(let ox=-radius;ox<=radius;ox++){
        if(Math.max(Math.abs(ox),Math.abs(oy))!==radius)continue;
        const x=Math.floor(targetX)+ox+.5,y=Math.floor(targetY)+oy+.5;
        if(isSafePreparedPosition(x,y,materials))return{x,y,tile:scene.island.getTile(Math.floor(x),Math.floor(y))};
      }
    }
  }
  return null;
}
function findPreparedTerrainRoute(targetX,targetY,length=8){
  const materials=["grass","forest","dirt"];
  const directions=[[1,0],[0,1],[-1,0],[0,-1]];
  for(let radius=0;radius<=14;radius++){
    for(let oy=-radius;oy<=radius;oy++){
      for(let ox=-radius;ox<=radius;ox++){
        if(Math.max(Math.abs(ox),Math.abs(oy))!==radius)continue;
        const startX=Math.floor(targetX)+ox+.5,startY=Math.floor(targetY)+oy+.5;
        if(!isSafePreparedPosition(startX,startY,materials))continue;
        for(const [dx,dy] of directions){
          const points=[];let valid=true;
          for(let step=0;step<=length;step++){
            const x=startX+dx*step,y=startY+dy*step;
            if(!isSafePreparedPosition(x,y,materials)){valid=false;break;}
            points.push({x,y});
          }
          if(valid)return{start:points[0],end:points[points.length-1],points};
        }
      }
    }
  }
  return null;
}
function placePlayerForPreparedScenario(targetX,targetY,{crouch=false,facingIndex=2,materials=null}={}){
  const chosen=findPreparedPosition(targetX,targetY,{materials});
  if(!chosen)return false;
  const player=scene.player;
  player.x=chosen.x;player.y=chosen.y;player.floorLevel=0;player.wz=0;
  player.elevation=chosen.tile.elevation;player.onStairs=false;
  player.velocityX=0;player.velocityY=0;player.facingIndex=facingIndex;
  player.isCrouching=crouch;player.isSprinting=false;
  crouchEnabled=crouch;sprintToggleEnabled=false;sprintKeyDown=false;
  player.crouchBlend=crouch?1:0;player.sprintBlend=0;
  const renderable=scene.playerRenderable;
  renderable.x=player.x;renderable.y=player.y;
  renderable.pivotWorldX=player.x;renderable.pivotWorldY=player.y;
  renderable.floorLevel=0;renderable.wz=0;renderable.elevation=player.elevation;
  renderable.sortDepth=player.x+player.y;
  scene.renderables.sort(sortRenderables);
  updatePlayerVerticalTraversal(player,scene.building,0);
  updateBuildingVisibilityState(0);
  player.concealment=getPlayerConcealment(player,scene.objects);
  let nearestBush=null,nearestBushDistance=Infinity;
  for(const object of scene.objects){
    if(object.type!=="bush"||(object.floorLevel??0)!==0)continue;
    const distance=Math.hypot(object.x-player.x,object.y-player.y);
    const hideRadius=1.2+Math.max(0,object.scale??1)*.42;
    if(distance<hideRadius&&distance<nearestBushDistance){nearestBush=object;nearestBushDistance=distance;}
  }
  player.hideBush=nearestBush;
  player.coverAlpha=nearestBush?(crouch ? 0.36 : 0.62):1;
  concealmentScanTimer=0;contextScanTimer=0;contextTargetCache=null;
  followEnabled=true;camera.setZoom(.76);
  camera.updateFollow(player,.5,{smoothing:30,lookAhead:0});
  updateButtons();fixedStepClock.reset();lastRenderTimestamp=0;
  return true;
}
function spawnPreparedWolf(x,y,{visionRange=10,hearingRange=0,smellRange=0}={}){
  const wolf=scene.spawnAiAgent({
    type:"wolf",species:"wolf",animalProfile:"threat",
    x,y,floorLevel:0,state:"patrol",preferNearestSpawn:true
  });
  if(!wolf)return null;
  Object.assign(wolf.senses,{
    visionRange,visionHalfAngle:Math.PI*.49,hearingRange,smellRange
  });
  wolf.speed=1.35;
  return wolf;
}
function finishPreparedScenario(message){
  document.querySelector("#scenario-status").textContent=message;
  updateContextAction();requestDraw();
}
function prepareBushHidingScenario(){
  resetPreparedScenario();
  const bushes=scene.objects.filter(object=>object.type==="bush"&&(object.floorLevel??0)===0);
  bushes.sort((a,b)=>Math.hypot(a.x-scene.player.x,a.y-scene.player.y)-Math.hypot(b.x-scene.player.x,b.y-scene.player.y));
  const bush=bushes.find(object=>isSafePreparedPosition(object.x,object.y));
  if(!bush){finishPreparedScenario("Test sa nedá pripraviť: na ostrove sa nenašiel bezpečný hustý krík.");return;}
  if(!placePlayerForPreparedScenario(bush.x,bush.y,{crouch:true,facingIndex:2})){
    finishPreparedScenario("Test sa nedá pripraviť: hráča sa nepodarilo umiestniť do kríka.");return;
  }
  const wolf=spawnPreparedWolf(bush.x+6,bush.y+.5,{visionRange:12,hearingRange:18,smellRange:0});
  if(!wolf||Math.hypot(wolf.x-scene.player.x,wolf.y-scene.player.y)<4.8){
    scene.clearAiAgents();
    finishPreparedScenario("Krík je pripravený, ale nenašlo sa vhodné miesto pre vlka. Skús tlačidlo znova.");return;
  }
  finishPreparedScenario("TEST 1/6 · Si prikrčený v kríku. Najprv zostaň skrytý a over, že ťa vlk nevidí. Potom z kríka hoď kameň: vlk má preveriť miesto dopadu. Nakoniec sa postav a over, že ťa dokáže zbadať.");
}
function preparePlayerTrackScenario(){
  resetPreparedScenario();
  if(!placePlayerForPreparedScenario(scene.player.x+8,scene.player.y+1,{facingIndex:2,materials:["grass","forest"]})){
    finishPreparedScenario("Test stôp sa nedá pripraviť: nenašla sa bezpečná trávnatá plocha.");return;
  }
  const wolf=spawnPreparedWolf(scene.player.x-5,scene.player.y,{visionRange:0,hearingRange:0,smellRange:16});
  if(!wolf||wolf.x>=scene.player.x-2){
    scene.clearAiAgents();
    finishPreparedScenario("Test stôp sa nedá pripraviť: nenašlo sa voľné miesto za hráčom.");return;
  }
  const dx=wolf.x-scene.player.x,dy=wolf.y-scene.player.y,distance=Math.hypot(dx,dy)||1;
  animalTestWind={x:dx/distance,y:dy/distance,strength:1};
  animalTestMode="SLEDOVANIE HRÁČSKYCH STÔP";
  finishPreparedScenario("TEST 2/6 · Vlk je za tebou a nevidí ani nepočuje ťa. Choď rovno 8–10 dlaždíc, potom zastav a sleduj, či nájde a sleduje tvoje odtlačky.");
}
function prepareRockDecoyScenario(){
  resetPreparedScenario();
  if(!placePlayerForPreparedScenario(scene.player.x+8,scene.player.y+1,{facingIndex:2,materials:["grass","forest"]})){
    finishPreparedScenario("Test kameňa sa nedá pripraviť: nenašla sa bezpečná trávnatá plocha.");return;
  }
  const wolf=spawnPreparedWolf(scene.player.x+6,scene.player.y,{visionRange:0,hearingRange:18,smellRange:0});
  if(!wolf||wolf.x<=scene.player.x+3.5){
    scene.clearAiAgents();
    finishPreparedScenario("Test kameňa sa nedá pripraviť: nenašlo sa vhodné miesto pred hráčom.");return;
  }
  throwCooldown=0;updateLocomotionButtons();
  finishPreparedScenario("TEST 3/6 · Vlk používa iba sluch. Zostaň stáť a stlač HODIŤ KAMEŇ. Sleduj, či vlk preverí miesto dopadu namiesto tvojej polohy.");
}
function prepareRainTracksScenario(){
  resetPreparedScenario();
  if(!placePlayerForPreparedScenario(scene.player.x+8,scene.player.y+1,{facingIndex:2,materials:["grass","forest"]})){
    finishPreparedScenario("Test dažďa sa nedá pripraviť: nenašla sa bezpečná trávnatá plocha.");return;
  }
  setPreparedWeather(1);
  finishPreparedScenario("TEST 4/6 · Dážď je zapnutý. Prejdi 8–10 dlaždíc, zastav a sleduj odtlačky. Porovnaj, ako rýchlo miznú oproti suchému počasiu.");
}
function prepareFogVisionScenario(){
  resetPreparedScenario();
  if(!placePlayerForPreparedScenario(scene.player.x+8,scene.player.y+1,{facingIndex:2,materials:["grass","forest"]})){
    finishPreparedScenario("Test hmly sa nedá pripraviť: nenašla sa bezpečná trávnatá plocha.");return;
  }
  setPreparedWeather(2);
  const wolf=spawnPreparedWolf(scene.player.x+6,scene.player.y,{visionRange:10,hearingRange:0,smellRange:0});
  if(!wolf||Math.hypot(wolf.x-scene.player.x,wolf.y-scene.player.y)<4.8){
    scene.clearAiAgents();
    finishPreparedScenario("Hmla je zapnutá, ale nenašlo sa vhodné miesto pre vlka. Skús tlačidlo znova.");return;
  }
  finishPreparedScenario("TEST 5/6 · Vlk ťa v hmle nesmie zbadať na túto vzdialenosť. Prepni v karte Zvieratá na JASNO a porovnaj jeho dohľad.");
}
function prepareTerrainWearScenario(){
  resetPreparedScenario();
  const route=findPreparedTerrainRoute(scene.player.x+8,scene.player.y+1,8);
  if(!route){finishPreparedScenario("Test terénu sa nedá pripraviť: nenašla sa bezpečná rovná trasa s ôsmimi dlaždicami.");return;}
  if(!placePlayerForPreparedScenario(route.start.x,route.start.y,{facingIndex:2,materials:["grass","forest","dirt"]})){
    finishPreparedScenario("Test terénu sa nedá pripraviť: štart trasy nie je dostupný.");return;
  }
  scene.terrainWearSystem?.clear();
  terrainWearTestRoute=route;
  finishPreparedScenario("TEST 6/6 · Trasa je vyznačená ŠTART → CIEĽ. Prebehni ju šprintom tam a späť 4×; chodník sa má zreteľne stmaviť. Potom prejdi rovnakú trasu prikrčený a porovnaj intenzitu.");
}
for(const [id,prepare] of [
  ["test-hide-bush",prepareBushHidingScenario],
  ["test-player-tracks",preparePlayerTrackScenario],
  ["test-rock-decoy",prepareRockDecoyScenario],
  ["test-rain-tracks",prepareRainTracksScenario],
  ["test-fog-vision",prepareFogVisionScenario],
  ["test-terrain-wear",prepareTerrainWearScenario]
]){
  document.querySelector("#"+id).addEventListener("click",prepare);
}
actionButton.addEventListener("click",performContextAction);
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
  lastRenderTimestamp = 0;
  fixedStepClock.reset();
  updateButtons();
  requestDraw();
});
if (timeModeButton) {
  timeModeButton.addEventListener("click", () => {
    timePresetIndex = (timePresetIndex + 1) % TIME_PRESETS.length;
    const preset = TIME_PRESETS[timePresetIndex];
    if (preset.hours !== null) worldTimeHours = preset.hours;
    lastRenderTimestamp = 0;
    fixedStepClock.reset();
    updateButtons();
    requestDraw();
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    lastRenderTimestamp = 0;
    stepsThisFrame = 0;
    gameLoop.pause();
  } else {
    requestDraw();
  }
});
window.addEventListener("resize", resize);
updateButtons();
resize();
