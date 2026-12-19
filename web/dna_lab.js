const CODONS = {
  TTT:"Phe",TTC:"Phe",TTA:"Leu",TTG:"Leu",TCT:"Ser",TCC:"Ser",TCA:"Ser",TCG:"Ser",TAT:"Tyr",TAC:"Tyr",TAA:"STOP",TAG:"STOP",TGT:"Cys",TGC:"Cys",TGA:"STOP",TGG:"Trp",
  CTT:"Leu",CTC:"Leu",CTA:"Leu",CTG:"Leu",CCT:"Pro",CCC:"Pro",CCA:"Pro",CCG:"Pro",CAT:"His",CAC:"His",CAA:"Gln",CAG:"Gln",CGT:"Arg",CGC:"Arg",CGA:"Arg",CGG:"Arg",
  ATT:"Ile",ATC:"Ile",ATA:"Ile",ATG:"Met",ACT:"Thr",ACC:"Thr",ACA:"Thr",ACG:"Thr",AAT:"Asn",AAC:"Asn",AAA:"Lys",AAG:"Lys",AGT:"Ser",AGC:"Ser",AGA:"Arg",AGG:"Arg",
  GTT:"Val",GTC:"Val",GTA:"Val",GTG:"Val",GCT:"Ala",GCC:"Ala",GCA:"Ala",GCG:"Ala",GAT:"Asp",GAC:"Asp",GAA:"Glu",GAG:"Glu",GGT:"Gly",GGC:"Gly",GGA:"Gly",GGG:"Gly"
};
const AA1 = {Phe:"F",Leu:"L",Ser:"S",Tyr:"Y",Cys:"C",STOP:"*",Trp:"W",Pro:"P",His:"H",Gln:"Q",Arg:"R",Ile:"I",Met:"M",Thr:"T",Asn:"N",Lys:"K",Val:"V",Ala:"A",Asp:"D",Glu:"E",Gly:"G"};
const PRESETS = {
  sickle:{label:"HBB sickle-cell (Glu → Val)",reference:"ATGGTGCACCTGACTCCTGAGGAGAAG",sample:"ATGGTGCACCTGACTCCTGTGGAGAAG"},
  silent:{label:"Silent synonymous (Pro → Pro)",reference:"ATGCCAGAA",sample:"ATGCCCGAA"},
  nonsense:{label:"Nonsense (Pro → STOP)",reference:"ATGCCAGAA",sample:"ATGTAAGAA"},
  deletion:{label:"Frameshift deletion (−1 nt)",reference:"ATGAAACCCGGGTTTAAACCCGGG",sample:"ATGAACCCGGGTTTAAACCCGGG"},
  insertion:{label:"Frameshift insertion (+2 nt)",reference:"ATGAAACCCGGGTTTAAACCCGGG",sample:"ATGAAACCCAAGGGTTTAAACCCGGG"},
  custom:{label:"Custom sequences",reference:"ATGGTGCACCTGACTCCTGAGGAGAAG",sample:"ATGGTGCACCTGACTCCTGTGGAGAAG"}
};
const HELIX_PRESETS={balanced:"ATGCGTACGTAG",tata:"TATAAAAG",cpg:"CGCGGCGCGC",orf:"ATGAAACCCGGGTAA"};
const EXON1 = "AUGGUA";
const INTRON = "GUAAGU";
const EXON2 = "CCUAAAUAG";
const PRE_MRNA = EXON1 + INTRON + EXON2;
const MATURE_MRNA = EXON1 + EXON2;
const TEXT = {
  en:{back:"← Analyzer",title:"DNA Lab Workspace",intro:"Interactive visual models for DNA structure, mutation and gene expression.",helix:"Rotating DNA helix",mutation:"Mutation & alignment",expression:"Gene expression",sequence:"DNA sequence (5′ → 3′)",offset:"12-bp window start",twist:"Helix twist",play:"Play",pause:"Pause",windowGC:"Window GC%",windowHB:"Window H-bonds",windowLength:"Window length",fullGC:"Full-sequence GC%",fullHB:"Full-sequence H-bonds",fullLength:"Full sequence",windowNote:"Window metrics describe only the 12 base pairs currently drawn. Full-sequence metrics describe the complete input sequence.",preset:"Variant preset",reference:"Reference DNA",sample:"Sample DNA",compare:"Compare variants",variant:"Variant classification",changed:"Changed bases",aaChange:"Frame +1 translation",alignment:"Global alignment (Needleman–Wunsch)",alignmentNote:"The nucleotide rows are a true global alignment with gap columns, not a same-index comparison. Frame +1 amino-acid differences are counted positionally, not by protein alignment; downstream counts after indels are descriptive only.",exon1:"Exon 1",intron:"Intron",exon2:"Exon 2",pre:"Pre-mRNA",mature:"Mature mRNA",protein:"Protein",stage:"Stage",transcription:"Transcription",splicing:"RNA splicing",translation:"Translation",speed:"Speed",progress:"Progress",preLength:"Pre-mRNA length",matureLength:"Mature mRNA length",aaCount:"Amino acids before STOP",modelNote:"One consistent transcript is used at every stage: 6 nt + 6 nt + 9 nt = 21 nt pre-mRNA; removing the 6-nt intron yields 15 nt mature mRNA.",stage1:"RNA polymerase transcribes all three regions into pre-mRNA.",stage2:"The complete 6-nt intron is removed; Exon 1 and Exon 2 are joined.",stage3:"The ribosome reads mature mRNA in codons and terminates at UAG.",educational:"Educational model only · not for clinical decisions",nucleus:"NUCLEUS",cytoplasm:"CYTOPLASM",premRNA:"pre-mRNA · 21 nt",intronExcised:"intron excised",ribosome:"RIBOSOME",editTarget:"Edit target",position:"Base position",replacement:"Replacement base",substitute:"Substitute",insert:"Insert",delete:"Delete",lengthChange:"Length change",transcriptIntegrity:"Transcript integrity",expressionMetrics:"Expression metrics",refFrame:"Reference · Frame +1",sampleFrame:"Sample · Frame +1",aaDiff:"Frame +1 AA differences (positional)",refShort:"REF",sampleShort:"SAMPLE",alignmentLimit:"Showing first",alignmentColumns:"alignment columns",noAAChange:"No Frame +1 amino-acid substitution detected",frameAltered:"Reading frame altered by indel"},
  bn:{back:"← Analyzer",title:"DNA Lab Workspace",intro:"DNA structure, mutation এবং gene expression-এর interactive visual model.",helix:"Rotating DNA helix",mutation:"Mutation ও alignment",expression:"Gene expression",sequence:"DNA sequence (5′ → 3′)",offset:"১২-bp window শুরু",twist:"Helix twist",play:"চালু",pause:"থামান",windowGC:"Window GC%",windowHB:"Window H-bonds",windowLength:"Window length",fullGC:"সম্পূর্ণ sequence GC%",fullHB:"সম্পূর্ণ H-bonds",fullLength:"সম্পূর্ণ sequence",windowNote:"Window metrics শুধু বর্তমানে আঁকা ১২টি base pair-এর জন্য। Full-sequence metrics সম্পূর্ণ input sequence-এর জন্য।",preset:"Variant preset",reference:"Reference DNA",sample:"Sample DNA",compare:"Variant তুলনা",variant:"Variant classification",changed:"পরিবর্তিত base",aaChange:"Frame +1 translation",alignment:"Global alignment (Needleman–Wunsch)",alignmentNote:"Nucleotide row-তে gap column-সহ true global alignment দেখানো হয়; একই index ধরে তুলনা নয়। Frame +1 amino-acid difference positional count, protein alignment নয়; indel-এর পরের count কেবল বর্ণনামূলক।",exon1:"Exon 1",intron:"Intron",exon2:"Exon 2",pre:"Pre-mRNA",mature:"Mature mRNA",protein:"Protein",stage:"ধাপ",transcription:"Transcription",splicing:"RNA splicing",translation:"Translation",speed:"গতি",progress:"অগ্রগতি",preLength:"Pre-mRNA length",matureLength:"Mature mRNA length",aaCount:"STOP-এর আগে amino acid",modelNote:"একই transcript সব ধাপে ব্যবহৃত: ৬ nt + ৬ nt + ৯ nt = ২১ nt pre-mRNA; ৬-nt intron বাদে ১৫ nt mature mRNA।",stage1:"RNA polymerase তিনটি region transcribe করে pre-mRNA তৈরি করে।",stage2:"সম্পূর্ণ ৬-nt intron বাদ যায়; Exon 1 ও Exon 2 যুক্ত হয়।",stage3:"Ribosome mature mRNA-কে codon ধরে পড়ে এবং UAG-এ থামে।",educational:"শুধু শিক্ষামূলক মডেল · চিকিৎসা সিদ্ধান্তের জন্য নয়",nucleus:"কোষকেন্দ্র",cytoplasm:"সাইটোপ্লাজম",premRNA:"pre-mRNA · ২১ nt",intronExcised:"intron অপসারিত",ribosome:"রাইবোসোম",editTarget:"সম্পাদনার লক্ষ্য",position:"Base position",replacement:"Replacement base",substitute:"পরিবর্তন",insert:"Insert",delete:"Delete",lengthChange:"দৈর্ঘ্য পরিবর্তন",transcriptIntegrity:"Transcript-এর অখণ্ডতা",expressionMetrics:"Gene expression metrics",refFrame:"Reference · Frame +1",sampleFrame:"Sample · Frame +1",aaDiff:"Frame +1 AA differences (positional)",refShort:"REF",sampleShort:"SAMPLE",alignmentLimit:"প্রথম",alignmentColumns:"alignment column দেখানো হচ্ছে",noAAChange:"Frame +1-এ amino-acid পরিবর্তন নেই",frameAltered:"Indel-এর কারণে reading frame পরিবর্তিত"}
};
export function normalizeDNA(value){return String(value||"").toUpperCase().replace(/[^ATGC]/g,"");}
export function translateDNAFrame1(value){
  const dna=normalizeDNA(value), codons=[], aminoAcids=[];
  for(let i=0;i+2<dna.length;i+=3){const codon=dna.slice(i,i+3),aa=CODONS[codon]||"Xaa";codons.push(codon);if(aa==="STOP"){codons[codons.length-1]=codon;break;}aminoAcids.push(aa);}
  return {codons,aminoAcids,protein:aminoAcids.map(aa=>AA1[aa]||"X").join(""),stopped:codons.length>0&&CODONS[codons[codons.length-1]]==="STOP"};
}
export function alignGlobal(reference,sample){
  const a=normalizeDNA(reference),b=normalizeDNA(sample),n=a.length,m=b.length;
  if(n>1000||m>1000)throw new Error("Global alignment is limited to 1,000 nt per sequence.");
  const score=Array.from({length:n+1},()=>new Int32Array(m+1)),trace=Array.from({length:n+1},()=>new Uint8Array(m+1));
  for(let i=1;i<=n;i++){score[i][0]=-2*i;trace[i][0]=1;}
  for(let j=1;j<=m;j++){score[0][j]=-2*j;trace[0][j]=2;}
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
    const diag=score[i-1][j-1]+(a[i-1]===b[j-1]?2:-1),up=score[i-1][j]-2,left=score[i][j-1]-2;
    if(diag>=up&&diag>=left){score[i][j]=diag;trace[i][j]=0;}else if(up>=left){score[i][j]=up;trace[i][j]=1;}else{score[i][j]=left;trace[i][j]=2;}
  }
  let i=n,j=m,ar="",br="";
  while(i>0||j>0){const t=trace[i][j];if(i>0&&j>0&&t===0){ar=a[--i]+ar;br=b[--j]+br;}else if(i>0&&(j===0||t===1)){ar=a[--i]+ar;br="-"+br;}else{ar="-"+ar;br=b[--j]+br;}}
  return {reference:ar,sample:br,score:score[n][m],columns:ar.length};
}
export function classifyMutation(reference,sample){
  const ref=normalizeDNA(reference),alt=normalizeDNA(sample),delta=alt.length-ref.length,alignment=alignGlobal(ref,alt),rt=translateDNAFrame1(ref),st=translateDNAFrame1(alt);
  let aaDifferences=0;for(let k=0;k<Math.max(rt.aminoAcids.length,st.aminoAcids.length);k++)if(rt.aminoAcids[k]!==st.aminoAcids[k])aaDifferences++;
  if(delta!==0)return {type:Math.abs(delta)%3===0?"In-frame Indel":"Frameshift",delta,alignment,changedBases:alignment.reference.split("").filter((c,i)=>c!==alignment.sample[i]).length,aaDifferences,referenceTranslation:rt,sampleTranslation:st,codonChange:null};
  const limit=Math.max(rt.codons.length,st.codons.length);let codonChange=null;
  for(let k=0;k<limit;k++)if(rt.codons[k]!==st.codons[k]){codonChange={index:k+1,referenceCodon:rt.codons[k]||"—",sampleCodon:st.codons[k]||"—",referenceAA:rt.aminoAcids[k]||"STOP",sampleAA:st.aminoAcids[k]||"STOP"};break;}
  let type="No coding change";
  if(codonChange){if(codonChange.sampleAA==="STOP"&&codonChange.referenceAA!=="STOP")type="Nonsense";else if(codonChange.referenceAA==="STOP"&&codonChange.sampleAA!=="STOP")type="Stop-loss";else if(codonChange.referenceAA===codonChange.sampleAA)type="Silent";else type="Missense";}
  return {type,delta,alignment,changedBases:[...ref].filter((c,i)=>c!==alt[i]).length,aaDifferences,referenceTranslation:rt,sampleTranslation:st,codonChange};
}
export function helixMetrics(value){
  const dna=normalizeDNA(value);let gc=0,hb=0;
  for(const base of dna){if(base==="G"||base==="C")gc++;hb+=base==="A"||base==="T"?2:3;}
  return {length:dna.length,gcPercent:dna.length?gc/dna.length*100:0,hydrogenBonds:hb};
}
export function expressionModel(){
  const rnaToDNA=s=>s.replace(/U/g,"T"),translation=translateDNAFrame1(rnaToDNA(MATURE_MRNA));
  return {exon1:EXON1,intron:INTRON,exon2:EXON2,preMrna:PRE_MRNA,matureMrna:MATURE_MRNA,preLength:PRE_MRNA.length,matureLength:MATURE_MRNA.length,codons:translation.codons,aminoAcids:translation.aminoAcids,protein:translation.aminoAcids.join("–"),stop:translation.stopped};
}
export function createDNALab(options){
  const root=options.root,lang=options.getLanguage,theme=options.getTheme;
  if(!root)throw new Error("DNA Lab root element is required.");
  const q=s=>root.querySelector(s),model=expressionModel();
  let activeTool="helix",helixPlaying=true,helixFrame=0,helixPhase=0,helixLast=0,helixOffset=0,twist=35.9,selectedAlignmentColumn=-1;
  let expressionStage=0,expressionPlaying=false,expressionFrame=0,expressionLast=0,expressionProgress=0,expressionSpeed=1;
  const reduce=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
  const copy={A:"#12B981",T:"#F97316",C:"#2F81F7",G:"#EC4899"};
  const dnaComplement={A:"T",T:"A",C:"G",G:"C"};
  function text(key){return (TEXT[lang()]||TEXT.en)[key]||key;}
  function t(key){const el=q('[data-lab-i18n="'+key+'"]');if(el)el.textContent=text(key);}
  function canvasSize(canvas){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    const w=Math.max(280,Math.floor(rect.width||600)),h=Math.max(190,Math.floor(rect.height||260));
    if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}
    const ctx=canvas.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);return {ctx,w,h};
  }
  function drawHelix(){
    const canvas=q("#helixCanvas");if(!canvas)return;
    const size=canvasSize(canvas),ctx=size.ctx,w=size.w,h=size.h,dna=normalizeDNA(q("#helixSequence").value),windowSeq=dna.slice(helixOffset,helixOffset+12);
    ctx.clearRect(0,0,w,h);ctx.fillStyle=theme()==="dark"?"#0b1929":"#edf4f8";ctx.fillRect(0,0,w,h);
    const cx=w/2,step=Math.min(27,(h-44)/Math.max(1,windowSeq.length)),amp=Math.min(64,w*.22);
    for(let i=0;i<windowSeq.length;i++){
      const a=helixPhase+i*twist*Math.PI/180,x1=cx+Math.sin(a)*amp,x2=cx-Math.sin(a)*amp,y=22+i*step;
      const b=windowSeq[i],c=dnaComplement[b];
      ctx.strokeStyle="rgba(100,130,155,.62)";ctx.lineWidth=1.3;ctx.setLineDash([2,4]);const bondCount=(b==="A"||b==="T")?2:3;for(let bond=0;bond<bondCount;bond++){const by=y+(bond-(bondCount-1)/2)*4;ctx.beginPath();ctx.moveTo(x1+10,by);ctx.lineTo(x2-10,by);ctx.stroke();}ctx.setLineDash([]);
      ctx.strokeStyle="#8da2b5";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();
      ctx.fillStyle=copy[b]||"#8493a3";ctx.beginPath();ctx.arc(x1,y,8,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=copy[c]||"#8493a3";ctx.beginPath();ctx.arc(x2,y,8,0,Math.PI*2);ctx.fill();
      ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillStyle="#fff";ctx.fillText(b,x1,y+3.5);ctx.fillText(c,x2,y+3.5);
    }
    ctx.font="11px system-ui";ctx.fillStyle=theme()==="dark"?"#c8d6e4":"#526579";ctx.textAlign="left";ctx.fillText("5′",12,18);ctx.fillText("3′",12,h-8);ctx.textAlign="right";ctx.fillText("3′",w-12,18);ctx.fillText("5′",w-12,h-8);
    const wm=helixMetrics(windowSeq),fm=helixMetrics(dna);
    q("#helixWindowGC").textContent=wm.gcPercent.toFixed(1)+"%";q("#helixWindowHB").textContent=String(wm.hydrogenBonds);q("#helixWindowLength").textContent=String(wm.length)+" bp";
    q("#helixFullGC").textContent=fm.gcPercent.toFixed(1)+"%";q("#helixFullHB").textContent=String(fm.hydrogenBonds);q("#helixFullLength").textContent=String(fm.length)+" bp";
    q("#helixOffsetLabel").textContent=windowSeq.length?String(helixOffset+1)+"–"+String(helixOffset+windowSeq.length):"—";
  }
  function helixTick(now){
    if(!helixPlaying||document.hidden||reduce?.matches||activeTool!=="helix"){helixFrame=0;drawHelix();return;}
    if(now-helixLast>30){helixPhase=(helixPhase+.018)%(Math.PI*2);drawHelix();helixLast=now;}
    helixFrame=requestAnimationFrame(helixTick);
  }
  function startHelix(){
    if(helixFrame)cancelAnimationFrame(helixFrame);helixFrame=0;
    if(helixPlaying&&!document.hidden&&!reduce?.matches&&activeTool==="helix")helixFrame=requestAnimationFrame(helixTick);
    else drawHelix();
  }
  function drawExpression(){
    const canvas=q("#expressionCanvas");if(!canvas)return;
    const z=canvasSize(canvas),ctx=z.ctx,w=z.w,h=z.h;ctx.clearRect(0,0,w,h);
    ctx.fillStyle=theme()==="dark"?"#0b1929":"#edf4f8";ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#7b8fa3";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(w*.28,h*.48,Math.min(72,h*.31),0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=theme()==="dark"?"#c8d6e4":"#526579";ctx.font="12px system-ui";ctx.textAlign="center";ctx.fillText(text("nucleus"),w*.28,h*.15);ctx.fillText(text("cytoplasm"),w*.76,h*.15);
    ctx.strokeStyle="#12B981";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(w*.13,h*.42);ctx.lineTo(w*.43,h*.42);ctx.stroke();
    ctx.strokeStyle="#2F81F7";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(w*.13,h*.53);ctx.lineTo(w*.43,h*.53);ctx.stroke();
    const stage=expressionStage;
    if(stage===0){
      const x=w*(.16+.24*expressionProgress);ctx.fillStyle="#F97316";ctx.beginPath();ctx.arc(x,h*.47,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.font="9px system-ui";ctx.fillText("RNAP",x,h*.475);
      ctx.strokeStyle="#EC4899";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w*.42,h*.52);ctx.quadraticCurveTo(w*.52,h*.66,w*.62,h*.56);ctx.stroke();
      ctx.fillStyle="#526579";ctx.fillText(text("premRNA"),w*.62,h*.65);
    }else if(stage===1){
      ctx.fillStyle="#EC4899";ctx.fillRect(w*.48,h*.42,w*.22,8);ctx.fillStyle="#F97316";ctx.fillRect(w*.48,h*.55,w*.06,8);
      ctx.fillStyle="#526579";ctx.fillText(text("intronExcised"),w*.61,h*.7);
    }else{
      ctx.strokeStyle="#EC4899";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(w*.48,h*.51);ctx.lineTo(w*.88,h*.51);ctx.stroke();
      ctx.fillStyle="#F97316";ctx.beginPath();ctx.ellipse(w*(.5+.34*expressionProgress),h*.51,22,15,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#fff";ctx.font="9px system-ui";ctx.fillText(text("ribosome"),w*(.5+.34*expressionProgress),h*.515);
      ctx.fillStyle="#12B981";for(let i=0;i<model.aminoAcids.length;i++){ctx.beginPath();ctx.arc(w*.5+i*12,h*.69,4,0,Math.PI*2);ctx.fill();}
    }
    ctx.fillStyle=theme()==="dark"?"#c8d6e4":"#526579";ctx.font="11px system-ui";ctx.fillText([text("transcription"),text("splicing"),text("translation")][stage],w*.5,h-12);
  }
  function setLanguage(){
    root.querySelectorAll("[data-lab-i18n]").forEach(el=>{el.textContent=text(el.dataset.labI18n);});
    q("#helixPlay").textContent=text(helixPlaying?"pause":"play");q("#expressionPlay").textContent=text(expressionPlaying?"pause":"play");
    drawHelix();drawExpression();renderMutation();renderExpressionText();
  }
  function renderMutation(){
    let result;
    try{result=classifyMutation(q("#mutationReference").value,q("#mutationSample").value);}
    catch(error){q("#mutationType").textContent="Limit";q("#mutationAA").textContent=error.message;q("#mutationAlignment").textContent="";return;}
    q("#mutationType").textContent=result.type;
    q("#mutationDelta").textContent=(result.delta>0?"+":"")+result.delta+" nt";
    q("#mutationBases").textContent=String(result.changedBases);q("#mutationAAChanges").textContent=String(result.aaDifferences??0);
    const c=result.codonChange;
    q("#mutationAA").textContent=c?("Codon "+c.index+": "+c.referenceCodon+" ("+c.referenceAA+") → "+c.sampleCodon+" ("+c.sampleAA+")"):(result.type==="Frameshift"||result.type==="In-frame Indel"?text("frameAltered"):text("noAAChange"));
    const a=result.alignment,cap=240,from=0,to=Math.min(cap,a.columns);
    let ref="",alt="",bars="",refPos=0,altPos=0;
    for(let i=from;i<to;i++){
      const x=a.reference[i],y=a.sample[i],same=x===y,cl=same?"same":x==="-"||y==="-"?"gap":"change";
      if(x!=="-")refPos++;if(y!=="-")altPos++;
      const selected=selectedAlignmentColumn===i?" selected":"";
      ref+="<span class='lab-base "+(x==="-"?"gap":cl)+selected+"' data-col='"+i+"' data-seq='reference' data-pos='"+refPos+"'>"+x+"</span>";
      alt+="<span class='lab-base "+(y==="-"?"gap":cl)+selected+"' data-col='"+i+"' data-seq='sample' data-pos='"+altPos+"'>"+y+"</span>";
      bars+="<span class='lab-diff "+cl+"'></span>";
    }
    q("#mutationAlignment").innerHTML="<div class='lab-align-row'><b>"+text("refShort")+"</b><div>"+ref+"</div></div><div class='lab-align-row'><b>"+text("sampleShort")+"</b><div>"+alt+"</div></div><div class='lab-align-bars'>"+bars+"</div>"+(a.columns>cap?"<p class='lab-note'>"+text("alignmentLimit")+" "+cap+" "+text("alignmentColumns")+".</p>":"");
    q("#mutationNote").textContent=text("alignmentNote");
    q("#mutationAlignment").querySelectorAll("[data-col]").forEach(cell=>cell.addEventListener("click",()=>{selectedAlignmentColumn=Number(cell.dataset.col);q("#mutationEditTarget").value=cell.dataset.seq;q("#mutationEditPosition").value=Math.max(1,Number(cell.dataset.pos)||1);renderMutation();}));
    q("#mutationReferenceAA").textContent=result.referenceTranslation.aminoAcids.join("–")||"—";
    q("#mutationSampleAA").textContent=result.sampleTranslation.aminoAcids.join("–")||"—";
  }
  function applyMutationEdit(kind){
    const target=q("#mutationEditTarget").value==="reference"?q("#mutationReference"):q("#mutationSample");
    const sequence=normalizeDNA(target.value),position=Math.max(1,Math.min(sequence.length,Number(q("#mutationEditPosition").value)||1)),base=q("#mutationEditBase").value;
    if(kind==="substitute"&&sequence.length)target.value=sequence.slice(0,position-1)+base+sequence.slice(position);
    if(kind==="insert")target.value=sequence.slice(0,position)+base+sequence.slice(position);
    if(kind==="delete"&&sequence.length)target.value=sequence.slice(0,position-1)+sequence.slice(position);
    selectedAlignmentColumn=-1;renderMutation();
  }
  function renderExpressionText(){
    q("#exprPre").textContent=model.preMrna+" ("+model.preLength+" nt)";
    q("#exprMature").textContent=model.matureMrna+" ("+model.matureLength+" nt)";
    q("#exprProtein").textContent=model.protein+" · STOP";
    q("#exprExon1").textContent=model.exon1+" · "+model.exon1.length+" nt";
    q("#exprIntron").textContent=model.intron+" · "+model.intron.length+" nt";
    q("#exprExon2").textContent=model.exon2+" · "+model.exon2.length+" nt";
    q("#exprStageLabel").textContent=[text("stage1"),text("stage2"),text("stage3")][expressionStage];
    q("#exprPreLength").textContent=model.preLength+" nt";q("#exprMatureLength").textContent=model.matureLength+" nt";q("#exprAA").textContent=model.aminoAcids.length;
    q("#exprProgress").value=Math.round(expressionProgress*100);q("#exprProgressLabel").textContent=Math.round(expressionProgress*100)+"%";
    root.querySelectorAll("[data-stage]").forEach(b=>b.classList.toggle("active",Number(b.dataset.stage)===expressionStage));
  }
  function renderAll(){setLanguage();}
  function setTool(name){
    activeTool=name;
    root.querySelectorAll("[data-lab-tab]").forEach(b=>b.classList.toggle("active",b.dataset.labTab===name));
    root.querySelectorAll("[data-lab-panel]").forEach(p=>p.hidden=p.dataset.labPanel!==name);
    if(name==="helix")startHelix();else{if(helixFrame)cancelAnimationFrame(helixFrame);helixFrame=0;drawHelix();}
    if(name==="expression")drawExpression();
  }
  function setExpressionStage(stage){expressionStage=stage;expressionProgress=0;expressionPlaying=false;if(expressionFrame)cancelAnimationFrame(expressionFrame);expressionFrame=0;q("#expressionPlay").textContent=text("play");renderExpressionText();drawExpression();}
  function expressionTick(now){
    if(!expressionPlaying||document.hidden||reduce?.matches||activeTool!=="expression"){expressionFrame=0;drawExpression();return;}
    const dt=expressionLast?now-expressionLast:0;expressionLast=now;expressionProgress=Math.min(1,expressionProgress+dt/5000*expressionSpeed);
    renderExpressionText();drawExpression();
    if(expressionProgress<1)expressionFrame=requestAnimationFrame(expressionTick);else{expressionPlaying=false;expressionFrame=0;q("#expressionPlay").textContent=text("play");}
  }
  function startExpression(){
    if(expressionFrame)cancelAnimationFrame(expressionFrame);expressionFrame=0;expressionLast=0;
    if(expressionPlaying&&!document.hidden&&!reduce?.matches&&activeTool==="expression")expressionFrame=requestAnimationFrame(expressionTick);else drawExpression();
  }
  function activate(){if(activeTool==="helix")startHelix();if(activeTool==="expression")startExpression();drawHelix();drawExpression();}
  function deactivate(){if(helixFrame)cancelAnimationFrame(helixFrame);helixFrame=0;if(expressionFrame)cancelAnimationFrame(expressionFrame);expressionFrame=0;}
  root.querySelectorAll("[data-lab-tab]").forEach(b=>b.addEventListener("click",()=>setTool(b.dataset.labTab)));
  q("#labBack").addEventListener("click",()=>options.onBack?.());
  q("#helixPreset").addEventListener("change",e=>{const preset=HELIX_PRESETS[e.target.value];if(preset)q("#helixSequence").value=preset;helixOffset=0;const max=Math.max(0,normalizeDNA(q("#helixSequence").value).length-12);q("#helixOffset").max=max;q("#helixOffset").value=0;drawHelix();});
  q("#helixSequence").addEventListener("input",()=>{q("#helixPreset").value="custom";helixOffset=0;const max=Math.max(0,normalizeDNA(q("#helixSequence").value).length-12);q("#helixOffset").max=max;q("#helixOffset").value=0;drawHelix();});
  q("#helixOffset").addEventListener("input",e=>{helixOffset=Number(e.target.value);drawHelix();});
  q("#helixTwist").addEventListener("input",e=>{twist=Number(e.target.value);q("#helixTwistValue").textContent=twist.toFixed(1)+"°";drawHelix();});
  q("#helixPlay").addEventListener("click",()=>{helixPlaying=!helixPlaying;q("#helixPlay").textContent=text(helixPlaying?"pause":"play");startHelix();});
  q("#mutationPreset").addEventListener("change",e=>{const p=PRESETS[e.target.value];if(p){q("#mutationReference").value=p.reference;q("#mutationSample").value=p.sample;renderMutation();}});
  q("#mutationCompare").addEventListener("click",renderMutation);
  q("#mutationSubstitute").addEventListener("click",()=>applyMutationEdit("substitute"));
  q("#mutationInsert").addEventListener("click",()=>applyMutationEdit("insert"));
  q("#mutationDelete").addEventListener("click",()=>applyMutationEdit("delete"));
  q("#mutationReference").addEventListener("input",renderMutation);q("#mutationSample").addEventListener("input",renderMutation);
  root.querySelectorAll("[data-stage]").forEach(b=>b.addEventListener("click",()=>setExpressionStage(Number(b.dataset.stage))));
  q("#expressionPlay").addEventListener("click",()=>{expressionPlaying=!expressionPlaying;q("#expressionPlay").textContent=text(expressionPlaying?"pause":"play");startExpression();});
  q("#expressionSpeed").addEventListener("input",e=>{expressionSpeed=Number(e.target.value);q("#expressionSpeedValue").textContent=expressionSpeed.toFixed(1)+"×";});
  q("#exprProgress").addEventListener("input",e=>{expressionProgress=Number(e.target.value)/100;renderExpressionText();drawExpression();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)deactivate();else if(root.isConnected&&!root.hidden)activate();});
  if(reduce)reduce.addEventListener?.("change",()=>{startHelix();startExpression();});
  if(typeof ResizeObserver!=="undefined"){const ro=new ResizeObserver(()=>{drawHelix();drawExpression();});ro.observe(root);}
  const initialMutation=PRESETS[q("#mutationPreset").value];
  if(initialMutation){q("#mutationReference").value=initialMutation.reference;q("#mutationSample").value=initialMutation.sample;}
  const max=Math.max(0,normalizeDNA(q("#helixSequence").value).length-12);q("#helixOffset").max=max;
  setLanguage();setTool("helix");
  return {setLanguage, setTheme:()=>{drawHelix();drawExpression();},activate,deactivate};
}
