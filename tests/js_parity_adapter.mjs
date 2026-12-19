import fs from "node:fs";
import {
  parseFastaInput, reverseComplement, expectedBaseComposition,
  calculateTm, translateCodon, translateDNA, calculateProteinMW,
  findORFs
} from "../dna_engine.js";

const fixturePath = process.argv[2];
const fixtures = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
const output = { sequences: [], codons: [], translations: [], proteins: [] };

for (const item of fixtures.sequences) {
  try {
    // This fixture suite explicitly opts into IUPAC to compare the legacy Python reference semantics.
    const parsed = parseFastaInput(item.sequence, { allowIupac:true });
    const comp = expectedBaseComposition(parsed.sequence);
    output.sequences.push({
      id: item.id, valid: true, sequence: parsed.sequence,
      reverse_complement: reverseComplement(parsed.sequence),
      expected: comp.expected, gc: comp.gc, at: comp.at,
      ambiguous_count: comp.ambiguousCount, tm: calculateTm(parsed.sequence),
      orfs_genomic: findORFs(parsed.sequence, { coordinateStyle: "genomic", allowIupac:true }).map(o => ({
        strand: o.strand, frame: o.frame, start: o.start, end: o.end,
        protein: o.protein, nt_len: o.ntLen, aa_len: o.aaLen
      })),
      orfs_strand: findORFs(parsed.sequence, { coordinateStyle: "strand", allowIupac:true }).map(o => ({
        strand: o.strand, frame: o.frame, start: o.start, end: o.end,
        genomic_start: o.genomicStart, genomic_end: o.genomicEnd,
        protein: o.protein
      }))
    });
  } catch (error) {
    output.sequences.push({ id: item.id, valid: false, error: error.message });
  }
}
for (const item of fixtures.codons) {
  output.codons.push({ codon: item.codon, amino_acid: translateCodon(item.codon) });
}
for (const item of fixtures.translations) {
  output.translations.push({ sequence: item.sequence, protein: translateDNA(item.sequence) });
}
for (const item of fixtures.proteins) {
  const mass = calculateProteinMW(item.sequence);
  output.proteins.push({ sequence: item.sequence, mw_da: mass.mwDa, available: mass.available });
}
process.stdout.write(JSON.stringify(output));
