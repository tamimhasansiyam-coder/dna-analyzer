import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeDNA, calculateProteinMW, calculateTm, complement,
  expectedBaseComposition, findORFs, generateSummary, parseFastaInput,
  reverseComplement, translateCodon, translateDNA
} from "../dna_engine.js";

test("strict DNA mode rejects ambiguity codes, RNA bases, protein letters, digits and symbols", () => {
  assert.equal(parseFastaInput("ATGC").sequence, "ATGC");
  for (const value of ["ATGR", "ATGN", "ATGV", "ATGU", "ATGM", "ATG1", "ATG!"]) {
    assert.throws(() => parseFastaInput(value), /Invalid DNA sequence/);
  }
  assert.throws(() => parseFastaInput("ATGR"), error =>
    error.invalidPositions?.[0]?.character === "R" && error.invalidPositions?.[0]?.position === 4
  );
});

test("RNA mode accepts only A, U, G, C and rejects DNA T", () => {
  assert.equal(parseFastaInput("AUGC", { mode:"RNA" }).sequence, "AUGC");
  assert.throws(() => parseFastaInput("ATGC", { mode:"RNA" }), /Invalid RNA sequence/);
  assert.throws(() => parseFastaInput("AUGT", { mode:"RNA" }), /Invalid RNA sequence/);
  assert.throws(() => parseFastaInput("AUGN", { mode:"RNA" }), /Invalid RNA sequence/);
});

test("T and U cannot be mixed; invalid positions are reported in Bangla", () => {
  assert.throws(() => parseFastaInput("ATUGC"), /Invalid DNA sequence/);
  assert.throws(() => parseFastaInput("AUGTC", { mode:"RNA", language:"bn" }), error =>
    /অবস্থান 4/.test(error.message) && /শুধু A, U, G, C/.test(error.message)
  );
});

test("IUPAC parity remains available only through explicit allowIupac", () => {
  assert.equal(parseFastaInput("ARYSWKMBDHVN", { allowIupac:true }).sequence, "ARYSWKMBDHVN");
  assert.throws(() => parseFastaInput("ARYSWKMBDHVN"), /Invalid DNA sequence/);
});

test("invalid input is never sanitized or partially analyzed", () => {
  assert.throws(() => analyzeDNA("ATGX"), /Invalid DNA sequence/);
  assert.throws(() => analyzeDNA("ATGC", { mode:"RNA" }), /Invalid RNA sequence/);
  const rna = analyzeDNA("AUGGCUUAA", { mode:"RNA" });
  assert.equal(rna.mode, "RNA");
  assert.equal(rna.length, 9);
  assert.equal(rna.gc, 33.33333333333333);
  assert.equal(rna.protein, "MA");
  assert.deepEqual(rna.restrictionSites, []);
  const summary = generateSummary(rna);
  assert.match(summary.text, /Length: 9 nt/);
  assert.match(summary.text, /Starts with AUG: Yes/);
  assert.match(summary.text, /Ends with in-frame stop: Yes/);
});
test("explicit IUPAC opt-in remains consistent through full analysis", () => {
  const analysis = analyzeDNA("ATGGCNTAA", { allowIupac:true });
  assert.equal(analysis.ambiguousCount, 1);
  assert.ok(analysis.orfs.some(orf => orf.protein === "MA"));
});

test("IUPAC complement and reverse complement", () => {
  assert.equal(complement("ARYN"), "TYRN");
  assert.equal(reverseComplement("ARYN"), "NRYT");
});

test("degenerate codons resolve only when all expansions agree", () => {
  assert.equal(translateCodon("CTN"), "L");
  assert.equal(translateCodon("TAR"), "*");
  assert.equal(translateCodon("ATN"), "X");
});

test("translation stops at the first in-frame stop", () => {
  assert.equal(translateDNA("ATGGCTTAAGGT"), "MA");
});

test("expected composition and Tm follow Python reference formulas", () => {
  const comp = expectedBaseComposition("GCN");
  assert.equal(comp.gc.toFixed(2), "83.33");
  assert.equal(comp.at.toFixed(2), "16.67");
  assert.equal(calculateTm("ATGGCNTAA").toFixed(2), "25.00");
});

test("protein molecular weight matches Python average residue convention", () => {
  assert.equal(calculateProteinMW("A").mwDa, 89.09);
  assert.ok(Math.abs(calculateProteinMW("AA").mwDa - 160.165) < 1e-9);
  assert.equal(calculateProteinMW("MX").mwDa, null);
  assert.equal(calculateProteinMW("MX").available, false);
});

test("forward and reverse ORF coordinates match Python 1-based inclusive convention", () => {
  const forward = findORFs("ATGGCTTAA", { sixFrame:false });
  assert.ok(forward.some(o => o.strand === "+" && o.start === 1 && o.end === 9 && o.protein === "MA"));

  const reverse = findORFs("TTATTTCAT");
  assert.ok(reverse.some(o => o.strand === "-" && o.start === 9 && o.end === 1 && o.protein === "MK"));
});

test("analysis returns structured results and summary is bilingual", () => {
  const analysis = analyzeDNA(">sample\nATGGCTTAA");
  const english = generateSummary(analysis);
  const bangla = generateSummary(analysis, { language:"bn" });
  assert.match(english.text, /SMART ANALYSIS SUMMARY/);
  assert.match(english.text, /Complete ORFs:/);
  assert.match(bangla.text, /স্মার্ট অ্যানালাইসিস সামারি/);
  assert.equal(english.largestORF?.protein, "MA");
});
