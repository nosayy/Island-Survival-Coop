import Phaser from "phaser";
import {
  MAX_ISLAND_ELEVATION,
  type IslandCell,
  type IslandDefinition,
  type TerrainKind,
} from "../../../shared/world/island";
import {
  createStarterIslandDecorations,
  type IslandDecoration,
} from "../../../shared/world/island-decoration";
import { worldToIsometric, type IsometricDimensions } from "../../../shared/math";
import { getIslandDrawOrder } from "./island-render-order";

const TERRAIN_COLORS: Readonly<Record<TerrainKind, readonly number[]>> = {
  water: [0x123d49, 0x164653, 0x194b57],
  sand: [0xcab985, 0xd4c394, 0xc3b17d],
  jungle: [0x36734e, 0x3e8056, 0x326b49],
  rock: [0x697b73, 0x75877e, 0x61736b],
};

const TERRAIN_SIDE_COLORS: Readonly<Record<TerrainKind, number>> = {
  water: 0x0d303a,
  sand: 0x98865d,
  jungle: 0x28583e,
  rock: 0x43554d,
};

const ELEVATION_STEP_RATIO = 0.75;

export type RenderLayout = Readonly<{
  dimensions: IsometricDimensions;
  elevationStep: number;
  offsetX: number;
  offsetY: number;
}>;

type DrawItem =
  | Readonly<{ kind: "cell"; x: number; y: number; cell: IslandCell }>
  | Readonly<{ kind: "decoration"; x: number; y: number; decoration: IslandDecoration }>;

export function createRenderLayout(
  island: IslandDefinition,
  viewportWidth: number,
  viewportHeight: number,
): RenderLayout {
  const diagonal = island.width + island.height;
  const tileHeight = Math.max(
    4,
    Math.min(
      32,
      (viewportWidth - 48) / diagonal,
      (viewportHeight - 96) / (diagonal / 2 + 1),
    ),
  );
  const dimensions = { tileWidth: tileHeight * 2, tileHeight };
  const elevationStep = tileHeight * ELEVATION_STEP_RATIO;
  const corners = [
    { x: 0, y: 0 },
    { x: island.width - 1, y: 0 },
    { x: 0, y: island.height - 1 },
    { x: island.width - 1, y: island.height - 1 },
  ].map((point) => worldToIsometric(point, dimensions));
  const minX = Math.min(...corners.map((point) => point.x)) - dimensions.tileWidth / 2;
  const maxX = Math.max(...corners.map((point) => point.x)) + dimensions.tileWidth / 2;
  const minY =
    Math.min(...corners.map((point) => point.y)) -
    dimensions.tileHeight / 2 -
    MAX_ISLAND_ELEVATION * elevationStep;
  const maxY = Math.max(...corners.map((point) => point.y)) + dimensions.tileHeight / 2;

  return {
    dimensions,
    elevationStep,
    offsetX: viewportWidth / 2 - (minX + maxX) / 2,
    offsetY: viewportHeight / 2 - (minY + maxY) / 2,
  };
}

export function projectDecorationAnchor(
  decoration: IslandDecoration,
  layout: RenderLayout,
): Readonly<{ x: number; y: number }> {
  const projected = worldToIsometric(
    { x: decoration.x, y: decoration.y },
    layout.dimensions,
  );

  return {
    x: projected.x + layout.offsetX,
    y: projected.y + layout.offsetY - decoration.elevation * layout.elevationStep,
  };
}

export function getDecorationDrawOrder(
  decorations: readonly IslandDecoration[],
): IslandDecoration[] {
  return [...decorations].sort((first, second) => {
    const depth = first.x + first.y - (second.x + second.y);
    return depth || first.x - second.x || first.id.localeCompare(second.id);
  });
}

function getTerrainColor(cell: IslandCell): number {
  const colors = TERRAIN_COLORS[cell.terrain];
  const variant = (cell.x * 17 + cell.y * 31) % colors.length;

  return colors[variant] ?? colors[0] ?? 0xffffff;
}

function createDiamondPoints(
  centerX: number,
  centerY: number,
  halfWidth: number,
  halfHeight: number,
): Phaser.Math.Vector2[] {
  return [
    new Phaser.Math.Vector2(centerX, centerY - halfHeight),
    new Phaser.Math.Vector2(centerX + halfWidth, centerY),
    new Phaser.Math.Vector2(centerX, centerY + halfHeight),
    new Phaser.Math.Vector2(centerX - halfWidth, centerY),
  ];
}

function getWorldDrawOrder(
  cells: readonly IslandCell[],
  decorations: readonly IslandDecoration[],
): DrawItem[] {
  const items: DrawItem[] = [
    ...cells.map((cell): DrawItem => ({
      kind: "cell",
      x: cell.x,
      y: cell.y,
      cell,
    })),
    ...decorations.map((decoration): DrawItem => ({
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
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(0);
  }

  render(island: IslandDefinition, viewportWidth: number, viewportHeight: number): void {
    this.graphics.clear();

    const layout = createRenderLayout(island, viewportWidth, viewportHeight);
    const orderedCells = getIslandDrawOrder(island);
    const decorations = getDecorationDrawOrder(createStarterIslandDecorations(island));
    const cellsByPosition = new Map(
      island.cells.map((cell) => [`${cell.x},${cell.y}`, cell] as const),
    );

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
  }

  destroy(): void {
    this.graphics.destroy();
  }

  private drawDecoration(decoration: IslandDecoration, layout: RenderLayout): void {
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
      this.graphics.fillEllipse(
        anchor.x - 7 * scale,
        anchor.y - 35 * scale,
        17 * scale,
        8 * scale,
      );
      this.graphics.fillEllipse(
        anchor.x + 8 * scale,
        anchor.y - 34 * scale,
        16 * scale,
        8 * scale,
      );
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

  private drawCell(
    cell: IslandCell,
    cellsByPosition: ReadonlyMap<string, IslandCell>,
    layout: RenderLayout,
  ): void {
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

  private drawVisibleSides(
    cell: IslandCell,
    cellsByPosition: ReadonlyMap<string, IslandCell>,
    points: Phaser.Math.Vector2[],
    drop: number,
  ): void {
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
