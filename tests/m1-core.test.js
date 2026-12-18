import test from "node:test";
import { readFile } from "node:fs/promises";
import { toggleHudVisibility, setRadialMenuOpen, setContextActionLabel, setBuildButtonState, temperatureIndexToCelsius, isGameplayInputBlocked } from "../src/ui/hud.js";
import { getActiveMoodles } from "../src/ui/moodles.js";
import { drawIslandMap } from "../src/ui/islandMap.js";
import { createPointerLatch } from "../src/ui/mobileControls.js";
import assert from "node:assert/strict";
import { createIsland, isLand, resolveLandMovement } from "../src/world/islandGen.js";
import { createInventory, addItem, weightOf, hasItems, spendItems, setDebugInfiniteInventory } from "../src/systems/inventory.js";
import { craft } from "../src/systems/crafting.js";
import { getMovementIntent, getMovementSpeed, getDodgeStep } from "../src/systems/movement.js";
import { findNearbyResource, collectNearbyResource, listNearbyItems, collectNearbyItem, takeUsefulNearbyItems, dropInventoryItem } from "../src/systems/foraging.js";
import { removeItem } from "../src/systems/inventory.js";
import { findNearbyItem } from "../src/systems/foraging.js";
import { createTutorial, advanceTutorialTime, recordTutorialCraft, recordTutorialRaftLaunch, getTutorialMetrics, getTutorialStatus } from "../src/systems/tutorial.js";
import { render, getNightOpacity, getTerrainPalette, drawGroundContact, getPlayerRenderMotion } from "../src/engine/renderer.js";
import { compareIsoDepth, fromScreen } from "../src/engine/iso.js";
import { getPlayerFacingPose } from "../src/archipelago/render/PlayerRig.js";
import { clampCameraZoom, getPinchZoom, getCameraViewBounds, MIN_CAMERA_ZOOM, MAX_CAMERA_ZOOM } from "../src/engine/camera.js";
import { isWithinFieldOfView } from "../src/engine/lighting.js";
import { hasLineOfSight, canSee, canHear, getWindVector, canSmell } from "../src/systems/senses.js";
import { placeInventoryObject } from "../src/systems/placement.js";
import { findNearbyRaft, getActiveRaft, getRaftDimensions, boardRaft, disembarkRaft, moveRaft, expandRaft, setRaftAnchored, RAFT_UPGRADE_COST } from "../src/systems/vehicles.js";
import { BUILD_CATALOG, BUILD_RANGE, getBuildMaterials, getBuildTemplatePlan, getBuildPlanPreview, placeBuildPlan, demolishBuildingPiece, demolishPlacedObject, getBuildingPreview, getBuildingUpgradePreview, upgradeBuildingPiece, getBuildingEdgeKey, getOffsetBuildPosition, getBuildLineTiles, placeBuildingPiece, findNearbyDoor, toggleBuildingDoor, findNearbyStorage, transferToStorage, transferFromStorage, transferAllToStorage, transferAllFromStorage, resolveBuildingMovement } from "../src/systems/building.js";
import { baitCrabTrap, collectCrabTrap, findNearbyCrabTrap } from "../src/systems/crabTrap.js";
import { discoverNearbyLandmarks, findNearbyLandmark, searchWreck, searchLandmark } from "../src/systems/exploration.js";


test("building render depth follows isometric screen Y rather than grid Y alone", () => {
  const northWest = { x: 1, y: 3 };
  const southEast = { x: 3, y: 2 };
  assert.ok(compareIsoDepth(northWest, southEast) < 0);
  assert.equal(compareIsoDepth({ x: 2, y: 2 }, { x: 2, y: 2 }), 0);
  assert.ok(compareIsoDepth({ x: 1, y: 4 }, { x: 2, y: 3 }) > 0);
});

test("building ghost starts two tiles ahead of the player's facing direction", () => {
  assert.deepEqual(getOffsetBuildPosition({ x: 18, y: 18, facing: { x: 1, y: 0 } }), { x: 20, y: 18 });
  assert.deepEqual(getOffsetBuildPosition({ x: 18, y: 18, facing: { x: 0, y: -1 } }), { x: 18, y: 16 });
  assert.deepEqual(getOffsetBuildPosition({ x: 18, y: 18, facing: { x: 0, y: 0 } }), { x: 18, y: 20 });
  assert.equal(getOffsetBuildPosition({ x: 18, y: 18 }, 4), null);
  assert.equal(getOffsetBuildPosition(null), null);
});

test("build HUD button keeps its icon and reflects open and closed states", () => {
  const classes = new Set();
  const attrs = {};
  const label = { textContent: "STAVBA" };
  const button = {
    classList: { toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name); } },
    setAttribute(name, value) { attrs[name] = value; },
    querySelector(selector) { return selector === "span" ? label : null; }
  };
  assert.equal(setBuildButtonState(button, true), true);
  assert.equal(classes.has("selected"), true);
  assert.equal(attrs["aria-pressed"], "true");
  assert.equal(label.textContent, "ZAVRIEŤ");
  assert.equal(setBuildButtonState(button, false), true);
  assert.equal(classes.has("selected"), false);
  assert.equal(attrs["aria-pressed"], "false");
  assert.equal(label.textContent, "STAVBA");
});

test("gameplay input is blocked by every full-screen or modal HUD panel", () => {
  assert.equal(isGameplayInputBlocked(), false);
  for (const key of ["inventoryOpen", "craftingOpen", "mapOpen", "storageOpen", "debugOpen", "radialOpen", "buildMode", "campfireOpen"]) {
    assert.equal(isGameplayInputBlocked({ [key]: true }), true, key + " must block gameplay input");
  }
  assert.equal(isGameplayInputBlocked({ craftingOpen: false, mapOpen: false, inventoryOpen: false }), false);
});

test("survival HUD labels occupy a separate grid column from circular meters", async () => {
  const css = await readFile(new URL("../style.css", import.meta.url), "utf8");
  assert.match(css, /\.needs label\s*\{[^}]*grid-column:\s*2/s);
  assert.match(css, /\.needs progress\s*\{[^}]*grid-column:\s*1/s);
  assert.match(css, /@media\s*\(orientation:\s*landscape\)\s*\{\s*\.moodles\s*\{[^}]*top:\s*calc\(94px/s);
});

test("mobile build catalog docks to the bottom and exposes category cards and clear actions", async () => {
  const css = await readFile(new URL("../style.css", import.meta.url), "utf8");
  assert.match(css, /\.build-panel\s*\{[^}]*bottom:\s*0/s);
  assert.match(css, /\.build-categories\s*\{/);
  assert.match(css, /\.build-cards\s*\{/);
  assert.match(css, /\.build-actions #build-place\s*\{/);
  assert.match(css, /body\.build-mode \.hotbar/s);
  assert.match(css, /\.build-done\s*\{/);
});

test("thermal comfort index is presented as a bounded Celsius value", () => {
  assert.equal(temperatureIndexToCelsius(75), 25);
  assert.equal(temperatureIndexToCelsius(0), -5);
  assert.equal(temperatureIndexToCelsius(100), 35);
  assert.equal(temperatureIndexToCelsius(150), 35);
  assert.equal(temperatureIndexToCelsius(NaN), 25);
});

test("island generation is deterministic and has a playable spawn tile", () => {
  const first = createIsland(1847);
  const second = createIsland(1847);
  assert.deepEqual(first.tiles, second.tiles);
  assert.deepEqual(first.resources, second.resources);
  assert.equal(isLand(first, 18, 18), true);
  assert.equal(isLand(first, -1, -1), false);
});

test("starter island guarantees three nearby wood pickups for the opening axe", () => {
  for (const seed of [1847, 1, 42, 99, 2026, 7331]) {
    const island = createIsland(seed);
    const spawn = { x: 18, y: 18 };
    const starterWood = island.resources.filter((resource) =>
      resource.starterSupply === true &&
      resource.type === "wood" &&
      resource.amount === 1 &&
      isLand(island, resource.x, resource.y) &&
      Math.hypot(resource.x - spawn.x, resource.y - spawn.y) <= 4.5
    );
    assert.equal(starterWood.length, 3, `seed ${seed} should have exactly three nearby starter wood pickups`);
    assert.equal(new Set(starterWood.map((resource) => `${resource.x},${resource.y}`)).size, 3);
  }
});

test("starter island guarantees two nearby stone pickups across 100 seeds", () => {
  for (let seed = 0; seed < 100; seed += 1) {
    const island = createIsland(seed);
    const starterStone = island.resources.filter((resource) =>
      resource.starterSupply === true &&
      resource.type === "stone" &&
      resource.amount === 1 &&
      isLand(island, resource.x, resource.y) &&
      Math.hypot(resource.x - 18, resource.y - 18) <= 6
    );
    assert.equal(starterStone.length, 2, `seed ${seed} should have exactly two nearby starter stone pickups`);
    assert.equal(new Set(starterStone.map((resource) => `${resource.x},${resource.y}`)).size, 2);
  }
});

test("starter island has enough materials for the complete first crafting chain", () => {
  for (let seed = 0; seed < 100; seed += 1) {
    const island = createIsland(seed);
    const total = (type) => island.resources
      .filter((resource) => resource.type === type)
      .reduce((sum, resource) => sum + (resource.amount ?? 1), 0);
    const landmarkTypes = new Set(island.landmarks.map((landmark) => landmark.type));
    const availableWood = total("wood");
    const availableStone = total("stone");
    const availableFiber = total("fiber") +
      (landmarkTypes.has("wreck") ? 2 : 0) +
      (landmarkTypes.has("camp") ? 3 : 0);

    assert.ok(availableWood >= 9, `seed ${seed} needs 9 normal wood for axe, spear and campfire; found ${availableWood}`);
    assert.ok(availableStone >= 5, `seed ${seed} needs 5 stone for axe, spear and campfire; found ${availableStone}`);
    assert.ok(availableFiber >= 5, `seed ${seed} needs 5 fiber for spear and raft; found ${availableFiber}`);
    assert.ok(total("driftwood") >= 5, `seed ${seed} needs 5 driftwood for the first raft`);
    assert.ok(total("liana") >= 3, `seed ${seed} needs 3 lianas for the first raft`);
    assert.ok(landmarkTypes.has("wreck"), `seed ${seed} must generate the wreck fiber supply`);
    assert.ok(landmarkTypes.has("camp"), `seed ${seed} must generate the camp fiber supply`);
  }
});

test("starter island generates deterministic axe-harvestable trees on land", () => {
  const first = createIsland(1847);
  const second = createIsland(1847);
  const trees = first.resources.filter((resource) => resource.requiresTool === "stone_axe");
  assert.ok(trees.length > 0);
  assert.deepEqual(trees, second.resources.filter((resource) => resource.requiresTool === "stone_axe"));
  assert.ok(trees.every((tree) => tree.type === "wood" && tree.amount === 2 && isLand(first, tree.x, tree.y)));
});

test("land lookup accepts the containing tile and rejects water", () => {
  const island = createIsland(1847);
  const landTile = island.tiles[0];
  assert.equal(isLand(island, landTile.x + 0.2, landTile.y + 0.2), true);
  assert.equal(isLand(island, -100, -100), false);
});

test("movement slides along a blocked horizontal edge", () => {
  const island = { landKeys: new Set(["1,1", "1,2"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 1, y: 2 });
});

test("movement slides along a blocked vertical edge", () => {
  const island = { landKeys: new Set(["1,1", "2,1"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 2, y: 1 });
});

test("movement stops when both axes lead into water", () => {
  const island = { landKeys: new Set(["1,1"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 1, y: 1 });
});

test("free diagonal movement advances on both axes", () => {
  const island = { landKeys: new Set(["1,1", "2,1", "2,2"]) };
  assert.deepEqual(resolveLandMovement(island, 1, 1, 1, 1), { x: 2, y: 2 });
});

test("raft crafting respects the 16 kg starting inventory limit", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "driftwood", 5), true);
  assert.equal(addItem(inventory, "liana", 3), true);
  assert.equal(addItem(inventory, "fiber", 4), true);
  const result = craft(inventory, "raft");
  assert.equal(result.ok, true);
  assert.equal(inventory.raft, 1);
  assert.equal(weightOf(inventory), 8);
  assert.equal(inventory.capacity, 16);
});

test("first raft requires driftwood, lianas and fiber instead of normal wood", () => {
  const inventory = createInventory();
  Object.assign(inventory, { wood: 7, fiber: 4 });
  const before = { ...inventory };
  assert.equal(craft(inventory, "raft").ok, false);
  assert.deepEqual(inventory, before);
});

test("failed crafting does not consume ingredients", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "wood", 15), true);
  assert.equal(addItem(inventory, "fiber", 4), true);
  assert.equal(addItem(inventory, "stone", 1), false);
  const before = { ...inventory };
  const result = craft(inventory, "campfire");
  assert.equal(result.ok, false);
  assert.deepEqual(inventory, before);
});

test("day-night transitions match the 10 minute day and 10 minute night", () => {
  assert.equal(getNightOpacity(0), 0.48);
  assert.equal(getNightOpacity(45), 0);
  assert.equal(getNightOpacity(300), 0);
  assert.equal(getNightOpacity(555), 0);
  assert.equal(getNightOpacity(600), 0.48);
  assert.equal(getNightOpacity(900), 0.48);
  assert.equal(getNightOpacity(1200), 0.48);
  assert.equal(getNightOpacity(1200 + 45), 0);
});

test("inventory rejects zero, negative, fractional and non-finite item amounts", () => {
  const inventory = createInventory();
  for (const amount of [0, -1, 1.5, NaN, Infinity, "2"]) {
    assert.equal(addItem(inventory, "wood", amount), false);
  }
  assert.equal(weightOf(inventory), 0);
  assert.equal(inventory.wood, 0);
});

test("full inventory rejects an item without changing existing resources", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "wood", 16), true);
  const before = { ...inventory };
  assert.equal(addItem(inventory, "stone"), false);
  assert.deepEqual(inventory, before);
});

test("inventory rejects unknown items and corrupted item counts safely", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "unknown_item"), false);
  inventory.wood = -3;
  assert.equal(weightOf(inventory), 0);
  assert.equal(addItem(inventory, "wood"), false);
  assert.equal(inventory.wood, -3);
});

test("item spending validates every cost before changing inventory", () => {
  const inventory = createInventory();
  inventory.wood = 5;
  assert.equal(hasItems(inventory, { wood: 2 }), true);
  assert.equal(spendItems(inventory, { wood: 2 }), true);
  assert.equal(inventory.wood, 3);

  const before = { ...inventory };
  assert.equal(spendItems(inventory, { wood: -2 }), false);
  assert.equal(spendItems(inventory, { wood: 1, unknown_item: 1 }), false);
  assert.equal(spendItems(inventory, { wood: 4 }), false);
  assert.deepEqual(inventory, before);
});

test("inventory rejects invalid capacity and unsafe item counts", () => {
  const inventory = createInventory();
  inventory.capacity = 0;
  assert.equal(addItem(inventory, "wood"), false);
  inventory.capacity = 16;
  inventory.wood = Number.MAX_SAFE_INTEGER + 1;
  assert.equal(addItem(inventory, "wood"), false);
});

test("inventory rejects a count that would overflow the safe integer range", () => {
  const inventory = createInventory();
  inventory.wood = Number.MAX_SAFE_INTEGER;
  inventory.capacity = Number.MAX_VALUE;
  const before = { ...inventory };
  assert.equal(addItem(inventory, "wood"), false);
  assert.deepEqual(inventory, before);
});


const createForagingState = (resources, inventory = createInventory()) => ({
  island: { resources },
  collected: new Set(),
  player: { x: 10, y: 10 },
  inventory
});

test("foraging selects the nearest uncollected resource inside interaction range", () => {
  const resources = [
    { id: "far", x: 11.4, y: 10, type: "wood" },
    { id: "near", x: 10.4, y: 10, type: "stone" }
  ];
  const nearest = findNearbyResource(resources, new Set(), { x: 10, y: 10 });
  assert.equal(nearest.id, "near");
});

test("foraging ignores collected resources and resources outside the strict range", () => {
  const resources = [
    { id: "collected", x: 10.1, y: 10, type: "wood" },
    { id: "edge", x: 11.55, y: 10, type: "stone" }
  ];
  assert.equal(
    findNearbyResource(resources, new Set(["collected"]), { x: 10, y: 10 }),
    null
  );
});

test("successful gathering adds the resource to inventory and marks it collected", () => {
  const state = createForagingState([{ id: "wood-1", x: 10.5, y: 10, type: "wood" }]);
  const result = collectNearbyResource(state);
  assert.equal(result.ok, true);
  assert.equal(state.inventory.wood, 1);
  assert.equal(state.collected.has("wood-1"), true);
});

test("full inventory does not consume or mark a resource as collected", () => {
  const inventory = createInventory();
  inventory.wood = 16;
  const state = createForagingState(
    [{ id: "stone-1", x: 10.5, y: 10, type: "stone" }],
    inventory
  );
  const before = { ...inventory };
  const result = collectNearbyResource(state);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "inventory_rejected");
  assert.deepEqual(inventory, before);
  assert.equal(state.collected.has("stone-1"), false);
});

test("trees cannot be harvested without a stone axe", () => {
  const state = {
    island: { resources: [{ id: 21, x: 10.5, y: 10, type: "wood", amount: 2, requiresTool: "stone_axe" }] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 }, inventory: createInventory()
  };
  const result = collectNearbyItem(state, "resource:21", 1.55);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "tool_required");
  assert.equal(state.inventory.wood, 0);
  assert.equal(state.collected.has(21), false);
});

test("stone axe harvests a tree for two wood exactly once", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "stone_axe"), true);
  const state = {
    island: { resources: [{ id: 22, x: 10.5, y: 10, type: "wood", amount: 2, requiresTool: "stone_axe" }] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 }, inventory
  };
  const result = collectNearbyItem(state, "resource:22", 1.55);
  assert.equal(result.ok, true);
  assert.equal(result.item.requiresTool, "stone_axe");
  assert.equal(inventory.wood, 2);
  assert.equal(state.collected.has(22), true);
  assert.equal(collectNearbyItem(state, "resource:22", 1.55).ok, false);
  assert.equal(inventory.wood, 2);
});

test("tree remains available when the backpack cannot hold its wood", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "stone_axe"), true);
  assert.equal(addItem(inventory, "wood", 14), true);
  const state = {
    island: { resources: [{ id: 23, x: 10.5, y: 10, type: "wood", amount: 2, requiresTool: "stone_axe" }] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 }, inventory
  };
  const before = { ...inventory };
  const result = collectNearbyItem(state, "resource:23", 1.55);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "inventory_rejected");
  assert.deepEqual(inventory, before);
  assert.equal(state.collected.has(23), false);
});

test("gathering respects resource stack amounts atomically", () => {
  const state = createForagingState([
    { id: "fiber-stack", x: 10.25, y: 10, type: "fiber", amount: 3 }
  ]);
  const result = collectNearbyResource(state);
  assert.equal(result.ok, true);
  assert.equal(result.amount, 3);
  assert.equal(state.inventory.fiber, 3);
});

test("gathering defaults missing resource amounts to one", () => {
  const state = createForagingState([
    { id: "coconut-1", x: 10.25, y: 10, type: "coconut" }
  ]);
  const result = collectNearbyResource(state);
  assert.equal(result.ok, true);
  assert.equal(state.inventory.coconut, 1);
});

test("invalid resource amounts are rejected without losing the resource", () => {
  const state = createForagingState([
    { id: "bad-stack", x: 10.25, y: 10, type: "wood", amount: -2 }
  ]);
  const before = { ...state.inventory };
  const result = collectNearbyResource(state);
  assert.equal(result.ok, false);
  assert.deepEqual(state.inventory, before);
  assert.equal(state.collected.has("bad-stack"), false);
});


test("open UI locks joystick, keyboard, sprint and dodge movement intent", () => {
  const input = { x: 0.8, y: -0.4, sprint: true, dodge: true };
  const keys = new Set(["w", "d", "shift"]);
  assert.deepEqual(getMovementIntent(input, keys, true), {
    x: 0, y: 0, movementAmount: 0, sprinting: false, dodge: false
  });
});

test("movement intent combines joystick and keyboard input and normalizes diagonals", () => {
  const intent = getMovementIntent(
    { x: 0.5, y: 0, sprint: false, dodge: true },
    new Set(["d", "shift"]),
    false
  );
  assert.ok(Math.abs(intent.x - 1) < 1e-10);
  assert.equal(intent.y, 0);
  assert.equal(intent.movementAmount, 1);
  assert.equal(intent.sprinting, true);
  assert.equal(intent.dodge, true);
});

test("movement speed scales with joystick intent, stealth and sprint rules", () => {
  assert.equal(getMovementSpeed(3.2), 3.2);
  assert.equal(getMovementSpeed(3.2, { sprinting: true }), 5.28);
  assert.equal(getMovementSpeed(3.2, { stealth: true }), 1.536);
  assert.equal(getMovementSpeed(3.2, { stealth: true, sprinting: true }), 1.536);
  assert.equal(getMovementSpeed(0, { sprinting: true }), 0);
});

test("dodge step normalizes direction and respects the requested frame duration", () => {
  const step = getDodgeStep({ x: 3, y: 4 }, 2, 0.1);
  assert.ok(Math.abs(Math.hypot(step.x, step.y) - 0.76) < 1e-10);
  assert.ok(Math.abs(step.x - 0.456) < 1e-10);
  assert.ok(Math.abs(step.y - 0.608) < 1e-10);
});

test("dodge step safely rejects invalid direction and timing", () => {
  assert.deepEqual(getDodgeStep({ x: 0, y: 0 }, 3.2, 0.1), { x: 0, y: 0 });
  assert.deepEqual(getDodgeStep({ x: 1, y: 0 }, 3.2, -1), { x: 0, y: 0 });
  assert.deepEqual(getDodgeStep(null, 3.2, 0.1), { x: 0, y: 0 });
});


test("field of view accepts targets in front and within range", () => {
  const observer = { x: 5, y: 5, facing: { x: 1, y: 0 } };
  assert.equal(isWithinFieldOfView(observer, { x: 8, y: 5 }), true);
  assert.equal(isWithinFieldOfView(observer, { x: 6, y: 6 }), true);
});

test("field of view rejects targets behind, outside the cone or beyond range", () => {
  const observer = { x: 5, y: 5, facing: { x: 1, y: 0 } };
  assert.equal(isWithinFieldOfView(observer, { x: 2, y: 5 }), false);
  assert.equal(isWithinFieldOfView(observer, { x: 6, y: 9 }), false);
  assert.equal(isWithinFieldOfView(observer, { x: 20, y: 5 }), false);
});

test("field of view handles zero distance and rejects invalid observer data", () => {
  const observer = { x: 5, y: 5, facing: { x: 1, y: 0 } };
  assert.equal(isWithinFieldOfView(observer, { x: 5, y: 5 }), true);
  assert.equal(isWithinFieldOfView({ x: 0, y: 0 }, { x: 1, y: 1 }), false);
  assert.equal(isWithinFieldOfView(observer, { x: NaN, y: 1 }), false);
});

test("field of view supports configurable range and angle", () => {
  const observer = { x: 0, y: 0, facing: { x: 0, y: 1 } };
  assert.equal(isWithinFieldOfView(observer, { x: 2, y: 0 }, { halfAngle: Math.PI / 2 }), true);
  assert.equal(isWithinFieldOfView(observer, { x: 2, y: 0 }, { halfAngle: Math.PI / 4 }), false);
  assert.equal(isWithinFieldOfView(observer, { x: 0, y: 3 }, { range: 2 }), false);
});


test("inventory item removal validates amount and never removes more than owned", () => {
  const inventory = createInventory();
  inventory.wood = 3;
  assert.equal(removeItem(inventory, "wood", 2), true);
  assert.equal(inventory.wood, 1);
  assert.equal(removeItem(inventory, "wood", 2), false);
  assert.equal(removeItem(inventory, "wood", 0), false);
  assert.equal(inventory.wood, 1);
});

test("one-tap nearby list sorts natural and dropped items by distance", () => {
  const state = {
    island: { resources: [
      { id: 1, x: 12, y: 10, type: "wood", amount: 1 },
      { id: 2, x: 10.5, y: 10, type: "stone", amount: 1 }
    ] },
    collected: new Set(),
    groundItems: [{ id: "drop-1", type: "fiber", amount: 2, x: 10.2, y: 10 }],
    player: { x: 10, y: 10 }, inventory: createInventory()
  };
  assert.deepEqual(listNearbyItems(state).map((item) => item.key),
    ["ground:drop-1", "resource:2", "resource:1"]);
});

test("one-tap pickup transfers a natural resource only after inventory accepts it", () => {
  const state = {
    island: { resources: [{ id: 4, x: 11, y: 10, type: "wood", amount: 2 }] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 },
    inventory: createInventory()
  };
  assert.equal(collectNearbyItem(state, "resource:4").ok, true);
  assert.equal(state.inventory.wood, 2);
  assert.equal(state.collected.has(4), true);
});

test("one-tap pickup leaves a nearby resource untouched when the bag is full", () => {
  const inventory = createInventory();
  inventory.wood = 16;
  const state = {
    island: { resources: [{ id: 5, x: 10.5, y: 10, type: "stone", amount: 1 }] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 }, inventory
  };
  assert.equal(collectNearbyItem(state, "resource:5").ok, false);
  assert.equal(state.collected.has(5), false);
  assert.equal(inventory.wood, 16);
});

test("one-tap pickup removes a dropped stack from the ground after transfer", () => {
  const state = {
    island: { resources: [] }, collected: new Set(),
    groundItems: [{ id: "drop-7", type: "fiber", amount: 3, x: 10.1, y: 10 }],
    player: { x: 10, y: 10 }, inventory: createInventory()
  };
  assert.equal(collectNearbyItem(state, "ground:drop-7").ok, true);
  assert.equal(state.inventory.fiber, 3);
  assert.equal(state.groundItems.length, 0);
});

test("one-tap drop moves exactly one item from the bag to the player's position", () => {
  const state = {
    player: { x: 12, y: 8 }, inventory: createInventory(),
    groundItems: [], nextGroundItemId: 1
  };
  state.inventory.wood = 3;
  const result = dropInventoryItem(state, "wood");
  assert.equal(result.ok, true);
  assert.equal(state.inventory.wood, 2);
  assert.deepEqual(state.groundItems[0], {
    id: "drop-1", type: "wood", amount: 1, x: 12, y: 8
  });
});

test("bulk take collects useful nearby items and preserves items rejected by capacity", () => {
  const inventory = createInventory();
  inventory.wood = 15;
  const state = {
    island: { resources: [
      { id: 8, x: 10.1, y: 10, type: "stone", amount: 1 },
      { id: 9, x: 10.2, y: 10, type: "fiber", amount: 2 }
    ] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 }, inventory
  };
  const result = takeUsefulNearbyItems(state);
  assert.equal(result.length, 1);
  assert.equal(state.collected.has(8), false);
  assert.equal(state.collected.has(9), true);
});


import {
  grantDebugResources, toggleDebugTime, healDebugPlayer, teleportDebugPlayerToSpawn
} from "../src/systems/debug.js";

test("debug resource grant adds a fixed bundle without changing the normal capacity", () => {
  const inventory = createInventory();
  assert.equal(grantDebugResources(inventory), true);
  assert.deepEqual(
    [inventory.wood, inventory.stone, inventory.coconut, inventory.fiber, inventory.driftwood, inventory.liana, inventory.crab_meat, inventory.capacity],
    [10, 10, 10, 10, 10, 10, 10, 16]
  );
});

test("debug infinite inventory bypasses weight only while enabled and is not saved", () => {
  const inventory = createInventory();
  assert.equal(setDebugInfiniteInventory(inventory, true), true);
  assert.equal(addItem(inventory, "wood", 20), true);
  assert.equal(weightOf(inventory), 20);
  assert.equal(JSON.stringify(inventory).includes("debugInfiniteInventory"), false);
  assert.equal(setDebugInfiniteInventory(inventory, false), true);
  assert.equal(addItem(inventory, "stone"), false);
  assert.equal(inventory.wood, 20);
  assert.equal(inventory.stone, 0);
});

test("debug resource grant rejects invalid amounts and corrupted inventories atomically", () => {
  const inventory = createInventory();
  inventory.wood = 4;
  inventory.stone = -1;
  const before = { ...inventory };
  assert.equal(grantDebugResources(inventory), false);
  assert.deepEqual(inventory, before);
  assert.equal(grantDebugResources(createInventory(), 0), false);
  assert.equal(grantDebugResources(createInventory(), 1001), false);
});

test("debug time toggle switches day and night without changing the current day", () => {
  const state = { worldTime: 1234 };
  assert.equal(toggleDebugTime(state), true);
  assert.equal(state.worldTime, 2100);
  assert.equal(toggleDebugTime(state), true);
  assert.equal(state.worldTime, 1500);
});

test("debug healing restores health and survival needs", () => {
  const player = { health: 5, hunger: 0, thirst: 2, temperature: 10 };
  assert.equal(healDebugPlayer(player), true);
  assert.deepEqual(player, { health: 100, hunger: 100, thirst: 100, temperature: 75 });
});

test("debug teleport chooses a real land tile nearest the island center", () => {
  const state = {
    island: { size: 5, tiles: [{ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 4, y: 4 }] },
    player: { x: 99, y: 99, facing: { x: 1, y: 0 } }
  };
  assert.equal(teleportDebugPlayerToSpawn(state), true);
  assert.deepEqual(state.player, { x: 2, y: 2, facing: { x: 0, y: 1 } });
});


test("context action targets the nearest pickup inside interaction reach", () => {
  const state = {
    island: { resources: [
      { id: 1, x: 11.4, y: 10, type: "wood", amount: 1 },
      { id: 2, x: 10.4, y: 10, type: "stone", amount: 1 }
    ] },
    collected: new Set(), groundItems: [], player: { x: 10, y: 10 },
    inventory: createInventory()
  };
  assert.equal(findNearbyItem(state).key, "resource:2");
  state.collected.add(2);
  state.island.resources[0].x = 12;
  assert.equal(findNearbyItem(state), null);
});

test("context action can target a dropped item and rejects items outside reach", () => {
  const state = {
    island: { resources: [] }, collected: new Set(),
    groundItems: [{ id: "drop-2", type: "fiber", amount: 1, x: 11, y: 10 }],
    player: { x: 10, y: 10 }, inventory: createInventory()
  };
  assert.equal(findNearbyItem(state).key, "ground:drop-2");
  state.groundItems[0].x = 12;
  assert.equal(findNearbyItem(state), null);
});


test("starting backpack can carry more than the previous 8 kg limit", () => {
  const inventory = createInventory();
  assert.equal(inventory.capacity, 16);
  assert.equal(addItem(inventory, "wood", 12), true);
  assert.equal(weightOf(inventory), 12);
  assert.equal(addItem(inventory, "stone", 2), true);
  assert.equal(weightOf(inventory), 15);
  assert.equal(addItem(inventory, "fiber", 6), false);
  assert.equal(weightOf(inventory), 15);
});

test("spear recipe consumes only its ingredients and respects inventory capacity", () => {
  const inventory = createInventory();
  assert.equal(addItem(inventory, "wood", 2), true);
  assert.equal(addItem(inventory, "stone", 1), true);
  assert.equal(addItem(inventory, "fiber", 1), true);
  const result = craft(inventory, "spear");
  assert.deepEqual(result, { ok: true, item: "spear" });
  assert.equal(inventory.spear, 1);
  assert.equal(inventory.wood, 0);
  assert.equal(inventory.stone, 0);
  assert.equal(inventory.fiber, 0);
  assert.equal(weightOf(inventory), 1.5);
});

test("spear recipe failure preserves every ingredient", () => {
  const inventory = createInventory();
  inventory.wood = 2;
  inventory.stone = 1;
  const before = { ...inventory };
  assert.equal(craft(inventory, "spear").ok, false);
  assert.deepEqual(inventory, before);
});

test("tutorial advances through axe, spear, campfire and raft in order", () => {
  const tutorial = createTutorial();
  assert.equal(getTutorialStatus(tutorial).title, "Vyrob kamennú sekeru");
  assert.equal(getTutorialStatus(tutorial).protectionActive, true);
  assert.equal(advanceTutorialTime(tutorial, 32), false);
  assert.equal(advanceTutorialTime(tutorial, 32 / 10), false);
  assert.equal(advanceTutorialTime(tutorial, 0.05), true);
  assert.equal(recordTutorialCraft(tutorial, "stone_axe", 12), true);
  assert.equal(getTutorialMetrics(tutorial).milestoneTimes.stone_axe, 12);
  assert.equal(getTutorialStatus(tutorial).title, "Vyrob oštep");
  assert.equal(recordTutorialCraft(tutorial, "spear"), true);
  assert.equal(recordTutorialCraft(tutorial, "spear"), false);
  assert.equal(recordTutorialCraft(tutorial, "campfire"), true);
  assert.equal(getTutorialStatus(tutorial).title, "Priprav prvú plť");
  assert.equal(recordTutorialCraft(tutorial, "raft", 245), true);
  assert.equal(recordTutorialRaftLaunch(tutorial, 300), true);
  assert.equal(recordTutorialRaftLaunch(tutorial, 310), false);
  assert.equal(getTutorialMetrics(tutorial).raftLaunchedAt, 300);
  assert.equal(getTutorialStatus(tutorial).complete, true);
  assert.equal(getTutorialStatus(tutorial).protectionActive, false);
});

test("tutorial rejects unknown milestones and tolerates malformed state", () => {
  const tutorial = createTutorial();
  assert.equal(recordTutorialCraft(tutorial, "unknown"), false);
  assert.equal(getTutorialStatus(null).complete, false);
  assert.equal(getTutorialStatus({ crafted: ["unknown"] }).step, 0);
});


import {
  createHotbar, normalizeHotbar, assignHotbarItem, consumeCoconut, consumeCrabMeat, useHotbarItem
} from "../src/systems/hotbar.js";

test("hotbar always normalizes to five unique valid item slots and migrates four-slot saves", () => {
  assert.deepEqual(createHotbar(), [null, null, null, null, null]);
  assert.deepEqual(
    normalizeHotbar(["wood", "wood", "unknown", "coconut", "stone"]),
    ["wood", null, null, "coconut", "stone"]
  );
  assert.deepEqual(normalizeHotbar(["coconut", "wood", null, null]), ["coconut", "wood", null, null, null]);
  assert.deepEqual(normalizeHotbar("invalid"), [null, null, null, null, null]);
});

test("assigning an inventory item moves it to the active slot and normalizes duplicates", () => {
  const inventory = createInventory();
  inventory.wood = 2;
  inventory.stone = 1;
  inventory.coconut = 1;
  inventory.fiber = 1;
  const hotbar = ["wood", null, "wood", null];
  assert.equal(assignHotbarItem(hotbar, 2, "coconut", inventory), true);
  assert.deepEqual(hotbar, ["wood", null, "coconut", null, null]);
  assert.equal(assignHotbarItem(hotbar, 4, "wood", inventory), true);
  assert.deepEqual(hotbar, [null, null, "coconut", null, "wood"]);
  assert.equal(assignHotbarItem(hotbar, 1, "stone", inventory), true);
  assert.deepEqual(hotbar, [null, "stone", "coconut", null, "wood"]);
  assert.equal(assignHotbarItem(hotbar, 0, "stone", inventory), true);
  assert.deepEqual(hotbar, ["stone", null, "coconut", null, "wood"]);
  assert.equal(assignHotbarItem(hotbar, 1, "wood", inventory), true);
  assert.deepEqual(hotbar, ["stone", "wood", "coconut", null, null]);
  assert.equal(assignHotbarItem(hotbar, 3, "fiber", inventory), true);
  assert.deepEqual(hotbar, ["stone", "wood", "coconut", "fiber", null]);
});

test("coconut consumption restores hunger and thirst and consumes exactly one item", () => {
  const state = {
    inventory: createInventory(),
    player: { hunger: 91, thirst: 82 }
  };
  state.inventory.coconut = 2;
  assert.deepEqual(consumeCoconut(state), { ok: true, item: "coconut" });
  assert.equal(state.player.hunger, 100);
  assert.equal(state.player.thirst, 100);
  assert.equal(state.inventory.coconut, 1);
});

test("coconut use rejects missing items without changing survival values", () => {
  const state = { inventory: createInventory(), player: { hunger: 30, thirst: 20 } };
  assert.deepEqual(consumeCoconut(state), { ok: false, reason: "missing_item" });
  assert.equal(state.player.hunger, 30);
  assert.equal(state.player.thirst, 20);
});

test("hotbar use only activates a supported consumable and safely rejects empty or tool slots", () => {
  const state = {
    inventory: createInventory(),
    player: { hunger: 40, thirst: 40 }
  };
  state.inventory.coconut = 1;
  state.inventory.stone_axe = 1;
  const hotbar = ["stone_axe", "coconut", null, null, null];
  assert.deepEqual(useHotbarItem(state, hotbar, 1), { ok: true, item: "coconut" });
  assert.equal(state.inventory.coconut, 0);
  assert.equal(useHotbarItem(state, hotbar, 0).reason, "not_usable");
  assert.equal(useHotbarItem(state, hotbar, 2).reason, "empty_slot");
});


test("debug crafting can use debug-granted resources above normal carry capacity", () => {
  const inventory = createInventory();
  inventory.wood = 10;
  inventory.stone = 10;
  inventory.coconut = 10;
  inventory.fiber = 10;
  assert.ok(weightOf(inventory) > inventory.capacity);
  const normalAttempt = craft(inventory, "stone_axe");
  assert.equal(normalAttempt.ok, false);
  assert.equal(inventory.wood, 10);
  assert.equal(inventory.stone, 10);

  const debugAttempt = craft(inventory, "stone_axe", { ignoreCapacity: true });
  assert.deepEqual(debugAttempt, { ok: true, item: "stone_axe" });
  assert.equal(inventory.wood, 7);
  assert.equal(inventory.stone, 8);
  assert.equal(inventory.stone_axe, 1);
});

test("debug crafting still requires ingredients and rejects unsafe output counts", () => {
  const inventory = createInventory();
  inventory.wood = 2;
  inventory.stone = 1;
  const before = { ...inventory };
  assert.equal(craft(inventory, "stone_axe", { ignoreCapacity: true }).ok, false);
  assert.deepEqual(inventory, before);
  inventory.wood = 3;
  inventory.stone = 2;
  inventory.stone_axe = Number.MAX_SAFE_INTEGER;
  const overflowBefore = { ...inventory };
  assert.equal(craft(inventory, "stone_axe", { ignoreCapacity: true }).ok, false);
  assert.deepEqual(inventory, overflowBefore);
});


test("campfire can be placed on land and is removed from inventory", () => {
  const island = createIsland(1847);
  const player = { x: 18, y: 18 };
  const state = {
    island, player, inventory: createInventory(), placedObjects: [], nextPlacedObjectId: 1
  };
  state.inventory.campfire = 1;
  const result = placeInventoryObject(state, "campfire");
  assert.equal(result.ok, true);
  assert.deepEqual(result.object, { id: "placed-1", type: "campfire", x: 18, y: 18 });
  assert.equal(state.inventory.campfire, 0);
  assert.equal(state.placedObjects.length, 1);
});

test("raft can only be launched from a shoreline and is placed on adjacent water", () => {
  const island = createIsland(1847);
  const shore = island.tiles.find((tile) =>
    [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => !isLand(island, tile.x + dx, tile.y + dy))
  );
  const state = {
    island, player: { x: shore.x, y: shore.y }, inventory: createInventory(),
    placedObjects: [], nextPlacedObjectId: 1
  };
  state.inventory.raft = 1;
  const result = placeInventoryObject(state, "raft");
  assert.equal(result.ok, true);
  assert.equal(isLand(island, result.object.x, result.object.y), false);
  assert.ok(Math.hypot(result.object.x + 1 - shore.x, result.object.y + 1 - shore.y) <= Math.SQRT2);
  assert.equal(state.inventory.raft, 0);
});

test("placement rejects invalid terrain and preserves the item", () => {
  const island = createIsland(1847);
  const state = {
    island, player: { x: 0, y: 0 }, inventory: createInventory(),
    placedObjects: [], nextPlacedObjectId: 1
  };
  state.inventory.campfire = 1;
  assert.equal(placeInventoryObject(state, "campfire").ok, false);
  assert.equal(state.inventory.campfire, 1);
  assert.equal(state.placedObjects.length, 0);
});


test("crab trap can be placed on a shoreline tile and is removed from inventory", () => {
  const island = createIsland(1847);
  const shore = island.tiles.find((tile) =>
    [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => !isLand(island, tile.x + dx, tile.y + dy))
  );
  const state = {
    island, player: { x: shore.x, y: shore.y }, inventory: createInventory(),
    placedObjects: [], nextPlacedObjectId: 1
  };
  state.inventory.crab_trap = 1;
  const result = placeInventoryObject(state, "crab_trap");
  assert.equal(result.ok, true);
  assert.deepEqual(result.object, { id: "placed-1", type: "crab_trap", x: shore.x, y: shore.y });
  assert.equal(state.inventory.crab_trap, 0);
  assert.equal(state.placedObjects.length, 1);
});

test("crab trap cannot be placed inland and remains in inventory", () => {
  const island = createIsland(1847);
  const state = {
    island, player: { x: 18, y: 18 }, inventory: createInventory(),
    placedObjects: [], nextPlacedObjectId: 1
  };
  state.inventory.crab_trap = 1;
  const result = placeInventoryObject(state, "crab_trap");
  assert.equal(result.ok, false);
  assert.equal(state.inventory.crab_trap, 1);
  assert.equal(state.placedObjects.length, 0);
});

test("crab trap crafting consumes wood and fiber and respects inventory capacity", () => {
  const inventory = createInventory();
  inventory.wood = 3;
  inventory.fiber = 3;
  const result = craft(inventory, "crab_trap");
  assert.deepEqual(result, { ok: true, item: "crab_trap" });
  assert.equal(inventory.wood, 0);
  assert.equal(inventory.fiber, 0);
  assert.equal(inventory.crab_trap, 1);
});

test("crab trap requires coconut bait and catches only after 90 world seconds", () => {
  const trap = { id: "placed-1", type: "crab_trap", x: 4, y: 4 };
  const state = {
    player: { x: 4, y: 4 }, inventory: createInventory(),
    placedObjects: [trap], worldTime: 20
  };
  assert.equal(findNearbyCrabTrap(state), trap);
  assert.equal(baitCrabTrap(state, trap).reason, "no_bait");
  state.inventory.coconut = 1;
  assert.equal(baitCrabTrap(state, trap).readyAt, 110);
  assert.equal(state.inventory.coconut, 0);
  state.worldTime = 109;
  assert.equal(collectCrabTrap(state, trap).reason, "not_ready");
  state.worldTime = 110;
  assert.equal(collectCrabTrap(state, trap).ok, true);
  assert.equal(state.inventory.crab_meat, 1);
  assert.equal(Number.isFinite(trap.readyAt), false);
});

test("crab trap keeps its catch ready when the inventory is full", () => {
  const trap = { id: "placed-1", type: "crab_trap", x: 4, y: 4, baitedAt: 0, readyAt: 90 };
  const inventory = createInventory();
  inventory.wood = 16;
  const state = { player: { x: 4, y: 4 }, inventory, placedObjects: [trap], worldTime: 90 };
  const result = collectCrabTrap(state, trap);
  assert.equal(result.reason, "inventory_full");
  assert.equal(trap.readyAt, 90);
  assert.equal(inventory.wood, 16);
});


test("island generation creates one deterministic shoreline wreck landmark", () => {
  const first = createIsland(1847);
  const second = createIsland(1847);
  assert.deepEqual(first.landmarks, second.landmarks);
  assert.equal(first.landmarks.length, 7);
  assert.equal(first.landmarks[0].type, "wreck");
  assert.equal(first.landmarks[0].name, "Vrak na pobreží");
  assert.equal(first.landmarks[1].type, "lookout");
  assert.equal(first.landmarks[1].name, "Vyhliadka na útesoch");
  assert.equal(first.landmarks[2].id, "camp-1");
  assert.equal(first.landmarks[2].type, "camp");
  assert.equal(first.landmarks[2].name, "Opustený tábor");
  assert.equal(first.landmarks[3].id, "cache-1");
  assert.equal(first.landmarks[3].type, "cache");
  assert.equal(first.landmarks[3].requiresDiscovery, "lookout-1");
  assert.equal(first.landmarks[3].name, "Zakopaná skrýša");
  assert.equal(first.landmarks[4].type, "cave");
  assert.equal(first.landmarks[4].id, "cave-1");
  assert.equal(first.landmarks[5].type, "map_bottle");
  assert.equal(first.landmarks[5].id, "map-1");
  assert.equal(first.landmarks[6].type, "suitcase");
  assert.equal(first.landmarks[6].id, "suitcase-1");
  assert.ok(first.landmarks.every((point, index) => first.landmarks.slice(index + 1)
    .every((other) => Math.hypot(point.x - other.x, point.y - other.y) >= 4)));
  assert.notDeepEqual(
    [first.landmarks[0].x, first.landmarks[0].y],
    [first.landmarks[1].x, first.landmarks[1].y]
  );
  assert.equal(first.landmarks.every((point) => point.x >= 0 && point.y >= 0), true);
});

test("all 100 starter-island seeds generate seven separated landmarks on valid terrain", () => {
  const expectedTypes = ["wreck", "lookout", "camp", "cache", "cave", "map_bottle", "suitcase"];
  for (let seed = 0; seed < 100; seed += 1) {
    const island = createIsland(seed);
    assert.deepEqual(
      island.landmarks.map((landmark) => landmark.type),
      expectedTypes,
      `seed ${seed} should generate the complete landmark set`
    );
    for (let index = 0; index < island.landmarks.length; index += 1) {
      const landmark = island.landmarks[index];
      assert.equal(isLand(island, landmark.x, landmark.y), true,
        `seed ${seed} landmark ${landmark.id} must be on land`);
      for (const other of island.landmarks.slice(index + 1)) {
        assert.ok(Math.hypot(landmark.x - other.x, landmark.y - other.y) >= 4,
          `seed ${seed} landmarks ${landmark.id} and ${other.id} must remain separated`);
      }
    }
  }
});

test("map bottle records a persistent clue without requiring backpack space", () => {
  const island = createIsland(1847);
  const bottle = island.landmarks.find((point) => point.type === "map_bottle");
  const inventory = createInventory(); inventory.wood = 8;
  const state = { island, player: { x: bottle.x, y: bottle.y }, inventory,
    discoveredLandmarks: new Set(), lootedLandmarks: new Set(), mapClue: false };
  assert.deepEqual(discoverNearbyLandmarks(state), [bottle]);
  assert.equal(findNearbyLandmark(state), bottle);
  assert.deepEqual(searchLandmark(state, bottle), { ok: true, reward: {}, mapClue: true });
  assert.equal(state.mapClue, true);
  assert.equal(searchLandmark(state, bottle).reason, "already_looted");
});

test("cave and suitcase rewards are one-time and stay available when backpack is full", () => {
  const island = createIsland(1847);
  const cave = island.landmarks.find((point) => point.type === "cave");
  const suitcase = island.landmarks.find((point) => point.type === "suitcase");
  const inventory = createInventory(); inventory.wood = 16;
  const state = { island, player: { x: cave.x, y: cave.y }, inventory,
    discoveredLandmarks: new Set(), lootedLandmarks: new Set() };
  discoverNearbyLandmarks(state);
  assert.equal(searchLandmark(state, cave).reason, "inventory_full");
  assert.equal(state.lootedLandmarks.has(cave.id), false);
  inventory.wood = 0;
  assert.deepEqual(searchLandmark(state, cave), { ok: true, reward: { stone: 2, fiber: 2 } });
  assert.equal(searchLandmark(state, cave).reason, "already_looted");
  state.player = { x: suitcase.x, y: suitcase.y }; discoverNearbyLandmarks(state);
  inventory.wood = 16;
  assert.equal(searchLandmark(state, suitcase).reason, "inventory_full");
  assert.equal(state.lootedLandmarks.has(suitcase.id), false);
});

test("nearby unlooted landmark takes priority over a closer completed landmark", () => {
  const completed = { id: "wreck-1", type: "wreck", x: 10, y: 10 };
  const available = { id: "camp-1", type: "camp", x: 11, y: 10 };
  const state = {
    island: { landmarks: [completed, available] },
    player: { x: 10, y: 10 },
    discoveredLandmarks: new Set(["wreck-1", "camp-1"]),
    lootedLandmarks: new Set(["wreck-1"])
  };
  assert.equal(findNearbyLandmark(state), available);
  state.lootedLandmarks.add("camp-1");
  assert.equal(findNearbyLandmark(state), completed,
    "when all nearby landmarks are completed, retain nearest completed feedback");
});

test("lookout is a discoverable landmark but does not expose a wreck loot action", () => {
  const island = createIsland(1847);
  const lookout = island.landmarks.find((point) => point.type === "lookout");
  const state = {
    island, player: { x: lookout.x, y: lookout.y },
    discoveredLandmarks: new Set(), lootedLandmarks: new Set()
  };
  assert.deepEqual(discoverNearbyLandmarks(state), [lookout]);
  assert.equal(findNearbyLandmark(state), null);
});

test("hidden cache is revealed only after discovering the lookout and grants a one-time tool", () => {
  const island = createIsland(1847);
  const lookout = island.landmarks.find((point) => point.type === "lookout");
  const cache = island.landmarks.find((point) => point.type === "cache");
  const state = {
    island, player: { x: cache.x, y: cache.y }, inventory: createInventory(),
    discoveredLandmarks: new Set(), lootedLandmarks: new Set()
  };
  assert.deepEqual(discoverNearbyLandmarks(state), []);
  assert.equal(findNearbyLandmark(state), null);
  state.player = { x: lookout.x, y: lookout.y };
  assert.deepEqual(discoverNearbyLandmarks(state), [lookout]);
  state.player = { x: cache.x, y: cache.y };
  assert.deepEqual(discoverNearbyLandmarks(state), [cache]);
  assert.equal(findNearbyLandmark(state), cache);
  assert.deepEqual(searchLandmark(state, cache), {
    ok: true, reward: { stone_axe: 1, fiber: 2 }
  });
  assert.equal(state.inventory.stone_axe, 1);
  assert.equal(state.inventory.fiber, 2);
  assert.equal(searchLandmark(state, cache).reason, "already_looted");
});

test("abandoned camp is discoverable and grants its one-time supply cache", () => {
  const island = createIsland(1847);
  const camp = island.landmarks.find((point) => point.type === "camp");
  const state = {
    island, player: { x: camp.x, y: camp.y },
    inventory: createInventory(), discoveredLandmarks: new Set(),
    lootedLandmarks: new Set()
  };
  assert.deepEqual(discoverNearbyLandmarks(state), [camp]);
  assert.equal(findNearbyLandmark(state), camp);
  assert.deepEqual(searchLandmark(state, camp), {
    ok: true, reward: { stone: 2, fiber: 3, coconut: 1 }
  });
  assert.equal(state.inventory.stone, 2);
  assert.equal(state.inventory.fiber, 3);
  assert.equal(state.inventory.coconut, 1);
  assert.equal(searchLandmark(state, camp).reason, "already_looted");
});

test("camp supply cache remains untouched when the backpack is too full", () => {
  const island = createIsland(1847);
  const camp = island.landmarks.find((point) => point.type === "camp");
  const inventory = createInventory();
  inventory.wood = 12;
  const state = { island, inventory, lootedLandmarks: new Set() };
  assert.equal(searchLandmark(state, camp).reason, "inventory_full");
  assert.equal(inventory.wood, 12);
  assert.equal(state.lootedLandmarks.has(camp.id), false);
});

test("landmark is discovered once when the player approaches", () => {
  const landmark = { id: "wreck-1", type: "wreck", x: 4, y: 4, name: "Vrak na pobreží" };
  const state = {
    island: { landmarks: [landmark] }, player: { x: 0, y: 0 },
    discoveredLandmarks: new Set()
  };
  assert.deepEqual(discoverNearbyLandmarks(state), []);
  state.player = { x: 2, y: 2 };
  assert.deepEqual(discoverNearbyLandmarks(state), [landmark]);
  assert.deepEqual(discoverNearbyLandmarks(state), []);
  assert.equal(findNearbyLandmark({ ...state, player: { x: 4, y: 4 } }), landmark);
});

test("wreck reward is granted once and stored as a persistent loot claim", () => {
  const landmark = { id: "wreck-1", type: "wreck", x: 4, y: 4 };
  const state = {
    island: { landmarks: [landmark] }, inventory: createInventory(),
    lootedLandmarks: new Set()
  };
  const result = searchWreck(state, landmark);
  assert.deepEqual(result, { ok: true, reward: { wood: 2, fiber: 2, coconut: 1 } });
  assert.equal(state.inventory.wood, 2);
  assert.equal(state.inventory.fiber, 2);
  assert.equal(state.inventory.coconut, 1);
  assert.equal(searchWreck(state, landmark).reason, "already_looted");
});

test("wreck keeps its reward when the backpack has less than 3 kg free", () => {
  const landmark = { id: "wreck-1", type: "wreck", x: 4, y: 4 };
  const inventory = createInventory();
  inventory.wood = 14;
  const state = {
    island: { landmarks: [landmark] }, inventory,
    lootedLandmarks: new Set()
  };
  assert.equal(searchWreck(state, landmark).reason, "inventory_full");
  assert.equal(inventory.wood, 14);
  assert.equal(state.lootedLandmarks.has(landmark.id), false);
});

test("crab meat can be eaten from the hotbar and restores hunger", () => {
  const state = {
    inventory: createInventory(),
    player: { hunger: 40, thirst: 70 }
  };
  state.inventory.crab_meat = 1;
  const result = useHotbarItem(state, ["crab_meat", null, null, null, null], 0);
  assert.deepEqual(result, { ok: true, item: "crab_meat" });
  assert.equal(state.inventory.crab_meat, 0);
  assert.equal(state.player.hunger, 58);
  assert.equal(state.player.thirst, 70);
  assert.equal(consumeCrabMeat(state).reason, "missing_item");
});

test("building line creates bounded continuous tile rows", () => {
  assert.deepEqual(getBuildLineTiles({ x: 2, y: 3 }, { x: 5, y: 3 }), [
    { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }
  ]);
  assert.deepEqual(getBuildLineTiles({ x: 1, y: 1 }, { x: 3, y: 3 }), [
    { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }
  ]);
  assert.equal(getBuildLineTiles({ x: 0, y: 0 }, { x: 20, y: 0 }, 5).length, 5);
  assert.deepEqual(getBuildLineTiles(null, { x: 1, y: 1 }), []);
});

test("building preview requires land, reach, materials and a foundation", () => {
  const island = createIsland(1847);
  const inventory = createInventory();
  inventory.wood = 6;
  const state = {
    island, player: { x: 18, y: 18 }, inventory,
    buildings: [], nextBuildingId: 1
  };
  assert.equal(getBuildingPreview(state, "wall", 18, 18).reason, "needs_foundation");
  assert.equal(getBuildingPreview(state, "foundation", 30, 30).reason, "out_of_reach");
  const waterTile = [];
  for (let y = 0; y < island.size && !waterTile.length; y += 1) {
    for (let x = 0; x < island.size; x += 1) {
      if (!isLand(island, x, y)) { waterTile.push(x, y); break; }
    }
  }
  state.player = { x: waterTile[0], y: waterTile[1] };
  assert.equal(getBuildingPreview(state, "foundation", waterTile[0], waterTile[1]).reason, "not_land");
  state.player = { x: 18, y: 18 };
  assert.equal(getBuildingPreview(state, "foundation", 18, 18).valid, true);
});

test("building pieces require a foundation and prevent duplicate edges or roofs", () => {
  const island = createIsland(1847);
  const inventory = createInventory();
  inventory.wood = 20;
  const state = {
    island, player: { x: 18, y: 18 }, inventory,
    buildings: [], nextBuildingId: 1
  };
  const foundation = placeBuildingPiece(state, "foundation", 18, 18);
  assert.equal(foundation.ok, true);
  assert.equal(inventory.wood, 16);
  assert.equal(placeBuildingPiece(state, "wall", 18, 18, 2).ok, true);
  assert.equal(placeBuildingPiece(state, "door", 18, 18, 2).reason, "edge_occupied");
  assert.equal(placeBuildingPiece(state, "door", 18, 18, 1).ok, true);
  assert.equal(placeBuildingPiece(state, "roof", 18, 18).ok, true);
  assert.equal(placeBuildingPiece(state, "roof", 18, 18).reason, "roof_exists");
  assert.equal(state.buildings.length, 4);
  assert.deepEqual(state.buildings.map((piece) => piece.id), [
    "building-1", "building-2", "building-3", "building-4"
  ]);
});

test("building edge keys connect neighboring cells and reject duplicate shared walls", () => {
  assert.equal(getBuildingEdgeKey(18, 18, 1), getBuildingEdgeKey(19, 18, 3));
  assert.notEqual(getBuildingEdgeKey(18, 18, 0), getBuildingEdgeKey(19, 18, 3));
  assert.equal(getBuildingEdgeKey(18, 18, 4), null);

  const island = createIsland(1847);
  const inventory = createInventory();
  inventory.wood = 30;
  const state = {
    island, player: { x: 18, y: 18 }, inventory,
    buildings: [], nextBuildingId: 1
  };
  assert.equal(placeBuildingPiece(state, "foundation", 18, 18).ok, true);
  assert.equal(placeBuildingPiece(state, "foundation", 19, 18).ok, true);
  assert.equal(placeBuildingPiece(state, "wall", 18, 18, 1).ok, true);
  const duplicate = getBuildingPreview(state, "door", 19, 18, 3);
  assert.equal(duplicate.valid, false);
  assert.equal(duplicate.reason, "edge_occupied");
  assert.equal(inventory.wood, 20);
});

test("building placement spends no materials when validation fails", () => {
  const island = createIsland(1847);
  const inventory = createInventory();
  inventory.wood = 1;
  const state = {
    island, player: { x: 18, y: 18 }, inventory,
    buildings: [], nextBuildingId: 1
  };
  const result = placeBuildingPiece(state, "foundation", 18, 18);
  assert.equal(result.reason, "missing_materials");
  assert.equal(inventory.wood, 1);
  assert.equal(state.buildings.length, 0);
});


test("building walls block movement across their matching isometric edge", () => {
  const island = { landKeys: new Set(["1,1", "2,1"]) };
  const buildings = [{ id: "building-1", type: "wall", x: 1, y: 1, rotation: 1 }];
  assert.deepEqual(resolveBuildingMovement(island, buildings, 1.4, 1, 0.2, 0), { x: 1.4, y: 1 });
  assert.deepEqual(resolveBuildingMovement(island, buildings, 1.6, 1, -0.2, 0), { x: 1.6, y: 1 });
});

test("building walls preserve sliding movement along an unblocked axis", () => {
  const island = { landKeys: new Set(["1,1", "2,1", "1,2", "2,2"]) };
  const buildings = [{ id: "building-1", type: "wall", x: 1, y: 1, rotation: 1 }];
  assert.deepEqual(resolveBuildingMovement(island, buildings, 1.4, 1, 0.2, 0.4), { x: 1.4, y: 1.4 });
});

test("closed doors block movement and opening them restores passage", () => {
  const island = { landKeys: new Set(["1,1", "2,1"]) };
  const door = { id: "building-1", type: "door", x: 1, y: 1, rotation: 1, open: false };
  const buildings = [door];
  assert.deepEqual(resolveBuildingMovement(island, buildings, 1.4, 1, 0.2, 0), { x: 1.4, y: 1 });
  const state = { player: { x: 1.4, y: 1 }, buildings };
  assert.equal(findNearbyDoor(state), door);
  assert.deepEqual(toggleBuildingDoor(state, door), { ok: true, open: true, door });
  const movement = resolveBuildingMovement(island, buildings, 1.4, 1, 0.2, 0);
  assert.ok(Math.abs(movement.x - 1.6) < 1e-10);
  assert.equal(movement.y, 1);
  assert.deepEqual(toggleBuildingDoor(state, door), { ok: true, open: false, door });
  assert.deepEqual(resolveBuildingMovement(island, buildings, 1.4, 1, 0.2, 0), { x: 1.4, y: 1 });
});

test("door interaction is limited to the configured player range", () => {
  const door = { id: "building-1", type: "door", x: 4, y: 4, rotation: 0, open: false };
  assert.equal(findNearbyDoor({ player: { x: 0, y: 0 }, buildings: [door] }), null);
  assert.equal(toggleBuildingDoor({ buildings: [] }, door).reason, "invalid_door");
});


test("storage chest requires a foundation and costs five wood", () => {
  const island = createIsland(1847);
  const inventory = createInventory();
  inventory.wood = 20;
  const state = { island, player: { x: 18, y: 18 }, inventory, buildings: [], nextBuildingId: 1 };
  assert.equal(getBuildingPreview(state, "chest", 18, 18).reason, "needs_foundation");
  assert.equal(placeBuildingPiece(state, "foundation", 18, 18).ok, true);
  const result = placeBuildingPiece(state, "chest", 18, 18);
  assert.equal(result.ok, true);
  assert.equal(result.piece.type, "chest");
  assert.equal(inventory.wood, 11);
  assert.deepEqual(result.piece.storage, Object.fromEntries(
    ["wood", "stone", "coconut", "fiber", "driftwood", "liana", "stone_axe", "spear", "campfire", "raft", "crab_trap", "crab_meat", "cooked_crab_meat"]
      .map((id) => [id, 0])
  ));
  assert.equal(placeBuildingPiece(state, "chest", 18, 18).reason, "chest_exists");
});

test("storage transfers are atomic, capacity-limited and respect backpack weight", () => {
  const inventory = createInventory();
  inventory.wood = 4;
  const chest = { id: "building-2", type: "chest", x: 1, y: 1, storage: { wood: 0, stone: 0, coconut: 0, fiber: 0, driftwood: 0, liana: 0, stone_axe: 0, spear: 0, campfire: 0, raft: 0, crab_trap: 0, crab_meat: 0, cooked_crab_meat: 0 } };
  const state = { inventory, buildings: [chest], player: { x: 1, y: 1 } };
  assert.equal(findNearbyStorage(state), chest);
  assert.deepEqual(transferToStorage(state, chest, "wood"), { ok: true, item: "wood", amount: 1, count: 1 });
  assert.equal(inventory.wood, 3);
  assert.equal(transferFromStorage(state, chest, "wood").ok, true);
  assert.equal(inventory.wood, 4);
  chest.storage.wood = 30;
  assert.equal(transferToStorage(state, chest, "wood").reason, "storage_full");
  assert.equal(inventory.wood, 4);
  chest.storage.wood = 1;
  inventory.wood = 16;
  assert.equal(transferFromStorage(state, chest, "wood").reason, "inventory_full");
  assert.equal(chest.storage.wood, 1);
  assert.equal(findNearbyStorage({ player: { x: 20, y: 20 }, buildings: [chest] }), null);
});


test("bulk deposit moves only what fits and never exceeds chest capacity", () => {
  const inventory = createInventory();
  inventory.wood = 5;
  inventory.stone = 3;
  inventory.coconut = 2;
  const chest = { id: "building-9", type: "chest", x: 1, y: 1, storage: Object.fromEntries(
    Object.keys(inventory).filter((id) => id !== "capacity").map((id) => [id, 0])
  ) };
  chest.storage.wood = 27;
  const state = { inventory, buildings: [chest], player: { x: 1, y: 1 } };
  const result = transferAllToStorage(state, chest);
  assert.equal(result.ok, true);
  assert.equal(result.total, 3);
  assert.equal(chest.storage.wood, 30);
  assert.equal(chest.storage.stone, 0);
  assert.equal(inventory.wood, 2);
  assert.equal(inventory.stone, 3);
  assert.equal(inventory.coconut, 2);
  assert.equal(transferAllToStorage(state, chest).reason, "storage_full");
});

test("bulk withdrawal respects backpack weight and leaves the remainder in chest", () => {
  const inventory = createInventory();
  inventory.wood = 14;
  const chest = { id: "building-10", type: "chest", x: 1, y: 1, storage: Object.fromEntries(
    Object.keys(inventory).filter((id) => id !== "capacity").map((id) => [id, 0])
  ) };
  chest.storage.stone = 4;
  chest.storage.fiber = 10;
  const state = { inventory, buildings: [chest], player: { x: 1, y: 1 } };
  const result = transferAllFromStorage(state, chest);
  assert.equal(result.ok, true);
  assert.equal(result.total, 3);
  assert.equal(inventory.wood, 14);
  assert.equal(inventory.stone, 1);
  assert.equal(inventory.fiber, 2);
  assert.equal(chest.storage.stone, 3);
  assert.equal(chest.storage.fiber, 8);
  assert.equal(transferAllFromStorage(state, chest).reason, "inventory_full");
});


test("player can board a nearby raft and disembark onto adjacent land", () => {
  const raft = { id: "placed-1", type: "raft", x: 2, y: 2 };
  const state = {
    player: { x: 3, y: 4, stealth: true, facing: { x: 0, y: 1 } },
    island: { size: 8, landKeys: new Set(["2,3", "1,2", "3,2", "2,1"]) },
    placedObjects: [raft], activeRaftId: null
  };
  assert.equal(findNearbyRaft(state), raft);
  assert.equal(boardRaft(state, raft).ok, true);
  assert.equal(state.activeRaftId, "placed-1");
  assert.equal(state.player.x, 3);
  assert.equal(state.player.y, 3);
  assert.equal(state.player.stealth, false);
  assert.equal(getActiveRaft(state), raft);
  const result = disembarkRaft(state);
  assert.equal(result.ok, true);
  assert.equal(state.activeRaftId, null);
  assert.equal(state.player.x, 1);
  assert.equal(state.player.y, 2);
});

test("2x2 raft checks its full footprint against land and map boundaries", () => {
  const raft = { id: "placed-1", type: "raft", x: 3, y: 3 };
  const state = {
    player: { x: 4, y: 4 },
    island: { size: 8, landKeys: new Set(["5,3"]) },
    placedObjects: [raft], activeRaftId: "placed-1"
  };
  assert.equal(moveRaft(state, raft, 0, -0.5).ok, true);
  assert.equal(raft.y, 2.5);
  assert.equal(state.player.x, 4);
  assert.equal(state.player.y, 3.5);
  const before = { x: raft.x, y: raft.y };
  assert.equal(moveRaft(state, raft, 1.1, 0).reason, "blocked");
  assert.deepEqual({ x: raft.x, y: raft.y }, before);
  assert.equal(moveRaft(state, raft, -10, 0).reason, "blocked");
  assert.deepEqual({ x: raft.x, y: raft.y }, before);
});

test("2x2 raft slides along a shoreline when diagonal movement is blocked", () => {
  const raft = { id: "placed-1", type: "raft", x: 3, y: 3 };
  const state = {
    player: { x: 4, y: 4 },
    island: { size: 10, landKeys: new Set(["5,3"]) },
    placedObjects: [raft], activeRaftId: raft.id
  };
  const result = moveRaft(state, raft, 1.1, 0.2);
  assert.equal(result.ok, true);
  assert.equal(result.slid, true);
  assert.equal(raft.x, 3);
  assert.equal(raft.y, 3.2);
  assert.equal(state.player.x, 4);
  assert.equal(state.player.y, 4.2);
});

test("2x2 raft cannot overlap another raft", () => {
  const raft = { id: "placed-1", type: "raft", x: 2, y: 2 };
  const other = { id: "placed-2", type: "raft", x: 4, y: 2 };
  const state = {
    player: { x: 3, y: 3 },
    island: { size: 10, landKeys: new Set() },
    placedObjects: [raft, other], activeRaftId: raft.id
  };
  assert.equal(moveRaft(state, raft, 0.5, 0).reason, "blocked");
  assert.deepEqual({ x: raft.x, y: raft.y }, { x: 2, y: 2 });
});

test("raft cannot be boarded from outside interaction range and cannot disembark without shore", () => {
  const raft = { id: "placed-2", type: "raft", x: 2, y: 2 };
  const state = {
    player: { x: 6, y: 6, facing: { x: 0, y: 1 } },
    island: { size: 8, landKeys: new Set() },
    placedObjects: [raft], activeRaftId: null
  };
  assert.equal(boardRaft(state, raft).reason, "too_far");
  state.player.x = 3;
  state.player.y = 3;
  assert.equal(boardRaft(state, raft).ok, true);
  assert.equal(disembarkRaft(state).reason, "no_shore");
  assert.equal(state.activeRaftId, raft.id);
});


test("island generates driftwood and liana as distinct raft upgrade resources", () => {
  const island = createIsland(1847);
  assert.ok(island.resources.some((resource) => resource.type === "driftwood"));
  assert.ok(island.resources.some((resource) => resource.type === "liana"));
});

test("raft expands in place from 2x2 to 3x3 and spends the exact materials", () => {
  const raft = { id: "placed-20", type: "raft", size: 2, x: 3, y: 3 };
  const inventory = createInventory();
  Object.assign(inventory, { driftwood: 4, liana: 3, fiber: 2 });
  const state = {
    player: { x: 4, y: 4 }, inventory,
    island: { size: 12, landKeys: new Set() },
    placedObjects: [raft], activeRaftId: null
  };
  const result = expandRaft(state, raft);
  assert.equal(result.ok, true);
  assert.equal(raft.size, 3);
  assert.deepEqual(
    { driftwood: inventory.driftwood, liana: inventory.liana, fiber: inventory.fiber },
    { driftwood: 0, liana: 0, fiber: 0 }
  );
  assert.equal(expandRaft(state, raft).reason, "max_size");
});

test("raft expansion is atomic when materials or 3x3 water footprint are missing", () => {
  const raft = { id: "placed-21", type: "raft", size: 2, x: 3, y: 3 };
  const inventory = createInventory();
  Object.assign(inventory, { driftwood: 4, liana: 3, fiber: 2 });
  const state = {
    player: { x: 4, y: 4 }, inventory,
    island: { size: 12, landKeys: new Set(["5,5"]) },
    placedObjects: [raft], activeRaftId: null
  };
  assert.equal(expandRaft(state, raft).reason, "blocked");
  assert.equal(raft.size, 2);
  assert.equal(inventory.driftwood, 4);
  state.island.landKeys.clear();
  inventory.liana = 2;
  assert.equal(expandRaft(state, raft).reason, "missing_materials");
  assert.equal(raft.size, 2);
  assert.equal(inventory.driftwood, 4);
});


test("expanding an occupied raft keeps the player centered on the larger deck", () => {
  const raft = { id: "placed-22", type: "raft", size: 2, x: 3, y: 3 };
  const inventory = createInventory();
  Object.assign(inventory, { driftwood: 4, liana: 3, fiber: 2 });
  const state = {
    player: { x: 4, y: 4 }, inventory,
    island: { size: 12, landKeys: new Set() },
    placedObjects: [raft], activeRaftId: raft.id
  };
  assert.equal(expandRaft(state, raft).ok, true);
  assert.equal(state.player.x, 4.5);
  assert.equal(state.player.y, 4.5);
});


test("raft anchor toggles nearby or aboard and blocks paddling until released", () => {
  const raft = { id: "placed-90", type: "raft", size: 2, x: 2, y: 2 };
  const state = {
    player: { x: 3, y: 3, facing: { x: 0, y: 1 } },
    island: { size: 10, landKeys: new Set(["2,4"]) },
    placedObjects: [raft], activeRaftId: raft.id
  };
  assert.deepEqual(setRaftAnchored(state, raft), { ok: true, raft, anchored: true });
  assert.equal(moveRaft(state, raft, 0.5, 0).reason, "anchored");
  assert.deepEqual({ x: raft.x, y: raft.y }, { x: 2, y: 2 });
  assert.equal(disembarkRaft(state).ok, true);
  assert.equal(raft.anchored, true);
  assert.equal(setRaftAnchored(state, raft).ok, true);
  assert.equal(raft.anchored, false);
  assert.equal(boardRaft(state, raft).ok, true);
  assert.equal(moveRaft(state, raft, 0.5, 0).ok, true);
});

test("raft cannot be anchored from outside interaction range", () => {
  const raft = { id: "placed-91", type: "raft", x: 2, y: 2 };
  const state = {
    player: { x: 8, y: 8 }, island: { size: 12, landKeys: new Set() },
    placedObjects: [raft], activeRaftId: null
  };
  assert.equal(setRaftAnchored(state, raft).reason, "too_far");
  assert.equal(raft.anchored, undefined);
});


test("rectangular 3x4 hull uses all twelve water cells and keeps the player at its center", () => {
  const raft = { id: "placed-92", type: "raft", x: 2, y: 2, width: 3, height: 4, size: 3 };
  const state = {
    player: { x: 3.5, y: 4, facing: { x: 0, y: 1 } },
    island: { size: 10, landKeys: new Set(["4,5"]) },
    placedObjects: [raft], activeRaftId: raft.id
  };
  assert.deepEqual(getRaftDimensions(raft), { width: 3, height: 4 });
  assert.equal(moveRaft(state, raft, 0.5, 0).reason, "blocked");
  assert.deepEqual({ x: raft.x, y: raft.y }, { x: 2, y: 2 });
  state.island.landKeys.clear();
  assert.equal(moveRaft(state, raft, 0.5, 0).ok, true);
  assert.equal(state.player.x, 4);
  assert.equal(state.player.y, 4);
});

test("rectangular 3x4 hull disembarks from its full perimeter", () => {
  const raft = { id: "placed-93", type: "raft", x: 2, y: 2, width: 3, height: 4 };
  const state = {
    player: { x: 3.5, y: 4, facing: { x: -1, y: 0 } },
    island: { size: 10, landKeys: new Set(["1,2"]) },
    placedObjects: [raft], activeRaftId: raft.id
  };
  assert.deepEqual(getRaftDimensions(raft), { width: 3, height: 4 });
  const result = disembarkRaft(state);
  assert.equal(result.ok, true);
  assert.deepEqual(result.position, { x: 1, y: 2 });
  assert.equal(state.activeRaftId, null);
});


test("line of sight is blocked by a closed door or wall edge", () => {
  const observer = { x: 1, y: 1, facing: { x: 1, y: 0 } };
  const target = { x: 3, y: 1 };
  const wall = { type: "wall", x: 1, y: 1, rotation: 1 };
  const closedDoor = { type: "door", x: 1, y: 1, rotation: 1, open: false };
  assert.equal(hasLineOfSight(observer, target), true);
  assert.equal(hasLineOfSight(observer, target, { buildings: [wall] }), false);
  assert.equal(hasLineOfSight(observer, target, { buildings: [closedDoor] }), false);
  assert.equal(hasLineOfSight(observer, target, {
    buildings: [{ ...closedDoor, open: true }]
  }), true);
});

test("field of view combines direction, range and line of sight", () => {
  const observer = { x: 1, y: 1, facing: { x: 1, y: 0 } };
  assert.equal(canSee(observer, { x: 3, y: 1 }), true);
  assert.equal(canSee(observer, { x: 3, y: 1 }, {
    buildings: [{ type: "wall", x: 1, y: 1, rotation: 1 }]
  }), false);
  assert.equal(canSee(observer, { x: 0, y: 1 }), false);
});

test("hearing range responds to intensity and closed barriers", () => {
  const source = { x: 1, y: 1 };
  const listener = { x: 5, y: 1 };
  assert.equal(canHear(source, listener, { range: 6, intensity: 1 }), true);
  assert.equal(canHear(source, listener, { range: 6, intensity: 0.4 }), false);
  assert.equal(canHear(source, listener, {
    range: 6,
    intensity: 1,
    buildings: [{ type: "wall", x: 1, y: 1, rotation: 1 }]
  }), false);
});

test("wind direction is deterministic and changes gradually over time", () => {
  const first = getWindVector(120, 1847);
  const second = getWindVector(120, 1847);
  const later = getWindVector(240, 1847);
  assert.deepEqual(first, second);
  assert.notDeepEqual(first, later);
  assert.ok(first.strength >= 0.2 && first.strength <= 1);
});

test("smell travels downwind and is reduced by weak scent or wind", () => {
  const source = { x: 2, y: 2 };
  const downwindObserver = { x: 7, y: 2 };
  const upwindObserver = { x: 0, y: 2 };
  const wind = { x: 1, y: 0, strength: 1 };
  assert.equal(canSmell(downwindObserver, source, wind), true);
  assert.equal(canSmell(upwindObserver, source, wind), false);
  assert.equal(canSmell(downwindObserver, source, { ...wind, strength: 0 }), false);
  assert.equal(canSmell(downwindObserver, source, wind, { scentStrength: 0.2 }), false);
});


test("starter terrain palettes are deterministic and biome-specific", () => {
  const grass = getTerrainPalette({ type: "grass", x: 8, y: 12 });
  const grassAgain = getTerrainPalette({ type: "grass", x: 8, y: 12 });
  const sand = getTerrainPalette({ type: "sand", x: 8, y: 12 });
  const rock = getTerrainPalette({ type: "rock", x: 8, y: 12 });
  assert.deepEqual(grass, grassAgain);
  assert.notEqual(grass.base, sand.base);
  assert.notEqual(grass.base, rock.base);
  assert.ok(grass.light && grass.base && grass.dark && grass.edge && grass.detail);
});

test("terrain palette variation stays deterministic across tile coordinates", () => {
  const first = getTerrainPalette({ type: "grass", x: 4, y: 7 });
  const second = getTerrainPalette({ type: "grass", x: 4, y: 7 });
  assert.deepEqual(first, second);
  assert.ok(["#477b59", "#4b8058", "#416f50"].includes(first.base));
});


test("camera zoom clamps to a safe mobile range", () => {
  assert.equal(clampCameraZoom(1), 1);
  assert.equal(clampCameraZoom(0.1), MIN_CAMERA_ZOOM);
  assert.equal(clampCameraZoom(4), MAX_CAMERA_ZOOM);
  assert.equal(clampCameraZoom(Number.NaN), 1);
});

test("landmark and pickup ground contact share the same soft rim and shadow renderer", () => {
  const calls = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, fill() {}, stroke() {},
    ellipse(...args) { calls.push(["ellipse", ...args]); },
    arc(...args) { calls.push(["arc", ...args]); },
    set fillStyle(value) { calls.push(["fillStyle", value]); },
    set strokeStyle(value) { calls.push(["strokeStyle", value]); },
    set lineWidth(value) { calls.push(["lineWidth", value]); }
  };
  drawGroundContact(ctx, 12, 20, 24, 7, {
    offsetY: 8, shadowAlpha: 0.12, rimAlpha: 0.24
  });
  assert.ok(calls.some(([type, ...args]) =>
    type === "ellipse" && args[0] === 12 && args[1] === 28 &&
    args[2] === 24 && args[3] === 7
  ));
  assert.ok(calls.some(([type, value]) => type === "strokeStyle" && value === "rgba(224, 232, 207, 0.24)"));
  assert.ok(calls.some(([type, value]) => type === "fillStyle" && value === "rgba(18, 35, 29, 0.12)"));
});

test("survivor rig defines eight distinct directional poses with continuous turn blending", () => {
  const poses = Array.from({ length: 8 }, (_, index) => getPlayerFacingPose(index * Math.PI / 4));
  assert.deepEqual(poses.map((pose) => pose.directionName), ["E", "SE", "S", "SW", "W", "NW", "N", "NE"]);
  assert.deepEqual(poses.map((pose) => pose.view), [
    "side", "front-quarter", "front", "front-quarter",
    "side", "back-quarter", "back", "back-quarter"
  ]);
  assert.equal(poses[0].mirrorX, 1);
  assert.equal(poses[4].mirrorX, -1);
  assert.equal(poses[2].backpackVisibility, 0, "front view hides the backpack behind the torso");
  assert.equal(poses[6].backpackVisibility, 1, "back view exposes the backpack");
  const beforeBoundary = getPlayerFacingPose(Math.PI / 4 - .001);
  const afterBoundary = getPlayerFacingPose(Math.PI / 4 + .001);
  assert.ok(Math.abs(beforeBoundary.torsoWidth - afterBoundary.torsoWidth) < .01);
  assert.ok(Math.abs(beforeBoundary.backpackVisibility - afterBoundary.backpackVisibility) < .01);
});

test("main-game survivor rig derives idle, walk, run and crouch poses without changing saved player data", () => {
  const state = {
    player: { x: 10, y: 10, speed: 3.2, health: 100, stealth: false, facing: { x: 1, y: 0 } },
    worldTime: 1,
    visualEffects: {}
  };

  const idle = getPlayerRenderMotion(state);
  assert.equal(idle.state, "IDLE");
  assert.equal(idle.speed, 0);
  assert.equal(idle.equipped, "none");
  assert.ok(Math.abs(idle.dirAngle - Math.atan2(0.5, 1)) < 1e-10);
  assert.equal(idle.scale, 1.15);

  state.player.x += 0.064;
  state.worldTime += 0.02;
  const walking = getPlayerRenderMotion(state);
  assert.equal(walking.state, "WALK");
  assert.ok(Math.abs(walking.speed - 3.2) < 1e-8);
  assert.ok(walking.gaitPhase > 0, "gait phase advances with actual travelled distance");
  assert.ok(walking.gaitBlend > 0 && walking.gaitBlend < 1, "movement blends smoothly out of idle");
  const phaseAfterWalk = walking.gaitPhase;
  state.worldTime += 0.02;
  const standing = getPlayerRenderMotion(state);
  assert.equal(standing.state, "IDLE");
  assert.equal(standing.gaitPhase, phaseAfterWalk, "feet stop cycling when the player stops");

  state.player.x += 0.096;
  state.worldTime += 0.02;
  const running = getPlayerRenderMotion(state);
  assert.equal(running.state, "RUN");
  assert.ok(Math.abs(running.speed - 4.8) < 1e-8);

  state.player.stealth = true;
  state.player.y += 0.04;
  state.worldTime += 0.02;
  assert.equal(getPlayerRenderMotion(state).state, "CROUCH");

  state.player.stealth = false;
  state.player.x += 5;
  state.worldTime += 0.02;
  assert.equal(getPlayerRenderMotion(state).state, "IDLE", "Teleport displacement must not trigger a running animation.");

  state.activeRaftId = "placed-1";
  state.player.x += 0.08;
  state.worldTime += 0.02;
  assert.equal(getPlayerRenderMotion(state).state, "IDLE", "Movement of an occupied raft must not animate the player as walking.");

  assert.deepEqual(Object.keys(state.player).sort(), ["facing", "health", "speed", "stealth", "x", "y"]);
  assert.equal(state.visualEffects.playerRenderSample.x, state.player.x);
});

test("renderer exports the zoom-aware world renderer", () => {
  assert.equal(typeof render, "function");
});

test("camera viewport bounds expand when zooming out and contract when zooming in", () => {
  assert.deepEqual(getCameraViewBounds(800, 600, 1), {
    left: 0, right: 800, top: 0, bottom: 600
  });
  const zoomOut = getCameraViewBounds(800, 600, 0.75);
  assert.ok(zoomOut.left < 0 && zoomOut.right > 800);
  assert.ok(zoomOut.top < 0 && zoomOut.bottom > 600);
  const zoomIn = getCameraViewBounds(800, 600, 1.6);
  assert.ok(zoomIn.left > 0 && zoomIn.right < 800);
  assert.ok(zoomIn.top > 0 && zoomIn.bottom < 600);
  assert.equal(getCameraViewBounds(0, 600, 1), null);
});

test("pinch distance scales camera zoom proportionally and respects limits", () => {
  assert.equal(getPinchZoom(1, 100, 150), 1.5);
  assert.equal(getPinchZoom(1.2, 100, 50), 0.75);
  assert.equal(getPinchZoom(1.5, 100, 200), MAX_CAMERA_ZOOM);
  assert.equal(getPinchZoom(1.1, 0, 100), 1.1);
});

test("mobile press controls ignore secondary pointers and release only their owner", () => {
  const input = { action: false, dodge: false };
  const action = createPointerLatch(input, "action");

  assert.equal(action.press(11), true);
  assert.equal(input.action, true);
  assert.equal(action.press(12), false);
  assert.equal(action.release(12), false);
  assert.equal(input.action, true);
  assert.equal(action.release(11), true);
  assert.equal(input.action, false);

  const dodge = createPointerLatch(input, "dodge");
  assert.equal(dodge.press(21), true);
  dodge.reset();
  assert.equal(input.dodge, false);
  assert.equal(dodge.release(21), false);
});

test("context action label updates without replacing its icon or button contents", () => {
  const labelNode = { textContent: "ZOBRAŤ" };
  const button = { querySelector(selector) {
    assert.equal(selector, "[data-action-label]");
    return labelNode;
  } };
  assert.equal(setContextActionLabel(button, "OTVORIŤ TRUHLICU"), true);
  assert.equal(labelNode.textContent, "OTVORIŤ TRUHLICU");
  assert.equal(setContextActionLabel({ querySelector: () => null }, "ZOBRAŤ"), false);
});

test("radial quick-action menu updates visibility and accessible expanded state", () => {
  const attributes = {};
  const menu = { hidden: true };
  const button = { setAttribute(name, value) { attributes[name] = value; } };
  assert.equal(setRadialMenuOpen(menu, button, true), true);
  assert.equal(menu.hidden, false);
  assert.equal(attributes["aria-expanded"], "true");
  assert.equal(setRadialMenuOpen(menu, button, false), false);
  assert.equal(menu.hidden, true);
  assert.equal(attributes["aria-expanded"], "false");
});

test("HUD visibility toggle hides and restores the game interface accessibly", () => {
  const classes = new Set();
  const root = { classList: { toggle(name) {
    if (classes.has(name)) { classes.delete(name); return false; }
    classes.add(name);
    return true;
  } } };
  const attributes = {};
  const button = {
    title: "",
    setAttribute(name, value) { attributes[name] = value; }
  };

  assert.equal(toggleHudVisibility(root, button), true);
  assert.equal(classes.has("hud-hidden"), true);
  assert.equal(attributes["aria-pressed"], "true");
  assert.equal(attributes["aria-label"], "Zobraziť HUD");
  assert.equal(button.title, "Zobraziť herné rozhranie");

  assert.equal(toggleHudVisibility(root, button), false);
  assert.equal(classes.has("hud-hidden"), false);
  assert.equal(attributes["aria-pressed"], "false");
  assert.equal(attributes["aria-label"], "Skryť HUD");
});


test("survival moodles appear only when existing needs reach warning thresholds", () => {
  assert.deepEqual(getActiveMoodles({
    health: 100, hunger: 100, thirst: 100, temperature: 75
  }), []);
  assert.deepEqual(getActiveMoodles({
    health: 35, hunger: 30, thirst: 100, temperature: 75
  }).map(({ key }) => key), ["health", "hunger"]);
  assert.deepEqual(getActiveMoodles({
    health: 100, hunger: 100, thirst: 100, temperature: 20
  }).map(({ key }) => key), ["temperature-cold"]);
  assert.deepEqual(getActiveMoodles({
    health: 100, hunger: 100, thirst: 100, temperature: 90
  }).map(({ key }) => key), ["temperature-hot"]);
  assert.deepEqual(getActiveMoodles({}), []);
});


test("island overview map draws terrain, discovered landmarks and player position", () => {
  const calls = { clear: 0, rect: 0, arc: 0, arcPositions: [], strokes: 0, dash: [] };
  const ctx = {
    canvas: { width: 100, height: 100 },
    clearRect() { calls.clear += 1; },
    fillRect() { calls.rect += 1; },
    beginPath() {},
    arc(x, y) { calls.arc += 1; calls.arcPositions.push({ x, y }); },
    fill() {},
    stroke() { if (calls.dashActive) calls.strokes += 1; },
    setLineDash(value) {
      calls.dash.push(value);
      calls.dashActive = value.length > 0;
    }
  };
  const island = {
    size: 2,
    tiles: [
      { x: 0, y: 0, type: "grass" },
      { x: 1, y: 0, type: "sand" },
      { x: 0, y: 1, type: "rock" },
      { x: 1, y: 1, type: "water" }
    ],
    landmarks: [
      { id: "wreck-1", x: 1, y: 0, type: "wreck" },
      { id: "camp-1", x: 0, y: 1, type: "camp" },
      { id: "cache-1", x: 1, y: 1, type: "cache" }
    ]
  };
  assert.equal(drawIslandMap(ctx, island, { x: .5, y: .5 }, new Set(["wreck-1"])), true);
  assert.equal(calls.clear, 1);
  assert.ok(calls.rect >= 5);
  assert.ok(calls.arc >= 2);
  assert.equal(calls.strokes, 0);
  const firstPlayerPosition = calls.arcPositions.at(-1);
  assert.equal(drawIslandMap(ctx, island, { x: 1.5, y: 1.5 }, new Set(["wreck-1"]), true), true);
  const movedPlayerPosition = calls.arcPositions.at(-1);
  assert.notDeepEqual(movedPlayerPosition, firstPlayerPosition);
  assert.equal(calls.strokes, 1, "an active map clue must draw one dashed cache marker");
  assert.deepEqual(calls.dash.at(-1), []);
  assert.equal(drawIslandMap(ctx, island, { x: 1.5, y: 1.5 }, new Set(["wreck-1", "cache-1"]), true), true);
  assert.equal(calls.strokes, 1, "a discovered cache must no longer show the hidden-cache clue");
  assert.equal(drawIslandMap(ctx, island, { x: 1.5, y: 1.5 }, new Set(["wreck-1"]), true), true);
  assert.equal(calls.strokes, 2, "each redraw with an active clue draws its dashed marker");
  assert.deepEqual(calls.arcPositions.at(-2), { x: 75, y: 75 });
  assert.deepEqual(calls.dash.at(-1), []);
  assert.equal(drawIslandMap(ctx, island, { x: 1.5, y: 1.5 }, new Set(["wreck-1", "cache-1"]), true), true);
  assert.equal(calls.strokes, 2, "a discovered cache must no longer add a dashed marker");
  assert.equal(calls.clear, 5);
  assert.equal(drawIslandMap(ctx, null, null), false);
});

test("island map view supports touch panning and bounded zoom", () => {
  const positions = [];
  const ctx = {
    canvas: { width: 100, height: 100 },
    clearRect() {},
    fillRect() {},
    beginPath() {},
    arc(x, y) { positions.push({ x, y }); },
    fill() {},
    stroke() {},
    setLineDash() {}
  };
  const island = {
    size: 2,
    tiles: [
      { x: 0, y: 0, type: "grass" },
      { x: 1, y: 0, type: "sand" },
      { x: 0, y: 1, type: "rock" },
      { x: 1, y: 1, type: "water" }
    ],
    landmarks: []
  };
  assert.equal(drawIslandMap(ctx, island, { x: .5, y: .5 }), true);
  const centered = positions.at(-1);
  assert.deepEqual(centered, { x: 25, y: 25 });
  assert.equal(drawIslandMap(ctx, island, { x: .5, y: .5 }, new Set(), false, { panX: 20, panY: -10 }), true);
  assert.deepEqual(positions.at(-1), { x: 45, y: 15 });
  assert.equal(drawIslandMap(ctx, island, { x: .5, y: .5 }, new Set(), false, { zoom: 2 }), true);
  assert.deepEqual(positions.at(-1), { x: 0, y: 0 });
  assert.equal(drawIslandMap(ctx, island, { x: .5, y: .5 }, new Set(), false, { zoom: 9, panX: 9999, panY: -9999 }), true);
  assert.ok(positions.at(-1).x >= -100 && positions.at(-1).x <= 100);
  assert.ok(positions.at(-1).y >= -100 && positions.at(-1).y <= 100);
});

test("reinforced building upgrades preserve piece identity and position", () => {
  const state = { island: createIsland(1847), player: { x: 18, y: 18 }, inventory: createInventory(), buildings: [], nextBuildingId: 1 };
  state.inventory.wood = 20;
  state.inventory.stone = 20;
  const floor = placeBuildingPiece(state, "foundation", 18, 18).piece;
  const wall = placeBuildingPiece(state, "wall", 18, 18, 1).piece;
  const count = state.buildings.length;
  assert.equal(upgradeBuildingPiece(state, floor.id).ok, true);
  assert.equal(upgradeBuildingPiece(state, wall.id).ok, true);
  assert.equal(floor.upgradeLevel, 2);
  assert.equal(wall.upgradeLevel, 2);
  assert.equal(state.buildings.length, count);
  assert.deepEqual([floor.id, floor.x, floor.y, floor.rotation], ["building-1", 18, 18, 0]);
  assert.deepEqual([wall.id, wall.x, wall.y, wall.rotation], ["building-2", 18, 18, 1]);
  assert.equal(upgradeBuildingPiece(state, floor.id).reason, "max_level");
});

test("reinforced upgrades reject unsupported, distant and unaffordable pieces", () => {
  const state = { island: createIsland(1847), player: { x: 18, y: 18 }, inventory: createInventory(), buildings: [
    { id: "building-1", type: "foundation", x: 18, y: 18, rotation: 0 },
    { id: "building-2", type: "door", x: 18, y: 18, rotation: 1 }
  ] };
  assert.equal(getBuildingUpgradePreview(state, "building-2").reason, "unsupported_type");
  assert.equal(upgradeBuildingPiece(state, "building-1").reason, "missing_materials");
  assert.equal(state.inventory.stone, 0);
  state.inventory.stone = 4;
  state.player = { x: 30, y: 30 };
  assert.equal(upgradeBuildingPiece(state, "building-1").reason, "out_of_reach");
  assert.equal(state.buildings[0].upgradeLevel, undefined);
});

test("reinforced upgrade rejects malformed coordinates and levels without spending materials", () => {
  const state = { player: { x: 18, y: 18 }, inventory: createInventory(), buildings: [
    { id: "building-1", type: "foundation", x: 18, y: 18, rotation: 0 },
    { id: "building-2", type: "wall", x: NaN, y: 18, rotation: 0 },
    { id: "building-3", type: "wall", x: 18, y: 18, rotation: 0, upgradeLevel: 3 }
  ] };
  state.inventory.stone = 10;
  assert.equal(getBuildingUpgradePreview(state, "building-1").valid, true);
  state.player.x = NaN;
  assert.equal(getBuildingUpgradePreview(state, "building-1").reason, "invalid_input");
  state.player.x = 18;
  assert.equal(getBuildingUpgradePreview(state, "building-2").reason, "invalid_input");
  assert.equal(getBuildingUpgradePreview(state, "building-3").reason, "invalid_level");
  assert.equal(state.inventory.stone, 10);
  assert.equal(state.buildings[0].upgradeLevel, undefined);
});

test("tutorial timing rejects invalid deltas and records each milestone only once", () => {
  const tutorial = createTutorial();
  assert.equal(advanceTutorialTime(tutorial, -1), false);
  assert.equal(advanceTutorialTime(tutorial, 0.3), false);
  assert.equal(advanceTutorialTime(tutorial, 0.1), true);
  assert.equal(recordTutorialCraft(tutorial, "stone_axe", NaN), false);
  assert.equal(recordTutorialCraft(tutorial, "stone_axe", 20), true);
  assert.equal(recordTutorialCraft(tutorial, "stone_axe", 30), false);
  assert.deepEqual(getTutorialMetrics(tutorial).milestoneTimes, { stone_axe: 20 });
  assert.equal(recordTutorialRaftLaunch(tutorial, 25), false);
});

test("tutorial progress index follows the first missing objective when recipes are crafted early", () => {
  const tutorial = createTutorial();
  assert.equal(recordTutorialCraft(tutorial, "raft", 40), true);
  assert.equal(getTutorialStatus(tutorial).step, 0);
  assert.equal(getTutorialStatus(tutorial).title, "Vyrob kamennú sekeru");
  assert.equal(recordTutorialCraft(tutorial, "campfire", 50), true);
  assert.equal(getTutorialStatus(tutorial).step, 0);
  assert.equal(recordTutorialCraft(tutorial, "stone_axe", 60), true);
  assert.equal(getTutorialStatus(tutorial).step, 1);
  assert.equal(getTutorialStatus(tutorial).title, "Vyrob oštep");
  assert.equal(recordTutorialCraft(tutorial, "spear", 70), true);
  assert.equal(getTutorialStatus(tutorial).step, 4);
  assert.equal(getTutorialStatus(tutorial).complete, true);
  assert.equal(recordTutorialCraft(tutorial, "raft", 80), false);
  assert.equal(getTutorialStatus(tutorial).complete, true);
});


test("isometric screen coordinates map back to the same build tile", () => {
  assert.deepEqual(fromScreen(0, 0, 18, 18, 1), { x: 18, y: 18 });
  assert.equal(BUILD_RANGE, 12);
});

test("building catalog includes requested groups and explicitly marks unfinished mechanics", () => {
  assert.deepEqual(Object.keys(BUILD_CATALOG), ["base", "survival", "vessel", "templates"]);
  assert.ok(BUILD_CATALOG.base.some((entry) => entry.id === "door"));
  assert.ok(BUILD_CATALOG.base.some((entry) => entry.id === "window" && entry.disabled));
  assert.ok(BUILD_CATALOG.survival.some((entry) => entry.id === "chest" && !entry.disabled));
  assert.ok(BUILD_CATALOG.vessel.some((entry) => entry.id === "anchor" && entry.disabled));
  assert.ok(BUILD_CATALOG.survival.some((entry) => entry.id === "water_collector" && entry.disabled));
  assert.ok(BUILD_CATALOG.vessel.some((entry) => entry.id === "sail" && entry.disabled));
});

test("2x2 hut template contains the complete rotated footprint and exact material total", () => {
  const plan = getBuildTemplatePlan("hut_2x2", 18, 18, 1);
  assert.equal(plan.tiles.length, 4);
  assert.equal(plan.pieces.filter((piece) => piece.type === "foundation").length, 4);
  assert.equal(plan.pieces.filter((piece) => piece.type === "door").length, 1);
  assert.equal(plan.pieces.filter((piece) => piece.type === "wall").length, 7);
  assert.equal(plan.pieces.filter((piece) => piece.type === "roof").length, 4);
  assert.deepEqual(plan.costs, { wood: 45 });
});

test("build plans can consume materials from storage chests and demolition refunds half", () => {
  const island = createIsland(1847);
  const inventory = createInventory();
  const chestStorage = Object.fromEntries(Object.keys(inventory).filter((key) => key !== "capacity").map((key) => [key, 0]));
  chestStorage.wood = 4;
  const state = {
    island, player: { x: 18, y: 18 }, inventory,
    buildings: [{ id: "building-1", type: "chest", x: 19, y: 18, rotation: 0, storage: chestStorage }],
    nextBuildingId: 2, placedObjects: [], nextPlacedObjectId: 1
  };
  const plan = getBuildTemplatePlan("single", 18, 18, 0);
  assert.equal(plan, null);
  const selection = { type: "foundation", cost: { wood: 4 } };
  const buildPlan = { kind: "piece", type: "foundation", tiles: [{ x: 18, y: 18 }], pieces: [{ type: "foundation", x: 18, y: 18, rotation: 0 }], costs: selection.cost };
  assert.deepEqual(getBuildMaterials(state, selection.cost), { wood: 4 });
  assert.equal(getBuildPlanPreview(state, buildPlan).valid, true);
  assert.equal(placeBuildPlan(state, buildPlan).ok, true);
  assert.equal(chestStorage.wood, 0);
  const foundation = state.buildings.find((piece) => piece.type === "foundation");
  const result = demolishBuildingPiece(state, foundation.id);
  assert.equal(result.ok, true);
  assert.deepEqual(result.refund, { wood: 2 });
});


test("campfire build card creates a saved placed world object after material validation", () => {
  const island = createIsland(1847);
  const inventory = createInventory();
  inventory.campfire = 1;
  const state = {
    island, player: { x: 18, y: 18 }, inventory,
    buildings: [], placedObjects: [], nextBuildingId: 1, nextPlacedObjectId: 1
  };
  const plan = { kind: "item", itemType: "campfire", tiles: [{ x: 18, y: 18 }], pieces: [], costs: { campfire: 1 } };
  assert.equal(getBuildPlanPreview(state, plan).valid, true);
  assert.equal(placeBuildPlan(state, plan).ok, true);
  assert.equal(state.placedObjects.length, 1);
  assert.equal(state.placedObjects[0].type, "campfire");
  assert.equal(inventory.campfire, 0);
});


test("raft template ghost covers four cells and attaches to an existing raft edge", () => {
  const plan = getBuildTemplatePlan("raft_2x2", 12, 12, 0);
  assert.deepEqual(plan.tiles, [
    { x: 12, y: 12 }, { x: 13, y: 12 }, { x: 12, y: 13 }, { x: 13, y: 13 }
  ]);
});

test("demolishing a placed campfire returns half its crafting materials", () => {
  const inventory = createInventory();
  const state = {
    inventory, buildings: [], placedObjects: [{ id: "placed-1", type: "campfire", x: 18, y: 18 }],
    groundItems: [], nextGroundItemId: 1
  };
  const result = demolishPlacedObject(state, "placed-1");
  assert.equal(result.ok, true);
  assert.deepEqual(result.refund, { wood: 2, stone: 1 });
  assert.equal(state.placedObjects.length, 0);
  assert.equal(inventory.wood, 2);
  assert.equal(inventory.stone, 1);
});


test("dismantling a chest preserves its stored items and blocks removing an occupied foundation", () => {
  const inventory = createInventory();
  const storage = Object.fromEntries(Object.keys(inventory).filter((key) => key !== "capacity").map((key) => [key, 0]));
  storage.stone = 1;
  const state = {
    inventory, buildings: [
      { id: "foundation-1", type: "foundation", x: 18, y: 18, rotation: 0 },
      { id: "wall-1", type: "wall", x: 18, y: 18, rotation: 0 },
      { id: "chest-1", type: "chest", x: 19, y: 18, rotation: 0, storage }
    ],
    groundItems: [], nextGroundItemId: 1
  };
  assert.equal(demolishBuildingPiece(state, "foundation-1").reason, "has_attached_parts");
  const result = demolishBuildingPiece(state, "chest-1");
  assert.equal(result.ok, true);
  assert.equal(inventory.stone, 1);
  assert.equal(inventory.wood, 2);
  assert.equal(state.buildings.some((piece) => piece.id === "chest-1"), false);
});
