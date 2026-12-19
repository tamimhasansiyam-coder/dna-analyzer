# DNA to Protein Analyzer

A lightweight educational DNA sequence analysis application built with Python and Flet.

> **Status:** Experimental / educational. Do not use for clinical, diagnostic, or validated research decisions.

## Features

- FASTA cleanup and IUPAC DNA validation (A, C, G, T, R, Y, S, W, K, M, B, D, H, V, N).
- Nucleotide counts and expected GC content for ambiguous bases.
- Complement and reverse-complement transformations with IUPAC support.
- Coding-strand DNA-to-mRNA transcription and standard genetic-code translation.
- Translation stops at the first in-frame stop codon; unresolved ambiguous codons display as X.
- Six-frame ORF scan (three forward and three reverse-complement frames), reporting complete ATG-to-stop ORFs and 1-based inclusive coordinates.
- Approximate protein molecular weight using average residue masses.
- Rough melting-temperature estimates with the selected method and limitations disclosed.
- Copyable text report, sample sequence, and clear controls.

## Run locally

```bash
git clone https://github.com/tamimhasansiyam-coder/dna-analyzer.git
cd dna-analyzer
python -m pip install flet
python main.py
```

## Run scientific regression tests

No third-party test dependency is required:

```bash
python -m unittest discover -s tests -v
```

GitHub Actions runs these tests on pushes to main and feature branches, and on pull requests targeting main.

## Interpretation and limitations

- Translation assumes the standard genetic code and a coding-strand input for the default frame.
- Ambiguous codons resolve to an amino acid only when every possible expansion encodes the same residue; otherwise they become X.
- The six-frame ORF scan reports complete ORFs that start with ATG and terminate at an in-frame stop codon. It does not claim gene prediction or biological validation.
- GC content for ambiguous bases is an expected-composition estimate.
- Tm is a rough estimate. Salt concentration, oligo concentration, mismatch, and sequence context are not modeled.
- Protein molecular weight is an estimate based on average residue masses.
- No sequence alignment, variant calling, gene annotation, or clinical interpretation is performed.

## Repository layout

- main.py: Flet user interface.
- dna_core.py: sequence validation, transformations, translation, ORF scanning, and calculations.
- tests/test_dna_core.py: scientific regression tests.
- .github/workflows/tests.yml: automated test workflow.
- .github/workflows/build_apk.yml: Android APK build workflow.
