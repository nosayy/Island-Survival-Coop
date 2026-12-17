import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";

function createRendererWithTrace() {
  const calls = [];
  const context = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => calls.push({ name: key, args });
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    }
  });
  const renderer = new Canvas2DRenderer({ getContext: () => context });
  return { renderer, calls };
}

test("wolf renders a long, anatomically layered quadruped silhouette", () => {
  const { renderer, calls } = createRendererWithTrace();
  renderer.drawAiAgent(120, 80, {
    type: "wolf", species: "wolf", animalProfile: "threat",
    state: "patrol", facingIndex: 2
  });

  assert.equal(renderer.lastDrawCount, 1);
  assert.ok(calls.filter(call => call.name === "beginPath").length >= 15,
    "body, coat, limbs, tail and head should be separate visual layers");
  assert.ok(calls.filter(call => call.name === "bezierCurveTo").length >= 3,
    "the tail and body transitions should have organic contours");
  assert.ok(calls.filter(call => call.name === "quadraticCurveTo").length >= 12,
    "jointed legs, muzzle, ears and coat should use controlled anatomy curves");
  assert.ok(calls.some(call => call.name === "rotate"),
    "the wolf should face the selected direction");
  assert.ok(calls.some(call => call.name === "ellipse"),
    "the grounded shadow and eye should remain readable");
});

test("wolf body orientation follows all eight screen-facing directions", () => {
  const angles = [];
  for (let facingIndex = 0; facingIndex < 8; facingIndex++) {
    const { renderer, calls } = createRendererWithTrace();
    renderer.drawAiAgent(0, 0, {
      type: "wolf", species: "wolf", animalProfile: "threat",
      state: "patrol", facingIndex
    });
    const rotation = calls.find(call => call.name === "rotate");
    assert.ok(rotation, `missing body rotation for facing ${facingIndex}`);
    angles.push(rotation.args[0]);
  }
  assert.equal(new Set(angles.map(angle => angle.toFixed(5))).size, 8,
    "each of the eight facing directions should produce a distinct body orientation");
});

test("non-wolf animal rendering remains on the existing placeholder path", () => {
  const { renderer, calls } = createRendererWithTrace();
  renderer.drawAiAgent(40, 30, {
    type: "deer", species: "deer", animalProfile: "shy",
    state: "patrol", facingIndex: 4
  });
  assert.equal(renderer.lastDrawCount, 1);
  assert.ok(calls.some(call => call.name === "arc"),
    "deer should keep its current marker until its own art pass");
  assert.equal(calls.some(call => call.name === "rotate"), false);
});
