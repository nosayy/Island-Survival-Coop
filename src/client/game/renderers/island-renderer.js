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
  // Adjacent cells share one material color so the terrain reads as a continuous landform.
  return TERRAIN_COLORS[cell.terrain]?.[1] ?? 0xffffff;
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
  render(
    island,
    viewportWidth,
    viewportHeight,
    cameraOffset = { x: 0, y: 0 },
    collectables = [],
    placedObjects = [],
  ) {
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
    for (const object of placedObjects) this.drawShelter(object, layout);
    this.scene.game.canvas.dataset.worldBuildables = String(placedObjects.length);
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
    const projected = worldToIsometric(STARTER_WORKBENCH.position, layout.dimensions);
    const anchor = {
      x: projected.x + layout.offsetX,
      y: projected.y + layout.offsetY - layout.elevationStep,
    };
    const s = layout.dimensions.tileHeight / 16;
    const g = this.graphics;
    g.fillStyle(0x10251c, 0.34);
    g.fillEllipse(anchor.x, anchor.y - 1 * s, 39 * s, 12 * s);
    // Four sturdy legs, with visible front and side faces.
    for (const dx of [-12, 9]) {
      g.fillStyle(0x49311f, 1);
      g.fillPoints(
        [
          new Phaser.Math.Vector2(anchor.x + dx * s, anchor.y - 14 * s),
          new Phaser.Math.Vector2(anchor.x + (dx + 3) * s, anchor.y - 14 * s),
          new Phaser.Math.Vector2(anchor.x + (dx + 3) * s, anchor.y + 1 * s),
          new Phaser.Math.Vector2(anchor.x + dx * s, anchor.y - 1 * s),
        ],
        true,
        true,
      );
      g.fillStyle(0x9b7044, 0.9);
      g.fillRect(anchor.x + (dx + 0.5) * s, anchor.y - 12 * s, 1 * s, 10 * s);
    }
    g.fillStyle(0x4d3322, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(anchor.x - 19 * s, anchor.y - 19 * s),
        new Phaser.Math.Vector2(anchor.x + 12 * s, anchor.y - 19 * s),
        new Phaser.Math.Vector2(anchor.x + 19 * s, anchor.y - 14 * s),
        new Phaser.Math.Vector2(anchor.x - 12 * s, anchor.y - 14 * s),
      ],
      true,
      true,
    );
    g.fillStyle(0xb27b49, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(anchor.x - 19 * s, anchor.y - 19 * s),
        new Phaser.Math.Vector2(anchor.x + 12 * s, anchor.y - 19 * s),
        new Phaser.Math.Vector2(anchor.x + 19 * s, anchor.y - 23 * s),
        new Phaser.Math.Vector2(anchor.x - 12 * s, anchor.y - 23 * s),
      ],
      true,
      true,
    );
    g.fillStyle(0xd2a36a, 1);
    g.fillRect(anchor.x - 13 * s, anchor.y - 22 * s, 23 * s, 1.2 * s);
    // A small mallet and a couple of timber pieces make the station readable.
    g.fillStyle(0x6a472b, 1);
    g.fillRoundedRect(anchor.x - 5 * s, anchor.y - 30 * s, 2 * s, 8 * s, 1 * s);
    g.fillStyle(0x9a7046, 1);
    g.fillRoundedRect(anchor.x - 8 * s, anchor.y - 31 * s, 8 * s, 3 * s, 1 * s);
    g.fillStyle(0xd1ad76, 1);
    g.fillRoundedRect(anchor.x + 5 * s, anchor.y - 29 * s, 7 * s, 2 * s, 1 * s);
    this.scene.game.canvas.dataset.craftingStation = STARTER_WORKBENCH.id;
  }
  drawShelter(object, layout) {
    if (object.typeId !== "starter-shelter") return;
    const projected = worldToIsometric(object.position, layout.dimensions);
    const x = projected.x + layout.offsetX;
    const y = projected.y + layout.offsetY - layout.elevationStep;
    const s = layout.dimensions.tileHeight / 16;
    const g = this.graphics;
    g.fillStyle(0x10251c, 0.38);
    g.fillEllipse(x, y, 46 * s, 15 * s);
    // Angular timber frame, with the entrance left open and visible.
    g.fillStyle(0x49311f, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(x - 19 * s, y - 2 * s),
        new Phaser.Math.Vector2(x - 16 * s, y - 2 * s),
        new Phaser.Math.Vector2(x - 16 * s, y - 28 * s),
        new Phaser.Math.Vector2(x - 19 * s, y - 26 * s),
      ],
      true,
      true,
    );
    g.fillStyle(0x795334, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(x + 16 * s, y - 2 * s),
        new Phaser.Math.Vector2(x + 19 * s, y - 2 * s),
        new Phaser.Math.Vector2(x + 19 * s, y - 26 * s),
        new Phaser.Math.Vector2(x + 16 * s, y - 28 * s),
      ],
      true,
      true,
    );
    g.fillStyle(0x65452b, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(x - 22 * s, y - 25 * s),
        new Phaser.Math.Vector2(x, y - 43 * s),
        new Phaser.Math.Vector2(x + 22 * s, y - 25 * s),
        new Phaser.Math.Vector2(x + 18 * s, y - 22 * s),
        new Phaser.Math.Vector2(x, y - 36 * s),
        new Phaser.Math.Vector2(x - 18 * s, y - 22 * s),
      ],
      true,
      true,
    );
    g.fillStyle(0xb78a52, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(x - 22 * s, y - 25 * s),
        new Phaser.Math.Vector2(x, y - 43 * s),
        new Phaser.Math.Vector2(x, y - 36 * s),
        new Phaser.Math.Vector2(x - 18 * s, y - 22 * s),
      ],
      true,
      true,
    );
    g.fillStyle(0x8d6740, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(x, y - 43 * s),
        new Phaser.Math.Vector2(x + 22 * s, y - 25 * s),
        new Phaser.Math.Vector2(x + 18 * s, y - 22 * s),
        new Phaser.Math.Vector2(x, y - 36 * s),
      ],
      true,
      true,
    );
    g.lineStyle(1.2 * s, 0x3e2d20, 0.9);
    g.lineBetween(x - 17 * s, y - 22 * s, x + 17 * s, y - 22 * s);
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
    const g = this.graphics;
    g.fillStyle(0x10251c, 0.28);
    g.fillEllipse(anchor.x, anchor.y - 1 * scale, 22 * scale, 8 * scale);
    if (decoration.kind === "palm") {
      // Angular trunk with alternating light and shadow facets.
      g.fillStyle(0x493923, 1);
      g.fillPoints(
        [
          new Phaser.Math.Vector2(anchor.x - 2.5 * scale, anchor.y),
          new Phaser.Math.Vector2(anchor.x - 1.2 * scale, anchor.y - 29 * scale),
          new Phaser.Math.Vector2(anchor.x + 2.5 * scale, anchor.y - 34 * scale),
          new Phaser.Math.Vector2(anchor.x + 3.5 * scale, anchor.y),
        ],
        true,
        true,
      );
      g.fillStyle(0x987044, 1);
      g.fillPoints(
        [
          new Phaser.Math.Vector2(anchor.x - 1.1 * scale, anchor.y - 3 * scale),
          new Phaser.Math.Vector2(anchor.x + 0.2 * scale, anchor.y - 28 * scale),
          new Phaser.Math.Vector2(anchor.x + 2.4 * scale, anchor.y - 32 * scale),
          new Phaser.Math.Vector2(anchor.x + 1.6 * scale, anchor.y - 4 * scale),
        ],
        true,
        true,
      );
      const crownY = anchor.y - 33 * scale;
      const fronds = [
        [-24, -8, -10, -2],
        [-20, 8, -8, 1],
        [-12, -17, -4, -4],
        [4, -20, 2, -5],
        [15, -14, 7, -3],
        [23, -3, 9, 0],
        [17, 11, 7, 2],
      ];
      for (let i = 0; i < fronds.length; i += 1) {
        const [dx, dy, ex, ey] = fronds[i];
        g.fillStyle(i % 2 === 0 ? 0x2d6845 : 0x438553, 1);
        g.fillPoints(
          [
            new Phaser.Math.Vector2(anchor.x, crownY),
            new Phaser.Math.Vector2(anchor.x + dx * scale, crownY + dy * scale),
            new Phaser.Math.Vector2(anchor.x + ex * scale, crownY + ey * scale),
          ],
          true,
          true,
        );
        g.lineStyle(0.8 * scale, 0x78a96b, 0.65);
        g.lineBetween(anchor.x, crownY, anchor.x + dx * scale, crownY + dy * scale);
      }
      g.fillStyle(0xd7a64e, 1);
      g.fillCircle(anchor.x, crownY + 2 * scale, 2.2 * scale);
    } else if (decoration.kind === "boulder") {
      const points = [
        new Phaser.Math.Vector2(anchor.x - 13 * scale, anchor.y - 3 * scale),
        new Phaser.Math.Vector2(anchor.x - 11 * scale, anchor.y - 12 * scale),
        new Phaser.Math.Vector2(anchor.x - 3 * scale, anchor.y - 19 * scale),
        new Phaser.Math.Vector2(anchor.x + 8 * scale, anchor.y - 16 * scale),
        new Phaser.Math.Vector2(anchor.x + 14 * scale, anchor.y - 7 * scale),
        new Phaser.Math.Vector2(anchor.x + 11 * scale, anchor.y),
        new Phaser.Math.Vector2(anchor.x - 8 * scale, anchor.y + 1 * scale),
      ];
      g.fillStyle(0x46534d, 1);
      g.fillPoints(points, true, true);
      g.fillStyle(0x87938a, 1);
      g.fillPoints(
        [
          points[1],
          points[2],
          points[3],
          new Phaser.Math.Vector2(anchor.x + 1 * scale, anchor.y - 8 * scale),
        ],
        true,
        true,
      );
      g.fillStyle(0x66766d, 1);
      g.fillPoints(
        [
          new Phaser.Math.Vector2(anchor.x + 1 * scale, anchor.y - 8 * scale),
          points[3],
          points[4],
          points[5],
        ],
        true,
        true,
      );
      g.lineStyle(0.7 * scale, 0xb0b9a9, 0.45);
      g.lineBetween(
        anchor.x - 3 * scale,
        anchor.y - 17 * scale,
        anchor.x + 1 * scale,
        anchor.y - 9 * scale,
      );
    } else {
      for (let i = 0; i < 5; i += 1) {
        const angle = -Math.PI / 2 + (i - 2) * 0.55;
        const tipX = anchor.x + Math.cos(angle) * 13 * scale;
        const tipY = anchor.y - 5 * scale + Math.sin(angle) * 10 * scale;
        g.fillStyle(i % 2 ? 0x34754a : 0x4b965b, 1);
        g.fillPoints(
          [
            new Phaser.Math.Vector2(anchor.x, anchor.y),
            new Phaser.Math.Vector2(tipX - 2 * scale, tipY + 2 * scale),
            new Phaser.Math.Vector2(tipX, tipY - 2 * scale),
            new Phaser.Math.Vector2(tipX + 2 * scale, tipY + 2 * scale),
          ],
          true,
          true,
        );
      }
      g.fillStyle(0x9aaf68, 0.8);
      g.fillCircle(anchor.x, anchor.y - 5 * scale, 1.5 * scale);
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
    if (cell.elevation > 0) this.drawVisibleSides(cell, cellsByPosition, points, elevationOffset);
    const base = getTerrainColor(cell);
    this.graphics.fillStyle(base, 1);
    this.graphics.fillPoints(points, true, true);
    // Subtle faceted planes give the island a hand-cut low-poly surface.
    if (cell.terrain !== "water") {
      const shade =
        cell.terrain === "sand" ? 0xb9a777 : cell.terrain === "rock" ? 0x53675e : 0x285d40;
      const light =
        cell.terrain === "sand" ? 0xe0d0a0 : cell.terrain === "rock" ? 0x8c9a8d : 0x4a8b59;
      this.graphics.fillStyle(light, 0.14);
      this.graphics.fillPoints(
        [points[0], points[1], new Phaser.Math.Vector2(centerX, centerY + halfHeight * 0.12)],
        true,
        true,
      );
      this.graphics.fillStyle(shade, 0.12);
      this.graphics.fillPoints(
        [points[2], points[3], new Phaser.Math.Vector2(centerX, centerY - halfHeight * 0.08)],
        true,
        true,
      );
      const seed = (cell.x * 37 + cell.y * 71) % 11;
      if (cell.terrain === "sand" && seed < 3) {
        this.graphics.fillStyle(0xf1dfb3, 0.22);
        this.graphics.fillEllipse(
          centerX + (seed - 1) * 3,
          centerY + ((seed % 2) * 2 - 1),
          2.4,
          1.1,
        );
      } else if (cell.terrain === "jungle" && seed < 4) {
        this.graphics.lineStyle(0.8, 0x9bb66c, 0.18);
        this.graphics.lineBetween(centerX - 3, centerY + 1, centerX + 2, centerY - 1);
      }
    } else {
      // Broken, translucent surface glints keep the sea from reading as a flat checkerboard.
      const ripple = (cell.x * 13 + cell.y * 7) % 5;
      if (ripple === 0) {
        this.graphics.lineStyle(0.7, 0x8bc4bd, 0.16);
        this.graphics.lineBetween(centerX - 4, centerY, centerX + 3, centerY - 1);
      }
    }
    // Do not outline every diamond: neighboring cells should merge into broad terrain masses.
    if (cell.terrain === "sand") {
      const neighbors = [
        [cell.x + 1, cell.y],
        [cell.x - 1, cell.y],
        [cell.x, cell.y + 1],
        [cell.x, cell.y - 1],
      ];
      if (neighbors.some(([x, y]) => cellsByPosition.get(`${x},${y}`)?.terrain === "water")) {
        this.graphics.lineStyle(0.9, 0xf1e3bd, 0.3);
        this.graphics.lineBetween(points[0].x, points[0].y, points[1].x, points[1].y);
      }
    }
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
