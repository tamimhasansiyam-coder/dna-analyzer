import test from "node:test";
import assert from "node:assert/strict";
import {alignGlobal,classifyMutation,expressionModel,helixMetrics,translateDNAFrame1} from "../web/dna_lab.js";

test("HBB sickle-cell preset is a clean Frame +1 Glu-to-Val missense",()=>{
  const r=classifyMutation("ATGGTGCACCTGACTCCTGAGGAGAAG","ATGGTGCACCTGACTCCTGTGGAGAAG");
  assert.equal(r.type,"Missense");
  assert.deepEqual(r.codonChange,{index:7,referenceCodon:"GAG",sampleCodon:"GTG",referenceAA:"Glu",sampleAA:"Val"});
  assert.equal(r.referenceTranslation.protein,"MVHLTPEEK");
  assert.equal(r.sampleTranslation.protein,"MVHLTPVEK");
  assert.equal(r.aaDifferences,1);
});
test("indels distinguish in-frame length changes from frameshifts",()=>{
  assert.equal(classifyMutation("ATGAAACCC","ATGCCC").type,"In-frame Indel");
  assert.equal(classifyMutation("ATGAAACCC","ATGACCC").type,"Frameshift");
});
test("preset indel examples use the stated one- and two-base frame shifts",()=>{
  const reference="ATGAAACCCGGGTTTAAACCCGGG";
  const deletion="ATGAACCCGGGTTTAAACCCGGG";
  const insertion="ATGAAACCCAAGGGTTTAAACCCGGG";
  assert.equal(reference.length-deletion.length,1);
  assert.equal(insertion.length-reference.length,2);
  assert.equal(classifyMutation(reference,deletion).type,"Frameshift");
  assert.equal(classifyMutation(reference,insertion).type,"Frameshift");
});
test("translation terminates at the first in-frame STOP",()=>{
  const r=translateDNAFrame1("ATGGAGTAAGGG");
  assert.equal(r.protein,"ME");assert.equal(r.codons.at(-1),"TAA");assert.equal(r.stopped,true);
});
test("alignment inserts gap columns instead of positional downstream mismatches",()=>{
  const r=alignGlobal("ATGAAACCC","ATGACCC");
  assert.equal(r.reference.length,r.sample.length);
  assert.ok(r.reference.includes("-")||r.sample.includes("-"));
});
test("expression sequence is exact across transcription, splicing and translation",()=>{
  const m=expressionModel();
  assert.equal(m.preMrna,"AUGGUAGUAAGUCCUAAAUAG");assert.equal(m.preLength,21);
  assert.equal(m.matureMrna,"AUGGUACCUAAAUAG");assert.equal(m.matureLength,15);
  assert.deepEqual(m.codons,["ATG","GTA","CCT","AAA","TAG"]);
  assert.deepEqual(m.aminoAcids,["Met","Val","Pro","Lys"]);assert.equal(m.stop,true);
});
test("helix metrics report exact GC and hydrogen-bond counts",()=>{
  assert.deepEqual(helixMetrics("ATGC"),{length:4,gcPercent:50,hydrogenBonds:10});
});