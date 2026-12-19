import { analyzeDNA, generateSummary, AA3, ENZYMES } from "./dna_engine.js";
import { animateValue, observeTabIndicator, copyText, scheduleElement } from "./ui_animations.js";

const $ = selector => document.querySelector(selector);
const state = { analysis:null, language:"en", proteinFormat:"one", activeORF:null, selectedEnzyme:ENZYMES[0]?.name || "" };
const SAMPLE = ">Human beta-globin fragment\nATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGTTGGTATCAAGGTTACAAGACAGGTTTAAG";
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
function summaryHighlights(a,s){
  const largest=s.largestORF;
  const items=[
    [t("length"),a.length+" bp"],
    ["GC%",a.gc.toFixed(2)+"%"],
    [t("tm"),a.tm.toFixed(2)+" °C"],
    [t("orfsFound"),String(a.orfs.length)],
    ["Ambiguous bases",String(a.ambiguousCount)],
    ["Largest ORF",largest?largest.frame+" · "+largest.aaLen+" aa":"—"],
    ["Restriction enzymes",String(a.restrictionSites.length)],
    ["Protein MW",a.proteinMW.available?(a.proteinMW.mwKDa.toFixed(3)+" kDa"):t("unavailable")]
  ];
  $("#summaryHighlights").innerHTML=items.map(([label,value])=>`<div class="summary-item"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join("");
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
  $("#gcChart").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sliding window expected GC percentage chart">${grid}<polygon class="gc-area" points="${area}"/><polyline class="gc-line" points="${points}"/>${circles}<circle id="gcFocus" class="gc-focus" cx="${x(0)}" cy="${y(rows[0].gc)}" r="4"/><text id="gcTooltip" class="axis-label" x="${L}" y="10">${rows[0].start+1}–${rows[0].end}: ${rows[0].gc.toFixed(1)}%</text><text class="axis-label" x="${L}" y="${H-5}">1</text><text class="axis-label" x="${W-R}" y="${H-5}" text-anchor="end">${a.length} bp</text></svg>`;
  $("#gcChart").querySelectorAll(".gc-hit").forEach(hit=>hit.addEventListener("pointerenter",()=>{const i=Number(hit.dataset.index),p=rows[i],focus=$("#gcFocus"),tip=$("#gcTooltip");focus.setAttribute("cx",x(i));focus.setAttribute("cy",y(p.gc));tip.setAttribute("x",Math.min(W-160,Math.max(L,x(i))));tip.textContent=`${p.start+1}–${p.end}: ${p.gc.toFixed(1)}%`; }));
}
function cutPositions(a){return a.restrictionSites.flatMap(site=>site.hits.map(hit=>({name:site.name,motif:site.motif,position:hit+(CUTS[site.name]?.offset??0),siteStart:hit}))).filter(c=>c.position>0&&c.position<a.length).sort((x,y)=>x.position-y.position);}
function renderMap(a){
  $("#mapLength").textContent=a.length+" bp";$("#orfCount").textContent=a.orfs.length;
  const cuts=cutPositions(a),W=900,H=190,L=34,R=24,baseY=94,scale=(W-L-R)/Math.max(1,a.length);
  const x=pos=>L+(pos-1)*scale;
  const orfBars=a.orfs.map((o,i)=>{const start=Math.min(o.genomicStart,o.genomicEnd),end=Math.max(o.genomicStart,o.genomicEnd);return `<line class="map-orf ${o.strand==="+"?"plus":"minus"}" data-orf="${i}" x1="${x(start)}" x2="${Math.max(x(start)+3,x(end))}" y1="${baseY+(o.strand==="+"?-22:22)}" y2="${baseY+(o.strand==="+"?-22:22)}" tabindex="0" role="button" aria-label="Select ORF ${i+1}, frame ${o.frame}"/>`;}).join("");
  const cutMarks=cuts.map(c=>`<line class="map-cut" x1="${x(c.position)}" x2="${x(c.position)}" y1="48" y2="142"><title>${escapeHTML(c.name)} · ${c.position} bp</title></line>`).join("");
  $("#linearMap").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Linear DNA map with ORFs and restriction sites"><line class="map-track" x1="${L}" x2="${W-R}" y1="${baseY}" y2="${baseY}"/>${orfBars}${cutMarks}<text class="map-label" x="${L}" y="174">1</text><text class="map-label" x="${W-R}" y="174" text-anchor="end">${a.length} bp</text></svg>`;
  $("#linearMap").querySelectorAll("[data-orf]").forEach(bar=>{const select=()=>{state.activeORF=Number(bar.dataset.orf);renderORFList(a);};bar.addEventListener("click",select);bar.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select();}});});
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
  const enzyme=$("#enzymeSelect").value,fragments=digestFragments(a,enzyme),cuts=fragments.length?fragments.length-1:0;
  $("#digestStats").innerHTML=[["Fragments",fragments.length],["Cut sites",cuts],["Total bp",a.length]].map(([k,v])=>`<span class="digest-chip">${k}: <strong>${v}</strong></span>`).join("");
  if(!fragments.length){$("#gelStage").innerHTML='<p class="empty-state">No fragment data.</p>';$("#fragmentList").innerHTML="";return;}
  const max=Math.max(...fragments),min=Math.min(...fragments),W=540,H=230,laneX=235,laneW=70,top=18,bottom=H-24;
  const bands=fragments.map((size,i)=>{const spread=Math.log(max/min);const y=top+(spread===0?(i/Math.max(1,fragments.length-1)):(Math.log(max/size)/spread))* (bottom-top);return `<rect class="gel-band" x="${laneX+9}" y="${y}" width="${laneW-18}" height="${Math.max(2,Math.min(7,2+size/max*5))}" rx="2"/><text class="gel-label" x="${laneX-12}" y="${y+4}" text-anchor="end">${size} bp</text>`;}).join("");
  $("#gelStage").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic virtual gel lane"><text class="gel-label" x="${laneX+laneW/2}" y="12" text-anchor="middle">${escapeHTML(enzyme)}</text><rect class="gel-lane" x="${laneX}" y="${top}" width="${laneW}" height="${bottom-top}" rx="7"/>${bands}</svg>`;
  $("#fragmentList").innerHTML=fragments.map((size,i)=>`<span class="fragment-chip">Fragment ${i+1}: <strong>${size} bp</strong></span>`).join("");
}
function renderAll(){
  const a=state.analysis;if(!a)return;
  const summary=generateSummary(a,{language:state.language});
  $("#summaryTitle").textContent=summary.title;$("#summaryText").textContent=summary.text;
  summaryHighlights(a,summary);renderKpis(a);renderGC(a);renderMap(a);renderProtein(a);renderGel(a);
}
function runAnalysis(){
  const raw=$("#sequenceInput").value;
  if(!raw.trim()){setStatus(t("empty"),"error");const input=$("#sequenceInput");input.classList.add("shake");scheduleElement(input,()=>input.classList.remove("shake"),350);return;}
  const button=$("#analyzeButton");button.disabled=true;button.classList.add("laser-scan");
  try{
    state.analysis=analyzeDNA(raw,{sixFrame:true,minOrfLength:0,coordinateStyle:"strand",sortBy:"genomic"});
    state.activeORF=null;$("#results").hidden=false;renderAll();setStatus("Analysis complete · sequence processed locally.","success");
    $("#results").scrollIntoView({behavior:"smooth",block:"start"});
  }catch(error){setStatus(error instanceof Error?error.message:"Analysis failed.","error");}
  finally{button.disabled=false;button.classList.remove("laser-scan");}
}
function init(){
  $("#sampleButton").addEventListener("click",()=>{$("#sequenceInput").value=SAMPLE;setStatus("Sample sequence loaded.");});
  $("#analyzeButton").addEventListener("click",runAnalysis);
  $("#languageToggle").addEventListener("click",()=>{state.language=state.language==="en"?"bn":"en";setLanguage();});
  $("#themeToggle").addEventListener("click",()=>setTheme(document.body.dataset.theme==="dark"?"light":"dark"));
  $(".tabs").addEventListener("click",e=>{const tab=e.target.closest("[data-tab]");if(tab)switchTab(tab.dataset.tab);});
  $("#oneLetter").addEventListener("click",()=>{state.proteinFormat="one";if(state.analysis)renderProtein(state.analysis);});
  $("#threeLetter").addEventListener("click",()=>{state.proteinFormat="three";if(state.analysis)renderProtein(state.analysis);});
  $("#copySummary").addEventListener("click",async()=>{const summary=state.analysis&&generateSummary(state.analysis,{language:state.language});const ok=await copyText(summary?.text,{onSuccess:()=>setStatus(t("copySuccess"),"success"),onError:()=>setStatus(t("copyError"),"error")});if(ok){const button=$("#copySummary");button.classList.add("splash-pop");scheduleElement(button,()=>button.classList.remove("splash-pop"),550);}});
  $("#enzymeSelect").innerHTML=ENZYMES.map(e=>`<option value="${e.name}">${e.name} · ${e.motif}</option>`).join("");
  $("#enzymeSelect").addEventListener("change",()=>state.analysis&&renderGel(state.analysis));
  disposeIndicator=observeTabIndicator($(".tabs"),$("#tabIndicator"));
  setTheme("light");setLanguage();
  $("#sequenceInput").value=SAMPLE;
  registerServiceWorker();
}
init();
