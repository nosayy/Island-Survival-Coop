import { FixedStepClock } from "./FixedStepClock.js";

/**
 * Fixed-step simulation loop with an independently scheduled renderer.
 * requestFrame/cancelFrame are injected so the loop is deterministic in tests.
 */
export class GameLoop {
  constructor({
    update,
    render,
    requestFrame,
    cancelFrame,
    clock = new FixedStepClock(),
    onError = null
  }) {
    if (typeof update !== "function" || typeof render !== "function") {
      throw new TypeError("GameLoop requires update and render callbacks");
    }
    if (typeof requestFrame !== "function" || typeof cancelFrame !== "function") {
      throw new TypeError("GameLoop requires requestFrame and cancelFrame adapters");
    }

    this.update = update;
    this.render = render;
    this.requestFrame = requestFrame;
    this.cancelFrame = cancelFrame;
    this.clock = clock;
    this.onError = onError;
    this.running = false;
    this.frameHandle = null;
    this.lastTimestamp = null;
    this.boundFrame = (timestamp) => this.frame(timestamp);
  }

  start() {
    if (this.running) return false;
    this.running = true;
    this.lastTimestamp = null;
    this.schedule();
    return true;
  }

  stop() {
    if (!this.running) return false;
    this.running = false;
    if (this.frameHandle !== null) {
      this.cancelFrame(this.frameHandle);
      this.frameHandle = null;
    }
    this.lastTimestamp = null;
    this.clock.reset();
    return true;
  }

  pause() {
    return this.stop();
  }

  resume() {
    return this.start();
  }

  schedule() {
    if (!this.running || this.frameHandle !== null) return;
    this.frameHandle = this.requestFrame(this.boundFrame);
  }

  frame(timestamp) {
    this.frameHandle = null;
    if (!this.running) return;

    try {
      const current = Number.isFinite(timestamp) ? timestamp : 0;
      const delta = this.lastTimestamp === null
        ? 0
        : Math.max(0, (current - this.lastTimestamp) / 1000);
      this.lastTimestamp = current;

      const timing = this.clock.advance(delta);
      for (let index = 0; index < timing.steps; index += 1) {
        this.update(this.clock.stepSeconds);
      }
      this.render(timing.alpha);
    } catch (error) {
      this.stop();
      if (typeof this.onError === "function") this.onError(error);
      else throw error;
      return;
    }

    this.schedule();
  }
}
