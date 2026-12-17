import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const outputDir="artifacts/screenshots";
await mkdir(outputDir,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1});
const errors=[];
page.on("pageerror",error=>errors.push(error.message));
await page.addInitScript(()=>{
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
    writeText:async text=>{window.__archipelagoDiagnostic=text;}
  }});
});
async function diagnostics() {
  await page.evaluate(()=>{window.__archipelagoDiagnostic="";});
  await page.locator("#tab-debug").click();
  await page.locator("#copy-report").click();
  await page.waitForFunction(()=>Boolean(window.__archipelagoDiagnostic),null,{timeout:3000});
  const report=JSON.parse(await page.evaluate(()=>window.__archipelagoDiagnostic));
  await page.locator("#tab-tests").click();
  return report;
}
const waitForFade=()=>page.waitForTimeout(1250);
function assert(condition,message){if(!condition)errors.push(message);}

try {
  await page.goto("http://127.0.0.1:4173/engine-lab.html",{waitUntil:"networkidle"});
  await page.waitForFunction(()=>/Floor\s*0\b/.test(document.querySelector("#stats")?.textContent??""),null,{timeout:10000});
  await waitForFade();

  const ground=await diagnostics();
  assert(ground.player.playerFloorLevel===0,"Player should start on the ground floor.");
  assert(ground.player.playerWZ===0,"Ground-floor WZ should be zero.");
  assert(ground.building.buildingPiecesCount>=150,"Three-storey villa has too few building pieces.");
  assert(ground.building.isInside===true&&ground.building.activeRoomId!==null,"Ground-floor room Flood-Fill was not assigned.");
  assert(Array.isArray(ground.building.floorCutouts)&&ground.building.floorCutouts.length===2,"Both stairwell cutouts should be present.");
  assert(ground.building.hiddenUpperFloors===2,"Ground-floor X-ray should hide both upper floors.");
  assert(ground.building.visibleFloors===1,"Only the ground floor should remain visible.");
  assert(ground.building.roofCulledCount>0,"X-ray did not fade out the roof.");
  assert(ground.building.fadedWallsCount>0,"Front walls did not fade.");
  assert(ground.building.floorCacheSurfaces>=4,"Per-floor/per-room static cache was not built.");
  await page.screenshot({path:`${outputDir}/engine-lab-villa-ground-floor.png`,animations:"disabled"});

  await page.locator("#door-toggle").click();
  await waitForFade();
  const doorOpen=await diagnostics();
  assert(doorOpen.building.doorsOpen===1,"Nearby door did not open.");
  await page.locator("#door-toggle").click();
  await waitForFade();
  const doorClosed=await diagnostics();
  assert(doorClosed.building.doorsOpen===0,"Nearby door did not close.");

  const stick=await page.locator("#move-stick").boundingBox();
  if(!stick) throw new Error("Movement stick is missing from Engine Lab.");
  const stickRadius=stick.width*.34;
  // Move back toward the opening from the lower landing to climb the E-facing stair.
  await page.mouse.move(stick.x+stick.width/2-stickRadius*.894427,
    stick.y+stick.height/2-stickRadius*.447214);
  await page.mouse.down();
  // Wait for the simulation to reach the stair endpoint instead of assuming
  // a fixed input duration; CI frame scheduling can vary between runners.
  let stickPressed=false;
  try {
    await page.mouse.move(stick.x+stick.width/2-stickRadius*.894427,
      stick.y+stick.height/2-stickRadius*.447214);
    await page.mouse.down();
    stickPressed=true;
    await page.waitForFunction(
      () => /Floor\s*1\b/.test(document.querySelector("#stats")?.textContent ?? ""),
      null,
      { timeout: 10000 }
    );
  } catch (error) {
    const hud=await page.locator("#stats").innerText();
    throw new Error(
      `Stair traversal did not reach Floor 1 / WZ 68.0 px within 10 seconds. HUD: ${hud}`,
      { cause:error }
    );
  } finally {
    if(stickPressed) await page.mouse.up();
  }
  await waitForFade();
  const first=await diagnostics();
  assert(first.player.playerFloorLevel===1,"Player did not traverse the lower staircase to floor 1.");
  assert(Math.abs(first.player.playerWZ-68)<2,`Stair interpolation stopped at ${first.player.playerWZ} px (progress ${first.player.stairProgress}, position ${first.player.x}, ${first.player.y}, onStairs ${first.player.onStairs}).`);
  assert(first.building.hiddenUpperFloors===1,"Floor 1 should hide only floor 2.");
  assert(first.building.visibleFloors===2,"Ground and first floors should remain visible.");
  assert(first.building.isInside===true&&first.building.activeRoomId!==null,"Room ID was not recalculated after stair traversal.");
  await page.screenshot({path:`${outputDir}/engine-lab-villa-first-floor.png`,animations:"disabled"});

  await page.locator("#building-toggle").click();
  await waitForFade();
  const hidden=await diagnostics();
  assert(hidden.building.visible===false,"Whole-building visibility toggle did not switch off.");
  assert(hidden.building.visibleFloors===0,"Hidden building should report zero visible floors.");
  assert(hidden.building.roofCulledCount===0,"Whole-building toggle must not be counted as X-ray roof culling.");

  await page.locator("#building-toggle").click();
  await waitForFade();
  const restored=await diagnostics();
  assert(restored.building.visible===true,"Whole-building visibility toggle did not restore the villa.");
  assert(restored.building.hiddenUpperFloors===1,"X-ray state did not resume after restoring the villa.");

  await page.locator("#spawn-villa").click();
  await waitForFade();
  const respawned=await diagnostics();
  assert(respawned.player.playerFloorLevel===0,"Spawn villa action did not reset the player to ground floor.");
  assert(respawned.building.buildingPiecesCount>=150,"Spawn villa action lost building parts.");
  await page.screenshot({path:`${outputDir}/engine-lab-villa-respawned.png`,animations:"disabled"});

  await page.locator("#scenario-behind").click();await waitForFade();
  const behind=await diagnostics();
  assert(behind.building.behindBuilding===true,"Behind-villa scenario must detect actual screen-space occlusion.");
  assert(behind.building.behindOccludedPieceCount>0,"Behind-villa scenario must identify the occluding pieces.");
  assert(behind.building.behindBuildingOccluded===true,"Behind-villa scenario must activate the player outline overlay.");
  assert(behind.building.behindCulledPieces===behind.building.behindOccludedPieceCount,"Only actual occluding pieces should be counted.");
  await page.locator("#scenario-outside").click();await waitForFade();
  const outside=await diagnostics();
  assert(outside.building.behindBuilding===false,"Front-side exterior scenario must not activate behind-building X-ray.");
  await page.locator("#panel-hide").click();
  for(const viewport of [{width:375,height:722},{width:834,height:375}]){
    await page.setViewportSize(viewport);await page.waitForTimeout(100);
    const toggle=await page.locator("#panel-toggle").boundingBox(),hint=await page.locator("#hint").boundingBox();
    if(!toggle||!hint)throw new Error("Mobile hint or show-controls button is missing.");
    const overlaps=toggle.x<hint.x+hint.width&&toggle.x+toggle.width>hint.x&&toggle.y<hint.y+hint.height&&toggle.y+toggle.height>hint.y;
    assert(!overlaps,`Show-controls button overlaps the movement hint at ${viewport.width}x${viewport.height}.`);
  }

  if(errors.length) throw new Error(errors.join("\n"));
  process.stdout.write("Three-storey villa, room flood-fill, doors, stair traversal, X-ray fade and floor cache checks passed.\n");
} finally {
  await browser.close();
}
