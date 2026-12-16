export function intersectsViewportRect(x, y, halfWidth, halfHeight, viewportWidth, viewportHeight) {
  return x + halfWidth >= 0 && x - halfWidth <= viewportWidth &&
    y + halfHeight >= 0 && y - halfHeight <= viewportHeight;
}

export function getTerrainCullVerticalBounds(baseY, tileHeight, elevationStep, zoom, cornerElevations, sideDrop = 0) {
  const maxCornerElevation = Array.isArray(cornerElevations) && cornerElevations.length
    ? Math.max(0, ...cornerElevations.filter(Number.isFinite))
    : 0;
  const halfTileHeight = tileHeight * zoom / 2;
  const topExtent = halfTileHeight + maxCornerElevation * elevationStep * zoom + 2;
  const bottomExtent = halfTileHeight + Math.max(0, sideDrop) * elevationStep * zoom + 2;
  return {
    centerY: baseY + (bottomExtent - topExtent) / 2,
    halfHeight: (topExtent + bottomExtent) / 2
  };
}

const MATERIALS = Object.freeze({
  water: "#285f70", sand: "#bba778", grass: "#557d54", rock: "#777d7a"
});

export function buildElevationFaces(
  x, baseY, tileWidth, tileHeight, elevation, eastDrop = 0, southDrop = 0, cornerElevations = null, elevationStep = 7
) {
  const halfW = tileWidth / 2;
  const halfH = tileHeight / 2;
  const corners = Array.isArray(cornerElevations) && cornerElevations.length === 4
    ? cornerElevations.map(value => Math.max(0, Number.isFinite(value) ? value : elevation))
    : [elevation, elevation, elevation, elevation];
  const north = [x, baseY - halfH - corners[0] * elevationStep];
  const east = [x + halfW, baseY - corners[1] * elevationStep];
  const south = [x, baseY + halfH - corners[2] * elevationStep];
  const west = [x - halfW, baseY - corners[3] * elevationStep];
  const faces = [];
  if (eastDrop > 0.65) {
    const drop = eastDrop * elevationStep;
    faces.push({ side: "east", points: [east, south, [south[0], south[1] + drop], [east[0], east[1] + drop]] });
  }
  if (southDrop > 0.65) {
    const drop = southDrop * elevationStep;
    faces.push({ side: "south", points: [south, west, [west[0], west[1] + drop], [south[0], south[1] + drop]] });
  }
  return faces;
}

export class Canvas2DRenderer {
  constructor(canvas, { tileWidth = 48, tileHeight = 24, elevationStep = 7 } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("Canvas2DRenderer requires a canvas");
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!this.context) throw new Error("Canvas 2D context is unavailable");
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.elevationStep = elevationStep;
    this.dpr = 1;
    this.zoom = 1;
    this.lastDrawCount = 0;
  }

  resize(cssWidth, cssHeight, dpr = 1) {
    if (![cssWidth, cssHeight, dpr].every(Number.isFinite) || cssWidth <= 0 || cssHeight <= 0 || dpr <= 0) {
      throw new RangeError("Invalid renderer dimensions or device pixel ratio");
    }
    this.dpr = Math.min(dpr, 2);
    this.canvas.width = Math.round(cssWidth * this.dpr);
    this.canvas.height = Math.round(cssHeight * this.dpr);
    this.canvas.style.width = cssWidth + "px";
    this.canvas.style.height = cssHeight + "px";
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setZoom(zoom) {
    if (!Number.isFinite(zoom) || zoom <= 0) throw new RangeError("Renderer zoom must be positive");
    this.zoom = zoom;
  }

  snap(value) {
    return Math.round(value * this.dpr) / this.dpr;
  }

  clear(width, height) {
    this.context.fillStyle = "#183c49";
    this.context.fillRect(0, 0, width, height);
    this.lastDrawCount = 0;
  }

  drawDiamond(x, y, fill, stroke = null) {
    const ctx = this.context;
    const halfW = this.tileWidth * this.zoom / 2;
    const halfH = this.tileHeight * this.zoom / 2;
    ctx.beginPath();
    ctx.moveTo(this.snap(x), this.snap(y - halfH));
    ctx.lineTo(this.snap(x + halfW), this.snap(y));
    ctx.lineTo(this.snap(x), this.snap(y + halfH));
    ctx.lineTo(this.snap(x - halfW), this.snap(y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    this.lastDrawCount += 1;
  }

  drawTile(x, baseY, material, elevation = 0, eastDrop = 0, southDrop = 0, cornerElevations = null) {
    const ctx = this.context;
    const zoom = this.zoom;
    const tileWidth = this.tileWidth * zoom;
    const tileHeight = this.tileHeight * zoom;
    const step = this.elevationStep * zoom;
    const faces = buildElevationFaces(
      x, baseY, tileWidth, tileHeight, elevation, eastDrop, southDrop, cornerElevations, step
    );
    for (const face of faces) {
      ctx.beginPath();
      face.points.forEach(([px, py], index) => {
        const sx = this.snap(px), sy = this.snap(py);
        if (index) ctx.lineTo(sx, sy);
        else ctx.moveTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = face.side === "east" ? "#4c514d" : "#62675e";
      ctx.fill();
      this.lastDrawCount += 1;
    }

    const corners = Array.isArray(cornerElevations) && cornerElevations.length === 4
      ? cornerElevations.map(value => Math.max(0, Number.isFinite(value) ? value : elevation))
      : [elevation, elevation, elevation, elevation];
    const halfW = tileWidth / 2;
    const halfH = tileHeight / 2;
    const points = [
      [x, baseY - halfH - corners[0] * step],
      [x + halfW, baseY - corners[1] * step],
      [x, baseY + halfH - corners[2] * step],
      [x - halfW, baseY - corners[3] * step]
    ].map(([px, py]) => [this.snap(px), this.snap(py)]);

    const centerX = points.reduce((sum, point) => sum + point[0], 0) / 4;
    const centerY = points.reduce((sum, point) => sum + point[1], 0) / 4;
    const coverage = 0.6;
    ctx.beginPath();
    points.forEach(([px, py], index) => {
      const dx = px - centerX, dy = py - centerY;
      const length = Math.hypot(dx, dy) || 1;
      const sx = px + dx / length * coverage;
      const sy = py + dy / length * coverage;
      const snappedX = this.snap(sx);
      const snappedY = this.snap(sy);
      if (index) ctx.lineTo(snappedX, snappedY);
      else ctx.moveTo(snappedX, snappedY);
    });
    ctx.closePath();
    ctx.fillStyle = MATERIALS[material] ?? MATERIALS.grass;
    ctx.fill();
    this.lastDrawCount += 1;
  }

  drawTree(x, y, scale = 1) {
    const ctx = this.context;
    const size = scale * this.zoom;
    ctx.fillStyle = "rgba(0,0,0,.24)";
    ctx.beginPath();
    ctx.ellipse(x + 4 * size, y + 3 * size, 10 * size, 4 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#654c37";
    ctx.fillRect(x - 2 * size, y - 19 * size, 4 * size, 20 * size);
    ctx.fillStyle = "#285a43";
    ctx.beginPath();
    ctx.ellipse(x, y - 23 * size, 11 * size, 16 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#477a51";
    ctx.beginPath();
    ctx.ellipse(x - 4 * size, y - 28 * size, 7 * size, 10 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    this.lastDrawCount += 1;
  }

  drawWall(x, y) {
    const ctx = this.context;
    const size = this.zoom;
    const left = [x - 12 * size, y - 6 * size];
    const right = [x + 12 * size, y + 6 * size];
    const rightTop = [right[0], right[1] - 12 * size];
    const leftTop = [left[0], left[1] - 12 * size];
    ctx.beginPath();
    ctx.moveTo(left[0], left[1]);
    ctx.lineTo(right[0], right[1]);
    ctx.lineTo(rightTop[0], rightTop[1]);
    ctx.lineTo(leftTop[0], leftTop[1]);
    ctx.closePath();
    ctx.fillStyle = "#79583b";
    ctx.fill();
    ctx.strokeStyle = "rgba(25,28,24,.65)";
    ctx.lineWidth = Math.max(0.7, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftTop[0], leftTop[1]);
    ctx.lineTo(rightTop[0], rightTop[1]);
    ctx.strokeStyle = "#c29a65";
    ctx.stroke();
    this.lastDrawCount += 1;
  }

  drawPlayer(x, y) {
    const ctx = this.context;
    const size = this.zoom;
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2 * size, 6 * size, 3 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d8e1e4";
    ctx.beginPath();
    ctx.arc(x, y - 11 * size, 5 * size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d17a43";
    ctx.fillRect(x - 4 * size, y - 7 * size, 8 * size, 11 * size);
    this.lastDrawCount += 1;
  }
}
