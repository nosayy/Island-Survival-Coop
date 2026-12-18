import test from "node:test";
import assert from "node:assert/strict";
import { saveGame, loadGame, clearGameSave } from "../src/systems/save.js";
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
    },
    removeItem(key) {
      assert.equal(key, KEY);
      if (shouldThrow) throw new Error("storage unavailable");
      value = null;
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
  assert.equal(loaded.inventory.capacity, 16);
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
  assert.equal(JSON.parse(read()).version, 13);

  installStorage(JSON.stringify({
    version: 1, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], worldTime: 0
  }));
  const legacy = loadGame();
  assert.deepEqual(legacy.groundItems, []);
  assert.deepEqual(legacy.tutorial, { crafted: [], elapsedSeconds: 0, milestoneTimes: {}, raftLaunchedAt: null });
});

test("save/load migrates version 2 data and initializes tutorial progress", () => {
  installStorage(JSON.stringify({
    version: 2, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], worldTime: 0, groundItems: []
  }));
  const loaded = loadGame();
  assert.equal(loaded.version, 13);
  assert.deepEqual(loaded.tutorial, { crafted: [], elapsedSeconds: 0, milestoneTimes: {}, raftLaunchedAt: null });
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


test("save/load preserves tutorial progress and filters invalid milestones", () => {
  const read = installStorage();
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), worldTime: 15,
    groundItems: [], tutorial: { crafted: ["stone_axe", "spear", "unknown", "spear"], elapsedSeconds: 180, milestoneTimes: { stone_axe: 45, spear: 110, bad: 90 }, raftLaunchedAt: 170 }
  };
  assert.equal(saveGame(state), true);
  assert.deepEqual(loadGame().tutorial, { crafted: ["stone_axe", "spear"], elapsedSeconds: 180, milestoneTimes: { stone_axe: 45, spear: 110 }, raftLaunchedAt: 170 });
  assert.deepEqual(JSON.parse(read()).tutorial, { crafted: ["stone_axe", "spear"], elapsedSeconds: 180, milestoneTimes: { stone_axe: 45, spear: 110 }, raftLaunchedAt: 170 });
});


test("save/load preserves hotbar assignments and migrates older saves to five empty slots", () => {
  const read = installStorage();
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), worldTime: 15,
    groundItems: [], tutorial: { crafted: [] },
    hotbar: ["coconut", null, "stone_axe", "spear", null]
  };
  assert.equal(saveGame(state), true);
  assert.deepEqual(loadGame().hotbar, state.hotbar);
  assert.deepEqual(JSON.parse(read()).hotbar, state.hotbar);

  installStorage(JSON.stringify({
    version: 3, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], worldTime: 0, groundItems: []
  }));
  assert.deepEqual(loadGame().hotbar, [null, null, null, null, null]);
});

test("save/load preserves explored terrain and filters malformed tile keys", () => {
  installStorage();
  const state = {
    player: createPlayer(), inventory: createInventory(), island: { seed: 1847 },
    collected: new Set(), exploredTiles: new Set(["18,18", "19,18", "bad", "-1,2", "100000,2", "18,18"])
  };
  assert.equal(saveGame(state), true);
  assert.deepEqual(loadGame().exploredTiles, ["18,18", "19,18"]);
  installStorage(JSON.stringify({ version: 12, exploredTiles: ["4,5", "x,y"] }));
  assert.deepEqual(loadGame().exploredTiles, ["4,5"]);
});

test("save/load preserves discovered and looted landmarks and filters invalid IDs", () => {
  const state = {
    player: createPlayer(), inventory: createInventory(), island: { seed: 1847 },
    collected: new Set(), groundItems: [], placedObjects: [], worldTime: 20, mapClue: true,
    discoveredLandmarks: new Set(["wreck-1", "lookout-1", "camp-1", "cache-1", "cave-1", "map-1", "suitcase-1", "invalid"]),
    lootedLandmarks: new Set(["wreck-1", "camp-1", "cache-1", "map-1", "invalid"])
  };
  assert.equal(saveGame(state), true);
  assert.deepEqual(loadGame().discoveredLandmarks, ["wreck-1", "lookout-1", "camp-1", "cache-1", "cave-1", "map-1", "suitcase-1"]);
  assert.deepEqual(loadGame().lootedLandmarks, ["wreck-1", "camp-1", "cache-1", "map-1"]);
  assert.equal(loadGame().mapClue, true);
});

test("save/load sanitizes invalid and duplicate hotbar assignments", () => {
  installStorage(JSON.stringify({
    version: 4, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], worldTime: 0,
    hotbar: ["wood", "wood", "unknown", "coconut", "stone"]
  }));
  assert.deepEqual(loadGame().hotbar, ["wood", null, null, "coconut", "stone"]);
});


test("save/load preserves placed campfires and rafts and migrates version 4", () => {
  const read = installStorage();
  const state = {
    player: createPlayer(), inventory: createInventory(), hotbar: [null, null, null, null],
    island: { seed: 1847 }, collected: new Set(), groundItems: [],
    placedObjects: [
      { id: "placed-1", type: "campfire", x: 18, y: 18 },
      { id: "placed-2", type: "raft", size: 2, width: 2, height: 2, anchored: false, x: 17, y: 18, heading: { x: 1, y: 0 } }
    ],
    tutorial: { crafted: [] }, worldTime: 0
  };
  assert.equal(saveGame(state), true);
  const loaded = loadGame();
  assert.equal(loaded.version, 13);
  assert.deepEqual(loaded.placedObjects, [
    { id: "placed-1", type: "campfire", x: 18, y: 18, fuelSeconds: 0, lit: false },
    state.placedObjects[1]
  ]);

  installStorage(JSON.stringify({
    version: 4, savedAt: 1, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], groundItems: [], tutorial: { crafted: [] }, worldTime: 0
  }));
  const migrated = loadGame();
  assert.equal(migrated.version, 13);
  assert.deepEqual(migrated.placedObjects, []);
  assert.deepEqual(migrated.discoveredLandmarks, []);
  assert.deepEqual(migrated.lootedLandmarks, []);
});

test("save/load preserves building pieces and filters malformed structure records", () => {
  const state = {
    player: createPlayer(), inventory: createInventory(), island: { seed: 1847 },
    collected: new Set(), buildings: [
      { id: "building-1", type: "foundation", x: 18, y: 18, rotation: 0 },
      { id: "building-2", type: "wall", x: 18, y: 18, rotation: 2 },
      { id: "building-3", type: "door", x: 18, y: 18, rotation: 1, open: true },
      { id: "building-4", type: "chest", x: 19, y: 18, rotation: 0, storage: { wood: 3, stone: 2 } },
      { id: "bad", type: "wall", x: -1, y: 18, rotation: 9 }
    ]
  };
  assert.equal(saveGame(state), true);
  assert.deepEqual(loadGame().buildings, [
    ...state.buildings.slice(0, 2).map((piece) => ({ ...piece, upgradeLevel: 1 })),
    state.buildings[2],
    { id: "building-4", type: "chest", x: 19, y: 18, rotation: 0, storage: {
      wood: 3, stone: 2, coconut: 0, fiber: 0, driftwood: 0, liana: 0, stone_axe: 0,
      spear: 0, campfire: 0, raft: 0, crab_trap: 0, crab_meat: 0, cooked_crab_meat: 0
    } }
  ]);
});

test("legacy saved doors without an open flag migrate to closed doors", () => {
  installStorage(JSON.stringify({
    version: 7, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], buildings: [
      { id: "building-1", type: "door", x: 2, y: 3, rotation: 1 }
    ]
  }));
  assert.deepEqual(loadGame().buildings, [
    { id: "building-1", type: "door", x: 2, y: 3, rotation: 1, open: false }
  ]);
});


test("save/load preserves chest contents and clamps storage capacity", () => {
  const chest = {
    id: "building-9", type: "chest", x: 4, y: 5, rotation: 0,
    storage: { wood: 45, stone: 20, unknown: 99 }
  };
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), buildings: [chest]
  };
  assert.equal(saveGame(state), true);
  const loaded = loadGame();
  assert.equal(loaded.version, 13);
  assert.deepEqual(loaded.buildings[0].storage, {
    wood: 30, stone: 0, coconut: 0, fiber: 0, driftwood: 0, liana: 0, stone_axe: 0,
    spear: 0, campfire: 0, raft: 0, crab_trap: 0, crab_meat: 0, cooked_crab_meat: 0
  });
});

test("save/load migrates version 7 saves and initializes empty chest storage", () => {
  installStorage(JSON.stringify({
    version: 7, player: createPlayer(), inventory: createInventory(),
    seed: 1847, collected: [], buildings: [
      { id: "building-1", type: "chest", x: 2, y: 3, rotation: 0 }
    ]
  }));
  assert.deepEqual(loadGame().buildings, [{
    id: "building-1", type: "chest", x: 2, y: 3, rotation: 0,
    storage: { wood: 0, stone: 0, coconut: 0, fiber: 0, driftwood: 0, liana: 0, stone_axe: 0, spear: 0, campfire: 0, raft: 0, crab_trap: 0, crab_meat: 0, cooked_crab_meat: 0 }
  }]);
});


test("save/load preserves active raft boarding state and raft heading", () => {
  const raft = { id: "placed-5", type: "raft", size: 3, x: 20.25, y: 18.5, heading: { x: 0, y: -1 } };
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), placedObjects: [raft],
    activeRaftId: raft.id, worldTime: 30
  };
  assert.equal(saveGame(state), true);
  const loaded = loadGame();
  assert.equal(loaded.version, 13);
  assert.equal(loaded.activeRaftId, raft.id);
  assert.deepEqual(loaded.placedObjects[0].heading, { x: 0, y: -1 });
});

test("save/load clears invalid active raft references", () => {
  installStorage(JSON.stringify({
    version: 8, player: createPlayer(), inventory: createInventory(),
    seed: 1847, placedObjects: [{ id: "placed-1", type: "campfire", x: 2, y: 2 }],
    activeRaftId: "placed-1"
  }));
  assert.equal(loadGame().activeRaftId, null);
});


test("save/load preserves 3x3 raft expansion and migrates older rafts as 2x2", () => {
  const raft = { id: "placed-31", type: "raft", size: 3, width: 3, height: 4, x: 10, y: 11, heading: { x: 0, y: 1 } };
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), placedObjects: [raft]
  };
  assert.equal(saveGame(state), true);
  assert.equal(loadGame().placedObjects[0].size, 3);
  assert.equal(loadGame().placedObjects[0].width, 3);
  assert.equal(loadGame().placedObjects[0].height, 4);
  installStorage(JSON.stringify({
    version: 9, player: createPlayer(), inventory: createInventory(),
    seed: 1847, placedObjects: [{ id: "placed-2", type: "raft", x: 10, y: 11 }]
  }));
  assert.equal(loadGame().placedObjects[0].size, 2);
  assert.equal(loadGame().placedObjects[0].width, 2);
  assert.equal(loadGame().placedObjects[0].height, 2);
});


test("save/load preserves raft anchor state and defaults legacy rafts to unanchored", () => {
  const raft = { id: "placed-44", type: "raft", size: 3, anchored: true, x: 10, y: 11, heading: { x: 0, y: 1 } };
  const state = {
    player: createPlayer(), inventory: createInventory(),
    island: { seed: 1847 }, collected: new Set(), placedObjects: [raft]
  };
  assert.equal(saveGame(state), true);
  assert.equal(loadGame().placedObjects[0].anchored, true);
  installStorage(JSON.stringify({
    version: 9, player: createPlayer(), inventory: createInventory(),
    seed: 1847, placedObjects: [{ id: "placed-45", type: "raft", x: 10, y: 11 }]
  }));
  assert.equal(loadGame().placedObjects[0].anchored, false);
});

test("save v10 preserves reinforced levels and migrates older building pieces", () => {
  const state = { player: createPlayer(), inventory: createInventory(), island: { seed: 1847 }, collected: new Set(), buildings: [
    { id: "building-1", type: "foundation", x: 18, y: 18, rotation: 0, upgradeLevel: 2 },
    { id: "building-2", type: "wall", x: 18, y: 18, rotation: 1, upgradeLevel: 1 },
    { id: "building-3", type: "door", x: 18, y: 18, rotation: 2, open: true },
    { id: "building-4", type: "foundation", x: 19, y: 18, rotation: 0, upgradeLevel: 99 }
  ] };
  assert.equal(saveGame(state), true);
  const loaded = loadGame();
  assert.equal(loaded.version, 13);
  assert.deepEqual(loaded.buildings.slice(0, 2).map((piece) => piece.upgradeLevel), [2, 1]);
  assert.equal(loaded.buildings[2].open, true);
  assert.equal(loaded.buildings[3].upgradeLevel, 1);
  installStorage(JSON.stringify({ version: 9, player: createPlayer(), inventory: createInventory(), seed: 1847,
    buildings: [{ id: "building-9", type: "foundation", x: 2, y: 2, rotation: 0 }] }));
  assert.equal(loadGame().buildings[0].upgradeLevel, 1);
});

test("save/load migrates tutorial timing from version 10 and clamps invalid metrics", () => {
  installStorage(JSON.stringify({ version: 10, tutorial: {
    crafted: ["stone_axe", "raft"], elapsedSeconds: 90,
    milestoneTimes: { stone_axe: 30, raft: 120, spear: -5, unknown: 10 },
    raftLaunchedAt: 200
  }}));
  assert.deepEqual(loadGame().tutorial, {
    crafted: ["stone_axe", "raft"], elapsedSeconds: 90,
    milestoneTimes: { stone_axe: 30, raft: 90 }, raftLaunchedAt: 90
  });
});


test("starting a new game clears the previous local save", () => {
  installStorage(JSON.stringify({ version: 11, seed: 777 }));
  assert.equal(clearGameSave(), true);
  assert.equal(loadGame(), null);
});

test("clearing a save reports unavailable storage without crashing", () => {
  installStorage(null, true);
  assert.equal(clearGameSave(), false);
});


test("legacy saves receive the new 16 kg starting backpack capacity", () => {
  installStorage(JSON.stringify({ version: 11, inventory: { wood: 8, capacity: 8 } }));
  const loaded = loadGame();
  assert.equal(loaded.inventory.wood, 8);
  assert.equal(loaded.inventory.capacity, 16);
});

test("save/load preserves campfire fuel, lit state and cooking progress", () => {
  installStorage();
  const fire = {
    id: "placed-9", type: "campfire", x: 4, y: 5,
    fuelSeconds: 123.5, lit: true,
    cookingState: "cooking", cookingItem: "crab_meat", cookingRemainingSeconds: 9.5
  };
  const state = {
    player: createPlayer(), inventory: createInventory(), island: { seed: 1847 },
    collected: new Set(), placedObjects: [fire], worldTime: 50
  };
  assert.equal(saveGame(state), true);
  assert.deepEqual(loadGame().placedObjects[0], fire);
});

test("version 11 campfires migrate to a finite lit fuel reserve", () => {
  installStorage(JSON.stringify({
    version: 11, player: createPlayer(), inventory: createInventory(),
    seed: 1847, placedObjects: [{ id: "placed-4", type: "campfire", x: 2, y: 3 }]
  }));
  const loaded = loadGame();
  assert.equal(loaded.placedObjects[0].fuelSeconds, 180);
  assert.equal(loaded.placedObjects[0].lit, true);
});
