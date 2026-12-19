import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../dist"),mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname),target=path.resolve(root,"."+pathname);if(!target.startsWith(root))throw Error("Invalid path");const info=await stat(target),file=info.isDirectory()?path.join(target,"index.html"):target;res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});res.end(await readFile(file));}catch{res.writeHead(404);res.end("Not found");}});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const browser=await chromium.launch({headless:true,args:["--no-sandbox"]}),url="http://127.0.0.1:"+server.address().port+"/",errors=[];
try{const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"allow"}),page=await context.newPage();page.on("console",m=>{if(m.type()==="error")errors.push("console.error: "+m.text());});page.on("pageerror",e=>errors.push("pageerror: "+e.message));
await page.goto(url,{waitUntil:"networkidle"});await page.waitForFunction(()=>window.__dnaAnalyzerReady===true);await page.evaluate(()=>navigator.serviceWorker?.ready);await page.reload({waitUntil:"networkidle"});await page.waitForFunction(()=>window.__dnaAnalyzerReady===true&&!!navigator.serviceWorker?.controller,{timeout:15000});
const hd=await page.locator(".topbar").evaluate(el=>({w:el.getBoundingClientRect().width,s:el.scrollWidth,b:el.querySelector(".brand").getBoundingClientRect().right,m:el.querySelector("#menuToggle").getBoundingClientRect().left}));if(hd.s>hd.w+1||hd.b>=hd.m)throw Error("Mobile header overflow: "+JSON.stringify(hd));
await page.locator("#menuToggle").click();
await page.waitForFunction(()=>document.body.classList.contains("drawer-open")&&document.querySelector("#sideDrawer")?.getAttribute("aria-hidden")==="false",{timeout:3000}).catch(async()=>{const state=await page.evaluate(()=>({body:document.body.className,hidden:document.querySelector("#sideDrawer")?.hidden,aria:document.querySelector("#sideDrawer")?.getAttribute("aria-hidden"),visibility:getComputedStyle(document.querySelector("#sideDrawer")).visibility,display:getComputedStyle(document.querySelector("#sideDrawer")).display,expanded:document.querySelector("#menuToggle")?.getAttribute("aria-expanded")}));throw Error("Drawer click handler did not open: "+JSON.stringify(state));});
await page.locator("#sideDrawer").waitFor({state:"visible",timeout:3000});
await page.locator("#languageToggle").click();if(await page.locator("html").getAttribute("lang")!=="bn"||(await page.locator('[data-i18n="inputLabel"]').textContent()).trim()!=="ইনপুট")throw Error("EN→বাংলা toggle failed");
await page.locator("#languageToggle").click();if(await page.locator("html").getAttribute("lang")!=="en"||(await page.locator('[data-i18n="inputLabel"]').textContent()).trim()!=="INPUT")throw Error("বাংলা→EN toggle failed");
await page.locator("#themeToggle").click();if(await page.locator("body").getAttribute("data-theme")!=="dark")throw Error("Dark theme failed");await page.locator("#themeToggle").click();if(await page.locator("body").getAttribute("data-theme")!=="light")throw Error("Light theme failed");
await page.locator("#dnaLabToggle").click();if(await page.locator("#dnaLabWorkspace").isHidden())throw Error("DNA Lab open failed");
for(const t of ["helix","mutation","expression"]){await page.locator('[data-lab-tab="'+t+'"]').click();if(await page.locator('[data-lab-panel="'+t+'"]').isHidden())throw Error("Lab tab failed: "+t);}
await page.locator("#labBack").click();if(await page.locator("#dnaLabWorkspace").isVisible())throw Error("Analyzer back navigation failed");
await page.locator("#menuToggle").click();await page.locator("#drawerAnalyzer").click();if(await page.locator("#analyzerInput").isHidden())throw Error("Sequence Analyzer nav failed");
for(const t of ["helix","mutation","expression"]){
 await page.locator("#menuToggle").click();
 await page.waitForFunction(()=>document.body.classList.contains("drawer-open"));
 await page.locator('[data-drawer-tool="'+t+'"]').click();
 await page.waitForFunction(tool=>{const w=document.querySelector("#dnaLabWorkspace"),p=document.querySelector('[data-lab-panel="'+tool+'"]');return w&&!w.hidden&&p&&!p.hidden;},t,{timeout:3000}).catch(async()=>{const state=await page.evaluate(tool=>({body:document.body.className,workspaceHidden:document.querySelector("#dnaLabWorkspace")?.hidden,panelHidden:document.querySelector('[data-lab-panel="'+tool+'"]')?.hidden,active:[...document.querySelectorAll("[data-lab-tab]")].filter(x=>x.classList.contains("active")).map(x=>x.dataset.labTab),labAria:document.querySelector("#dnaLabToggle")?.getAttribute("aria-pressed"),drawerHidden:document.querySelector("#sideDrawer")?.hidden}),t);throw Error("Drawer shortcut failed: "+tool+" "+JSON.stringify(state));});
}
await page.locator("#menuToggle").click();await page.locator("#drawerBackdrop").click({position:{x:8,y:400}});await page.waitForTimeout(300);if(await page.locator("#sideDrawer").isVisible())throw Error("Backdrop close failed");
const cache=await page.evaluate(async()=>({keys:await caches.keys(),controller:!!navigator.serviceWorker.controller}));if(!cache.controller||!cache.keys.includes("dna-analyzer-pwa-v4")||cache.keys.includes("dna-analyzer-pwa-v3"))throw Error("SW cache upgrade failed: "+JSON.stringify(cache));
await page.setViewportSize({width:1365,height:900});await page.locator("#menuToggle").click();if(!await page.locator("#sideDrawer").isVisible())throw Error("Desktop drawer failed");await page.locator("#drawerClose").click();await page.waitForTimeout(300);if(errors.length)throw Error(errors.join("\n"));
console.log("PASS: zero console.error/pageerror; mobile+desktop drawer; EN→বাংলা→EN; dark/light; DNA Lab; all 3 tools; SW cache v4.");await context.close();
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
