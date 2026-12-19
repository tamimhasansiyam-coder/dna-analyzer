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
export function validateDNASequence(value,{language="en",field="DNA"}={}){
  const sequence=String(value??"").replace(/\\s+/g,"").toUpperCase();
  const invalid=[...sequence].map((character,index)=>({character,position:index+1})).filter(item=>!"ATGC".includes(item.character));
  if(!sequence)throw new Error(language==="bn"?"একটি "+field+" sequence দিন।":"Enter a "+field+" sequence.");
  if(invalid.length){
    const details=invalid.map(item=>(language==="bn"? "'"+item.character+"' (অবস্থান "+item.position+")":"'"+item.character+"' at "+item.position)).join(", ");
    throw new Error(language==="bn"? "অবৈধ DNA sequence: "+details+"। শুধু A, T, G, C গ্রহণযোগ্য.":"Invalid DNA sequence: "+details+". Only A, T, G, C are allowed.");
  }
  return sequence;
}
export function normalizeDNA(value,options={}){return validateDNASequence(value,options);}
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
  function roundedRect(ctx,x,y,w,h,r,fill,stroke){
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
    else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);}
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function stageBackground(ctx,w,h){
    const g=ctx.createRadialGradient(w*.48,h*.42,8,w*.5,h*.5,Math.max(w,h)*.76);
    g.addColorStop(0,"#0F2138");g.addColorStop(1,"#07111F");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  }
  function drawHelix(){
    const canvas=q("#helixCanvas");if(!canvas)return;
    let dna;try{dna=validateDNASequence(q("#helixSequence").value,{language:lang(),field:"Helix DNA"});}catch(error){const size=canvasSize(canvas);size.ctx.clearRect(0,0,size.w,size.h);["#helixWindowGC","#helixWindowHB","#helixWindowLength","#helixFullGC","#helixFullHB","#helixFullLength"].forEach(selector=>{if(q(selector))q(selector).textContent="—";});let notice=q("#helixValidationError");if(!notice){notice=document.createElement("p");notice.id="helixValidationError";notice.className="lab-validation-error";q("#helixSequence").insertAdjacentElement("afterend",notice);}notice.textContent=error.message;return;}const size=canvasSize(canvas),ctx=size.ctx,w=size.w,h=size.h,windowSeq=dna.slice(helixOffset,helixOffset+12);
    ctx.clearRect(0,0,w,h);stageBackground(ctx,w,h);
    const x0=34,x1=w-34,span=Math.max(1,x1-x0),dx=windowSeq.length>1?span/(windowSeq.length-1):0;
    const cy=h*.5,amp=Math.min(65,h*.27),rad=twist*Math.PI/180;
    const points=[...windowSeq].map((b,i)=>{const a=helixPhase+i*rad;return {x:x0+i*dx,top:cy+Math.sin(a)*amp,bottom:cy-Math.sin(a)*amp,depth:Math.cos(a),base:b,comp:dnaComplement[b]};});
    for(const strand of ["teal","indigo"])for(const depth of ["back","front"])for(let i=0;i<points.length-1;i++){
      const p=points[i],n=points[i+1],mid=(p.depth+n.depth)*.5,front=(strand==="teal"?mid:-mid)>=0;
      if((depth==="front")!==front)continue;
      const y1=strand==="teal"?p.top:p.bottom,y2=strand==="teal"?n.top:n.bottom;
      ctx.save();ctx.globalAlpha=depth==="front"?.98:.28;ctx.lineWidth=depth==="front"?5:3;
      ctx.strokeStyle=strand==="teal"?"#20D6B2":"#7776FF";ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=depth==="front"?13:2;
      ctx.beginPath();ctx.moveTo(p.x,y1);ctx.quadraticCurveTo((p.x+n.x)/2,(y1+y2)/2-2,n.x,y2);ctx.stroke();ctx.restore();
    }
    points.forEach(p=>{
      const drawBase=(y,base,front)=>{const fill=copy[base]||"#8192A7";ctx.save();ctx.globalAlpha=front?1:.64;if(front){ctx.shadowColor=fill;ctx.shadowBlur=9;}roundedRect(ctx,p.x-10,y-9,20,18,6,fill,front?"rgba(255,255,255,.65)":"rgba(255,255,255,.16)");ctx.shadowBlur=0;ctx.fillStyle="#fff";ctx.font="800 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(base,p.x,y+.3);ctx.restore();};
      ctx.save();ctx.strokeStyle="rgba(160,190,220,.38)";ctx.lineWidth=1.2;ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(p.x,p.top+8);ctx.lineTo(p.x,p.bottom-8);ctx.stroke();ctx.setLineDash([]);
      const hb=(p.base==="A"||p.base==="T")?2:3;ctx.fillStyle="rgba(190,220,245,.92)";
      for(let k=0;k<hb;k++){const y=p.top+(p.bottom-p.top)*(k+1)/(hb+1);ctx.beginPath();ctx.arc(p.x,y,1.25,0,Math.PI*2);ctx.fill();}
      drawBase(p.top,p.base,p.depth>=0);drawBase(p.bottom,p.comp,p.depth<0);ctx.restore();
    });
    const badge=(x,y,label)=>{ctx.save();ctx.font="700 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";roundedRect(ctx,x-17,y-10,34,20,8,"rgba(17,39,63,.94)","rgba(93,129,165,.55)");ctx.fillStyle="#D9EAF7";ctx.fillText(label,x,y+.5);ctx.restore();};
    badge(20,cy-amp-22,"5′");badge(20,cy+amp+22,"3′");badge(w-20,cy-amp-22,"3′");badge(w-20,cy+amp+22,"5′");
    const wm=helixMetrics(windowSeq),fm=helixMetrics(dna);
    q("#helixWindowGC").textContent=wm.gcPercent.toFixed(1)+"%";q("#helixWindowHB").textContent=String(wm.hydrogenBonds);q("#helixWindowLength").textContent=String(wm.length)+" bp";
    q("#helixFullGC").textContent=fm.gcPercent.toFixed(1)+"%";q("#helixFullHB").textContent=String(fm.hydrogenBonds);q("#helixFullLength").textContent=String(fm.length)+" bp";
    q("#helixOffsetLabel").textContent=windowSeq.length?String(helixOffset+1)+"–"+String(helixOffset+windowSeq.length):"—";
  }
  function helixTick(now){
    if(!helixPlaying||document.hidden||reduce?.matches||activeTool!=="helix"){helixFrame=0;drawHelix();return;}
    if(now-helixLast>=16){const dt=Math.min(34,now-(helixLast||now));helixPhase=(helixPhase+dt*.00115)%(Math.PI*2);drawHelix();helixLast=now;}
    helixFrame=requestAnimationFrame(helixTick);
  }
  function startHelix(){
    if(helixFrame)cancelAnimationFrame(helixFrame);helixFrame=0;
    if(helixPlaying&&!document.hidden&&!reduce?.matches&&activeTool==="helix")helixFrame=requestAnimationFrame(helixTick);
    else drawHelix();
  }
  function drawExpression(){
    const canvas=q("#expressionCanvas");if(!canvas)return;
    const z=canvasSize(canvas),ctx=z.ctx,w=z.w,h=z.h,stage=expressionStage,p=expressionProgress;
    ctx.clearRect(0,0,w,h);stageBackground(ctx,w,h);
    const split=w*.59;
    ctx.save();ctx.fillStyle="rgba(19,48,75,.28)";ctx.fillRect(0,0,split,h);
    const membrane=ctx.createLinearGradient(split-7,0,split+7,0);membrane.addColorStop(0,"rgba(71,119,158,.08)");membrane.addColorStop(.5,"rgba(126,174,211,.38)");membrane.addColorStop(1,"rgba(71,119,158,.08)");
    ctx.fillStyle=membrane;ctx.fillRect(split-7,0,14,h);
    for(let y=22;y<h-10;y+=31){ctx.beginPath();ctx.ellipse(split,y,7,4,0,0,Math.PI*2);ctx.fillStyle="#1B3854";ctx.fill();ctx.strokeStyle="rgba(115,166,203,.55)";ctx.lineWidth=1;ctx.stroke();}
    ctx.fillStyle="#9CB9D1";ctx.font="700 10px system-ui";ctx.textAlign="left";ctx.fillText(text("nucleus"),16,18);ctx.textAlign="right";ctx.fillText(text("cytoplasm"),w-14,18);ctx.restore();
    const glow=(x,y,r,color)=>{const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
    const label=(value,x,y,color="#D8E8F6",align="center",size=9)=>{ctx.fillStyle=color;ctx.font="700 "+size+"px system-ui";ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(value,x,y);};
    const rnaBase=(b,x,y,wid=9)=>{roundedRect(ctx,x-wid/2,y-8,wid,16,3,copy[b==="U"?"T":b]||"#12B981","rgba(255,255,255,.22)");label(b,x,y,"#fff","center",7);};
    const drawBracket=(x1,x2,y,name,color)=>{ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x1,y+7);ctx.lineTo(x1,y);ctx.lineTo(x2,y);ctx.lineTo(x2,y+7);ctx.stroke();label(name,(x1+x2)/2,y-8,color,"center",8);};
    if(stage===0){
      const x0=24,x1=split-17,geneW=x1-x0,geneY=h*.43,amp=10,total=PRE_MRNA.length;
      const e1=x0+geneW*EXON1.length/total,e2=x0+geneW*(EXON1.length+INTRON.length)/total;
      drawBracket(x0,e1,h*.25,text("exon1"),"#12B981");drawBracket(e1,e2,h*.25,text("intron"),"#F59E0B");drawBracket(e2,x1-12,h*.25,text("exon2"),"#60A5FA");
      const genePhase=p*2.2;
      ctx.save();ctx.lineWidth=3;ctx.shadowBlur=7;
      for(let strand=0;strand<2;strand++){
        ctx.beginPath();for(let s=0;s<=120;s++){const t=s/120,x=x0+t*geneW,y=geneY+(strand===0?1:-1)*Math.sin(t*Math.PI*5+genePhase)*amp;if(s===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
        ctx.strokeStyle=strand===0?"#18D6B1":"#7776FF";ctx.shadowColor=ctx.strokeStyle;ctx.globalAlpha=strand===0?.95:.7;ctx.stroke();
      }ctx.restore();
      const px=x0+geneW*p,by=geneY;
      glow(px,by,38,"rgba(18,185,129,.22)");ctx.save();ctx.strokeStyle="rgba(69,240,182,.85)";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(px,by,25,34,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      glow(px,by-20,24,"rgba(18,185,129,.4)");ctx.fillStyle="#12B981";ctx.beginPath();ctx.arc(px,by-20,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#B8FFE5";ctx.lineWidth=2;ctx.stroke();label("RNA",px,by-20,"#05251E","center",8);
      const count=Math.floor(total*p),tailStart=Math.min(px+20,x1-4),tailEnd=w-18;
      ctx.save();ctx.strokeStyle="#EC4899";ctx.lineWidth=3;ctx.shadowColor="#EC4899";ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(tailStart,by+34);ctx.bezierCurveTo(tailStart+22,by+76,tailEnd-26,h*.72,tailEnd,h*.68);ctx.stroke();ctx.restore();
      for(let i=0;i<count;i++){const t=count<=1?0:i/(total-1),x=tailStart+(tailEnd-tailStart)*t,y=by+38+(h*.68-by-38)*t;rnaBase(PRE_MRNA[i],x,y,Math.min(9,(tailEnd-tailStart)/total));}
      label(text("premRNA"),w*.78,h*.79,"#F6B8D7","center",9);label("21 nt",w*.78,h*.85,"#9CB9D1","center",8);label(text("transcription"),w*.5,h-12);
    }else if(stage===1){
      const x0=22,x1=w-22,trackW=x1-x0,y=h*.43,total=PRE_MRNA.length;
      const e1w=trackW*EXON1.length/total,iw=trackW*INTRON.length/total,e2w=trackW*EXON2.length/total;
      const xA=x0+e1w,xB=xA+iw,join=xA+(xB-xA)*(1-p);
      ctx.lineWidth=5;ctx.lineCap="round";ctx.strokeStyle="#12B981";ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(xA,y);ctx.stroke();
      if(p<.98){ctx.strokeStyle="#F59E0B";ctx.beginPath();ctx.moveTo(xA,y);ctx.lineTo(xB,y);ctx.stroke();}
      ctx.strokeStyle="#60A5FA";ctx.beginPath();ctx.moveTo(join,y);ctx.lineTo(x1,y);ctx.stroke();
      ctx.save();ctx.strokeStyle="#F59E0B";ctx.lineWidth=3;ctx.shadowColor="#F59E0B";ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(xA,y);ctx.quadraticCurveTo((xA+xB)/2,y-72*p,xB,y);ctx.stroke();ctx.restore();
      [xA,join].forEach((x,i)=>{glow(x,y,29,"rgba(94,234,212,.16)");ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.strokeStyle="#5EEAD4";ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.strokeStyle="rgba(196,255,243,.75)";ctx.lineWidth=1.5;ctx.stroke();label(i===0?"5′":"3′",x,y-25,"#B8FFF0","center",8);});
      label(text("exon1"),x0+e1w/2,y+30,"#5EEAD4");label(text("intron"),(xA+xB)/2,y-83*p-8,"#FDBA74");label(text("exon2"),join+e2w/2,y+30,"#93C5FD");
      const cellW=Math.min(12,(w-44)/total),seqW=cellW*total,seqX=(w-seqW)/2,seqY=h*.62;
      for(let i=0;i<total;i++){const b=PRE_MRNA[i];rnaBase(b,seqX+(i+.5)*cellW,seqY,cellW-1);}
      label(text("premRNA"),w*.5,h*.70,"#D7E7F4");
      if(p>.55){const mw=Math.min(13,(w-44)/MATURE_MRNA.length),sx=(w-mw*MATURE_MRNA.length)/2,sy=h*.75;for(let i=0;i<MATURE_MRNA.length;i++)rnaBase(MATURE_MRNA[i],sx+(i+.5)*mw,sy,mw-1);label(text("mature")+" · 15 nt",w*.5,h*.83,"#86E9D3");}
      label(text("splicing"),w*.5,h-12);
    }else{
      const x0=split+10,x1=w-14,trackW=x1-x0,cellW=trackW/MATURE_MRNA.length,y=h*.48;
      for(let i=0;i<MATURE_MRNA.length;i++){
        const codon=Math.floor(i/3),active=codon===Math.min(4,Math.floor(p*5));
        roundedRect(ctx,x0+i*cellW+1,y-10,cellW-2,20,3,active?"rgba(236,72,153,.48)":i<6?"rgba(18,185,129,.22)":"rgba(96,165,250,.2)",active?"#F0ABFC":"rgba(140,170,200,.3)");
        label(MATURE_MRNA[i],x0+(i+.5)*cellW,y,"#F8E8F6","center",Math.max(6,Math.min(8,cellW-1)));
      }
      const activeCodon=Math.min(4,Math.floor(p*5)),ribX=x0+(activeCodon*3+1.5)*cellW;
      glow(ribX,y,42,"rgba(236,72,153,.25)");ctx.save();ctx.strokeStyle="#EC4899";ctx.lineWidth=5;ctx.shadowColor="#EC4899";ctx.shadowBlur=13;ctx.beginPath();ctx.ellipse(ribX,y,Math.max(22,cellW*2.2),29,0,Math.PI,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(ribX,y+5,Math.max(22,cellW*2.2),24,0,0,Math.PI);ctx.stroke();ctx.restore();
      label(text("ribosome"),ribX,y-38,"#F5B8EF","center",9);
      const aaNames=model.aminoAcids,aaColors=["#34D399","#60A5FA","#FBBF24","#A78BFA"],made=Math.min(aaNames.length,Math.floor(p*5)),chainWidth=Math.max(0,made-1)*22,chainX=Math.max(split+18,Math.min(ribX-chainWidth/2,x1-chainWidth)),chainY=y-68;
      ctx.save();ctx.strokeStyle="rgba(226,190,255,.78)";ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<made;i++){const x=chainX+i*22,y0=chainY-Math.sin(i*.8)*9;if(i===0)ctx.moveTo(x,y0);else ctx.lineTo(x,y0);}ctx.stroke();ctx.restore();
      for(let i=0;i<made;i++){const x=chainX+i*22,y0=chainY-Math.sin(i*.8)*9;glow(x,y0,16,"rgba(236,72,153,.2)");ctx.beginPath();ctx.arc(x,y0,9,0,Math.PI*2);ctx.fillStyle=aaColors[i%aaColors.length];ctx.fill();ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=1.5;ctx.stroke();label(aaNames[i],x,y0+20,"#EADCFB","center",7);}
      if(p>=.82)label("STOP · UAG",x1-4,h*.82,"#FDBA74","right",9);
      label(text("mature")+" · 15 nt",w*.78,h*.25,"#8DEBD4","center",8);label(text("translation"),w*.5,h-12);
    }
  }
  function setLanguage(){
    root.querySelectorAll("[data-lab-i18n]").forEach(el=>{el.textContent=text(el.dataset.labI18n);});
    q("#helixPlay").textContent=text(helixPlaying?"pause":"play");q("#expressionPlay").textContent=text(expressionPlaying?"pause":"play");
    drawHelix();drawExpression();renderMutation();renderExpressionText();
  }
  function renderMutation(){
    let result;
    try{validateDNASequence(q("#mutationReference").value,{language:lang(),field:"Reference DNA"});validateDNASequence(q("#mutationSample").value,{language:lang(),field:"Sample DNA"});result=classifyMutation(q("#mutationReference").value,q("#mutationSample").value);q("#mutationValidationError")?.remove();}
    catch(error){q("#mutationType").textContent=lang()==="bn"?"ইনপুট ত্রুটি":"Input error";q("#mutationDelta").textContent="—";q("#mutationBases").textContent="—";q("#mutationAAChanges").textContent="—";q("#mutationAA").textContent=error.message;q("#mutationAlignment").textContent="";q("#mutationReferenceAA").textContent="—";q("#mutationSampleAA").textContent="—";let notice=q("#mutationValidationError");if(!notice){notice=document.createElement("p");notice.id="mutationValidationError";notice.className="lab-validation-error";q("#mutationCompare").insertAdjacentElement("afterend",notice);}notice.textContent=error.message;return;}
    q("#mutationType").textContent=result.type;
    q("#mutationDelta").textContent=(result.delta>0?"+":"")+result.delta+" nt";
    q("#mutationBases").textContent=String(result.changedBases);q("#mutationAAChanges").textContent=String(result.aaDifferences??0);
    const c=result.codonChange;
    q("#mutationAA").textContent=c?("Codon "+c.index+": "+c.referenceCodon+" ("+c.referenceAA+") → "+c.sampleCodon+" ("+c.sampleAA+")"):(result.type==="Frameshift"||result.type==="In-frame Indel"?text("frameAltered"):text("noAAChange"));
    const a=result.alignment,cap=240,n=Math.min(cap,a.columns),refMap=new Map(),sampleMap=new Map();
    let rp=0,sp=0,ref="",alt="",markers="";
    for(let i=0;i<n;i++){
      const x=a.reference[i],y=a.sample[i],same=x===y,cl=same?"same":x==="-"||y==="-"?"gap":"change";
      if(x!=="-"){refMap.set(rp,i);rp++;}if(y!=="-"){sampleMap.set(sp,i);sp++;}
      const selected=selectedAlignmentColumn===i?" selected":"";
      ref+="<span class='lab-base "+(x==="-"?"gap":cl)+selected+"' data-col='"+i+"' data-seq='reference' data-pos='"+Math.max(1,rp)+"'>"+x+"</span>";
      alt+="<span class='lab-base "+(y==="-"?"gap":cl)+selected+"' data-col='"+i+"' data-seq='sample' data-pos='"+Math.max(1,sp)+"'>"+y+"</span>";
      markers+="<span class='lab-marker "+cl+"' aria-label='"+(same?"match":"difference")+"'>"+(same?"·":x==="-"||y==="-"?"−":"×")+"</span>";
    }
    const aaTrack=(sequence,positions,otherSequence)=>{
      const codons=translateDNAFrame1(sequence).codons,other=translateDNAFrame1(otherSequence).codons;
      let out="";
      codons.forEach((codon,index)=>{
        const cols=[0,1,2].map(k=>positions.get(index*3+k)).filter(v=>v!==undefined);
        if(!cols.length)return;
        const start=Math.min(...cols)+1,end=Math.max(...cols)+2,aa=CODONS[codon]||"Xaa",changed=aa!==(CODONS[other[index]]||"");
        out+="<span class='lab-aa-pill "+(changed?"changed":"")+"' style='grid-column:"+start+" / "+end+"'>"+aa+"</span>";
      });
      return out;
    };
    const aaRow=(label,content)=>"<div class='lab-align-aa-row'><b>"+label+"</b><div class='lab-align-track'>"+content+"</div></div>";
    const baseRow=(label,content,kind)=>"<div class='lab-align-row "+kind+"'><b>"+label+"</b><div class='lab-align-track'>"+content+"</div></div>";
    const aaRef=aaTrack(q("#mutationReference").value,refMap,q("#mutationSample").value);
    const aaAlt=aaTrack(q("#mutationSample").value,sampleMap,q("#mutationReference").value);
    q("#mutationAlignment").innerHTML="<div class='lab-align-scroll'><div class='lab-align-inner' style='--columns:"+n+"'>"+
      aaRow("REF AA",aaRef)+baseRow(text("refShort"),ref,"ref")+baseRow("MATCH",markers,"markers")+baseRow(text("sampleShort"),alt,"sample")+aaRow("SAMPLE AA",aaAlt)+
      "</div></div>"+(a.columns>cap?"<p class='lab-note'>"+text("alignmentLimit")+" "+cap+" "+text("alignmentColumns")+".</p>":"");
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
  q("#helixSequence").addEventListener("input",()=>{q("#helixPreset").value="custom";helixOffset=0;try{const sequence=validateDNASequence(q("#helixSequence").value,{language:lang(),field:"Helix DNA"});const max=Math.max(0,sequence.length-12);q("#helixOffset").max=max;q("#helixOffset").value=0;drawHelix();q("#helixValidationError")?.remove();}catch(error){let el=q("#helixValidationError");if(!el){el=document.createElement("p");el.id="helixValidationError";el.className="lab-validation-error";q("#helixSequence").insertAdjacentElement("afterend",el);}el.textContent=error.message;q("#helixWindowGC").textContent="—";q("#helixWindowHB").textContent="—";q("#helixWindowLength").textContent="—";q("#helixFullGC").textContent="—";q("#helixFullHB").textContent="—";q("#helixFullLength").textContent="—";}});
  q("#helixOffset").addEventListener("input",e=>{helixOffset=Number(e.target.value);drawHelix();});
  q("#helixTwist").addEventListener("input",e=>{twist=Number(e.target.value);q("#helixTwistValue").textContent=twist.toFixed(1)+"°";drawHelix();});
  q("#helixPlay").addEventListener("click",()=>{helixPlaying=!helixPlaying;q("#helixPlay").textContent=text(helixPlaying?"pause":"play");startHelix();});
  q("#mutationPreset").addEventListener("change",e=>{const p=PRESETS[e.target.value];if(p){q("#mutationReference").value=p.reference;q("#mutationSample").value=p.sample;renderMutation();}});
  q("#mutationCompare").addEventListener("click",renderMutation);
  q("#mutationSubstitute").addEventListener("click",()=>applyMutationEdit("substitute"));
  q("#mutationInsert").addEventListener("click",()=>applyMutationEdit("insert"));
  q("#mutationDelete").addEventListener("click",()=>applyMutationEdit("delete"));
  q("#mutationReference").addEventListener("input",()=>{q("#mutationPreset").value="custom";renderMutation();});q("#mutationSample").addEventListener("input",()=>{q("#mutationPreset").value="custom";renderMutation();});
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
  return {setLanguage, setTheme:()=>{drawHelix();drawExpression();},setTool,activate,deactivate};
}
