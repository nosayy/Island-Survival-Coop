import type { Point2D } from "../math";

export type TouchJoystickState = Readonly<{
  active: boolean;
  pointerId: number | null;
  origin: Point2D;
  vector: Point2D;
}>;

export function createTouchJoystickState(): TouchJoystickState {
  return {
    active: false,
    pointerId: null,
    origin: { x: 0, y: 0 },
    vector: { x: 0, y: 0 },
  };
}

function assertFinitePoint(point: Point2D): void {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new RangeError("Joystick coordinates must be finite numbers.");
  }
}

function assertValidSettings(radius: number, deadZone: number): void {
  if (!Number.isFinite(radius) || radius <= 0) {
    throw new RangeError("Joystick radius must be a finite positive number.");
  }

  if (!Number.isFinite(deadZone) || deadZone < 0 || deadZone >= 1) {
    throw new RangeError("Joystick dead zone must be between 0 and 1.");
  }
}

/** Starts tracking one pointer. Additional pointers are ignored until it ends. */
export function beginTouchJoystick(
  state: TouchJoystickState,
  pointerId: number,
  origin: Point2D,
): TouchJoystickState {
  if (state.active) return state;
  if (!Number.isFinite(pointerId)) {
    throw new RangeError("Joystick pointer id must be a finite number.");
  }
  assertFinitePoint(origin);

  return {
    active: true,
    pointerId,
    origin: { ...origin },
    vector: { x: 0, y: 0 },
  };
}

/**
 * Converts pointer displacement into a clamped analog vector.
 * The dead zone is removed and the remaining range is remapped to 0..1.
 */
export function updateTouchJoystick(
  state: TouchJoystickState,
  pointerId: number,
  point: Point2D,
  radius: number,
  deadZone: number,
): TouchJoystickState {
  assertValidSettings(radius, deadZone);
  assertFinitePoint(point);

  if (!state.active || state.pointerId !== pointerId) return state;

  const deltaX = point.x - state.origin.x;
  const deltaY = point.y - state.origin.y;
  const distance = Math.hypot(deltaX, deltaY);
  const normalizedDistance = Math.min(1, distance / radius);

  if (normalizedDistance <= deadZone || distance === 0) {
    return { ...state, vector: { x: 0, y: 0 } };
  }

  const strength = (normalizedDistance - deadZone) / (1 - deadZone);
  const scale = strength / distance;

  return {
    ...state,
    vector: {
      x: deltaX * scale * radius,
      y: deltaY * scale * radius,
    },
  };
}

/** Ends tracking only when the released pointer owns the joystick. */
export function endTouchJoystick(
  state: TouchJoystickState,
  pointerId: number,
): TouchJoystickState {
  if (!state.active || state.pointerId !== pointerId) return state;
  return createTouchJoystickState();
}

/** Clears the joystick after cancellation, focus loss, or scene shutdown. */
export function cancelTouchJoystick(): TouchJoystickState {
  return createTouchJoystickState();
}
