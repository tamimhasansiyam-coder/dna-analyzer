import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeDNA, calculateProteinMW, calculateTm, complement,
  expectedBaseComposition, findORFs, generateSummary, parseFastaInput,
  reverseComplement, translateCodon, translateDNA
} from "../dna_engine.js";

test("accepts all 15 standard IUPAC symbols", () => {
  assert.equal(parseFastaInput("ARYSWKMBDHVN").sequence, "ARYSWKMBDHVN");
});

test("rejects invalid symbols, including digits, by default", () => {
  assert.throws(() => parseFastaInput("ATG12"), /Invalid DNA character/);
  assert.throws(() => parseFastaInput("ATGX"), /Invalid DNA character/);
});

test("allowInvalid sanitizes and reports invalid symbols", () => {
  const parsed = parseFastaInput("ATGX!", { allowInvalid:true });
  assert.equal(parsed.sequence, "ATG");
  assert.deepEqual(parsed.invalid, ["!", "X"]);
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
