import { describe, expect, it } from "vitest";
import {
  addInventoryItem,
  createInventory,
  removeInventoryItem,
} from "../../src/shared/player/inventory";

describe("player inventory", () => {
  it("creates an empty inventory with a bounded capacity", () => {
    expect(createInventory()).toEqual({ slotCapacity: 12, stackLimit: 99, slots: [] });
    expect(createInventory({ slotCapacity: 3, stackLimit: 10 })).toEqual({
      slotCapacity: 3,
      stackLimit: 10,
      slots: [],
    });
  });

  it("adds items and merges them into an existing stack", () => {
    const initial = createInventory({ slotCapacity: 2, stackLimit: 5 });
    const first = addInventoryItem(initial, "driftwood", 3);
    const second = addInventoryItem(first.inventory, "driftwood", 4);
    expect(first.inventory.slots).toEqual([{ itemId: "driftwood", amount: 3 }]);
    expect(second.inventory.slots).toEqual([
      { itemId: "driftwood", amount: 5 },
      { itemId: "driftwood", amount: 2 },
    ]);
    expect(second.added).toBe(4);
    expect(second.remainder).toBe(0);
    expect(initial.slots).toEqual([]);
  });

  it("reports overflow without exceeding capacity or losing the remainder", () => {
    const initial = createInventory({ slotCapacity: 1, stackLimit: 5 });
    const result = addInventoryItem(initial, "driftwood", 7);
    expect(result.inventory.slots).toEqual([{ itemId: "driftwood", amount: 5 }]);
    expect(result.added).toBe(5);
    expect(result.remainder).toBe(2);
  });

  it("preserves inventory identity when it cannot add an item", () => {
    const full = addInventoryItem(createInventory({ slotCapacity: 1 }), "stone", 99).inventory;
    const result = addInventoryItem(full, "driftwood", 1);
    expect(result.inventory).toBe(full);
    expect(result.added).toBe(0);
    expect(result.remainder).toBe(1);
  });

  it("removes a requested amount across matching stacks immutably", () => {
    const initial = {
      slotCapacity: 3,
      stackLimit: 5,
      slots: [
        { itemId: "driftwood", amount: 5 },
        { itemId: "stone", amount: 2 },
        { itemId: "driftwood", amount: 3 },
      ],
    };
    const result = removeInventoryItem(initial, "driftwood", 6);
    expect(result.inventory.slots).toEqual([
      { itemId: "stone", amount: 2 },
      { itemId: "driftwood", amount: 2 },
    ]);
    expect(result.removed).toBe(6);
    expect(result.remainder).toBe(0);
    expect(initial.slots[0].amount).toBe(5);
  });

  it("reports missing items without changing the inventory", () => {
    const inventory = createInventory();
    const result = removeInventoryItem(inventory, "stone");
    expect(result.inventory).toBe(inventory);
    expect(result.removed).toBe(0);
    expect(result.remainder).toBe(1);
  });

  it("rejects invalid capacities, item ids, amounts and inventory data", () => {
    expect(() => createInventory({ slotCapacity: 0 })).toThrow("capacity");
    expect(() => createInventory({ stackLimit: 0 })).toThrow("stack limit");
    expect(() => addInventoryItem({}, "wood")).toThrow("Inventory data");
    expect(() => addInventoryItem(createInventory(), " ")).toThrow("Item id");
    expect(() => addInventoryItem(createInventory(), "wood", 0)).toThrow("positive integer");
    expect(() => removeInventoryItem(createInventory(), "wood", 0)).toThrow("positive integer");
  });
});
