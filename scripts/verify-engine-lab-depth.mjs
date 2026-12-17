import { chromium } from "playwright";

const browser = await chromium.launch({
  args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader"]
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("http://127.0.0.1:4173/engine-lab-depth.html", { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__depthTestResult !== undefined, { timeout: 10000 });
  const result = await page.evaluate(() => window.__depthTestResult);
  if (pageErrors.length) throw new Error("Browser errors: " + pageErrors.join("; "));
  if (!result.supported) throw new Error("WebGL2 is unavailable in the CI browser: " + result.reason);
  if (!result.firstBuild || !result.cacheReuse || !result.versionRebuild || !result.invalidated ||
      result.chunkCountAfterInvalidate !== 0 || !result.perPixelDepthOcclusion ||
      !result.contextRestoreExtension || !result.contextRestored || !result.restoredPixelVisible ||
      !result.lruEvictedOldest || !result.lruKeptRecentlyUsed || !result.cacheWithinBudget ||
      result.cacheUsageAfterInvalidation !== 0) {
    throw new Error("WebGL2 depth-map acceptance failed: " + JSON.stringify(result));
  }
  console.log("WebGL2 depth-map prototype passed:", JSON.stringify(result));
} finally {
  await browser.close();
}
