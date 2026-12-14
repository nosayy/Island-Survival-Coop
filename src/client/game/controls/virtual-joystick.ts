import Phaser from "phaser";
import {
  beginTouchJoystick,
  cancelTouchJoystick,
  createTouchJoystickState,
  endTouchJoystick,
  updateTouchJoystick,
  type TouchJoystickState,
} from "../../../shared/input/touch-joystick";

const DEAD_ZONE = 0.16;

export class VirtualJoystick {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private state: TouchJoystickState = createTouchJoystickState();
  private radius = 48;
  private center = { x: 72, y: 72 };

  constructor(private readonly scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setScrollFactor(0).setDepth(1000);
    scene.input.on("pointerdown", this.handlePointerDown);
    scene.input.on("pointermove", this.handlePointerMove);
    scene.input.on("pointerup", this.handlePointerUp);
    scene.input.on("pointerupoutside", this.handlePointerUp);
    scene.input.on("gameout", this.handleCancel);
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize);
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.handleCancel);
    scene.game.events.on("blur", this.handleCancel);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy);

    this.scene.game.canvas.dataset.virtualJoystick = "ready";
    this.resize(scene.scale.width, scene.scale.height);
  }

  resize(width: number, height: number): void {
    this.state = cancelTouchJoystick();
    this.radius = Math.max(34, Math.min(50, width * 0.13));
    this.center = {
      x: this.radius + 28,
      y: height - this.radius - 28,
    };
    this.draw();
    this.updateCanvasState();
  }

  destroy = (): void => {
    this.scene.input.off("pointerdown", this.handlePointerDown);
    this.scene.input.off("pointermove", this.handlePointerMove);
    this.scene.input.off("pointerup", this.handlePointerUp);
    this.scene.input.off("pointerupoutside", this.handlePointerUp);
    this.scene.input.off("gameout", this.handleCancel);
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize);
    this.scene.events.off(Phaser.Scenes.Events.PAUSE, this.handleCancel);
    this.scene.game.events.off("blur", this.handleCancel);
    this.graphics.destroy();
    delete this.scene.game.canvas.dataset.virtualJoystick;
    delete this.scene.game.canvas.dataset.joystickActive;
    delete this.scene.game.canvas.dataset.joystickX;
    delete this.scene.game.canvas.dataset.joystickY;
  };

  private readonly handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (this.state.active) return;

    const distance = Math.hypot(pointer.x - this.center.x, pointer.y - this.center.y);
    if (distance > this.radius * 1.35) return;

    this.state = beginTouchJoystick(this.state, pointer.id, this.center);
    this.updateCanvasState();
    this.draw();
  };

  private readonly handlePointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.state.active) return;

    const pointerId = this.state.pointerId;
    if (pointerId === null) return;

    this.state = updateTouchJoystick(
      this.state,
      pointerId,
      { x: pointer.x, y: pointer.y },
      this.radius,
      DEAD_ZONE,
    );
    this.updateCanvasState();
    this.draw();
  };

  private readonly handlePointerUp = (pointer: Phaser.Input.Pointer): void => {
    this.state = endTouchJoystick(this.state, pointer.id);
    this.updateCanvasState();
    this.draw();
  };

  private readonly handleCancel = (): void => {
    this.state = cancelTouchJoystick();
    this.updateCanvasState();
    this.draw();
  };

  private readonly handleResize = (): void => {
    this.resize(this.scene.scale.width, this.scene.scale.height);
  };

  private updateCanvasState(): void {
    const { dataset } = this.scene.game.canvas;
    dataset.joystickActive = String(this.state.active);
    dataset.joystickX = this.state.vector.x.toFixed(3);
    dataset.joystickY = this.state.vector.y.toFixed(3);
  }

  private draw(): void {
    this.graphics.clear();
    this.graphics.fillStyle(0x0b1720, 0.48);
    this.graphics.fillEllipse(
      this.center.x,
      this.center.y,
      (this.radius + 14) * 2,
      (this.radius + 14) * 2,
    );
    this.graphics.lineStyle(2, 0xdbe7dc, 0.5);
    this.graphics.strokeEllipse(
      this.center.x,
      this.center.y,
      (this.radius + 14) * 2,
      (this.radius + 14) * 2,
    );
    this.graphics.fillStyle(0x8ca49b, 0.24);
    this.graphics.fillEllipse(
      this.center.x,
      this.center.y,
      this.radius * 2,
      this.radius * 2,
    );
    this.graphics.fillStyle(0xe4eee7, 0.82);
    this.graphics.fillEllipse(
      this.center.x + this.state.vector.x * this.radius,
      this.center.y + this.state.vector.y * this.radius,
      this.radius * 0.86,
      this.radius * 0.86,
    );
  }
}
