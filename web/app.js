import { analyzeDNA, generateSummary, validateSequence, AA3, ENZYMES } from "./dna_engine.js";
import { animateValue, animateDonut, observeTabIndicator, copyText, scheduleElement } from "./ui_animations.js";

const $ = selector => document.querySelector(selector);
const state = { analysis:null, language:"en", mode:"DNA", sixFrame:true, proteinFormat:"one", activeORF:null, selectedEnzyme:"" };
const CUTS = {
  EcoRI:{offset:1}, BamHI:{offset:1}, HindIII:{offset:1}, NotI:{offset:2},
  XhoI:{offset:1}, PstI:{offset:5}, KpnI:{offset:5}, SmaI:{offset:3}
};
const words = {
  en:{sixFrameLabel:"Six-frame ORF Scan",sixFrameHelp:"Complete ATG-to-stop reading frames",workspace:"BIOINFORMATICS WORKSPACE",title:"Understand your sequence.",subtitle:"Explore DNA composition, open reading frames and protein properties.",inputLabel:"INPUT",sequenceTitle:"DNA sequence",modeLabel:"Sequence type",analyze:"Analyze Sequence",report:"ANALYSIS REPORT",copySummary:"Copy summary",fullSummary:"Full summary",overview:"Overview",map:"Map",protein:"Protein",gel:"Gel",length:"Length",expected:"expected composition",tm:"Tm estimate",orfsFound:"ORFs found",gcProfile:"Sliding-window GC profile",gcDisclaimer:"GC% is calculated only after strict DNA/RNA validation. The profile is descriptive, not a quality score.",linearMap:"Linear sequence map",orfList:"Complete ORFs",cutSites:"Restriction cut sites",proteinSequence:"Protein sequence",residues:"Residues",molecularWeight:"Average molecular weight",mwNote:"Average free amino-acid masses minus peptide-bond water loss. Unknown residues make total mass unavailable.",virtualGel:"Virtual restriction digest",enzyme:"Restriction enzyme",gelNote:"Virtual schematic only. Canonical cleavage offsets are used; this is not an experimental gel prediction.",educational:"Educational use only · Not for clinical decisions",copySuccess:"Summary copied.",copyError:"Could not copy summary.",empty:"Enter a DNA or RNA sequence first.",noORF:"No complete ORFs found.",unavailable:"Unavailable (ambiguous residue)",gcWindow:"bp window"},
  bn:{sixFrameLabel:"Six-frame ORF Scan",sixFrameHelp:"সম্পূর্ণ ATG-to-stop reading frame scan",workspace:"বায়োইনফরমেটিক্স ওয়ার্কস্পেস",title:"আপনার DNA sequence বুঝুন।",subtitle:"DNA composition, open reading frame ও protein properties বিশ্লেষণ করুন।",inputLabel:"ইনপুট",sequenceTitle:"DNA sequence",modeLabel:"Sequence type",analyze:"বিশ্লেষণ করুন",report:"বিশ্লেষণ রিপোর্ট",copySummary:"সামারি কপি",fullSummary:"সম্পূর্ণ সামারি",overview:"সারসংক্ষেপ",map:"ম্যাপ",protein:"প্রোটিন",gel:"জেল",length:"দৈর্ঘ্য",expected:"প্রত্যাশিত composition",tm:"Tm অনুমান",orfsFound:"ORF সংখ্যা",gcProfile:"Sliding-window GC profile",gcDisclaimer:"Strict DNA/RNA validation-এর পর GC% দেখানো হয়; এটি quality score নয়।",linearMap:"Linear sequence map",orfList:"সম্পূর্ণ ORF",cutSites:"Restriction cut site",proteinSequence:"Protein sequence",residues:"Residue সংখ্যা",molecularWeight:"গড় molecular weight",mwNote:"Average free amino-acid mass থেকে peptide-bond water loss বাদ দেওয়া হয়। অজানা residue থাকলে মোট mass নির্ণয় করা যায় না।",virtualGel:"Virtual restriction digest",enzyme:"Restriction enzyme",gelNote:"এটি একটি virtual schematic; canonical cleavage offset ব্যবহার করা হয়, experimental gel prediction নয়।",educational:"শিক্ষামূলক ব্যবহার · চিকিৎসা সিদ্ধান্তের জন্য নয়",copySuccess:"সামারি কপি হয়েছে।",copyError:"সামারি কপি করা যায়নি।",empty:"প্রথমে DNA অথবা RNA sequence দিন।",noORF:"সম্পূর্ণ ORF পাওয়া যায়নি।",unavailable:"Unavailable (ambiguous residue)",gcWindow:"bp window"}
};
let disposeIndicator = null;
let dnaLabFrame = null;
let dnaLabResizeObserver = null;
let embeddedLabReady = false;
let pendingLabTool = "helix";
let analyzerVisibility = null;

function registerServiceWorker(){
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  const workerURL = new URL("./sw.js", import.meta.url);
  const scopeURL = new URL("./", import.meta.url);
  navigator.serviceWorker.register(workerURL.href, { scope: scopeURL.pathname })
    .catch(error => console.warn("DNA Analyzer offline support could not be registered:", error));
}

function t(key){return words[state.language][key] || key;}
function updateSequenceModeUI(){const mode=$("#sequenceMode");if(!mode)return;mode.value=state.mode;const title=$("#sequenceTitleText");if(title)title.textContent=state.mode+" sequence";const meta=$("#inputMeta");if(meta)meta.textContent=state.language==="bn"?(state.mode==="DNA"?"অনুমোদিত: A T G C":"অনুমোদিত: A U G C"):(state.mode==="DNA"?"Allowed: A T G C":"Allowed: A U G C");const input=$("#sequenceInput");if(input)input.placeholder=state.mode==="DNA"?"Paste DNA sequence or FASTA (>header)...":"Paste RNA sequence or FASTA (>header)...";}
function setStatus(message, kind=""){const el=$("#statusMessage");el.textContent=message;el.className="status-message "+kind;}
function setLanguage(){
  document.documentElement.lang=state.language==="bn"?"bn":"en";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n; if(words[state.language][key]) el.textContent=t(key);});
  const languageToggle=$("#languageToggle");if(languageToggle){languageToggle.dataset.current=state.language;languageToggle.setAttribute("aria-label",state.language==="bn"?"Switch language to English":"Switch language to বাংলা");languageToggle.querySelectorAll("[data-lang-option]").forEach(option=>option.classList.toggle("active",option.dataset.langOption===state.language));}
  if(state.analysis) renderAll();
  updateSequenceModeUI();
  syncEmbeddedLabLanguage();
}
function setTheme(theme){
  document.body.dataset.theme=theme;
  $("#themeIcon").innerHTML=theme==="light"
    ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
    : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/></svg>';
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==="dark"?"#07111F":"#0A1526";
  const themeToggle=$("#themeToggle");if(themeToggle){themeToggle.setAttribute("aria-pressed",String(theme==="light"));themeToggle.setAttribute("aria-label",theme==="light"?"Switch to dark mode":"Switch to light mode");const label=$("#themeModeLabel");if(label)label.textContent=theme==="dark"?"Dark mode":"Light mode";}
  syncEmbeddedLabTheme();
}
function switchTab(name){
  document.querySelectorAll(".tab").forEach(button=>{const active=button.dataset.tab===name;button.classList.toggle("active",active);button.setAttribute("aria-selected",String(active));});
  document.querySelectorAll(".tab-panel").forEach(panel=>{const active=panel.id==="tab-"+name;panel.classList.toggle("active",active);panel.hidden=!active;});
  disposeIndicator?.();disposeIndicator=observeTabIndicator($(".tabs"),$("#tabIndicator"));
}
function syncEmbeddedLabLanguage(){
  dnaLabFrame?.contentWindow?.setLabLanguage?.(state.language);
}
function syncEmbeddedLabTheme(){
  const doc=dnaLabFrame?.contentDocument;
  if(!doc?.documentElement)return;
  const theme=document.body.dataset.theme||"light";
  doc.documentElement.dataset.theme=theme;
  doc.defaultView?.setLabTheme?.(theme);
}
function selectEmbeddedLabTool(tool){
  pendingLabTool=tool;
  const button=dnaLabFrame?.contentDocument?.querySelector('[data-tab="'+tool+'"]');
  button?.click();
}
function resizeEmbeddedLab(){
  const doc=dnaLabFrame?.contentDocument;
  if(!doc?.body||!doc.documentElement)return;
  const update=()=>{
    const height=Math.max(doc.documentElement.scrollHeight,doc.body.scrollHeight,doc.documentElement.offsetHeight,doc.body.offsetHeight,720);
    dnaLabFrame.style.height=height+"px";
  };
  update();
  if(typeof ResizeObserver!=="undefined"){
    dnaLabResizeObserver?.disconnect();
    dnaLabResizeObserver=new ResizeObserver(update);
    dnaLabResizeObserver.observe(doc.body);
    dnaLabResizeObserver.observe(doc.documentElement);
  }
  doc.defaultView?.addEventListener("resize",update);
}
function ensureDNALab(){
  if(!dnaLabFrame){
    dnaLabFrame=$("#dnaLabFrame");
    const initializeEmbeddedLab=()=>{
      if(embeddedLabReady)return;
      const doc=dnaLabFrame.contentDocument;
      if(!doc||!(/\/dna-lab-simulators(?:\.html)?\/?$/.test(doc.location.pathname))||doc.readyState!=="complete")return;
      embeddedLabReady=true;
      resizeEmbeddedLab();
      syncEmbeddedLabLanguage();
      syncEmbeddedLabTheme();
      selectEmbeddedLabTool(pendingLabTool);
    };
    dnaLabFrame.addEventListener("load",initializeEmbeddedLab);
    if(dnaLabFrame.contentDocument?.readyState==="complete")initializeEmbeddedLab();
  }
  return dnaLabFrame;
}
function switchWorkspace(name){
  const lab=name==="lab", nodes=["#analyzerInput","#resultsEmpty","#results","#printReport"].map(selector=>$(selector)).filter(Boolean);
  if(lab){
    if(!analyzerVisibility)analyzerVisibility=nodes.map(el=>({el,hidden:el.hidden}));
    nodes.forEach(el=>el.hidden=true);
    $("#dnaLabWorkspace").hidden=false;ensureDNALab();
  }else{
    $("#dnaLabWorkspace").hidden=true;
    if(analyzerVisibility){analyzerVisibility.forEach(item=>item.el.hidden=item.hidden);analyzerVisibility=null;}
  }
  const labToggle=$("#dnaLabToggle");if(labToggle)labToggle.setAttribute("aria-pressed",String(lab));
}
function summaryHighlights(a){
  const lengthUnit=a.mode==="RNA"?"nt":"bp",molecule=a.mode==="RNA"?"RNA":"DNA";
  const gcLabel=a.gc>=50?(state.language==="bn"?"GC বেশি":"GC-rich"):(state.language==="bn"?"GC ভারসাম্যপূর্ণ":"Balanced GC");
  const cleanLabel=a.ambiguousCount?(state.language==="bn"?"Ambiguous":"Ambiguous"):(state.language==="bn"?"পরিষ্কার":"Clean");
  const enzymeCount=a.restrictionSites.length;
  const enzymeLabel=a.mode==="RNA"?(state.language==="bn"?"DNA digest প্রযোজ্য নয়":"DNA digest N/A"):(state.language==="bn"?`${enzymeCount}টি enzymes`:`${enzymeCount} enzymes`);
  $("#summaryHighlights").innerHTML=[gcLabel,cleanLabel,enzymeLabel].map(label=>`<span class="summary-pill">${escapeHTML(label)}</span>`).join("");
  const names=a.restrictionSites.map(site=>site.name).join(", ");
  $("#summaryText").textContent=state.language==="bn"
    ? `${a.length} ${lengthUnit} ${molecule} sequence-এ GC content ${a.gc.toFixed(1)}%। এতে ${a.orfs.length}টি complete ORF পাওয়া গেছে। ${a.mode==="RNA"?"DNA restriction digest প্রযোজ্য নয়।":`${enzymeCount}টি restriction enzyme-এর cut site পাওয়া গেছে${names?` (${names})`:""}.`}`
    : `This ${a.length} ${lengthUnit} ${molecule} sequence has ${a.gc.toFixed(1)}% GC content and ${a.orfs.length} complete ORFs. ${a.mode==="RNA"?"DNA restriction digest is not applicable to RNA.":`Cut sites were found for ${enzymeCount} restriction enzymes${names?` (${names})`:""}.`}`;
  $("#summaryTitle").textContent=state.language==="bn"?"স্মার্ট অ্যানালাইসিস সামারি":"Smart Analysis Summary";
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderKpis(a){
  const lengthUnit=$("#kpiLength").parentElement.querySelector("small");if(lengthUnit)lengthUnit.textContent=a.mode==="RNA"?"nucleotides":"base pairs";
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
  const {rows,windowSize}=gcWindows(a.sequence);$("#gcWindowLabel").textContent=windowSize+" "+(a.mode==="RNA"?"nt window":t("gcWindow"));
  if(!rows.length){$("#gcChart").innerHTML='<p class="empty-state">No GC profile available.</p>';return;}
  const W=760,H=190,L=38,R=12,T=12,B=28,innerW=W-L-R,innerH=H-T-B;
  const x=i=>L+(rows.length===1?innerW/2:i/(rows.length-1)*innerW),y=v=>T+(100-v)/100*innerH;
  const points=rows.map((p,i)=>x(i)+","+y(p.gc)).join(" ");
  const area=`${L},${T+innerH} ${points} ${L+innerW},${T+innerH}`;
  const grid=[0,25,50,75,100].map(v=>`<line class="grid-line" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-label" x="4" y="${y(v)+3}">${v}%</text>`).join("");
  const circles=rows.map((p,i)=>`<circle class="gc-hit" data-index="${i}" cx="${x(i)}" cy="${y(p.gc)}" r="9"/>`).join("");
  $("#gcChart").innerHTML=`<div class="gc-chart-frame"><div class="gc-y-axis"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div class="gc-plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sliding window expected GC percentage chart"><polygon class="gc-area" points="${area}"/><polyline id="gcLine" class="gc-line" points="${points}"/>${circles}<circle id="gcFocus" class="gc-focus" cx="${x(0)}" cy="${y(rows[0].gc)}" r="4"/></svg><div class="gc-tooltip-pill" id="gcTooltip">${rows[0].start+1}–${rows[0].end}: ${rows[0].gc.toFixed(1)}%</div><div class="gc-x-axis"><span>1 ${a.mode==="RNA"?"nt":"bp"}</span><span>${a.length.toLocaleString()} ${a.mode==="RNA"?"nt":"bp"}</span></div></div></div>`;
  animateDonut($("#gcLine"),760);
  $("#gcChart").querySelectorAll(".gc-hit").forEach(hit=>{
    const show=()=>{const i=Number(hit.dataset.index),p=rows[i],focus=$("#gcFocus"),tip=$("#gcTooltip");focus.setAttribute("cx",x(i));focus.setAttribute("cy",y(p.gc));tip.textContent=`${p.start+1}–${p.end}: ${p.gc.toFixed(1)}%`;tip.style.left=Math.min(82,Math.max(4,i/Math.max(1,rows.length-1)*100))+"%";};
    hit.addEventListener("pointerenter",show);hit.addEventListener("focus",show);hit.setAttribute("tabindex","0");
  });
}
function cutPositions(a){return a.restrictionSites.flatMap(site=>site.hits.map(hit=>({name:site.name,motif:site.motif,position:hit+(CUTS[site.name]?.offset??0),siteStart:hit}))).filter(c=>c.position>0&&c.position<a.length).sort((x,y)=>x.position-y.position);}
function renderMap(a){
  $("#mapLength").textContent=a.length+(a.mode==="RNA"?" nt":" bp");$("#orfCount").textContent=a.orfs.length;
  const cuts=cutPositions(a),W=900,H=205,L=42,R=28,baseY=96,scale=(W-L-R)/Math.max(1,a.length),x=pos=>L+(pos-1)*scale;
  const orfBlocks=a.orfs.map((o,i)=>{const start=Math.min(o.genomicStart,o.genomicEnd),end=Math.max(o.genomicStart,o.genomicEnd),y=o.strand==="+"?baseY-27:baseY+15,width=Math.max(7,x(end)-x(start));return `<rect class="map-orf ${o.strand==="+"?"plus":"minus"}" data-orf="${i}" x="${x(start)}" y="${y}" width="${width}" height="12" rx="4" tabindex="0" role="button" aria-label="Select ORF ${i+1}, frame ${o.frame}"><title>ORF ${i+1} · ${o.strand} strand · ${o.genomicStart}–${o.genomicEnd} ${a.mode==="RNA"?"nt":"bp"}</title></rect>`;}).join("");
  const cutMarks=cuts.map(c=>`<g class="map-cut-pin" data-cut-name="${escapeHTML(c.name)}" data-cut-position="${c.position}" tabindex="0" role="button" aria-label="${escapeHTML(c.name)} cut site at ${c.position} ${a.mode==="RNA"?"nt":"bp"}"><line x1="${x(c.position)}" x2="${x(c.position)}" y1="45" y2="151"/><circle cx="${x(c.position)}" cy="45" r="5"/><title>${escapeHTML(c.name)} · ${c.position} bp</title></g>`).join("");
  $("#linearMap").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Linear DNA map with colored ORFs and restriction cut sites"><line class="map-track" x1="${L}" x2="${W-R}" y1="${baseY}" y2="${baseY}"/>${orfBlocks}${cutMarks}</svg><div class="map-axis-labels"><strong>1 ${a.mode==="RNA"?"nt":"bp"}</strong><strong>${a.length.toLocaleString()} ${a.mode==="RNA"?"nt":"bp"}</strong></div>`;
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
  if(a.mode==="RNA"){$("#digestStats").textContent=state.language==="bn"?"RNA sequence-এ DNA restriction digest প্রযোজ্য নয়।":"DNA restriction digest does not apply to RNA sequences.";$("#gelStage").innerHTML="";$("#fragmentList").innerHTML="";return;}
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

function downloadLabReport(){
  const a=state.analysis;if(!a){showToast("Analyze a sequence before exporting.");return;}
  const summary=generateSummary(a,{language:state.language}),enzyme=$("#enzymeSelect").value||state.selectedEnzyme,fragments=digestFragments(a,enzyme);
  const mapSvg=$("#linearMap").querySelector("svg")?.outerHTML||"",gcSvg=$("#gcChart").querySelector("svg")?.outerHTML||"";
  const orfRows=a.orfs.map((o,i)=>`<tr><td>${i+1}</td><td>${escapeHTML(o.frame)}</td><td>${escapeHTML(o.strand)}</td><td>${o.genomicStart}–${o.genomicEnd}</td><td>${o.ntLen}</td><td>${o.aaLen}</td><td>${escapeHTML(o.protein||"—")}</td></tr>`).join("");
  const sites=a.restrictionSites.map(s=>`<tr><td>${escapeHTML(s.name)}</td><td><code>${escapeHTML(s.motif)}</code></td><td>${s.hits.length}</td><td>${s.hits.join(", ")||"—"}</td></tr>`).join("");
  const lengthUnit=a.mode==="RNA"?"nt":"bp";const kpis=[["Length",a.length+" "+lengthUnit],["GC content",a.gc.toFixed(2)+"%"],["Estimated Tm",a.tm.toFixed(2)+" °C"],["Complete ORFs",a.orfs.length]];
  const sequence=escapeHTML(a.sequence.match(/.{1,60}/g)?.join("\n")||a.sequence),protein=escapeHTML(a.protein.match(/.{1,50}/g)?.join("\n")||"—");
  const gelRows=fragments.map((n,i)=>`<tr><td>${i+1}</td><td>${n.toLocaleString()} bp</td></tr>`).join("");
  $("#printReport").innerHTML=`<header class="print-header"><img src="./assets/logo.svg" alt="DNA Analyzer"><div><h1>DNA Analyzer — Laboratory Report</h1><p>Generated locally · ${new Date().toLocaleString()}</p></div></header>
  <section><h2>Sequence metadata</h2><p><strong>FASTA header:</strong> ${escapeHTML(a.header||"Unnamed Sequence")} · <strong>Length:</strong> ${a.length} ${lengthUnit} · <strong>Ambiguous bases:</strong> ${a.ambiguousCount} · <strong>ORF scan:</strong> ${a.sixFrame?"Six-frame":"Forward three-frame"}</p><pre class="print-sequence">${sequence}</pre></section>
  <section><h2>Smart Analysis Summary</h2><p class="print-summary">${escapeHTML(summary.text).replaceAll("\n","<br>")}</p></section>
  <section><h2>Overview & GC profile</h2><div class="print-kpis">${kpis.map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join("")}</div><div class="print-chart">${gcSvg}</div><p class="print-axis">GC profile coordinates: 1 ${lengthUnit} — ${a.length} ${lengthUnit} · Expected GC: ${a.gc.toFixed(2)}%</p></section>
  <section><h2>Linear ORF & restriction map</h2><div class="print-chart print-map">${mapSvg}</div><p class="print-axis">Map coordinates: 1 ${lengthUnit} — ${a.length} ${lengthUnit} · Teal: + strand · Amber: − strand · Coral: restriction cut sites</p><table><thead><tr><th>#</th><th>Frame</th><th>Strand</th><th>Coordinates</th><th>nt</th><th>aa</th><th>Protein</th></tr></thead><tbody>${orfRows||'<tr><td colspan="7">No complete ORFs.</td></tr>'}</tbody></table></section>
  <section><h2>Protein translation · Frame +1</h2><p><strong>Length:</strong> ${a.protein.length} residues · <strong>MW:</strong> ${a.proteinMW.available?a.proteinMW.mwDa.toFixed(2)+" Da":"Unavailable (ambiguous residue)"}</p><pre class="print-sequence">${protein}</pre></section>
  <section><h2>Restriction digest & virtual gel</h2><p><strong>Selected enzyme:</strong> ${a.mode==="RNA"?"Not applicable (RNA)":escapeHTML(enzyme)} · <strong>Fragments:</strong> ${fragments.length} · <strong>Cut sites:</strong> ${Math.max(0,fragments.length-1)}</p><table><thead><tr><th>Enzyme</th><th>Recognition motif</th><th>Sites</th><th>Positions (bp)</th></tr></thead><tbody>${sites||'<tr><td colspan="4">No restriction sites found.</td></tr>'}</tbody></table><table><thead><tr><th>Fragment</th><th>Length</th></tr></thead><tbody>${gelRows}</tbody></table><div class="print-gel">${$("#gelStage").querySelector("svg")?.outerHTML||""}</div></section>
  <footer class="print-footer">Educational bioinformatics report only. Not clinically validated; Tm and virtual gel are approximate.</footer>`;
  window.print();
}
function showToast(message){const toast=$("#toast");if(!toast)return;toast.textContent=message;toast.classList.add("show");scheduleElement(toast,()=>toast.classList.remove("show"),2000);}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
async function runAnalysis({scroll=true}={}){
  const raw=$("#sequenceInput").value;
  if(!raw.trim()){setStatus(t("empty"),"error");const input=$("#sequenceInput");input.classList.add("shake");scheduleElement(input,()=>input.classList.remove("shake"),350);return;}
  try{validateSequence(raw,{mode:state.mode,language:state.language});}catch(error){clearPreviousResults();setStatus(error instanceof Error?error.message:"Invalid sequence.","error");return;}
  const button=$("#analyzeButton"),label=button.querySelector(".button-label"),spinner=button.querySelector(".button-spinner"),scan=$("#sequenceBox"),reduced=!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  button.disabled=true;button.classList.add("is-loading");spinner.hidden=false;scan.classList.toggle("scanning",!reduced);
  const originalLabel=label.textContent;
  try{
    label.textContent=state.language==="bn"?"Sequence পরিষ্কার হচ্ছে…":"Cleaning sequence…";await wait(reduced?0:220);
    label.textContent=state.language==="bn"?"GC% হিসাব হচ্ছে…":"Calculating GC%…";await wait(reduced?0:220);
    label.textContent=state.sixFrame?(state.language==="bn"?"৬টি frame scan হচ্ছে…":"Scanning 6 frames…"):(state.language==="bn"?"৩টি forward frame scan হচ্ছে…":"Scanning 3 forward frames…");await wait(reduced?0:360);
    state.analysis=analyzeDNA(raw,{mode:state.mode,language:state.language,sixFrame:state.sixFrame,minOrfLength:0,coordinateStyle:"strand",sortBy:"genomic"});state.activeORF=null;
    const firstCut=state.analysis.restrictionSites.find(site=>site.hits.length>0);state.selectedEnzyme=firstCut?.name||ENZYMES[0]?.name||"";$("#enzymeSelect").value=state.selectedEnzyme;
    $("#results").hidden=false;$("#resultsEmpty").hidden=true;renderAll();setStatus("Analysis complete · sequence processed locally.","success");
    if(scroll)$("#results").scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
  }catch(error){clearPreviousResults();setStatus(error instanceof Error?error.message:"Analysis failed.","error");}
  finally{scan.classList.remove("scanning");button.disabled=false;button.classList.remove("is-loading");spinner.hidden=true;label.textContent=originalLabel;}
}
function clearPreviousResults(){
  state.analysis=null;
  $("#results").hidden=true;
  $("#resultsEmpty").hidden=false;
  $("#printReport").innerHTML="";
}
async function loadFastaFile(file){
  if(!file)return;
  if(!/\.(fasta|fa|fna|fas|txt)$/i.test(file.name)){
    setStatus("Choose a FASTA file (.fasta, .fa, .fna or .fas).","error");
    return;
  }
  try{
    const text=await file.text();
    if(!text.trim())throw new Error("The selected FASTA file is empty.");
    $("#sequenceInput").value=text;
    clearPreviousResults();
    setStatus("FASTA loaded locally · review the sequence, then tap Analyze Sequence.","success");
  }catch(error){
    setStatus(error instanceof Error?error.message:"Could not read the selected FASTA file.","error");
  }finally{
    $("#fastaFileInput").value="";
  }
}
function init(){
 const drawer=$("#sideDrawer"),backdrop=$("#drawerBackdrop"),menu=$("#menuToggle");let drawerCloseTimer=0;
 const setDNALabExpanded=expanded=>{const row=$("#dnaLabToggle"),chips=$("#dnaLabSubnav");row.setAttribute("aria-expanded",String(expanded));chips.setAttribute("aria-hidden",String(!expanded));chips.inert=!expanded;chips.classList.toggle("is-expanded",expanded);};
 const openDrawer=()=>{if(drawerCloseTimer){window.clearTimeout(drawerCloseTimer);drawerCloseTimer=0;}setDNALabExpanded(false);drawer.hidden=false;backdrop.hidden=false;drawer.inert=false;drawer.setAttribute("aria-hidden","false");document.body.classList.add("drawer-open");menu.setAttribute("aria-expanded","true");menu.setAttribute("aria-label","Close menu");$("#drawerClose").focus();};
 const closeDrawer=()=>{document.body.classList.remove("drawer-open");drawer.setAttribute("aria-hidden","true");drawer.inert=true;menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open menu");if(drawerCloseTimer)window.clearTimeout(drawerCloseTimer);drawerCloseTimer=window.setTimeout(()=>{drawerCloseTimer=0;if(!document.body.classList.contains("drawer-open")){drawer.hidden=true;backdrop.hidden=true;}},300);};
 menu.addEventListener("click",()=>document.body.classList.contains("drawer-open")?closeDrawer():openDrawer());$("#drawerClose").addEventListener("click",closeDrawer);backdrop.addEventListener("click",closeDrawer);
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("drawer-open")){closeDrawer();menu.focus();}});
 $("#drawerAnalyzer").addEventListener("click",()=>{closeDrawer();switchWorkspace("analyzer");});
 $("#dnaLabToggle").addEventListener("click",()=>setDNALabExpanded($("#dnaLabToggle").getAttribute("aria-expanded")!=="true"));
 document.querySelectorAll("[data-lab-tool]").forEach(button=>button.addEventListener("click",()=>{const tool=button.dataset.labTool;closeDrawer();try{switchWorkspace("lab");selectEmbeddedLabTool(tool);}catch(error){console.error("DNA Lab quick jump failed:",error);setStatus("DNA Lab module could not open. Please reload the page.","error");}}));
 $("#fastaUploadButton").addEventListener("click",()=>$("#fastaFileInput").click());$("#fastaFileInput").addEventListener("change",e=>loadFastaFile(e.target.files?.[0]));
 $("#sequenceInput").addEventListener("input",()=>{clearPreviousResults();setStatus(state.language==="bn"?"Sequence পরিবর্তিত হয়েছে · বিশ্লেষণ করতে চাপ দিন।":"Sequence changed · tap Analyze Sequence to update results.");});$("#sequenceMode").addEventListener("change",e=>{state.mode=e.target.value;clearPreviousResults();updateSequenceModeUI();setStatus(state.language==="bn"?state.mode+" mode নির্বাচন করা হয়েছে।":"Selected "+state.mode+" mode.");});$("#analyzeButton").addEventListener("click",()=>runAnalysis());
 // Global listeners are attached before optional visualization initialization.
 $("#languageToggle").addEventListener("click",()=>{state.language=state.language==="en"?"bn":"en";setLanguage();});$("#themeToggle").addEventListener("click",()=>setTheme(document.body.dataset.theme==="dark"?"light":"dark"));
 $(".tabs").addEventListener("click",e=>{const tab=e.target.closest("[data-tab]");if(tab)switchTab(tab.dataset.tab);});
 $("#oneLetter").addEventListener("click",()=>{state.proteinFormat="one";if(state.analysis)renderProtein(state.analysis);});$("#threeLetter").addEventListener("click",()=>{state.proteinFormat="three";if(state.analysis)renderProtein(state.analysis);});
 $("#sixFrameToggle").addEventListener("change",e=>{state.sixFrame=e.target.checked;});
 $("#copySummary").addEventListener("click",async()=>{const ok=await copyText($("#summaryText").textContent,{onSuccess:()=>showToast(state.language==="bn"?"সামারি কপি হয়েছে।":"Summary copied."),onError:()=>showToast("Could not copy summary.")});if(ok){const button=$("#copySummary");button.classList.add("splash-pop");scheduleElement(button,()=>button.classList.remove("splash-pop"),550);}});
 $("#downloadReport").addEventListener("click",downloadLabReport);$("#enzymeSelect").innerHTML=ENZYMES.map(e=>`<option value="${e.name}">${e.name} · ${e.motif}</option>`).join("");$("#enzymeSelect").addEventListener("change",()=>{state.selectedEnzyme=$("#enzymeSelect").value;if(state.analysis)renderGel(state.analysis);});
 disposeIndicator=observeTabIndicator($(".tabs"),$("#tabIndicator"));setTheme("light");setLanguage();updateSequenceModeUI();$("#sixFrameToggle").checked=state.sixFrame;registerServiceWorker();window.__dnaAnalyzerReady=true;
}
/* Initial state is intentionally empty; analysis starts only after an explicit user action. */
init();
