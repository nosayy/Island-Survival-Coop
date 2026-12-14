import { createIslandQuery } from "../../../shared/world/island-query";
import { worldToIsometric } from "../../../shared/math";
import { createRenderLayout } from "../../../shared/world/island-decoration-layout";
import { getPlayerAnimationFrame } from "../../../shared/player/player-animation";

export class PlayerRenderer {
  constructor(scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setDepth(10);
    this.island = null;
    this.query = null;
    this.layoutKey = null;
    this.layout = null;
  }

  render(island, player, viewportWidth, viewportHeight, elapsedMs = 0) {
    if (this.island !== island) {
      this.island = island;
      this.query = createIslandQuery(island);
      this.layoutKey = null;
    }

    const layoutKey = `${viewportWidth}x${viewportHeight}`;
    if (this.layoutKey !== layoutKey) {
      this.layout = createRenderLayout(island, viewportWidth, viewportHeight);
      this.layoutKey = layoutKey;
    }

    const animation = getPlayerAnimationFrame(player, elapsedMs);
    const layout = this.layout;
    const projected = worldToIsometric(player.position, layout.dimensions);
    const elevation =
      this.query.getElevationAt(Math.round(player.position.x), Math.round(player.position.y)) ?? 0;
    const anchorX = projected.x + layout.offsetX;
    const anchorY = projected.y + layout.offsetY - elevation * layout.elevationStep;
    const scale = layout.dimensions.tileHeight / 16;
    const walking = animation.motionState === "walking";
    const stride = walking ? [0, 1, 0, -1][animation.frameIndex] * 1.5 * scale : 0;
    const bodyBob = walking && animation.frameIndex % 2 === 1 ? -0.6 * scale : 0;

    this.graphics.clear();
    this.graphics.setDepth(anchorY);
    this.graphics.fillStyle(0x10251c, 0.3);
    this.graphics.fillEllipse(anchorX, anchorY - scale, 13 * scale, 5 * scale);

    this.graphics.fillStyle(0x273b3b, 1);
    this.graphics.fillRoundedRect(
      anchorX - 4 * scale - stride,
      anchorY - 8 * scale + bodyBob,
      3 * scale,
      8 * scale,
      1,
    );
    this.graphics.fillRoundedRect(
      anchorX + 1 * scale + stride,
      anchorY - 8 * scale + bodyBob,
      3 * scale,
      8 * scale,
      1,
    );
    this.graphics.fillStyle(0x426b78, 1);
    this.graphics.fillRoundedRect(
      anchorX - 5 * scale,
      anchorY - 17 * scale + bodyBob,
      10 * scale,
      10 * scale,
      3,
    );
    this.graphics.fillStyle(0xc58c67, 1);
    this.graphics.fillCircle(anchorX, anchorY - 20 * scale + bodyBob, 4 * scale);
    this.graphics.fillStyle(0x302a27, 1);
    this.graphics.fillEllipse(anchorX, anchorY - 22 * scale + bodyBob, 8 * scale, 3 * scale);

    const { dataset } = this.scene.game.canvas;
    dataset.playerX = player.position.x.toFixed(3);
    dataset.playerY = player.position.y.toFixed(3);
    dataset.playerDirection = player.direction;
    dataset.playerMotion = player.motionState;
    dataset.playerAnimationFrame = String(animation.frameIndex);
    dataset.playerVelocityX = player.velocity.x.toFixed(3);
    dataset.playerVelocityY = player.velocity.y.toFixed(3);
  }

  destroy() {
    this.graphics.destroy();
    delete this.scene.game.canvas.dataset.playerX;
    delete this.scene.game.canvas.dataset.playerY;
    delete this.scene.game.canvas.dataset.playerDirection;
    delete this.scene.game.canvas.dataset.playerMotion;
    delete this.scene.game.canvas.dataset.playerAnimationFrame;
    delete this.scene.game.canvas.dataset.playerVelocityX;
    delete this.scene.game.canvas.dataset.playerVelocityY;
    this.island = null;
    this.query = null;
    this.layout = null;
  }
}
