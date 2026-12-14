import { describe, expect, it } from "vitest";
import {
  beginMouseInput,
  cancelKeyboardMouseInput,
  createKeyboardMouseInputState,
  endMouseInput,
  getKeyboardMouseVector,
  setKeyboardKey,
  updateMouseInput,
} from "../../src/shared/input/keyboard-mouse-input";

describe("keyboard and mouse movement input", () => {
  it("starts with no pressed keys, pointer, or movement", () => {
    expect(createKeyboardMouseInputState()).toEqual({
      pressedKeys: [],
      mousePointerId: null,
      mouseOrigin: { x: 0, y: 0 },
      mousePosition: { x: 0, y: 0 },
    });
    expect(getKeyboardMouseVector(createKeyboardMouseInputState())).toEqual({
      x: 0,
      y: 0,
    });
  });

  it("maps WASD and arrow keys to the four cardinal directions", () => {
    const cases = [
      ["w", { x: 0, y: -1 }],
      ["ArrowUp", { x: 0, y: -1 }],
      ["a", { x: -1, y: 0 }],
      ["ArrowLeft", { x: -1, y: 0 }],
      ["s", { x: 0, y: 1 }],
      ["ArrowDown", { x: 0, y: 1 }],
      ["d", { x: 1, y: 0 }],
      ["ArrowRight", { x: 1, y: 0 }],
    ];

    for (const [key, expected] of cases) {
      const state = setKeyboardKey(createKeyboardMouseInputState(), key, true);
      expect(getKeyboardMouseVector(state)).toEqual(expected);
    }
  });

  it("normalizes diagonal keyboard movement", () => {
    let state = createKeyboardMouseInputState();
    state = setKeyboardKey(state, "w", true);
    state = setKeyboardKey(state, "d", true);
    const vector = getKeyboardMouseVector(state);

    expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(1);
    expect(vector.x).toBeCloseTo(Math.SQRT1_2);
    expect(vector.y).toBeCloseTo(-Math.SQRT1_2);
  });

  it("cancels opposite keys and returns to zero after key release", () => {
    let state = createKeyboardMouseInputState();
    state = setKeyboardKey(state, "w", true);
    state = setKeyboardKey(state, "s", true);
    expect(getKeyboardMouseVector(state)).toEqual({ x: 0, y: 0 });

    state = setKeyboardKey(state, "s", false);
    expect(getKeyboardMouseVector(state)).toEqual({ x: 0, y: -1 });

    state = setKeyboardKey(state, "w", false);
    expect(getKeyboardMouseVector(state)).toEqual({ x: 0, y: 0 });
  });

  it("ignores unsupported keys", () => {
    const state = createKeyboardMouseInputState();
    expect(setKeyboardKey(state, "Escape", true)).toBe(state);
  });

  it("maps mouse drag to a clamped direction and resets on release", () => {
    let state = beginMouseInput(createKeyboardMouseInputState(), 4, {
      x: 100,
      y: 100,
    });
    state = updateMouseInput(state, 4, { x: 300, y: 100 });
    expect(getKeyboardMouseVector(state)).toEqual({ x: 1, y: 0 });

    state = endMouseInput(state, 4);
    expect(getKeyboardMouseVector(state)).toEqual({ x: 0, y: 0 });
  });

  it("ignores mouse movement and release from non-owning pointers", () => {
    let state = beginMouseInput(createKeyboardMouseInputState(), 4, {
      x: 100,
      y: 100,
    });
    const moved = updateMouseInput(state, 5, { x: 300, y: 100 });
    const released = endMouseInput(state, 5);

    expect(moved).toBe(state);
    expect(released).toBe(state);
    expect(getKeyboardMouseVector(state)).toEqual({ x: 0, y: 0 });
  });

  it("combines keyboard and mouse input without exceeding unit speed", () => {
    let state = setKeyboardKey(createKeyboardMouseInputState(), "d", true);
    state = beginMouseInput(state, 4, { x: 100, y: 100 });
    state = updateMouseInput(state, 4, { x: 100, y: 300 });
    const vector = getKeyboardMouseVector(state);

    expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(1);
    expect(vector.x).toBeCloseTo(Math.SQRT1_2);
    expect(vector.y).toBeCloseTo(Math.SQRT1_2);
  });

  it("clears all input after focus loss or cancellation", () => {
    let state = setKeyboardKey(createKeyboardMouseInputState(), "w", true);
    state = beginMouseInput(state, 4, { x: 10, y: 10 });
    state = updateMouseInput(state, 4, { x: 90, y: 10 });

    expect(getKeyboardMouseVector(cancelKeyboardMouseInput())).toEqual({
      x: 0,
      y: 0,
    });
    expect(cancelKeyboardMouseInput()).toEqual(createKeyboardMouseInputState());
    expect(getKeyboardMouseVector(state)).not.toEqual({ x: 0, y: 0 });
  });
});
