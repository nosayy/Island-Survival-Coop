import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import { createStarterCollectables } from "../../src/shared/world/collectable";
import { createInventory, addInventoryItem } from "../../src/shared/player/inventory";
import { GAME_SAVE_KEY, loadGameState, saveGameState } from "../../src/shared/player/game-save";

function createMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    values,
  };
}

describe("local game save", () => {
  it("round-trips inventory, player position and collected world resources", () => {
    const island = createStarterIsland();
    const storage = createMemoryStorage();
    const inventory = addInventoryItem(createInventory(), "driftwood", 2).inventory;
    const collectables = createStarterCollectables(island).map((entry) => ({
      ...entry,
      collected: true,
    }));
    const state = {
      playerPosition: { x: 11.5, y: 4 },
      inventory,
      collectables,
    };

    expect(saveGameState(state, island, storage)).toBe(true);
    const restored = loadGameState(island, storage);
    expect(restored).toEqual({ version: 2, ...state, placedObjects: [] });
    expect(storage.values.has(GAME_SAVE_KEY)).toBe(true);
  });

  it("migrates version-one saves without placed objects", () => {
    const island = createStarterIsland();
    const storage = createMemoryStorage();
    storage.setItem(
      GAME_SAVE_KEY,
      JSON.stringify({
        version: 1,
        playerPosition: { x: 12, y: 3 },
        inventory: createInventory(),
        collectables: createStarterCollectables(island),
      }),
    );
    expect(loadGameState(island, storage)).toMatchObject({
      version: 2,
      placedObjects: [],
      playerPosition: { x: 12, y: 3 },
    });
  });

  it("round-trips placed shelters and rejects invalid buildable objects", () => {
    const island = createStarterIsland();
    const storage = createMemoryStorage();
    const state = {
      playerPosition: { x: 12, y: 3 },
      inventory: createInventory(),
      collectables: createStarterCollectables(island),
      placedObjects: [
        { id: "shelter-1", typeId: "starter-shelter", position: { x: 13, y: 3 } },
      ],
    };
    expect(saveGameState(state, island, storage)).toBe(true);
    expect(loadGameState(island, storage)?.placedObjects).toEqual(state.placedObjects);
    const invalid = {
      version: 2,
      ...state,
      placedObjects: [{ id: "bad", typeId: "unknown", position: { x: 13, y: 3 } }],
    };
    storage.setItem(GAME_SAVE_KEY, JSON.stringify(invalid));
    expect(loadGameState(island, storage)).toBeNull();
  });

  it("returns null when the save is missing, malformed or incompatible with the island", () => {
    const island = createStarterIsland();
    expect(loadGameState(island, createMemoryStorage())).toBeNull();
    expect(loadGameState(island, createMemoryStorage({ [GAME_SAVE_KEY]: "{broken" }))).toBeNull();
    const invalid = JSON.stringify({
      version: 1,
      playerPosition: { x: 999, y: 999 },
      inventory: createInventory(),
      collectables: [],
    });
    expect(loadGameState(island, createMemoryStorage({ [GAME_SAVE_KEY]: invalid }))).toBeNull();
  });

  it("does not write invalid snapshots or fail when storage is unavailable", () => {
    const island = createStarterIsland();
    const storage = createMemoryStorage();
    expect(
      saveGameState(
        {
          playerPosition: { x: 12, y: 4 },
          inventory: createInventory(),
          collectables: [
            {
              id: "duplicate",
              itemId: "wood",
              amount: 1,
              position: { x: 12, y: 4 },
              collected: false,
            },
            {
              id: "duplicate",
              itemId: "wood",
              amount: 1,
              position: { x: 13, y: 4 },
              collected: false,
            },
          ],
        },
        island,
        storage,
      ),
    ).toBe(false);
    expect(storage.values.size).toBe(0);
    expect(saveGameState({}, island, null)).toBe(false);
    expect(loadGameState(island, null)).toBeNull();
  });

  it("rejects resources placed on blocked terrain", () => {
    const island = createStarterIsland();
    const storage = createMemoryStorage();
    const state = {
      playerPosition: { x: 12, y: 4 },
      inventory: createInventory(),
      collectables: [
        { id: "bad", itemId: "driftwood", amount: 1, position: { x: 12, y: 8 }, collected: false },
      ],
    };
    expect(saveGameState(state, island, storage)).toBe(false);
  });
});
