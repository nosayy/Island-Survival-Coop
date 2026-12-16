/**
 * Small synchronous event bus for decoupled engine systems.
 * Listener iteration is stable when listeners subscribe/unsubscribe during emit.
 */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(type, listener) {
    if (typeof type !== "string" || type.length === 0) {
      throw new TypeError("Event type must be a non-empty string");
    }
    if (typeof listener !== "function") {
      throw new TypeError("Event listener must be a function");
    }

    let bucket = this.listeners.get(type);
    if (!bucket) {
      bucket = new Set();
      this.listeners.set(type, bucket);
    }
    bucket.add(listener);

    return () => this.off(type, listener);
  }

  once(type, listener) {
    let unsubscribe = () => {};
    const wrapped = (payload) => {
      unsubscribe();
      listener(payload);
    };
    unsubscribe = this.on(type, wrapped);
    return unsubscribe;
  }

  off(type, listener) {
    const bucket = this.listeners.get(type);
    if (!bucket) return false;
    const removed = bucket.delete(listener);
    if (bucket.size === 0) this.listeners.delete(type);
    return removed;
  }

  emit(type, payload) {
    const bucket = this.listeners.get(type);
    if (!bucket) return 0;

    let called = 0;
    for (const listener of [...bucket]) {
      if (!bucket.has(listener)) continue;
      listener(payload);
      called += 1;
    }
    return called;
  }

  clear(type) {
    if (type === undefined) {
      this.listeners.clear();
      return;
    }
    this.listeners.delete(type);
  }

  listenerCount(type) {
    return this.listeners.get(type)?.size ?? 0;
  }
}
