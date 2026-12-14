import { MAX_ISLAND_ELEVATION } from "./island";
import { worldToIsometric } from "../math";
const ELEVATION_STEP_RATIO = 0.75;
// The fit-to-screen baseline made the player and resources too small on phones.
// Keep a closer player-follow camera; the island can extend beyond the viewport.
const CAMERA_ZOOM = 1.55;
export function createRenderLayout(island, viewportWidth, viewportHeight) {
  const diagonal = island.width + island.height;
  const fitTileHeight = Math.max(
    4,
    Math.min(32, (viewportWidth - 48) / diagonal, (viewportHeight - 96) / (diagonal / 2 + 1)),
  );
  const tileHeight = Math.min(32, fitTileHeight * CAMERA_ZOOM);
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
    zoom: CAMERA_ZOOM,
    elevationStep,
    offsetX: viewportWidth / 2 - (minX + maxX) / 2,
    offsetY: viewportHeight / 2 - (minY + maxY) / 2,
  };
}
export function projectDecorationAnchor(decoration, layout) {
  const projected = worldToIsometric({ x: decoration.x, y: decoration.y }, layout.dimensions);
  return {
    x: projected.x + layout.offsetX,
    y: projected.y + layout.offsetY - decoration.elevation * layout.elevationStep,
  };
}
export function getDecorationDrawOrder(decorations) {
  return [...decorations].sort((first, second) => {
    const depth = first.x + first.y - (second.x + second.y);
    return depth || first.x - second.x || first.id.localeCompare(second.id);
  });
}
