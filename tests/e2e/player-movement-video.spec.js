import { expect, test } from "@playwright/test";

async function startFreshGame(page) {
  await page.goto("/?fresh=1");
  await page.evaluate(() => localStorage.removeItem("island-survival-coop.save.v1"));
  await page.goto("/");
}

test.use({ video: "on" });
test.setTimeout(120_000);

test("records an eight-direction player movement review", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("island-test-save-reset")) {
      localStorage.removeItem("island-survival-coop.save.v1");
      sessionStorage.setItem("island-test-save-reset", "1");
    }
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await startFreshGame(page);
  const canvas = page.locator("#game-root canvas");
  await expect(canvas).toHaveAttribute("data-world-tiles", "384");
  await expect(canvas).toHaveAttribute("data-player-motion", "idle");
  await page.addStyleTag({
    content: "#game-root canvas { transform: scale(1.8); transform-origin: center center; }",
  });
  await page.waitForTimeout(500);
  await canvas.focus();

  // The default spawn is close to the northern beach. Move into the open
  // interior first so all eight review directions have clear space.
  await page.keyboard.down("s");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-x")))
    .toBeGreaterThan(14.8);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-player-y")))
    .toBeGreaterThan(5.8);
  await page.keyboard.up("s");
  await expect
    .poll(async () =>
      Math.hypot(
        Number(await canvas.getAttribute("data-player-velocity-x")),
        Number(await canvas.getAttribute("data-player-velocity-y")),
      ),
    )
    .toBeLessThan(0.001);

  const movements = [
    { keys: ["w"], direction: "north" },
    { keys: ["w", "d"], direction: "north-east" },
    { keys: ["d"], direction: "east" },
    { keys: ["s", "d"], direction: "south-east" },
    { keys: ["s"], direction: "south" },
    { keys: ["s", "a"], direction: "south-west" },
    { keys: ["a"], direction: "west" },
    { keys: ["w", "a"], direction: "north-west" },
  ];

  for (const movement of movements) {
    await canvas.focus();
    const startX = Number(await canvas.getAttribute("data-player-x"));
    const startY = Number(await canvas.getAttribute("data-player-y"));

    for (const key of movement.keys) await page.keyboard.down(key);
    await expect(canvas).toHaveAttribute("data-keyboard-mouse-active", "true");
    await expect(canvas).toHaveAttribute("data-player-motion", "walking");
    await expect(canvas).toHaveAttribute("data-player-direction", movement.direction);
    await page.waitForTimeout(450);

    const endX = Number(await canvas.getAttribute("data-player-x"));
    const endY = Number(await canvas.getAttribute("data-player-y"));
    expect(Math.hypot(endX - startX, endY - startY)).toBeGreaterThan(0.005);

    for (const key of movement.keys) await page.keyboard.up(key);
    await page.waitForTimeout(180);
  }

  await expect(canvas).toHaveAttribute("data-player-motion", "idle");
  await expect
    .poll(async () =>
      Math.hypot(
        Number(await canvas.getAttribute("data-player-velocity-x")),
        Number(await canvas.getAttribute("data-player-velocity-y")),
      ),
    )
    .toBeLessThan(0.001);

  await page.screenshot({ path: "test-results/player-movement-review.png" });
});
