/**
 * Accumulates real frame time into bounded fixed simulation steps.
 * The caller owns the update loop; this class only reports how many steps to run.
 */
export class FixedStepClock {
  constructor({
    stepSeconds = 1 / 60,
    maxFrameSeconds = 0.25,
    maxStepsPerFrame = 5
  } = {}) {
    if (!Number.isFinite(stepSeconds) || stepSeconds <= 0) {
      throw new RangeError("stepSeconds must be a positive finite number");
    }
    if (!Number.isFinite(maxFrameSeconds) || maxFrameSeconds < stepSeconds) {
      throw new RangeError("maxFrameSeconds must be finite and at least one step");
    }
    if (!Number.isInteger(maxStepsPerFrame) || maxStepsPerFrame < 1) {
      throw new RangeError("maxStepsPerFrame must be a positive integer");
    }

    this.stepSeconds = stepSeconds;
    this.maxFrameSeconds = maxFrameSeconds;
    this.maxStepsPerFrame = maxStepsPerFrame;
    this.accumulator = 0;
  }

  advance(frameDeltaSeconds) {
    const rawDelta = Number.isFinite(frameDeltaSeconds)
      ? Math.max(0, frameDeltaSeconds)
      : 0;
    const acceptedDelta = Math.min(rawDelta, this.maxFrameSeconds);
    let droppedSeconds = rawDelta - acceptedDelta;

    this.accumulator += acceptedDelta;
    let steps = 0;
    const epsilon = this.stepSeconds * 1e-9;

    while (this.accumulator + epsilon >= this.stepSeconds &&
           steps < this.maxStepsPerFrame) {
      this.accumulator = Math.max(0, this.accumulator - this.stepSeconds);
      steps += 1;
    }

    if (this.accumulator + epsilon >= this.stepSeconds) {
      const retained = this.accumulator % this.stepSeconds;
      droppedSeconds += this.accumulator - retained;
      this.accumulator = retained;
    }

    return {
      steps,
      alpha: Math.min(1, this.accumulator / this.stepSeconds),
      droppedSeconds
    };
  }

  reset() {
    this.accumulator = 0;
  }
}
