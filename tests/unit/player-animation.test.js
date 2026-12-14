import { describe, expect, it } from "vitest";
import { getPlayerAnimationFrame } from "../../src/shared/player/player-animation";

function createPlayer(overrides = {}) {
  return {
    direction: "south",
    motionState: "idle",
    ...overrides,
  };
}

describe("player animation frame selection", () => {
  it("keeps the idle frame stable regardless of elapsed time", () => {
    expect(getPlayerAnimationFrame(createPlayer(), 0).frameIndex).toBe(0);
    expect(getPlayerAnimationFrame(createPlayer(), 12000).frameIndex).toBe(0);
  });

  it("cycles walking frames based on elapsed time", () => {
    const player = createPlayer({ motionState: "walking" });

    expect(getPlayerAnimationFrame(player, 0).frameIndex).toBe(0);
    expect(getPlayerAnimationFrame(player, 140).frameIndex).toBe(1);
    expect(getPlayerAnimationFrame(player, 280).frameIndex).toBe(2);
    expect(getPlayerAnimationFrame(player, 560).frameIndex).toBe(0);
  });

  it("preserves the actual facing direction for all eight directions", () => {
    const directions = [
      "north",
      "north-east",
      "east",
      "south-east",
      "south",
      "south-west",
      "west",
      "north-west",
    ];

    for (const direction of directions) {
      expect(
        getPlayerAnimationFrame(createPlayer({ direction }), 200).direction,
      ).toBe(direction);
    }
  });

  it("rejects invalid animation state and timing values", () => {
    expect(() => getPlayerAnimationFrame(createPlayer({ direction: "up" }), 0)).toThrow(
      RangeError,
    );
    expect(() =>
      getPlayerAnimationFrame(createPlayer({ motionState: "running" }), 0),
    ).toThrow(RangeError);
    expect(() => getPlayerAnimationFrame(createPlayer(), -1)).toThrow(RangeError);
    expect(() =>
      getPlayerAnimationFrame(createPlayer(), 0, { frameDurationMs: 0 }),
    ).toThrow(RangeError);
  });
});
