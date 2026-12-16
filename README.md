# DNA to Protein Analyzer

A lightweight DNA sequence analysis application built with **Python** and **Flet**. It provides a simple interface for exploring basic nucleotide statistics and translating a supplied coding DNA sequence into a protein sequence.

> **Project status:** Experimental / learning project. Results are educational estimates and should not be used for clinical, diagnostic, or research-grade decisions without independent validation.

## Features

- **FASTA cleanup:** skips FASTA header lines (lines beginning with `>`) and removes whitespace.
- **Sequence validation:** accepts the DNA bases `A`, `T`, `G`, and `C`; reports other characters.
- **Nucleotide statistics:** sequence length, A/T/G/C counts, and GC content.
- **Melting-temperature estimate:** Wallace rule for short sequences and a simple long-sequence approximation for longer sequences.
- **Sequence transformations:** complementary DNA, reverse complement, and mRNA transcription.
- **Protein translation:** codons, three-letter amino-acid names, and one-letter protein sequence.
- **ORF mode:** begins at the first `AUG` in the translated mRNA and stops at the first in-frame stop codon.
- **Protein molecular-weight estimate:** calculated from amino-acid residue weights.
- **Report tools:** load a sample sequence, clear the input, and copy the analysis report.

## Requirements

- Python 3.10 or newer
- Flet

## Run locally

Clone the repository and open its directory:

```bash
git clone https://github.com/tamimhasansiyam-coder/dna-analyzer.git
cd dna-analyzer
```

Install the dependency and start the application:

```bash
python -m pip install flet
python main.py
```

## Input format

Paste a raw DNA sequence or a FASTA-formatted sequence. For example:

```text
>sample_sequence
ATGGTGCATCTGACTCCTGAGGAGAAGTCT
```

The current parser skips FASTA header lines and whitespace. The analysis currently expects an unambiguous DNA sequence containing only `A`, `T`, `G`, and `C`.

## Current scope and limitations

- The supplied sequence is treated as a **5′ → 3′ coding strand**.
- Translation uses the standard genetic code represented in the application.
- ORF mode checks the first `AUG` only; it does not scan all reading frames or both strands.
- The melting temperature and molecular-weight values are approximations.
- Ambiguous IUPAC nucleotide symbols (such as `N`, `R`, or `Y`) are not currently supported.
- This is not a full bioinformatics pipeline and does not perform sequence alignment, variant calling, gene prediction, or biological validation.

## Repository

Source code: [`main.py`](main.py)

Issues and suggestions are welcome through the repository's GitHub Issues.
