// Shared, renderer-independent movement input for tablet keyboard and mouse.
const KEY_NAMES = new Set(["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"]);

export const MOUSE_INPUT_RADIUS = 64;
export const MOUSE_INPUT_DEAD_ZONE = 0.14;

/** Creates a clean keyboard-and-mouse input snapshot. */
export function createKeyboardMouseInputState() {
  return {
    pressedKeys: [],
    mousePointerId: null,
    mouseOrigin: { x: 0, y: 0 },
    mousePosition: { x: 0, y: 0 },
  };
}

export function setKeyboardKey(state, key, pressed) {
  const normalizedKey = key.toLowerCase();
  if (!KEY_NAMES.has(normalizedKey)) return state;

  const keys = new Set(state.pressedKeys);
  if (pressed) {
    keys.add(normalizedKey);
  } else {
    keys.delete(normalizedKey);
  }

  return { ...state, pressedKeys: [...keys].sort() };
}

export function beginMouseInput(state, pointerId, origin) {
  if (state.mousePointerId !== null) return state;
  if (!Number.isFinite(pointerId)) {
    throw new RangeError("Mouse pointer id must be a finite number.");
  }
  assertFinitePoint(origin);

  return {
    ...state,
    mousePointerId: pointerId,
    mouseOrigin: { ...origin },
    mousePosition: { ...origin },
  };
}

export function updateMouseInput(state, pointerId, position) {
  assertFinitePoint(position);
  if (state.mousePointerId !== pointerId) return state;

  return { ...state, mousePosition: { ...position } };
}

export function endMouseInput(state, pointerId) {
  if (state.mousePointerId !== pointerId) return state;

  return {
    ...state,
    mousePointerId: null,
    mouseOrigin: { x: 0, y: 0 },
    mousePosition: { x: 0, y: 0 },
  };
}

export function cancelKeyboardMouseInput() {
  return createKeyboardMouseInputState();
}

/** Combines keyboard and mouse drag input into a vector capped at unit speed. */
export function getKeyboardMouseVector(state) {
  const keys = new Set(state.pressedKeys);
  const keyboardX =
    Number(keys.has("d") || keys.has("arrowright")) -
    Number(keys.has("a") || keys.has("arrowleft"));
  const keyboardY =
    Number(keys.has("s") || keys.has("arrowdown")) - Number(keys.has("w") || keys.has("arrowup"));

  const keyboard = normalizeVector(keyboardX, keyboardY);
  const mouse = getMouseVector(state);
  return normalizeVector(keyboard.x + mouse.x, keyboard.y + mouse.y);
}

function getMouseVector(state) {
  if (state.mousePointerId === null) return { x: 0, y: 0 };

  const deltaX = state.mousePosition.x - state.mouseOrigin.x;
  const deltaY = state.mousePosition.y - state.mouseOrigin.y;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance === 0) return { x: 0, y: 0 };

  const normalizedDistance = Math.min(1, distance / MOUSE_INPUT_RADIUS);
  if (normalizedDistance <= MOUSE_INPUT_DEAD_ZONE) {
    return { x: 0, y: 0 };
  }

  const strength = (normalizedDistance - MOUSE_INPUT_DEAD_ZONE) / (1 - MOUSE_INPUT_DEAD_ZONE);

  return {
    x: (deltaX / distance) * strength,
    y: (deltaY / distance) * strength,
  };
}

function normalizeVector(x, y) {
  const magnitude = Math.hypot(x, y);
  if (magnitude === 0) return { x: 0, y: 0 };
  const scale = Math.min(1, 1 / magnitude);
  return { x: x * scale, y: y * scale };
}

function assertFinitePoint(point) {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new RangeError("Mouse coordinates must be finite numbers.");
  }
}
