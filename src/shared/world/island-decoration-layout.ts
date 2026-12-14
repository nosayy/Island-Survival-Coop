import { MAX_ISLAND_ELEVATION, type IslandDefinition } from "./island";
import { worldToIsometric, type IsometricDimensions } from "../math";
import type { IslandDecoration } from "./island-decoration";

export type RenderLayout = Readonly<{
  dimensions: IsometricDimensions;
  elevationStep: number;
  offsetX: number;
  offsetY: number;
}>;

export function createRenderLayout(
  island: IslandDefinition,
  viewportWidth: number,
  viewportHeight: number,
): RenderLayout {
  const diagonal = island.width + island.height;
  const tileHeight = Math.max(
    4,
    Math.min(32, (viewportWidth - 48) / diagonal, (viewportHeight - 96) / (diagonal / 2 + 1)),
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
  const projected = worldToIsometric({ x: decoration.x, y: decoration.y }, layout.dimensions);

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

export function getDecorationDrawOrder(
  decorations: readonly IslandDecoration[],
): IslandDecoration[] {
  return [...decorations].sort((first, second) => {
    const depth = first.x + first.y - (second.x + second.y);
    return depth || first.x - second.x || first.id.localeCompare(second.id);
  });
}

