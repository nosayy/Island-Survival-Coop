import test from "node:test";
import assert from "node:assert/strict";
import { saveGame, loadGame } from "../src/systems/save.js";
import { createPlayer } from "../src/entities/player.js";
import { createInventory } from "../src/systems/inventory.js";

const KEY = "archipelago-survival-save-v1";
function installStorage(initial = null, shouldThrow = false) {
  let value = initial;
  globalThis.localStorage = {
    getItem(key) { assert.equal(key, KEY); return value; },
    setItem(key, next) {
      assert.equal(key, KEY);
      if (shouldThrow) throw new Error("storage unavailable");
      value = next;
    }
  };
  return () => value;
}

test("save/load round trip preserves player, inventory, seed and world progress", () => {
  const read = installStorage();
  const player = createPlayer();
  player.x = 12.5;
  player.y = 21.25;
  player.hunger = 64;
  const inventory = createInventory();
  inventory.wood = 3;
  const state = {
    player, inventory, island: { seed: 777 }, collected: new Set([1, 4, 9]), worldTime: 1234
  };
  assert.equal(saveGame(state), true);
  const loaded = loadGame();
  assert.equal(loaded.player.x, 12.5);
  assert.equal(loaded.player.y, 21.25);
  assert.equal(loaded.player.hunger, 64);
  assert.equal(loaded.inventory.wood, 3);
  assert.equal(loaded.seed, 777);
  assert.deepEqual(loaded.collected, [1, 4, 9]);
  assert.equal(loaded.worldTime, 1234);
  assert.ok(read());
});

test("corrupt and unsupported saves are safely rejected", () => {
  installStorage("{broken json");
  assert.equal(loadGame(), null);
  installStorage(JSON.stringify({ version: 99 }));
  assert.equal(loadGame(), null);
});

test("partially damaged fields are normalized instead of crashing the game", () => {
  installStorage(JSON.stringify({
    version: 1, player: { x: -40, health: 140, facing: { x: 5, y: -5 } },
    inventory: { wood: -2, stone: 3.5, capacity: 0 }, seed: "bad",
    collected: [1, "bad", 3], worldTime: -5
  }));
  const loaded = loadGame();
  assert.equal(loaded.player.x, 0);
  assert.equal(loaded.player.health, 100);
  assert.deepEqual(loaded.player.facing, { x: 1, y: -1 });
  assert.equal(loaded.inventory.wood, 0);
  assert.equal(loaded.inventory.stone, 0);
  assert.equal(loaded.inventory.capacity, 1);
  assert.equal(loaded.seed, 1847);
  assert.deepEqual(loaded.collected, [1, 3]);
  assert.equal(loaded.worldTime, 0);
});

test("storage failures are reported without crashing the game", () => {
  installStorage(null, true);
  assert.equal(saveGame({
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), worldTime: 0
  }), false);
  assert.equal(loadGame(), null);
});


test("save/load preserves dropped ground items and accepts legacy version 1 saves", () => {
  const read = installStorage();
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), worldTime: 20,
    groundItems: [{ id: "drop-3", type: "wood", amount: 2, x: 4.5, y: 6 }]
  };
  assert.equal(saveGame(state), true);
  const loaded = loadGame();
  assert.deepEqual(loaded.groundItems, state.groundItems);
  assert.equal(JSON.parse(read()).version, 2);

  installStorage(JSON.stringify({
    version: 1, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], worldTime: 0
  }));
  const legacy = loadGame();
  assert.deepEqual(legacy.groundItems, []);
});

test("save/load rejects malformed dropped ground item records", () => {
  installStorage(JSON.stringify({
    version: 2, groundItems: [
      { id: "ok", type: "wood", amount: 1, x: 1, y: 1 },
      { id: "bad-type", type: "unknown", amount: 1, x: 1, y: 1 },
      { id: "bad-amount", type: "wood", amount: -2, x: 1, y: 1 },
      { id: "bad-position", type: "wood", amount: 1, x: NaN, y: 1 }
    ]
  }));
  const loaded = loadGame();
  assert.deepEqual(loaded.groundItems, [
    { id: "ok", type: "wood", amount: 1, x: 1, y: 1 }
  ]);
});
