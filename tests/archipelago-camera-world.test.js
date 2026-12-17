import test from "node:test";
import assert from "node:assert/strict";
import { Camera2D, ChunkGrid, FLOOR_HEIGHT_PX, worldToScreen, screenToWorld } from "../src/archipelago/index.js";

test("camera transforms isometric tile coordinates and screen coordinates reversibly", () => {
  const camera = new Camera2D({ x: 120, y: 430, zoom: 1.5 });
  camera.resize(800, 600);
  for (const point of [{ x: 0, y: 0 }, { x: 25.25, y: 19.75 }, { x: -3.5, y: 44.125 }]) {
    const screen = camera.worldToScreen(point.x, point.y);
    const world = camera.screenToWorld(screen.x, screen.y);
    assert.ok(Math.abs(world.x - point.x) < 1e-10);
    assert.ok(Math.abs(world.y - point.y) < 1e-10);
  }
});

test("camera pan follows screen drag direction and zoom clamps to mobile limits", () => {
  const camera = new Camera2D({ x: 0, y: 0, zoom: 1, minZoom: 0.5, maxZoom: 2 });
  camera.resize(400, 300);
  camera.panScreen(20, -10);
  assert.deepEqual({ x: camera.x, y: camera.y }, { x: -20, y: 10 });
  assert.equal(camera.setZoom(9), 2);
  assert.equal(camera.setZoom(0.1), 0.5);
});

test("zoom around an arbitrary anchor keeps the isometric world point fixed", () => {
  const camera = new Camera2D({ x: 30, y: 370, zoom: 1 });
  camera.resize(600, 400);
  const before = camera.screenToWorld(120, 90);
  camera.setZoom(1.8, 120, 90);
  const after = camera.screenToWorld(120, 90);
  assert.ok(Math.abs(before.x - after.x) < 1e-10);
  assert.ok(Math.abs(before.y - after.y) < 1e-10);
});

test("pinch translation preserves the point under the moving gesture centre", () => {
  const camera = new Camera2D({ x: 50, y: 500, zoom: 0.9 });
  camera.resize(800, 600);
  const start = { x: 310, y: 240 };
  const end = { x: 352, y: 266 };
  const anchor = camera.screenToWorld(start.x, start.y);
  camera.setZoom(1.35, start.x, start.y);
  camera.panScreen(end.x - start.x, end.y - start.y);
  const after = camera.screenToWorld(end.x, end.y);
  assert.ok(Math.abs(anchor.x - after.x) < 1e-10);
  assert.ok(Math.abs(anchor.y - after.y) < 1e-10);
});

test("screenToWorld includes elevation and screenToTile returns the nearest tile", () => {
  const camera = new Camera2D({ x: 0, y: 300, zoom: 1.27 });
  camera.resize(720, 480);
  const screen = camera.worldToScreen(12.2, 8.8, { elevation: 2.5 });
  const world = camera.screenToWorld(screen.x, screen.y, { elevation: 2.5 });
  assert.ok(Math.abs(world.x - 12.2) < 1e-10);
  assert.ok(Math.abs(world.y - 8.8) < 1e-10);
  assert.deepEqual(camera.screenToTile(screen.x, screen.y, { elevation: 2.5 }), { x: 12, y: 9 });
});

test("camera follow uses exponential smoothing and look-ahead", () => {
  const camera = new Camera2D({ x: 0, y: 0, zoom: 1 });
  camera.resize(400, 300);
  const changed = camera.updateFollow({ x: 10, y: 12, velocityX: 1, velocityY: 0 }, 1 / 60);
  assert.equal(changed, true);
  assert.notEqual(camera.x, 0);
  assert.notEqual(camera.y, 0);
});

test("camera reports visible isometric tile bounds", () => {
  const camera = new Camera2D({ x: 0, y: 0, zoom: 2 });
  camera.resize(400, 200);
  const bounds = camera.getVisibleWorldBounds(0);
  assert.ok(bounds.minX < bounds.maxX);
  assert.ok(bounds.minY < bounds.maxY);
});

test("chunk grid handles negative coordinates and stores sparse chunks", () => {
  const grid = new ChunkGrid({ chunkSize: 16 });
  grid.set(-1, 0, { id: "west" });
  grid.set(0, 0, { id: "center" });
  assert.deepEqual(grid.getChunkCoordinates(-0.1, 15.9), { x: -1, y: 0 });
  assert.equal(grid.getAt(-0.1, 15.9).id, "west");
  assert.equal(grid.size, 2);
});

test("chunk grid returns only populated visible chunks in stable row order", () => {
  const grid = new ChunkGrid({ chunkSize: 10 });
  grid.set(0, 0, "a");
  grid.set(1, 0, "b");
  grid.set(0, 1, "c");
  grid.set(5, 5, "far");
  const visible = grid.getVisible({ minX: 0, minY: 0, maxX: 19, maxY: 19 });
  assert.deepEqual(visible.map(chunk => chunk.value), ["a", "b", "c"]);
});

test("chunk grid supports padding, deletion and clear", () => {
  const grid = new ChunkGrid({ chunkSize: 8 });
  grid.set(-1, -1, "near");
  grid.set(1, 1, "inside");
  assert.deepEqual(grid.getVisible({ minX: 0, minY: 0, maxX: 7, maxY: 7 }, 1).map(chunk => chunk.value), ["near", "inside"]);
  assert.equal(grid.delete(-1, -1), true);
  grid.clear();
  assert.equal(grid.size, 0);
});

test("camera Into methods reuse caller-owned output objects",()=>{
 const c=new Camera2D({x:30,y:410,zoom:1.35});c.resize(800,600);
 const out={x:0,y:0};const returned=c.worldToScreenInto(out,12.25,8.75,1.2);
 assert.equal(returned,out);const back={x:0,y:0};c.screenToWorldInto(back,out.x,out.y,1.2);
 assert.ok(Math.abs(back.x-12.25)<1e-10);assert.ok(Math.abs(back.y-8.75)<1e-10);
 const bounds={};assert.equal(c.getVisibleWorldBoundsInto(bounds,1),bounds);assert.ok(bounds.minX<bounds.maxX&&bounds.minY<bounds.maxY)
});

test("world projection supports fixed floor heights and continuous stair WZ",()=>{
 const base=worldToScreen(4,7);
 const upper=worldToScreen(4,7,{floorLevel:1});
 assert.equal(base.y-upper.y,FLOOR_HEIGHT_PX);
 const half=worldToScreen(4,7,FLOOR_HEIGHT_PX*.5);
 assert.equal(base.y-half.y,FLOOR_HEIGHT_PX*.5);
 const back=screenToWorld(half.x,half.y,{wz:FLOOR_HEIGHT_PX*.5});
 assert.ok(Math.abs(back.x-4)<1e-10&&Math.abs(back.y-7)<1e-10);
 const camera=new Camera2D({x:0,y:0,zoom:1});camera.resize(400,300);
 const cameraGround=camera.worldToScreen(4,7),cameraUpper=camera.worldToScreen(4,7,FLOOR_HEIGHT_PX);
 assert.equal(cameraGround.y-cameraUpper.y,FLOOR_HEIGHT_PX);
 const inverse=camera.screenToWorld(cameraUpper.x,cameraUpper.y,FLOOR_HEIGHT_PX);
 assert.ok(Math.abs(inverse.x-4)<1e-10&&Math.abs(inverse.y-7)<1e-10);
});

test("chunk visibility can reuse a caller-owned buffer without changing result order",()=>{
 const grid=new ChunkGrid({chunkSize:8});
 grid.set(0,0,"a");grid.set(1,0,"b");grid.set(0,1,"c");
 const buffer=[{stale:true}],returned=grid.getVisibleInto(buffer,{minX:0,minY:0,maxX:15,maxY:15});
 assert.equal(returned,buffer);
 assert.deepEqual(buffer.map(chunk=>chunk.value),["a","b","c"]);
});
