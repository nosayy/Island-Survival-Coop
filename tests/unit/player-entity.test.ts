import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import {
  createPlayerEntity,
  deserializePlayerEntity,
  serializePlayerEntity,
  validatePlayerEntity,
} from "../../src/shared/player/player-entity";

describe("player entity", () => {
  it("creates a stable idle player at a deterministic passable spawn", () => {
    const island = createStarterIsland();
    const first = createPlayerEntity("player-one", island);
    const second = createPlayerEntity("player-one", island);
    const spawnCell = island.cells.find(
      (cell) => cell.x === first.position.x && cell.y === first.position.y,
    );

    expect(first).toEqual(second);
    expect(first.id).toBe("player-one");
    expect(first.islandId).toBe(island.id);
    expect(spawnCell?.passable).toBe(true);
    expect(first.direction).toBe("south");
    expect(first.velocity).toEqual({ x: 0, y: 0 });
    expect(first.motionState).toBe("idle");
    expect(validatePlayerEntity(first, island)).toEqual([]);
  });

  it("rejects empty ids and islands without passable terrain", () => {
    const island = createStarterIsland();

    expect(() => createPlayerEntity("   ", island)).toThrow("Player id must not be empty.");
    expect(() =>
      createPlayerEntity("player-one", {
        ...island,
        cells: island.cells.map((cell) => ({ ...cell, passable: false })),
      }),
    ).toThrow("no passable cell");
  });

  it("round-trips player data through JSON without rendering dependencies", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("player-one", island);

    expect(deserializePlayerEntity(serializePlayerEntity(player), island)).toEqual(player);
  });

  it("rejects malformed or world-incompatible saved player data", () => {
    const island = createStarterIsland();

    expect(() => deserializePlayerEntity("{broken", island)).toThrow("not valid JSON");
    expect(() =>
      deserializePlayerEntity(
        JSON.stringify({
          ...createPlayerEntity("player-one", island),
          position: { x: 0, y: 0 },
        }),
        island,
      ),
    ).toThrow("passable island terrain");
  });
});
