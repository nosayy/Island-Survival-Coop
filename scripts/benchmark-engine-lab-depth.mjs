import { chromium } from "playwright";

const browser = await chromium.launch({
  args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader"]
});
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("http://127.0.0.1:4173/engine-lab-depth-benchmark.html", { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__depthBenchmarkResult !== undefined, { timeout: 30000 });
  const result = await page.evaluate(() => window.__depthBenchmarkResult);
  if (pageErrors.length) throw new Error("Browser errors: " + pageErrors.join("; "));
  if (!result.supported) throw new Error("Depth benchmark failed: " + JSON.stringify(result));
  if (result.results.length !== 2 || result.results.some(row =>
      ![500, 2000].includes(row.objects) ||
      !Number.isFinite(row.canvas2d.medianMs) ||
      !Number.isFinite(row.webgl2.medianSubmitMs) ||
      !row.webgl2.built || !row.webgl2.cacheReuse ||
      row.webgl2.drawCalls !== 1 || row.canvas2d.drawCalls !== row.objects)) {
    throw new Error("Depth benchmark acceptance failed: " + JSON.stringify(result));
  }
  console.log("Engine Lab Canvas2D/WebGL2 benchmark completed:", JSON.stringify(result));
} finally {
  await browser.close();
}
