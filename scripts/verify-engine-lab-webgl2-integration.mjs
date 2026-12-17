import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({
  args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader"]
});

try {
  const page = await browser.newPage({ viewport: { width: 834, height: 375 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:4173/engine-lab.html?renderer=webgl2-terrain", { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const state = window.__engineLabRendererState?.();
    return state?.active && state.chunkCount > 0 && state.stats.drawCalls > 0;
  }, { timeout: 20000 });

  const landscape = await page.evaluate(() => window.__engineLabRendererState());
  if (landscape.mode !== "webgl2-terrain" || landscape.cacheBytes <= 0 || landscape.cacheBytes > 64 * 1024 * 1024) {
    throw new Error("WebGL2 terrain integration reported invalid state: " + JSON.stringify(landscape));
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForFunction(() => {
    const state = window.__engineLabRendererState?.();
    return state?.active && state.stats.drawCalls > 0;
  }, { timeout: 10000 });
  const portrait = await page.evaluate(() => window.__engineLabRendererState());

  await page.setViewportSize({ width: 834, height: 375 });
  await page.waitForTimeout(100);
  await mkdir("artifacts/screenshots", { recursive: true });
  await page.locator("#lab").screenshot({ path: "artifacts/screenshots/engine-lab-webgl2-integration.png" });

  const fallbackPage = await browser.newPage({ viewport: { width: 834, height: 375 } });
  fallbackPage.on("pageerror", error => errors.push(error.message));
  await fallbackPage.goto("http://127.0.0.1:4173/engine-lab.html", { waitUntil: "networkidle" });
  const fallback = await fallbackPage.evaluate(() => window.__engineLabRendererState());
  if (fallback.mode !== "canvas2d" || fallback.active) {
    throw new Error("Default Canvas2D fallback was not preserved: " + JSON.stringify(fallback));
  }
  if (errors.length) throw new Error("Engine Lab browser errors: " + errors.join("; "));

  console.log("Engine Lab WebGL2 terrain integration passed:", JSON.stringify({
    landscape,
    portrait: { mode: portrait.mode, chunks: portrait.chunkCount, cacheBytes: portrait.cacheBytes },
    fallback
  }));
} finally {
  await browser.close();
}
