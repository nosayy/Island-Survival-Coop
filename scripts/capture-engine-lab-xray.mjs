import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const outputDir = "artifacts/screenshots";
await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
await page.addInitScript(() => {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async text => { window.__archipelagoDiagnostic = text; } }
  });
});

async function readDiagnostics() {
  await page.evaluate(() => { window.__archipelagoDiagnostic = ""; });
  await page.locator("#copy-report").click();
  await page.waitForFunction(() => Boolean(window.__archipelagoDiagnostic), null, { timeout: 3000 });
  return JSON.parse(await page.evaluate(() => window.__archipelagoDiagnostic));
}

try {
  await page.goto("http://127.0.0.1:4173/engine-lab.html", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#stats")?.textContent.includes("Entity:"), null, { timeout: 10000 });
  await page.waitForTimeout(150);

  const active = await readDiagnostics();
  if (active.building.buildingPiecesCount < 100) errors.push("Engine Lab did not create the expected large room building.");
  if (active.building.activeRoomId === null || !active.building.isInsideBuilding) errors.push("Player did not start inside a flood-filled room.");
  if (active.building.roofCulledCount <= 0) errors.push("X-ray did not hide any roof pieces in the active room.");
  if (active.building.visible !== true) errors.push("Building should be visible by default.");

  await page.screenshot({ path: `${outputDir}/engine-lab-xray-active-room.png`, animations: "disabled" });

  await page.locator("#building-toggle").click();
  const hidden = await readDiagnostics();
  if (hidden.building.visible !== false) errors.push("Building visibility toggle did not switch off.");
  if (hidden.building.roofCulledCount !== 0) errors.push("Roof X-ray count should be zero while the whole building is hidden.");

  await page.locator("#building-toggle").click();
  const restored = await readDiagnostics();
  if (restored.building.visible !== true) errors.push("Building visibility toggle did not restore the building.");
  if (restored.building.roofCulledCount <= 0) errors.push("X-ray roof culling did not resume after restoring the building.");

  await page.screenshot({ path: `${outputDir}/engine-lab-xray-restored.png`, animations: "disabled" });
  if (errors.length) throw new Error(errors.join("\n"));
  process.stdout.write("Engine Lab X-ray browser verification passed.\n");
} finally {
  await browser.close();
}
