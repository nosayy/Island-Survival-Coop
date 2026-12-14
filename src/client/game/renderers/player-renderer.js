import Phaser from "phaser";
import { createIslandQuery } from "../../../shared/world/island-query";
import { worldToIsometric } from "../../../shared/math";
import { createRenderLayout } from "../../../shared/world/island-decoration-layout";
import { getPlayerAnimationFrame } from "../../../shared/player/player-animation";

export class PlayerRenderer {
  constructor(scene) {
    this.scene = scene;
    this.shadow = scene.add.graphics().setDepth(9);
    this.graphics = scene.add.graphics().setDepth(10);
    this.island = null;
    this.query = null;
    this.layoutKey = null;
    this.layout = null;
  }

  render(
    island,
    player,
    viewportWidth,
    viewportHeight,
    elapsedMs = 0,
    cameraOffset = { x: 0, y: 0 },
  ) {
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
    const zoom = layout.zoom ?? 1;
    const anchorX = (projected.x + layout.offsetX) * zoom + cameraOffset.x;
    const anchorY =
      (projected.y + layout.offsetY - elevation * layout.elevationStep) * zoom + cameraOffset.y;
    const scale = layout.dimensions.tileHeight / 16;
    const walking = animation.motionState === "walking";
    const stride = walking ? [0, 1, 0, -1][animation.frameIndex] * 1.5 * scale : 0;
    const bodyBob = walking && animation.frameIndex % 2 === 1 ? -0.6 * scale : 0;

    this.shadow.clear();
    this.shadow.setScale?.(zoom);
    this.shadow.setPosition(anchorX, anchorY - scale * zoom);
    this.shadow.fillStyle(0x10251c, 0.3);
    this.shadow.fillEllipse(0, 0, 13 * scale, 5 * scale);

    this.graphics.clear();
    this.graphics.setScale?.(zoom);
    this.graphics.setPosition(anchorX, anchorY);
    this.graphics.setDepth(anchorY);
    const g = this.graphics;
    const bob = bodyBob;
    // Stylized survivor silhouette with layered cloth, boots and a practical pack.
    g.fillStyle(0x172b28, 1);
    g.fillRoundedRect(-5.4 * scale - stride, -5 * scale + bob, 4.2 * scale, 6 * scale, 1.2 * scale);
    g.fillRoundedRect(1.2 * scale + stride, -5 * scale + bob, 4.2 * scale, 6 * scale, 1.2 * scale);
    g.fillStyle(0x4b3b2b, 1);
    g.fillRoundedRect(
      -5.8 * scale - stride,
      -1.2 * scale + bob,
      5 * scale,
      2.4 * scale,
      0.8 * scale,
    );
    g.fillRoundedRect(
      0.8 * scale + stride,
      -1.2 * scale + bob,
      5 * scale,
      2.4 * scale,
      0.8 * scale,
    );
    // Backpack sits behind the shoulders.
    g.fillStyle(0x8a633e, 1);
    g.fillRoundedRect(-6.5 * scale, -17 * scale + bob, 4.5 * scale, 8 * scale, 1.5 * scale);
    g.fillStyle(0xb58a55, 1);
    g.fillRect(-5.7 * scale, -16 * scale + bob, 2.2 * scale, 5.5 * scale);
    g.fillStyle(0x314d4a, 1);
    g.fillRoundedRect(-4.5 * scale, -18 * scale + bob, 9 * scale, 11 * scale, 2 * scale);
    g.fillStyle(0x668b79, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(-4.5 * scale, -17 * scale + bob),
        new Phaser.Math.Vector2(0, -19 * scale + bob),
        new Phaser.Math.Vector2(4.5 * scale, -17 * scale + bob),
        new Phaser.Math.Vector2(3.2 * scale, -10 * scale + bob),
        new Phaser.Math.Vector2(-3.2 * scale, -10 * scale + bob),
      ],
      true,
      true,
    );
    g.fillStyle(0x9b7650, 1);
    g.fillRoundedRect(-5.8 * scale, -16 * scale + bob, 2 * scale, 7 * scale, 0.8 * scale);
    g.fillStyle(0xc58c67, 1);
    g.fillCircle(0, -21 * scale + bob, 4.1 * scale);
    g.fillStyle(0x3b3028, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(-4.3 * scale, -22 * scale + bob),
        new Phaser.Math.Vector2(-2.2 * scale, -25 * scale + bob),
        new Phaser.Math.Vector2(2.6 * scale, -25 * scale + bob),
        new Phaser.Math.Vector2(4.2 * scale, -21.5 * scale + bob),
        new Phaser.Math.Vector2(0, -22.8 * scale + bob),
      ],
      true,
      true,
    );
    g.fillStyle(0xe4c49a, 0.9);
    g.fillCircle(1.4 * scale, -20.4 * scale + bob, 0.55 * scale);
    g.lineStyle(0.7 * scale, 0x243b35, 0.9);
    g.lineBetween(-3.5 * scale, -16 * scale + bob, 3.5 * scale, -16 * scale + bob);

    const { dataset } = this.scene.game.canvas;
    dataset.playerX = player.position.x.toFixed(3);
    dataset.playerY = player.position.y.toFixed(3);
    dataset.playerDirection = player.direction;
    dataset.playerMotion = animation.motionState;
    dataset.playerAnimationFrame = String(animation.frameIndex);
    dataset.playerVelocityX = player.velocity.x.toFixed(3);
    dataset.playerVelocityY = player.velocity.y.toFixed(3);
  }

  destroy() {
    this.shadow.destroy();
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
