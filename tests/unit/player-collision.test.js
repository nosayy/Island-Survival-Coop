import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import { createPlayerEntity } from "../../src/shared/player/player-entity";
import { resolvePlayerCollisions } from "../../src/shared/player/player-collision";

describe("player collision resolution", () => {
  it("keeps the player inside the island when movement reaches the ocean", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const resolved = resolvePlayerCollisions(
      {
        ...player,
        previousPosition: { ...player.position },
        position: { x: -3, y: player.position.y },
        velocity: { x: -2, y: 0 },
        motionState: "walking",
      },
      island,
    );

    expect(resolved.position.x).toBeGreaterThan(0);
    expect(
      island.cells[Math.round(resolved.position.y) * island.width + Math.round(resolved.position.x)]
        .passable,
    ).toBe(true);
    expect(resolved.velocity.x).toBe(0);
  });

  it("stops before entering impassable rock terrain", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const resolved = resolvePlayerCollisions(
      {
        ...player,
        previousPosition: { x: 7, y: 7 },
        position: { x: 12, y: 7 },
        velocity: { x: 2, y: 0 },
        motionState: "walking",
      },
      island,
    );

    expect(resolved.position.x).toBeLessThan(7.5);
    expect(resolved.velocity.x).toBe(0);
  });

  it("slides along a blocked axis when the other axis is passable", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const resolved = resolvePlayerCollisions(
      {
        ...player,
        previousPosition: { x: 7, y: 7 },
        position: { x: 8, y: 8 },
        velocity: { x: 1, y: 1 },
        motionState: "walking",
      },
      island,
    );

    expect(resolved.position.x).toBeLessThan(7.5);
    expect(resolved.position.y).toBeGreaterThan(7.5);
  });

  it("blocks movement through a placed shelter", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const resolved = resolvePlayerCollisions(
      {
        ...player,
        previousPosition: { x: 10, y: 7 },
        position: { x: 13, y: 7 },
        velocity: { x: 2, y: 0 },
        motionState: "walking",
      },
      island,
      { obstacles: [{ id: "shelter-1", typeId: "starter-shelter", position: { x: 11, y: 7 } }] },
    );
    expect(resolved.position.x).toBeLessThan(11);
    expect(resolved.velocity.x).toBe(0);
  });

  it("rejects invalid collision radii and invalid starting positions", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);

    expect(() => resolvePlayerCollisions(player, island, { radius: 0.5 })).toThrow("radius");
    expect(() =>
      resolvePlayerCollisions(
        {
          ...player,
          position: { x: 0, y: 0 },
          previousPosition: { x: 0, y: 0 },
        },
        island,
      ),
    ).toThrow("start");
  });
});
