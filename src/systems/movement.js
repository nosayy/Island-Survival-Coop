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
