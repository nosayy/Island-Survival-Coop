import Phaser from "phaser";
import {
  beginMouseInput,
  cancelKeyboardMouseInput,
  createKeyboardMouseInputState,
  endMouseInput,
  getKeyboardMouseVector,
  setKeyboardKey,
  updateMouseInput,
} from "../../../shared/input/keyboard-mouse-input";

const MOVEMENT_KEYS = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowleft",
  "arrowdown",
  "arrowright",
]);

export class KeyboardMouseInput {
  constructor(scene) {
    this.scene = scene;
    this.state = createKeyboardMouseInputState();
    this.keyboard = scene.input.keyboard;

    this.keyboard?.on("keydown", this.handleKeyDown);
    this.keyboard?.on("keyup", this.handleKeyUp);
    scene.input.on("pointerdown", this.handlePointerDown);
    scene.input.on("pointermove", this.handlePointerMove);
    scene.input.on("pointerup", this.handlePointerUp);
    scene.input.on("pointerupoutside", this.handlePointerUp);
    scene.input.on("gameout", this.handleCancel);
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.handleCancel);
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.handleCancel);
    scene.game.events.on("blur", this.handleCancel);

    scene.game.canvas.dataset.keyboardMouseReady = "true";
    this.updateCanvasState();
  }

  destroy = () => {
    this.keyboard?.off("keydown", this.handleKeyDown);
    this.keyboard?.off("keyup", this.handleKeyUp);
    this.scene.input.off("pointerdown", this.handlePointerDown);
    this.scene.input.off("pointermove", this.handlePointerMove);
    this.scene.input.off("pointerup", this.handlePointerUp);
    this.scene.input.off("pointerupoutside", this.handlePointerUp);
    this.scene.input.off("gameout", this.handleCancel);
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.handleCancel);
    this.scene.events.off(Phaser.Scenes.Events.PAUSE, this.handleCancel);
    this.scene.game.events.off("blur", this.handleCancel);
    delete this.scene.game.canvas.dataset.keyboardMouseReady;
    delete this.scene.game.canvas.dataset.keyboardMouseActive;
    delete this.scene.game.canvas.dataset.keyboardMouseX;
    delete this.scene.game.canvas.dataset.keyboardMouseY;
  };

  handleKeyDown = (event) => {
    const key = event.key.toLowerCase();
    if (key === "i") {
      event.preventDefault();
      this.scene.events.emit("toggle-inventory");
      return;
    }
    if (key === "e") {
      event.preventDefault();
      this.scene.events.emit("interact");
      return;
    }
    if (key === "c") {\n      event.preventDefault();\n      this.scene.events.emit("craft");\n      return;\n    }\n    if (key === "c") {
      event.preventDefault();
      this.scene.events.emit("craft");
      return;
    }
    if (!MOVEMENT_KEYS.has(key)) return;
    event.preventDefault();
    this.state = setKeyboardKey(this.state, key, true);
    this.updateCanvasState();
  };

  handleKeyUp = (event) => {
    const key = event.key.toLowerCase();
    if (!MOVEMENT_KEYS.has(key)) return;
    event.preventDefault();
    this.state = setKeyboardKey(this.state, key, false);
    this.updateCanvasState();
  };

  handlePointerDown = (pointer) => {
    if (pointer.wasTouch || pointer.button !== 0) return;
    this.state = beginMouseInput(this.state, pointer.id, {
      x: pointer.x,
      y: pointer.y,
    });
    this.updateCanvasState();
  };

  handlePointerMove = (pointer) => {
    if (this.state.mousePointerId === null) return;
    this.state = updateMouseInput(this.state, pointer.id, {
      x: pointer.x,
      y: pointer.y,
    });
    this.updateCanvasState();
  };

  handlePointerUp = (pointer) => {
    this.state = endMouseInput(this.state, pointer.id);
    this.updateCanvasState();
  };

  handleCancel = () => {
    this.state = cancelKeyboardMouseInput();
    this.updateCanvasState();
  };

  updateCanvasState() {
    const vector = getKeyboardMouseVector(this.state);
    const { dataset } = this.scene.game.canvas;
    dataset.keyboardMouseActive = String(
      this.state.pressedKeys.length > 0 || this.state.mousePointerId !== null,
    );
    dataset.keyboardMouseX = vector.x.toFixed(3);
    dataset.keyboardMouseY = vector.y.toFixed(3);
  }
}
