/**
 * Reusable Spatial Zone and Condition Trigger System for Archipelago Engine.
 * Tracks actor enter/exit state cleanly without per-frame event spam.
 */
export class TriggerSystem {
  constructor({ eventBus = null } = {}) {
    this.eventBus = eventBus;
    this.zoneTriggers = new Map();
    this.conditionTriggers = new Map();
  }

  addZoneTrigger({
    id,
    minX,
    minY,
    maxX,
    maxY,
    floorLevel = null,
    once = false,
    enabled = true,
    metadata = {},
    onEnter = null,
    onExit = null
  }) {
    if (!id) throw new TypeError("Zone trigger requires an id");
    const trigger = {
      id,
      minX: Math.min(minX, maxX),
      minY: Math.min(minY, maxY),
      maxX: Math.max(minX, maxX),
      maxY: Math.max(minY, maxY),
      floorLevel,
      once: Boolean(once),
      enabled: Boolean(enabled),
      metadata: { ...metadata },
      onEnter,
      onExit,
      insideActors: new Set(),
      firedCount: 0
    };
    this.zoneTriggers.set(id, trigger);
    return trigger;
  }

  addConditionTrigger({
    id,
    predicate,
    once = false,
    enabled = true,
    metadata = {},
    onTrigger = null
  }) {
    if (!id || typeof predicate !== "function") {
      throw new TypeError("Condition trigger requires an id and predicate function");
    }
    const trigger = {
      id,
      predicate,
      once: Boolean(once),
      enabled: Boolean(enabled),
      metadata: { ...metadata },
      onTrigger,
      wasActive: false,
      firedCount: 0
    };
    this.conditionTriggers.set(id, trigger);
    return trigger;
  }

  removeTrigger(id) {
    return this.zoneTriggers.delete(id) || this.conditionTriggers.delete(id);
  }

  _actorInsideZone(actor, trigger) {
    if (trigger.floorLevel !== null && (actor.floorLevel ?? 0) !== trigger.floorLevel) return false;
    return actor.x >= trigger.minX && actor.x <= trigger.maxX &&
      actor.y >= trigger.minY && actor.y <= trigger.maxY;
  }

  evaluate(actors = [], state = {}) {
    const events = [];
    const actorList = Array.isArray(actors) ? actors : [actors];

    for (const trigger of this.zoneTriggers.values()) {
      if (!trigger.enabled) continue;
      for (const actor of actorList) {
        if (!actor) continue;
        const actorKey = actor.id ?? "player";
        const isInside = this._actorInsideZone(actor, trigger);
        const wasInside = trigger.insideActors.has(actorKey);

        if (isInside && !wasInside) {
          trigger.insideActors.add(actorKey);
          trigger.firedCount += 1;
          const payload = { triggerId: trigger.id, actorId: actorKey, metadata: trigger.metadata, state };
          trigger.onEnter?.(actor, payload);
          this.eventBus?.emit("trigger:enter", payload);
          events.push({ type: "enter", ...payload });
          if (trigger.once) {
            trigger.enabled = false;
            break;
          }
        } else if (!isInside && wasInside) {
          trigger.insideActors.delete(actorKey);
          const payload = { triggerId: trigger.id, actorId: actorKey, metadata: trigger.metadata, state };
          trigger.onExit?.(actor, payload);
          this.eventBus?.emit("trigger:exit", payload);
          events.push({ type: "exit", ...payload });
        }
      }
    }

    for (const trigger of this.conditionTriggers.values()) {
      if (!trigger.enabled) continue;
      const active = Boolean(trigger.predicate(state, actorList));
      if (active && !trigger.wasActive) {
        trigger.wasActive = true;
        trigger.firedCount += 1;
        const payload = { triggerId: trigger.id, metadata: trigger.metadata, state };
        trigger.onTrigger?.(payload);
        this.eventBus?.emit("trigger:fired", payload);
        events.push({ type: "condition", ...payload });
        if (trigger.once) trigger.enabled = false;
      } else if (!active && trigger.wasActive) {
        trigger.wasActive = false;
      }
    }

    return events;
  }
}
