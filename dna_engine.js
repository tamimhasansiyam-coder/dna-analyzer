/* =========================================================
   BIOINFORMATICS ANALYSIS ENGINE v3.2
   Python dna_core.py parity target + isolated V3 extensions.
   Educational use only; not clinical or validated research software.
   ========================================================= */

export const IUPAC_EXPANSION = {
  A: ["A"], T: ["T"], G: ["G"], C: ["C"],
  R: ["A", "G"], Y: ["C", "T"], S: ["G", "C"], W: ["A", "T"],
  K: ["G", "T"], M: ["A", "C"], B: ["C", "G", "T"],
  D: ["A", "G", "T"], H: ["A", "C", "T"], V: ["A", "C", "G"],
  N: ["A", "C", "G", "T"]
};

export const IUPAC_COMPLEMENT = {
  A: "T", C: "G", G: "C", T: "A",
  R: "Y", Y: "R", S: "S", W: "W",
  K: "M", M: "K", B: "V", V: "B",
  D: "H", H: "D", N: "N"
};

export const CODON_TABLE = {
  TTT:"F",TTC:"F",TTA:"L",TTG:"L",CTT:"L",CTC:"L",CTA:"L",CTG:"L",
  ATT:"I",ATC:"I",ATA:"I",ATG:"M",GTT:"V",GTC:"V",GTA:"V",GTG:"V",
  TCT:"S",TCC:"S",TCA:"S",TCG:"S",CCT:"P",CCC:"P",CCA:"P",CCG:"P",
  ACT:"T",ACC:"T",ACA:"T",ACG:"T",GCT:"A",GCC:"A",GCA:"A",GCG:"A",
  TAT:"Y",TAC:"Y",TAA:"*",TAG:"*",CAT:"H",CAC:"H",CAA:"Q",CAG:"Q",
  AAT:"N",AAC:"N",AAA:"K",AAG:"K",GAT:"D",GAC:"D",GAA:"E",GAG:"E",
  TGT:"C",TGC:"C",TGA:"*",TGG:"W",CGT:"R",CGC:"R",CGA:"R",CGG:"R",
  AGT:"S",AGC:"S",AGA:"R",AGG:"R",GGT:"G",GGC:"G",GGA:"G",GGG:"G"
};

export const AA3 = {
  A:"Ala",R:"Arg",N:"Asn",D:"Asp",C:"Cys",Q:"Gln",E:"Glu",G:"Gly",
  H:"His",I:"Ile",L:"Leu",K:"Lys",M:"Met",F:"Phe",P:"Pro",S:"Ser",
  T:"Thr",W:"Trp",Y:"Tyr",V:"Val","*":"Stop",X:"Xaa"
};

// Exact average residue masses and water-loss constant used by dna_core.py.
export const AA_AVG_MASS_DA = {
  A:89.09, R:174.20, N:132.12, D:133.10, C:121.16,
  E:147.13, Q:146.15, G:75.07, H:155.16, I:131.17,
  L:131.17, K:146.19, M:149.21, F:165.19, P:115.13,
  S:105.09, T:119.12, W:204.23, Y:181.19, V:117.15
};
export const WATER_MASS_DA = 18.015;

export const ENZYMES = [
  { name:"EcoRI", motif:"GAATTC" }, { name:"BamHI", motif:"GGATCC" },
  { name:"HindIII", motif:"AAGCTT" }, { name:"NotI", motif:"GCGGCCGC" },
  { name:"XhoI", motif:"CTCGAG" }, { name:"PstI", motif:"CTGCAG" },
  { name:"KpnI", motif:"GGTACC" }, { name:"SmaI", motif:"CCCGGG" }
];

const DNA_BASES = new Set(["A", "T", "G", "C"]);
const RNA_BASES = new Set(["A", "U", "G", "C"]);
const VALID_IUPAC_BASES = new Set(Object.keys(IUPAC_EXPANSION));
const STOP_CODONS = new Set(["TAA", "TAG", "TGA"]);

export function parseFastaInput(raw, { mode = "DNA", language = "en", allowIupac = false } = {}) {
  const kind = String(mode).toUpperCase();
  if (kind !== "DNA" && kind !== "RNA") throw new Error("Sequence mode must be DNA or RNA.");
  const lines = String(raw ?? "").split(/\r?\n/);
  let header = "Unnamed Sequence";
  const body = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith(">")) header = trimmed.slice(1).trim() || header;
    else body.push(trimmed);
  }
  const compact = body.join("").replace(/\s+/g, "").toUpperCase();
  const standard = kind === "DNA" ? DNA_BASES : RNA_BASES;
  const allowed = allowIupac && kind === "DNA" ? VALID_IUPAC_BASES : standard;
  const invalidPositions = [];
  [...compact].forEach((ch, index) => {
    if (!allowed.has(ch)) invalidPositions.push({ character: ch, position: index + 1 });
  });
  if (!compact.length) throw new Error(language === "bn" ? "একটি sequence দিন।" : "Please enter a sequence.");
  if (invalidPositions.length) {
    const english = invalidPositions.map(item => `'${item.character}' at ${item.position}`).join(", ");
    const bangla = invalidPositions.map(item => `'${item.character}' (অবস্থান ${item.position})`).join(", ");
    const message = language === "bn"
      ? `অবৈধ ${kind} sequence: ${bangla}। ${kind === "DNA" ? "শুধু A, T, G, C" : "শুধু A, U, G, C"} গ্রহণযোগ্য।`
      : `Invalid ${kind} sequence: ${english}. Only ${kind === "DNA" ? "A, T, G, C" : "A, U, G, C"} are allowed.`;
    const error = new Error(message);
    error.invalidPositions = invalidPositions;
    throw error;
  }
  return { header, sequence: compact, invalid: [], mode: kind };
}

export function validateSequence(sequence, options = {}) {
  return parseFastaInput(sequence, options).sequence;
}

export function complement(sequence) {
  return [...String(sequence ?? "").toUpperCase()]
    .map(base => IUPAC_COMPLEMENT[base] || base).join("");
}

export function reverseComplement(sequence) {
  return [...String(sequence ?? "").toUpperCase()]
    .reverse().map(base => IUPAC_COMPLEMENT[base] || base).join("");
}

export function translateCodon(codon) {
  const upper = String(codon ?? "").toUpperCase();
  if (upper.length !== 3) return "";
  if (Object.prototype.hasOwnProperty.call(CODON_TABLE, upper)) return CODON_TABLE[upper];

  const choices = [...upper].map(base => IUPAC_EXPANSION[base]);
  if (choices.some(choice => !choice)) return "X";

  let agreed = null;
  for (const a of choices[0]) {
    for (const b of choices[1]) {
      for (const c of choices[2]) {
        const aminoAcid = CODON_TABLE[a + b + c];
        if (agreed === null) agreed = aminoAcid;
        else if (agreed !== aminoAcid) return "X";
      }
    }
  }
  return agreed ?? "X";
}

export function translateDNA(sequence, {
  stopAtFirstStop = true,
  includeStopSymbol = false
} = {}) {
  const clean = String(sequence ?? "").toUpperCase();
  let protein = "";
  for (let i = 0; i + 2 < clean.length; i += 3) {
    const aminoAcid = translateCodon(clean.slice(i, i + 3));
    if (aminoAcid === "*") {
      if (includeStopSymbol) protein += "*";
      if (stopAtFirstStop) break;
      continue;
    }
    protein += aminoAcid;
  }
  return protein;
}

export function expectedBaseComposition(sequence) {
  const clean = String(sequence ?? "").toUpperCase();
  const expected = { A:0, T:0, U:0, G:0, C:0 };
  const rawCounts = {};
  let ambiguousCount = 0;

  for (const symbol of clean) {
    rawCounts[symbol] = (rawCounts[symbol] || 0) + 1;
    const expansion = symbol === "U" ? ["U"] : IUPAC_EXPANSION[symbol];
    if (!expansion) continue;
    if (expansion.length > 1) ambiguousCount++;
    const fraction = 1 / expansion.length;
    for (const base of expansion) expected[base] += fraction;
  }

  const length = clean.length;
  const denominator = length || 1;
  return {
    length, rawCounts, expected, ambiguousCount,
    gc: ((expected.G + expected.C) / denominator) * 100,
    at: ((expected.A + expected.T + expected.U) / denominator) * 100
  };
}

export function calculateTm(sequence) {
  const { length, expected } = expectedBaseComposition(sequence);
  if (!length) return 0;
  if (length <= 13) {
    return 2 * (expected.A + expected.T + expected.U) + 4 * (expected.G + expected.C);
  }
  return 64.9 + 41 * ((expected.G + expected.C - 16.4) / length);
}

export function calculateProteinMW(proteinSequence) {
  const clean = String(proteinSequence ?? "").toUpperCase().replace(/\*/g, "");
  let totalMass = 0;
  let knownResidues = 0;
  let unknownResidues = 0;

  for (const residue of clean) {
    if (Object.prototype.hasOwnProperty.call(AA_AVG_MASS_DA, residue)) {
      totalMass += AA_AVG_MASS_DA[residue];
      knownResidues++;
    } else {
      unknownResidues++;
    }
  }

  // Match Python: any unresolved residue makes the entire mass indeterminate.
  const mwDa = unknownResidues > 0
    ? null
    : knownResidues > 0
      ? totalMass - Math.max(0, knownResidues - 1) * WATER_MASS_DA
      : 0;

  return {
    knownResidues, unknownResidues, mwDa,
    mwKDa: mwDa === null ? null : mwDa / 1000,
    available: mwDa !== null,
    convention: "average_residue_mass_minus_water"
  };
}

export function findORFs(sequence, {
  sixFrame = true,
  minLength = 0,
  coordinateStyle = "strand",
  sortBy = "genomic",
  allowIupac = false
} = {}) {
  const clean = validateSequence(sequence, { allowIupac });
  if (!["strand", "genomic"].includes(coordinateStyle)) {
    throw new Error('coordinateStyle must be "strand" or "genomic".');
  }
  if (!["genomic", "length"].includes(sortBy)) {
    throw new Error('sortBy must be "genomic" or "length".');
  }
  const minimum = Number(minLength);
  if (!Number.isFinite(minimum) || minimum < 0) {
    throw new Error("minLength must be a non-negative finite number.");
  }

  const totalLength = clean.length;
  const results = [];

  const scan = (oriented, strand, isReverse) => {
    for (let frameIndex = 0; frameIndex < 3; frameIndex++) {
      for (let startIndex = frameIndex; startIndex + 2 < oriented.length; startIndex += 3) {
        if (oriented.slice(startIndex, startIndex + 3) !== "ATG") continue;

        for (let stopIndex = startIndex + 3; stopIndex + 2 < oriented.length; stopIndex += 3) {
          const codon = oriented.slice(stopIndex, stopIndex + 3);
          if (translateCodon(codon) !== "*") continue;

          const ntLen = stopIndex + 3 - startIndex;
          if (ntLen >= minimum) {
            let genomicStart;
            let genomicEnd;
            if (!isReverse) {
              genomicStart = startIndex + 1;
              genomicEnd = stopIndex + 3;
            } else {
              genomicStart = totalLength - (stopIndex + 3) + 1;
              genomicEnd = totalLength - startIndex;
            }

            const start = coordinateStyle === "strand" && isReverse
              ? genomicEnd : genomicStart;
            const end = coordinateStyle === "strand" && isReverse
              ? genomicStart : genomicEnd;
            const protein = translateDNA(oriented.slice(startIndex, stopIndex + 3));
            const mass = calculateProteinMW(protein);

            results.push({
              strand,
              frame: `${strand}${frameIndex + 1}`,
              frameIndex,
              isRev: isReverse,
              start, end, genomicStart, genomicEnd, coordinateStyle,
              ntLen, aaLen: protein.length, protein,
              mwDa: mass.mwDa, mwKDa: mass.mwKDa,
              mwAvailable: mass.available
            });
          }
          // A start codon can only pair with its first in-frame stop.
          break;
        }
      }
    }
  };

  scan(clean, "+", false);
  if (sixFrame) scan(reverseComplement(clean), "-", true);

  if (sortBy === "length") {
    results.sort((a, b) => b.ntLen - a.ntLen || a.start - b.start);
  } else {
    // Python reference sorts by (ORF.start, strand, zero-based frame).
    // Python ORF.start is strand-oriented: reverse-strand starts descend.
    // Preserve that sort order regardless of the requested display coordinates.
    const strandStart = (orf) => orf.isRev ? orf.genomicEnd : orf.genomicStart;
    results.sort((a, b) =>
      strandStart(a) - strandStart(b) ||
      a.strand.localeCompare(b.strand) ||
      a.frameIndex - b.frameIndex
    );
  }
  return results;
}

export function findRestrictionSites(sequence, enzymes = ENZYMES) {
  const clean = String(sequence ?? "").toUpperCase();
  return enzymes.map(enzyme => {
    const hits = [];
    let index = clean.indexOf(enzyme.motif);
    while (index !== -1) {
      hits.push(index + 1);
      index = clean.indexOf(enzyme.motif, index + 1);
    }
    return { name:enzyme.name, motif:enzyme.motif, hits };
  }).filter(site => site.hits.length > 0);
}

export function analyzeDNA(raw, {
  mode = "DNA",
  language = "en",
  sixFrame = true,
  minOrfLength = 0,
  coordinateStyle = "strand",
  sortBy = "genomic",
  allowIupac = false
} = {}) {
  const parsed = parseFastaInput(raw, { mode, language, allowIupac });
  const sequence = parsed.sequence;
  const dnaSequence = sequence.replace(/U/g, "T");

  const composition = expectedBaseComposition(sequence);
  const tm = calculateTm(sequence);
  const orfs = findORFs(dnaSequence, {
    sixFrame, minLength:minOrfLength, coordinateStyle, sortBy, allowIupac
  });
  const protein = translateDNA(dnaSequence);
  const proteinMW = calculateProteinMW(protein);

  return {
    meta: {
      engineVersion:"3.3-strict-validation",
      mode:parsed.mode,
      coordinateStyle, sortBy,
      mwConvention:"average_residue_mass_minus_water"
    },
    header:parsed.header, sequence, mode:parsed.mode, invalid:parsed.invalid,
    length:composition.length,
    ambiguousCount:composition.ambiguousCount,
    rawCounts:composition.rawCounts,
    expectedCounts:composition.expected,
    gc:composition.gc, at:composition.at, tm,
    tmMethod:composition.length <= 13
      ? "Wallace rule (rough oligo estimate; expected composition for ambiguity)"
      : "GC-based rough estimate; salt and strand concentration not supplied",
    dsMWkDa:(composition.length * 650) / 1000,
    sixFrame, orfs, protein, proteinMW,
    mrna:parsed.mode === "RNA" ? sequence : sequence.replace(/T/g, "U"),
    complement:parsed.mode === "RNA" ? [...sequence].map(base => ({A:"U",U:"A",G:"C",C:"G"})[base]).join("") : complement(sequence),
    reverseComplement:parsed.mode === "RNA" ? [...sequence].reverse().map(base => ({A:"U",U:"A",G:"C",C:"G"})[base]).join("") : reverseComplement(sequence),
    restrictionSites:parsed.mode === "RNA" ? [] : findRestrictionSites(dnaSequence)
  };
}

/**
 * Smart Analysis Summary. Returns structured bilingual content plus copy-ready text.
 * GC labels are descriptive heuristics, not biological quality thresholds.
 */
export function generateSummary(analysis, { language = "en" } = {}) {
  if (!analysis || typeof analysis !== "object") {
    throw new TypeError("A completed analysis object is required.");
  }
  const bn = language === "bn";
  const isRNA = analysis.mode === "RNA";
  const startCodon = isRNA ? "AUG" : "ATG";
  const stopCodons = isRNA ? new Set(["UAA", "UAG", "UGA"]) : STOP_CODONS;
  const lengthUnit = isRNA ? "nt" : "bp";
  const gc = Number(analysis.gc);
  const gcLabel = !Number.isFinite(gc)
    ? (bn ? "তথ্য নেই" : "Unavailable")
    : gc >= 60
      ? (bn ? "GC বেশি" : "GC-rich")
      : gc <= 40
        ? (bn ? "AT বেশি" : "AT-rich")
        : (bn ? "মাঝামাঝি" : "Balanced");

  const orfs = Array.isArray(analysis.orfs) ? analysis.orfs : [];
  const largest = orfs.length
    ? [...orfs].sort((a, b) => b.ntLen - a.ntLen || a.start - b.start)[0]
    : null;
  const enzymeNames = (analysis.restrictionSites || []).map(site => site.name);
  const restrictionText = isRNA ? (bn ? "প্রযোজ্য নয় (RNA)" : "Not applicable to RNA") : (enzymeNames.length ? enzymeNames.join(", ") : (bn ? "পাওয়া যায়নি" : "None found"));
  const massText = analysis.proteinMW?.available && Number.isFinite(analysis.proteinMW.mwKDa)
    ? `${analysis.proteinMW.mwKDa.toFixed(3)} kDa`
    : (bn ? "অনির্ধারিত (X residue)" : "Unavailable (unknown residue)");

  const lines = bn ? [
    `সিকোয়েন্স: ${analysis.header || "Unnamed Sequence"}`,
    `দৈর্ঘ্য: ${analysis.length} ${lengthUnit}`,
    `GC content: ${Number.isFinite(gc) ? gc.toFixed(2) + "%" : "N/A"} (${gcLabel})`,
    `Ambiguous IUPAC base: ${analysis.ambiguousCount ?? 0}`,
    `আনুমানিক Tm: ${Number.isFinite(analysis.tm) ? analysis.tm.toFixed(2) + " °C" : "N/A"}`,
    `Complete ORF: ${orfs.length}`,
    largest
      ? `বৃহত্তম ORF: Frame ${largest.frame}, ${largest.aaLen} aa, ${largest.mwAvailable === false ? "MW unavailable" : (largest.mwKDa?.toFixed(3) ?? "N/A") + " kDa"}`
      : `সম্পূর্ণ ${startCodon}-to-stop ORF পাওয়া যায়নি।`,
    `শুরুতে ${startCodon}: ${analysis.sequence?.startsWith(startCodon) ? "হ্যাঁ" : "না"}`,
    `শেষে in-frame stop: ${analysis.sequence?.length % 3 === 0 && stopCodons.has(analysis.sequence?.slice(-3)) ? "হ্যাঁ" : "না"}`,
    `Restriction sites: ${restrictionText}`,
    `Frame +1 protein MW: ${massText}`,
    "নোট: Tm একটি আনুমানিক হিসাব; sequence context, salt ও strand concentration বিবেচিত নয়।"
  ] : [
    `Sequence: ${analysis.header || "Unnamed Sequence"}`,
    `Length: ${analysis.length} ${lengthUnit}`,
    `GC content: ${Number.isFinite(gc) ? gc.toFixed(2) + "%" : "N/A"} (${gcLabel})`,
    `Ambiguous IUPAC bases: ${analysis.ambiguousCount ?? 0}`,
    `Estimated Tm: ${Number.isFinite(analysis.tm) ? analysis.tm.toFixed(2) + " °C" : "N/A"}`,
    `Complete ORFs: ${orfs.length}`,
    largest
      ? `Largest ORF: Frame ${largest.frame}, ${largest.aaLen} aa, ${largest.mwAvailable === false ? "MW unavailable" : (largest.mwKDa?.toFixed(3) ?? "N/A") + " kDa"}`
      : `No complete ${startCodon}-to-stop ORF found.`,
    `Starts with ${startCodon}: ${analysis.sequence?.startsWith(startCodon) ? "Yes" : "No"}`,
    `Ends with in-frame stop: ${analysis.sequence?.length % 3 === 0 && stopCodons.has(analysis.sequence?.slice(-3)) ? "Yes" : "No"}`,
    `Restriction sites: ${restrictionText}`,
    `Frame +1 protein MW: ${massText}`,
    "Note: GC status is a descriptive heuristic; Tm is an estimate and sequence context, salt and strand concentration are not modeled."
  ];

  return {
    language:bn ? "bn" : "en",
    title:bn ? "স্মার্ট অ্যানালাইসিস সামারি" : "Smart Analysis Summary",
    gcStatus:gcLabel,
    largestORF:largest,
    lines,
    text:[bn ? "স্মার্ট অ্যানালাইসিস সামারি" : "SMART ANALYSIS SUMMARY", ...lines].join("\n")
  };
}
