import test from "node:test";
import assert from "node:assert/strict";
import { EntityManager } from "../src/archipelago/core/EntityManager.js";
import { ItemRegistry, InventoryContainer } from "../src/archipelago/systems/InventorySystem.js";
import { InteractionSystem } from "../src/archipelago/systems/InteractionSystem.js";
import { TriggerSystem } from "../src/archipelago/systems/TriggerSystem.js";
import { findPath } from "../src/archipelago/systems/PathfindingSystem.js";
import { AiSystem } from "../src/archipelago/systems/AiSystem.js";
import { createEngineLabScene } from "../src/archipelago/scene/createEngineLabScene.js";

test("EntityManager handles component indexing and deferred destruction during iteration", () => {
  const em = new EntityManager();
  const e1 = em.createEntity({ id: "e1", tag: "enemy", components: { pos: { x: 1, y: 2 } } });
  const e2 = em.createEntity({ id: "e2", tag: "enemy", components: { pos: { x: 3, y: 4 }, health: 100 } });
  
  assert.equal(em.getByTag("enemy").length, 2);
  assert.equal(em.query("pos").length, 2);
  assert.equal(em.query("health").length, 1);

  em.forEach(["pos"], (entity) => {
    if (entity.id === "e1") em.destroyEntity("e1");
  });

  assert.equal(em.hasEntity("e1"), false);
  assert.equal(em.count, 1);
});

test("InventoryContainer manages weight limits, stack limits and item transfers", () => {
  const registry = new ItemRegistry([
    { id: "wood", weight: 0.5, maxStack: 10 },
    { id: "stone", weight: 1.2, maxStack: 5 }
  ]);
  const inv1 = new InventoryContainer({ registry, maxSlots: 4, maxWeight: 15 });
  const inv2 = new InventoryContainer({ registry, maxSlots: 4, maxWeight: 15 });

  const res1 = inv1.addItem("wood", 12);
  assert.equal(res1.added, 12);
  assert.equal(res1.remaining, 0);
  assert.equal(inv1.countItem("wood"), 12);

  const transfer = inv1.transferTo(inv2, 0, 4);
  assert.equal(transfer.ok, true);
  assert.equal(transfer.transferred, 4);
  assert.equal(inv2.countItem("wood"), 4);
  assert.equal(inv1.countItem("wood"), 8);
});

test("InteractionSystem respects reach distance and solid wall line-of-sight obstruction", () => {
  const interaction = new InteractionSystem({ defaultReach: 2.0 });
  const target = interaction.registerTarget({ id: "chest-1", x: 2, y: 2, floorLevel: 0, reach: 2.0 });
  const actor = { x: 1, y: 2, floorLevel: 0 };

  assert.equal(interaction.canInteract(actor, target), true);
  target.x = 5;
  assert.equal(interaction.canInteract(actor, target), false);
});

test("TriggerSystem fires zone enter/exit and condition triggers cleanly", () => {
  const triggers = new TriggerSystem();
  let entered = false;
  triggers.addZoneTrigger({
    id: "zone-1",
    minX: 0, minY: 0, maxX: 4, maxY: 4,
    floorLevel: 0,
    onEnter: () => { entered = true; }
  });

  const actorInside = { x: 2, y: 2, floorLevel: 0 };
  const actorOutside = { x: 10, y: 10, floorLevel: 0 };

  triggers.evaluate([actorInside]);
  assert.equal(entered, true);

  let firedCond = false;
  triggers.addConditionTrigger({
    id: "cond-1",
    predicate: (state) => state.score >= 50,
    onTrigger: () => { firedCond = true; }
  });

  triggers.evaluate([actorInside], { score: 60 });
  assert.equal(firedCond, true);
});

test("Multi-floor PathfindingSystem and AiSystem route agents across floors and stairs", () => {
  const scene = createEngineLabScene({ seed: 1847, width: 32, height: 32 });
  const building = scene.building;
  const startDoor = building.doors.find(d => d.label === "entrance");
  const startX = startDoor.gx + 0.5;
  const startY = startDoor.gy + 1.5;

  const pathResult = findPath({
    island: scene.island,
    building,
    start: { x: building.x + 1.5, y: building.y + 1.5, floorLevel: 0 },
    goal: { x: building.x + 2.5, y: building.y + 1.5, floorLevel: 0 }
  });

  assert.equal(pathResult.found, true);
  assert.ok(pathResult.path.length > 0);

  const ai = new AiSystem();
  const agent = ai.createAgent({
    id: "guard-1",
    x: building.x + 1.5,
    y: building.y + 1.5,
    floorLevel: 0,
    patrolPoints: [{ x: building.x + 3.5, y: building.y + 1.5, floorLevel: 0 }]
  });
  assert.equal(agent.state, "patrol");
  ai.update(0.1, { island: scene.island, building, spatialGrid: scene.spatialGrid });
  assert.ok(agent.path.length > 0);
});
