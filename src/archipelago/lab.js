import { Camera2D } from "./camera/Camera2D.js";
import { Canvas2DRenderer, getTerrainCullVerticalBounds, intersectsViewportRect } from "./render/Canvas2DRenderer.js";
import { createEngineLabScene, getTileCornerHeights } from "./scene/createEngineLabScene.js";

const canvas = document.querySelector("#lab");
const stats = document.querySelector("#stats");
const debugButton = document.querySelector("#debug-toggle");
const followButton = document.querySelector("#follow-toggle");
const renderer = new Canvas2DRenderer(canvas);
const scene = createEngineLabScene();
const camera = new Camera2D({
  x: 0, y: (scene.island.width + scene.island.height) * 6,
  zoom: 0.82, minZoom: 0.5, maxZoom: 2,
  tileWidth: renderer.tileWidth, tileHeight: renderer.tileHeight,
  elevationStep: renderer.elevationStep
});

let frameHandle = 0;
let dirty = true;
let debugEnabled = false;
let followEnabled = false;
let fps = 0;
let fpsLastFrameTime = 0;
let lastFrameTime = 0;
let lastDrawMs = 0;
let visibleTileCount = 0;
let visibleEntityCount = 0;
let visibleChunkCount = 0;
const pointers = new Map();
let pinchDistance = 0;
let previousPinchCenter = null;
let lastPointer = null;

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

function drawFrame(timestamp) {
  frameHandle = 0;
  if (!dirty && !followEnabled && pointers.size === 0) return;
  if (followEnabled) {
    const deltaSeconds = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.1) : 1 / 60;
    camera.updateFollow(scene.player, deltaSeconds, { smoothing: 8, lookAhead: 0.4 });
  }
  lastFrameTime = timestamp;
  draw(timestamp);
  if ((followEnabled || pointers.size > 0) && !document.hidden) {
    frameHandle = requestAnimationFrame(drawFrame);
  }
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(width, height, dpr);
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
    if (entity.pivotWorldX < bounds.minX - 1 || entity.pivotWorldX > bounds.maxX + 1 ||
        entity.pivotWorldY < bounds.minY - 1 || entity.pivotWorldY > bounds.maxY + 1) continue;
    const pivot = camera.worldToScreen(entity.pivotWorldX, entity.pivotWorldY, { elevation: entity.elevation });
    const visualPad = entity.type === "tree" ? 42 * (entity.scale ?? 1) * zoom : 20 * zoom;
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
  const bounds = camera.getVisibleWorldBounds(2);
  visibleTileCount = 0;
  visibleEntityCount = 0;
  visibleChunkCount = scene.island.chunks.getVisible(bounds, 0).length;

  const minTileX = Math.max(0, Math.floor(bounds.minX));
  const maxTileX = Math.min(scene.island.width - 1, Math.ceil(bounds.maxX));
  const minTileY = Math.max(0, Math.floor(bounds.minY));
  const maxTileY = Math.min(scene.island.height - 1, Math.ceil(bounds.maxY));
  const minDepth = minTileX + minTileY;
  const maxDepth = maxTileX + maxTileY;
  for (let depth = minDepth; depth <= maxDepth; depth += 1) {
    const firstX = Math.max(minTileX, depth - maxTileY);
    const lastX = Math.min(maxTileX, depth - minTileY);
    for (let x = firstX; x <= lastX; x += 1) {
      const y = depth - x;
      const item = scene.renderTileGrid[y]?.[x];
      if (!item) continue;
      const screen = camera.worldToScreen(item.tileX, item.tileY);
      const halfWidth = renderer.tileWidth * camera.zoom / 2 + 2;
      const verticalBounds = getTerrainCullVerticalBounds(
        screen.y, renderer.tileHeight, renderer.elevationStep, camera.zoom, item.corners,
        Math.max(item.eastDrop, item.southDrop)
      );
      if (!intersectsViewportRect(
        screen.x, verticalBounds.centerY, halfWidth, verticalBounds.halfHeight, width, height
      )) continue;
      renderer.drawTile(screen.x, screen.y, item.tile.material, item.tile.elevation,
        item.eastDrop, item.southDrop, item.corners);
      visibleTileCount += 1;
    }
  }

  for (const entity of scene.renderables) {
    if (entity.pivotWorldX < bounds.minX - 1 || entity.pivotWorldX > bounds.maxX + 1 ||
        entity.pivotWorldY < bounds.minY - 1 || entity.pivotWorldY > bounds.maxY + 1) continue;
    const screen = camera.worldToScreen(entity.pivotWorldX, entity.pivotWorldY, { elevation: entity.elevation });
    const visualPad = entity.type === "tree" ? 42 * (entity.scale ?? 1) * camera.zoom : 20 * camera.zoom;
    if (!intersectsViewportRect(screen.x, screen.y, visualPad, visualPad, width, height)) continue;
    if (entity.type === "tree") renderer.drawTree(screen.x, screen.y, entity.scale);
    else if (entity.type === "wall") renderer.drawWall(screen.x, screen.y);
    else if (entity.type === "player") renderer.drawPlayer(screen.x, screen.y);
    visibleEntityCount += 1;
  }

  if (debugEnabled) drawDebugOverlay(width, height, bounds);
  const center = camera.getCenterWorld();
  let pointerTile = "—";
  if (lastPointer) {
    let point = camera.screenToWorld(lastPointer.x, lastPointer.y);
    let tile = scene.island.getTile(Math.round(point.x), Math.round(point.y));
    point = camera.screenToWorld(lastPointer.x, lastPointer.y, { elevation: tile?.elevation ?? 0 });
    pointerTile = "[" + Math.round(point.x) + ", " + Math.round(point.y) + "]";
  }
  const isAnimating = followEnabled || pointers.size > 0;
  if (isAnimating && fpsLastFrameTime > 0) {
    const frameDelta = Math.max(1, timestamp - fpsLastFrameTime);
    const instantaneousFps = 1000 / frameDelta;
    fps = fps ? fps * 0.8 + instantaneousFps * 0.2 : instantaneousFps;
  }
  fpsLastFrameTime = isAnimating ? timestamp : 0;
  lastDrawMs = performance.now() - drawStarted;
  stats.textContent =
    "FPS pri pohybe: " + (fps ? fps.toFixed(0) : "—") + " · Render: " + lastDrawMs.toFixed(1) + " ms\n" +
    "Draw ops: " + renderer.lastDrawCount + " (Canvas draw calls)" + " · Entity: " + visibleEntityCount + "/" + scene.renderables.length +
    " · Tiles: " + visibleTileCount + " · Chunks: " + visibleChunkCount + "\n" +
    "Zoom: " + camera.zoom.toFixed(2) + "× · Camera: [" + center.x.toFixed(1) + ", " + center.y.toFixed(1) +
    "] · Tile: " + pointerTile;
  dirty = false;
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
  updateButtons();
  requestDraw();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (frameHandle) cancelAnimationFrame(frameHandle);
    frameHandle = 0;
    lastFrameTime = 0;
  } else {
    requestDraw();
  }
});
window.addEventListener("resize", resize);
updateButtons();
resize();
