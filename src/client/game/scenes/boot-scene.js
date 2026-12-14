import Phaser from "phaser";
import { createStarterIsland } from "../../../shared/world/island";
import { createStarterCollectables, dropResource } from "../../../shared/world/collectable";
import { createPlayerEntity } from "../../../shared/player/player-entity";
import {
  addInventoryItem,
  createInventory,
  removeInventoryItem,
} from "../../../shared/player/inventory";
import { selectInteractionTarget } from "../../../shared/player/interaction-targeting";
import { loadGameState, saveGameState } from "../../../shared/player/game-save";
import { craftRecipe, STARTER_WORKBENCH } from "../../../shared/player/crafting";
import { placeBuildableObject } from "../../../shared/player/buildables";
import { collectResource } from "../../../shared/world/collectable";
import { resolvePlayerCollisions } from "../../../shared/player/player-collision";
import { getPlayerCameraOffset } from "../../../shared/player/player-camera";
import { createRenderLayout } from "../../../shared/world/island-decoration-layout";
import {
  combineMovementVectors,
  updatePlayerMovement,
} from "../../../shared/player/player-movement";
import { getKeyboardMouseVector } from "../../../shared/input/keyboard-mouse-input";
import { IslandRenderer } from "../renderers/island-renderer";
import { KeyboardMouseInput } from "../controls/keyboard-mouse-input";
import { VirtualJoystick } from "../controls/virtual-joystick";
import { PlayerRenderer } from "../renderers/player-renderer";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    this.island = createStarterIsland();
    this.collectables = createStarterCollectables(this.island);
    this.inventory = createInventory();
    this.player = createPlayerEntity("local-player", this.island);
    const startFresh = new URLSearchParams(window.location.search).get("fresh") === "1";
    const savedGame = startFresh ? null : loadGameState(this.island);
    if (savedGame) {
      this.inventory = savedGame.inventory;
      this.collectables = savedGame.collectables;
      this.placedObjects = savedGame.placedObjects ?? [];
      this.player.position = savedGame.playerPosition;
    }
    if (!savedGame) this.placedObjects = [];
    this.gameSaveLoaded = Boolean(savedGame);
    this.playerRenderer = new PlayerRenderer(this);
    this.islandRenderer = new IslandRenderer(this);
    this.virtualJoystick = new VirtualJoystick(this);
    this.keyboardMouseInput = new KeyboardMouseInput(this);
    this.events.on("interact", this.collectCurrentTarget, this);
    this.events.on("toggle-inventory", this.toggleInventory, this);
    this.events.on("craft", this.craftAtWorkbench, this);
    this.interactButton = this.add
      .text(0, 0, "ZOBRAŤ", {
        color: "#f7f3e8",
        backgroundColor: "#245b49",
        fontFamily: "system-ui, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        padding: { x: 16, y: 11 },
      })
      .setOrigin(0.5)
      .setDepth(1000)
      .setInteractive({ useHandCursor: true });
    this.interactButton.on("pointerdown", this.collectCurrentTarget, this);
    this.craftingButton = this.add
      .text(0, 0, "VYROBIŤ KOLÍKY ×2", {
        color: "#fff4df",
        backgroundColor: "#76502f",
        fontFamily: "system-ui, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        padding: { x: 10, y: 8 },
      })
      .setOrigin(0.5)
      .setDepth(1000)
      .setInteractive({ useHandCursor: true })
      .setVisible(false);
    this.craftingButton.on("pointerdown", this.craftAtWorkbench, this);
    this.shelterCraftingButton = this.add
      .text(0, 0, "VYROBIŤ PRÍSTREŠOK", {
        color: "#fff4df",
        backgroundColor: "#76502f",
        fontFamily: "system-ui, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        padding: { x: 9, y: 7 },
      })
      .setOrigin(0.5)
      .setDepth(1000)
      .setInteractive({ useHandCursor: true })
      .setVisible(false);
    this.shelterCraftingButton.on("pointerdown", this.craftShelterKit, this);
    this.placeShelterButton = this.add
      .text(0, 0, "POSTAVIŤ PRÍSTREŠOK", {
        color: "#fff4df",
        backgroundColor: "#315f49",
        fontFamily: "system-ui, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        padding: { x: 9, y: 7 },
      })
      .setOrigin(0.5)
      .setDepth(1000)
      .setInteractive({ useHandCursor: true })
      .setVisible(false);
    this.placeShelterButton.on("pointerdown", this.placeShelter, this);
    this.inventoryLabel = this.add
      .text(16, 16, "BATOH\n0/12", {
        color: "#f4ead7",
        backgroundColor: "#17251f",
        fontFamily: "system-ui, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        lineSpacing: 4,
        padding: { x: 10, y: 8 },
      })
      .setDepth(1000);
    this.inventoryToggle = this.add
      .text(16, 62, "OTVORIŤ BATOH", {
        color: "#f4ead7",
        backgroundColor: "#245b49",
        fontFamily: "system-ui, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        padding: { x: 9, y: 7 },
      })
      .setDepth(1000)
      .setInteractive({ useHandCursor: true });
    this.inventoryToggle.on("pointerdown", this.toggleInventory, this);
    this.inventoryPanel = this.add
      .rectangle(16, 98, 220, 112, 0x17251f, 0.96)
      .setOrigin(0)
      .setDepth(999)
      .setStrokeStyle(1, 0x789080, 0.9)
      .setVisible(false);
    this.inventoryDropButtons = [];
    this.inventoryContents = this.add
      .text(28, 110, "Batoh je prázdny.", {
        color: "#f4ead7",
        fontFamily: "system-ui, sans-serif",
        fontSize: "12px",
        lineSpacing: 5,
        wordWrap: { width: 194 },
      })
      .setDepth(1000)
      .setVisible(false);
    this.updateInventoryDebugData();
    this.game.canvas.dataset.gameSaveLoaded = String(this.gameSaveLoaded);
    this.title = this.add
      .text(0, 0, "A NEW WORLD AWAITS", {
        color: "#e8e4d7",
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        letterSpacing: 4,
      })
      .setOrigin(0.5);

    this.feedbackToast = this.add
      .text(0, 0, "", {
        color: "#f4ead7",
        backgroundColor: "#17251f",
        fontFamily: "system-ui, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        padding: { x: 13, y: 9 },
        align: "center",
        wordWrap: { width: Math.min(290, this.scale.width - 32) },
      })
      .setOrigin(0.5)
      .setDepth(1100)
      .setAlpha(0)
      .setVisible(false);

    this.drawIsland();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.drawIsland, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  update(time, delta) {
    const joystickVector = this.virtualJoystick?.state.vector ?? { x: 0, y: 0 };
    const keyboardVector = getKeyboardMouseVector(
      this.keyboardMouseInput?.state ?? { pressedKeys: [], mousePointerId: null },
    );
    const inputVector = combineMovementVectors(joystickVector, keyboardVector);
    const previousPosition = { ...this.player.position };
    const movedPlayer = updatePlayerMovement(this.player, inputVector, delta);
    const resolvedPlayer = resolvePlayerCollisions(
      { ...movedPlayer, previousPosition },
      this.island,
      { obstacles: this.placedObjects },
    );
    const playerState = { ...resolvedPlayer };
    delete playerState.previousPosition;
    this.player = playerState;
    this.interactionTarget = selectInteractionTarget(
      this.player,
      this.collectables.filter((entry) => !entry.collected),
      this.island,
    );
    this.game.canvas.dataset.interactionTarget = this.interactionTarget?.id ?? "";
    this.interactButton?.setVisible(Boolean(this.interactionTarget));
    this.game.canvas.dataset.interactionButtonVisible = String(Boolean(this.interactionTarget));
    this.interactButton?.setPosition(this.scale.width - 86, this.scale.height - 76);
    this.updateCraftingAvailability();
    const layout = createRenderLayout(this.island, this.scale.width, this.scale.height);
    const cameraOffset = getPlayerCameraOffset(
      this.player,
      layout,
      this.scale.width,
      this.scale.height,
    );
    this.islandRenderer?.setCameraOffset(cameraOffset);
    this.playerRenderer?.render(
      this.island,
      this.player,
      this.scale.width,
      this.scale.height,
      time,
      cameraOffset,
    );
  }

  updateCraftingAvailability() {
    const nearWorkbench =
      Math.hypot(
        this.player.position.x - STARTER_WORKBENCH.position.x,
        this.player.position.y - STARTER_WORKBENCH.position.y,
      ) <= 1.5;
    const hasDriftwood = this.inventory.slots.some(
      (slot) => slot.itemId === "driftwood" && slot.amount >= 1,
    );
    const available = nearWorkbench && hasDriftwood;
    this.craftingButton?.setVisible(available);
    this.craftingButton?.setPosition(this.scale.width - 116, this.scale.height - 132);
    this.game.canvas.dataset.craftingStationNearby = String(nearWorkbench);
    this.game.canvas.dataset.craftingReady = String(available);
    this.game.canvas.dataset.craftingButtonVisible = String(available);
    const hasShelterMaterials =
      this.inventory.slots.some((slot) => slot.itemId === "driftwood" && slot.amount >= 1) &&
      this.inventory.slots.some((slot) => slot.itemId === "wooden_peg" && slot.amount >= 2);
    const hasShelterKit = this.inventory.slots.some(
      (slot) => slot.itemId === "shelter_kit" && slot.amount >= 1,
    );
    this.shelterCraftingButton?.setVisible(nearWorkbench && hasShelterMaterials);
    this.shelterCraftingButton?.setPosition(this.scale.width - 126, this.scale.height - 178);
    this.placeShelterButton?.setVisible(hasShelterKit);
    this.placeShelterButton?.setPosition(this.scale.width - 126, this.scale.height - 178);
    this.game.canvas.dataset.shelterCraftingReady = String(nearWorkbench && hasShelterMaterials);
    this.game.canvas.dataset.shelterPlacementReady = String(hasShelterKit);
  }

  // Keep success and error cues brief, legible, and independent of audio assets.
  showFeedback(message, type = "success") {
    if (!this.feedbackToast || !this.game?.canvas) return;
    this.feedbackTimer?.remove(false);
    this.feedbackTween?.stop();

    const icon = type === "error" ? "!" : "✓";
    const targetY = Math.max(72, this.scale.height - 220);
    this.feedbackToast
      .setText(`${icon}  ${message}`)
      .setPosition(this.scale.width / 2, targetY + 10)
      .setBackgroundColor(type === "error" ? "#713d32" : "#245b49")
      .setScale(0.96)
      .setAlpha(0)
      .setVisible(true);
    this.game.canvas.dataset.feedbackMessage = message;
    this.game.canvas.dataset.feedbackType = type;
    this.game.canvas.dataset.feedbackIcon = icon;
    this.game.canvas.dataset.feedbackVisible = "true";

    this.feedbackTween = this.tweens.add({
      targets: this.feedbackToast,
      y: targetY,
      alpha: 1,
      scale: 1,
      duration: 160,
      ease: "Cubic.Out",
    });
    this.feedbackTimer = this.time.delayedCall(2200, () => {
      this.feedbackTween?.stop();
      this.feedbackTween = this.tweens.add({
        targets: this.feedbackToast,
        y: targetY - 8,
        alpha: 0,
        duration: 180,
        ease: "Cubic.In",
        onComplete: () => {
          this.feedbackToast?.setVisible(false);
          this.game.canvas.dataset.feedbackMessage = "";
          this.game.canvas.dataset.feedbackType = "";
          this.game.canvas.dataset.feedbackIcon = "";
          this.game.canvas.dataset.feedbackVisible = "false";
        },
      });
    });
  }

  showFailureFeedback(reason) {
    const messages = {
      "out-of-range": "Príď bližšie k pracovnému stolu.",
      "missing-materials": "Chýbajú materiály.",
      "inventory-full": "Batoh je plný.",
      "no-safe-ground": "Tu nie je bezpečné miesto na odhodenie.",
      "no-valid-ground": "Tu sa prístrešok nedá postaviť.",
      "invalid-placement": "Prístrešok sa nedá umiestniť.",
      "unknown-object": "Neznámy stavebný objekt.",
      "unknown-recipe": "Neznámy recept.",
    };
    this.showFeedback(messages[reason] ?? "Akcia sa nepodarila.", "error");
  }

  craftAtWorkbench() {
    const result = craftRecipe(this.inventory, "wooden-peg", this.player.position);
    this.game.canvas.dataset.craftingResult = result.reason ?? "crafted";
    if (!result.crafted) {
      this.showFailureFeedback(result.reason);
      return;
    }
    this.inventory = result.inventory;
    this.updateInventoryDebugData();
    this.persistGameState();
    this.game.canvas.dataset.lastCraftedItem = result.recipe.outputs[0].itemId;
    this.showFeedback("Vyrobené: Drevené kolíky ×2");
    this.drawIsland();
  }

  craftShelterKit() {
    const result = craftRecipe(this.inventory, "starter-shelter-kit", this.player.position);
    this.game.canvas.dataset.shelterCraftingResult = result.reason ?? "crafted";
    if (!result.crafted) {
      this.showFailureFeedback(result.reason);
      return;
    }
    this.inventory = result.inventory;
    this.updateInventoryDebugData();
    this.persistGameState();
    this.showFeedback("Vyrobená stavebná súprava: Prístrešok");
    this.updateCraftingAvailability();
  }

  placeShelter() {
    const result = placeBuildableObject(this.placedObjects, this.island, this.player.position);
    this.game.canvas.dataset.shelterPlacementResult = result.reason ?? "placed";
    if (!result.placed) {
      this.showFailureFeedback(result.reason);
      return;
    }
    const inventoryResult = removeInventoryItem(this.inventory, "shelter_kit", 1);
    if (inventoryResult.removed !== 1) {
      this.showFeedback("Stavebná súprava sa nenašla v batohu.", "error");
      return;
    }
    this.placedObjects = result.placedObjects;
    this.inventory = inventoryResult.inventory;
    this.updateInventoryDebugData();
    this.persistGameState();
    this.showFeedback("Prístrešok postavený.");
    this.drawIsland();
    this.updateCraftingAvailability();
  }

  collectCurrentTarget() {
    if (!this.interactionTarget) return;
    const inventoryResult = addInventoryItem(
      this.inventory,
      this.interactionTarget.itemId,
      this.interactionTarget.amount,
    );
    if (inventoryResult.remainder > 0) {
      this.game.canvas.dataset.inventoryFull = "true";
      this.showFeedback("Batoh je plný.", "error");
      return;
    }
    const result = collectResource(this.collectables, this.interactionTarget.id);
    if (!result.collected) return;
    this.inventory = inventoryResult.inventory;
    this.updateInventoryDebugData();
    this.game.canvas.dataset.inventoryFull = "false";
    this.collectables = result.collectables;
    this.persistGameState();
    this.game.canvas.dataset.lastCollectedItem = result.item.itemId;
    this.showFeedback("Získané: Konár ×1");
    this.interactionTarget = null;
    this.drawIsland();
  }

  persistGameState() {
    const saved = saveGameState(
      {
        playerPosition: this.player.position,
        inventory: this.inventory,
        collectables: this.collectables,
        placedObjects: this.placedObjects,
      },
      this.island,
    );
    this.game.canvas.dataset.gameSaveStatus = saved ? "saved" : "unavailable";
  }

  updateInventoryDebugData() {
    if (!this.game?.canvas || !this.inventory) return;
    this.game.canvas.dataset.inventoryItems = JSON.stringify(this.inventory.slots);
    this.game.canvas.dataset.inventoryUsedSlots = String(this.inventory.slots.length);
    this.game.canvas.dataset.inventoryCapacity = String(this.inventory.slotCapacity);
    const itemNames = {
      driftwood: "Konár",
      wooden_peg: "Drevený kolík",
      shelter_kit: "Prístrešok",
    };
    const totals = new Map();
    for (const slot of this.inventory.slots) {
      totals.set(slot.itemId, (totals.get(slot.itemId) ?? 0) + slot.amount);
    }
    const contents = [...totals].map(
      ([itemId, amount]) => `${itemNames[itemId] ?? itemId} ×${amount}`,
    );
    const label = [
      `BATOH  ${this.inventory.slots.length}/${this.inventory.slotCapacity}`,
      ...contents,
    ].join("\n");
    this.inventoryLabel?.setText(label);
    this.game.canvas.dataset.inventoryLabel = label;
    const details = contents.length ? contents.join("\n") : "Batoh je prázdny.";
    this.inventoryContents?.setText(details);
    for (const button of this.inventoryDropButtons ?? []) button.destroy();
    this.inventoryDropButtons = [];
    [...totals].forEach(([itemId, amount], index) => {
      const button = this.add
        .text(28, 146 + index * 34, `ODHODIŤ 1× ${itemNames[itemId] ?? itemId}`, {
          color: "#fff2e8",
          backgroundColor: "#754536",
          fontFamily: "system-ui, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          padding: { x: 8, y: 6 },
        })
        .setDepth(1001)
        .setInteractive({ useHandCursor: true });
      button.on("pointerdown", () => this.dropInventoryItem(itemId), this);
      button.setVisible(Boolean(this.inventoryOpen));
      this.inventoryDropButtons.push(button);
      button.setData("itemId", itemId);
      button.setData("amount", amount);
    });
    this.inventoryPanel?.setSize(220, Math.max(112, 94 + totals.size * 34));
    this.game.canvas.dataset.inventoryDropButtons = String(this.inventoryDropButtons.length);
    this.game.canvas.dataset.inventoryOpen = String(Boolean(this.inventoryOpen));
  }

  dropInventoryItem(itemId) {
    const worldResult = dropResource(
      this.collectables,
      this.island,
      this.player.position,
      itemId,
      1,
    );
    if (!worldResult.dropped) {
      this.game.canvas.dataset.dropFailed = "no-safe-ground";
      this.showFeedback("Tu nie je bezpečné miesto na odhodenie.", "error");
      return;
    }
    const result = removeInventoryItem(this.inventory, itemId, 1);
    if (result.removed !== 1) return;
    this.collectables = worldResult.collectables;
    this.inventory = result.inventory;
    this.persistGameState();
    this.game.canvas.dataset.lastDroppedItem = itemId;
    this.game.canvas.dataset.dropFailed = "";
    this.showFeedback("Predmet odhodený.");
    this.updateInventoryDebugData();
    this.drawIsland();
  }

  toggleInventory() {
    this.inventoryOpen = !this.inventoryOpen;
    this.inventoryPanel?.setVisible(this.inventoryOpen);
    this.inventoryContents?.setVisible(this.inventoryOpen);
    for (const button of this.inventoryDropButtons ?? []) button.setVisible(this.inventoryOpen);
    this.inventoryToggle?.setText(this.inventoryOpen ? "ZAVRIEŤ BATOH" : "OTVORIŤ BATOH");
    if (this.game?.canvas) this.game.canvas.dataset.inventoryOpen = String(this.inventoryOpen);
  }

  drawIsland() {
    const { width, height } = this.scale;
    const layout = createRenderLayout(this.island, width, height);
    const cameraOffset = getPlayerCameraOffset(this.player, layout, width, height);
    this.islandRenderer?.render(
      this.island,
      width,
      height,
      cameraOffset,
      this.collectables,
      this.placedObjects,
    );
    this.virtualJoystick?.resize(width, height);
    this.playerRenderer?.render(
      this.island,
      this.player,
      width,
      height,
      this.time?.now ?? 0,
      cameraOffset,
    );
    this.interactButton?.setPosition(width - 86, height - 76);
    this.feedbackToast?.setPosition(width / 2, height - 220);
    this.craftingButton?.setPosition(width - 116, height - 132);
    this.shelterCraftingButton?.setPosition(width - 126, height - 178);
    this.placeShelterButton?.setPosition(width - 126, height - 178);
    this.inventoryLabel?.setPosition(16, 16);
    this.inventoryToggle?.setPosition(16, 62);
    this.inventoryPanel?.setPosition(16, 98);
    this.inventoryContents?.setPosition(28, 110);
    this.inventoryDropButtons?.forEach((button, index) => button.setPosition(28, 146 + index * 34));
    this.title
      ?.setPosition(width * 0.5, height * 0.15)
      .setFontSize(Math.max(12, Math.min(20, width * 0.028)));
  }

  shutdown() {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.drawIsland, this);
    this.events.off("interact", this.collectCurrentTarget, this);
    this.events.off("toggle-inventory", this.toggleInventory, this);
    this.events.off("craft", this.craftAtWorkbench, this);
    this.inventoryToggle?.off("pointerdown", this.toggleInventory, this);
    this.craftingButton?.off("pointerdown", this.craftAtWorkbench, this);
    this.shelterCraftingButton?.off("pointerdown", this.craftShelterKit, this);
    this.placeShelterButton?.off("pointerdown", this.placeShelter, this);
    this.shelterCraftingButton?.destroy();
    this.placeShelterButton?.destroy();
    this.craftingButton?.destroy();
    this.feedbackTimer?.remove(false);
    this.feedbackTween?.stop();
    this.feedbackToast?.destroy();
    this.feedbackToast = undefined;
    this.inventoryToggle?.destroy();
    this.inventoryPanel?.destroy();
    this.inventoryContents?.destroy();
    for (const button of this.inventoryDropButtons ?? []) button.destroy();
    this.inventoryDropButtons = [];
    this.interactButton?.off("pointerdown", this.collectCurrentTarget, this);
    this.interactButton?.destroy();
    this.inventoryLabel?.destroy();
    this.inventoryLabel = undefined;
    this.interactButton = undefined;
    this.keyboardMouseInput?.destroy();
    this.keyboardMouseInput = undefined;
    this.virtualJoystick?.destroy();
    this.virtualJoystick = undefined;
    this.playerRenderer?.destroy();
    this.playerRenderer = undefined;
    this.islandRenderer?.destroy();
    this.islandRenderer = undefined;
    this.title = undefined;
    this.player = undefined;
    this.island = undefined;
    this.collectables = undefined;
    this.inventory = undefined;
  }
}
