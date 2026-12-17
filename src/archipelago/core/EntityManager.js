/**
 * Allocation-light Entity & Component Manager for Archipelago Engine.
 * Supports safe deferred removal during iteration, component indexing,
 * tag lookup, and optional EventBus lifecycle notifications.
 */
export class EntityManager {
  constructor({ eventBus = null } = {}) {
    this.eventBus = eventBus;
    this.nextId = 1;
    this.entities = new Map();
    this.byTag = new Map();
    this.componentSets = new Map();
    this.pendingDestroy = new Set();
    this.iterating = 0;
  }

  createEntity({ id = null, tag = null, components = {} } = {}) {
    const resolvedId = id ?? ("ent-" + this.nextId++);
    if (this.entities.has(resolvedId)) {
      throw new Error("Duplicate entity id: " + resolvedId);
    }
    const entity = {
      id: resolvedId,
      tag: tag ?? null,
      active: true,
      components: new Map()
    };
    this.entities.set(resolvedId, entity);
    if (entity.tag) {
      let tagged = this.byTag.get(entity.tag);
      if (!tagged) {
        tagged = new Set();
        this.byTag.set(entity.tag, tagged);
      }
      tagged.add(entity);
    }
    if (components && typeof components === "object") {
      for (const [name, data] of Object.entries(components)) {
        this.addComponent(resolvedId, name, data, { silent: true });
      }
    }
    this.eventBus?.emit("entity:created", { entity });
    return entity;
  }

  getEntity(id) {
    return this.entities.get(id) ?? null;
  }

  hasEntity(id) {
    return this.entities.has(id);
  }

  getByTag(tag) {
    const set = this.byTag.get(tag);
    return set ? [...set] : [];
  }

  addComponent(id, name, data = {}, { silent = false } = {}) {
    const entity = this.entities.get(id);
    if (!entity || !name) return null;
    entity.components.set(name, data);
    let set = this.componentSets.get(name);
    if (!set) {
      set = new Set();
      this.componentSets.set(name, set);
    }
    set.add(entity);
    if (!silent) this.eventBus?.emit("component:added", { entity, component: name, data });
    return data;
  }

  getComponent(id, name) {
    return this.entities.get(id)?.components.get(name) ?? null;
  }

  hasComponent(id, name) {
    return Boolean(this.entities.get(id)?.components.has(name));
  }

  removeComponent(id, name) {
    const entity = this.entities.get(id);
    if (!entity || !entity.components.has(name)) return false;
    entity.components.delete(name);
    this.componentSets.get(name)?.delete(entity);
    this.eventBus?.emit("component:removed", { entity, component: name });
    return true;
  }

  destroyEntity(id) {
    const entity = this.entities.get(id);
    if (!entity) return false;
    if (this.iterating > 0) {
      entity.active = false;
      this.pendingDestroy.add(id);
      return true;
    }
    return this._removeImmediate(entity);
  }

  _removeImmediate(entity) {
    for (const name of entity.components.keys()) {
      this.componentSets.get(name)?.delete(entity);
    }
    entity.components.clear();
    if (entity.tag) {
      this.byTag.get(entity.tag)?.delete(entity);
    }
    entity.active = false;
    this.entities.delete(entity.id);
    this.eventBus?.emit("entity:destroyed", { entityId: entity.id, tag: entity.tag });
    return true;
  }

  flushDestroyed() {
    if (this.pendingDestroy.size === 0 || this.iterating > 0) return 0;
    let removed = 0;
    for (const id of this.pendingDestroy) {
      const entity = this.entities.get(id);
      if (entity && this._removeImmediate(entity)) removed += 1;
    }
    this.pendingDestroy.clear();
    return removed;
  }

  queryInto(out, ...componentNames) {
    out.length = 0;
    if (componentNames.length === 0) {
      for (const entity of this.entities.values()) {
        if (entity.active) out.push(entity);
      }
      return out;
    }
    let smallestSet = null;
    for (const name of componentNames) {
      const set = this.componentSets.get(name);
      if (!set || set.size === 0) return out;
      if (!smallestSet || set.size < smallestSet.size) smallestSet = set;
    }
    for (const entity of smallestSet) {
      if (!entity.active) continue;
      let matches = true;
      for (const name of componentNames) {
        if (!entity.components.has(name)) {
          matches = false;
          break;
        }
      }
      if (matches) out.push(entity);
    }
    return out;
  }

  query(...componentNames) {
    return this.queryInto([], ...componentNames);
  }

  forEach(componentNames, callback) {
    const list = this.query(...componentNames);
    this.iterating += 1;
    try {
      for (const entity of list) {
        if (entity.active) callback(entity);
      }
    } finally {
      this.iterating -= 1;
      this.flushDestroyed();
    }
  }

  get count() {
    return this.entities.size;
  }

  clear() {
    this.pendingDestroy.clear();
    this.componentSets.clear();
    this.byTag.clear();
    this.entities.clear();
  }
}
