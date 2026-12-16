export const MIN_CAMERA_ZOOM = 0.75;
export const MAX_CAMERA_ZOOM = 1.6;

export function clampCameraZoom(value) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_CAMERA_ZOOM, Math.max(MIN_CAMERA_ZOOM, value));
}

export function getPinchZoom(startZoom, startDistance, currentDistance) {
  if (!Number.isFinite(startZoom) || !Number.isFinite(startDistance) ||
      !Number.isFinite(currentDistance) || startDistance <= 0 || currentDistance <= 0) {
    return clampCameraZoom(startZoom);
  }
  return clampCameraZoom(startZoom * currentDistance / startDistance);
}
