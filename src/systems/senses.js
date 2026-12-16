import { isWithinFieldOfView } from "../engine/lighting.js";

const EDGE_BY_STEP = Object.freeze({
  "0,-1": 0,
  "1,0": 1,
  "0,1": 2,
  "-1,0": 3
});

function validPoint(point) {
  return Boolean(point && Number.isFinite(point.x) && Number.isFinite(point.y));
}

function blocksVisionStep(buildings, fromX, fromY, toX, toY) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const edge = EDGE_BY_STEP[`${dx},${dy}`];
  if (edge === undefined) return false;
  const opposite = (edge + 2) % 4;

  return buildings.some((piece) => {
    if (!piece || (piece.type !== "wall" &&
        !(piece.type === "door" && piece.open !== true))) return false;
    return (
      (piece.x === fromX && piece.y === fromY && piece.rotation === edge) ||
      (piece.x === toX && piece.y === toY && piece.rotation === opposite)
    );
  });
}

export function hasLineOfSight(observer, target, options = {}) {
  if (!validPoint(observer) || !validPoint(target)) return false;
  const buildings = Array.isArray(options.buildings) ? options.buildings : [];
  let x = Math.round(observer.x);
  let y = Math.round(observer.y);
  const endX = Math.round(target.x);
  const endY = Math.round(target.y);
  const deltaX = Math.abs(endX - x);
  const deltaY = Math.abs(endY - y);
  const stepX = x < endX ? 1 : -1;
  const stepY = y < endY ? 1 : -1;
  let error = deltaX - deltaY;

  while (x !== endX || y !== endY) {
    const previousX = x;
    const previousY = y;
    const doubledError = error * 2;

    if (doubledError > -deltaY) {
      error -= deltaY;
      x += stepX;
      if (blocksVisionStep(buildings, previousX, previousY, x, previousY)) return false;
    }
    if (doubledError < deltaX) {
      error += deltaX;
      y += stepY;
      if (blocksVisionStep(buildings, x, previousY, x, y)) return false;
    }
  }

  return true;
}

export function canSee(observer, target, options = {}) {
  return isWithinFieldOfView(observer, target, options) &&
    hasLineOfSight(observer, target, options);
}

export function canHear(source, listener, options = {}) {
  if (!validPoint(source) || !validPoint(listener)) return false;
  const range = Number.isFinite(options.range) ? Math.max(0, options.range) : 8;
  const intensity = Number.isFinite(options.intensity)
    ? Math.max(0, Math.min(1, options.intensity)) : 1;
  const blockedRangeFactor = Number.isFinite(options.blockedRangeFactor)
    ? Math.max(0, Math.min(1, options.blockedRangeFactor)) : 0.55;
  const distance = Math.hypot(listener.x - source.x, listener.y - source.y);
  const hasClearPath = hasLineOfSight(source, listener, options);
  const effectiveRange = range * intensity * (hasClearPath ? 1 : blockedRangeFactor);
  return distance <= effectiveRange;
}

export function getWindVector(worldTime, seed = 1847) {
  const time = Number.isFinite(worldTime) ? Math.max(0, worldTime) : 0;
  const safeSeed = Number.isFinite(seed) ? seed : 1847;
  const phase = ((safeSeed * 0.61803398875) % (Math.PI * 2));
  const angle = phase + time * (Math.PI * 2 / 900);
  const strength = 0.55 + 0.25 * Math.sin(time * Math.PI * 2 / 420 + phase);
  return {
    x: Math.cos(angle),
    y: Math.sin(angle),
    strength: Math.max(0.2, Math.min(1, strength))
  };
}

export function canSmell(observer, source, wind, options = {}) {
  if (!validPoint(observer) || !validPoint(source) ||
      !validPoint(wind)) return false;
  const range = Number.isFinite(options.range) ? Math.max(0, options.range) : 10;
  const scentStrength = Number.isFinite(options.scentStrength)
    ? Math.max(0, Math.min(1, options.scentStrength)) : 1;
  const minimumDownwindDot = Number.isFinite(options.minimumDownwindDot)
    ? Math.max(-1, Math.min(1, options.minimumDownwindDot)) : 0.35;
  const windStrength = Number.isFinite(wind.strength)
    ? Math.max(0, Math.min(1, wind.strength)) : 1;
  const distanceX = observer.x - source.x;
  const distanceY = observer.y - source.y;
  const distance = Math.hypot(distanceX, distanceY);
  if (distance < 1e-9) return true;

  const windLength = Math.hypot(wind.x, wind.y);
  if (windLength < 1e-9 || windStrength <= 0 || scentStrength <= 0) return false;
  const downwindDot = (
    distanceX * wind.x + distanceY * wind.y
  ) / (distance * windLength);
  if (downwindDot < minimumDownwindDot) return false;

  const directionalFactor = Math.max(0, downwindDot);
  const effectiveRange = range * scentStrength * windStrength *
    (0.65 + directionalFactor * 0.35);
  return distance <= effectiveRange;
}
