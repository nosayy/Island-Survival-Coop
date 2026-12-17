import { chromium } from "playwright";
const browser=await chromium.launch({args:["--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader"]});
try{
 const page=await browser.newPage({viewport:{width:800,height:600}}),errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.goto("http://127.0.0.1:4173/engine-lab-depth-elevation.html",{waitUntil:"networkidle"});
 await page.waitForFunction(()=>window.__elevationWzResult!==undefined,{timeout:10000});
 const result=await page.evaluate(()=>window.__elevationWzResult);
 if(errors.length)throw new Error("Browser errors: "+errors.join("; "));
 if(result.error||!result.allPassed)throw new Error("Elevation/WZ WebGL2 pixel test failed: "+JSON.stringify(result));
 console.log("WebGL2 elevation and WZ pixel test passed:",JSON.stringify(result));
}finally{await browser.close()}