import { analyzeDNA, generateSummary, AA3, ENZYMES } from "./dna_engine.js";
import { animateValue, animateDonut, observeTabIndicator, copyText, scheduleElement } from "./ui_animations.js";

const $ = selector => document.querySelector(selector);
const state = { analysis:null, language:"en", summaryLanguage:"en", proteinFormat:"one", activeORF:null, selectedEnzyme:"" };
const SAMPLES = {
  insulin: ">Insulin coding demo · synthetic educational sequence\nATGGCCCTGCTGGCCCTGCTGGCCCTGGGCGCCCTGTACCTGGTGTGTGGCCAGCACCTGTGCGGCTCCCACCTGGTGGAGGCTCTCTACCTGGTGTGCGGCGAGCAGCTGCTGCAGCTGTAA",
  gfp: ">GFP core · synthetic educational sequence\nATGGTGAGCAAGGGCGAGGAGCTGTTCACCGGGGTGGTGCCCATCCTGGTCGAGCTGGACGGCGACGTAAACGGCCACAAGTTCAGCGTGTCCGGCGAGGGCGAGGGCGATGCCACCTACGGCAAGCTGACCCTGAAGTTCATCTGCACCACCGGCAAGCTGTAA",
  digest: ">Digest Demo · 3 complete ORFs + EcoRI, BamHI, HindIII, SmaI sites\nATGGCTGCTGCTGCTGCTGCTTAA GAATTC ACACACACACAC ATGGCCGCCGCCGCCGCCTAG GGATCC TGTGTGTGTGTG ATGGTTGTTGTTGTTGTTTGA AAGCTT ACACACACACAC CCCGGG"
};
const SAMPLE = SAMPLES.digest;
const CUTS = {
  EcoRI:{offset:1}, BamHI:{offset:1}, HindIII:{offset:1}, NotI:{offset:2},
  XhoI:{offset:1}, PstI:{offset:5}, KpnI:{offset:5}, SmaI:{offset:3}
};
const words = {
  en:{workspace:"BIOINFORMATICS WORKSPACE",title:"Understand your sequence.",subtitle:"Explore DNA composition, open reading frames and protein properties.",inputLabel:"INPUT",sequenceTitle:"DNA sequence",loadSample:"Load sample",analyze:"Analyze sequence",report:"ANALYSIS REPORT",copySummary:"Copy summary",fullSummary:"Full summary",overview:"Overview",map:"Map",protein:"Protein",gel:"Gel",length:"Length",expected:"expected composition",tm:"Tm estimate",orfsFound:"ORFs found",gcProfile:"Sliding-window GC profile",gcDisclaimer:"Expected GC% accounts for ambiguous IUPAC bases. The profile is descriptive, not a quality score.",linearMap:"Linear sequence map",orfList:"Complete ORFs",cutSites:"Restriction cut sites",proteinSequence:"Protein sequence",residues:"Residues",molecularWeight:"Average molecular weight",mwNote:"Average free amino-acid masses minus peptide-bond water loss. Unknown residues make total mass unavailable.",virtualGel:"Virtual restriction digest",enzyme:"Restriction enzyme",gelNote:"Virtual schematic only. Canonical cleavage offsets are used; this is not an experimental gel prediction.",educational:"Educational use only · Not for clinical decisions",copySuccess:"Summary copied.",copyError:"Could not copy summary.",empty:"Enter a DNA sequence first.",noORF:"No complete ORFs found.",unavailable:"Unavailable (ambiguous residue)",gcWindow:"bp window"},
  bn:{workspace:"বায়োইনফরমেটিক্স ওয়ার্কস্পেস",title:"আপনার DNA sequence বুঝুন।",subtitle:"DNA composition, open reading frame ও protein properties বিশ্লেষণ করুন।",inputLabel:"ইনপুট",sequenceTitle:"DNA sequence",loadSample:"নমুনা দিন",analyze:"বিশ্লেষণ করুন",report:"বিশ্লেষণ রিপোর্ট",copySummary:"সামারি কপি",fullSummary:"সম্পূর্ণ সামারি",overview:"সারসংক্ষেপ",map:"ম্যাপ",protein:"প্রোটিন",gel:"জেল",length:"দৈর্ঘ্য",expected:"প্রত্যাশিত composition",tm:"Tm অনুমান",orfsFound:"ORF সংখ্যা",gcProfile:"Sliding-window GC profile",gcDisclaimer:"Ambiguous IUPAC base-এর প্রত্যাশিত GC% দেখানো হয়েছে; এটি quality score নয়।",linearMap:"Linear sequence map",orfList:"সম্পূর্ণ ORF",cutSites:"Restriction cut site",proteinSequence:"Protein sequence",residues:"Residue সংখ্যা",molecularWeight:"গড় molecular weight",mwNote:"Average free amino-acid mass থেকে peptide-bond water loss বাদ দেওয়া হয়। অজানা residue থাকলে মোট mass নির্ণয় করা যায় না।",virtualGel:"Virtual restriction digest",enzyme:"Restriction enzyme",gelNote:"এটি একটি virtual schematic; canonical cleavage offset ব্যবহার করা হয়, experimental gel prediction নয়।",educational:"শিক্ষামূলক ব্যবহার · চিকিৎসা সিদ্ধান্তের জন্য নয়",copySuccess:"সামারি কপি হয়েছে।",copyError:"সামারি কপি করা যায়নি।",empty:"প্রথমে DNA sequence দিন।",noORF:"সম্পূর্ণ ORF পাওয়া যায়নি।",unavailable:"Unavailable (ambiguous residue)",gcWindow:"bp window"}
};
let disposeIndicator = null;

function registerServiceWorker(){
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  const workerURL = new URL("./sw.js", import.meta.url);
  const scopeURL = new URL("./", import.meta.url);
  navigator.serviceWorker.register(workerURL.href, { scope: scopeURL.pathname })
    .catch(error => console.warn("DNA Analyzer offline support could not be registered:", error));
}

function t(key){return words[state.language][key] || key;}
function setStatus(message, kind=""){const el=$("#statusMessage");el.textContent=message;el.className="status-message "+kind;}
function setLanguage(){
  document.documentElement.lang=state.language==="bn"?"bn":"en";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n; if(words[state.language][key]) el.textContent=t(key);});
  $("#languageToggle").textContent=state.language==="bn"?"EN":"বাংলা";
  if(state.analysis) renderAll();
}
function setTheme(theme){document.body.dataset.theme=theme;$("#themeIcon").textContent=theme==="dark"?"☀":"☾";const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==="dark"?"#07111F":"#0A1526";}
function switchTab(name){
  document.querySelectorAll(".tab").forEach(button=>{const active=button.dataset.tab===name;button.classList.toggle("active",active);button.setAttribute("aria-selected",String(active));});
  document.querySelectorAll(".tab-panel").forEach(panel=>{const active=panel.id==="tab-"+name;panel.classList.toggle("active",active);panel.hidden=!active;});
  disposeIndicator?.();disposeIndicator=observeTabIndicator($(".tabs"),$("#tabIndicator"));
}
function summaryHighlights(a){
  const gcLabel=a.gc>=50?(state.summaryLanguage==="bn"?"GC বেশি":"GC-rich"):(state.summaryLanguage==="bn"?"GC ভারসাম্যপূর্ণ":"Balanced GC");
  const cleanLabel=a.ambiguousCount?(state.summaryLanguage==="bn"?"Ambiguous":"Ambiguous"):(state.summaryLanguage==="bn"?"পরিষ্কার":"Clean");
  const enzymeCount=a.restrictionSites.length;
  $("#summaryHighlights").innerHTML=[gcLabel,cleanLabel,(state.summaryLanguage==="bn"?`${enzymeCount}টি enzymes`:`${enzymeCount} enzymes`)].map(label=>`<span class="summary-pill">${escapeHTML(label)}</span>`).join("");
  const names=a.restrictionSites.map(site=>site.name).join(", ");
  $("#summaryText").textContent=state.summaryLanguage==="bn"
    ? `${a.length} bp DNA sequence-এ GC content ${a.gc.toFixed(1)}%। এতে ${a.orfs.length}টি complete ORF এবং ${enzymeCount}টি restriction enzyme-এর cut site পাওয়া গেছে${names?` (${names})`:""}।`
    : `This ${a.length} bp DNA sequence has ${a.gc.toFixed(1)}% GC content, ${a.orfs.length} complete ORFs and cut sites for ${enzymeCount} restriction enzymes${names?` (${names})`:""}.`;
  $("#summaryTitle").textContent="Smart Analysis Summary";
  $("#summaryLanguageEn").classList.toggle("active",state.summaryLanguage==="en");
  $("#summaryLanguageBn").classList.toggle("active",state.summaryLanguage==="bn");
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderKpis(a){
  animateValue($("#kpiLength"),a.length,"",0);
  animateValue($("#kpiGc"),a.gc,"%",2);
  animateValue($("#kpiTm"),a.tm,"",2);
  animateValue($("#kpiOrfs"),a.orfs.length,"",0);
}
function gcWindows(sequence){
  const windowSize=Math.min(30,sequence.length), step=Math.max(1,Math.floor(windowSize/4)), rows=[];
  for(let start=0;start<sequence.length;start+=step){
    const fragment=sequence.slice(start,Math.min(sequence.length,start+windowSize));
    if(!fragment.length)continue;
    const counts={A:0,T:0,G:0,C:0};
    for(const symbol of fragment){const exp={A:["A"],T:["T"],G:["G"],C:["C"],R:["A","G"],Y:["C","T"],S:["G","C"],W:["A","T"],K:["G","T"],M:["A","C"],B:["C","G","T"],D:["A","G","T"],H:["A","C","T"],V:["A","C","G"],N:["A","C","G","T"]}[symbol];if(exp)for(const b of exp)counts[b]+=1/exp.length;}
    rows.push({start,end:start+fragment.length,gc:100*(counts.G+counts.C)/fragment.length});
    if(start+windowSize>=sequence.length)break;
  }
  return {rows,windowSize};
}
function renderGC(a){
  const {rows,windowSize}=gcWindows(a.sequence);$("#gcWindowLabel").textContent=windowSize+" "+t("gcWindow");
  if(!rows.length){$("#gcChart").innerHTML='<p class="empty-state">No GC profile available.</p>';return;}
  const W=760,H=190,L=38,R=12,T=12,B=28,innerW=W-L-R,innerH=H-T-B;
  const x=i=>L+(rows.length===1?innerW/2:i/(rows.length-1)*innerW),y=v=>T+(100-v)/100*innerH;
  const points=rows.map((p,i)=>x(i)+","+y(p.gc)).join(" ");
  const area=`${L},${T+innerH} ${points} ${L+innerW},${T+innerH}`;
  const grid=[0,25,50,75,100].map(v=>`<line class="grid-line" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-label" x="4" y="${y(v)+3}">${v}%</text>`).join("");
  const circles=rows.map((p,i)=>`<circle class="gc-hit" data-index="${i}" cx="${x(i)}" cy="${y(p.gc)}" r="9"/>`).join("");
  $("#gcChart").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sliding window expected GC percentage chart">${grid}<polygon class="gc-area" points="${area}"/><polyline id="gcLine" class="gc-line" points="${points}"/>${circles}<circle id="gcFocus" class="gc-focus" cx="${x(0)}" cy="${y(rows[0].gc)}" r="4"/><text id="gcTooltip" class="axis-label" x="${L}" y="10">${rows[0].start+1}–${rows[0].end}: ${rows[0].gc.toFixed(1)}%</text><text class="axis-label" x="${L}" y="${H-5}">1</text><text class="axis-label" x="${W-R}" y="${H-5}" text-anchor="end">${a.length} bp</text></svg>`;
  animateDonut($("#gcLine"),760);
  $("#gcChart").querySelectorAll(".gc-hit").forEach(hit=>hit.addEventListener("pointerenter",()=>{const i=Number(hit.dataset.index),p=rows[i],focus=$("#gcFocus"),tip=$("#gcTooltip");focus.setAttribute("cx",x(i));focus.setAttribute("cy",y(p.gc));tip.setAttribute("x",Math.min(W-160,Math.max(L,x(i))));tip.textContent=`${p.start+1}–${p.end}: ${p.gc.toFixed(1)}%`; }));
}
function cutPositions(a){return a.restrictionSites.flatMap(site=>site.hits.map(hit=>({name:site.name,motif:site.motif,position:hit+(CUTS[site.name]?.offset??0),siteStart:hit}))).filter(c=>c.position>0&&c.position<a.length).sort((x,y)=>x.position-y.position);}
function renderMap(a){
  $("#mapLength").textContent=a.length+" bp";$("#orfCount").textContent=a.orfs.length;
  const cuts=cutPositions(a),W=900,H=205,L=42,R=28,baseY=96,scale=(W-L-R)/Math.max(1,a.length),x=pos=>L+(pos-1)*scale;
  const orfBlocks=a.orfs.map((o,i)=>{const start=Math.min(o.genomicStart,o.genomicEnd),end=Math.max(o.genomicStart,o.genomicEnd),y=o.strand==="+"?baseY-27:baseY+15,width=Math.max(7,x(end)-x(start));return `<rect class="map-orf ${o.strand==="+"?"plus":"minus"}" data-orf="${i}" x="${x(start)}" y="${y}" width="${width}" height="12" rx="4" tabindex="0" role="button" aria-label="Select ORF ${i+1}, frame ${o.frame}"><title>ORF ${i+1} · ${o.strand} strand · ${o.genomicStart}–${o.genomicEnd} bp</title></rect>`;}).join("");
  const cutMarks=cuts.map(c=>`<g class="map-cut-pin" data-cut-name="${escapeHTML(c.name)}" data-cut-position="${c.position}" tabindex="0" role="button" aria-label="${escapeHTML(c.name)} cut site at ${c.position} bp"><line x1="${x(c.position)}" x2="${x(c.position)}" y1="45" y2="151"/><circle cx="${x(c.position)}" cy="45" r="5"/><title>${escapeHTML(c.name)} · ${c.position} bp</title></g>`).join("");
  $("#linearMap").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Linear DNA map with colored ORFs and restriction cut sites"><line class="map-track" x1="${L}" x2="${W-R}" y1="${baseY}" y2="${baseY}"/>${orfBlocks}${cutMarks}<text class="map-label" x="${L}" y="190">1 bp</text><text class="map-label" x="${W-R}" y="190" text-anchor="end">${a.length.toLocaleString()} bp</text></svg>`;
  $("#linearMap").querySelectorAll("[data-orf]").forEach(bar=>{const select=()=>{state.activeORF=Number(bar.dataset.orf);renderORFList(a);};bar.addEventListener("click",select);bar.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select();}});});
  $("#linearMap").querySelectorAll(".map-cut-pin").forEach(pin=>{const show=()=>showToast(`${pin.dataset.cutName} · ${pin.dataset.cutPosition} bp`);pin.addEventListener("click",show);pin.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show();}});});
  renderORFList(a);
  $("#cutSiteList").innerHTML=cuts.length?cuts.map(c=>`<div class="cut-row"><div><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.motif)}</small></div><strong>${c.position.toLocaleString()} bp</strong></div>`).join(""):'<p class="empty-state">No canonical restriction sites found.</p>';
}
function renderORFList(a){
  $("#orfList").innerHTML=a.orfs.length?a.orfs.map((o,i)=>`<div><button class="orf-row" data-orf-row="${i}" aria-expanded="${state.activeORF===i}"><span class="orf-main"><strong>ORF ${i+1} · Frame ${o.frame} · ${o.strand} strand</strong><small>${o.genomicStart}–${o.genomicEnd} · ${o.ntLen} nt · ${o.aaLen} aa</small></span><span aria-hidden="true">${state.activeORF===i?"−":"+"}</span></button>${state.activeORF===i?`<div class="orf-detail">Protein: <code>${escapeHTML(o.protein||"—")}</code><br>Average MW: ${o.mwAvailable===false?"Unavailable (ambiguous residue)":o.mwKDa.toFixed(3)+" kDa"}</div>`:""}</div>`).join(""):'<p class="empty-state">'+t("noORF")+'</p>';
  $("#orfList").querySelectorAll("[data-orf-row]").forEach(button=>button.addEventListener("click",()=>{const i=Number(button.dataset.orfRow);state.activeORF=state.activeORF===i?null:i;renderORFList(a);}));
}
function renderProtein(a){
  const formatted=state.proteinFormat==="three"?[...a.protein].map(aa=>AA3[aa]||"Xaa").join(" · "):a.protein.match(/.{1,10}/g)?.join(" ")||"—";
  $("#proteinSequence").textContent=formatted;$("#proteinLength").textContent=a.protein.length;
  const available=a.proteinMW.available&&Number.isFinite(a.proteinMW.mwDa);
  $("#proteinMW").textContent=available?a.proteinMW.mwDa.toFixed(2)+" Da · "+a.proteinMW.mwKDa.toFixed(4)+" kDa":t("unavailable");
  $("#proteinNotice").hidden=available;
  $("#oneLetter").classList.toggle("active",state.proteinFormat==="one");$("#threeLetter").classList.toggle("active",state.proteinFormat==="three");
}
function digestFragments(a,enzymeName){
  const enzyme=ENZYMES.find(e=>e.name===enzymeName);if(!enzyme)return [];
  const offset=CUTS[enzymeName]?.offset??0;
  const cuts=(a.restrictionSites.find(s=>s.name===enzymeName)?.hits||[]).map(hit=>hit+offset).filter(p=>p>0&&p<a.length).sort((x,y)=>x-y);
  const unique=[...new Set(cuts)];const boundaries=[0,...unique,a.length];const fragments=[];
  for(let i=1;i<boundaries.length;i++)fragments.push(boundaries[i]-boundaries[i-1]);
  return fragments.sort((x,y)=>y-x);
}
function renderGel(a){
  const enzyme=$("#enzymeSelect").value||state.selectedEnzyme,fragments=digestFragments(a,enzyme),cuts=fragments.length?fragments.length-1:0;
  $("#digestStats").innerHTML=[["Fragments",fragments.length],["Cut sites",cuts],["Total bp",a.length]].map(([k,v])=>`<span class="digest-chip">${k}: <strong>${v}</strong></span>`).join("");
  if(!fragments.length){$("#gelStage").innerHTML='<p class="empty-state">No fragment data.</p>';$("#fragmentList").innerHTML="";return;}
  const W=600,H=205,top=34,bottom=178,ladderX=78,ladderW=46,laneX=270,laneW=76;
  const ladderSizes=[1000,500,250,100],yFor=size=>top+Math.max(0,Math.min(1,Math.log(1000/Math.max(100,Math.min(1000,size)))/Math.log(10)))*(bottom-top);
  const ladder=ladderSizes.map(size=>`<line class="gel-ladder-band" x1="${ladderX+7}" x2="${ladderX+ladderW-7}" y1="${yFor(size)}" y2="${yFor(size)}"/><text class="gel-ladder-label" x="${ladderX-10}" y="${yFor(size)+4}" text-anchor="end">${size}</text>`).join("");
  const max=Math.max(...fragments),min=Math.min(...fragments);
  const bands=fragments.map(size=>{const ratio=max===min?0.5:Math.log(max/size)/Math.log(max/min),y=top+ratio*(bottom-top);return `<rect class="gel-band" x="${laneX+10}" y="${y}" width="${laneW-20}" height="5" rx="2"/><text class="gel-label" x="${laneX+laneW+13}" y="${y+4}">${size.toLocaleString()} bp</text>`;}).join("");
  $("#gelStage").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Virtual gel with reference DNA ladder and digest lane"><text class="gel-lane-title" x="${ladderX+ladderW/2}" y="20" text-anchor="middle">Ladder</text><rect class="gel-lane ladder-lane" x="${ladderX}" y="${top}" width="${ladderW}" height="${bottom-top}" rx="6"/>${ladder}<text class="gel-lane-title" x="${laneX+laneW/2}" y="20" text-anchor="middle">${escapeHTML(enzyme)}</text><rect class="gel-lane" x="${laneX}" y="${top}" width="${laneW}" height="${bottom-top}" rx="7"/>${bands}</svg>`;
  $("#fragmentList").innerHTML=fragments.map((size,i)=>`<span class="fragment-chip">Fragment ${i+1}: <strong>${size.toLocaleString()} bp</strong></span>`).join("");
}
function renderAll(){
  const a=state.analysis;if(!a)return;
  summaryHighlights(a);renderKpis(a);renderGC(a);renderMap(a);renderProtein(a);renderGel(a);
  document.querySelectorAll("#results .panel").forEach((card,index)=>{card.classList.remove("reveal");if(!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)scheduleElement(card,()=>card.classList.add("reveal"),index*45);else card.classList.add("reveal");});
}
function showToast(message){const toast=$("#toast");if(!toast)return;toast.textContent=message;toast.classList.add("show");scheduleElement(toast,()=>toast.classList.remove("show"),2000);}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
async function runAnalysis({scroll=true}={}){
  const raw=$("#sequenceInput").value;
  if(!raw.trim()){setStatus(t("empty"),"error");const input=$("#sequenceInput");input.classList.add("shake");scheduleElement(input,()=>input.classList.remove("shake"),350);return;}
  const button=$("#analyzeButton"),label=button.querySelector(".button-label"),spinner=button.querySelector(".button-spinner"),scan=$("#sequenceBox"),reduced=!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  button.disabled=true;button.classList.add("is-loading");spinner.hidden=false;scan.classList.toggle("scanning",!reduced);
  const originalLabel=label.textContent;
  try{
    label.textContent=state.language==="bn"?"Sequence পরিষ্কার হচ্ছে…":"Cleaning sequence…";await wait(reduced?0:220);
    label.textContent=state.language==="bn"?"GC% হিসাব হচ্ছে…":"Calculating GC%…";await wait(reduced?0:220);
    label.textContent=state.language==="bn"?"৬টি frame scan হচ্ছে…":"Scanning 6 frames…";await wait(reduced?0:360);
    state.analysis=analyzeDNA(raw,{sixFrame:true,minOrfLength:0,coordinateStyle:"strand",sortBy:"genomic"});state.activeORF=null;
    const firstCut=state.analysis.restrictionSites.find(site=>site.hits.length>0);state.selectedEnzyme=firstCut?.name||ENZYMES[0]?.name||"";$("#enzymeSelect").value=state.selectedEnzyme;
    $("#results").hidden=false;renderAll();setStatus("Analysis complete · sequence processed locally.","success");
    if(scroll)$("#results").scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
  }catch(error){setStatus(error instanceof Error?error.message:"Analysis failed.","error");}
  finally{scan.classList.remove("scanning");button.disabled=false;button.classList.remove("is-loading");spinner.hidden=true;label.textContent=originalLabel;}
}
function init(){
  $("#sampleButton").addEventListener("click",()=>loadSample("digest"));
  document.querySelectorAll("[data-sample]").forEach(pill=>pill.addEventListener("click",()=>loadSample(pill.dataset.sample)));
  $("#analyzeButton").addEventListener("click",()=>runAnalysis());
  $("#languageToggle").addEventListener("click",()=>{state.language=state.language==="en"?"bn":"en";state.summaryLanguage=state.language;setLanguage();});
  $("#themeToggle").addEventListener("click",()=>setTheme(document.body.dataset.theme==="dark"?"light":"dark"));
  $(".tabs").addEventListener("click",e=>{const tab=e.target.closest("[data-tab]");if(tab)switchTab(tab.dataset.tab);});
  $("#oneLetter").addEventListener("click",()=>{state.proteinFormat="one";if(state.analysis)renderProtein(state.analysis);});
  $("#threeLetter").addEventListener("click",()=>{state.proteinFormat="three";if(state.analysis)renderProtein(state.analysis);});
  $("#summaryLanguageEn").addEventListener("click",()=>{state.summaryLanguage="en";if(state.analysis)summaryHighlights(state.analysis);});
  $("#summaryLanguageBn").addEventListener("click",()=>{state.summaryLanguage="bn";if(state.analysis)summaryHighlights(state.analysis);});
  $("#copySummary").addEventListener("click",async()=>{const ok=await copyText($("#summaryText").textContent,{onSuccess:()=>showToast(state.summaryLanguage==="bn"?"সামারি কপি হয়েছে।":"Summary copied."),onError:()=>showToast("Could not copy summary.")});if(ok){const button=$("#copySummary");button.classList.add("splash-pop");scheduleElement(button,()=>button.classList.remove("splash-pop"),550);}});
  $("#enzymeSelect").innerHTML=ENZYMES.map(e=>`<option value="${e.name}">${e.name} · ${e.motif}</option>`).join("");
  $("#enzymeSelect").addEventListener("change",()=>{state.selectedEnzyme=$("#enzymeSelect").value;if(state.analysis)renderGel(state.analysis);});
  disposeIndicator=observeTabIndicator($(".tabs"),$("#tabIndicator"));setTheme("light");setLanguage();$("#sequenceInput").value=SAMPLE;registerServiceWorker();void runAnalysis({scroll:false});
}
function loadSample(name){
  $("#sequenceInput").value=SAMPLES[name]||SAMPLE;
  document.querySelectorAll("[data-sample]").forEach(pill=>pill.classList.toggle("active",pill.dataset.sample===name));
  setStatus("Sample loaded · ready to analyze.");void runAnalysis({scroll:false});
}
init();
