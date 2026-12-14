import Phaser from "phaser";
import {} from "../../../shared/world/island";
import { createStarterIslandDecorations } from "../../../shared/world/island-decoration";
import { worldToIsometric } from "../../../shared/math";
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
    this.collectableGraphics = scene.add.graphics();
    this.collectableAnchor = null;
  }
  render(island, viewportWidth, viewportHeight, cameraOffset = { x: 0, y: 0 }, collectables = []) {
    this.graphics.clear();
    this.graphics.setPosition(cameraOffset.x, cameraOffset.y);
    this.collectableGraphics.clear();
    this.collectableAnchor = null;
    const layout = createRenderLayout(island, viewportWidth, viewportHeight);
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
    this.scene.game.canvas.dataset.worldDecorations = String(decorations.length);
    const visibleCollectables = collectables.filter((entry) => !entry.collected);
    const firstCollectable = visibleCollectables[0];
    if (firstCollectable) {
      const projected = worldToIsometric(firstCollectable.position, layout.dimensions);
      const cell = cellsByPosition.get(
        `${firstCollectable.position.x},${firstCollectable.position.y}`,
      );
      const anchor = {
        x: projected.x + layout.offsetX,
        y: projected.y + layout.offsetY - (cell?.elevation ?? 0) * layout.elevationStep,
      };
      this.collectableAnchor = anchor;
      this.drawCollectable(firstCollectable, anchor, layout, cameraOffset);
    }
    this.scene.game.canvas.dataset.worldCollectables = String(visibleCollectables.length);
  }
  setCameraOffset(cameraOffset) {
    this.graphics.setPosition(cameraOffset.x, cameraOffset.y);
    if (this.collectableAnchor) {
      this.collectableGraphics.setPosition(
        this.collectableAnchor.x + cameraOffset.x,
        this.collectableAnchor.y + cameraOffset.y,
      );
    }
  }
  destroy() {
    this.graphics.destroy();
    this.collectableGraphics.destroy();
  }
  drawCollectable(collectable, anchor, layout, cameraOffset) {
    const scale = layout.dimensions.tileHeight / 16;
    this.collectableGraphics.setPosition(anchor.x + cameraOffset.x, anchor.y + cameraOffset.y);
    this.collectableGraphics.setDepth(anchor.y + 1);
    this.collectableGraphics.fillStyle(0x102b20, 0.25);
    this.collectableGraphics.fillEllipse(0, -1 * scale, 16 * scale, 5 * scale);
    this.collectableGraphics.fillStyle(0x65452e, 1);
    this.collectableGraphics.fillRoundedRect(
      -7 * scale,
      -5 * scale,
      13 * scale,
      3 * scale,
      1.5 * scale,
    );
    this.collectableGraphics.fillStyle(0x9a7046, 1);
    this.collectableGraphics.fillRoundedRect(
      -5 * scale,
      -7 * scale,
      12 * scale,
      3 * scale,
      1.5 * scale,
    );
    this.collectableGraphics.fillStyle(0xc39a65, 1);
    this.collectableGraphics.fillCircle(6 * scale, -5.5 * scale, 1.2 * scale);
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
