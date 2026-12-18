import test from "node:test";
import assert from "node:assert/strict";
import { createIsland } from "../src/world/islandGen.js";
import { createPlayer } from "../src/entities/player.js";
import { drawIslandMap } from "../src/ui/islandMap.js";

function createContext() {
  const calls = { fillRects: 0 };
  return {
    calls,
    canvas: { width: 440, height: 440 },
    clearRect() {},
    fillRect() { calls.fillRects += 1; },
    beginPath() {},
    arc() {},
    stroke() {},
    fill() {},
    setLineDash() {}
  };
}

test("island map hides all terrain until tiles are explored", () => {
  const island = createIsland(1847);
  const player = createPlayer();
  const unknown = createContext();
  drawIslandMap(unknown, island, player, new Set(), false, { exploredTiles: new Set() });
  assert.equal(unknown.calls.fillRects, 1, "only the ocean background should be drawn");

  const partlyKnown = createContext();
  drawIslandMap(partlyKnown, island, player, new Set(), false, { exploredTiles: new Set(["18,18"]) });
  assert.ok(partlyKnown.calls.fillRects > 1, "an explored tile should be drawn");
  assert.ok(partlyKnown.calls.fillRects < island.tiles.length + 2, "unexplored terrain must stay hidden");
});

test("legacy map callers without an exploredTiles set retain the full map", () => {
  const island = createIsland(1847);
  const context = createContext();
  drawIslandMap(context, island, createPlayer(), new Set(), false, {});
  assert.ok(context.calls.fillRects > island.tiles.length);
});
