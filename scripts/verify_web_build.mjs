import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const sourceRoot = path.resolve("web");
const read = relative => readFile(path.join(root, relative), "utf8");
async function walkFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walkFiles(absolute) : [absolute];
  }));
  return nested.flat();
}
const demoMarkers = ["Insulin","GFP Core","Digest Demo","Human beta-globin","sample-pills","sample-pill","data-sample","sampleButton","loadSample","SAMPLES","const SAMPLE"];
async function assertNoDemoContent(directory, label) {
  const files = await walkFiles(directory);
  for (const file of files) {
    const source = await readFile(file, "utf8");
    for (const marker of demoMarkers) {
      if (source.includes(marker)) throw new Error(label + " contains demo/sample marker " + marker + " in " + path.relative(directory, file));
    }
  }
  return files;
}
const sourceFiles = await assertNoDemoContent(sourceRoot, "web/");
const distFiles = await assertNoDemoContent(root, "dist/");
console.log("Demo-free source and production output:", sourceFiles.length, "web files;", distFiles.length, "dist files.");
const html = await read("index.html");
const app = await read("app.js");
const lab = await read("dna_lab.js");
const labPage = await read("dna-lab-simulators.html");
const molecularSuite = await read("dna_molecular_suite.html");
const labCss = await read("dna_lab.css");
const sw = await read("sw.js");
const css = await read("theme.css");
const manifest = JSON.parse(await read("manifest.json"));
for (const printToken of ["@page { size: A4; margin: 10mm 12mm; }","break-before: avoid !important","height: 112px !important","fill: #E9A33B !important","stroke: none !important",".legend-dot.orf-minus { background: #E9A33B !important; }"]) if (!css.includes(printToken)) throw new Error("Print report regression: missing " + printToken);

const requiredFiles = ["index.html","dna-lab-simulators.html","dna_molecular_suite.html","theme.css","animations.css","app.js","ui_animations.js","dna_lab.js","dna_lab.css","dna_engine.js","manifest.json","sw.js","assets/logo.svg","assets/pwa-192.svg","assets/pwa-512.svg","assets/pwa-maskable-512.svg"];
for (const relative of requiredFiles) { await access(path.join(root, relative)); console.log("OK", relative); }

if (!html.includes('rel="manifest" href="./manifest.json"')) throw new Error("index.html does not link the relative PWA manifest.");
if (!app.includes("syncEmbeddedLabLanguage") || !app.includes("dnaLabFrame?.contentWindow?.setLabLanguage?.(state.language)")) throw new Error("DNA Lab must use the shared app language controller.");
if (labPage.includes('id="btnEn"') || labPage.includes('id="btnBn"') || labPage.includes('class="header"') || !app.includes("setLabLanguage?.(state.language)")) throw new Error("DNA Lab must not duplicate the global header/language switcher.");
if (!labPage.includes("ATGGTGCACCTGACTCCTGAGGAGAAG") || !labPage.includes("ATGGTGCACCTGACTCCTGTGGAGAAG") || labPage.includes("ATGGTGCTCACTGACTCCTGAGGAGAAG")) throw new Error("Scientifically correct HBB Sickle Cell preset sequences are missing.");
if (!labPage.includes("selectedPos = 19") || !labPage.includes("Pos ${pos}: ${a} → ${b}")) throw new Error("HBB nucleotide 20 A → T must be selected in the mutation alignment.");
if (!labPage.includes("setLabTheme") || !app.includes("syncEmbeddedLabTheme()") || !labPage.includes(':root[data-theme="light"]')) throw new Error("Global light/dark theme is not synchronized with embedded DNA Lab.");
if (!html.includes('id="dnaLabWorkspace"') || !html.includes('id="dnaLabToggle"')) throw new Error("DNA Lab workspace navigation is missing.");
if (!labPage.includes('id="molecularSuiteFrame"') || !labPage.includes('src="./dna_molecular_suite"') || labPage.includes('src="./dna_molecular_suite.html"') || !molecularSuite.includes('id="crisprCanvas"') || !molecularSuite.includes('id="pcrCanvas"') || !molecularSuite.includes('id="forkCanvas"') || !molecularSuite.includes('id="plasmidCanvas"')) throw new Error("Four-module molecular animation suite is not integrated or its source is incomplete.");

if (!html.includes('src="./dna-lab-simulators"') || html.includes('src="./dna-lab-simulators.html"')) throw new Error("DNA Lab iframe must use Cloudflare Pages canonical extensionless URL.");
if (!app.includes(String.raw`/\/dna-lab-simulators(?:\.html)?\/?$/`)) throw new Error("Embedded DNA Lab readiness must accept Cloudflare canonical and legacy paths.");
if (!app.includes("analyzeDNA") || !app.includes("generateSummary") || !app.includes("validateSequence") || !app.includes("mode:state.mode")) throw new Error("Frontend is not wired to the DNA engine and summary generator.");
if (!html.includes('id="sequenceMode"') || !html.includes('value="RNA"') || !app.includes('validateSequence(raw,{mode:state.mode,language:state.language})')) throw new Error("Strict DNA/RNA mode and validation preflight are missing.");
if (labPage.includes('.replace(/[^ATGC]/g, "")') || !labPage.includes("validateLabDNA") || !labPage.includes("lab-validation-error") || !labPage.includes('import { validateSequence } from "./dna_engine.js";')) throw new Error("DNA Lab must reject invalid input without silent stripping.");
if (!lab.includes('import { validateSequence } from "../dna_engine.js";') || !lab.includes("validateDNASequence")) throw new Error("DNA Lab module does not use the shared strict validator.");
const engine = await read("dna_engine.js");
if (!engine.includes('allowIupac = false') || !engine.includes('const DNA_BASES = new Set(["A", "T", "G", "C"])') || !engine.includes('const RNA_BASES = new Set(["A", "U", "G", "C"])') || !engine.includes("invalidPositions")) throw new Error("Shared strict DNA/RNA validation layer is incomplete.");
const frontendSource = app + html;
for (const token of ["sixFrameToggle","sixFrame:state.sixFrame","downloadLabReport","printReport","gc-tooltip-pill","map-axis-labels","map-cut-pin","gel-ladder-band","Cleaning sequence","Calculating GC%","Scanning 6 frames","seq-box","Analyze Sequence","tab-btn-overview","fastaUploadButton","fastaFileInput","Paste DNA sequence or FASTA (>header)..."]) if (!frontendSource.includes(token)) throw new Error("Frontend regression: missing " + token);
if (!html.includes('accept=".fasta,.fa,.fna,.fas,.txt,text/plain"') || html.includes('id="sequenceInput" value=')) throw new Error("FASTA upload or empty initial sequence input contract failed.");
if (app.includes('void runAnalysis({scroll:false})')) throw new Error("Frontend must not auto-run analysis on initial load.");
if (html.includes('id="sampleButton"') || html.includes('class="sample-pill"')) throw new Error("Sample quick-load controls must not appear in production UI.");
if (!html.includes('id="resultsEmpty"') || !app.includes('$("#resultsEmpty").hidden=false;') || !app.includes('$("#resultsEmpty").hidden=true;')) throw new Error("Minimal empty Results state must be shown until successful analysis.");
if (!app.includes('file.text()') || !app.includes('tap Analyze Sequence')) throw new Error("FASTA upload must load locally without auto-analysis.");
if (await access(path.join(root,"tests")).then(()=>true,()=>false)) throw new Error("Tests/fixtures must never be copied into dist/.");
if (!html.includes('id="toast"') || !html.includes('class="scan-line"') || !html.includes('id="sixFrameToggle"') || !html.includes('id="downloadReport"')) throw new Error("Required input toggle, toast, scan, or report control is missing.");
if (app.includes("summaryLanguage") || html.includes("summaryLanguageEn") || html.includes("summaryLanguageBn") || html.includes("summary-mark")) throw new Error("Duplicate summary language controls or stray summary mark remain.");
if (!app.includes('new URL("./sw.js", import.meta.url)') || !app.includes("window.isSecureContext")) throw new Error("Service worker registration is missing relative URL or secure-context guard.");

const expected = {name:"DNA Analyzer",short_name:"DNA Analyzer",theme_color:"#0A1526",background_color:"#0A1526",display:"standalone",start_url:"./",scope:"./"};
for (const [key,value] of Object.entries(expected)) if (manifest[key] !== value) throw new Error("manifest.json expected " + key + "=" + JSON.stringify(value));

const iconSpecs = [
  {src:"./assets/pwa-192.svg",sizes:"192x192",purpose:"any",width:192},
  {src:"./assets/pwa-512.svg",sizes:"512x512",purpose:"any",width:512},
  {src:"./assets/pwa-maskable-512.svg",sizes:"512x512",purpose:"maskable",width:512}
];
for (const spec of iconSpecs) {
  const entry = manifest.icons.find(icon => icon.src === spec.src && icon.sizes === spec.sizes && icon.purpose === spec.purpose && icon.type === "image/svg+xml");
  if (!entry) throw new Error("Missing PWA manifest icon declaration: " + spec.src);
  const svg = await read(spec.src.slice(2));
  if (!svg.includes('width="' + spec.width + '" height="' + spec.width + '" '.trim()) || !svg.includes('viewBox="0 0 512 512"')) throw new Error("PWA icon dimensions/viewBox mismatch: " + spec.src);
}
const maskable = await read("assets/pwa-maskable-512.svg");
if (!maskable.includes('rx="0"') || !maskable.includes("scale(0.84)")) throw new Error("Maskable icon must use full-bleed background and inset safe-zone artwork.");

if (!sw.includes('const CACHE_PREFIX = "dna-analyzer-pwa-"') || !sw.includes('const CACHE_NAME = "dna-analyzer-pwa-v10"') || !sw.includes("cache.addAll(shellURLs)") || !sw.includes("caches.delete(key)") || !sw.includes("self.skipWaiting()") || !sw.includes("self.clients.claim()") || !sw.includes("new URL(asset, self.registration.scope)")) throw new Error("Service worker missing v6 cache invalidation, precache, skipWaiting, clients.claim, or old-cache cleanup.");
if (sw.includes("http://") || sw.includes("https://")) throw new Error("Service worker shell must not depend on external CDN URLs.");
console.log("PWA manifest, icon variants, offline shell and relative service-worker registration: PASS");
const visualChecks = [
  ["single-line logo and hamburger header", html.includes('id="menuToggle"') && html.includes('class="brand-name"') && css.includes(".brand-name{display:block;min-width:0;white-space:nowrap")],
  ["Deep Navy slide-out drawer", html.includes('id="sideDrawer"') && html.includes('id="drawerBackdrop"') && css.includes("body.drawer-open .side-drawer") && css.includes(".drawer-backdrop")],
  ["drawer language, theme and version controls", html.includes('id="languageToggle"') && html.includes('id="themeToggle"') && !html.includes("data-drawer-tool") && html.includes("V3.2")],
  ["runtime controls bind before lazy DNA Lab initialization", app.includes('$("#languageToggle").addEventListener("click"') && app.includes('$("#themeToggle").addEventListener("click"') && app.includes("function ensureDNALab()") && app.includes("window.__dnaAnalyzerReady=true")],
  ["helix sequence uses iterable array mapping", lab.includes("const points=[...windowSeq].map(") && !lab.includes("const points=windowSeq.map(")],
  ["hamburger icon has explicit high-contrast stroke", html.includes('stroke="#E8F4F8"') && css.includes("color:#E8F4F8")],
  ["drawer safe-area top padding is at least 20px", css.includes("padding:max(20px,env(safe-area-inset-top))")],
  ["RNA splicing and translation layout polish", lab.includes('drawBracket(e2,x1-12,h*.25,text("exon2")') && lab.includes('label(text("premRNA"),w*.5,h*.70') && !lab.includes('label(text("premRNA")+" · 21 nt"') && lab.includes("sy=h*.75") && lab.includes('label(text("mature")+" · 15 nt",w*.5,h*.83') && lab.includes("chainY=y-68")],
  ["dark radial canvas", labCss.includes("radial-gradient(ellipse at 48% 42%,#0F2138 0%,#07111F 76%)") && lab.includes("#0F2138")],
  ["single horizontal alignment scroller", labCss.includes(".lab-align-scroll{") && labCss.includes("overflow-x:auto") && lab.includes("lab-align-scroll")],
  ["codon amino-acid pills", labCss.includes(".lab-aa-pill.changed") && lab.includes("lab-aa-pill")],
  ["canvas scene components", lab.includes("const split=w*.59") && lab.includes("PRE_MRNA") && lab.includes("MATURE_MRNA") && lab.includes("RNA") && lab.includes("STOP · UAG")],
  ["reduced-motion and hidden-tab animation guards", lab.includes("reduce?.matches") && lab.includes("document.hidden")]
];
for (const [name, passed] of visualChecks) if (!passed) throw new Error("DNA Lab visual regression: " + name);
console.log("DNA Lab visual system, alignment layout and scientific canvas scenes: PASS");

