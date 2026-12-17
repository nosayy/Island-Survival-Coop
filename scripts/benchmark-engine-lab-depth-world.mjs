import { chromium } from "playwright";

const browser=await chromium.launch({
  args:["--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader"]
});
try {
  const page=await browser.newPage({viewport:{width:1000,height:850}});
  const pageErrors=[];
  page.on("pageerror",error=>pageErrors.push(error.message));
  await page.goto("http://127.0.0.1:4173/engine-lab-depth-world-benchmark.html",{waitUntil:"networkidle"});
  await page.waitForFunction(()=>window.__depthWorldBenchmarkResult!==undefined,{timeout:30000});
  const result=await page.evaluate(()=>window.__depthWorldBenchmarkResult);
  if(pageErrors.length)throw new Error("Browser errors: "+pageErrors.join("; "));
  if(!result.supported)throw new Error("Multi-chunk benchmark failed: "+JSON.stringify(result));
  const required=["allChunksVisible","dynamicPass","transparentPass","expectedDrawCalls","cameraMoved","cacheWithinBudget"];
  if(required.some(key=>result.acceptance[key]!==true)||
     !result.cacheReuse||result.webgl2.drawCallsPerFrame!==6||
     result.canvas2d.drawCallsPerFrame!==30||
     !Number.isFinite(result.canvas2d.medianMs)||
     !Number.isFinite(result.webgl2.medianSubmitMs)) {
    throw new Error("Multi-chunk benchmark acceptance failed: "+JSON.stringify(result));
  }
  console.log("Engine Lab multi-chunk camera benchmark completed:",JSON.stringify(result));
} finally {
  await browser.close();
}