import Phaser from "phaser";
import {
  MAX_ISLAND_ELEVATION,
  type IslandCell,
  type IslandDefinition,
  type TerrainKind,
} from "../../../shared/world/island";
import { worldToIsometric, type IsometricDimensions } from "../../../shared/math";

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

type RenderLayout = Readonly<{
  dimensions: IsometricDimensions;
  elevationStep: number;
  offsetX: number;
  offsetY: number;
}>;

export function getIslandDrawOrder(island: IslandDefinition): IslandCell[] {
  return [...island.cells].sort((first, second) => {
    const firstDepth = first.x + first.y;
    const secondDepth = second.x + second.y;

    return firstDepth - secondDepth || first.x - second.x;
  });
}

function createRenderLayout(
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
): Phaser.Geom.Point[] {
  return [
    new Phaser.Geom.Point(centerX, centerY - halfHeight),
    new Phaser.Geom.Point(centerX + halfWidth, centerY),
    new Phaser.Geom.Point(centerX, centerY + halfHeight),
    new Phaser.Geom.Point(centerX - halfWidth, centerY),
  ];
}

export class IslandRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(0);
  }

  render(island: IslandDefinition, viewportWidth: number, viewportHeight: number): void {
    this.graphics.clear();

    const layout = createRenderLayout(island, viewportWidth, viewportHeight);
    const orderedCells = getIslandDrawOrder(island);
    const cellsByPosition = new Map(
      island.cells.map((cell) => [`${cell.x},${cell.y}`, cell] as const),
    );

    for (const cell of orderedCells) {
      this.drawCell(cell, cellsByPosition, layout);
    }

    this.scene.game.canvas.dataset.islandId = island.id;
    this.scene.game.canvas.dataset.worldTiles = String(orderedCells.length);
  }

  destroy(): void {
    this.graphics.destroy();
  }

  private drawCell(
    cell: IslandCell,
    cellsByPosition: ReadonlyMap<string, IslandCell>,
    layout: RenderLayout,
  ): void {
    const projected = worldToIsometric(
      { x: cell.x, y: cell.y },
      layout.dimensions,
    );
    const centerX = projected.x + layout.offsetX;
    const baseCenterY = projected.y + layout.offsetY;
    const elevationOffset = cell.elevation * layout.elevationStep;
    const centerY = baseCenterY - elevationOffset;
    const halfWidth = layout.dimensions.tileWidth / 2;
    const halfHeight = layout.dimensions.tileHeight / 2;
    const points = createDiamondPoints(centerX, centerY, halfWidth, halfHeight);

    if (cell.elevation > 0) {
      this.drawVisibleSides(
        cell,
        cellsByPosition,
        points,
        elevationOffset,
      );
    }

    this.graphics.fillStyle(getTerrainColor(cell), 1);
    this.graphics.fillPoints(points, true, true);
  }

  private drawVisibleSides(
    cell: IslandCell,
    cellsByPosition: ReadonlyMap<string, IslandCell>,
    points: Phaser.Geom.Point[],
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
          new Phaser.Geom.Point(bottom.x, bottom.y + drop),
          new Phaser.Geom.Point(right.x, right.y + drop),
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
          new Phaser.Geom.Point(left.x, left.y + drop),
          new Phaser.Geom.Point(bottom.x, bottom.y + drop),
        ],
        true,
        true,
      );
    }
  }
}
