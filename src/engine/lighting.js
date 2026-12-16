export function getNightOpacity(worldTime) {
  if (!Number.isFinite(worldTime)) return 0;
  const cycleSeconds = ((worldTime % 1200) + 1200) % 1200;
  const transitionSeconds = 45;
  const maximumOpacity = 0.48;

  if (cycleSeconds < transitionSeconds) {
    return maximumOpacity * (1 - cycleSeconds / transitionSeconds);
  }
  if (cycleSeconds < 600 - transitionSeconds) return 0;
  if (cycleSeconds < 600) {
    return maximumOpacity * ((cycleSeconds - (600 - transitionSeconds)) / transitionSeconds);
  }
  return maximumOpacity;
}

export function isWithinFieldOfView(observer, target, options = {}) {
  if (!observer || !target ||
      !Number.isFinite(observer.x) || !Number.isFinite(observer.y) ||
      !Number.isFinite(target.x) || !Number.isFinite(target.y)) {
    return false;
  }

  const facing = observer.facing;
  if (!facing || !Number.isFinite(facing.x) || !Number.isFinite(facing.y)) return false;

  const range = options.range ?? 8;
  const halfAngle = options.halfAngle ?? Math.PI / 3;
  if (!Number.isFinite(range) || range < 0 ||
      !Number.isFinite(halfAngle) || halfAngle < 0 || halfAngle > Math.PI) {
    return false;
  }

  const dx = target.x - observer.x;
  const dy = target.y - observer.y;
  const distance = Math.hypot(dx, dy);
  if (distance > range) return false;
  if (distance < 1e-9) return true;

  const facingLength = Math.hypot(facing.x, facing.y);
  if (facingLength < 1e-9) return false;

  const dot = (dx * facing.x + dy * facing.y) / (distance * facingLength);
  return dot + 1e-12 >= Math.cos(halfAngle);
}

export function drawLightingOverlay(ctx, width, height, centerX, centerY, worldTime) {
  const opacity = getNightOpacity(worldTime);
  if (opacity <= 0) return;

  ctx.save();
  const radius = Math.max(150, Math.hypot(width / 2, height / 2));
  const vision = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, radius
  );
  vision.addColorStop(0, `rgba(5, 12, 28, ${opacity * 0.12})`);
  vision.addColorStop(0.48, `rgba(5, 12, 28, ${opacity * 0.38})`);
  vision.addColorStop(1, `rgba(5, 12, 28, ${opacity})`);
  ctx.fillStyle = vision;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
