import { TILE_W, TILE_H, toScreen, drawDiamond, drawGhostDiamond, compareIsoDepth } from "./iso.js";
import { drawLightingOverlay, getNightOpacity } from "./lighting.js";
import { getCameraViewBounds } from "./camera.js";
import { drawPlayerRig } from "../archipelago/render/PlayerRig.js";
export { getNightOpacity } from "./lighting.js";

function drawCampfireGlows(ctx, width, height, state, offsetX, offsetY, zoom) {
  const nightOpacity = getNightOpacity(state.worldTime);
  if (nightOpacity <= 0.02) return;
  const radius = 138 * zoom;
  for (const object of state.placedObjects || []) {
    if (object.type !== "campfire" || object.lit !== true || !(object.fuelSeconds > 0)) continue;
    const point = toScreen(object.x, object.y);
    const x = width / 2 + (point.x + offsetX - width / 2) * zoom;
    const y = height / 2 + (point.y + offsetY - height / 2) * zoom;
    if (x < -radius || y < -radius || x > width + radius || y > height + radius) continue;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, radius);
    glow.addColorStop(0, `rgba(255, 164, 83, ${nightOpacity * 0.34})`);
    glow.addColorStop(0.38, `rgba(255, 126, 54, ${nightOpacity * 0.15})`);
    glow.addColorStop(1, "rgba(255, 106, 45, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}


const COLORS = {
  grass: "#477b59",
  sand: "#c5ae78",
  rock: "#777d70"
};

const TERRAIN_PALETTES = {
  grass: [
    { light: "#63936a", base: "#477b59", dark: "#315b43", edge: "#315a43", detail: "#a4c47d" },
    { light: "#6b9868", base: "#4b8058", dark: "#355f43", edge: "#345d42", detail: "#b0c982" },
    { light: "#5b895f", base: "#416f50", dark: "#2e563e", edge: "#2e543c", detail: "#93b875" }
  ],
  sand: [
    { light: "#e0cd9b", base: "#c5ae78", dark: "#a78c5c", edge: "#a58b60", detail: "#f0dfb0" },
    { light: "#ead5a0", base: "#d0b77e", dark: "#b19765", edge: "#aa9164", detail: "#f4e3b8" },
    { light: "#d8c28e", base: "#bea573", dark: "#9e865d", edge: "#9d845b", detail: "#ead7a8" }
  ],
  rock: [
    { light: "#a0a59a", base: "#777d70", dark: "#555d55", edge: "#535b53", detail: "#c0c5b7" },
    { light: "#a7aaa0", base: "#808579", dark: "#5b625b", edge: "#596158", detail: "#c8c9bc" },
    { light: "#92998f", base: "#6d756d", dark: "#4c554f", edge: "#4b534d", detail: "#b7beb1" }
  ]
};

export function getTerrainPalette(tile) {
  const palettes = TERRAIN_PALETTES[tile?.type] || TERRAIN_PALETTES.grass;
  const x = Number.isFinite(tile?.x) ? Math.trunc(tile.x) : 0;
  const y = Number.isFinite(tile?.y) ? Math.trunc(tile.y) : 0;
  const hash = (Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263)) >>> 0;
  return palettes[hash % palettes.length];
}

function distanceToSegment(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared <= Number.EPSILON) return Math.hypot(point.x - start[0], point.y - start[1]);
  const t = Math.max(0, Math.min(1,
    ((point.x - start[0]) * dx + (point.y - start[1]) * dy) / lengthSquared
  ));
  return Math.hypot(point.x - (start[0] + t * dx), point.y - (start[1] + t * dy));
}

function isPointInsidePolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersects = ((yi > point.y) !== (yj > point.y)) &&
      (point.x < ((xj - xi) * (point.y - yi)) / ((yj - yi) || Number.EPSILON) + xi);
    if (intersects) inside = !inside;
  }
  return inside;
}

function drawGroundShadow(ctx, x, y, radiusX, radiusY, alpha = 0.3) {
  ctx.save();
  ctx.fillStyle = `rgba(18, 35, 29, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGroundContact(ctx, x, y, radiusX, radiusY, {
  offsetY = 8,
  shadowAlpha = 0.12,
  rimAlpha = 0.24
} = {}) {
  const groundY = y + offsetY;
  drawGroundShadow(ctx, x, groundY, radiusX, radiusY, shadowAlpha);
  ctx.save();
  ctx.strokeStyle = `rgba(224, 232, 207, ${rimAlpha})`;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(x, groundY, radiusX, radiusY, -0.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(18, 35, 29, 0.12)";
  for (const [dx, dy, size] of [[-0.62, 0.1, 1.1], [0.48, -0.35, 0.8], [0.76, 0.18, 1]]) {
    ctx.beginPath();
    ctx.arc(x + radiusX * dx, groundY + radiusY * dy, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLandmarkRim(ctx, x, y, radiusX = 25, radiusY = 8) {
  drawGroundContact(ctx, x, y, radiusX, radiusY, {
    offsetY: 8,
    shadowAlpha: 0.12,
    rimAlpha: 0.24
  });
}

function drawPickupGround(ctx, radiusX = 10) {
  drawGroundContact(ctx, 0, 0, radiusX, 3.2, {
    offsetY: 3.5,
    shadowAlpha: 0.32,
    rimAlpha: 0.24
  });
}

/**
 * Adapts the main game's compact player state to the articulated survivor rig.
 * Motion is derived from consecutive render positions, so no save data or
 * gameplay movement contract needs to change.
 */
export function getPlayerRenderMotion(state) {
  const player = state?.player;
  if (!player) {
    return { dirAngle: Math.atan2(0.5, -1), speed: 0, time: 0, state: "IDLE", equipped: "none", scale: 1.15 };
  }

  const effects = state.visualEffects ?? (state.visualEffects = {});
  const time = Number.isFinite(state.worldTime) ? state.worldTime : 0;
  const previous = effects.playerRenderSample;
  let speed = 0;
  let distance = 0;
  let frameDelta = 0;

  if (previous) {
    frameDelta = time - previous.time;
    distance = Math.hypot(player.x - previous.x, player.y - previous.y);
    // A render pause, teleport or raft movement must never become a footstep.
    if (!state.activeRaftId && frameDelta > 0.0001 && frameDelta <= 0.25 && distance <= 0.4) {
      speed = Math.min(6, distance / frameDelta);
    } else {
      distance = 0;
    }
  }

  if (speed < 0.12) speed = 0;
  const facing = player.facing && Number.isFinite(player.facing.x) && Number.isFinite(player.facing.y)
    ? player.facing : { x: 0, y: 1 };
  // Convert world-facing to screen space; retain and ease the rendered angle so
  // sector changes never snap the character between directional poses.
  const screenX = facing.x - facing.y;
  const screenY = (facing.x + facing.y) * 0.5;
  const targetDirAngle = Math.atan2(screenY, screenX);
  const shortestAngle = (targetDirAngle - (previous?.facingAngle ?? targetDirAngle) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  const turnDelta = frameDelta > 0 && frameDelta <= 0.25 ? frameDelta : 0;
  const turnBlend = turnDelta > 0 ? 1 - Math.exp(-turnDelta * 13) : 1;
  const dirAngle = (previous?.facingAngle ?? targetDirAngle) + shortestAngle * turnBlend;
  const pose = player.stealth ? "CROUCH" : speed > 3.8 ? "RUN" : speed > 0 ? "WALK" : "IDLE";

  // Advance the feet from actual travelled distance, not the world's absolute clock.
  // This keeps foot plants in sync with movement and prevents idle leg cycling.
  const phasePerWorldUnit = pose === "RUN" ? 2.45 : pose === "CROUCH" ? 2.9 : 2.55;
  const gaitPhase = (previous?.gaitPhase ?? 0) + distance * phasePerWorldUnit;
  const targetBlend = speed > 0 ? 1 : 0;
  const blendDelta = frameDelta > 0 && frameDelta <= 0.25 ? frameDelta : 0;
  const blendFactor = blendDelta > 0 ? 1 - Math.exp(-blendDelta * 12) : 0;
  const gaitBlend = previous
    ? (previous.gaitBlend ?? 0) + (targetBlend - (previous.gaitBlend ?? 0)) * blendFactor
    : 0;
  effects.playerRenderSample = {
    x: player.x, y: player.y, time, gaitPhase, facingAngle: dirAngle,
    gaitBlend: state.activeRaftId ? 0 : gaitBlend
  };
  const equipped = player.equippedItem === "stone_axe" ? "axe" :
    ["axe", "knife", "flashlight"].includes(player.equippedItem) ? player.equippedItem : "none";

  return {
    dirAngle,
    facingIndex: Math.round(((dirAngle / (Math.PI / 4)) % 8 + 8) % 8),
    speed,
    time,
    gaitPhase,
    gaitBlend: state.activeRaftId ? 0 : gaitBlend,
    state: pose,
    equipped,
    hasBackpack: true,
    healthRatio: Number.isFinite(player.health) ? Math.max(0, Math.min(1, player.health / 100)) : 1,
    bleeding: false,
    staminaRatio: 1,
    exhausted: false,
    backpackLoadRatio: 0,
    scale: 1.15
  };
}

function drawTerrainTile(ctx, x, y, tile) {
  const palette = getTerrainPalette(tile);
  const gradient = ctx.createLinearGradient(x - TILE_W / 2, y - TILE_H / 2, x + TILE_W / 2, y + TILE_H / 2);
  gradient.addColorStop(0, palette.light);
  gradient.addColorStop(0.58, palette.base);
  gradient.addColorStop(1, palette.dark);
  drawDiamond(ctx, x, y, gradient, palette.edge);

  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = palette.detail;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - TILE_H / 2 + 1);
  ctx.lineTo(x - TILE_W / 2 + 1, y);
  ctx.stroke();

  const hash = (Math.imul(Math.trunc(tile.x) + 1, 2246822519) ^ Math.imul(Math.trunc(tile.y) + 1, 3266489917)) >>> 0;
  ctx.globalAlpha = 0.28;
  if (tile.type === "grass") {
    ctx.strokeStyle = palette.detail;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 2; i += 1) {
      const dx = ((hash >>> (i * 7)) % 15) - 7;
      const dy = ((hash >>> (i * 9 + 4)) % 9) - 4;
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy + 2);
      ctx.lineTo(x + dx - 1, y + dy - 1);
      ctx.moveTo(x + dx, y + dy + 2);
      ctx.lineTo(x + dx + 2, y + dy - 1);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = palette.detail;
    for (let i = 0; i < 2; i += 1) {
      const dx = ((hash >>> (i * 8)) % 17) - 8;
      const dy = ((hash >>> (i * 10 + 3)) % 9) - 4;
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, tile.type === "rock" ? 2 : 1.4, 1, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}


function drawOceanBackground(ctx, width, height) {
  const gradient = ctx.createRadialGradient(
    width * 0.48, height * 0.42, Math.min(width, height) * 0.08,
    width * 0.5, height * 0.5, Math.max(width, height) * 0.78
  );
  gradient.addColorStop(0, "#5799a3");
  gradient.addColorStop(0.52, "#397f91");
  gradient.addColorStop(1, "#245969");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Water detail will be added only when it can be anchored in world space.
}

function drawShoreline(ctx, x, y, tile, landKeys) {
  if (tile.type !== "sand") return;
  const edges = [
    { dx: 1, dy: 0, a: [TILE_W / 2 - 1, 1], b: [-1, TILE_H / 2 - 1] },
    { dx: -1, dy: 0, a: [-TILE_W / 2 + 1, -1], b: [1, -TILE_H / 2 + 1] },
    { dx: 0, dy: 1, a: [1, TILE_H / 2 - 1], b: [-TILE_W / 2 + 1, 1] },
    { dx: 0, dy: -1, a: [-1, -TILE_H / 2 + 1], b: [TILE_W / 2 - 1, -1] }
  ];
  ctx.save();
  for (const edge of edges) {
    if (landKeys.has(`${tile.x + edge.dx},${tile.y + edge.dy}`)) continue;
    const [ax, ay] = edge.a;
    const [bx, by] = edge.b;
    ctx.strokeStyle = "rgba(224, 242, 226, 0.58)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + ax, y + ay);
    ctx.lineTo(x + bx, y + by);
    ctx.stroke();

    // Small broken foam glints soften the hard tile-to-water boundary.
    ctx.strokeStyle = "rgba(188, 226, 218, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + ax * 0.72 + bx * 0.28, y + ay * 0.72 + by * 0.28);
    ctx.lineTo(x + ax * 0.58 + bx * 0.42, y + ay * 0.58 + by * 0.42);
    ctx.moveTo(x + ax * 0.28 + bx * 0.72, y + ay * 0.28 + by * 0.72);
    ctx.lineTo(x + ax * 0.14 + bx * 0.86, y + ay * 0.14 + by * 0.86);
    ctx.stroke();
  }
  ctx.restore();
}

export function render(ctx, canvas, state) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const cameraTarget = state.cameraTarget && Number.isFinite(state.cameraTarget.x) && Number.isFinite(state.cameraTarget.y) ? state.cameraTarget : state.player;
  const camera = toScreen(cameraTarget.x, cameraTarget.y);
  const shakeActive = Number(state.visualEffects?.cameraShakeUntil) > state.worldTime;
  const shakePhase = state.worldTime * 92;
  const shakeX = shakeActive ? Math.sin(shakePhase) * 2.5 : 0;
  const shakeY = shakeActive ? Math.cos(shakePhase * 1.17) * 2 : 0;
  const offsetX = width / 2 - camera.x + shakeX;
  const offsetY = height / 2 - camera.y + shakeY;
  drawOceanBackground(ctx, width, height);

  const zoom = Number.isFinite(state.cameraZoom) ? Math.min(1.6, Math.max(0.75, state.cameraZoom)) : 1;
  const viewBounds = getCameraViewBounds(width, height, zoom);
  const { left: viewLeft, right: viewRight, top: viewTop, bottom: viewBottom } = viewBounds;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-width / 2, -height / 2);

  for (const tile of state.island.tiles) {
    const point = toScreen(tile.x, tile.y);
    const screenX = point.x + offsetX;
    const screenY = point.y + offsetY;
    if (screenX < viewLeft - TILE_W || screenY < viewTop - TILE_H || screenX > viewRight + TILE_W || screenY > viewBottom + TILE_H) continue;
    drawTerrainTile(ctx, screenX, screenY, tile);
    drawShoreline(ctx, screenX, screenY, tile, state.island.landKeys);
  }

  for (const landmark of state.island.landmarks || []) {
    if (landmark.requiresDiscovery && !state.discoveredLandmarks?.has(landmark.id)) continue;
    const point = toScreen(landmark.x, landmark.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < viewLeft - 55 || y < viewTop - 55 || x > viewRight + 55 || y > viewBottom + 55) continue;
    ctx.save();
    drawLandmarkRim(ctx, x, y,
      landmark.type === "cave" || landmark.type === "camp" ? 27 :
      landmark.type === "lookout" ? 21 : landmark.type === "map_bottle" ? 16 : 24,
      landmark.type === "map_bottle" ? 5 : 8
    );
    if (landmark.type === "cache") {
      ctx.fillStyle = "#263b32";
      ctx.beginPath();
      ctx.ellipse(x, y + 7, 17, 6, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#765b3b";
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 10, 5, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#b69a69";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 9, y + 1);
      ctx.lineTo(x - 5, y - 5);
      ctx.lineTo(x + 6, y - 5);
      ctx.lineTo(x + 10, y + 1);
      ctx.stroke();
      ctx.fillStyle = state.lootedLandmarks?.has(landmark.id) ? "#64665d" : "#c89b56";
      ctx.fillRect(x - 7, y - 3, 14, 8);
      ctx.strokeStyle = "#453728";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 7, y - 3, 14, 8);
      ctx.fillStyle = "#e0c58d";
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.restore();
      continue;
    }
    if (landmark.type === "cave") {
      ctx.fillStyle = "#263b32"; ctx.beginPath(); ctx.ellipse(x, y + 8, 24, 8, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#59645e"; ctx.beginPath(); ctx.moveTo(x - 23, y + 5); ctx.lineTo(x - 17, y - 15); ctx.lineTo(x - 5, y - 25); ctx.lineTo(x + 12, y - 22); ctx.lineTo(x + 24, y + 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#101c20"; ctx.beginPath(); ctx.moveTo(x - 11, y + 5); ctx.lineTo(x - 8, y - 10); ctx.lineTo(x, y - 16); ctx.lineTo(x + 9, y - 9); ctx.lineTo(x + 12, y + 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#9ca59a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 17, y - 14); ctx.lineTo(x - 5, y - 25); ctx.lineTo(x + 12, y - 22); ctx.stroke();
      ctx.restore(); continue;
    }
    if (landmark.type === "map_bottle") {
      ctx.fillStyle = "#263b32"; ctx.beginPath(); ctx.ellipse(x, y + 6, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, y - 2); ctx.rotate(-0.65);
      ctx.fillStyle = "#a9c5a1"; ctx.strokeStyle = "#e0e5c4"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.rect(-8, -4, 17, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d7c58d"; ctx.fillRect(-2, -3, 7, 6); ctx.fillStyle = "#765238"; ctx.fillRect(7, -2, 3, 4);
      ctx.restore(); ctx.restore(); continue;
    }
    if (landmark.type === "suitcase") {
      ctx.fillStyle = "#263b32"; ctx.beginPath(); ctx.ellipse(x, y + 7, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = state.lootedLandmarks?.has(landmark.id) ? "#64665d" : "#79583b"; ctx.fillRect(x - 13, y - 8, 26, 15);
      ctx.strokeStyle = "#c29a61"; ctx.lineWidth = 2; ctx.strokeRect(x - 13, y - 8, 26, 15);
      ctx.beginPath(); ctx.moveTo(x - 5, y - 8); ctx.lineTo(x - 5, y - 12); ctx.quadraticCurveTo(x, y - 16, x + 5, y - 12); ctx.lineTo(x + 5, y - 8); ctx.stroke();
      ctx.fillStyle = "#d5b875"; ctx.fillRect(x - 2, y - 2, 4, 5);
      ctx.restore(); continue;
    }
    if (landmark.type === "camp") {
      ctx.fillStyle = "#263b32";
      ctx.beginPath();
      ctx.ellipse(x, y + 9, 25, 8, -0.12, 0, Math.PI * 2);
      ctx.fill();
      // Weathered shelter made from two leaning poles and a torn canvas.
      ctx.strokeStyle = "#76563a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 17, y + 5);
      ctx.lineTo(x - 3, y - 20);
      ctx.lineTo(x + 18, y + 5);
      ctx.stroke();
      ctx.fillStyle = "#8b7652";
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 3);
      ctx.lineTo(x - 3, y - 19);
      ctx.lineTo(x + 17, y + 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c0a77a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 19);
      ctx.lineTo(x + 2, y - 7);
      ctx.lineTo(x + 17, y + 3);
      ctx.stroke();
      // Supply chest; its lid changes after the one-time reward is claimed.
      ctx.fillStyle = state.lootedLandmarks?.has(landmark.id) ? "#5d655b" : "#b17b3f";
      ctx.fillRect(x + 7, y - 1, 13, 9);
      ctx.strokeStyle = "#493522";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 7, y - 1, 13, 9);
      ctx.fillStyle = "#e0c58d";
      ctx.fillRect(x + 12, y + 2, 3, 3);
      ctx.restore();
      continue;
    }
    if (landmark.type === "lookout") {
      ctx.fillStyle = "#263b3b";
      ctx.beginPath();
      ctx.ellipse(x, y + 8, 19, 7, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#777b78";
      ctx.beginPath();
      ctx.moveTo(x - 15, y + 4);
      ctx.lineTo(x - 8, y - 10);
      ctx.lineTo(x + 1, y - 5);
      ctx.lineTo(x + 10, y - 18);
      ctx.lineTo(x + 17, y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c5a36d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y - 29);
      ctx.lineTo(x + 12, y - 22);
      ctx.stroke();
      ctx.fillStyle = "#d8c28e";
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 28);
      ctx.lineTo(x + 13, y - 23);
      ctx.lineTo(x + 1, y - 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      continue;
    }
    ctx.fillStyle = "#263b3b";
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 23, 8, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#76543a";
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 1);
    ctx.lineTo(x - 12, y - 9);
    ctx.lineTo(x + 19, y - 7);
    ctx.lineTo(x + 24, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c29a61";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 6);
    ctx.lineTo(x + 15, y - 4);
    ctx.moveTo(x - 2, y - 8);
    ctx.lineTo(x + 3, y - 25);
    ctx.lineTo(x + 9, y - 17);
    ctx.stroke();
    ctx.fillStyle = state.lootedLandmarks?.has(landmark.id) ? "#6d7d69" : "#c89b56";
    ctx.fillRect(x - 7, y - 12, 12, 9);
    ctx.strokeStyle = "#453728";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 7, y - 12, 12, 9);
    ctx.restore();
  }

  if (state.mapClue === true && !state.discoveredLandmarks?.has("cache-1")) {
    const cache = (state.island.landmarks || []).find((landmark) => landmark.id === "cache-1");
    if (cache) {
      const marker = toScreen(cache.x, cache.y);
      const markerX = marker.x + offsetX;
      const markerY = marker.y + offsetY - 30;
      if (markerX >= viewLeft - 24 && markerY >= viewTop - 40 && markerX <= viewRight + 24 && markerY <= viewBottom + 24) {
        ctx.save();
        ctx.fillStyle = "rgba(244, 205, 112, 0.22)";
        ctx.beginPath(); ctx.arc(markerX, markerY, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#f4cd70"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(markerX, markerY, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#f4cd70";
        ctx.beginPath(); ctx.moveTo(markerX, markerY - 6); ctx.lineTo(markerX + 5, markerY); ctx.lineTo(markerX, markerY + 6); ctx.lineTo(markerX - 5, markerY); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  for (const resource of state.island.resources) {
    if (state.collected.has(resource.id)) continue;
    const point = toScreen(resource.x, resource.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < viewLeft - 40 || y < viewTop - 40 || x > viewRight + 40 || y > viewBottom + 40) continue;

    ctx.save();
    ctx.translate(x, y);
    drawPickupGround(ctx, resource.type === "wood" && resource.requiresTool === "stone_axe" ? 14 : 10);
    if (resource.type === "wood" && resource.requiresTool === "stone_axe") {

      const trunkGradient = ctx.createLinearGradient(-3, -18, 4, 2);
      trunkGradient.addColorStop(0, "#a17a4d");
      trunkGradient.addColorStop(0.55, "#765238");
      trunkGradient.addColorStop(1, "#4e392a");
      ctx.fillStyle = trunkGradient;
      ctx.beginPath();
      ctx.moveTo(-2, 1);
      ctx.lineTo(-3, -18);
      ctx.lineTo(3, -19);
      ctx.lineTo(4, 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c29a61";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-1, -15);
      ctx.lineTo(0, -2);
      ctx.stroke();

      const canopyGradient = ctx.createLinearGradient(-10, -33, 10, -13);
      canopyGradient.addColorStop(0, "#75a85e");
      canopyGradient.addColorStop(0.5, "#477d4a");
      canopyGradient.addColorStop(1, "#294d39");
      ctx.fillStyle = canopyGradient;
      ctx.beginPath();
      ctx.ellipse(0, -24, 13, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(-7, -21, 8, 6.5, -0.2, 0, Math.PI * 2);
      ctx.ellipse(7, -21, 8, 6.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(177, 207, 123, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-3, -28, 5, 3, -0.25, 0, Math.PI * 2);
      ctx.ellipse(6, -24, 3.5, 2.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (resource.type === "wood") {
      ctx.rotate(-0.35);
      const woodGradient = ctx.createLinearGradient(-10, -3, 10, 3);
      woodGradient.addColorStop(0, "#573b29");
      woodGradient.addColorStop(0.45, "#b18a58");
      woodGradient.addColorStop(1, "#68472f");
      ctx.fillStyle = woodGradient;
      ctx.fillRect(-10, -3, 20, 6);
      ctx.fillStyle = "#d1aa73";
      ctx.fillRect(-7, -2, 4, 4);
      ctx.strokeStyle = "#4d3526";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(10, 0, 2, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (resource.type === "driftwood") {
      ctx.rotate(-0.2);
      ctx.strokeStyle = "#795332"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(12, -3); ctx.stroke();
      ctx.strokeStyle = "#c29a61"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(8, -3); ctx.stroke();
    } else if (resource.type === "liana") {
      ctx.strokeStyle = "#6d9b4c"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-5, 5); ctx.quadraticCurveTo(8, -2, -2, -9); ctx.stroke();
      ctx.fillStyle = "#8ebd65"; ctx.beginPath(); ctx.ellipse(4, -4, 4, 2, -0.5, 0, Math.PI * 2); ctx.fill();
    } else if (resource.type === "stone") {
      const stoneGradient = ctx.createLinearGradient(-8, -8, 8, 3);
      stoneGradient.addColorStop(0, "#d0d5ca");
      stoneGradient.addColorStop(0.55, "#929b92");
      stoneGradient.addColorStop(1, "#59645e");
      ctx.fillStyle = stoneGradient;
      ctx.beginPath();
      ctx.moveTo(-9, 2);
      ctx.lineTo(-5, -8);
      ctx.lineTo(5, -9);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(225, 232, 216, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(3, -7);
      ctx.stroke();
    } else if (resource.type === "coconut") {
      const coconutGradient = ctx.createRadialGradient(-2, -6, 1, 1, -2, 8);
      coconutGradient.addColorStop(0, "#c49a5d");
      coconutGradient.addColorStop(0.65, "#8b6138");
      coconutGradient.addColorStop(1, "#4e3929");
      ctx.fillStyle = coconutGradient;
      ctx.beginPath();
      ctx.arc(0, -3, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(224, 192, 132, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-1, -4, 4.5, 3.8, 5.3);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#b6c58a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 3);
      ctx.lineTo(0, -8);
      ctx.lineTo(5, 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const item of state.groundItems || []) {
    const point = toScreen(item.x, item.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < viewLeft - 40 || y < viewTop - 40 || x > viewRight + 40 || y > viewBottom + 40) continue;
    ctx.save();
    ctx.fillStyle = "#182b30";
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9c99b";
    ctx.fillRect(x - 6, y - 9, 12, 10);
    ctx.fillStyle = "#6b5034";
    ctx.fillRect(x - 6, y - 9, 12, 3);
    ctx.restore();
  }

  for (const object of state.placedObjects || []) {
    const point = toScreen(object.x, object.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    const objectMargin = object.type === "raft" ? 180 : 55;
    if (x < viewLeft - objectMargin || y < viewTop - objectMargin || x > viewRight + objectMargin || y > viewBottom + objectMargin) continue;
    ctx.save();
    if (object.type === "campfire") {
      ctx.fillStyle = "#263a36";
      ctx.beginPath();
      ctx.ellipse(x, y + 5, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8c9290";
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i += 1) {
        const angle = i * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * 7, y + 3 + Math.sin(angle) * 4);
        ctx.lineTo(x + Math.cos(angle) * 14, y + 3 + Math.sin(angle) * 7);
        ctx.stroke();
      }
      if (object.lit === true && object.fuelSeconds > 0) {
        const flamePulse = Math.sin(state.worldTime * 8 + object.x * 2 + object.y) * 1.5;
        ctx.fillStyle = "#ffb34e";
        ctx.beginPath();
        ctx.moveTo(x, y - 18 - flamePulse);
        ctx.quadraticCurveTo(x + 12, y - 5, x + 2, y + 1);
        ctx.quadraticCurveTo(x - 9, y - 4, x, y - 18 - flamePulse);
        ctx.fill();
        ctx.fillStyle = "#fff0a0";
        ctx.beginPath();
        ctx.moveTo(x, y - 12 - flamePulse * 0.6);
        ctx.quadraticCurveTo(x + 5, y - 4, x, y - 1);
        ctx.quadraticCurveTo(x - 4, y - 5, x, y - 12 - flamePulse * 0.6);
        ctx.fill();
      } else {
        ctx.strokeStyle = "#4c382b";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - 7, y - 2);
        ctx.lineTo(x + 7, y + 2);
        ctx.moveTo(x - 6, y + 2);
        ctx.lineTo(x + 6, y - 2);
        ctx.stroke();
        ctx.fillStyle = object.fuelSeconds > 0 ? "#a96a3b" : "#554b43";
        ctx.beginPath();
        ctx.arc(x, y - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (object.type === "crab_trap") {
      ctx.fillStyle = "#493a2b";
      ctx.strokeStyle = "#c49a62";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 5);
      ctx.lineTo(x + 10, y + 5);
      ctx.moveTo(x - 10, y + 5);
      ctx.lineTo(x + 10, y - 5);
      ctx.stroke();
      ctx.fillStyle = Number.isFinite(object.readyAt) && state.worldTime >= object.readyAt ? "#e7a64e" : "#7c9a83";
      ctx.beginPath();
      ctx.arc(x, y - 2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (object.type === "raft") {
      const fallbackSize = object.size === 3 ? 3 : 2;
      const raftWidth = Number.isSafeInteger(object.width) && object.width >= 2 && object.width <= 6 ? object.width : fallbackSize;
      const raftHeight = Number.isSafeInteger(object.height) && object.height >= 2 && object.height <= 6 ? object.height : fallbackSize;
      const bob = Math.sin(state.worldTime * 2.4 + object.x + object.y) * 1.5;
      const heading = object.heading || { x: 1, y: 0 };
      const screenX = heading.x - heading.y;
      const screenY = heading.x + heading.y;
      const angle = Math.atan2(screenY, screenX);
      const centerOffsetX = TILE_W * (raftWidth - raftHeight) / 4;
      const centerOffsetY = TILE_H * (raftWidth + raftHeight) / 4;
      ctx.translate(x + centerOffsetX, y + centerOffsetY + bob);
      ctx.rotate(angle);
      ctx.scale(raftWidth / 2, raftHeight / 2);
      ctx.fillStyle = "rgba(10, 34, 39, 0.38)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 67, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#684a31";
      ctx.beginPath();
      ctx.moveTo(0, -34); ctx.lineTo(67, 0); ctx.lineTo(0, 34); ctx.lineTo(-67, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d0a16a"; ctx.lineWidth = 4;
      ctx.stroke();
      for (let i = -2; i <= 2; i += 1) {
        ctx.strokeStyle = i % 2 === 0 ? "#b98751" : "#93683f";
        ctx.lineWidth = 7; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-52, i * 10); ctx.lineTo(52, i * 10); ctx.stroke();
      }
      ctx.strokeStyle = "#d9bd8e"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-58, -19); ctx.lineTo(58, 19); ctx.moveTo(-58, 19); ctx.lineTo(58, -19); ctx.stroke();
      const paddle = Math.sin(state.worldTime * 9) * (state.activeRaftId === object.id ? 13 : 3);
      ctx.strokeStyle = "#e0c18c"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(30 + paddle, -30 - paddle * 0.25); ctx.stroke();
      ctx.fillStyle = "#e0c18c"; ctx.beginPath(); ctx.ellipse(30 + paddle, -30 - paddle * 0.25, 5, 12, angle, 0, Math.PI * 2); ctx.fill();
      if (object.anchored === true) {
        ctx.strokeStyle = "#c8d0d0";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 25);
        ctx.lineTo(0, 48);
        ctx.stroke();
        ctx.fillStyle = "#9ca9aa";
        ctx.strokeStyle = "#e0e5df";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 50, 7, Math.PI * 0.1, Math.PI * 0.9);
        ctx.lineTo(-11, 42);
        ctx.moveTo(0, 50);
        ctx.lineTo(11, 42);
        ctx.stroke();
      }
      if (state.activeRaftId === object.id) {
        ctx.fillStyle = "#d9e7d8"; ctx.beginPath(); ctx.arc(0, -3, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  const buildingLayer = (piece) => ({
    foundation: 0, wall: 1, door: 1, chest: 2, roof: 3
  }[piece.type] ?? 1);
  const orderedBuildings = [...(state.buildings || [])].sort((a, b) =>
    compareIsoDepth(a, b) || buildingLayer(a) - buildingLayer(b)
  );
  const foundationCells = new Set(orderedBuildings
    .filter((piece) => piece.type === "foundation")
    .map((piece) => piece.x + "," + piece.y));
  const interiorCells = new Set();
  const playerCell = Math.round(state.player.x) + "," + Math.round(state.player.y);
  const playerScreenPoint = toScreen(state.player.x, state.player.y);
  const playerOcclusionPoint = {
    x: playerScreenPoint.x + offsetX,
    y: playerScreenPoint.y + offsetY - 7
  };
  if (foundationCells.has(playerCell)) {
    const queue = [playerCell];
    interiorCells.add(playerCell);
    while (queue.length) {
      const current = queue.shift();
      const [cellX, cellY] = current.split(",").map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const neighbor = (cellX + dx) + "," + (cellY + dy);
        if (foundationCells.has(neighbor) && !interiorCells.has(neighbor)) {
          interiorCells.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
  }

  for (const piece of orderedBuildings) {
    const point = toScreen(piece.x, piece.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < viewLeft - 65 || y < viewTop - 65 || x > viewRight + 65 || y > viewBottom + 65) continue;
    const corners = [
      [x, y - TILE_H / 2], [x + TILE_W / 2, y],
      [x, y + TILE_H / 2], [x - TILE_W / 2, y]
    ];
    ctx.save();
    const isFrontWall = (piece.type === "wall" || piece.type === "door") &&
      (piece.rotation === 1 || piece.rotation === 2);
    const playerInRoom = interiorCells.has(piece.x + "," + piece.y);
    const wallStart = corners[piece.rotation];
    const wallEnd = corners[(piece.rotation + 1) % 4];
    const wallHeight = piece.type === "door" ? 29 : 34;
    const playerOverWallPanel = isFrontWall &&
      playerOcclusionPoint.y >= Math.min(wallStart[1], wallEnd[1]) - wallHeight &&
      playerOcclusionPoint.y <= Math.max(wallStart[1], wallEnd[1]) + 5 &&
      distanceToSegment(playerOcclusionPoint, wallStart, wallEnd) <= 12;
    // The projected avatar center can sit 16â32 px from the wall segment even
    // while standing on the tile immediately outside it. Use the world-grid
    // neighbor as a stable fallback so the foreground wall never hides the
    // player at normal movement positions.
    const playerOutsideBehindWall = isFrontWall && (
      (piece.rotation === 1 && playerCell === (piece.x + 1) + "," + piece.y) ||
      (piece.rotation === 2 && playerCell === piece.x + "," + (piece.y + 1))
    );
    // Interior X-ray fades the room's front walls. Outside, only the exact
    // foreground panel covering the avatar fades; the room stays concealed.
    if (isFrontWall && (playerInRoom || playerOverWallPanel || playerOutsideBehindWall)) {
      ctx.globalAlpha = playerInRoom ? 0.25 : 0.28;
    }

    if (piece.type === "foundation") {
      const reinforced = piece.upgradeLevel === 2;
      const depth = reinforced ? 9 : 7;
      const bottom = corners.map(([cx, cy]) => [cx, cy + depth]);
      // Dark, visible side faces give the floor a solid timber thickness.
      ctx.fillStyle = reinforced ? "#343d43" : "#493729";
      ctx.beginPath();
      ctx.moveTo(...corners[1]); ctx.lineTo(...corners[2]);
      ctx.lineTo(...bottom[2]); ctx.lineTo(...bottom[1]); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = reinforced ? "#414b51" : "#5b402c";
      ctx.beginPath();
      ctx.moveTo(...corners[2]); ctx.lineTo(...corners[3]);
      ctx.lineTo(...bottom[3]); ctx.lineTo(...bottom[2]); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = reinforced ? "#77838a" : "#896344";
      ctx.strokeStyle = reinforced ? "#c4d0d5" : "#d1a477";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(...corners[0]);
      for (let i = 1; i < corners.length; i += 1) ctx.lineTo(...corners[i]);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Four fitted deck boards with dark seams and warm grain highlights.
      const boards = [
        [[x - 18, y - 2], [x - 9, y - 7], [x - 9, y + 8], [x - 18, y + 3]],
        [[x - 8, y - 8], [x + 1, y - 13], [x + 1, y + 2], [x - 8, y + 7]],
        [[x + 2, y - 13], [x + 11, y - 8], [x + 11, y + 7], [x + 2, y + 2]],
        [[x + 12, y - 7], [x + 21, y - 2], [x + 21, y + 13], [x + 12, y + 8]]
      ];
      for (let i = 0; i < boards.length; i += 1) {
        ctx.fillStyle = reinforced ? (i % 2 ? "#8d999e" : "#69777e") : (i % 2 ? "#a77a4e" : "#986b43");
        ctx.strokeStyle = "#62452f";
        ctx.lineWidth = 1;
        ctx.beginPath();
        boards[i].forEach(([bx, by], index) => {
          if (index === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
        });
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(231, 190, 133, 0.48)";
        ctx.beginPath();
        ctx.moveTo(boards[i][0][0] + 2, boards[i][0][1] + 2);
        ctx.lineTo(boards[i][3][0] + 2, boards[i][3][1] + 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#e1bd87";
      for (const [nx, ny] of [[-17, 1], [-7, -4], [3, -9], [13, -4]]) {
        ctx.beginPath(); ctx.arc(x + nx, y + ny, 1.25, 0, Math.PI * 2); ctx.fill();
      }
    } else if (piece.type === "chest") {
      const topY = y - 10;
      ctx.fillStyle = "#70472c";
      ctx.strokeStyle = "#d1a16c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 15, topY);
      ctx.lineTo(x, topY - 8);
      ctx.lineTo(x + 15, topY);
      ctx.lineTo(x, topY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#98643b";
      ctx.beginPath();
      ctx.moveTo(x - 15, topY);
      ctx.lineTo(x, topY + 8);
      ctx.lineTo(x, y + 8);
      ctx.lineTo(x - 15, y);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 15, topY);
      ctx.lineTo(x, topY + 8);
      ctx.lineTo(x, y + 8);
      ctx.lineTo(x + 15, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#e0bd8e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, topY - 7); ctx.lineTo(x, y + 7);
      ctx.moveTo(x - 4, topY + 6); ctx.lineTo(x - 4, y + 5);
      ctx.moveTo(x + 4, topY + 6); ctx.lineTo(x + 4, y + 5);
      ctx.stroke();
      ctx.fillStyle = "#e4c17e";
      ctx.fillRect(x - 2, y - 1, 4, 5);
    } else {
      const edge = piece.rotation;
      const start = corners[edge];
      const end = corners[(edge + 1) % 4];
      const isDoor = piece.type === "door";
      const reinforced = !isDoor && piece.upgradeLevel === 2;
      const height = isDoor ? 29 : 34;
      const topStart = [start[0], start[1] - height];
      const topEnd = [end[0], end[1] - height];
      const midX = (start[0] + end[0]) / 2;
      const midY = (start[1] + end[1]) / 2;

      // A real vertical panel replaces the old thin edge-only wall strokes.
      ctx.lineJoin = "round";
      ctx.fillStyle = reinforced ? "#65747a" : "#805333";
      ctx.strokeStyle = "#3e3027";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(...start); ctx.lineTo(...end);
      ctx.lineTo(...topEnd); ctx.lineTo(...topStart);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      for (let plank = 1; plank < 5; plank += 1) {
        const t = plank / 5;
        const bx = start[0] + (end[0] - start[0]) * t;
        const by = start[1] + (end[1] - start[1]) * t;
        ctx.strokeStyle = plank % 2 ? "#b17b49" : "#68452f";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx, by - 2); ctx.lineTo(bx, by - height + 2); ctx.stroke();
        ctx.strokeStyle = "rgba(232, 190, 132, 0.62)";
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(bx + 1, by - 5); ctx.lineTo(bx + 1, by - height + 5); ctx.stroke();
      }

      ctx.strokeStyle = reinforced ? "#aebbc0" : "#d0a06a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(...start); ctx.lineTo(...topStart);
      ctx.moveTo(...end); ctx.lineTo(...topEnd);
      ctx.moveTo(...topStart); ctx.lineTo(...topEnd);
      ctx.stroke();
      ctx.strokeStyle = "#4d3829";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(start[0], start[1] - 8); ctx.lineTo(end[0], end[1] - 8); ctx.stroke();

      if (isDoor) {
        ctx.fillStyle = "#2c2922";
        ctx.beginPath();
        ctx.moveTo(start[0] + 5, start[1] - 3);
        ctx.lineTo(end[0] - 5, end[1] - 3);
        ctx.lineTo(end[0] - 5, end[1] - height + 4);
        ctx.lineTo(start[0] + 5, start[1] - height + 4);
        ctx.closePath(); ctx.fill();
        if (piece.open === true) {
          ctx.fillStyle = "#98663d"; ctx.strokeStyle = "#e0bd8e"; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(start[0] + 5, start[1] - height + 4);
          ctx.lineTo(start[0] + 11, start[1] - height + 4);
          ctx.lineTo(start[0] + 11, start[1] - 4);
          ctx.lineTo(start[0] + 5, start[1] - 4);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = "#98663d"; ctx.strokeStyle = "#e0bd8e"; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(start[0] + 7, start[1] - 5);
          ctx.lineTo(end[0] - 7, end[1] - 5);
          ctx.lineTo(end[0] - 7, end[1] - height + 6);
          ctx.lineTo(start[0] + 7, start[1] - height + 6);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#68452f"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(midX, midY - height + 7); ctx.lineTo(midX, midY - 6); ctx.stroke();
          ctx.fillStyle = "#f0d092"; ctx.beginPath();
          ctx.arc(midX + (edge === 0 || edge === 2 ? 3 : -3), midY - height / 2, 2, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.strokeStyle = "rgba(61, 43, 30, 0.78)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(start[0] + 8, start[1] - 9); ctx.lineTo(end[0] - 8, end[1] - height + 9);
        ctx.moveTo(start[0] + 8, start[1] - height + 9); ctx.lineTo(end[0] - 8, end[1] - 9);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(239, 204, 151, 0.78)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(...topStart); ctx.lineTo(...topEnd); ctx.stroke();
    }
    ctx.restore();
  }


  // Render each connected roof footprint as one continuous raised thatch canopy.
  const roofPieces = orderedBuildings.filter((piece) => piece.type === "roof");
  const roofByCell = new Map(roofPieces.map((piece) => [piece.x + "," + piece.y, piece]));
  const visitedRoofCells = new Set();
  if (!state.visualEffects) state.visualEffects = {};
  if (!state.visualEffects.roofAlpha) state.visualEffects.roofAlpha = {};
  if (!Number.isFinite(state.visualEffects.roofAlphaTime)) state.visualEffects.roofAlphaTime = performance.now();
  const roofFadeNow = performance.now();
  const roofFadeDt = Math.max(0, Math.min(0.1, (roofFadeNow - state.visualEffects.roofAlphaTime) / 1000));
  state.visualEffects.roofAlphaTime = roofFadeNow;
  let playerRoofOcclusion = false;
  const playerWorldPoint = toScreen(state.player.x, state.player.y);
  const playerRoofProbe = { x: playerWorldPoint.x + offsetX, y: playerWorldPoint.y + offsetY - 7 };
  for (const seed of roofPieces) {
    const seedKey = seed.x + "," + seed.y;
    if (visitedRoofCells.has(seedKey)) continue;
    const queue = [seed];
    const group = [];
    visitedRoofCells.add(seedKey);
    while (queue.length) {
      const current = queue.shift();
      group.push(current);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = (current.x + dx) + "," + (current.y + dy);
        const next = roofByCell.get(key);
        if (next && !visitedRoofCells.has(key)) {
          visitedRoofCells.add(key);
          queue.push(next);
        }
      }
    }
    const minX = Math.min(...group.map((p) => p.x));
    const maxX = Math.max(...group.map((p) => p.x));
    const minY = Math.min(...group.map((p) => p.y));
    const maxY = Math.max(...group.map((p) => p.y));
    const worldCorners = [
      [minX - 0.5, minY - 0.5], [maxX + 0.5, minY - 0.5],
      [maxX + 0.5, maxY + 0.5], [minX - 0.5, maxY + 0.5]
    ];
    const corners = worldCorners.map(([wx, wy]) => {
      const p = toScreen(wx, wy); return [p.x + offsetX, p.y + offsetY];
    });
    const center = toScreen((minX + maxX) / 2, (minY + maxY) / 2);
    const cx = center.x + offsetX;
    const cy = center.y + offsetY;
    const span = Math.max(maxX - minX + 1, maxY - minY + 1);
    const peak = [cx, cy - 25 - span * 9];
    const inside = group.some((p) => Math.round(state.player.x) === p.x && Math.round(state.player.y) === p.y);
    const roofPolygon = corners;
    const playerOverRoof = isPointInsidePolygon(playerRoofProbe, roofPolygon);
    if (!inside && playerOverRoof) playerRoofOcclusion = true;
    const doorApproach = orderedBuildings.some((door) =>
      door.type === "door" && door.open === true &&
      Math.hypot(state.player.x - door.x, state.player.y - door.y) <= 1.35 &&
      group.some((roof) => Math.abs(roof.x - door.x) + Math.abs(roof.y - door.y) <= 2)
    );
    const targetAlpha = inside || doorApproach ? 0 : 0.95;
    const roofKey = seed.x + "," + seed.y;
    const previousAlpha = Number.isFinite(state.visualEffects.roofAlpha[roofKey])
      ? state.visualEffects.roofAlpha[roofKey] : 0.95;
    const alpha = previousAlpha + (targetAlpha - previousAlpha) * (1 - Math.exp(-roofFadeDt * 10));
    state.visualEffects.roofAlpha[roofKey] = alpha;
    const faceColors = ["#9a6037", "#80502f", "#70452d", "#8b5734"];
    const thatchColors = ["#c18a50", "#a87543", "#96633a", "#b47d48"];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = "rgba(22, 24, 19, 0.42)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 7;
    for (let face = 0; face < 4; face += 1) {
      const a = corners[face];
      const b = corners[(face + 1) % 4];
      ctx.fillStyle = faceColors[face];
      ctx.strokeStyle = "#4e3829";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...peak); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    for (let face = 0; face < 4; face += 1) {
      const a = corners[face]; const b = corners[(face + 1) % 4];
      for (let row = 1; row <= 5; row += 1) {
        const t = row / 6; const inset = 1 - t;
        ctx.strokeStyle = thatchColors[face];
        ctx.globalAlpha = alpha * (0.66 - row * 0.05);
        ctx.lineWidth = Math.max(1.2, 3.2 - row * 0.25);
        ctx.beginPath();
        ctx.moveTo(a[0] * inset + peak[0] * t + 2, a[1] * inset + peak[1] * t + 1);
        ctx.lineTo(b[0] * inset + peak[0] * t - 2, b[1] * inset + peak[1] * t + 1);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#493426"; ctx.lineWidth = 5; ctx.lineJoin = "round";
    ctx.beginPath();
    corners.forEach(([px, py], index) => index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
    ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = "#d1a06a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 3, peak[1] + 2); ctx.lineTo(cx + 3, peak[1] + 2); ctx.stroke();
    ctx.restore();
  }
  if (state.buildUpgradePreview) {
    const point = toScreen(state.buildUpgradePreview.x, state.buildUpgradePreview.y);
    ctx.save(); ctx.strokeStyle = state.buildUpgradePreview.valid ? "#8ff0b2" : "#f28d7e";
    ctx.lineWidth = 3; ctx.setLineDash([5, 3]); ctx.beginPath();
    ctx.ellipse(point.x + offsetX, point.y + offsetY, 26, 13, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  const buildPreviews = Array.isArray(state.buildLinePreview) && state.buildLinePreview.length
    ? state.buildLinePreview
    : state.buildPreview ? [state.buildPreview] : [];
  for (const preview of buildPreviews) {
    const ghostTiles = preview.plan?.tiles?.length ? preview.plan.tiles : [{ x: preview.x, y: preview.y }];
    for (const tile of ghostTiles) {
      const point = toScreen(tile.x, tile.y);
      const x = point.x + offsetX;
      const y = point.y + offsetY;
      if (x <= -55 || y <= -55 || x >= width + 55 || y >= height + 55) continue;
      drawGhostDiamond(ctx, x, y, preview.valid, 0.48);
    }
  }

  const effects = state.visualEffects || {};
  for (const footprint of effects.footprints || []) {
    const age = state.worldTime - footprint.time;
    if (age < 0 || age > 5) continue;
    const point = toScreen(footprint.x, footprint.y);
    ctx.save();
    ctx.globalAlpha = (1 - age / 5) * 0.34;
    ctx.translate(point.x + offsetX, point.y + offsetY + 4);
    ctx.rotate(Math.atan2(footprint.facing?.y || 0, footprint.facing?.x || 1));
    ctx.fillStyle = "#b49d7a";
    ctx.beginPath();
    ctx.ellipse(-4, 0, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(4, 0, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  effects.footprints = (effects.footprints || []).filter((item) => state.worldTime - item.time <= 5);

  for (const wake of effects.wakes || []) {
    const age = state.worldTime - wake.time;
    if (age < 0 || age > 2.1) continue;
    const point = toScreen(wake.x, wake.y);
    const dx = (wake.dx - wake.dy) * TILE_W / 2;
    const dy = (wake.dx + wake.dy) * TILE_H / 2;
    const length = 8 + age * 18;
    const spread = 4 + age * 11;
    const magnitude = Math.hypot(dx, dy) || 1;
    const ux = dx / magnitude, uy = dy / magnitude;
    const px = -uy, py = ux;
    ctx.save();
    ctx.globalAlpha = (1 - age / 2.1) * 0.62;
    ctx.strokeStyle = "rgba(235,250,245,.9)";
    ctx.lineWidth = 1.3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(point.x + offsetX, point.y + offsetY);
    ctx.lineTo(point.x + offsetX - ux * length + px * spread, point.y + offsetY - uy * length + py * spread);
    ctx.moveTo(point.x + offsetX, point.y + offsetY);
    ctx.lineTo(point.x + offsetX - ux * length - px * spread, point.y + offsetY - uy * length - py * spread);
    ctx.stroke();
    ctx.restore();
  }
  effects.wakes = (effects.wakes || []).filter((item) => state.worldTime - item.time <= 2.1);

  for (const impact of effects.impacts || []) {
    const age = state.worldTime - impact.time;
    if (age < 0 || age > impact.duration) continue;
    const point = toScreen(impact.x, impact.y);
    const shake = age < impact.shakeDuration ? Math.sin(age * 130) * 2.2 * (1 - age / impact.shakeDuration) : 0;
    ctx.save();
    ctx.translate(point.x + offsetX + shake, point.y + offsetY);
    ctx.globalAlpha = Math.max(0, 1 - age / impact.duration);
    ctx.strokeStyle = impact.type === "stone" ? "#d9e2df" : "#f1d09a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -17, 7 + age * 12, 0, Math.PI * 2);
    ctx.stroke();
    const colors = impact.type === "stone"
      ? ["#d9e2df", "#a9b5b2", "#71817d"]
      : ["#e6c18a", "#b9814e", "#8e5d38"];
    for (let i = 0; i < 7; i += 1) {
      const angle = (Math.PI * 2 * i) / 7 + 0.4;
      const travel = 8 + age * 15;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * travel, -17 + Math.sin(angle) * travel - age * 5, Math.max(0.7, 2 - age), 0, Math.PI * 2);
      ctx.fill();
    }
    const barWidth = 26;
    ctx.fillStyle = "rgba(12,20,18,.8)";
    ctx.fillRect(-barWidth / 2, -37, barWidth, 4);
    ctx.fillStyle = "#d9a36d";
    ctx.fillRect(-barWidth / 2, -37, barWidth * (impact.hp / impact.maxHp), 4);
    ctx.restore();
  }
  effects.impacts = (effects.impacts || []).filter((item) => state.worldTime - item.time <= item.duration);

  const playerPoint = toScreen(state.player.x, state.player.y);
  const playerScreenX = playerPoint.x + offsetX;
  const playerScreenY = playerPoint.y + offsetY;
  const playerRenderMotion = getPlayerRenderMotion(state);
  // Keep the main-game survivor visually aligned with the articulated Engine Lab rig.
  drawPlayerRig(ctx, playerScreenX, playerScreenY, playerRenderMotion);

  // Outside the structure, reveal only the avatar when its screen position is
  // covered by the roof silhouette. The roof and all interior objects remain opaque.
  if (playerRoofOcclusion) {
    const revealY = playerScreenY - 19;
    ctx.save();
    const glow = ctx.createRadialGradient(playerScreenX, revealY, 3, playerScreenX, revealY, 28);
    glow.addColorStop(0, "rgba(211, 239, 230, 0.24)");
    glow.addColorStop(1, "rgba(211, 239, 230, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(playerScreenX, revealY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 244, 235, 0.88)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(playerScreenX, revealY, 10, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (state.player.stealth) {
    ctx.strokeStyle = "#cce9a0aa";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(playerScreenX, playerScreenY, 75, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  drawLightingOverlay(ctx, width, height, playerScreenX, playerScreenY, state.worldTime);
  drawCampfireGlows(ctx, width, height, state, offsetX, offsetY, zoom);
  const damageFlash = Number(effects.damageUntil) > state.worldTime
    ? Math.max(0, (effects.damageUntil - state.worldTime) / 0.22) : 0;
  const coldAmount = Math.max(0, Math.min(1, (38 - (state.player.temperature ?? 75)) / 38));
  if (damageFlash > 0 || coldAmount > 0.01) {
    const vignette = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.24, width / 2, height / 2, Math.max(width, height) * 0.72);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, damageFlash > 0
      ? `rgba(190,35,38,${0.38 * damageFlash})`
      : `rgba(105,190,235,${0.28 * coldAmount})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }
  const nightOpacity = getNightOpacity(state.worldTime);
  if (nightOpacity > 0.08) {
    // A restrained post-lighting edge keeps discovered landmarks readable at night
    // without illuminating the surrounding terrain or revealing hidden locations.
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);
    ctx.strokeStyle = `rgba(221, 198, 145, ${0.12 + nightOpacity * 0.24})`;
    ctx.lineWidth = 1.15;
    for (const landmark of state.island.landmarks || []) {
      if (landmark.requiresDiscovery && !state.discoveredLandmarks?.has(landmark.id)) continue;
      const point = toScreen(landmark.x, landmark.y);
      const x = point.x + offsetX;
      const y = point.y + offsetY;
      if (x < viewLeft - 55 || y < viewTop - 55 || x > viewRight + 55 || y > viewBottom + 55) continue;
      const radiusX = landmark.type === "cave" || landmark.type === "camp" ? 27 :
        landmark.type === "lookout" ? 21 : landmark.type === "map_bottle" ? 16 : 24;
      const radiusY = landmark.type === "map_bottle" ? 5 : 8;
      ctx.beginPath();
      ctx.ellipse(x, y + 8, radiusX, radiusY, -0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
