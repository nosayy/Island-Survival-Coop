import test from "node:test";
import assert from "node:assert/strict";
import {
  EventBus,
  FixedStepClock,
  GameLoop,
  screenToWorld,
  worldToScreen,
  worldToTile
} from "../src/archipelago/index.js";

test("fixed clock emits exact 60 Hz steps and interpolation alpha", () => {
  const clock = new FixedStepClock();
  const first = clock.advance(1 / 60);
  assert.equal(first.steps, 1);
  assert.ok(first.alpha < 1e-8);

  const half = clock.advance(1 / 120);
  assert.equal(half.steps, 0);
  assert.ok(Math.abs(half.alpha - 0.5) < 1e-8);
});

test("fixed clock clamps long frames and bounds catch-up work", () => {
  const clock = new FixedStepClock({ maxFrameSeconds: 0.5, maxStepsPerFrame: 3 });
  const result = clock.advance(1);
  assert.equal(result.steps, 3);
  assert.ok(result.droppedSeconds > 0.9);
  assert.ok(result.alpha >= 0 && result.alpha < 1);
});

test("fixed clock ignores negative and non-finite frame deltas", () => {
  const clock = new FixedStepClock();
  assert.equal(clock.advance(-1).steps, 0);
  assert.equal(clock.advance(Number.NaN).steps, 0);
});

test("event bus supports unsubscribe, once and listener mutation during emit", () => {
  const bus = new EventBus();
  const calls = [];
  let removeSecond = () => {};
  bus.on("tick", () => {
    calls.push("first");
    removeSecond();
  });
  removeSecond = bus.on("tick", () => calls.push("second"));
  bus.once("tick", () => calls.push("once"));

  assert.equal(bus.emit("tick", null), 2);
  assert.deepEqual(calls, ["first", "once"]);
  bus.emit("tick", null);
  assert.deepEqual(calls, ["first", "once", "first"]);
  assert.equal(bus.listenerCount("tick"), 1);
});

test("event bus clear removes one event or all events", () => {
  const bus = new EventBus();
  bus.on("a", () => {});
  bus.on("b", () => {});
  bus.clear("a");
  assert.equal(bus.listenerCount("a"), 0);
  assert.equal(bus.listenerCount("b"), 1);
  bus.clear();
  assert.equal(bus.listenerCount("b"), 0);
});

test("isometric projection round-trips coordinates including elevation", () => {
  const world = { x: 12.25, y: -4.5 };
  const screen = worldToScreen(world.x, world.y, {
    originX: 120,
    originY: 80,
    elevation: 3
  });
  const restored = screenToWorld(screen.x, screen.y, {
    originX: 120,
    originY: 80,
    elevation: 3
  });
  assert.ok(Math.abs(restored.x - world.x) < 1e-10);
  assert.ok(Math.abs(restored.y - world.y) < 1e-10);
});

test("isometric projection keeps the 2:1 tile geometry", () => {
  const point = worldToScreen(1, 0);
  assert.deepEqual(point, { x: 32, y: 16 });
  assert.deepEqual(worldToTile(2.4, 3.6), { x: 2, y: 4 });
});

test("game loop runs fixed updates and renders with interpolation", () => {
  const queued = [];
  const updates = [];
  const renders = [];
  const loop = new GameLoop({
    update: (delta) => updates.push(delta),
    render: (alpha) => renders.push(alpha),
    requestFrame: (callback) => {
      queued.push(callback);
      return queued.length;
    },
    cancelFrame: () => {}
  });

  assert.equal(loop.start(), true);
  assert.equal(loop.start(), false);
  queued.shift()(1000);
  queued.shift()(1016.6666667);
  assert.equal(updates.length, 1);
  assert.equal(renders.length, 2);
  assert.ok(renders[1] >= 0 && renders[1] < 1);
  loop.stop();
  assert.equal(loop.running, false);
});
