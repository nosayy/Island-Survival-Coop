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

    await context.close();
  }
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
