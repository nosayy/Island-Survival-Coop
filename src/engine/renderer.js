import { TILE_W, TILE_H, toScreen, drawDiamond } from "./iso.js";
import { drawLightingOverlay } from "./lighting.js";
export { getNightOpacity } from "./lighting.js";

const COLORS = {
  grass: "#477b59",
  sand: "#c5ae78",
  rock: "#777d70"
};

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

  const camera = toScreen(state.player.x, state.player.y);
  const offsetX = width / 2 - camera.x;
  const offsetY = height / 2 - camera.y;
  ctx.fillStyle = "#397f91";
  ctx.fillRect(0, 0, width, height);

  for (const tile of state.island.tiles) {
    const point = toScreen(tile.x, tile.y);
    const screenX = point.x + offsetX;
    const screenY = point.y + offsetY;
    if (screenX < -TILE_W || screenY < -TILE_H || screenX > width + TILE_W || screenY > height + TILE_H) continue;
    drawDiamond(ctx, screenX, screenY, COLORS[tile.type], tile.type === "sand" ? "#d4c18e" : "#345f48");
  }

  for (const landmark of state.island.landmarks || []) {
    if (landmark.requiresDiscovery && !state.discoveredLandmarks?.has(landmark.id)) continue;
    const point = toScreen(landmark.x, landmark.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < -55 || y < -55 || x > width + 55 || y > height + 55) continue;
    ctx.save();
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
      if (markerX >= -24 && markerY >= -40 && markerX <= width + 24 && markerY <= height + 24) {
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
    if (x < -40 || y < -40 || x > width + 40 || y > height + 40) continue;

    ctx.save();
    ctx.translate(x, y);
    if (resource.type === "wood" && resource.requiresTool === "stone_axe") {
      ctx.fillStyle = "rgba(25, 45, 34, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, 5, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#765238";
      ctx.fillRect(-3, -18, 6, 22);
      ctx.fillStyle = "#a47a4c";
      ctx.fillRect(-1, -16, 2, 18);
      ctx.fillStyle = "#315d3d";
      ctx.beginPath();
      ctx.arc(0, -25, 12, 0, Math.PI * 2);
      ctx.arc(-7, -20, 8, 0, Math.PI * 2);
      ctx.arc(7, -20, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#57834c";
      ctx.beginPath();
      ctx.arc(-3, -28, 5, 0, Math.PI * 2);
      ctx.arc(6, -23, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (resource.type === "wood") {
      ctx.rotate(-0.35);
      ctx.fillStyle = "#795332";
      ctx.fillRect(-10, -3, 20, 6);
      ctx.fillStyle = "#b18a58";
      ctx.fillRect(-7, -3, 4, 6);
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
      ctx.fillStyle = "#aeb6b1";
      ctx.beginPath();
      ctx.moveTo(-9, 2);
      ctx.lineTo(-5, -8);
      ctx.lineTo(5, -9);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fill();
    } else if (resource.type === "coconut") {
      ctx.fillStyle = "#8b6138";
      ctx.beginPath();
      ctx.arc(0, -3, 7, 0, Math.PI * 2);
      ctx.fill();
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
    if (x < -40 || y < -40 || x > width + 40 || y > height + 40) continue;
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
    if (x < -objectMargin || y < -objectMargin || x > width + objectMargin || y > height + objectMargin) continue;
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
      ctx.fillStyle = "#ffb34e";
      ctx.beginPath();
      ctx.moveTo(x, y - 18);
      ctx.quadraticCurveTo(x + 12, y - 5, x + 2, y + 1);
      ctx.quadraticCurveTo(x - 9, y - 4, x, y - 18);
      ctx.fill();
      ctx.fillStyle = "#fff0a0";
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.quadraticCurveTo(x + 5, y - 4, x, y - 1);
      ctx.quadraticCurveTo(x - 4, y - 5, x, y - 12);
      ctx.fill();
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

  for (const piece of state.buildings || []) {
    const point = toScreen(piece.x, piece.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < -55 || y < -55 || x > width + 55 || y > height + 55) continue;
    const corners = [
      [x, y - TILE_H / 2], [x + TILE_W / 2, y],
      [x, y + TILE_H / 2], [x - TILE_W / 2, y]
    ];
    ctx.save();
    if (piece.type === "foundation") {
      ctx.fillStyle = "#72563d";
      ctx.strokeStyle = "#c29a68";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(...corners[0]);
      for (let i = 1; i < corners.length; i += 1) ctx.lineTo(...corners[i]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#4d3b2d";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - TILE_W / 4, y);
      ctx.lineTo(x + TILE_W / 4, y);
      ctx.moveTo(x, y - TILE_H / 4);
      ctx.lineTo(x, y + TILE_H / 4);
      ctx.stroke();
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
      ctx.moveTo(x, topY - 7);
      ctx.lineTo(x, y + 7);
      ctx.moveTo(x - 4, topY + 6);
      ctx.lineTo(x - 4, y + 5);
      ctx.moveTo(x + 4, topY + 6);
      ctx.lineTo(x + 4, y + 5);
      ctx.stroke();
      ctx.fillStyle = "#e4c17e";
      ctx.fillRect(x - 2, y - 1, 4, 5);
    } else if (piece.type === "roof") {
      const playerInside = Math.round(state.player.x) === piece.x && Math.round(state.player.y) === piece.y;
      ctx.globalAlpha = playerInside ? 0.2 : 0.82;
      ctx.fillStyle = "rgba(91, 67, 45, 0.78)";
      ctx.strokeStyle = "#d1a878";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(...corners[0]);
      for (let i = 1; i < corners.length; i += 1) ctx.lineTo(...corners[i]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#e0bd8e";
      ctx.beginPath();
      ctx.moveTo(...corners[0]);
      ctx.lineTo(...corners[2]);
      ctx.stroke();
    } else {
      const edge = piece.rotation;
      const start = corners[edge];
      const end = corners[(edge + 1) % 4];
      const height = piece.type === "door" ? 16 : 22;
      ctx.strokeStyle = "#3e2d20";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(start[0], start[1]);
      ctx.lineTo(end[0], end[1]);
      ctx.stroke();
      ctx.strokeStyle = piece.type === "door" ? "#b88a55" : "#9c7048";
      ctx.lineWidth = 5;
      ctx.beginPath();
      if (piece.type === "door" && piece.open === true) {
        ctx.moveTo(start[0], start[1] - height);
        ctx.lineTo(x, y - height);
      } else {
        ctx.moveTo(start[0], start[1] - height);
        ctx.lineTo(end[0], end[1] - height);
      }
      ctx.stroke();
      ctx.strokeStyle = "#d4ad78";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(start[0], start[1]);
      ctx.lineTo(start[0], start[1] - height);
      if (piece.type !== "door" || piece.open !== true) {
        ctx.moveTo(end[0], end[1]);
        ctx.lineTo(end[0], end[1] - height);
      }
      ctx.stroke();
      if (piece.type === "door") {
        ctx.fillStyle = "#e0c18c";
        ctx.beginPath();
        ctx.arc(piece.open === true ? x : (start[0] + end[0]) / 2,
          piece.open === true ? y - height / 2 : (start[1] + end[1]) / 2 - height / 2,
          2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (state.buildPreview) {
    const preview = state.buildPreview;
    const point = toScreen(preview.x, preview.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x > -55 && y > -55 && x < width + 55 && y < height + 55) {
      ctx.save();
      const color = preview.valid ? "rgba(110, 235, 155, 0.62)" : "rgba(235, 90, 75, 0.62)";
      const corners = [
        [x, y - TILE_H / 2], [x + TILE_W / 2, y],
        [x, y + TILE_H / 2], [x - TILE_W / 2, y]
      ];
      if (preview.type === "foundation" || preview.type === "roof" || preview.type === "chest") {
        ctx.fillStyle = color;
        ctx.strokeStyle = preview.valid ? "#c8ffd7" : "#ffd0c9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(...corners[0]);
        for (let i = 1; i < corners.length; i += 1) ctx.lineTo(...corners[i]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        const a = corners[preview.rotation];
        const b = corners[(preview.rotation + 1) % 4];
        ctx.strokeStyle = color;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1] - 18);
        ctx.lineTo(b[0], b[1] - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.fillStyle = "#0005";
  ctx.beginPath();
  ctx.ellipse(0, 8, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d8e6dd";
  ctx.beginPath();
  ctx.arc(0, -7, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3b6870";
  ctx.fillRect(-6, -2, 12, 14);
  ctx.fillStyle = "#172b30";
  ctx.fillRect(-5, 9, 4, 7);
  ctx.fillRect(2, 9, 4, 7);
  ctx.restore();

  if (state.player.stealth) {
    ctx.strokeStyle = "#cce9a0aa";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 75, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawLightingOverlay(ctx, width, height, width / 2, height / 2, state.worldTime);
}
