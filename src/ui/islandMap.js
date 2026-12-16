const MAP_COLORS = {
  grass: "#527c58",
  sand: "#bca477",
  rock: "#727c80",
  water: "#244d63"
};

export function drawIslandMap(ctx, island, player, discoveredLandmarks = new Set(), mapClue = false) {
  if (!ctx || !island || !Array.isArray(island.tiles) || !Number.isFinite(island.size) || island.size < 1) {
    return false;
  }

  const size = island.size;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const cell = Math.min(width, height) / size;
  const offsetX = (width - cell * size) / 2;
  const offsetY = (height - cell * size) / 2;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#132b36";
  ctx.fillRect(0, 0, width, height);

  for (const tile of island.tiles) {
    if (!Number.isInteger(tile.x) || !Number.isInteger(tile.y)) continue;
    ctx.fillStyle = MAP_COLORS[tile.type] || MAP_COLORS.grass;
    ctx.fillRect(offsetX + tile.x * cell, offsetY + tile.y * cell, Math.ceil(cell), Math.ceil(cell));
  }

  for (const landmark of island.landmarks || []) {
    if (!discoveredLandmarks.has(landmark.id)) continue;
    const x = offsetX + (landmark.x + .5) * cell;
    const y = offsetY + (landmark.y + .5) * cell;
    ctx.fillStyle = "#f4d28a";
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.2, cell * .22), 0, Math.PI * 2);
    ctx.fill();
  }

  if (mapClue === true) {
    const cache = (island.landmarks || []).find((landmark) =>
      landmark.type === "cache" && !discoveredLandmarks.has(landmark.id)
    );
    if (cache && Number.isFinite(cache.x) && Number.isFinite(cache.y)) {
      const x = offsetX + (cache.x + .5) * cell;
      const y = offsetY + (cache.y + .5) * cell;
      ctx.strokeStyle = "#f4d28a";
      ctx.lineWidth = Math.max(1.5, cell * .12);
      ctx.setLineDash([Math.max(2, cell * .2), Math.max(2, cell * .16)]);
      ctx.beginPath();
      ctx.arc(x, y, Math.max(4, cell * .42), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  if (Number.isFinite(player?.x) && Number.isFinite(player?.y)) {
    const x = offsetX + (player.x + .5) * cell;
    const y = offsetY + (player.y + .5) * cell;
    ctx.fillStyle = "#f5fff7";
    ctx.strokeStyle = "#183d34";
    ctx.lineWidth = Math.max(1.5, cell * .12);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3, cell * .34), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  return true;
}
