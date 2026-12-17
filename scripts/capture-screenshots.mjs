import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const baseUrl = process.env.GAME_URL ?? "http://127.0.0.1:4173/";
const outputDir = "artifacts/screenshots";
await mkdir(outputDir, { recursive: true });

const scenarios = [
  { name: "game-landscape", width: 834, height: 375, debug: false },
  { name: "game-portrait", width: 375, height: 812, debug: false },
  { name: "game-landscape-debug", width: 834, height: 375, debug: true },
  { name: "game-portrait-debug", width: 375, height: 812, debug: true },
  { name: "build-landscape", width: 834, height: 375, debug: false, build: true },
  { name: "build-portrait", width: 375, height: 812, debug: false, build: true },
  { name: "hut-landscape", width: 834, height: 375, debug: true, build: true, hut: true },
];

const browser = await chromium.launch({ headless: true });
const results = [];

try {
  for (const scenario of scenarios) {
    const context = await browser.newContext({
      viewport: { width: scenario.width, height: scenario.height },
      screen: { width: scenario.width, height: scenario.height },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];

    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const url = new URL(baseUrl);
    if (scenario.debug) url.searchParams.set("debug", "1");
    url.searchParams.set("screenshot", "1");

    await page.goto(url.toString(), { waitUntil: "networkidle", timeout: 45000 });
    await page.locator("#world").waitFor({ state: "visible", timeout: 15000 });
    await page.waitForFunction(() => {
      const canvas = document.querySelector("#world");
      return canvas instanceof HTMLCanvasElement && canvas.width > 0 && canvas.height > 0;
    }, { timeout: 15000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(1800);

    if (scenario.hut) {
      // Debug controls are hidden during Build Mode, so grant materials first.
      await page.locator("#debug-toggle").click();
      for (let grant = 0; grant < 5; grant += 1) {
        await page.locator("#debug-panel [data-debug-action=\"resources\"]").click();
      }
      await page.locator("#debug-close").click();
    }
    if (scenario.build) {
      await page.locator("#build-toggle").click();
      await page.waitForFunction(() =>
        document.body.classList.contains("build-mode") &&
        !document.querySelector("#build-panel").hidden &&
        !document.querySelector("#build-done").hidden
      );
      const hiddenHud = await page.evaluate(() => ({
        hotbar: getComputedStyle(document.querySelector(".hotbar")).display,
        actions: getComputedStyle(document.querySelector(".right-controls")).display,
        done: getComputedStyle(document.querySelector("#build-done")).display,
      }));
      if (hiddenHud.hotbar !== "none" || hiddenHud.actions !== "none" || hiddenHud.done === "none") {
        errors.push("Build mode did not hide gameplay HUD or show the exit action.");
      }
      const layout = await page.evaluate(() => {
        const panel = document.querySelector("#build-panel").getBoundingClientRect();
        const actions = document.querySelector(".build-actions").getBoundingClientRect();
        const joystick = document.querySelector(".joystick").getBoundingClientRect();
        return {
          panelHeight: panel.height,
          panelBottom: panel.bottom,
          viewportHeight: innerHeight,
          actionsBottom: actions.bottom,
          panelTop: panel.top,
          joystickBottom: joystick.bottom,
        };
      });
      if (layout.panelHeight > 205 || Math.abs(layout.panelBottom - layout.viewportHeight) > 2 ||
          layout.actionsBottom > layout.panelTop || layout.joystickBottom > layout.panelTop) {
        errors.push("Build catalog, action strip, and camera joystick overlap or exceed the compact panel layout.");
      }
      await page.locator("#build-categories [data-build-category='survival']").click();
      await page.waitForTimeout(80);
      if (await page.locator("#build-cards [data-build-select='chest']").count() !== 1 ||
          await page.locator("#build-cards [data-build-select='drying_rack']:disabled").count() !== 1) {
        errors.push("Survival category did not expose its implemented and unavailable cards correctly.");
      }
      await page.locator("#build-categories [data-build-category='vessel']").click();
      await page.waitForTimeout(80);
      if (await page.locator("#build-cards [data-build-select='anchor']:disabled").count() !== 1) {
        errors.push("Vessel category did not expose the anchor placeholder.");
      }
      await page.locator("#build-categories [data-build-category='templates']").click();
      await page.waitForTimeout(120);
      if (await page.locator("#build-cards [data-build-select='hut_2x2']").count() !== 1) {
        errors.push("Build templates category did not render the hut template.");
      }
      if (scenario.hut) {
        // Capture an actual placed hut, not only its catalog card.
        await page.locator("#build-categories [data-build-category='templates']").click();
        await page.locator("#build-cards [data-build-select='hut_2x2']").click();
        let validHutTarget = false;
        const world = page.locator("#world");
        // Search outward from the player/camera center so the placed hut stays
        // close enough to inspect after Build Mode returns the camera to the avatar.
        const centerX = scenario.width / 2;
        const centerY = scenario.height / 2;
        const candidates = [];
        for (let y = 55; y <= scenario.height - 225; y += 36) {
          for (let x = 70; x <= scenario.width - 70; x += 36) {
            const distance = Math.hypot(x - centerX, y - centerY);
            if (distance >= 78) candidates.push({ x, y, distance });
          }
        }
        candidates.sort((a, b) => a.distance - b.distance);
        for (const candidate of candidates) {
          await world.click({ position: { x: candidate.x, y: candidate.y } });
          await page.waitForTimeout(25);
          if (!(await page.locator("#build-place").isDisabled())) {
            validHutTarget = true;
            break;
          }
        }
        if (!validHutTarget) {
          errors.push("No clear land tile was found for the 2x2 hut template in the screenshot viewport.");
        } else {
          await page.locator("#build-place").click();
          await page.waitForTimeout(250);
        }
      } else {
        await page.locator("#build-categories [data-build-category='base']").click();
        await page.waitForTimeout(120);
      }
    }

    if (scenario.hut) {
      // Inspect the placed structure in normal gameplay, with the player camera
      // restored and the Build Mode ghost/catalog no longer covering the scene.
      await page.locator("#build-done").click();
      await page.waitForFunction(() => !document.body.classList.contains("build-mode"));
      await page.waitForTimeout(2600);
    }

    const screenshotPath = `${outputDir}/${scenario.name}.png`;
    await page.screenshot({ path: screenshotPath, animations: "disabled" });

    results.push({
      ...scenario,
      screenshot: screenshotPath,
      pageTitle: await page.title(),
      canvas: await page.locator("#world").evaluate((canvas) => ({
        width: canvas.width,
        height: canvas.height,
      })),
      errors,
    });

    if (scenario.build && !scenario.hut) {
      await page.locator("#build-done").click();
      await page.waitForFunction(() => !document.body.classList.contains("build-mode"));
    }
    if (scenario.build) {
      const restoredHotbar = await page.locator(".hotbar").evaluate((element) => getComputedStyle(element).display);
      if (restoredHotbar === "none") errors.push("Closing build mode did not restore the hotbar.");
      results[results.length - 1].errors = errors;
    }

    await context.close();
  }
  // Isolated engine-lab browser smoke test, separate from the production game.
  const labContext = await browser.newContext({
    viewport: { width: 834, height: 375 },
    screen: { width: 834, height: 375 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const labPage = await labContext.newPage();
  const labErrors = [];
  labPage.on("pageerror", (error) => labErrors.push(error.message));
  labPage.on("console", (message) => {
    if (message.type() === "error") labErrors.push(message.text());
  });
  const labUrl = new URL("engine-lab.html", baseUrl);
  await labPage.goto(labUrl.toString(), { waitUntil: "networkidle", timeout: 45000 });
  await labPage.locator("#lab").waitFor({ state: "visible", timeout: 15000 });
  await labPage.waitForFunction(() => {
    const canvas = document.querySelector("#lab");
    const stats = document.querySelector("#stats")?.textContent ?? "";
    return canvas instanceof HTMLCanvasElement && canvas.width > 0 && canvas.height > 0 &&
      stats.includes("FPS") && stats.includes("Floor");
  }, { timeout: 15000 });
  const initialFrame = await labPage.locator("#lab").evaluate((canvas) => canvas.toDataURL());
  await labPage.locator("#tab-camera").click();
  await labPage.locator("#zoom-in").click();
  await labPage.waitForTimeout(100);
  const zoomedFrame = await labPage.locator("#lab").evaluate((canvas) => canvas.toDataURL());
  if (initialFrame === zoomedFrame) labErrors.push("Engine Lab zoom button did not change the rendered frame.");
  await labPage.mouse.move(650, 250);
  await labPage.mouse.down();
  await labPage.mouse.move(690, 280, { steps: 8 });
  await labPage.waitForTimeout(300);
  await labPage.mouse.up();
  await labPage.waitForTimeout(100);
  const statsText = await labPage.locator("#stats").evaluate(element=>element.dataset.fullStats??element.textContent??"");
  const fpsValue = Number(statsText.match(/FPS: ([0-9.]+)/)?.[1] ?? 0);
  const updateValue = Number(statsText.match(/Update: ([0-9.]+) ms/)?.[1] ?? -1);
  const renderValue = Number(statsText.match(/Render: ([0-9.]+) ms/)?.[1] ?? -1);
  if (!statsText.includes("Render:") || !statsText.includes("Update:") ||
      fpsValue < 10 || updateValue < 0 || renderValue < 0 || !statsText.includes("Draw ops:") || !statsText.includes("Zoom:") ||
      !statsText.includes("Camera:") || !statsText.includes("Tile:")) {
    labErrors.push("Engine Lab performance and camera metrics are missing.");
  }
  await labPage.screenshot({ path: `${outputDir}/engine-lab-landscape.png`, animations: "disabled" });
  const beforeDebugFrame = await labPage.locator("#lab").evaluate((canvas) => canvas.toDataURL());
  await labPage.locator("#tab-debug").click();
  await labPage.locator("#debug-toggle").click();
  await labPage.waitForTimeout(80);
  if (await labPage.locator("#debug-toggle").getAttribute("aria-pressed") !== "true") {
    labErrors.push("Engine Lab debug overlay did not turn on.");
  }
  const debugFrame = await labPage.locator("#lab").evaluate((canvas) => canvas.toDataURL());
  if (debugFrame === beforeDebugFrame) labErrors.push("Engine Lab debug overlay did not change the canvas.");
  await labPage.screenshot({ path: `${outputDir}/engine-lab-debug-landscape.png`, animations: "disabled" });
  await labPage.locator("#stress-500").click();
  await labPage.waitForTimeout(700);
  const standardStressStats = await labPage.locator("#stats").evaluate(element=>element.dataset.fullStats??element.textContent??"");
  const standardGridCount = Number(standardStressStats.match(/Grid: (\d+)/)?.[1] ?? 0);
  if (standardGridCount < 500 || !standardStressStats.includes("Stress: 500") ||
      !standardStressStats.includes("Entity:") || !standardStressStats.includes("Update:") ||
      !standardStressStats.includes("Render:")) {
    labErrors.push("Engine Lab 500-entity stress test did not populate the spatial grid and timing metrics.");
  }
  await labPage.screenshot({ path: `${outputDir}/engine-lab-stress-500-landscape.png`, animations: "disabled" });
  await labPage.locator("#stress-2000").click();
  await labPage.waitForTimeout(1400);
  const heavyStressStats = await labPage.locator("#stats").evaluate(element=>element.dataset.fullStats??element.textContent??"");
  const heavyGridCount = Number(heavyStressStats.match(/Grid: (\d+)/)?.[1] ?? 0);
  if (heavyGridCount < 2000 || !heavyStressStats.includes("Stress: 2000") ||
      !heavyStressStats.includes("Entity:") || !heavyStressStats.includes("Update:") ||
      !heavyStressStats.includes("Render:") ||
      await labPage.locator("#stress-2000").getAttribute("aria-pressed") !== "true") {
    labErrors.push("Engine Lab 2,000-entity stress test did not populate the spatial grid and timing metrics.");
  }
  await labPage.screenshot({ path: `${outputDir}/engine-lab-stress-2000-landscape.png`, animations: "disabled" });
  await labPage.locator("#debug-toggle").click();
  await labPage.waitForTimeout(80);
  if (await labPage.locator("#debug-toggle").getAttribute("aria-pressed") !== "false") {
    labErrors.push("Engine Lab debug overlay did not turn off.");
  }
  const overlayOffFrame = await labPage.locator("#lab").evaluate((canvas) => canvas.toDataURL());
  if (overlayOffFrame === debugFrame) labErrors.push("Engine Lab debug overlay remained visible after turning it off.");
  await labPage.setViewportSize({ width: 375, height: 812 });
  await labPage.waitForTimeout(100);
  await labPage.screenshot({ path: `${outputDir}/engine-lab-portrait.png`, animations: "disabled" });
  results.push({
    name: "engine-lab-landscape",
    width: 834,
    height: 375,
    screenshot: `${outputDir}/engine-lab-landscape.png`,
    pageTitle: await labPage.title(),
    canvas: await labPage.locator("#lab").evaluate((canvas) => ({ width: canvas.width, height: canvas.height })),
    errors: labErrors,
  });
  await labContext.close();

} finally {
  await browser.close();
}

await writeFile(
  `${outputDir}/report.json`,
  JSON.stringify({ generatedAt: new Date().toISOString(), baseUrl, results }, null, 2),
);

for (const result of results) {
  console.log(`Captured ${result.screenshot} (${result.width}x${result.height})`);
  if (result.errors.length) console.error(`Browser errors in ${result.screenshot}: ${result.errors.join(" | ")}`);
}

if (results.some((result) => result.errors.length > 0)) {
  process.exitCode = 1;
}
