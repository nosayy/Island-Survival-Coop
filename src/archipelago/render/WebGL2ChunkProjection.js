/**
 * Camera/world projection helpers for the isolated WebGL2 chunk renderer.
 * Chunk geometry is authored in chunk-local projected pixels, while cached
 * textures are composited into camera-relative clip-space rectangles.
 */

function finite(values, label) {
  if (!values.every(Number.isFinite)) throw new TypeError(label + " must be finite");
}

export function worldToChunkClip({
  worldX, worldY, chunkX, chunkY, chunkSize,
  tileWidth = 48, tileHeight = 24, elevation = 0,
  elevationStep = 7, wz = 0, marginX, marginY,
  textureWidth, textureHeight
} = {}) {
  finite([worldX, worldY, chunkX, chunkY, chunkSize, tileWidth, tileHeight,
    elevation, elevationStep, wz, marginX, marginY, textureWidth, textureHeight],
    "Chunk projection values");
  if (!Number.isInteger(chunkX) || !Number.isInteger(chunkY) ||
      !Number.isInteger(chunkSize) || chunkSize < 1 ||
      tileWidth <= 0 || tileHeight <= 0 || elevationStep < 0 ||
      !Number.isInteger(textureWidth) || !Number.isInteger(textureHeight) ||
      textureWidth < 1 || textureHeight < 1 || marginX < 0 || marginY < 0) {
    throw new RangeError("Invalid chunk projection dimensions or coordinates");
  }

  const localX = worldX - chunkX * chunkSize;
  const localY = worldY - chunkY * chunkSize;
  const pixelX = (localX - localY) * tileWidth / 2 + marginX;
  const pixelY = (localX + localY) * tileHeight / 2 -
    elevation * elevationStep - wz + marginY;

  return {
    x: pixelX / textureWidth * 2 - 1,
    y: 1 - pixelY / textureHeight * 2
  };
}

export function getChunkCompositeRect({
  camera, chunkX, chunkY, chunkSize,
  textureWidth, textureHeight, marginX, marginY,
  viewportWidth = camera?.viewportWidth,
  viewportHeight = camera?.viewportHeight
} = {}) {
  if (!camera || typeof camera.worldToScreen !== "function") {
    throw new TypeError("A Camera2D-compatible camera is required");
  }
  finite([chunkX, chunkY, chunkSize, textureWidth, textureHeight,
    marginX, marginY, viewportWidth, viewportHeight], "Chunk composite values");
  if (!Number.isInteger(chunkX) || !Number.isInteger(chunkY) ||
      !Number.isInteger(chunkSize) || chunkSize < 1 ||
      !Number.isInteger(textureWidth) || !Number.isInteger(textureHeight) ||
      textureWidth < 1 || textureHeight < 1 || marginX < 0 || marginY < 0 ||
      viewportWidth <= 0 || viewportHeight <= 0 ||
      !Number.isFinite(camera.zoom) || camera.zoom <= 0) {
    throw new RangeError("Invalid chunk composite dimensions or camera viewport");
  }

  const origin = camera.worldToScreen(chunkX * chunkSize, chunkY * chunkSize);
  const left = origin.x - marginX * camera.zoom;
  const top = origin.y - marginY * camera.zoom;
  const width = textureWidth * camera.zoom;
  const height = textureHeight * camera.zoom;
  const rect = [
    left / viewportWidth * 2 - 1,
    1 - (top + height) / viewportHeight * 2,
    width / viewportWidth * 2,
    height / viewportHeight * 2
  ];
  if (!rect.every(Number.isFinite) || rect[2] <= 0 || rect[3] <= 0) {
    throw new RangeError("Chunk projection produced an invalid clip-space rectangle");
  }
  return rect;
}
