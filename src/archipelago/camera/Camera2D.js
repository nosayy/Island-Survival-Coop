import { worldToScreen as projectIso, screenToWorld as unprojectIso, worldToTile } from "../math/isometric.js";

export class Camera2D {
  constructor({ x = 0, y = 0, zoom = 1, minZoom = 0.5, maxZoom = 2, tileWidth = 48, tileHeight = 24, elevationStep = 7 } = {}) {
    const values = [x, y, zoom, minZoom, maxZoom, tileWidth, tileHeight, elevationStep];
    if (!values.every(Number.isFinite) || minZoom <= 0 || maxZoom < minZoom ||
        zoom < minZoom || zoom > maxZoom || tileWidth <= 0 || tileHeight <= 0 || elevationStep < 0) {
      throw new RangeError("Invalid isometric camera configuration");
    }
    this.x = x;
    this.y = y;
    this.zoom = zoom;
    this.minZoom = minZoom;
    this.maxZoom = maxZoom;
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
    this.elevationStep = elevationStep;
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

  setPosition(projectedX, projectedY) {
    if (![projectedX, projectedY].every(Number.isFinite)) throw new TypeError("Camera position must be finite");
    this.x = projectedX;
    this.y = projectedY;
  }

  screenToProjectedWorld(screenX, screenY) {
    if (![screenX, screenY].every(Number.isFinite)) throw new TypeError("Screen coordinates must be finite");
    return {
      x: (screenX - this.viewportWidth / 2) / this.zoom + this.x,
      y: (screenY - this.viewportHeight / 2) / this.zoom + this.y
    };
  }

  projectedWorldToScreen(projectedX, projectedY) {
    if (![projectedX, projectedY].every(Number.isFinite)) throw new TypeError("Projected world coordinates must be finite");
    return {
      x: (projectedX - this.x) * this.zoom + this.viewportWidth / 2,
      y: (projectedY - this.y) * this.zoom + this.viewportHeight / 2
    };
  }

  worldToScreenInto(out,worldX,worldY,elevation=0) {
    const projectedX=(worldX-worldY)*this.tileWidth/2;
    const projectedY=(worldX+worldY)*this.tileHeight/2-elevation*this.elevationStep;
    out.x=(projectedX-this.x)*this.zoom+this.viewportWidth/2;
    out.y=(projectedY-this.y)*this.zoom+this.viewportHeight/2;
    return out;
  }

  screenToWorldInto(out,screenX,screenY,elevation=0) {
    const px=(screenX-this.viewportWidth/2)/this.zoom+this.x;
    const py=(screenY-this.viewportHeight/2)/this.zoom+this.y+elevation*this.elevationStep;
    const lx=px/(this.tileWidth/2),ly=py/(this.tileHeight/2);
    out.x=(lx+ly)/2;out.y=(ly-lx)/2;return out;
  }

  getVisibleWorldBoundsInto(out,padding=0) {
    const sx0=-this.viewportWidth/2/this.zoom+this.x;
    const sx1=this.viewportWidth/2/this.zoom+this.x;
    const sy0=-this.viewportHeight/2/this.zoom+this.y;
    const sy1=this.viewportHeight/2/this.zoom+this.y;
    const ax=sx0/(this.tileWidth/2),ay=sy0/(this.tileHeight/2);
    const bx=sx1/(this.tileWidth/2),by=sy0/(this.tileHeight/2);
    const cx=sx1/(this.tileWidth/2),cy=sy1/(this.tileHeight/2);
    const dx=sx0/(this.tileWidth/2),dy=sy1/(this.tileHeight/2);
    const x0=(ax+ay)/2,x1=(bx+by)/2,x2=(cx+cy)/2,x3=(dx+dy)/2;
    const y0=(ay-ax)/2,y1=(by-bx)/2,y2=(cy-cx)/2,y3=(dy-dx)/2;
    out.minX=Math.min(x0,x1,x2,x3)-padding;out.maxX=Math.max(x0,x1,x2,x3)+padding;
    out.minY=Math.min(y0,y1,y2,y3)-padding;out.maxY=Math.max(y0,y1,y2,y3)+padding;return out;
  }

  worldToScreen(worldX, worldY, { elevation = 0 } = {}) {
    const projected = projectIso(worldX, worldY, {
      tileWidth: this.tileWidth, tileHeight: this.tileHeight,
      elevationStep: this.elevationStep, elevation
    });
    return this.projectedWorldToScreen(projected.x, projected.y);
  }

  screenToWorld(screenX, screenY, { elevation = 0 } = {}) {
    const projected = this.screenToProjectedWorld(screenX, screenY);
    return unprojectIso(projected.x, projected.y, {
      tileWidth: this.tileWidth, tileHeight: this.tileHeight,
      elevationStep: this.elevationStep, elevation
    });
  }

  screenToTile(screenX, screenY, options = {}) {
    const world = this.screenToWorld(screenX, screenY, options);
    return worldToTile(world.x, world.y);
  }

  setZoom(zoom, anchorX = this.viewportWidth / 2, anchorY = this.viewportHeight / 2) {
    if (![zoom, anchorX, anchorY].every(Number.isFinite)) throw new TypeError("Zoom and anchor must be finite");
    const nextZoom = Math.min(this.maxZoom, Math.max(this.minZoom, zoom));
    const anchorWorld = this.screenToProjectedWorld(anchorX, anchorY);
    this.zoom = nextZoom;
    const after = this.screenToProjectedWorld(anchorX, anchorY);
    this.x += anchorWorld.x - after.x;
    this.y += anchorWorld.y - after.y;
    return this.zoom;
  }

  panScreen(deltaX, deltaY) {
    if (![deltaX, deltaY].every(Number.isFinite)) throw new TypeError("Pan delta must be finite");
    this.x -= deltaX / this.zoom;
    this.y -= deltaY / this.zoom;
  }

  updateFollow(target, deltaSeconds, { smoothing = 8, lookAhead = 0.35 } = {}) {
    if (!target || ![target.x, target.y, deltaSeconds, smoothing, lookAhead].every(Number.isFinite) ||
        deltaSeconds < 0 || smoothing < 0 || lookAhead < 0) {
      throw new TypeError("Invalid camera follow target or settings");
    }
    const elevation = Number.isFinite(target.elevation) ? target.elevation : 0;
    const velocityX = Number.isFinite(target.velocityX) ? target.velocityX : 0;
    const velocityY = Number.isFinite(target.velocityY) ? target.velocityY : 0;
    const projected = projectIso(target.x, target.y, {
      tileWidth: this.tileWidth, tileHeight: this.tileHeight,
      elevationStep: this.elevationStep, elevation
    });
    const ahead = projectIso(target.x + velocityX * lookAhead, target.y + velocityY * lookAhead, {
      tileWidth: this.tileWidth, tileHeight: this.tileHeight,
      elevationStep: this.elevationStep, elevation
    });
    const desiredX = ahead.x;
    const desiredY = ahead.y;
    const alpha = 1 - Math.exp(-smoothing * Math.min(deltaSeconds, 0.1));
    const previousX = this.x;
    const previousY = this.y;
    this.x += (desiredX - this.x) * alpha;
    this.y += (desiredY - this.y) * alpha;
    return Math.abs(this.x - previousX) > 1e-5 || Math.abs(this.y - previousY) > 1e-5;
  }

  getVisibleWorldBounds(padding = 0) {
    if (!Number.isFinite(padding) || padding < 0) throw new RangeError("Padding must be finite and non-negative");
    const corners = [
      this.screenToWorld(0, 0),
      this.screenToWorld(this.viewportWidth, 0),
      this.screenToWorld(this.viewportWidth, this.viewportHeight),
      this.screenToWorld(0, this.viewportHeight)
    ];
    const xs = corners.map(point => point.x);
    const ys = corners.map(point => point.y);
    return {
      minX: Math.min(...xs) - padding,
      minY: Math.min(...ys) - padding,
      maxX: Math.max(...xs) + padding,
      maxY: Math.max(...ys) + padding
    };
  }

  getCenterWorld() {
    return this.screenToWorld(this.viewportWidth / 2, this.viewportHeight / 2);
  }
}
