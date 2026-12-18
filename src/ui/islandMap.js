const TERRAIN = {
  grass: ["#587d58", "#628660", "#4d7352"],
  sand: ["#d2b982", "#c5a970", "#dfc995"],
  rock: ["#737f7c", "#87918b", "#66736f"],
  water: "#173b4b"
};

function terrainColor(tile) {
  const palette = TERRAIN[tile.type] || TERRAIN.grass;
  return typeof palette === "string" ? palette : palette[Math.abs((tile.x * 17 + tile.y * 31) % palette.length)];
}

export function drawIslandMap(ctx, island, player, discoveredLandmarks = new Set(), mapClue = false, view = {}) {
  if (!ctx || !island || !Array.isArray(island.tiles) || !Number.isFinite(island.size) || island.size < 1) return false;
  const size = island.size;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const zoom = Number.isFinite(view.zoom) ? Math.max(1, Math.min(2.4, view.zoom)) : 1;
  const cell = Math.min(width, height) / size * zoom;
  const scaledSize = cell * size;
  const maxPanX = Math.max(width * .25, (scaledSize - width) / 2);
  const maxPanY = Math.max(height * .25, (scaledSize - height) / 2);
  const panX = Number.isFinite(view.panX) ? Math.max(-maxPanX, Math.min(maxPanX, view.panX)) : 0;
  const panY = Number.isFinite(view.panY) ? Math.max(-maxPanY, Math.min(maxPanY, view.panY)) : 0;
  const offsetX = (width - scaledSize) / 2 + panX;
  const offsetY = (height - scaledSize) / 2 + panY;
  const mapCenterX = offsetX + scaledSize / 2;
  const mapCenterY = offsetY + scaledSize / 2;
  const tileByPosition = new Map(island.tiles.map((tile) => [tile.x + "," + tile.y, tile]));

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#102f40";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(113,169,174,.13)";
  ctx.lineWidth = Math.max(1, cell * .035);
  for (let ring = 1; ring <= 5; ring += 1) {
    ctx.beginPath();
    ctx.arc(mapCenterX, mapCenterY, cell * size * ring * .105, 0, Math.PI * 2);
    ctx.stroke();
  }

  const exploredTiles = view.exploredTiles instanceof Set ? view.exploredTiles : null;
  for (const tile of island.tiles) {
    if (!Number.isInteger(tile.x) || !Number.isInteger(tile.y)) continue;
    if (exploredTiles && !exploredTiles.has(tile.x + "," + tile.y)) continue;
    const x = offsetX + tile.x * cell;
    const y = offsetY + tile.y * cell;
    const inset = Math.max(.35, cell * .035);
    ctx.fillStyle = terrainColor(tile);
    ctx.fillRect(x + inset, y + inset, Math.max(1, cell - inset * 2), Math.max(1, cell - inset * 2));
    if (tile.type === "grass" && (tile.x * 7 + tile.y * 11) % 9 === 0) {
      ctx.fillStyle = "rgba(30,67,48,.28)";
      ctx.fillRect(x + cell * .34, y + cell * .35, Math.max(1, cell * .12), Math.max(1, cell * .12));
    } else if (tile.type === "rock" && (tile.x + tile.y) % 4 === 0) {
      ctx.fillStyle = "rgba(235,235,213,.24)";
      ctx.fillRect(x + cell * .28, y + cell * .3, Math.max(1, cell * .2), Math.max(1, cell * .08));
    }
  }

  // Hand-inked sand outline where land touches the sea.
  ctx.fillStyle = "#e5d2a4";
  const edge = Math.max(1, cell * .09);
  for (const tile of island.tiles) {
    if (!Number.isInteger(tile.x) || !Number.isInteger(tile.y) || tile.type === "water") continue;
    if (exploredTiles && !exploredTiles.has(tile.x + "," + tile.y)) continue;
    const x = offsetX + tile.x * cell;
    const y = offsetY + tile.y * cell;
    const neighbors = [[0,-1],[1,0],[0,1],[-1,0]];
    for (const [dx,dy] of neighbors) {
      const neighbor = tileByPosition.get((tile.x + dx) + "," + (tile.y + dy));
      if (neighbor && neighbor.type !== "water") continue;
      if (dx === 0 && dy === -1) ctx.fillRect(x, y, cell, edge);
      else if (dx === 1) ctx.fillRect(x + cell - edge, y, edge, cell);
      else if (dy === 1) ctx.fillRect(x, y + cell - edge, cell, edge);
      else ctx.fillRect(x, y, edge, cell);
    }
  }

  for (const landmark of island.landmarks || []) {
    if (!discoveredLandmarks.has(landmark.id) || !Number.isFinite(landmark.x) || !Number.isFinite(landmark.y)) continue;
    const x = offsetX + (landmark.x + .5) * cell;
    const y = offsetY + (landmark.y + .5) * cell;
    const color = landmark.type === "wreck" ? "#e5c27b" : landmark.type === "camp" ? "#e99b68" : landmark.type === "lookout" ? "#dce5d2" : "#f1d78e";
    ctx.fillStyle = "#183c3d";
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3.2, cell * .34), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.1, cell * .21), 0, Math.PI * 2);
    ctx.fill();
  }

  if (mapClue === true) {
    const cache = (island.landmarks || []).find((landmark) => landmark.type === "cache" && !discoveredLandmarks.has(landmark.id));
    if (cache && Number.isFinite(cache.x) && Number.isFinite(cache.y)) {
      const x = offsetX + (cache.x + .5) * cell;
      const y = offsetY + (cache.y + .5) * cell;
      ctx.strokeStyle = "#f5d47f";
      ctx.lineWidth = Math.max(1.5, cell * .12);
      ctx.setLineDash([Math.max(2, cell * .2), Math.max(2, cell * .16)]);
      ctx.beginPath();
      ctx.arc(x, y, Math.max(5, cell * .48), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  if (Number.isFinite(player?.x) && Number.isFinite(player?.y)) {
    const x = offsetX + player.x * cell;
    const y = offsetY + player.y * cell;
    const radius = Math.max(4, cell * .38);
    ctx.fillStyle = "#f7f2dc";
    ctx.strokeStyle = "#173b43";
    ctx.lineWidth = Math.max(1.5, cell * .12);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#315d61";
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.5, radius * .36), 0, Math.PI * 2);
    ctx.fill();
  }
  return true;
}
