import test from "node:test";
import assert from "node:assert/strict";
import { createThreeStoreyVilla } from "../src/archipelago/world/building/MultiFloorBuilding.js";
import { BuildingFloorCache } from "../src/archipelago/render/BuildingFloorCache.js";
import { Canvas2DRenderer } from "../src/archipelago/render/Canvas2DRenderer.js";

function createSpyContext(initial = {}) {
  const ops = [];
  const state = {
    globalAlpha: 1,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    ...initial
  };
  const stack = [];
  const proxy = new Proxy(state, {
    get(target, key) {
      if (key === "ops") return ops;
      if (key in target) return target[key];
      if (key === "save") return () => { stack.push({ ...target }); ops.push(["save"]); };
      if (key === "restore") return () => { Object.assign(target, stack.pop() ?? {}); ops.push(["restore"]); };
      if (key === "fill") return () => ops.push(["fill", target.fillStyle, target.globalAlpha]);
      if (key === "stroke") return () => ops.push(["stroke", target.strokeStyle, target.globalAlpha]);
      if (key === "moveTo") return (x, y) => ops.push(["moveTo", x, y]);
      if (key === "lineTo") return (x, y) => ops.push(["lineTo", x, y]);
      return (...args) => ops.push([String(key), ...args]);
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    }
  });
  return proxy;
}

test("BuildingFloorCache builds planked living floors, utility flagstones, living room rug, and upper-floor slab edges", () => {
  const building = createThreeStoreyVilla({ x: 10, y: 10 });
  const surfaceOps = new Map();
  const cache = new BuildingFloorCache(building, {
    canvasFactory: (width, height) => {
      const ctx = createSpyContext();
      const canvas = { width, height, getContext: () => ctx };
      surfaceOps.set(canvas, ctx.ops);
      return canvas;
    }
  });

  const groundRoomEntries = [...cache.entries.values()].filter((e) => e.floorLevel === 0);
  const groundFills = groundRoomEntries.flatMap((e) =>
    surfaceOps.get(e.canvas).filter((op) => op[0] === "fill").map((op) => op[1])
  );
  // Hardwood plank colors + storage flagstones + living room rug colors.
  assert.ok(groundFills.includes("#82684b"), "Ground living floor renders wood plank tones");
  assert.ok(groundFills.includes("#7b7d75") || groundFills.includes("#74766e"), "Storage room renders concrete/stone tiles");
  assert.ok(groundFills.includes("#734237"), "Living room includes woven area rug");

  const floor1Entries = [...cache.entries.values()].filter((e) => e.floorLevel === 1);
  const floor1Fills = floor1Entries.flatMap((e) =>
    surfaceOps.get(e.canvas).filter((op) => op[0] === "fill").map((op) => op[1])
  );
  assert.ok(floor1Fills.includes("#5a4634") || floor1Fills.includes("#483728"), "Upper floors render exposed 3D slab edge fascia");
});

test("drawRoomWall distinguishes interior wainscot plaster from exterior clapboard siding and renders 3D cutaway cap", () => {
  const interiorCtx = createSpyContext();
  const exteriorCtx = createSpyContext();
  const cutawayCtx = createSpyContext();

  const interiorRenderer = new Canvas2DRenderer({ getContext: () => interiorCtx });
  interiorRenderer.drawRoomWall(200, 200, "north", 1, true, false, null, false);
  const interiorFills = interiorCtx.ops.filter((op) => op[0] === "fill").map((op) => op[1]);
  assert.ok(interiorFills.includes("#aba08a"), "Interior wall renders warm plaster upper face");
  assert.ok(interiorFills.includes("#624632"), "Interior wall renders timber wainscot lower dado");

  const exteriorRenderer = new Canvas2DRenderer({ getContext: () => exteriorCtx });
  exteriorRenderer.drawRoomWall(200, 200, "south", 1, false, false, null, true);
  const exteriorStrokes = exteriorCtx.ops.filter((op) => op[0] === "stroke").map((op) => op[1]);
  assert.ok(exteriorStrokes.includes("rgba(229,199,157,.12)"), "Exterior wall retains vertical joints");

  const cutawayRenderer = new Canvas2DRenderer({ getContext: () => cutawayCtx });
  cutawayRenderer.drawRoomWall(200, 200, "south", 1, false, true, null, false);
  const cutawayFills = cutawayCtx.ops.filter((op) => op[0] === "fill").map((op) => op[1]);
  assert.ok(cutawayFills.includes("#c9a87d"), "Cutaway wall renders 3D architectural cross-section top cap");
});

test("drawRoomDoor fills surrounding wall segments without gaps, supports cutaway openings, and swings open leaves", () => {
  const closedCtx = createSpyContext();
  const openCtx = createSpyContext();
  const cutawayCtx = createSpyContext();

  const closedRenderer = new Canvas2DRenderer({ getContext: () => closedCtx });
  closedRenderer.drawRoomDoor(200, 200, "south", false, false, false);
  const closedFills = closedCtx.ops.filter((op) => op[0] === "fill").map((op) => op[1]);
  // Full wall flanks + wainscot + closed door panels + brass handle.
  assert.ok(closedFills.includes("#c4b9a2"), "Doorway fills surrounding plaster wall flanks and header");
  assert.ok(closedFills.includes("#73533b"), "Doorway flanks match interior wainscot paneling");
  assert.ok(closedFills.includes("#8c5c37"), "Closed door renders paneled door leaf");
  assert.equal(closedCtx.ops.some((op) => op[0] === "fillRect"), false, "Door lintel must use isometric polygon instead of axis-aligned fillRect");

  const openRenderer = new Canvas2DRenderer({ getContext: () => openCtx });
  openRenderer.drawRoomDoor(200, 200, "south", true, false, false);
  const openFills = openCtx.ops.filter((op) => op[0] === "fill").map((op) => op[1]);
  assert.ok(openFills.includes("#865937"), "Open door renders inward-swung isometric door leaf");

  const cutawayRenderer = new Canvas2DRenderer({ getContext: () => cutawayCtx });
  cutawayRenderer.drawRoomDoor(200, 200, "south", false, true, false);
  const cutawayFills = cutawayCtx.ops.filter((op) => op[0] === "fill").map((op) => op[1]);
  assert.ok(cutawayFills.includes("#c9a87d"), "Cutaway door renders sliced wall stubs flanking the doorway");
});

test("drawRoomStairs and drawRoomRailing render full architectural structure across all cardinal directions", () => {
  for (const direction of ["N", "E", "S", "W"]) {
    const ctx = createSpyContext();
    const renderer = new Canvas2DRenderer({ getContext: () => ctx });
    renderer.drawRoomStairs(200, 200, direction, "up", 2);
    const fills = ctx.ops.filter((op) => op[0] === "fill").map((op) => op[1]);
    assert.ok(fills.includes("#35261c"), `Stairs ${direction} render closed under-stair carriage`);
    assert.ok(fills.includes("#b89162"), `Stairs ${direction} render wood treads`);
    assert.equal(renderer.lastDrawCount, 1);
  }

  const railCtx = createSpyContext();
  const railRenderer = new Canvas2DRenderer({ getContext: () => railCtx });
  railRenderer.drawRoomRailing(150, 150, "east", false);
  assert.ok(railCtx.ops.filter((op) => op[0] === "stroke").length >= 8, "Balustrade renders curb, posts, mid-rail, and top rail");
});
