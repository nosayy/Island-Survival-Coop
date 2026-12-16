export const ITEM_DATA = {
  wood: { name: "Drevo", weight: 1 }, stone: { name: "Kameň", weight: 1.5 },
  coconut: { name: "Kokos", weight: .6 }, fiber: { name: "Vlákno", weight: .2 },
  stone_axe: { name: "Kamenná sekera", weight: 2 }, campfire: { name: "Ohnisko", weight: 3 }, raft: { name: "Plť 2×2", weight: 8 }
};
export function createInventory() { return { wood: 0, stone: 0, coconut: 0, fiber: 0, stone_axe: 0, campfire: 0, raft: 0, capacity: 10 }; }
export function weightOf(inv) {
  return Object.entries(ITEM_DATA).reduce((sum, [id, item]) => sum + (inv[id] || 0) * item.weight, 0);
}
export function addItem(inv, id, amount = 1) {
  const item = ITEM_DATA[id];
  if (!item || weightOf(inv) + item.weight * amount > inv.capacity) return false;
  inv[id] = (inv[id] || 0) + amount;
  return true;
}
export function hasItems(inv, costs) { return Object.entries(costs).every(([id, n]) => (inv[id] || 0) >= n); }
export function spendItems(inv, costs) { if (!hasItems(inv, costs)) return false; for (const [id,n] of Object.entries(costs)) inv[id] -= n; return true; }
