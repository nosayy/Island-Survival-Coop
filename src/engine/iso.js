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
