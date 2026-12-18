import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../engine-lab.html", import.meta.url), "utf8");
const lab = await readFile(new URL("../src/archipelago/lab.js", import.meta.url), "utf8");

const scenarios = [
  ["test-hide-bush", "prepareBushHidingScenario"],
  ["test-player-tracks", "preparePlayerTrackScenario"],
  ["test-rock-decoy", "prepareRockDecoyScenario"],
  ["test-rain-tracks", "prepareRainTracksScenario"],
  ["test-fog-vision", "prepareFogVisionScenario"],
  ["test-terrain-wear", "prepareTerrainWearScenario"]
];

test("prepared Engine Lab scenarios are visible in the Situácie panel", () => {
  assert.match(html, /data-tab="tests">Situácie<\/button>/);
  for (const [id] of scenarios) {
    assert.match(html, new RegExp(`<button id="${id}"[^>]*hidden>`),
      `missing prepared scenario button: ${id}`);
    assert.match(html, new RegExp(`"${id}"`),
      `scenario button is not included in the panel tab group: ${id}`);
  }
});

test("every prepared scenario button is wired to its scenario setup function", () => {
  for (const [id, handler] of scenarios) {
    assert.match(lab, new RegExp(`function ${handler}\\(`),
      `missing scenario setup function: ${handler}`);
    assert.match(lab, new RegExp(`\\["${id}",${handler}\\]`),
      `scenario button has no click handler: ${id}`);
  }
});
