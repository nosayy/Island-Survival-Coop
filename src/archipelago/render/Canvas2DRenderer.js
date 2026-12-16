/**
 * Baseline renderer for engine-lab only.
 * It is deliberately simple and will be benchmarked against WebGL/PixiJS.
 */
export function buildElevationFaces(
  x, baseY, tileWidth, tileHeight, elevation, eastDrop = 0, southDrop = 0, cornerElevations = null
) {
  const halfW = tileWidth / 2;
  const halfH = tileHeight / 2;
  const step = 7;
  const corners = Array.isArray(cornerElevations) && cornerElevations.length === 4
    ? cornerElevations.map(value => Math.max(0, Number.isFinite(value) ? value : elevation))
    : [elevation, elevation, elevation, elevation];
  const north = [x, baseY - halfH - corners[0] * step];
  const east = [x + halfW, baseY - corners[1] * step];
  const south = [x, baseY + halfH - corners[2] * step];
  const west = [x - halfW, baseY - corners[3] * step];
  const faces = [];
  if (eastDrop > 0.65) {
    const drop = eastDrop * step;
    faces.push({
      side: "east",
      points: [east, south, [south[0], south[1] + drop], [east[0], east[1] + drop]]
    });
  }
  if (southDrop > 0.65) {
    const drop = southDrop * step;
    faces.push({
      side: "south",
      points: [south, west, [west[0], west[1] + drop], [south[0], south[1] + drop]]
    });
  }
  return faces;
}

export class Canvas2DRenderer {
  constructor(canvas, { tileWidth = 48, tileHeight = 24 } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("Canvas2DRenderer requires a canvas");
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });
    if (!this.context) throw new Error("Canvas 2D context is unavailable");
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.dpr = 1;
    this.lastDrawCount = 0;
  }
  resize(cssWidth, cssHeight, dpr = 1) {
    if (![cssWidth, cssHeight, dpr].every(Number.isFinite) || cssWidth <= 0 || cssHeight <= 0 || dpr <= 0) throw new RangeError("Invalid renderer dimensions or device pixel ratio");
    this.dpr = Math.min(dpr, 2);
    this.canvas.width = Math.round(cssWidth * this.dpr);
    this.canvas.height = Math.round(cssHeight * this.dpr);
    this.canvas.style.width = cssWidth + "px";
    this.canvas.style.height = cssHeight + "px";
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }
  clear(width, height) {
    const ctx = this.context;
    ctx.fillStyle = "#183c49";
    ctx.fillRect(0, 0, width, height);
    this.lastDrawCount = 0;
  }
  drawDiamond(x, y, fill, stroke = null) {
    const ctx = this.context, halfW = this.tileWidth / 2, halfH = this.tileHeight / 2;
    ctx.beginPath(); ctx.moveTo(x, y - halfH); ctx.lineTo(x + halfW, y);
    ctx.lineTo(x, y + halfH); ctx.lineTo(x - halfW, y); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.7; ctx.stroke(); }
    this.lastDrawCount += 1;
  }
  drawTile(x, baseY, material, elevation = 0, eastDrop = 0, southDrop = 0, cornerElevations = null) {
    const palette = { water: "#285f70", sand: "#bba778", grass: "#557d54", rock: "#777d7a" };
    const ctx = this.context;
    const faces = buildElevationFaces(x, baseY, this.tileWidth, this.tileHeight, elevation, eastDrop, southDrop, cornerElevations);
    for (const face of faces) {
      ctx.beginPath();
      face.points.forEach(([px, py], index) => index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
      ctx.closePath();
      ctx.fillStyle = face.side === "east" ? "#4c514d" : "#62675e";
      ctx.fill();
      ctx.strokeStyle = "rgba(12,30,30,.22)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
      this.lastDrawCount += 1;
    }
    const corners = Array.isArray(cornerElevations) && cornerElevations.length === 4
      ? cornerElevations.map(value => Math.max(0, Number.isFinite(value) ? value : elevation))
      : [elevation, elevation, elevation, elevation];
    const halfW = this.tileWidth / 2, halfH = this.tileHeight / 2, step = 7;
    const points = [
      [x, baseY - halfH - corners[0] * step],
      [x + halfW, baseY - corners[1] * step],
      [x, baseY + halfH - corners[2] * step],
      [x - halfW, baseY - corners[3] * step]
    ];
    // Expand the surface by a fraction of a CSS pixel. Separate antialiased
    // polygon fills can otherwise expose hairline gaps when the camera zooms.
    const centerX = points.reduce((sum, point) => sum + point[0], 0) / 4;
    const centerY = points.reduce((sum, point) => sum + point[1], 0) / 4;
    const coverage = 0.45;
    const coveredPoints = points.map(([px, py]) => {
      const dx = px - centerX, dy = py - centerY;
      const length = Math.hypot(dx, dy) || 1;
      return [px + dx / length * coverage, py + dy / length * coverage];
    });
    ctx.beginPath();
    coveredPoints.forEach(([px, py], index) => index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
    ctx.closePath();
    ctx.fillStyle = palette[material] ?? palette.grass;
    ctx.fill();
    this.lastDrawCount += 1;
  }
  drawTree(x, y, scale = 1) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.beginPath(); ctx.ellipse(x + 4, y + 3, 10 * scale, 4 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#654c37"; ctx.fillRect(x - 2 * scale, y - 19 * scale, 4 * scale, 20 * scale);
    ctx.fillStyle = "#285a43"; ctx.beginPath(); ctx.ellipse(x, y - 23 * scale, 11 * scale, 16 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#477a51"; ctx.beginPath(); ctx.ellipse(x - 4 * scale, y - 28 * scale, 7 * scale, 10 * scale, 0, 0, Math.PI * 2); ctx.fill();
    this.lastDrawCount += 1;
  }
  drawPlayer(x, y) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + 2, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d8e1e4"; ctx.beginPath(); ctx.arc(x, y - 11, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d17a43"; ctx.fillRect(x - 4, y - 7, 8, 11);
    this.lastDrawCount += 1;
  }
}
