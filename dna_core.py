"""Core DNA analysis routines with explicit educational-use limitations."""
from __future__ import annotations

import itertools
import re
from dataclasses import dataclass

APPROX_WATER_DA = 18.015
AA_MASS_DA = {
    "A": 89.09, "R": 174.20, "N": 132.12, "D": 133.10,
    "C": 121.16, "E": 147.13, "Q": 146.15, "G": 75.07,
    "H": 155.16, "I": 131.17, "L": 131.17, "K": 146.19,
    "M": 149.21, "F": 165.19, "P": 115.13, "S": 105.09,
    "T": 119.12, "W": 204.23, "Y": 181.19, "V": 117.15,
}
AA_THREE = {
    "A": "Ala", "R": "Arg", "N": "Asn", "D": "Asp", "C": "Cys",
    "E": "Glu", "Q": "Gln", "G": "Gly", "H": "His", "I": "Ile",
    "L": "Leu", "K": "Lys", "M": "Met", "F": "Phe", "P": "Pro",
    "S": "Ser", "T": "Thr", "W": "Trp", "Y": "Tyr", "V": "Val",
}
IUPAC = {
    "A": "A", "C": "C", "G": "G", "T": "T",
    "R": "AG", "Y": "CT", "S": "GC", "W": "AT",
    "K": "GT", "M": "AC", "B": "CGT", "D": "AGT",
    "H": "ACT", "V": "ACG", "N": "ACGT",
}
COMPLEMENT = str.maketrans(
    "ACGTRYSWKMBDHVN", "TGCAYRSWMKVHDBN"
)
CODON_TABLE = {
    # Standard genetic code, RNA codons
    "UUU":"F","UUC":"F","UUA":"L","UUG":"L","UCU":"S","UCC":"S","UCA":"S","UCG":"S",
    "UAU":"Y","UAC":"Y","UAA":"*","UAG":"*","UGU":"C","UGC":"C","UGA":"*","UGG":"W",
    "CUU":"L","CUC":"L","CUA":"L","CUG":"L","CCU":"P","CCC":"P","CCA":"P","CCG":"P",
    "CAU":"H","CAC":"H","CAA":"Q","CAG":"Q","CGU":"R","CGC":"R","CGA":"R","CGG":"R",
    "AUU":"I","AUC":"I","AUA":"I","AUG":"M","ACU":"T","ACC":"T","ACA":"T","ACG":"T",
    "AAU":"N","AAC":"N","AAA":"K","AAG":"K","AGU":"S","AGC":"S","AGA":"R","AGG":"R",
    "GUU":"V","GUC":"V","GUA":"V","GUG":"V","GCU":"A","GCC":"A","GCA":"A","GCG":"A",
    "GAU":"D","GAC":"D","GAA":"E","GAG":"E","GGU":"G","GGC":"G","GGA":"G","GGG":"G",
}

def clean_sequence(raw: str) -> str:
    """Remove FASTA headers and whitespace; preserve sequence symbols for validation."""
    lines = [line.strip() for line in (raw or "").splitlines()
             if line.strip() and not line.lstrip().startswith(">")]
    return re.sub(r"\s+", "", "".join(lines)).upper()

def validate_sequence(sequence: str) -> str:
    sequence = clean_sequence(sequence)
    if not sequence:
        raise ValueError("Please enter a DNA sequence.")
    invalid = sorted(set(sequence) - set(IUPAC))
    if invalid:
        raise ValueError("Invalid DNA character(s): " + ", ".join(invalid))
    return sequence

def reverse_complement(sequence: str) -> str:
    return sequence.translate(COMPLEMENT)[::-1]

def _translate_codon(rna_codon: str) -> str:
    """Translate IUPAC codons; return X unless every expansion means the same residue."""
    choices = [IUPAC.get(base.replace("U", "T"), "") for base in rna_codon]
    if any(not choice for choice in choices):
        return "X"
    outcomes = {CODON_TABLE["".join(codon)] for codon in itertools.product(*choices)
                if "".join(codon).replace("T", "U") in CODON_TABLE}
    # Convert DNA expansions to RNA keys before lookup.
    if not outcomes:
        outcomes = {CODON_TABLE["".join(codon).replace("T", "U")]
                    for codon in itertools.product(*choices)}
    return outcomes.pop() if len(outcomes) == 1 else "X"

def translate(sequence: str, frame: int = 0, stop_at_stop: bool = True):
    """Translate a 5'->3' coding DNA sequence in one frame; returns (codons, protein, stop_found)."""
    rna = sequence.replace("T", "U")
    codons, residues, stop_found = [], [], False
    for index in range(frame, len(rna) - 2, 3):
        codon = rna[index:index + 3]
        aa = _translate_codon(codon)
        codons.append(codon)
        if aa == "*":
            stop_found = True
            if not stop_at_stop:
                residues.append(aa)
            if stop_at_stop:
                break
        else:
            residues.append(aa)
    return codons, "".join(residues), stop_found

@dataclass(frozen=True)
class ORF:
    strand: str
    frame: int
    start: int
    end: int
    protein: str
    start_index: int

def find_orfs(sequence: str):
    """Find ATG-to-in-frame-stop ORFs in all six frames; coordinates are 1-based inclusive."""
    results = []
    n = len(sequence)
    for strand, oriented in (("+", sequence), ("-", reverse_complement(sequence))):
        rna = oriented.replace("T", "U")
        for frame in range(3):
            starts = []
            for i in range(frame, len(rna) - 2, 3):
                codon = rna[i:i + 3]
                if codon == "AUG":
                    starts.append(i)
                elif codon in ("UAA", "UAG", "UGA"):
                    for start in starts:
                        _, protein, _ = translate(oriented[start:i + 3], 0, True)
                        if strand == "+":
                            genomic_start, genomic_end = start + 1, i + 3
                        else:
                            genomic_start, genomic_end = n - start, n - (i + 3) + 1
                        results.append(ORF(strand, frame, genomic_start, genomic_end,
                                           protein, start))
                    starts = []
    return sorted(results, key=lambda item: (item.start, item.strand, item.frame))

def protein_molecular_weight(protein: str) -> float:
    residues = [aa for aa in protein if aa in AA_MASS_DA]
    if not residues:
        return 0.0
    return sum(AA_MASS_DA[aa] for aa in residues) - (len(residues) - 1) * APPROX_WATER_DA

def analyze_sequence(raw_sequence: str, orf_mode: bool = False) -> str:
    sequence = validate_sequence(raw_sequence)
    length = len(sequence)
    expected = {base: sum(1 / len(IUPAC[symbol]) for symbol in sequence
                          if base in IUPAC[symbol]) for base in "ATGC"}
    gc_percent = 100 * (expected["G"] + expected["C"]) / length
    ambiguous_count = sum(symbol not in "ATGC" for symbol in sequence)

    if ambiguous_count == 0 and length <= 13:
        tm = 2 * (sequence.count("A") + sequence.count("T")) + 4 * (sequence.count("G") + sequence.count("C"))
        tm_method = "Wallace rule (rough oligo estimate)"
    else:
        tm = 64.9 + 41 * ((expected["G"] + expected["C"] - 16.4) / length)
        tm_method = "GC-based rough estimate; salt and strand concentration not supplied"

    complement = sequence.translate(COMPLEMENT)
    rev_comp = reverse_complement(sequence)
    mrna = sequence.replace("T", "U")

    if orf_mode:
        orfs = find_orfs(sequence)
        protein_lines = []
        for index, orf in enumerate(orfs, 1):
            protein_lines.append(
                f"{index}. Strand {orf.strand}, frame +{orf.frame + 1 if orf.strand == '+' else -(orf.frame + 1)}, "
                f"coordinates {orf.start}-{orf.end} (1-based, inclusive), "
                f"{len(orf.protein)} aa: {orf.protein}"
            )
        translation_section = "\n".join(protein_lines) if protein_lines else "No complete ATG-to-stop ORF found."
        protein_for_mass = orfs[0].protein if orfs else ""
        translation_heading = "SIX-FRAME ORF SCAN"
    else:
        codons, protein, stop_found = translate(sequence)
        three_letter = "-".join(AA_THREE.get(aa, "Xaa") for aa in protein)
        translation_section = (
            f"Codons: {' '.join(codons) if codons else 'None'}\n"
            f"Protein (one-letter): {protein or 'None'}\n"
            f"Protein (three-letter): {three_letter or 'None'}\n"
            f"Residues: {len(protein)}\n"
            f"First in-frame stop found: {'Yes' if stop_found else 'No'}"
        )
        protein_for_mass = protein
        translation_heading = "CODING-STRAND TRANSLATION (FRAME +1)"

    mw = protein_molecular_weight(protein_for_mass)
    return f"""DNA TO PROTEIN ANALYSIS REPORT
================================

SEQUENCE STATISTICS
Length: {length} bp
Expected GC content: {gc_percent:.2f}%
Ambiguous IUPAC bases: {ambiguous_count}
Expected nucleotide counts: A={expected['A']:.2f}, T={expected['T']:.2f}, G={expected['G']:.2f}, C={expected['C']:.2f}
Melting temperature estimate: {tm:.2f} °C
Tm method: {tm_method}

SEQUENCE TRANSFORMATIONS
Input (5'->3'): {sequence}
Complement (base-paired): {complement}
Reverse complement (5'->3'): {rev_comp}
Coding-strand mRNA (5'->3'): {mrna}

{translation_heading}
================================
{translation_section}

MOLECULAR WEIGHT
================================
{mw:.2f} Da ({mw / 1000:.4f} kDa)
Note: In ORF mode this is for the first reported ORF only.

LIMITATIONS
- Standard genetic code; ambiguous codons resolve to an amino acid only when all expansions agree, otherwise X.
- GC content for ambiguous bases is an expected-value estimate.
- Tm is a rough estimate; salt, oligo concentration, mismatch, and sequence context are not modeled.
- Protein mass uses average residue masses and is an estimate.
- Educational tool only; not for clinical, diagnostic, or validated research decisions.
"""
