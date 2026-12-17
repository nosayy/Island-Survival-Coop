export const FACING_DIRECTIONS = Object.freeze([
  "up", "up-right", "right", "down-right",
  "down", "down-left", "left", "up-left"
]);

export const JOYSTICK_DEADZONE = 0.12;

export function screenToWorldMovement(screenX, screenY, deadzone = JOYSTICK_DEADZONE) {
  if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return { x: 0, y: 0 };
  const rawLength = Math.hypot(screenX, screenY);
  if (rawLength <= deadzone || rawLength === 0) return { x: 0, y: 0 };

  const strength = Math.min(1, (Math.min(1, rawLength) - deadzone) / (1 - deadzone));
  const screenLength = Math.min(1, rawLength);
  const sx = screenX / rawLength * strength;
  const sy = screenY / rawLength * strength;

  // Inverse of the 2:1 isometric screen projection.
  const worldX = sx + 2 * sy;
  const worldY = 2 * sy - sx;
  const worldLength = Math.hypot(worldX, worldY) || 1;
  return {
    x: worldX / worldLength * strength,
    y: worldY / worldLength * strength
  };
}

export function getFacingIndexFromWorldVector(worldX, worldY, deadzone = 0.0001) {
  if (!Number.isFinite(worldX) || !Number.isFinite(worldY) ||
      Math.hypot(worldX, worldY) <= deadzone) return -1;

  // Convert the world vector back to screen-space so sprite directions match
  // the player's visible joystick direction, not the skewed world axes.
  const screenX = worldX - worldY;
  const screenY = (worldX + worldY) * 0.5;
  const angle = Math.atan2(screenY, screenX);
  const eighthTurn = Math.PI / 4;
  return ((Math.round((angle + Math.PI / 2) / eighthTurn) % 8) + 8) % 8;
}

export function getFacingSprite(index) {
  const normalized = ((Math.trunc(index) % 8) + 8) % 8;
  return {
    direction: FACING_DIRECTIONS[normalized],
    frame: normalized <= 4 ? normalized : 8 - normalized,
    flipX: normalized >= 5
  };
}
