import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import {
  overlapsBuildableObject,
  placeBuildableObject,
} from "../../src/shared/player/buildables";

describe("buildable objects", () => {
  it("places a shelter on nearby passable ground", () => {
    const result = placeBuildableObject([], createStarterIsland(), { x: 12, y: 3 });
    expect(result.placed).toBe(true);
    expect(result.object).toMatchObject({ typeId: "starter-shelter" });
    expect(result.placedObjects).toHaveLength(1);
  });

  it("does not overlap an existing shelter", () => {
    const island = createStarterIsland();
    const first = placeBuildableObject([], island, { x: 12, y: 3 });
    const second = placeBuildableObject(first.placedObjects, island, first.object.position);
    expect(second.placed).toBe(true);
    expect(
      Math.hypot(
        second.object.position.x - first.object.position.x,
        second.object.position.y - first.object.position.y,
      ),
    ).toBeGreaterThanOrEqual(0.84);
  });

  it("rejects unknown object types and invalid player positions", () => {
    const island = createStarterIsland();
    expect(placeBuildableObject([], island, { x: 12, y: 3 }, "unknown")).toMatchObject({
      placed: false,
      reason: "unknown-object",
    });
    expect(placeBuildableObject([], island, null)).toMatchObject({
      placed: false,
      reason: "invalid-placement",
    });
  });

  it("detects player overlap with a placed shelter", () => {
    const result = placeBuildableObject([], createStarterIsland(), { x: 12, y: 3 });
    expect(overlapsBuildableObject(result.object.position, result.placedObjects)).toBe(true);
    expect(overlapsBuildableObject({ x: 20, y: 10 }, result.placedObjects)).toBe(false);
  });
});
