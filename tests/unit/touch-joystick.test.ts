import { describe, expect, it } from "vitest";
import {
  beginTouchJoystick,
  cancelTouchJoystick,
  createTouchJoystickState,
  endTouchJoystick,
  updateTouchJoystick,
} from "../../src/shared/input/touch-joystick";

describe("touch joystick input", () => {
  it("starts with no active pointer or movement", () => {
    expect(createTouchJoystickState()).toEqual({
      active: false,
      pointerId: null,
      origin: { x: 0, y: 0 },
      vector: { x: 0, y: 0 },
    });
  });

  it("tracks cardinal directions with a normalized analog vector", () => {
    const directions = [
      { point: { x: 50, y: 0 }, expected: { x: 1, y: 0 } },
      { point: { x: -50, y: 0 }, expected: { x: -1, y: 0 } },
      { point: { x: 0, y: 50 }, expected: { x: 0, y: 1 } },
      { point: { x: 0, y: -50 }, expected: { x: 0, y: -1 } },
    ];

    for (const direction of directions) {
      const started = beginTouchJoystick(createTouchJoystickState(), 1, { x: 0, y: 0 });
      const moved = updateTouchJoystick(
        started,
        1,
        direction.point,
        50,
        0.15,
      );

      expect(moved.vector.x).toBeCloseTo(direction.expected.x);
      expect(moved.vector.y).toBeCloseTo(direction.expected.y);
    }
  });

  it("keeps diagonal input normalized and clamps movement beyond the radius", () => {
    const started = beginTouchJoystick(createTouchJoystickState(), 1, { x: 10, y: 20 });
    const moved = updateTouchJoystick(started, 1, { x: 110, y: 120 }, 50, 0.1);
    const magnitude = Math.hypot(moved.vector.x, moved.vector.y);

    expect(magnitude).toBeCloseTo(1);
    expect(moved.vector.x).toBeCloseTo(Math.SQRT1_2);
    expect(moved.vector.y).toBeCloseTo(Math.SQRT1_2);
  });

  it("ignores small movements inside the dead zone and remaps the remaining range", () => {
    const started = beginTouchJoystick(createTouchJoystickState(), 1, { x: 0, y: 0 });
    const inside = updateTouchJoystick(started, 1, { x: 5, y: 0 }, 50, 0.2);
    const outside = updateTouchJoystick(started, 1, { x: 30, y: 0 }, 50, 0.2);

    expect(inside.vector).toEqual({ x: 0, y: 0 });
    expect(outside.vector.x).toBeCloseTo(0.5);
    expect(outside.vector.y).toBe(0);
  });

  it("ignores a second pointer and releases only the owning pointer", () => {
    const started = beginTouchJoystick(createTouchJoystickState(), 1, { x: 0, y: 0 });
    const secondPointer = beginTouchJoystick(started, 2, { x: 20, y: 20 });
    const secondMove = updateTouchJoystick(secondPointer, 2, { x: 50, y: 20 }, 50, 0.1);
    const wrongRelease = endTouchJoystick(secondMove, 2);
    const released = endTouchJoystick(secondMove, 1);

    expect(secondPointer).toBe(started);
    expect(secondMove).toBe(started);
    expect(wrongRelease).toBe(started);
    expect(released).toEqual(createTouchJoystickState());
  });

  it("resets safely after cancellation", () => {
    const started = beginTouchJoystick(createTouchJoystickState(), 7, { x: 4, y: 9 });
    const moved = updateTouchJoystick(started, 7, { x: 40, y: 9 }, 50, 0.1);

    expect(cancelTouchJoystick()).toEqual(createTouchJoystickState());
    expect(moved.active).toBe(true);
  });

  it("rejects invalid radius, dead zone, and pointer coordinates", () => {
    const started = beginTouchJoystick(createTouchJoystickState(), 1, { x: 0, y: 0 });

    expect(() => updateTouchJoystick(started, 1, { x: 10, y: 0 }, 0, 0.1)).toThrow(
      "radius",
    );
    expect(() => updateTouchJoystick(started, 1, { x: 10, y: 0 }, 50, 1)).toThrow(
      "dead zone",
    );
    expect(() =>
      updateTouchJoystick(started, 1, { x: Number.NaN, y: 0 }, 50, 0.1),
    ).toThrow("finite");
  });
});
