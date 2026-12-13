import Phaser from "phaser";
import { BootScene } from "./game/scenes/boot-scene";
import "./styles.css";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game-root",
  backgroundColor: "#0b303b",
  scene: [BootScene],
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
});

window.addEventListener("pagehide", () => game.destroy(true), { once: true });
