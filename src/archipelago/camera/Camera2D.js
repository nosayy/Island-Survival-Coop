/**
 * Renderer-agnostic camera in world-pixel coordinates.
 * Screen coordinates are CSS pixels; the renderer applies device pixel ratio.
 */
export class Camera2D {
  constructor({ x = 0, y = 0, zoom = 1, minZoom = 0.5, maxZoom = 2.5 } = {}) {
    if (![x, y, zoom, minZoom, maxZoom].every(Number.isFinite) ||
        minZoom <= 0 || maxZoom < minZoom || zoom < minZoom || zoom > maxZoom) {
      throw new RangeError("Invalid camera configuration");
    }
    this.x = x;
    this.y = y;
    this.zoom = zoom;
    this.minZoom = minZoom;
    this.maxZoom = maxZoom;
    this.viewportWidth = 0;
    this.viewportHeight = 0;
  }

  resize(width, height) {
    if (![width, height].every(Number.isFinite) || width < 0 || height < 0) {
      throw new RangeError("Viewport dimensions must be finite and non-negative");
    }
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  setPosition(x, y) {
    if (![x, y].every(Number.isFinite)) {
      throw new TypeError("Camera position must be finite");
    }
    this.x = x;
    this.y = y;
  }

  setZoom(zoom, anchorX = this.viewportWidth / 2, anchorY = this.viewportHeight / 2) {
    if (![zoom, anchorX, anchorY].every(Number.isFinite)) {
      throw new TypeError("Zoom and anchor must be finite");
    }
    const nextZoom = Math.min(this.maxZoom, Math.max(this.minZoom, zoom));
    const worldAnchor = this.screenToWorld(anchorX, anchorY);
    this.zoom = nextZoom;
    const after = this.screenToWorld(anchorX, anchorY);
    this.x += worldAnchor.x - after.x;
    this.y += worldAnchor.y - after.y;
    return this.zoom;
  }

  panScreen(deltaX, deltaY) {
    if (![deltaX, deltaY].every(Number.isFinite)) {
      throw new TypeError("Pan delta must be finite");
    }
    this.x -= deltaX / this.zoom;
    this.y -= deltaY / this.zoom;
  }

  worldToScreen(worldX, worldY) {
    return {
      x: (worldX - this.x) * this.zoom + this.viewportWidth / 2,
      y: (worldY - this.y) * this.zoom + this.viewportHeight / 2
    };
  }

  screenToWorld(screenX, screenY) {
    return {
      x: (screenX - this.viewportWidth / 2) / this.zoom + this.x,
      y: (screenY - this.viewportHeight / 2) / this.zoom + this.y
    };
  }

  getVisibleWorldBounds(padding = 0) {
    if (!Number.isFinite(padding) || padding < 0) {
      throw new RangeError("Padding must be finite and non-negative");
    }
    const halfWidth = this.viewportWidth / (2 * this.zoom);
    const halfHeight = this.viewportHeight / (2 * this.zoom);
    return {
      minX: this.x - halfWidth - padding,
      minY: this.y - halfHeight - padding,
      maxX: this.x + halfWidth + padding,
      maxY: this.y + halfHeight + padding
    };
  }
}
