/**
 * Baseline renderer for engine-lab only.
 * It is deliberately simple and will be benchmarked against WebGL/PixiJS.
 */
export class Canvas2DRenderer {
  constructor(canvas, { tileWidth = 48, tileHeight = 24 } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") {
      throw new TypeError("Canvas2DRenderer requires a canvas");
    }
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });
    if (!this.context) throw new Error("Canvas 2D context is unavailable");
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.dpr = 1;
    this.lastDrawCount = 0;
  }

  resize(cssWidth, cssHeight, dpr = 1) {
    if (![cssWidth, cssHeight, dpr].every(Number.isFinite) ||
        cssWidth <= 0 || cssHeight <= 0 || dpr <= 0) {
      throw new RangeError("Invalid renderer dimensions or device pixel ratio");
    }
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
    const ctx = this.context;
    const halfW = this.tileWidth / 2;
    const halfH = this.tileHeight / 2;
    ctx.beginPath();
    ctx.moveTo(x, y - halfH);
    ctx.lineTo(x + halfW, y);
    ctx.lineTo(x, y + halfH);
    ctx.lineTo(x - halfW, y);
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

  drawTile(x, y, material, elevation = 0) {
    const palette = {
      water: "#285f70",
      sand: "#bba778",
      grass: "#557d54",
      rock: "#777d7a"
    };
    const screenY = y - elevation * 7;
    this.drawDiamond(x, screenY, palette[material] ?? palette.grass, "rgba(12,30,30,.16)");
  }

  drawTree(x, y, scale = 1) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(0,0,0,.24)";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 3, 10 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#654c37";
    ctx.fillRect(x - 2 * scale, y - 19 * scale, 4 * scale, 20 * scale);
    ctx.fillStyle = "#285a43";
    ctx.beginPath();
    ctx.ellipse(x, y - 23 * scale, 11 * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#477a51";
    ctx.beginPath();
    ctx.ellipse(x - 4 * scale, y - 28 * scale, 7 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    this.lastDrawCount += 1;
  }

  drawPlayer(x, y) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d8e1e4";
    ctx.beginPath();
    ctx.arc(x, y - 11, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d17a43";
    ctx.fillRect(x - 4, y - 7, 8, 11);
    this.lastDrawCount += 1;
  }
}
