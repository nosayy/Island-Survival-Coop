import test from "node:test";
import assert from "node:assert/strict";
import {
  getCampfireWarmth, CAMPFIRE_WARMTH_RADIUS, CAMPFIRE_MAX_WARMTH,
  CAMPFIRE_MAX_FUEL_SECONDS, CAMPFIRE_COOK_SECONDS, findNearbyCampfire,
  addCampfireFuel, lightCampfire, extinguishCampfire, startCampfireCooking,
  collectCampfireCooking, updateCampfires
} from "../src/systems/campfire.js";
import { createPlayer, updateNeeds } from "../src/entities/player.js";
import { createInventory } from "../src/systems/inventory.js";
import { useHotbarItem } from "../src/systems/hotbar.js";

function makeState() {
  const fire = { id: "placed-1", type: "campfire", x: 10, y: 10, fuelSeconds: 0, lit: false };
  return {
    player: { x: 10, y: 10 }, inventory: createInventory(),
    placedObjects: [fire], worldTime: 0
  };
}

test("campfire warmth falls off with distance and ignores unlit fires and other objects", () => {
  const player = { x: 10, y: 10 };
  const objects = [
    { type: "raft", x: 10, y: 10, lit: true, fuelSeconds: 100 },
    { type: "campfire", x: 10, y: 10, lit: false, fuelSeconds: 100 },
    { type: "campfire", x: 12.75, y: 10, lit: true, fuelSeconds: 100 }
  ];
  assert.equal(getCampfireWarmth(player, objects), 0.5);
  assert.equal(getCampfireWarmth(player, [{ type: "campfire", x: 10 + CAMPFIRE_WARMTH_RADIUS, y: 10, lit: true, fuelSeconds: 10 }]), 0);
  assert.equal(getCampfireWarmth(player, [{ type: "campfire", x: 10, y: 10, lit: true, fuelSeconds: 1 }]), 1);
});

test("campfire warmth is bounded and safely handles invalid state", () => {
  assert.equal(getCampfireWarmth(null, []), 0);
  assert.equal(getCampfireWarmth({ x: 1, y: 1 }, null), 0);
  assert.equal(getCampfireWarmth({ x: 1, y: 1 }, [{ type: "campfire", x: NaN, y: 1, lit: true, fuelSeconds: 1 }]), 0);
  assert.ok(CAMPFIRE_MAX_WARMTH > 0 && CAMPFIRE_MAX_WARMTH <= 30);
});

test("player temperature returns to baseline without fire and rises near a lit campfire", () => {
  const coldPlayer = createPlayer();
  coldPlayer.temperature = 50;
  updateNeeds(coldPlayer, 1);
  assert.ok(coldPlayer.temperature > 50 && coldPlayer.temperature < 75);

  const warmPlayer = createPlayer();
  warmPlayer.temperature = 75;
  updateNeeds(warmPlayer, 1, 1);
  assert.ok(warmPlayer.temperature > 75);
  assert.ok(warmPlayer.temperature <= 97);
});

test("invalid campfire warmth cannot push temperature outside the valid range", () => {
  const player = createPlayer();
  player.temperature = 75;
  updateNeeds(player, 1, Infinity);
  assert.ok(player.temperature >= 0 && player.temperature <= 100);
});

test("campfire can be fueled with wood and driftwood up to a safe maximum", () => {
  const state = makeState();
  const fire = state.placedObjects[0];
  state.inventory.wood = 2;
  state.inventory.driftwood = 1;
  assert.equal(findNearbyCampfire(state), fire);
  assert.equal(addCampfireFuel(state, fire, "wood").addedSeconds, 180);
  assert.equal(addCampfireFuel(state, fire, "driftwood").addedSeconds, 120);
  assert.equal(fire.fuelSeconds, 300);
  fire.fuelSeconds = 500;
  state.inventory.driftwood = 1;
  assert.equal(addCampfireFuel(state, fire, "driftwood").reason, "fuel_capacity");
  assert.equal(state.inventory.driftwood, 0);
  fire.fuelSeconds = CAMPFIRE_MAX_FUEL_SECONDS;
  assert.equal(addCampfireFuel(state, fire, "wood").reason, "fuel_full");
  assert.equal(state.inventory.wood, 1);
});

test("campfire fuel is not consumed by invalid actions and fire only lights with fuel", () => {
  const state = makeState();
  const fire = state.placedObjects[0];
  assert.equal(lightCampfire(state, fire).reason, "no_fuel");
  state.inventory.wood = 1;
  assert.equal(addCampfireFuel(state, fire, "wood").ok, true);
  assert.equal(lightCampfire(state, fire).ok, true);
  assert.equal(lightCampfire(state, fire).reason, "already_lit");
  assert.equal(extinguishCampfire(state, fire).ok, true);
  assert.equal(fire.fuelSeconds, 180);
  assert.equal(fire.lit, false);
});

test("fuel burns down, extinguishes automatically and pauses cooking when unlit", () => {
  const state = makeState();
  const fire = state.placedObjects[0];
  state.inventory.wood = 1;
  state.inventory.crab_meat = 1;
  addCampfireFuel(state, fire, "wood");
  lightCampfire(state, fire);
  startCampfireCooking(state, fire);
  updateCampfires(state, 10);
  assert.equal(fire.cookingRemainingSeconds, CAMPFIRE_COOK_SECONDS - 10);
  extinguishCampfire(state, fire);
  updateCampfires(state, 50);
  assert.equal(fire.cookingRemainingSeconds, CAMPFIRE_COOK_SECONDS - 10);
  lightCampfire(state, fire);
  updateCampfires(state, 14);
  assert.equal(fire.cookingState, "ready");
  updateCampfires(state, 156);
  assert.equal(fire.lit, false);
  assert.equal(fire.fuelSeconds, 0);
});

test("crab meat cooks over a lit fire and can be collected once ready", () => {
  const state = makeState();
  const fire = state.placedObjects[0];
  state.inventory.wood = 1;
  state.inventory.crab_meat = 1;
  addCampfireFuel(state, fire, "wood");
  lightCampfire(state, fire);
  assert.equal(startCampfireCooking(state, fire).ok, true);
  assert.equal(state.inventory.crab_meat, 0);
  updateCampfires(state, CAMPFIRE_COOK_SECONDS);
  assert.equal(fire.cookingState, "ready");
  assert.equal(collectCampfireCooking(state, fire).item, "cooked_crab_meat");
  assert.equal(state.inventory.cooked_crab_meat, 1);
  assert.equal(collectCampfireCooking(state, fire).reason, "not_ready");
});

test("ready cooked meat stays on the fire when the backpack is full", () => {
  const state = makeState();
  const fire = state.placedObjects[0];
  state.inventory.wood = 1;
  state.inventory.crab_meat = 1;
  addCampfireFuel(state, fire, "wood");
  lightCampfire(state, fire);
  startCampfireCooking(state, fire);
  updateCampfires(state, CAMPFIRE_COOK_SECONDS);
  state.inventory.wood = 16;
  assert.equal(collectCampfireCooking(state, fire).reason, "inventory_full");
  assert.equal(fire.cookingState, "ready");
  assert.equal(collectCampfireCooking({ ...state, inventory: createInventory() }, fire).ok, true);
});

test("cooked crab meat restores more hunger than raw crab meat", () => {
  const raw = { inventory: createInventory(), player: { hunger: 40 } };
  raw.inventory.crab_meat = 1;
  const cooked = { inventory: createInventory(), player: { hunger: 40 } };
  cooked.inventory.cooked_crab_meat = 1;
  assert.equal(useHotbarItem(raw, ["crab_meat", null, null, null, null], 0).ok, true);
  assert.equal(useHotbarItem(cooked, ["cooked_crab_meat", null, null, null, null], 0).ok, true);
  assert.equal(raw.player.hunger, 58);
  assert.equal(cooked.player.hunger, 68);
});
