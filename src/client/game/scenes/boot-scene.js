import Phaser from "phaser";
import { createStarterIsland } from "../../../shared/world/island";
import { IslandRenderer } from "../renderers/island-renderer";
import { KeyboardMouseInput } from "../controls/keyboard-mouse-input";
import { VirtualJoystick } from "../controls/virtual-joystick";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    this.islandRenderer = new IslandRenderer(this);
    this.virtualJoystick = new VirtualJoystick(this);
    this.keyboardMouseInput = new KeyboardMouseInput(this);
    this.title = this.add
      .text(0, 0, "A NEW WORLD AWAITS", {
        color: "#e8e4d7",
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        letterSpacing: 4,
      })
      .setOrigin(0.5);

    this.drawIsland();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.drawIsland, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  drawIsland() {
    const { width, height } = this.scale;
    this.islandRenderer?.render(createStarterIsland(), width, height);
    this.virtualJoystick?.resize(width, height);
    this.title
      ?.setPosition(width * 0.5, height * 0.15)
      .setFontSize(Math.max(12, Math.min(20, width * 0.028)));
  }

  shutdown() {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.drawIsland, this);
    this.keyboardMouseInput?.destroy();
    this.keyboardMouseInput = undefined;
    this.virtualJoystick?.destroy();
    this.virtualJoystick = undefined;
    this.islandRenderer?.destroy();
    this.islandRenderer = undefined;
    this.title = undefined;
  }
}
