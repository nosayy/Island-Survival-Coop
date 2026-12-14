import { describe, expect, it } from "vitest";
import { addInventoryItem, createInventory } from "../../src/shared/player/inventory";
import { craftRecipe, STARTER_WORKBENCH } from "../../src/shared/player/crafting";

describe("starter crafting", () => {
  it("turns one driftwood into two wooden pegs at the workbench", () => {
    const inventory = addInventoryItem(createInventory(), "driftwood", 1).inventory;
    const result = craftRecipe(inventory, "wooden-peg", { x: 12, y: 3 });
    expect(result.crafted).toBe(true);
    expect(result.inventory.slots).toEqual([{ itemId: "wooden_peg", amount: 2 }]);
    expect(inventory.slots).toEqual([{ itemId: "driftwood", amount: 1 }]);
  });

  it("crafts a shelter kit from four driftwood and four wooden pegs", () => {
    let inventory = addInventoryItem(createInventory(), "driftwood", 4).inventory;
    inventory = addInventoryItem(inventory, "wooden_peg", 4).inventory;
    const result = craftRecipe(inventory, "starter-shelter-kit", STARTER_WORKBENCH.position);
    expect(result.crafted).toBe(true);
    expect(result.inventory.slots).toEqual([{ itemId: "shelter_kit", amount: 1 }]);
    expect(inventory.slots).toHaveLength(2);
  });

  it("does not consume materials when the player is too far from the workbench", () => {
    const inventory = addInventoryItem(createInventory(), "driftwood", 1).inventory;
    const result = craftRecipe(inventory, "wooden-peg", { x: 14, y: 3 });
    expect(result).toMatchObject({ crafted: false, reason: "out-of-range", inventory });
  });

  it("does not consume materials when ingredients are missing", () => {
    const inventory = createInventory();
    const result = craftRecipe(inventory, "wooden-peg", STARTER_WORKBENCH.position);
    expect(result).toMatchObject({ crafted: false, reason: "missing-materials", inventory });
  });

  it("does not consume materials when the output cannot fit", () => {
    const fullInventory = {
      ...createInventory({ slotCapacity: 1, stackLimit: 1 }),
      slots: [{ itemId: "driftwood", amount: 1 }],
    };
    const result = craftRecipe(fullInventory, "wooden-peg", STARTER_WORKBENCH.position);
    expect(result).toMatchObject({
      crafted: false,
      reason: "inventory-full",
      inventory: fullInventory,
    });
  });

  it("rejects unknown recipes without changing inventory", () => {
    const inventory = createInventory();
    const result = craftRecipe(inventory, "unlisted", STARTER_WORKBENCH.position);
    expect(result).toMatchObject({ crafted: false, reason: "unknown-recipe", inventory });
  });
});
