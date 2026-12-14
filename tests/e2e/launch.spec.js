import { expect, test } from "@playwright/test";

async function startFreshGame(page) {
  await page.goto("/?fresh=1");
  await page.evaluate(() => localStorage.removeItem("island-survival-coop.save.v1"));
  await page.goto("/");
}

test("collects the nearby starter driftwood once with the E key", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-world-collectables", "3");
  await expect(canvas).toHaveAttribute("data-inventory-label", "BATOH  0/12");
  await expect(canvas).toHaveAttribute("data-interaction-target", "driftwood-01");
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute("data-world-collectables", "2");
  await expect(canvas).toHaveAttribute("data-last-collected-item", "driftwood");
  await expect(canvas).toHaveAttribute("data-feedback-message", "Získané: Konár ×1");
  await expect(canvas).toHaveAttribute("data-feedback-type", "success");
  await expect(canvas).toHaveAttribute("data-feedback-icon", "✓");
  await expect(canvas).toHaveAttribute("data-feedback-visible", "true");
  await expect(canvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"driftwood","amount":1}]',
  );
  await expect(canvas).toHaveAttribute("data-inventory-used-slots", "1");
  await expect(canvas).toHaveAttribute("data-inventory-label", "BATOH  1/12\nKonár ×1");
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute("data-world-collectables", "2");
});

test("shows a touch collect button and collects the nearby driftwood", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-interaction-button-visible", "true");
  await page.mouse.click(289, 646);
  await expect(canvas).toHaveAttribute("data-world-collectables", "2");
  await expect(canvas).toHaveAttribute("data-last-collected-item", "driftwood");
  await expect(canvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"driftwood","amount":1}]',
  );
});

test("opens and closes the inventory with the I key", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-inventory-open", "false");
  await page.keyboard.press("i");
  await expect(canvas).toHaveAttribute("data-inventory-open", "true");
  await page.keyboard.press("i");
  await expect(canvas).toHaveAttribute("data-inventory-open", "false");
});

test("opens the inventory from the touch interface", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await page.mouse.click(82, 72);
  await expect(canvas).toHaveAttribute("data-inventory-open", "true");
});

test("drops one item into the world and allows picking it up again", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-interaction-target", "driftwood-01");
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"driftwood","amount":1}]',
  );
  await page.keyboard.press("i");
  await expect(canvas).toHaveAttribute("data-inventory-open", "true");
  await expect(canvas).toHaveAttribute("data-inventory-drop-buttons", "1");
  await page.mouse.click(100, 158);
  await expect(canvas).toHaveAttribute("data-last-dropped-item", "driftwood");
  await expect(canvas).toHaveAttribute("data-feedback-message", "Predmet odhodený.");
  await expect(canvas).toHaveAttribute("data-inventory-items", "[]");
  await expect(canvas).toHaveAttribute("data-inventory-label", "BATOH  0/12");
  await expect(canvas).toHaveAttribute("data-world-collectables", "3");
  await expect(canvas).toHaveAttribute("data-interaction-target", /^dropped-driftwood-/);
  await page.screenshot({ path: "test-results/dropped-driftwood-mobile.png" });
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute("data-world-collectables", "2");
  await expect(canvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"driftwood","amount":1}]',
  );
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"driftwood","amount":1}]',
  );
  await expect(canvas).toHaveAttribute("data-world-collectables", "2");
});

test("restores collected resources and inventory after reloading the game", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-game-save-loaded", "false");
  await expect(canvas).toHaveAttribute("data-interaction-target", "driftwood-01");
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute("data-game-save-status", "saved");
  await expect(canvas).toHaveAttribute("data-inventory-label", "BATOH  1/12\nKonár ×1");
  await page.reload();
  const restoredCanvas = page.locator("#game-root canvas");
  await expect(restoredCanvas).toHaveAttribute("data-game-save-loaded", "true");
  await expect(restoredCanvas).toHaveAttribute("data-inventory-label", "BATOH  1/12\nKonár ×1");
  await expect(restoredCanvas).toHaveAttribute("data-world-collectables", "2");
});

test("renders and restores a placed starter shelter", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    localStorage.setItem(
      "island-survival-coop.save.v1",
      JSON.stringify({
        version: 2,
        playerPosition: { x: 12, y: 3 },
        inventory: { slotCapacity: 12, stackLimit: 99, slots: [] },
        collectables: [
          {
            id: "driftwood-01",
            itemId: "driftwood",
            amount: 1,
            position: { x: 12, y: 4 },
            collected: false,
          },
          {
            id: "driftwood-02",
            itemId: "driftwood",
            amount: 1,
            position: { x: 6, y: 4 },
            collected: false,
          },
          {
            id: "driftwood-03",
            itemId: "driftwood",
            amount: 1,
            position: { x: 16, y: 4 },
            collected: false,
          },
        ],
        placedObjects: [
          { id: "starter-shelter-1", typeId: "starter-shelter", position: { x: 13, y: 3 } },
        ],
      }),
    );
  });
  await page.goto("/");
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-game-save-loaded", "true");
  await expect(canvas).toHaveAttribute("data-world-buildables", "1");
  await page.screenshot({ path: "test-results/starter-shelter-desktop.png" });
  await page.setViewportSize({ width: 375, height: 722 });
  await expect(canvas).toHaveAttribute("data-world-buildables", "1");
  await page.screenshot({ path: "test-results/starter-shelter-mobile.png" });
  await page.reload();
  await expect(canvas).toHaveAttribute("data-world-buildables", "1");
  await page.screenshot({ path: "test-results/starter-shelter-restored.png" });
});

test("crafts two wooden pegs at the nearby workbench and persists the result", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-crafting-station", "starter-workbench");
  await expect(canvas).toHaveAttribute("data-crafting-station-nearby", "true");
  await expect(canvas).toHaveAttribute("data-crafting-ready", "false");
  await expect(canvas).toHaveAttribute("data-interaction-target", "driftwood-01");
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute("data-crafting-ready", "true");
  await expect(canvas).toHaveAttribute("data-crafting-button-visible", "true");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/workbench-ready-mobile.png" });
  await page.keyboard.press("c");
  await expect(canvas).toHaveAttribute("data-crafting-result", "crafted");
  await expect(canvas).toHaveAttribute("data-last-crafted-item", "wooden_peg");
  await expect(canvas).toHaveAttribute("data-feedback-message", "Vyrobené: Drevené kolíky ×2");
  await expect(canvas).toHaveAttribute("data-feedback-type", "success");
  await expect(canvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"wooden_peg","amount":2}]',
  );
  await expect(canvas).toHaveAttribute("data-inventory-label", "BATOH  1/12\nDrevený kolík ×2");
  await page.screenshot({ path: "test-results/workbench-crafting-mobile.png" });
  await page.reload();
  const restoredCanvas = page.locator("#game-root canvas");
  await expect(restoredCanvas).toHaveAttribute(
    "data-inventory-items",
    '[{"itemId":"wooden_peg","amount":2}]',
  );
});

test("shows clear error feedback when crafting without required materials", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");

  await expect(canvas).toHaveAttribute("data-crafting-station-nearby", "true");
  await expect(canvas).toHaveAttribute("data-crafting-ready", "false");
  await page.keyboard.press("c");

  await expect(canvas).toHaveAttribute("data-crafting-result", "missing-materials");
  await expect(canvas).toHaveAttribute("data-feedback-message", "Chýbajú materiály.");
  await expect(canvas).toHaveAttribute("data-feedback-type", "error");
  await expect(canvas).toHaveAttribute("data-feedback-icon", "!");
  await expect(canvas).toHaveAttribute("data-feedback-visible", "true");
  await expect(canvas).toHaveAttribute("data-inventory-items", "[]");
});

test("loads the game shell and renders the data-driven starter island", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  await expect(page).toHaveTitle("Island Survival Co-op");
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-island-id", "starter-island");
  await expect(canvas).toHaveAttribute("data-world-tiles", "384");
  await expect(canvas).toHaveAttribute("data-world-decorations", "6");
  await expect(page.getByText("Development build")).toBeVisible();
  await page.screenshot({ path: "test-results/starter-island-desktop.png" });
});

test("responds to joystick pointer movement and resets on release", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-virtual-joystick", "ready");
  const initialPlayerX = Number(await canvas.getAttribute("data-player-x"));
  await page.mouse.move(77, 645);
  await page.mouse.down();
  await page.mouse.move(126, 645);
  await expect(canvas).toHaveAttribute("data-joystick-active", "true");
  await expect(canvas).toHaveAttribute("data-joystick-x", "1.000");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-x")))
    .toBeGreaterThan(initialPlayerX);
  const speedBeforeRelease = Math.hypot(
    Number(await canvas.getAttribute("data-player-velocity-x")),
    Number(await canvas.getAttribute("data-player-velocity-y")),
  );
  await page.mouse.up();
  await expect(canvas).toHaveAttribute("data-joystick-active", "false");
  await expect(canvas).toHaveAttribute("data-joystick-x", "0.000");
  await expect
    .poll(async () =>
      Math.hypot(
        Number(await canvas.getAttribute("data-player-velocity-x")),
        Number(await canvas.getAttribute("data-player-velocity-y")),
      ),
    )
    .toBeLessThan(speedBeforeRelease);
  await expect(canvas).toHaveAttribute("data-player-motion", "idle");
});

test("maps keyboard and mouse drag to normalized movement input", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");

  await expect(canvas).toHaveAttribute("data-keyboard-mouse-ready", "true");
  await page.keyboard.down("w");
  await page.keyboard.down("d");
  await expect(canvas).toHaveAttribute("data-keyboard-mouse-x", "0.707");
  await expect(canvas).toHaveAttribute("data-keyboard-mouse-y", "-0.707");
  await page.keyboard.up("w");
  await expect(canvas).toHaveAttribute("data-keyboard-mouse-x", "1.000");
  await page.keyboard.up("d");
  await expect(canvas).toHaveAttribute("data-keyboard-mouse-active", "false");

  await page.mouse.move(220, 300);
  await page.mouse.down();
  await page.mouse.move(320, 300);
  await expect(canvas).toHaveAttribute("data-keyboard-mouse-x", "1.000");
  await page.mouse.up();
  await expect(canvas).toHaveAttribute("data-keyboard-mouse-x", "0.000");
});

test("moves the player with keyboard input and returns to idle on release", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  const initialX = Number(await canvas.getAttribute("data-player-x"));

  await page.keyboard.down("d");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-x")))
    .toBeGreaterThan(initialX);
  const speedBeforeRelease = Math.hypot(
    Number(await canvas.getAttribute("data-player-velocity-x")),
    Number(await canvas.getAttribute("data-player-velocity-y")),
  );
  await page.keyboard.up("d");
  await expect
    .poll(async () =>
      Math.hypot(
        Number(await canvas.getAttribute("data-player-velocity-x")),
        Number(await canvas.getAttribute("data-player-velocity-y")),
      ),
    )
    .toBeLessThan(speedBeforeRelease);
  await expect(canvas).toHaveAttribute("data-player-motion", "idle");
});

test("keeps the data-driven island rendered after a mobile resize", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 722 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-world-tiles", "384");
  await expect(canvas).toHaveAttribute("data-world-decorations", "6");
  await page.screenshot({ path: "test-results/starter-island-mobile.png" });
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(canvas).toHaveAttribute("data-world-tiles", "384");
  await expect(canvas).toHaveAttribute("data-world-decorations", "6");
});

test("stops the player at the shoreline instead of walking into water", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  const initialY = Number(await canvas.getAttribute("data-player-y"));

  // The deterministic starter spawn is on the northern beach; W moves toward the ocean.
  await page.keyboard.down("w");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-y")))
    .toBeLessThan(initialY - 0.5);
  // Screen-up maps diagonally into world space. Collision may block either
  // ground axis first while allowing the player to slide along the shoreline.
  await expect
    .poll(
      async () => {
        const velocityX = Math.abs(Number(await canvas.getAttribute("data-player-velocity-x")));
        const velocityY = Math.abs(Number(await canvas.getAttribute("data-player-velocity-y")));
        return Math.min(velocityX, velocityY);
      },
      { timeout: 15000 },
    )
    .toBeLessThan(0.001);
  await page.keyboard.up("w");
  await expect
    .poll(async () =>
      Math.hypot(
        Number(await canvas.getAttribute("data-player-velocity-x")),
        Number(await canvas.getAttribute("data-player-velocity-y")),
      ),
    )
    .toBeLessThan(0.001);
  const shorelineX = Number(await canvas.getAttribute("data-player-x"));
  const shorelineY = Number(await canvas.getAttribute("data-player-y"));
  expect(shorelineX).toBeGreaterThan(8.5);
  expect(shorelineX).toBeLessThan(9.5);
  expect(shorelineY).toBeGreaterThan(0);
  expect(shorelineY).toBeLessThan(1);
  await page.screenshot({ path: "test-results/player-shoreline-collision.png" });
  await page.waitForTimeout(350);
  expect(Number(await canvas.getAttribute("data-player-x"))).toBeCloseTo(shorelineX, 2);
  expect(Number(await canvas.getAttribute("data-player-y"))).toBeCloseTo(shorelineY, 2);
});

test("stops the player against the central rock formation", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");

  // The deterministic spawn is at (12, 3); screen-down advances toward
  // the central rock formation along the island ground axis.
  await page.keyboard.down("s");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-y")), { timeout: 15000 })
    .toBeGreaterThan(5.3);
  const rockEdgeY = Number(await canvas.getAttribute("data-player-y"));
  expect(rockEdgeY).toBeLessThan(7.5);
  await page.screenshot({ path: "test-results/player-rock-collision.png" });

  // Release input before asserting that the player has settled. While the key
  // is held, axis-separated collision resolution may slide along the rock edge.
  await page.keyboard.up("s");
  await expect
    .poll(
      async () => {
        const velocityX = Number(await canvas.getAttribute("data-player-velocity-x"));
        const velocityY = Number(await canvas.getAttribute("data-player-velocity-y"));
        return Math.hypot(velocityX, velocityY);
      },
      { timeout: 5000 },
    )
    .toBeLessThan(0.001);
  const settledY = Number(await canvas.getAttribute("data-player-y"));
  expect(settledY).toBeLessThan(7.5);
  await page.waitForTimeout(350);
  expect(Number(await canvas.getAttribute("data-player-y"))).toBeCloseTo(settledY, 2);
});

test("keeps the player inside the island boundary", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  // Moving west from the deterministic spawn reaches the western shoreline.
  await page.keyboard.down("a");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-x")), { timeout: 25000 })
    .toBeLessThan(5.1);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-velocity-x")))
    .toBe(0);
  const boundaryX = Number(await canvas.getAttribute("data-player-x"));
  // Screen-left maps to a north-west world vector; the western shoreline
  // is reached close to the first passable grid column.
  expect(boundaryX).toBeGreaterThan(1);
  expect(boundaryX).toBeLessThan(2);
  await page.screenshot({ path: "test-results/player-island-boundary.png" });
  await page.waitForTimeout(350);
  expect(Number(await canvas.getAttribute("data-player-x"))).toBeCloseTo(boundaryX, 1);
  await page.keyboard.up("a");
});
