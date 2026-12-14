import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import { createPlayerEntity } from "../../src/shared/player/player-entity";
import { resolvePlayerCollisions } from "../../src/shared/player/player-collision";

function createMovingPlayer(island, target) {
  const player = createPlayerEntity("local-player", island);
  return {
    ...player,
    previousPosition: { ...player.position },
    position: target,
    velocity: { x: 2, y: 1 },
    motionState: "walking",
  };
}

describe("player collision resolution", () => {
  it("keeps the player inside the island when movement reaches the ocean", () => {
    const island = createStarterIsland();
    const player = createMovingPlayer(island, { x: -3, y: 7 });
    const resolved = resolvePlayerCollisions(player, island);

    expect(resolved.position.x).toBeGreaterThan(0);
    expect(resolved.position.y).toBeGreaterThan(0);
    expect(island.cells[Math.round(resolved.position.y) * island.width + Math.round(resolved.position.x)].passable).toBe(true);
    expect(resolved.velocity.x).toBe(0);
  });

  it("stops movement before entering blocked rock terrain", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const resolved = resolvePlayerCollisions({
      ...player,
      previousPosition: { x: 9, y: 7 },
      position: { x: 12, y: 7 },
      velocity: { x: 2, y: 0 },
      motionState: "walking",
    }, island);

    expect(resolved.position.x).toBeLessThan(11.5);
    expect(resolved.velocity.x).toBe(0);
  });

  it("slides along a blocked axis when the other axis remains passable", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const resolved = resolvePlayerCollisions({
      ...player,
      previousPosition: { x: 1, y: 7 },
      position: { x: 1, y: 8 },
      velocity: { x: 0, y: 1 },
      motionState: "walking",
    }, island);

    expect(resolved.position.x).toBe(1);
    expect(resolved.position.y).toBeGreaterThan(7);
  });

  it("rejects invalid collision radii and an invalid starting position", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);

    expect(() => resolvePlayerCollisions(player, island, { radius: 0.5 })).toThrow("radius");
    expect(() => resolvePlayerCollisions({
      ...player,
      position: { x: 0, y: 0 },
    }, island)).toThrow("start");
  });
});
