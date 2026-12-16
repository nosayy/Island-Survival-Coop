import { addItem, hasItems, spendItems } from "./inventory.js";

export const RECIPES = {
  stone_axe: { label: "Kamenná sekera", costs: { wood: 3, stone: 2 }, result: "stone_axe" },
  campfire: { label: "Ohnisko", costs: { wood: 4, stone: 2 }, result: "campfire" },
  raft: { label: "Plť 2×2", costs: { wood: 8, fiber: 4 }, result: "raft" }
};

export function craft(inventory, recipeId) {
  const recipe = RECIPES[recipeId];
  if (!recipe) return { ok: false, reason: "Neznámy recept." };
  if (!hasItems(inventory, recipe.costs)) {
    return { ok: false, reason: "Nemáš potrebné suroviny." };
  }
  if (!addItem(inventory, recipe.result)) {
    return { ok: false, reason: "V inventári nie je dosť miesta." };
  }

  spendItems(inventory, recipe.costs);
  return { ok: true, item: recipe.result };
}
