import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../dist");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
    if(!pathname.startsWith("/"))throw Error("Invalid path");
    // Match Cloudflare Pages' canonical 308 redirect for standalone HTML files.
    if(pathname==="/dna-lab-simulators.html"){res.writeHead(308,{Location:"/dna-lab-simulators","Cache-Control":"no-store"});res.end();return;}
    if(pathname==="/dna_molecular_suite.html"){res.writeHead(308,{Location:"/dna_molecular_suite","Cache-Control":"no-store"});res.end();return;}
    let target=path.resolve(root,"."+pathname);
    if(!target.startsWith(root))throw Error("Invalid path");
    let file;
    try{const info=await stat(target);file=info.isDirectory()?path.join(target,"index.html"):target;}
    catch{const htmlTarget=target+".html";const info=await stat(htmlTarget);if(!info.isFile())throw Error("Not a file");file=htmlTarget;}
    res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});
    res.end(await readFile(file));
  }catch{res.writeHead(404);res.end("Not found");}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"allow"});
  const page=await context.newPage();
  page.on("console",m=>{if(m.type()==="error")errors.push("console.error: "+m.text());});
  page.on("pageerror",e=>errors.push("pageerror: "+e.message));
  await page.goto(url,{waitUntil:"networkidle"});
  await page.waitForFunction(()=>window.__dnaAnalyzerReady===true);
  await page.evaluate(()=>navigator.serviceWorker?.ready);
  await page.reload({waitUntil:"networkidle"});
  await page.waitForFunction(()=>window.__dnaAnalyzerReady===true&&!!navigator.serviceWorker?.controller,{timeout:15000});

  const header=await page.locator(".topbar").evaluate(el=>({width:el.getBoundingClientRect().width,scroll:el.scrollWidth,brandRight:el.querySelector(".brand").getBoundingClientRect().right,menuLeft:el.querySelector("#menuToggle").getBoundingClientRect().left,stroke:el.querySelector("#menuToggle svg").getAttribute("stroke")}));
  if(header.scroll>header.width+1||header.brandRight>=header.menuLeft||header.stroke!=="#E8F4F8")throw Error("Mobile header regression: "+JSON.stringify(header));

  await page.locator("#menuToggle").click();
  await page.waitForFunction(()=>document.body.classList.contains("drawer-open")&&document.querySelector("#sideDrawer")?.getAttribute("aria-hidden")==="false",{timeout:3000});
  await page.locator("#sideDrawer").waitFor({state:"visible"});
  const drawerPad=await page.locator("#sideDrawer").evaluate(el=>getComputedStyle(el).paddingTop);
  if(parseFloat(drawerPad)<20)throw Error("Drawer safe-area top padding too small: "+drawerPad);
  const dnaRow=page.locator("#dnaLabToggle"),dnaChips=page.locator("#dnaLabSubnav");
  if(await dnaRow.getAttribute("aria-expanded")!=="false"||await dnaChips.getAttribute("aria-hidden")!=="true"||await dnaChips.isVisible())throw Error("DNA Lab accordion must open collapsed");
  await page.locator("#dnaLabToggle .drawer-chevron").click();
  if(await dnaRow.getAttribute("aria-expanded")!=="true"||await dnaChips.getAttribute("aria-hidden")!=="false")throw Error("DNA Lab chevron click must expand accordion with aria-expanded");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#dnaLabToggle .drawer-chevron")).transform==="matrix(0, 1, -1, 0, 0, 0)");
  const chipGrid=await dnaChips.evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(" ").length,paddingLeft:getComputedStyle(el).paddingLeft,rowPadding:getComputedStyle(document.querySelector("#dnaLabToggle")).paddingLeft,items:[...el.children].map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};})}));
  if(chipGrid.columns!==4||chipGrid.paddingLeft!==chipGrid.rowPadding||chipGrid.items.length!==7||chipGrid.items.some((b,i)=>i>0&&b.top<chipGrid.items[i-1].top-1))throw Error("DNA Lab quick-jump grid is not balanced/aligned: "+JSON.stringify(chipGrid));
  await page.locator("#dnaLabToggle").click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#dnaLabSubnav")).visibility==="hidden");
  if(await dnaRow.getAttribute("aria-expanded")!=="false"||await dnaChips.isVisible())throw Error("Clicking DNA Lab row must collapse its quick-jump accordion");
  await page.locator("#dnaLabToggle").click();
  if(await dnaRow.getAttribute("aria-expanded")!=="true")throw Error("DNA Lab accordion could not re-expand");

  await page.locator("#languageToggle").click();
  if(await page.locator("html").getAttribute("lang")!=="bn"||(await page.locator('[data-i18n="inputLabel"]').textContent()).trim()!=="ইনপুট")throw Error("EN→বাংলা toggle failed");
  await page.locator("#languageToggle").click();
  if(await page.locator("html").getAttribute("lang")!=="en"||(await page.locator('[data-i18n="inputLabel"]').textContent()).trim()!=="INPUT")throw Error("বাংলা→EN toggle failed");
  await page.locator("#themeToggle").click();
  if(await page.locator("body").getAttribute("data-theme")!=="dark"||await page.locator("#themeToggle").getAttribute("aria-pressed")!=="false"||await page.locator("#themeIcon svg circle").count()!==0)throw Error("Dark theme must show Moon icon and inactive switch");
  await page.locator("#themeToggle").click();
  if(await page.locator("body").getAttribute("data-theme")!=="light"||await page.locator("#themeToggle").getAttribute("aria-pressed")!=="true"||await page.locator("#themeIcon svg circle").count()!==1)throw Error("Light theme must show Sun icon and active switch");

  await page.locator('[data-lab-tool="helix"]').click();
  await page.locator("#sideDrawer").waitFor({state:"hidden",timeout:1500});
  if(await page.locator("#dnaLabWorkspace").isHidden())throw Error("DNA Lab Helix quick jump did not open the workspace");
  const lab=page.frameLocator("#dnaLabFrame");
  await lab.locator(".app").waitFor({state:"visible",timeout:8000});
  const framePath=await page.locator("#dnaLabFrame").evaluate(el=>new URL(el.contentWindow.location.href).pathname);
  if(!framePath.endsWith("/dna-lab-simulators"))throw Error("Iframe did not use Cloudflare's canonical extensionless route: "+framePath);
  const molecularLegacy=await page.request.get(url+"dna_molecular_suite.html",{maxRedirects:0});
  if(molecularLegacy.status()!==308||molecularLegacy.headers().location!=="/dna_molecular_suite")throw Error("Molecular suite legacy .html URL must redirect to its canonical extensionless route");
  if(await lab.locator(".tabs .tab-btn").count()!==7)throw Error("DNA Lab must expose one flat seven-module tab strip");
   // The seven-module strip must scroll horizontally on narrow phones without wrapping.
   for(const width of [320,360,390,520,768]){
     await page.setViewportSize({width,height:844});
     await page.waitForTimeout(80);
     const layout=await lab.locator(".tabs").evaluate(el=>{
       const buttons=[...el.querySelectorAll(".tab-btn")].map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};});
       const style=getComputedStyle(el);
       return {overflowX:style.overflowX,whiteSpace:style.whiteSpace,scrollbarWidth:style.scrollbarWidth,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,buttons};
     });
     if(layout.overflowX!=="auto"||layout.whiteSpace!=="nowrap"||layout.scrollbarWidth!=="none"||layout.buttons.length!==7||(width<=390&&layout.scrollWidth<=layout.clientWidth)||layout.buttons.some((b,i)=>Math.abs(b.top-layout.buttons[0].top)>1||(i>0&&b.left<layout.buttons[i-1].right-1)))throw Error("Seven-module horizontal strip layout broken at "+width+"px: "+JSON.stringify(layout));
   }
   await page.setViewportSize({width:390,height:844});

  // The drawer is the only language control; it drives all Lab simulator text.
  const labHeaderCount=await lab.locator(".header, .lang-switch, #btnEn, #btnBn").count();
  if(labHeaderCount!==0)throw Error("Duplicate inner DNA Lab header or language switcher remains");
  if(await lab.locator("html").getAttribute("lang")!=="en"||(await lab.locator('[data-tab="helix"]').textContent()).trim()!=="Helix")throw Error("Global English state did not initialize the embedded Lab");
  await page.locator("#menuToggle").click();
  await page.locator("#sideDrawer").waitFor({state:"visible"});
  await page.waitForFunction(()=>document.body.classList.contains("drawer-open"));
  const dnaRow=page.locator("#dnaLabToggle"),dnaChips=page.locator("#dnaLabSubnav");
  if(await dnaRow.getAttribute("aria-expanded")!=="false"||await dnaChips.getAttribute("aria-hidden")!=="true"||await dnaChips.isVisible())throw Error("DNA Lab accordion must open collapsed");
  await page.locator("#dnaLabToggle .drawer-chevron").click();
  if(await dnaRow.getAttribute("aria-expanded")!=="true"||await dnaChips.getAttribute("aria-hidden")!=="false")throw Error("DNA Lab chevron click must expand accordion with aria-expanded");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#dnaLabToggle .drawer-chevron")).transform==="matrix(0, 1, -1, 0, 0, 0)");
  const chipGrid=await dnaChips.evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(" ").length,paddingLeft:getComputedStyle(el).paddingLeft,rowPadding:getComputedStyle(document.querySelector("#dnaLabToggle")).paddingLeft,items:[...el.children].map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};})}));
  if(chipGrid.columns!==4||chipGrid.paddingLeft!==chipGrid.rowPadding||chipGrid.items.length!==7||chipGrid.items.some((b,i)=>i>0&&b.top<chipGrid.items[i-1].top-1))throw Error("DNA Lab quick-jump grid is not balanced/aligned: "+JSON.stringify(chipGrid));
  await page.locator("#dnaLabToggle").click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#dnaLabSubnav")).visibility==="hidden");
  if(await dnaRow.getAttribute("aria-expanded")!=="false"||await dnaChips.isVisible())throw Error("Clicking DNA Lab row must collapse its quick-jump accordion");
  await page.locator("#dnaLabToggle").click();
  if(await dnaRow.getAttribute("aria-expanded")!=="true")throw Error("DNA Lab accordion could not re-expand");
  await page.locator("#languageToggle").click();
  await page.waitForFunction(()=>document.querySelector("#dnaLabFrame")?.contentDocument?.documentElement?.lang==="bn",null,{timeout:5000}).catch(()=>{throw Error("Global বাংলা switch did not synchronize embedded DNA Lab");});
  if((await lab.locator('[data-tab="helix"]').textContent()).trim()!=="হেলিক্স")throw Error("Embedded Lab tab labels did not switch to বাংলা");
  await page.locator("#languageToggle").click();
  await page.waitForFunction(()=>document.querySelector("#dnaLabFrame")?.contentDocument?.documentElement?.lang==="en",null,{timeout:5000}).catch(()=>{throw Error("Global English switch did not synchronize embedded DNA Lab");});
  await page.locator("#themeToggle").click();
  await page.waitForFunction(()=>document.querySelector("#dnaLabFrame")?.contentDocument?.documentElement?.dataset.theme==="dark",null,{timeout:5000}).catch(()=>{throw Error("Global dark theme did not synchronize embedded Lab");});
  await page.locator("#themeToggle").click();
  await page.waitForFunction(()=>document.querySelector("#dnaLabFrame")?.contentDocument?.documentElement?.dataset.theme==="light",null,{timeout:5000}).catch(()=>{throw Error("Global light theme did not synchronize embedded Lab");});
  const labColors=await lab.locator("body, .card, .metrics").evaluateAll(els=>els.map(el=>getComputedStyle(el).backgroundColor));
  if(labColors[0]!=="rgb(243, 247, 250)"||labColors[1]!=="rgb(255, 255, 255)"||labColors[2]!=="rgb(237, 243, 247)")throw Error("Light theme surfaces were not applied inside DNA Lab: "+JSON.stringify(labColors));

  await page.locator("#drawerClose").click();
  await page.waitForTimeout(350);

  // Molecular suite: verify the four direct module links, host language sync, and immutable dark animation stages.
  await lab.locator('[data-tab="crispr"]').click();
  const suite=lab.frameLocator("#molecularSuiteFrame");
  await suite.locator("#crisprCanvas").waitFor({state:"visible",timeout:10000});
  const suitePath=await lab.locator("#molecularSuiteFrame").evaluate(el=>new URL(el.contentWindow.location.href).pathname);
  if(!suitePath.endsWith("/dna_molecular_suite"))throw Error("Molecular suite iframe must use Cloudflare's canonical extensionless route: "+suitePath);
  if(await suite.locator(".tabs, .tab-btn").count()!==0)throw Error("Nested Molecular Suite tab bar must be completely removed");
  if(await suite.locator(".header, .lang-switch, #btnEn, #btnBn").count()!==0)throw Error("Standalone Molecular Suite header/language switch must be removed");
  const suiteTabs=["crispr","pcr","fork","plasmid"];
  const canvasIds={crispr:"crisprCanvas",pcr:"pcrCanvas",fork:"forkCanvas",plasmid:"plasmidCanvas"};
  const baselineStage=await suite.locator("#plasmidCanvas").evaluate(el=>getComputedStyle(el.parentElement).backgroundImage);
  if(!baselineStage.includes("radial-gradient")||!baselineStage.includes("rgb(17, 34, 59)")||!baselineStage.includes("rgb(7, 16, 30)"))throw Error("Molecular animation stage lost its dark radial background: "+baselineStage);
  const assertSuiteTheme=async theme=>{
    const colors=await suite.locator("body").evaluate(el=>["body",".card","#panel-crispr > .card","#panel-crispr .metrics","#crisprStatus"].map(selector=>getComputedStyle(document.querySelector(selector)).backgroundColor));
    if(theme==="light"&&(colors[0]!=="rgb(243, 247, 250)"||colors[1]!=="rgb(255, 255, 255)"||colors[2]!=="rgb(255, 255, 255)"||colors[3]!=="rgb(247, 250, 252)"||colors[4]!=="rgb(247, 250, 252)"))throw Error("Molecular Suite light theme surfaces failed: "+JSON.stringify(colors));
    if(theme==="dark"&&(colors[0]!=="rgb(7, 14, 26)"||colors[1]!=="rgb(15, 25, 41)"||colors[2]!=="rgb(15, 25, 41)"))throw Error("Molecular Suite dark theme surfaces failed: "+JSON.stringify(colors));
  };
  const assertSuiteHeight=async()=>{
    const sizes=await lab.locator("#molecularSuiteFrame").evaluate(el=>({frame:el.getBoundingClientRect().height,content:el.contentDocument.documentElement.scrollHeight}));
    if(Math.abs(sizes.frame-sizes.content)>12)throw Error("Molecular Suite iframe has excess/insufficient blank height: "+JSON.stringify(sizes));
  };
  await assertSuiteHeight();
  const crisprButtons=await suite.locator("#panel-crispr .btn-row").evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(" ").filter(Boolean).length,buttons:[...el.children].map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};})}));
  if(crisprButtons.columns!==4||crisprButtons.buttons.length!==5||crisprButtons.buttons.slice(1).some((b,i)=>Math.abs(b.top-crisprButtons.buttons[1].top)>1||(i>0&&b.left<crisprButtons.buttons[i].right-1)))throw Error("CRISPR mobile step controls are not a balanced four-pill row: "+JSON.stringify(crisprButtons));
  const toggleDrawerControl=async selector=>{
    await page.locator("#menuToggle").click();
    await page.locator("#sideDrawer").waitFor({state:"visible"});
    await page.locator(selector).click();
    await page.locator("#drawerClose").click();
    await page.waitForTimeout(350);
  };
  const setLanguage=async language=>{
    if(await page.locator("html").getAttribute("lang")!==language){
      await toggleDrawerControl("#languageToggle");
      await page.waitForFunction(expected=>{const f=document.querySelector("#dnaLabFrame")?.contentDocument?.querySelector("#molecularSuiteFrame");return f?.contentDocument?.documentElement?.lang===expected;},language,{timeout:7000});
    }
  };
  const setTheme=async theme=>{
    if(await page.locator("body").getAttribute("data-theme")!==theme){
      await toggleDrawerControl("#themeToggle");
      await page.waitForFunction(expected=>document.body.dataset.theme===expected,theme,{timeout:5000});
    }
  };
  // Exercise every new module under both languages and both host themes (4 × 2 × 2 = 16 combinations).
  for(const language of ["en","bn"]){
    await setLanguage(language);
    for(const theme of ["light","dark"]){
      await setTheme(theme);
      await assertSuiteTheme(theme);
      await assertSuiteHeight();
      for(const name of suiteTabs){
        await suite.locator("body").evaluate((_,module)=>window.setLabModule(module),name);
        if(!await suite.locator("#panel-"+name+".active").isVisible())throw Error("Molecular suite module did not activate in "+language+"/"+theme+": "+name);
        const stage=await suite.locator("#"+canvasIds[name]).evaluate(el=>getComputedStyle(el.parentElement).backgroundImage);
        if(stage!==baselineStage)throw Error("Molecular stage background changed in "+language+"/"+theme+"/"+name);
      }
      const label=(await lab.locator('[data-tab="fork"]').textContent()).trim();
      if(label!==(language==="bn"?"ফর্ক":"Fork"))throw Error("Molecular suite language label mismatch in "+language+": "+label);
    }
  }
  await setLanguage("en");
  await setTheme("light");
  await page.waitForTimeout(320);
  await assertSuiteTheme("light");
  await suite.locator("body").evaluate(()=>window.setLabModule("crispr"));
  await assertSuiteHeight();
  await page.setViewportSize({width:320,height:844});
  await page.waitForTimeout(180);
  await assertSuiteHeight();
  const mobileSteps=await suite.locator("#panel-crispr .btn-row .pill-btn").evaluateAll(els=>els.map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));
  if(mobileSteps.length!==4||mobileSteps.some((b,i)=>i>0&&(Math.abs(b.top-mobileSteps[0].top)>1||b.left<mobileSteps[i-1].right-1)))throw Error("CRISPR step pills wrap or overlap at 320px: "+JSON.stringify(mobileSteps));
  await page.setViewportSize({width:390,height:844});

  await lab.locator('[data-tab="mutation"]').click();
  await lab.locator("#mPreset").selectOption("missense");
  const hbb=await lab.locator("#refInput, #sampleInput").evaluateAll(els=>els.map(el=>el.value));
  if(hbb[0]!=="ATGGTGCACCTGACTCCTGAGGAGAAG"||hbb[1]!=="ATGGTGCACCTGACTCCTGTGGAGAAG")throw Error("HBB Sickle Cell preset sequences are incorrect: "+JSON.stringify(hbb));
  const hbbProtein=await lab.locator("#alignGrid .aa-row").evaluateAll(rows=>rows.map(row=>Array.from(row.querySelectorAll(".aa-pill"),pill=>pill.textContent.trim())));
  const expectedRef=["Met","Val","His","Leu","Thr","Pro","Glu","Glu","Lys"],expectedSample=["Met","Val","His","Leu","Thr","Pro","Val","Glu","Lys"];
  if(JSON.stringify(hbbProtein[0])!==JSON.stringify(expectedRef)||JSON.stringify(hbbProtein[1])!==JSON.stringify(expectedSample))throw Error("HBB preset translation mismatch: "+JSON.stringify(hbbProtein));
  if((await lab.locator("#posInfo").textContent()).trim()!=="Pos 20: A → T")throw Error("HBB preset must highlight nucleotide 20 A → T");

  await lab.locator('[data-tab="helix"]').click();
  await lab.locator("#hSeqInput").fill("ATGR");
  await lab.locator(".lab-validation-error:visible").first().waitFor({state:"visible"});
  if((await lab.locator("#hGc").textContent()).trim()!=="—"||!(await lab.locator(".lab-validation-error:visible").first().textContent()).includes("R")||!(await lab.locator(".lab-validation-error:visible").first().textContent()).includes("4"))throw Error("Invalid helix DNA must show the invalid base and position and hide GC metrics");
  await lab.locator("#hSeqInput").fill("ATGCGTACGTAG");
  await lab.locator('[data-tab="mutation"]').click();
  await lab.locator("#refInput").fill("ATGM");
  await lab.locator(".lab-validation-error:visible").first().waitFor({state:"visible"});
  if((await lab.locator("#mBaseDiff").textContent()).trim()!=="—"||(await lab.locator("#alignGrid").textContent()).trim()!==""||!(await lab.locator(".lab-validation-error:visible").first().textContent()).includes("M")||!(await lab.locator(".lab-validation-error:visible").first().textContent()).includes("4"))throw Error("Invalid mutation DNA must report the character and position and clear all output");
  await lab.locator("#mPreset").selectOption("missense");

  // Expression simulator: pre-mRNA must be 21 nt and spliced mature mRNA 15 nt.
  await lab.locator('[data-tab="expression"]').click();
  await lab.locator("#exprPlayBtn").click(); // Pause autoplay so stage assertions are deterministic.
  const expressionSequences=await lab.locator("#exprCanvas").evaluate(el=>({pre:el.dataset.preMrna,mature:el.dataset.matureMrna}));
  if(expressionSequences.pre!=="AUGGUAGUAAGUCCUAAAUAG"||expressionSequences.mature!=="AUGGUACCUAAAUAG")throw Error("Expression sequence mismatch: "+JSON.stringify(expressionSequences));
  await lab.locator("#eModeSelect").selectOption("transcription");
  await lab.locator("#eProgress").evaluate(el=>{el.value="35.9";el.dispatchEvent(new Event("input",{bubbles:true}));});
  const transcriptionLength=(await lab.locator("#eMrna").textContent()).trim();
  if(transcriptionLength!=="21 nt")throw Error("Expression transcription must produce 21 nt pre-mRNA; got: "+transcriptionLength);
  await lab.locator("#eModeSelect").selectOption("splicing");
  const preSpliceLength=(await lab.locator("#eMrna").textContent()).trim();
  if(preSpliceLength!=="21 nt")throw Error("Expression splicing must begin with 21 nt pre-mRNA; got: "+preSpliceLength);
  await lab.locator("#eProgress").evaluate(el=>{el.value="64";el.dispatchEvent(new Event("input",{bubbles:true}));});
  const postSpliceLength=(await lab.locator("#eMrna").textContent()).trim();
  if(postSpliceLength!=="15 nt")throw Error("Expression splicing must leave 15 nt mature mRNA; got: "+postSpliceLength);
  await lab.locator("#eModeSelect").selectOption("translation");
  if((await lab.locator("#eMrna").textContent()).trim()!=="15 nt")throw Error("Expression translation must use 15 nt mature mRNA");

  const drawerQuickJumps=await page.locator("#sideDrawer [data-lab-tool]").evaluateAll(els=>els.map(el=>el.dataset.labTool));
  if(JSON.stringify(drawerQuickJumps)!==JSON.stringify(["helix","mutation","expression","crispr","pcr","fork","plasmid"]))throw Error("Drawer must contain seven ordered DNA Lab quick jumps: "+JSON.stringify(drawerQuickJumps));
  await page.locator("#menuToggle").click();
  await page.locator("#sideDrawer").waitFor({state:"visible"});
  if(await page.locator("#dnaLabToggle").getAttribute("aria-expanded")!=="false"||await page.locator("#dnaLabSubnav").isVisible())throw Error("DNA Lab accordion must reset to collapsed when drawer reopens");
  await page.locator("#dnaLabToggle").click();
  await page.locator('[data-lab-tool="plasmid"]').click();
  await page.locator("#sideDrawer").waitFor({state:"hidden",timeout:1500});
  await page.waitForFunction(()=>document.querySelector("#dnaLabFrame")?.contentDocument?.querySelector('[data-tab="plasmid"]')?.classList.contains("active"),null,{timeout:7000});
  if(!await lab.locator("#panel-molecular-suite.active").isVisible()||!await suite.locator("#panel-plasmid.active").isVisible())throw Error("Drawer Plasmid quick jump did not open the selected module");

  await page.locator("#menuToggle").click();
  await page.locator("#sideDrawer").waitFor({state:"visible"});
  await page.waitForFunction(()=>document.body.classList.contains("drawer-open"));
  await page.locator("#drawerAnalyzer").click();
  if(await page.locator("#analyzerInput").isHidden()||!await page.locator("#dnaLabWorkspace").isHidden())throw Error("Analyzer workspace navigation failed");

  // Strict DNA/RNA validation must block every result on invalid input.
  await page.locator("#sequenceMode").selectOption("DNA");
  await page.locator("#sequenceInput").fill("ATGR");
  await page.locator("#analyzeButton").click();
  await page.waitForFunction(()=>document.querySelector("#statusMessage")?.textContent.includes("'R' at 4"));
  if(!await page.locator("#results").isHidden())throw Error("Invalid DNA must not display analysis results");
  await page.locator("#sequenceMode").selectOption("RNA");
  await page.locator("#sequenceInput").fill("AUGGCUUAA");
  await page.locator("#analyzeButton").click();
  await page.waitForFunction(()=>!document.querySelector("#results")?.hidden,{timeout:5000});
  await page.waitForFunction(()=>document.querySelector("#kpiLength")?.textContent.trim()==="9",{timeout:5000});
  if((await page.locator("#proteinSequence").textContent()).trim()!=="MA")throw Error("Valid RNA analysis output mismatch");
  await page.locator("#sequenceInput").fill("AUGT");
  await page.locator("#analyzeButton").click();
  await page.waitForFunction(()=>document.querySelector("#statusMessage")?.textContent.includes("'T' at 4"));
  if(!await page.locator("#results").isHidden())throw Error("Invalid RNA must not display stale or new results");
  await page.locator("#sequenceMode").selectOption("DNA");
  await page.locator("#sequenceInput").fill("ATGC");
  await page.locator("#analyzeButton").click();
  await page.waitForFunction(()=>!document.querySelector("#results")?.hidden,{timeout:5000});

  await page.locator("#menuToggle").click();
  await page.locator("#sideDrawer").waitFor({state:"visible"});
  await page.locator("#drawerBackdrop").click({position:{x:8,y:400}});
  await page.waitForTimeout(320);
  if(await page.locator("#sideDrawer").isVisible())throw Error("Backdrop close failed");

  const cache=await page.evaluate(async()=>({keys:await caches.keys(),controller:!!navigator.serviceWorker.controller}));
  if(!cache.controller||!cache.keys.includes("dna-analyzer-pwa-v10")||cache.keys.includes("dna-analyzer-pwa-v6"))throw Error("SW cache upgrade failed: "+JSON.stringify(cache));

  await page.setViewportSize({width:1365,height:900});
  await page.locator("#menuToggle").click();
  if(!await page.locator("#sideDrawer").isVisible())throw Error("Desktop drawer failed");
  await page.locator("#drawerClose").click();
  await page.waitForTimeout(320);

  // The legacy .html deep link must follow Pages' 308 and still load the standalone lab.
  const legacyContext=await browser.newContext();const legacy=await legacyContext.newPage();
  const response=await legacy.goto(url+"dna-lab-simulators.html",{waitUntil:"networkidle"});
  if(response?.status()!==200||!legacy.url().endsWith("/dna-lab-simulators"))throw Error("Legacy .html route did not resolve to canonical DNA Lab URL: "+legacy.url());
  if((await legacy.title()).indexOf("Interactive Lab Simulators")<0)throw Error("Legacy route did not load the standalone DNA Lab page");

  if(errors.length)throw Error(errors.join("\\n"));
  console.log("PASS: mobile+desktop drawer; EN/বাংলা; dark/light with matching Sun/Moon state; seven-module horizontal navigation; collapsible DNA Lab accordion with aria-expanded, aligned 4-column chips and direct quick jumps; no nested Molecular Suite tab bar; 16 molecular language/theme/module combinations; legacy .html deep link; PWA cache v10; zero console/page errors.");
  await legacyContext.close();
  await context.close();
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
