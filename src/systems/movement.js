export function getMovementIntent(input = {}, keys = new Set(), locked = false) {
  if (locked) {
    return { x: 0, y: 0, movementAmount: 0, sprinting: false, dodge: false };
  }

  let x = Number.isFinite(input.x) ? input.x : 0;
  let y = Number.isFinite(input.y) ? input.y : 0;
  x += keys.has("a") || keys.has("arrowleft") ? -1 : 0;
  x += keys.has("d") || keys.has("arrowright") ? 1 : 0;
  y += keys.has("w") || keys.has("arrowup") ? -1 : 0;
  y += keys.has("s") || keys.has("arrowdown") ? 1 : 0;

  const length = Math.hypot(x, y);
  const movementAmount = Math.min(1, length);
  if (length > 0) {
    x /= length;
    y /= length;
  }

  return {
    x,
    y,
    movementAmount,
    sprinting: Boolean(input.sprint) || keys.has("shift"),
    dodge: Boolean(input.dodge)
  };
}

export function getMovementSpeed(baseSpeed, options = {}) {
  if (!Number.isFinite(baseSpeed) || baseSpeed <= 0) return 0;
  const stealth = Boolean(options?.stealth);
  const sprinting = Boolean(options?.sprinting) && !stealth;
  return baseSpeed * (stealth ? 0.48 : 1) * (sprinting ? 1.65 : 1);
}

export function getDodgeStep(direction, baseSpeed, dt) {
  if (!direction || !Number.isFinite(direction.x) || !Number.isFinite(direction.y) ||
      !Number.isFinite(baseSpeed) || baseSpeed <= 0 ||
      !Number.isFinite(dt) || dt <= 0) {
    return { x: 0, y: 0 };
  }

  const length = Math.hypot(direction.x, direction.y);
  if (length < 0.0001) return { x: 0, y: 0 };

  const distance = baseSpeed * 3.8 * dt;
  return {
    x: direction.x / length * distance,
    y: direction.y / length * distance
  };
}
