import { describe, expect, it } from "vitest";
import { selectInteractionTarget } from "../../src/shared/player/interaction-targeting";

function createTestIsland() {
  const width = 9;
  const height = 7;
  const cells = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const boundary = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      const blockedWall = x === 4 && y >= 1 && y <= 5;
      const terrain = boundary ? "water" : blockedWall ? "rock" : "jungle";
      cells.push({
        x,
        y,
        terrain,
        elevation: boundary ? 0 : blockedWall ? 2 : 1,
        passable: !boundary && !blockedWall,
      });
    }
  }
  return { id: "targeting-test", width, height, cells };
}

describe("interaction target selection", () => {
  it("selects the nearest enabled target in reach", () => {
    const island = createTestIsland();
    const nearest = { id: "near", position: { x: 3, y: 3 } };
    const farther = { id: "far", position: { x: 2, y: 5 } };

    expect(
      selectInteractionTarget(
        { position: { x: 2, y: 3 } },
        [farther, nearest],
        island,
        { maxDistance: 3 },
      ),
    ).toBe(nearest);
  });

  it("rejects candidates outside the interaction range", () => {
    const island = createTestIsland();
    const distant = { id: "distant", position: { x: 3, y: 3 } };

    expect(
      selectInteractionTarget(
        { position: { x: 2, y: 3 } },
        [distant],
        island,
        { maxDistance: 0.5 },
      ),
    ).toBeNull();
  });

  it("rejects a target hidden behind impassable terrain", () => {
    const island = createTestIsland();
    const hidden = { id: "behind-wall", position: { x: 6, y: 3 } };

    expect(
      selectInteractionTarget(
        { position: { x: 2, y: 3 } },
        [hidden],
        island,
        { maxDistance: 6 },
      ),
    ).toBeNull();
  });

  it("uses the candidate id as a stable tie-breaker and ignores disabled targets", () => {
    const island = createTestIsland();
    const second = { id: "b-target", position: { x: 3, y: 3 } };
    const first = { id: "a-target", position: { x: 3, y: 3 } };
    const disabled = { id: "disabled", position: { x: 2, y: 3 }, enabled: false };

    expect(
      selectInteractionTarget(
        { position: { x: 2, y: 3 } },
        [second, disabled, first],
        island,
        { maxDistance: 2 },
      ),
    ).toBe(first);
  });

  it("rejects invalid input and an impassable player origin", () => {
    const island = createTestIsland();

    expect(() =>
      selectInteractionTarget({ position: { x: 2, y: 3 } }, {}, island),
    ).toThrow("array");
    expect(() =>
      selectInteractionTarget({ position: { x: 2, y: 3 } }, [], island, { maxDistance: -1 }),
    ).toThrow("Maximum interaction distance");
    expect(
      selectInteractionTarget({ position: { x: 4, y: 3 } }, [], island),
    ).toBeNull();
  });
});
