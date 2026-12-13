import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create(): void {
    this.drawIsland();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.drawIsland, this);
  }

  private drawIsland(): void {
    const { width, height } = this.scale;
    const centerX = width * 0.5;
    const centerY = height * 0.55;
    const islandWidth = Math.min(width * 0.64, 680);
    const islandHeight = Math.min(height * 0.52, 390);

    this.children.removeAll();

    const world = this.add.graphics();
    world.fillStyle(0x0b303b, 1);
    world.fillRect(0, 0, width, height);
    world.fillStyle(0x174753, 0.75);
    for (let index = 0; index < 7; index += 1) {
      const offset = (index - 3) * 34;
      world.fillEllipse(centerX + offset, centerY + islandHeight * 0.43, islandWidth * 0.92, 12);
    }
    world.fillStyle(0x193f42, 1);
    world.fillEllipse(centerX, centerY + 16, islandWidth, islandHeight * 0.78);
    world.fillStyle(0xcab985, 1);
    world.fillEllipse(centerX, centerY, islandWidth * 0.96, islandHeight * 0.78);
    world.fillStyle(0x4f8a5c, 1);
    world.fillEllipse(centerX, centerY - 13, islandWidth * 0.83, islandHeight * 0.66);
    world.fillStyle(0x36734e, 0.9);
    world.fillEllipse(
      centerX - islandWidth * 0.12,
      centerY - islandHeight * 0.1,
      islandWidth * 0.4,
      islandHeight * 0.32,
    );
    world.fillEllipse(
      centerX + islandWidth * 0.2,
      centerY + islandHeight * 0.05,
      islandWidth * 0.32,
      islandHeight * 0.26,
    );

    const palms = [
      { x: -0.22, y: -0.1, scale: 1 },
      { x: 0.14, y: -0.2, scale: 0.82 },
      { x: 0.28, y: 0.08, scale: 0.7 },
      { x: -0.05, y: 0.16, scale: 0.65 },
    ];

    for (const palm of palms) {
      const x = centerX + islandWidth * palm.x;
      const y = centerY + islandHeight * palm.y;
      const size = palm.scale;
      world.lineStyle(5 * size, 0x76543a, 1);
      world.lineBetween(x, y + 22 * size, x + 3 * size, y - 10 * size);
      world.fillStyle(0x24583e, 1);
      for (let leaf = 0; leaf < 6; leaf += 1) {
        const angle = (Math.PI * 2 * leaf) / 6;
        world.fillEllipse(
          x + Math.cos(angle) * 17 * size,
          y - 13 * size + Math.sin(angle) * 12 * size,
          30 * size,
          9 * size,
        );
      }
      world.fillStyle(0x9a8b56, 1);
      world.fillCircle(x, y - 13 * size, 4 * size);
    }

    const playerX = centerX + islandWidth * 0.02;
    const playerY = centerY + islandHeight * 0.18;
    world.fillStyle(0x142c35, 0.45);
    world.fillEllipse(playerX, playerY + 13, 20, 8);
    world.fillStyle(0xe6e1d3, 1);
    world.fillRoundedRect(playerX - 6, playerY - 12, 12, 23, 5);
    world.fillStyle(0xb9c9c4, 1);
    world.fillCircle(playerX, playerY - 14, 6);

    this.add
      .text(centerX, height * 0.19, "A NEW WORLD AWAITS", {
        color: "#e8e4d7",
        fontFamily: "system-ui, sans-serif",
        fontSize: String(Math.max(14, Math.min(20, width * 0.022))) + "px",
        fontStyle: "bold",
        letterSpacing: 4,
      })
      .setOrigin(0.5);
  }
}
