import { Camera2D } from "./camera/Camera2D.js";
import { Canvas2DRenderer } from "./render/Canvas2DRenderer.js";
import { createEngineLabScene } from "./scene/createEngineLabScene.js";

const canvas = document.querySelector("#lab");
const stats = document.querySelector("#stats");
const renderer = new Canvas2DRenderer(canvas);
const scene = createEngineLabScene();
const camera = new Camera2D({ x: 0, y: 0, zoom: 0.82, minZoom: 0.35, maxZoom: 2.2 });
let frameHandle = 0, fps = 0, fpsSampleStart = 0, fpsSampleFrames = 0, lastDrawMs = 0;
let pointers = new Map(), pinchDistance = 0, previousPinchCenter = null;
let requestDraw();

function requestDraw() {
  requestDraw();
  if (!frameHandle && !document.hidden) frameHandle = requestAnimationFrame(drawFrame);
}
function drawFrame(timestamp) {
  frameHandle = 0;
  if (dirty) draw(timestamp);
}

function resize() {
  renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  camera.resize(window.innerWidth, window.innerHeight);
  requestDraw();
}
function draw(timestamp) {
  const drawStarted = performance.now();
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
  for (const item of scene.renderTiles) {
    if (item.tileX < minX || item.tileX > maxX || item.tileY < minY || item.tileY > maxY) continue;
    const screenX = (item.isoX - camera.x) * camera.zoom + camera.viewportWidth / 2;
    const screenY = (item.isoY - camera.y) * camera.zoom + camera.viewportHeight / 2;
    renderer.drawTile(screenX, screenY, item.tile.material, item.tile.elevation,
      item.eastDrop, item.southDrop, item.corners);
  }
  for (const item of scene.renderables) {
    if (item.tileX < minX - 1 || item.tileX > maxX + 1 || item.tileY < minY - 1 || item.tileY > maxY + 1) continue;
    const screenX = (item.isoX - camera.x) * camera.zoom + camera.viewportWidth / 2;
    const screenY = (item.isoY - camera.y) * camera.zoom + camera.viewportHeight / 2;
    if (item.type === "tree") renderer.drawTree(screenX, screenY, item.scale);
    else renderer.drawPlayer(screenX, screenY);
  }
  lastDrawMs = performance.now() - drawStarted;
  if (!fpsSampleStart) fpsSampleStart = timestamp;
  fpsSampleFrames += 1;
  const sampleElapsed = timestamp - fpsSampleStart;
  if (sampleElapsed >= 500) {
    fps = fpsSampleFrames * 1000 / sampleElapsed;
    fpsSampleStart = timestamp;
    fpsSampleFrames = 0;
  }
  stats.textContent = `FPS pri pohybe: ${fps ? fps.toFixed(0) : "—"} · Render: ${lastDrawMs.toFixed(1)} ms\nDraw ops: ${renderer.lastDrawCount} · Chunky: ${scene.island.chunks.size}\nSeed: ${scene.island.seed}`;
  dirty = false;
}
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
  requestDraw();
}
function pointerUp(event) { pointers.delete(event.pointerId); if(pointers.size<2){pinchDistance=0;previousPinchCenter=null;} }
canvas.addEventListener("pointerdown",pointerDown); canvas.addEventListener("pointermove",pointerMove);
canvas.addEventListener("pointerup",pointerUp); canvas.addEventListener("pointercancel",pointerUp);
canvas.addEventListener("wheel",event=>{event.preventDefault();camera.setZoom(camera.zoom*(event.deltaY<0?1.12:1/1.12),event.clientX,event.clientY);requestDraw();},{passive:false});
document.querySelector("#zoom-in").addEventListener("click",()=>{camera.setZoom(camera.zoom*1.2);requestDraw();});
document.querySelector("#zoom-out").addEventListener("click",()=>{camera.setZoom(camera.zoom/1.2);requestDraw();});
document.querySelector("#reset").addEventListener("click",()=>{camera.setPosition(0,0);camera.setZoom(0.82);requestDraw();});
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(frameHandle)cancelAnimationFrame(frameHandle);frameHandle=0;}else requestDraw();});
window.addEventListener("resize",resize); resize();
