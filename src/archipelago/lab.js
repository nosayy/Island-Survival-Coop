import { Camera2D } from "./camera/Camera2D.js";
import { Canvas2DRenderer } from "./render/Canvas2DRenderer.js";
import { createEngineLabScene } from "./scene/createEngineLabScene.js";

const canvas = document.querySelector("#lab");
const stats = document.querySelector("#stats");
const renderer = new Canvas2DRenderer(canvas);
const scene = createEngineLabScene();
const camera = new Camera2D({ x: 0, y: 0, zoom: 0.82, minZoom: 0.35, maxZoom: 2.2 });
let frameHandle = 0, lastFrame = 0, fps = 0, fpsFrames = 0, fpsElapsed = 0;
let pointers = new Map(), pinchDistance = 0, previousPinchCenter = null;
let dirty = true;

function resize() {
  renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  camera.resize(window.innerWidth, window.innerHeight);
  dirty = true;
}
function draw() {
  const width = window.innerWidth, height = window.innerHeight;
  renderer.clear(width, height);
  const corners = [
    camera.screenToWorld(0, 0), camera.screenToWorld(width, 0),
    camera.screenToWorld(width, height), camera.screenToWorld(0, height)
  ];
  const tileW = renderer.tileWidth, tileH = renderer.tileHeight;
  const xs = corners.map(p => (p.x / (tileW / 2) + p.y / (tileH / 2)) / 2);
  const ys = corners.map(p => (p.y / (tileH / 2) - p.x / (tileW / 2)) / 2);
  const minX = Math.max(0, Math.floor(Math.min(...xs) - 2));
  const maxX = Math.min(scene.island.width - 1, Math.ceil(Math.max(...xs) + 2));
  const minY = Math.max(0, Math.floor(Math.min(...ys) - 2));
  const maxY = Math.min(scene.island.height - 1, Math.ceil(Math.max(...ys) + 2));
  const tiles = [];
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const tile = scene.island.getTile(x, y);
    if (!tile) continue;
    const east = scene.island.getTile(x + 1, y);
    const south = scene.island.getTile(x, y + 1);
    const isoX = (x - y) * tileW / 2, isoY = (x + y) * tileH / 2;
    const screen = camera.worldToScreen(isoX, isoY);
    const west = scene.island.getTile(x - 1, y);
    const north = scene.island.getTile(x, y - 1);
    const northWest = scene.island.getTile(x - 1, y - 1);
    const cornerAverage = (...values) => values.reduce((sum, value) => sum + (value?.elevation ?? 0), 0) / values.length;
    const corners = [
      cornerAverage(tile, west, north, northWest),
      cornerAverage(tile, east, north, scene.island.getTile(x + 1, y - 1)),
      cornerAverage(tile, east, south, scene.island.getTile(x + 1, y + 1)),
      cornerAverage(tile, west, south, scene.island.getTile(x - 1, y + 1))
    ];
    tiles.push({ tile, x: screen.x, y: screen.y, depth: x + y, corners,
      eastDrop: Math.max(0, tile.elevation - (east?.elevation ?? 0)),
      southDrop: Math.max(0, tile.elevation - (south?.elevation ?? 0)) });
  }
  tiles.sort((a, b) => a.depth - b.depth);
  for (const item of tiles) renderer.drawTile(item.x, item.y, item.tile.material, item.tile.elevation, item.eastDrop, item.southDrop, item.corners);
  const drawables = scene.objects.map(object => {
    const isoX = (object.x - object.y) * tileW / 2, isoY = (object.x + object.y) * tileH / 2 - object.elevation * 7;
    return { object, screen: camera.worldToScreen(isoX, isoY), depth: object.x + object.y };
  });
  const playerIsoX = (scene.player.x - scene.player.y) * tileW / 2;
  const playerIsoY = (scene.player.x + scene.player.y) * tileH / 2;
  drawables.push({ object: { type: "player" }, screen: camera.worldToScreen(playerIsoX, playerIsoY), depth: scene.player.x + scene.player.y });
  drawables.sort((a, b) => a.depth - b.depth);
  for (const item of drawables) item.object.type === "tree"
    ? renderer.drawTree(item.screen.x, item.screen.y, item.object.scale)
    : renderer.drawPlayer(item.screen.x, item.screen.y);
  stats.textContent = `FPS: ${fps.toFixed(0)} · Draw ops: ${renderer.lastDrawCount}\nViditeľné bunky: ${tiles.length} · Stromy: ${scene.objects.length}\nChunky: ${scene.island.chunks.size} · Seed: ${scene.island.seed}`;
  dirty = false;
}
function animate(timestamp) {
  if (lastFrame) {
    const delta = Math.min(0.1, (timestamp - lastFrame) / 1000);
    fpsElapsed += delta; fpsFrames += 1;
    if (fpsElapsed >= 0.5) { fps = fpsFrames / fpsElapsed; fpsElapsed = 0; fpsFrames = 0; dirty = true; }
  }
  lastFrame = timestamp;
  if (dirty) draw();
  frameHandle = requestAnimationFrame(animate);
}
function start() { cancelAnimationFrame(frameHandle); lastFrame = 0; frameHandle = requestAnimationFrame(animate); }
function pointerDown(event) {
  canvas.setPointerCapture(event.pointerId); pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 2) {
    const p = [...pointers.values()]; pinchDistance = Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
    previousPinchCenter = { x:(p[0].x+p[1].x)/2, y:(p[0].y+p[1].y)/2 };
  }
}
function pointerMove(event) {
  const previous = pointers.get(event.pointerId); if (!previous) return;
  const current = { x:event.clientX, y:event.clientY }; pointers.set(event.pointerId,current);
  if (pointers.size >= 2) {
    const p=[...pointers.values()], distance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
    const center={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};
    if (pinchDistance>0) camera.setZoom(camera.zoom*distance/pinchDistance,center.x,center.y);
    if (previousPinchCenter) camera.panScreen(previousPinchCenter.x-center.x,previousPinchCenter.y-center.y);
    pinchDistance=distance; previousPinchCenter=center;
  } else camera.panScreen(event.clientX-previous.x,event.clientY-previous.y);
  dirty=true;
}
function pointerUp(event) { pointers.delete(event.pointerId); if(pointers.size<2){pinchDistance=0;previousPinchCenter=null;} }
canvas.addEventListener("pointerdown",pointerDown); canvas.addEventListener("pointermove",pointerMove);
canvas.addEventListener("pointerup",pointerUp); canvas.addEventListener("pointercancel",pointerUp);
canvas.addEventListener("wheel",event=>{event.preventDefault();camera.setZoom(camera.zoom*(event.deltaY<0?1.12:1/1.12),event.clientX,event.clientY);dirty=true;},{passive:false});
document.querySelector("#zoom-in").addEventListener("click",()=>{camera.setZoom(camera.zoom*1.2);dirty=true;});
document.querySelector("#zoom-out").addEventListener("click",()=>{camera.setZoom(camera.zoom/1.2);dirty=true;});
document.querySelector("#reset").addEventListener("click",()=>{camera.setPosition(0,0);camera.setZoom(0.82);dirty=true;});
document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frameHandle);else start();});
window.addEventListener("resize",resize); resize(); start();
