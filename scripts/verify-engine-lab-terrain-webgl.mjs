import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const browser=await chromium.launch({args:["--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader"]});
try{
 const page=await browser.newPage({viewport:{width:1360,height:900}});
 const errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.goto("http://127.0.0.1:4173/engine-lab-terrain-webgl.html",{waitUntil:"networkidle"});
 await page.waitForFunction(()=>window.__terrainBridgeResult!==undefined,{timeout:15000});
 const result=await page.evaluate(()=>window.__terrainBridgeResult);
 if(errors.length)throw new Error("Browser errors: "+errors.join("; "));
 if(result.error||!result.allMatch||result.dynamicDrawCalls!==1||!result.dynamicVisible||!result.behindOccluded||!result.behindMatchesTerrain||!result.baselineMatchesCanvas||!result.cameraPanZoom?.match)throw new Error("Real terrain/dynamic depth/camera bridge failed: "+JSON.stringify(result));
 await mkdir("artifacts/screenshots",{recursive:true});
 await page.locator("#canvas2d").screenshot({path:"artifacts/screenshots/engine-lab-terrain-canvas2d.png"});
 await page.locator("#webgl2").screenshot({path:"artifacts/screenshots/engine-lab-terrain-webgl2.png"});
 console.log("Real Engine Lab terrain chunk bridge passed:",JSON.stringify(result));
}finally{await browser.close()}
