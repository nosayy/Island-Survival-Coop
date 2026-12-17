export const TILE_W = 64;
export const TILE_H = 32;
export function toScreen(x, y) {
  return { x: (x - y) * TILE_W / 2, y: (x + y) * TILE_H / 2 };
}
export function drawDiamond(ctx, x, y, fill, stroke = null) {
  ctx.beginPath();
  ctx.moveTo(x, y - TILE_H / 2);
  ctx.lineTo(x + TILE_W / 2, y);
  ctx.lineTo(x, y + TILE_H / 2);
  ctx.lineTo(x - TILE_W / 2, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}


/** Sorts isometric objects by their projected ground depth (southward screen Y). */
export function compareIsoDepth(a, b) {
  if (!a || !b || !Number.isFinite(a.x) || !Number.isFinite(a.y) ||
      !Number.isFinite(b.x) || !Number.isFinite(b.y)) return 0;
  return (a.x + a.y) - (b.x + b.y) || a.y - b.y || a.x - b.x;
}


/** Converts a screen-space point into the nearest world tile around a camera anchor. */
export function fromScreen(screenX, screenY, cameraX, cameraY, zoom = 1) {
  if (![screenX, screenY, cameraX, cameraY, zoom].every(Number.isFinite) || zoom <= 0) return null;
  const x = screenX / zoom;
  const y = screenY / zoom;
  const tileX = (x / (TILE_W / 2) + y / (TILE_H / 2)) / 2;
  const tileY = (y / (TILE_H / 2) - x / (TILE_W / 2)) / 2;
  return { x: Math.round(cameraX + tileX), y: Math.round(cameraY + tileY) };
}

/** Draws an isometric ghost footprint without mutating world state. */
export function drawGhostDiamond(ctx, x, y, valid, alpha = 0.48) {
  const corners = [
    [x, y - TILE_H / 2], [x + TILE_W / 2, y],
    [x, y + TILE_H / 2], [x - TILE_W / 2, y]
  ];
  ctx.save();
  ctx.fillStyle = valid ? `rgba(110,235,155,${alpha})` : `rgba(235,90,75,${alpha})`;
  ctx.strokeStyle = valid ? "#c8ffd7" : "#ffd0c9";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(...corners[0]);
  for (let i = 1; i < corners.length; i += 1) ctx.lineTo(...corners[i]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
