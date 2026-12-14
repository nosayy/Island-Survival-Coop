import { addInventoryItem, removeInventoryItem } from "./inventory";

export const STARTER_WORKBENCH = Object.freeze({
  id: "starter-workbench",
  position: { x: 11, y: 3 },
});

export const CRAFTING_RECIPES = Object.freeze({
  woodenPeg: Object.freeze({
    id: "wooden-peg",
    stationId: STARTER_WORKBENCH.id,
    inputs: Object.freeze([{ itemId: "driftwood", amount: 1 }]),
    outputs: Object.freeze([{ itemId: "wooden_peg", amount: 2 }]),
  }),
  starterShelterKit: Object.freeze({
    id: "starter-shelter-kit",
    stationId: STARTER_WORKBENCH.id,
    inputs: Object.freeze([
      { itemId: "driftwood", amount: 4 },
      { itemId: "wooden_peg", amount: 4 },
    ]),
    outputs: Object.freeze([{ itemId: "shelter_kit", amount: 1 }]),
  }),
});

const MAX_STATION_DISTANCE = 1.5;

/** Crafts a recipe atomically when the player is close enough to its required station. */
export function craftRecipe(inventory, recipeId, playerPosition, station = STARTER_WORKBENCH) {
  const recipe = Object.values(CRAFTING_RECIPES).find((entry) => entry.id === recipeId);
  if (!recipe) return { crafted: false, reason: "unknown-recipe", inventory };
  if (
    !playerPosition ||
    !Number.isFinite(playerPosition.x) ||
    !Number.isFinite(playerPosition.y) ||
    !station?.position ||
    Math.hypot(playerPosition.x - station.position.x, playerPosition.y - station.position.y) >
      MAX_STATION_DISTANCE
  ) {
    return { crafted: false, reason: "out-of-range", inventory };
  }

  let nextInventory = inventory;
  for (const input of recipe.inputs) {
    const total = nextInventory.slots
      .filter((slot) => slot.itemId === input.itemId)
      .reduce((sum, slot) => sum + slot.amount, 0);
    if (total < input.amount) {
      return { crafted: false, reason: "missing-materials", inventory };
    }
  }

  for (const input of recipe.inputs) {
    const result = removeInventoryItem(nextInventory, input.itemId, input.amount);
    if (result.removed !== input.amount) {
      return { crafted: false, reason: "missing-materials", inventory };
    }
    nextInventory = result.inventory;
  }

  for (const output of recipe.outputs) {
    const result = addInventoryItem(nextInventory, output.itemId, output.amount);
    if (result.remainder > 0) {
      return { crafted: false, reason: "inventory-full", inventory };
    }
    nextInventory = result.inventory;
  }

  return { crafted: true, reason: null, inventory: nextInventory, recipe };
}
