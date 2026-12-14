/** Creates a small stack-based inventory without renderer or framework dependencies. */
export function createInventory({ slotCapacity = 12, stackLimit = 99 } = {}) {
  if (!Number.isInteger(slotCapacity) || slotCapacity < 1) {
    throw new RangeError("Inventory slot capacity must be a positive integer.");
  }
  if (!Number.isInteger(stackLimit) || stackLimit < 1) {
    throw new RangeError("Inventory stack limit must be a positive integer.");
  }
  return { slotCapacity, stackLimit, slots: [] };
}

function validateInventory(inventory) {
  if (
    !inventory ||
    !Number.isInteger(inventory.slotCapacity) ||
    inventory.slotCapacity < 1 ||
    !Number.isInteger(inventory.stackLimit) ||
    inventory.stackLimit < 1 ||
    !Array.isArray(inventory.slots) ||
    inventory.slots.length > inventory.slotCapacity
  ) {
    throw new TypeError("Inventory data is invalid.");
  }
  for (const slot of inventory.slots) {
    if (
      !slot ||
      typeof slot.itemId !== "string" ||
      !slot.itemId.trim() ||
      !Number.isInteger(slot.amount) ||
      slot.amount < 1 ||
      slot.amount > inventory.stackLimit
    ) {
      throw new TypeError("Inventory slot data is invalid.");
    }
  }
}

/** Adds as many items as fit, preserving the original inventory. */
export function addInventoryItem(inventory, itemId, amount = 1) {
  validateInventory(inventory);
  if (typeof itemId !== "string" || !itemId.trim()) {
    throw new TypeError("Item id must be a non-empty string.");
  }
  if (!Number.isInteger(amount) || amount < 1) {
    throw new RangeError("Item amount must be a positive integer.");
  }

  const slots = inventory.slots.map((slot) => ({ ...slot }));
  let remaining = amount;

  for (const slot of slots) {
    if (slot.itemId !== itemId || slot.amount >= inventory.stackLimit) continue;
    const added = Math.min(remaining, inventory.stackLimit - slot.amount);
    slot.amount += added;
    remaining -= added;
    if (remaining === 0) break;
  }

  while (remaining > 0 && slots.length < inventory.slotCapacity) {
    const added = Math.min(remaining, inventory.stackLimit);
    slots.push({ itemId, amount: added });
    remaining -= added;
  }

  const added = amount - remaining;
  return {
    inventory: added > 0 ? { ...inventory, slots } : inventory,
    added,
    remainder: remaining,
  };
}

/** Removes up to the requested amount from matching stacks, in slot order. */
export function removeInventoryItem(inventory, itemId, amount = 1) {
  validateInventory(inventory);
  if (typeof itemId !== "string" || !itemId.trim()) {
    throw new TypeError("Item id must be a non-empty string.");
  }
  if (!Number.isInteger(amount) || amount < 1) {
    throw new RangeError("Item amount must be a positive integer.");
  }

  let remaining = amount;
  const slots = [];
  for (const slot of inventory.slots) {
    if (slot.itemId !== itemId || remaining === 0) {
      slots.push(slot);
      continue;
    }
    const removed = Math.min(remaining, slot.amount);
    remaining -= removed;
    if (slot.amount > removed) {
      slots.push({ ...slot, amount: slot.amount - removed });
    }
  }

  const removed = amount - remaining;
  return {
    inventory: removed > 0 ? { ...inventory, slots } : inventory,
    removed,
    remainder: remaining,
  };
}
