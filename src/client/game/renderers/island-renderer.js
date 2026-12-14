import Phaser from "phaser";
import {} from "../../../shared/world/island";
import { createStarterIslandDecorations } from "../../../shared/world/island-decoration";
import { worldToIsometric } from "../../../shared/math";
import { STARTER_WORKBENCH } from "../../../shared/player/crafting";
import {
  createRenderLayout,
  getDecorationDrawOrder,
  projectDecorationAnchor,
} from "../../../shared/world/island-decoration-layout";
import { getIslandDrawOrder } from "./island-render-order";
const TERRAIN_COLORS = {
  water: [0x123d49, 0x164653, 0x194b57],
  sand: [0xcab985, 0xd4c394, 0xc3b17d],
  jungle: [0x36734e, 0x3e8056, 0x326b49],
  rock: [0x697b73, 0x75877e, 0x61736b],
};
const TERRAIN_SIDE_COLORS = {
  water: 0x0d303a,
  sand: 0x98865d,
  jungle: 0x28583e,
  rock: 0x43554d,
};
function getTerrainColor(cell) {
  const colors = TERRAIN_COLORS[cell.terrain];
  const variant = (cell.x * 17 + cell.y * 31) % colors.length;
  return colors[variant] ?? colors[0] ?? 0xffffff;
}
function createDiamondPoints(centerX, centerY, halfWidth, halfHeight) {
  return [
    new Phaser.Math.Vector2(centerX, centerY - halfHeight),
    new Phaser.Math.Vector2(centerX + halfWidth, centerY),
    new Phaser.Math.Vector2(centerX, centerY + halfHeight),
    new Phaser.Math.Vector2(centerX - halfWidth, centerY),
  ];
}
function getWorldDrawOrder(cells, decorations) {
  const items = [
    ...cells.map((cell) => ({
      kind: "cell",
      x: cell.x,
      y: cell.y,
      cell,
    })),
    ...decorations.map((decoration) => ({
      kind: "decoration",
      x: decoration.x,
      y: decoration.y,
      decoration,
    })),
  ];
  return items.sort((first, second) => {
    const depth = first.x + first.y - (second.x + second.y);
    if (depth !== 0) return depth;
    const horizontal = first.x - second.x;
    if (horizontal !== 0) return horizontal;
    if (first.kind !== second.kind) {
      return first.kind === "cell" ? -1 : 1;
    }
    if (first.kind === "decoration" && second.kind === "decoration") {
      return first.decoration.id.localeCompare(second.decoration.id);
    }
    return 0;
  });
}
export class IslandRenderer {
  scene;
  graphics;
  constructor(scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setDepth(0);
    this.collectableGraphics = new Map();
    this.layout = null;
  }
  render(island, viewportWidth, viewportHeight, cameraOffset = { x: 0, y: 0 }, collectables = []) {
    this.graphics.clear();
    const layout = createRenderLayout(island, viewportWidth, viewportHeight);
    this.graphics.setScale?.(layout.zoom);
    this.graphics.setPosition(cameraOffset.x, cameraOffset.y);
    const visibleCollectables = collectables.filter((entry) => !entry.collected);
    const visibleIds = new Set(visibleCollectables.map((entry) => entry.id));
    for (const [id, entry] of this.collectableGraphics) {
      if (!visibleIds.has(id)) {
        entry.graphics.destroy();
        this.collectableGraphics.delete(id);
      }
    }
    this.layout = layout;
    const orderedCells = getIslandDrawOrder(island);
    const decorations = getDecorationDrawOrder(createStarterIslandDecorations(island));
    const cellsByPosition = new Map(island.cells.map((cell) => [`${cell.x},${cell.y}`, cell]));
    for (const item of getWorldDrawOrder(orderedCells, decorations)) {
      if (item.kind === "cell") {
        this.drawCell(item.cell, cellsByPosition, layout);
      } else {
        this.drawDecoration(item.decoration, layout);
      }
    }
    this.scene.game.canvas.dataset.islandId = island.id;
    this.scene.game.canvas.dataset.worldTiles = String(orderedCells.length);
    this.drawWorkbench(layout);
    this.scene.game.canvas.dataset.worldDecorations = String(decorations.length);
    for (const collectable of visibleCollectables) {
      const projected = worldToIsometric(collectable.position, layout.dimensions);
      const cell = cellsByPosition.get(`${collectable.position.x},${collectable.position.y}`);
      const anchor = {
        x: projected.x + layout.offsetX,
        y: projected.y + layout.offsetY - (cell?.elevation ?? 0) * layout.elevationStep,
      };
      let entry = this.collectableGraphics.get(collectable.id);
      if (!entry) {
        entry = { graphics: this.scene.add.graphics(), anchor };
        this.collectableGraphics.set(collectable.id, entry);
      }
      entry.anchor = anchor;
      this.drawCollectable(entry.graphics, collectable, anchor, layout, cameraOffset);
    }
    this.scene.game.canvas.dataset.worldCollectables = String(visibleCollectables.length);
  }
  setCameraOffset(cameraOffset) {
    this.graphics.setPosition(cameraOffset.x, cameraOffset.y);
    for (const entry of this.collectableGraphics.values()) {
      const zoom = this.layout?.zoom ?? 1;
      entry.graphics.setScale?.(zoom);
      entry.graphics.setPosition(
        entry.anchor.x * zoom + cameraOffset.x,
        entry.anchor.y * zoom + cameraOffset.y,
      );
    }
  }
  destroy() {
    this.graphics.destroy();
    for (const entry of this.collectableGraphics.values()) entry.graphics.destroy();
    this.collectableGraphics.clear();
  }
  drawWorkbench(layout) {
    const cell = this.scene.game.canvas.dataset.islandId ? STARTER_WORKBENCH.position : null;
    if (!cell) return;
    const projected = worldToIsometric(cell, layout.dimensions);
    const anchor = {
      x: projected.x + layout.offsetX,
      y: projected.y + layout.offsetY - layout.elevationStep,
    };
    const scale = layout.dimensions.tileHeight / 16;
    this.graphics.fillStyle(0x102b20, 0.3);
    this.graphics.fillEllipse(anchor.x, anchor.y - 1 * scale, 34 * scale, 10 * scale);
    this.graphics.fillStyle(0x4a3020, 1);
    this.graphics.fillRect(anchor.x - 12 * scale, anchor.y - 12 * scale, 4 * scale, 13 * scale);
    this.graphics.fillRect(anchor.x + 8 * scale, anchor.y - 12 * scale, 4 * scale, 13 * scale);
    this.graphics.fillStyle(0x805536, 1);
    this.graphics.fillRoundedRect(
      anchor.x - 17 * scale,
      anchor.y - 17 * scale,
      34 * scale,
      7 * scale,
      2 * scale,
    );
    this.graphics.fillStyle(0xb17b4d, 1);
    this.graphics.fillRect(anchor.x - 14 * scale, anchor.y - 16 * scale, 28 * scale, 2 * scale);
    this.graphics.fillStyle(0x3e291d, 1);
    this.graphics.fillRect(anchor.x - 3 * scale, anchor.y - 24 * scale, 6 * scale, 5 * scale);
    this.scene.game.canvas.dataset.craftingStation = STARTER_WORKBENCH.id;
  }
  drawCollectable(graphics, collectable, anchor, layout, cameraOffset) {
    // Keep dropped resources readable, but slightly smaller than the previous mobile pass.
    const scale = Math.max(0.72, (layout.dimensions.tileHeight / 16) * 0.72);
    graphics.clear();
    graphics.setScale?.(layout.zoom);
    graphics.setPosition(
      anchor.x * layout.zoom + cameraOffset.x,
      anchor.y * layout.zoom + cameraOffset.y,
    );
    graphics.setDepth(anchor.y * layout.zoom + cameraOffset.y + 2);
    graphics.fillStyle(0x102b20, 0.3);
    graphics.fillEllipse(0, -2 * scale, 30 * scale, 10 * scale);
    graphics.fillStyle(0xd8ad68, 0.18);
    graphics.fillCircle(0, -8 * scale, 13 * scale);
    graphics.fillStyle(0x513521, 1);
    graphics.fillRoundedRect(-13 * scale, -10 * scale, 25 * scale, 7 * scale, 2 * scale);
    graphics.fillStyle(0x9a7046, 1);
    graphics.fillRoundedRect(-10 * scale, -14 * scale, 21 * scale, 6 * scale, 2 * scale);
    graphics.fillStyle(0xc99b62, 1);
    graphics.fillRoundedRect(-9 * scale, -14 * scale, 17 * scale, 2 * scale, 1 * scale);
    graphics.fillStyle(0xe0b978, 1);
    graphics.fillCircle(9 * scale, -11 * scale, 2 * scale);
  }
  drawDecoration(decoration, layout) {
    const anchor = projectDecorationAnchor(decoration, layout);
    const scale = layout.dimensions.tileHeight / 16;
    this.graphics.fillStyle(0x102b20, 0.22);
    this.graphics.fillEllipse(anchor.x, anchor.y - 2 * scale, 18 * scale, 7 * scale);
    if (decoration.kind === "palm") {
      this.graphics.fillStyle(0x795438, 1);
      this.graphics.fillRoundedRect(
        anchor.x - 2 * scale,
        anchor.y - 27 * scale,
        4 * scale,
        27 * scale,
        2 * scale,
      );
      this.graphics.fillStyle(0x2d7048, 1);
      this.graphics.fillEllipse(anchor.x, anchor.y - 31 * scale, 25 * scale, 12 * scale);
      this.graphics.fillStyle(0x438b55, 1);
      this.graphics.fillEllipse(anchor.x - 7 * scale, anchor.y - 35 * scale, 17 * scale, 8 * scale);
      this.graphics.fillEllipse(anchor.x + 8 * scale, anchor.y - 34 * scale, 16 * scale, 8 * scale);
      this.graphics.fillEllipse(anchor.x, anchor.y - 40 * scale, 13 * scale, 8 * scale);
    } else if (decoration.kind === "boulder") {
      this.graphics.fillStyle(0x465b54, 1);
      this.graphics.fillEllipse(anchor.x, anchor.y - 8 * scale, 19 * scale, 14 * scale);
      this.graphics.fillStyle(0x819087, 1);
      this.graphics.fillEllipse(anchor.x - 3 * scale, anchor.y - 12 * scale, 10 * scale, 6 * scale);
    } else {
      this.graphics.fillStyle(0x286b45, 1);
      this.graphics.fillEllipse(anchor.x, anchor.y - 7 * scale, 17 * scale, 8 * scale);
      this.graphics.fillStyle(0x4c9859, 1);
      this.graphics.fillEllipse(anchor.x - 5 * scale, anchor.y - 10 * scale, 9 * scale, 6 * scale);
      this.graphics.fillEllipse(anchor.x + 5 * scale, anchor.y - 11 * scale, 9 * scale, 6 * scale);
    }
  }
  drawCell(cell, cellsByPosition, layout) {
    const projected = worldToIsometric({ x: cell.x, y: cell.y }, layout.dimensions);
    const centerX = projected.x + layout.offsetX;
    const baseCenterY = projected.y + layout.offsetY;
    const elevationOffset = cell.elevation * layout.elevationStep;
    const centerY = baseCenterY - elevationOffset;
    const halfWidth = layout.dimensions.tileWidth / 2;
    const halfHeight = layout.dimensions.tileHeight / 2;
    const points = createDiamondPoints(centerX, centerY, halfWidth, halfHeight);
    if (cell.elevation > 0) {
      this.drawVisibleSides(cell, cellsByPosition, points, elevationOffset);
    }
    this.graphics.fillStyle(getTerrainColor(cell), 1);
    this.graphics.fillPoints(points, true, true);
  }
  drawVisibleSides(cell, cellsByPosition, points, drop) {
    const right = points[1];
    const bottom = points[2];
    const left = points[3];
    if (!right || !bottom || !left) {
      return;
    }
    const positiveXNeighbor = cellsByPosition.get(`${cell.x + 1},${cell.y}`);
    if (!positiveXNeighbor || positiveXNeighbor.elevation < cell.elevation) {
      this.graphics.fillStyle(TERRAIN_SIDE_COLORS[cell.terrain], 1);
      this.graphics.fillPoints(
        [
          right,
          bottom,
          new Phaser.Math.Vector2(bottom.x, bottom.y + drop),
          new Phaser.Math.Vector2(right.x, right.y + drop),
        ],
        true,
        true,
      );
    }
    const positiveYNeighbor = cellsByPosition.get(`${cell.x},${cell.y + 1}`);
    if (!positiveYNeighbor || positiveYNeighbor.elevation < cell.elevation) {
      this.graphics.fillStyle(TERRAIN_SIDE_COLORS[cell.terrain], 1);
      this.graphics.fillPoints(
        [
          bottom,
          left,
          new Phaser.Math.Vector2(left.x, left.y + drop),
          new Phaser.Math.Vector2(bottom.x, bottom.y + drop),
        ],
        true,
        true,
      );
    }
  }
}
