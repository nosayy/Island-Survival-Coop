import { describe, expect, it } from "vitest";
import {
  collectResource,
  createStarterCollectables,
  dropResource,
} from "../../src/shared/world/collectable";
import { createStarterIsland } from "../../src/shared/world/island";

describe("starter collectables", () => {
  it("places the starter driftwood on passable terrain", () => {
    const island = createStarterIsland();
    const collectables = createStarterCollectables(island);
    expect(collectables).toHaveLength(3);
    expect(collectables[0]).toMatchObject({
      id: "driftwood-01",
      itemId: "driftwood",
      amount: 1,
      collected: false,
    });
    const cell = island.cells.find(
      (entry) => entry.x === collectables[0].position.x && entry.y === collectables[0].position.y,
    );
    expect(cell?.passable).toBe(true);
  });

  it("collects a resource exactly once without mutating the original world state", () => {
    const collectables = createStarterCollectables(createStarterIsland());
    const first = collectResource(collectables, "driftwood-01");
    expect(first.collected).toBe(true);
    expect(first.item).toEqual({ itemId: "driftwood", amount: 1 });
    expect(first.collectables[0].collected).toBe(true);
    expect(collectables[0].collected).toBe(false);

    const second = collectResource(first.collectables, "driftwood-01");
    expect(second.collected).toBe(false);
    expect(second.item).toBeNull();
    expect(second.collectables).toBe(first.collectables);
  });

  it("does not change the world when the requested resource is missing", () => {
    const collectables = createStarterCollectables(createStarterIsland());
    const result = collectResource(collectables, "missing");
    expect(result.collected).toBe(false);
    expect(result.item).toBeNull();
    expect(result.collectables).toBe(collectables);
  });

  it("rejects malformed collection requests", () => {
    expect(() => collectResource({}, "driftwood-01")).toThrow("array");
    expect(() => collectResource([], " ")).toThrow("non-empty");
  });

  it("does not place resources when their authored terrain is impassable", () => {
    const island = createStarterIsland();
    const blockedIsland = {
      ...island,
      cells: island.cells.map((cell) =>
        cell.x === 12 && cell.y === 4 ? { ...cell, passable: false } : cell,
      ),
    };
    expect(createStarterCollectables(blockedIsland).map((entry) => entry.id)).toEqual([
      "driftwood-02",
      "driftwood-03",
    ]);
  });
});

describe("dropped world resources", () => {
  it("drops an item on the nearest free passable tile near the player", () => {
    const island = createStarterIsland();
    const initial = createStarterCollectables(island);
    const collected = collectResource(initial, "driftwood-01");
    const result = dropResource(collected.collectables, island, { x: 12, y: 3 }, "driftwood");

    expect(result.dropped).toBe(true);
    expect(result.collectable).toMatchObject({
      id: "dropped-driftwood-01",
      itemId: "driftwood",
      amount: 1,
      collected: false,
    });
    expect(result.collectable.position).not.toEqual({ x: 12, y: 3 });
    const cell = island.cells.find(
      (entry) =>
        entry.x === result.collectable.position.x && entry.y === result.collectable.position.y,
    );
    expect(cell?.passable).toBe(true);
    expect(collected.collectables).toHaveLength(3);
    expect(result.collectables).toHaveLength(4);
  });

  it("uses a different free tile and unique id for each active dropped resource", () => {
    const island = createStarterIsland();
    const first = dropResource([], island, { x: 12, y: 3 }, "driftwood");
    const second = dropResource(first.collectables, island, { x: 12, y: 3 }, "driftwood");

    expect(second.dropped).toBe(true);
    expect(second.collectable.id).not.toBe(first.collectable.id);
    expect(second.collectable.position).not.toEqual(first.collectable.position);
  });

  it("leaves the world unchanged when no safe tile is available", () => {
    const island = createStarterIsland();
    const blockedIsland = {
      ...island,
      cells: island.cells.map((cell) => ({ ...cell, passable: false })),
    };
    const collectables = createStarterCollectables(island);
    const result = dropResource(collectables, blockedIsland, { x: 12, y: 3 }, "driftwood");

    expect(result.dropped).toBe(false);
    expect(result.collectables).toBe(collectables);
    expect(result.collectable).toBeNull();
  });
});
