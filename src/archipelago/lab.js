import { Camera2D } from "./camera/Camera2D.js";
import { Canvas2DRenderer } from "./render/Canvas2DRenderer.js";
import { createEngineLabScene } from "./scene/createEngineLabScene.js";

const canvas = document.querySelector("#lab");
const stats = document.querySelector("#stats");
const renderer = new Canvas2DRenderer(canvas);
const scene = createEngineLabScene();
const camera = new Camera2D({ x: 0, y: 0, zoom: 0.82, minZoom: 0.35, maxZoom: 2.2 });
let frameHandle = 0;
let lastFrame = 0;
let fps = 0;
let fpsFrames = 0;
let fpsElapsed = 0;
let pointers = new Map();
let pinchDistance = 0;
let previousPinchCenter = null;

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.resize(width, height, window.devicePixelRatio || 1);
  camera.resize(width, height);
  draw();
}

function draw() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.clear(width, height);

  const tileW = renderer.tileWidth;
  const tileH = renderer.tileHeight;
  const visible = camera.getVisibleWorldBounds(3);
  const corners = [
    camera.screenToWorld(0, 0),
    camera.screenToWorld(width, 0),
    camera.screenToWorld(width, height),
    camera.screenToWorld(0, height)
  ];
  const minX = Math.max(0, Math.floor(Math.min(...corners.map(p => (p.x / (tileW / 2) + p.y / (tileH / 2)) / 2)) - 2));
  const maxX = Math.min(scene.island.width - 1, Math.ceil(Math.max(...corners.map(p => (p.x / (tileW / 2) + p.y / (tileH / 2)) / 2)) + 2));
  const minY = Math.max(0, Math.floor(Math.min(...corners.map(p => (p.y / (tileH / 2) - p.x / (tileW / 2)) / 2)) - 2));
  const maxY = Math.min(scene.island.height - 1, Math.ceil(Math.max(...corners.map(p => (p.y / (tileH / 2) - p.x / (tileW / 2)) / 2)) + 2));
  const tiles = [];
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const tile = scene.island.getTile(x, y);
      if (!tile) continue;
      const isoX = (x - y) * tileW / 2;
      const isoY = (x + y) * tileH / 2;
      const screen = camera.worldToScreen(isoX, isoY - tile.elevation * 7);
      tiles.push({ tile, x: screen.x, y: screen.y, depth: x + y });
    }
  }
  tiles.sort((a, b) => a.depth - b.depth);
  for (const item of tiles) renderer.drawTile(item.x, item.y, item.tile.material, 0);

  const drawables = scene.objects.map(object => {
    const isoX = (object.x - object.y) * tileW / 2;
    const isoY = (object.x + object.y) * tileH / 2 - object.elevation * 7;
    return { object, screen: camera.worldToScreen(isoX, isoY), depth: object.x + object.y };
  });
  const playerIsoX = (scene.player.x - scene.player.y) * tileW / 2;
  const playerIsoY = (scene.player.x + scene.player.y) * tileH / 2;
  drawables.push({ object: { type: "player" }, screen: camera.worldToScreen(playerIsoX, playerIsoY), depth: scene.player.x + scene.player.y });
  drawables.sort((a, b) => a.depth - b.depth);
  for (const item of drawables) {
    if (item.object.type === "tree") renderer.drawTree(item.screen.x, item.screen.y, item.object.scale);
    else renderer.drawPlayer(item.screen.x, item.screen.y);
  }

  stats.textContent = `FPS: ${fps.toFixed(0)} · Draw calls: ${renderer.lastDrawCount}\nViditeľné bunky: ${tiles.length} · Stromy: ${scene.objects.length}\nChunky: ${scene.island.chunks.size} · Seed: ${scene.island.seed}`;
}

function animate(timestamp) {
  if (lastFrame) {
    const delta = Math.min(0.1, (timestamp - lastFrame) / 1000);
    fpsElapsed += delta;
    fpsFrames += 1;
    if (fpsElapsed >= 0.5) {
      fps = fpsFrames / fpsElapsed;
      fpsElapsed = 0;
      fpsFrames = 0;
    }
  }
  lastFrame = timestamp;
  draw();
  frameHandle = requestAnimationFrame(animate);
}

function start() {
  cancelAnimationFrame(frameHandle);
  lastFrame = 0;
  frameHandle = requestAnimationFrame(animate);
}

function pointerDown(event) {
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 2) {
    const points = [...pointers.values()];
    pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    previousPinchCenter = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
  }
}
function pointerMove(event) {
  const previous = pointers.get(event.pointerId);
  if (!previous) return;
  const current = { x: event.clientX, y: event.clientY };
  pointers.set(event.pointerId, current);
  if (pointers.size >= 2) {
    const points = [...pointers.values()];
    const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    const center = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
    if (pinchDistance > 0) camera.setZoom(camera.zoom * distance / pinchDistance, center.x, center.y);
    if (previousPinchCenter) camera.panScreen(previousPinchCenter.x - center.x, previousPinchCenter.y - center.y);
    pinchDistance = distance;
    previousPinchCenter = center;
  } else {
    camera.panScreen(event.clientX - previous.x, event.clientY - previous.y);
  }
  draw();
}
function pointerUp(event) {
  pointers.delete(event.pointerId);
  if (pointers.size < 2) {
    pinchDistance = 0;
    previousPinchCenter = null;
  }
}
canvas.addEventListener("pointerdown", pointerDown);
canvas.addEventListener("pointermove", pointerMove);
canvas.addEventListener("pointerup", pointerUp);
canvas.addEventListener("pointercancel", pointerUp);
document.querySelector("#zoom-in").addEventListener("click", () => { camera.setZoom(camera.zoom * 1.2); draw(); });
document.querySelector("#zoom-out").addEventListener("click", () => { camera.setZoom(camera.zoom / 1.2); draw(); });
document.querySelector("#reset").addEventListener("click", () => { camera.setPosition(0, 0); camera.setZoom(0.82); draw(); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelAnimationFrame(frameHandle);
  else start();
});
window.addEventListener("resize", resize);
resize();
start();
