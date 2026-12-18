import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../engine-lab.html", import.meta.url), "utf8");
const lab = await readFile(new URL("../src/archipelago/lab.js", import.meta.url), "utf8");

const scenarios = [
  ["test-deer-alert", "prepareDeerAlertScenario"],
  ["test-herd-signal", "prepareHerdSignalScenario"],
  ["test-wolf-prey", "prepareWolfPreyPriorityScenario"]
];
const retiredScenarios = [
  "test-hide-bush","test-player-tracks","test-rock-decoy",
  "test-rain-tracks","test-fog-vision","test-terrain-wear"
];

test("prepared Engine Lab scenarios are visible in the Situácie panel", () => {
  assert.match(html, /data-tab="tests">Situácie<\/button>/);
  const testsTabGroup = html.match(/tests:\[([^\]]+)\]/)?.[1] ?? "";
  for (const [id] of scenarios) assert.ok(testsTabGroup.includes(`"${id}"`), `scenario is missing from Situácie tab: ${id}`);
  assert.doesNotMatch(testsTabGroup, /test-hide-bush|test-terrain-wear/);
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


test("completed Android scenario buttons are replaced, not left in the active panel", () => {
  for (const id of retiredScenarios) {
    assert.doesNotMatch(html, new RegExp('id="' + id + '"'), 'completed scenario button remains: ' + id);
    assert.doesNotMatch(lab, new RegExp('"' + id + '"'), 'completed scenario handler remains: ' + id);
  }
});

test("animal scenarios use the shared AI-facing conversion and real animal spawn helpers", () => {
  assert.match(lab, /function spawnPreparedDeer\(/);
  assert.match(lab, /function facePreparedAnimal\(/);
  assert.match(lab, /getFacingIndexFromWorldVector/);
  assert.match(lab, /animalTestMode="STÁDO · ZDIEĽANIE HROZBY"/);
});


test("herd scenario only enforces wolf-to-leader sight and deer-to-deer group distance", () => {
  const start = lab.indexOf("function prepareHerdSignalScenario()");
  const end = lab.indexOf("function prepareWolfPreyPriorityScenario()", start);
  assert.ok(start >= 0 && end > start, "herd scenario function must exist");
  const setup = lab.slice(start, end);
  assert.match(setup, /visionRange:0/, "the follower must be unable to see the wolf directly");
  assert.match(setup, /wolfToLead>7/, "the lead deer must remain within the wolf's sight range");
  assert.match(setup, /herdDistance>7\.5/, "the follower must remain within herd-sharing range");
  assert.doesNotMatch(setup, /wolfToHerd|wolf.*herdDeer.*<\s*8/, "do not reject a valid herd because the wolf is near the follower; its vision is disabled");
});
