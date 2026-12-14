import { worldToIsometric } from "../math";

/** Keeps the player near the viewport centre while the world moves underneath. */
export function getPlayerCameraOffset(player, layout, viewportWidth, viewportHeight) {
  if (!player?.position || !layout?.dimensions)
    throw new TypeError("Player and render layout are required for camera tracking.");
  if (
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  )
    throw new RangeError("Camera viewport dimensions must be positive finite numbers.");
  const projected = worldToIsometric(player.position, layout.dimensions);
  const scale = layout.dimensions.tileHeight / 16;
  const zoom = layout.zoom ?? 1;
  const playerX = projected.x + layout.offsetX;
  const playerY = projected.y + layout.offsetY - 12 * scale;
  return {
    x: viewportWidth / 2 - playerX * zoom,
    y: viewportHeight / 2 - playerY * zoom,
  };
}
