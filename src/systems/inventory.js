export const ITEM_DATA = {
  wood: { name: "Drevo", weight: 1 }, stone: { name: "Kameň", weight: 1.5 },
  coconut: { name: "Kokos", weight: .6 }, fiber: { name: "Vlákno", weight: .2 },
  driftwood: { name: "Naplavené drevo", weight: .8 }, liana: { name: "Liana", weight: .2 },
  stone_axe: { name: "Kamenná sekera", weight: 2 }, spear: { name: "Kamenný oštep", weight: 1.5 }, campfire: { name: "Ohnisko", weight: 3 },
  raft: { name: "Plť 2×2", weight: 8 }, crab_trap: { name: "Krabia pasca", weight: 2 }, crab_meat: { name: "Surové krabie mäso", weight: .8 }, cooked_crab_meat: { name: "Pečené krabie mäso", weight: .8 }
};

export function createInventory() {
  return { wood: 0, stone: 0, coconut: 0, fiber: 0, driftwood: 0, liana: 0, stone_axe: 0, spear: 0, campfire: 0, raft: 0, crab_trap: 0, crab_meat: 0, cooked_crab_meat: 0, capacity: 16 };
}

export function setDebugInfiniteInventory(inventory, enabled) {
  if (!inventory || typeof inventory !== "object") return false;
  try {
    Object.defineProperty(inventory, "debugInfiniteInventory", {
      value: enabled === true,
      writable: true,
      configurable: true,
      enumerable: false
    });
    return true;
  } catch {
    return false;
  }
}

const isValidCount = (value) => Number.isSafeInteger(value) && value >= 0;

export function weightOf(inv) {
  if (!inv || typeof inv !== "object") return 0;
  return Object.entries(ITEM_DATA).reduce((sum, [id, item]) => {
    const count = isValidCount(inv[id]) ? inv[id] : 0;
    return sum + count * item.weight;
  }, 0);
}

export function addItem(inv, id, amount = 1) {
  const item = ITEM_DATA[id];
  if (!inv || typeof inv !== "object" || !item || !Number.isSafeInteger(amount) || amount <= 0) return false;
  const currentCount = inv[id] ?? 0;
  if (!isValidCount(currentCount) || !Number.isFinite(inv.capacity) || inv.capacity <= 0) return false;
  const nextCount = currentCount + amount;
  const nextWeight = weightOf(inv) + item.weight * amount;
  if (!Number.isSafeInteger(nextCount) || !Number.isFinite(nextWeight) ||
      (inv.debugInfiniteInventory !== true && nextWeight > inv.capacity)) return false;
  inv[id] = nextCount;
  return true;
}

export function removeItem(inv, id, amount = 1) {
  if (!inv || typeof inv !== "object" || !ITEM_DATA[id] ||
      !Number.isSafeInteger(amount) || amount <= 0 ||
      !isValidCount(inv[id] ?? 0) || inv[id] < amount) return false;
  inv[id] -= amount;
  return true;
}

export function hasItems(inv, costs) {
  if (!inv || typeof inv !== "object" || !costs || typeof costs !== "object" || Array.isArray(costs)) return false;
  return Object.entries(costs).every(([id, amount]) =>
    Boolean(ITEM_DATA[id]) && Number.isSafeInteger(amount) && amount > 0 &&
    isValidCount(inv[id] ?? 0) && inv[id] >= amount
  );
}

export function spendItems(inv, costs) {
  if (!hasItems(inv, costs)) return false;
  for (const [id, amount] of Object.entries(costs)) inv[id] -= amount;
  return true;
}
