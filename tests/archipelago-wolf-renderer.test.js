import test from "node:test";
import assert from "node:assert/strict";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";
import { AssetPipeline } from "../src/archipelago/engine/AssetPipeline.js";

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

test("wolf SVG asset renders through AssetPipeline in all eight isometric directions", () => {
  const { renderer, calls } = createRendererWithTrace();
  const pipeline = new AssetPipeline();
  pipeline.registerSprite("wolf", { width: 180, height: 128 }, {
    width: 180, height: 128, anchorX: 0.5, anchorY: 0.84
  });
  renderer.setAssetPipeline(pipeline);

  const angles = [];
  for (let facingIndex = 0; facingIndex < 8; facingIndex++) {
    calls.length = 0;
    renderer.lastDrawCount = 0;
    renderer.drawAiAgent(120, 80, {
      type: "wolf", species: "wolf", animalProfile: "threat",
      state: "patrol", facingIndex
    });
    const rotation = calls.find(call => call.name === "rotate");
    assert.ok(rotation, `missing SVG rotation for facing ${facingIndex}`);
    assert.ok(calls.some(call => call.name === "drawImage"),
      `missing SVG drawImage call for facing ${facingIndex}`);
    assert.equal(renderer.lastDrawCount, 1);
    angles.push(rotation.args[0]);
  }

  assert.equal(new Set(angles.map(angle => angle.toFixed(5))).size, 8,
    "all eight world directions must map to distinct isometric screen angles");
  assert.ok(Math.abs(angles[0] - (-Math.atan2(12, 24))) < 1e-8,
    "north-facing wolf should point along the north-east screen projection");
  assert.ok(Math.abs(angles[4] - Math.atan2(12, -24)) < 1e-8,
    "south-facing wolf should point along the south-west screen projection");
});

test("wolf renders a long, anatomically layered quadruped silhouette", () => {
  const { renderer, calls } = createRendererWithTrace();
  renderer.drawAiAgent(120, 80, {
    type: "wolf", species: "wolf", animalProfile: "threat",
    state: "patrol", facingIndex: 2
  });

  assert.equal(renderer.lastDrawCount, 1);
  assert.ok(calls.filter(call => call.name === "beginPath").length >= 15,
    "body, coat, limbs, tail and head should be separate visual layers");
  assert.ok(calls.filter(call => call.name === "bezierCurveTo").length >= 2,
    "the tail silhouette should use organic contours");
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
