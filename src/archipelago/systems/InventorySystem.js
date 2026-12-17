/**
 * Reusable Item Registry and Inventory Container API for Archipelago Engine.
 * Keeps game-specific survival recipes decoupled while providing stackable slots,
 * weight limits, durability tracking, container transfers, and serialization.
 */
export class ItemRegistry {
  constructor(initialDefinitions = []) {
    this.definitions = new Map();
    for (const def of initialDefinitions) {
      this.register(def);
    }
  }

  register(definition) {
    if (!definition || typeof definition.id !== "string" || !definition.id) {
      throw new TypeError("Item definition requires a non-empty string id");
    }
    const normalized = Object.freeze({
      id: definition.id,
      name: definition.name ?? definition.id,
      category: definition.category ?? "misc",
      stackable: definition.stackable ?? true,
      maxStack: definition.stackable === false ? 1 : Math.max(1, Math.floor(definition.maxStack ?? 20)),
      weight: Math.max(0, Number.isFinite(definition.weight) ? definition.weight : 0.2),
      maxDurability: Number.isFinite(definition.maxDurability) ? definition.maxDurability : null,
      usable: Boolean(definition.usable),
      tags: Object.freeze([...(definition.tags ?? [])]),
      meta: definition.meta ? Object.freeze({ ...definition.meta }) : Object.freeze({})
    });
    this.definitions.set(normalized.id, normalized);
    return normalized;
  }

  get(itemId) {
    return this.definitions.get(itemId) ?? null;
  }

  has(itemId) {
    return this.definitions.has(itemId);
  }

  list() {
    return [...this.definitions.values()];
  }
}

export class InventoryContainer {
  constructor({
    registry = null,
    maxSlots = 16,
    maxWeight = 24,
    eventBus = null,
    ownerId = "inventory"
  } = {}) {
    if (!Number.isInteger(maxSlots) || maxSlots < 1) {
      throw new RangeError("Inventory maxSlots must be an integer >= 1");
    }
    if (!Number.isFinite(maxWeight) || maxWeight <= 0) {
      throw new RangeError("Inventory maxWeight must be > 0");
    }
    this.registry = registry;
    this.maxSlots = maxSlots;
    this.maxWeight = maxWeight;
    this.eventBus = eventBus;
    this.ownerId = ownerId;
    this.slots = Array.from({ length: maxSlots }, () => null);
  }

  _itemWeight(itemId) {
    return this.registry?.get(itemId)?.weight ?? 0.2;
  }

  _maxStack(itemId) {
    const def = this.registry?.get(itemId);
    if (!def) return 20;
    return def.stackable ? def.maxStack : 1;
  }

  getTotalWeight() {
    let total = 0;
    for (const slot of this.slots) {
      if (!slot) continue;
      total += this._itemWeight(slot.itemId) * slot.quantity;
    }
    return Number(total.toFixed(4));
  }

  countItem(itemId) {
    let total = 0;
    for (const slot of this.slots) {
      if (slot && slot.itemId === itemId) total += slot.quantity;
    }
    return total;
  }

  hasItem(itemId, quantity = 1) {
    return this.countItem(itemId) >= quantity;
  }

  getUsedSlots() {
    let count = 0;
    for (const slot of this.slots) if (slot) count += 1;
    return count;
  }

  addItem(itemId, quantity = 1, { durability = null, meta = null } = {}) {
    if (!itemId || !Number.isInteger(quantity) || quantity < 1) {
      return { added: 0, remaining: Math.max(0, quantity | 0), reason: "invalid_quantity" };
    }
    if (this.registry && !this.registry.has(itemId)) {
      return { added: 0, remaining: quantity, reason: "unknown_item" };
    }

    const unitWeight = this._itemWeight(itemId);
    const maxStack = this._maxStack(itemId);
    const availableWeight = Math.max(0, this.maxWeight - this.getTotalWeight());
    const maxAddByWeight = unitWeight > 0 ? Math.floor((availableWeight + 1e-6) / unitWeight) : quantity;
    if (maxAddByWeight <= 0) {
      return { added: 0, remaining: quantity, reason: "overweight" };
    }

    let toAdd = Math.min(quantity, maxAddByWeight);
    let added = 0;

    // 1. Merge into existing compatible stacks first.
    if (maxStack > 1 && durability === null && !meta) {
      for (let i = 0; i < this.slots.length && toAdd > 0; i += 1) {
        const slot = this.slots[i];
        if (!slot || slot.itemId !== itemId || slot.durability !== null || slot.meta !== null) continue;
        const space = maxStack - slot.quantity;
        if (space <= 0) continue;
        const take = Math.min(space, toAdd);
        slot.quantity += take;
        added += take;
        toAdd -= take;
      }
    }

    // 2. Fill empty slots up to maxStack per slot.
    for (let i = 0; i < this.slots.length && toAdd > 0; i += 1) {
      if (this.slots[i] !== null) continue;
      const take = Math.min(maxStack, toAdd);
      this.slots[i] = {
        itemId,
        quantity: take,
        durability: Number.isFinite(durability) ? durability : (this.registry?.get(itemId)?.maxDurability ?? null),
        meta: meta ? { ...meta } : null
      };
      added += take;
      toAdd -= take;
    }

    const remaining = quantity - added;
    if (added > 0) {
      this.eventBus?.emit("inventory:changed", { ownerId: this.ownerId, action: "add", itemId, quantity: added });
    }
    const reason = remaining === 0 ? "ok" : maxAddByWeight < quantity ? "overweight" : "full";
    return { added, remaining, reason };
  }

  removeItem(itemId, quantity = 1) {
    if (!itemId || !Number.isInteger(quantity) || quantity < 1) {
      return { removed: 0, ok: false };
    }
    if (this.countItem(itemId) < quantity) {
      return { removed: 0, ok: false };
    }
    let left = quantity;
    for (let i = this.slots.length - 1; i >= 0 && left > 0; i -= 1) {
      const slot = this.slots[i];
      if (!slot || slot.itemId !== itemId) continue;
      if (slot.quantity <= left) {
        left -= slot.quantity;
        this.slots[i] = null;
      } else {
        slot.quantity -= left;
        left = 0;
      }
    }
    this.eventBus?.emit("inventory:changed", { ownerId: this.ownerId, action: "remove", itemId, quantity });
    return { removed: quantity, ok: true };
  }

  transferTo(targetInventory, slotIndex, quantity = null) {
    const slot = this.slots[slotIndex];
    if (!slot || !(targetInventory instanceof InventoryContainer)) {
      return { transferred: 0, ok: false };
    }
    const want = quantity === null ? slot.quantity : Math.min(slot.quantity, Math.max(1, quantity));
    const result = targetInventory.addItem(slot.itemId, want, {
      durability: slot.durability,
      meta: slot.meta
    });
    if (result.added <= 0) return { transferred: 0, ok: false, reason: result.reason };
    if (result.added >= slot.quantity) {
      this.slots[slotIndex] = null;
    } else {
      slot.quantity -= result.added;
    }
    this.eventBus?.emit("inventory:changed", { ownerId: this.ownerId, action: "transferOut", itemId: slot.itemId, quantity: result.added });
    return { transferred: result.added, ok: true };
  }

  serialize() {
    return {
      maxSlots: this.maxSlots,
      maxWeight: this.maxWeight,
      slots: this.slots.map(slot => (slot ? { ...slot, meta: slot.meta ? { ...slot.meta } : null } : null))
    };
  }

  deserialize(data) {
    if (!data || !Array.isArray(data.slots)) return false;
    for (let i = 0; i < this.slots.length; i += 1) {
      const raw = data.slots[i];
      if (raw && typeof raw.itemId === "string" && Number.isInteger(raw.quantity) && raw.quantity > 0) {
        if (this.registry && !this.registry.has(raw.itemId)) {
          this.slots[i] = null;
          continue;
        }
        this.slots[i] = {
          itemId: raw.itemId,
          quantity: raw.quantity,
          durability: Number.isFinite(raw.durability) ? raw.durability : null,
          meta: raw.meta && typeof raw.meta === "object" ? { ...raw.meta } : null
        };
      } else {
        this.slots[i] = null;
      }
    }
    return true;
  }
}
