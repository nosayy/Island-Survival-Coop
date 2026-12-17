import { addItem, hasItems, spendItems, weightOf, ITEM_DATA } from "./inventory.js";

export const RECIPES = {
  stone_axe: { label: "Kamenná sekera", costs: { wood: 3, stone: 2 }, result: "stone_axe" },
  spear: { label: "Kamenný oštep", costs: { wood: 2, stone: 1, fiber: 1 }, result: "spear" },
  campfire: { label: "Ohnisko", costs: { wood: 4, stone: 2 }, result: "campfire" },
  raft: { label: "Plť 2×2", costs: { driftwood: 5, liana: 3, fiber: 4 }, result: "raft" },
  crab_trap: { label: "Krabia pasca", costs: { wood: 3, fiber: 3 }, result: "crab_trap" }
};

export function craft(inventory, recipeId, options = {}) {
  const recipe = RECIPES[recipeId];
  if (!recipe) return { ok: false, reason: "Neznámy recept." };
  if (!hasItems(inventory, recipe.costs)) {
    return { ok: false, reason: "Nemáš potrebné suroviny." };
  }

  const ignoreCapacity = options && typeof options === "object" && options.ignoreCapacity === true;
  const consumedWeight = Object.entries(recipe.costs)
    .reduce((total, [id, amount]) => total + ITEM_DATA[id].weight * amount, 0);
  const resultingWeight = weightOf(inventory) - consumedWeight + ITEM_DATA[recipe.result].weight;
  if (!ignoreCapacity && resultingWeight > inventory.capacity) {
    return { ok: false, reason: "Po výrobe by bol inventár príliš ťažký." };
  }
  if (!Number.isSafeInteger(inventory[recipe.result] ?? 0) ||
      (inventory[recipe.result] ?? 0) >= Number.MAX_SAFE_INTEGER) {
    return { ok: false, reason: "Počet predmetov je mimo bezpečného rozsahu." };
  }

  spendItems(inventory, recipe.costs);
  const added = ignoreCapacity
    ? (inventory[recipe.result] = (inventory[recipe.result] ?? 0) + 1, true)
    : addItem(inventory, recipe.result);
  if (!added) {
    for (const [id, amount] of Object.entries(recipe.costs)) inventory[id] += amount;
    return { ok: false, reason: "V inventári nie je dosť miesta." };
  }
  return { ok: true, item: recipe.result };
}
