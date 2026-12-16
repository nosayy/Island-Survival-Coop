import { TILE_W, TILE_H, toScreen, drawDiamond } from "./iso.js";

const COLORS = {
  grass: "#477b59",
  sand: "#c5ae78",
  rock: "#777d70"
};

export function getNightOpacity(worldTime) {
  const cycleSeconds = ((worldTime % 1200) + 1200) % 1200;
  const transitionSeconds = 45;
  const maximumOpacity = 0.48;

  // Dawn: darkness fades out during the first 45 seconds of the new day.
  if (cycleSeconds < transitionSeconds) {
    return maximumOpacity * (1 - cycleSeconds / transitionSeconds);
  }

  // Full daylight between dawn and dusk.
  if (cycleSeconds < 600 - transitionSeconds) return 0;

  // Dusk: darkness fades in during the final 45 seconds of daytime.
  if (cycleSeconds < 600) {
    return maximumOpacity * ((cycleSeconds - (600 - transitionSeconds)) / transitionSeconds);
  }

  // Full night lasts until the next dawn.
  return maximumOpacity;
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

  for (const resource of state.island.resources) {
    if (state.collected.has(resource.id)) continue;
    const point = toScreen(resource.x, resource.y);
    const x = point.x + offsetX;
    const y = point.y + offsetY;
    if (x < -40 || y < -40 || x > width + 40 || y > height + 40) continue;

    ctx.save();
    ctx.translate(x, y);
    if (resource.type === "wood") {
      ctx.rotate(-0.35);
      ctx.fillStyle = "#795332";
      ctx.fillRect(-10, -3, 20, 6);
      ctx.fillStyle = "#b18a58";
      ctx.fillRect(-7, -3, 4, 6);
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

  const nightOpacity = getNightOpacity(state.worldTime);
  if (nightOpacity > 0) {
    ctx.fillStyle = "rgba(5, 12, 28, " + nightOpacity.toFixed(3) + ")";
    ctx.fillRect(0, 0, width, height);
  }
}
