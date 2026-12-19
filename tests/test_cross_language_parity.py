import json
import math
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "fixtures" / "dna_parity.json"

sys.path.insert(0, str(ROOT))
from dna_core import (  # noqa: E402
    IUPAC, clean_sequence, find_orfs, protein_molecular_weight,
    reverse_complement, translate, validate_sequence,
)

def expected_composition(sequence):
    expected = {
        base: sum(1 / len(IUPAC[symbol]) for symbol in sequence if base in IUPAC[symbol])
        for base in "ATGC"
    }
    length = len(sequence)
    gc = 100 * (expected["G"] + expected["C"]) / length
    at = 100 * (expected["A"] + expected["T"]) / length
    tm = (
        2 * (expected["A"] + expected["T"]) + 4 * (expected["G"] + expected["C"])
        if length <= 13
        else 64.9 + 41 * ((expected["G"] + expected["C"] - 16.4) / length)
    )
    return expected, gc, at, tm

def close(a, b, label):
    if not math.isclose(a, b, rel_tol=1e-10, abs_tol=1e-10):
        raise AssertionError(f"{label}: Python={a!r}, JavaScript={b!r}")

def main():
    fixtures = json.loads(FIXTURE.read_text(encoding="utf-8"))
    js_raw = subprocess.check_output(
        ["node", str(ROOT / "tests" / "js_parity_adapter.mjs"), str(FIXTURE)],
        cwd=ROOT, text=True
    )
    js = json.loads(js_raw)
    checks = 0

    js_sequences = {item["id"]: item for item in js["sequences"]}
    for item in fixtures["sequences"]:
        sequence_id = item["id"]
        raw = item["sequence"]
        actual = js_sequences[sequence_id]
        try:
            clean = validate_sequence(raw)
            valid = True
        except ValueError:
            valid = False
            clean = None
        assert actual["valid"] is valid, f"{sequence_id}: validation mismatch"
        checks += 1
        if not valid:
            continue

        assert actual["sequence"] == clean, f"{sequence_id}: cleaned sequence mismatch"
        assert actual["reverse_complement"] == reverse_complement(clean), f"{sequence_id}: reverse complement mismatch"
        expected, gc, at, tm = expected_composition(clean)
        for base in "ATGC":
            close(expected[base], actual["expected"][base], f"{sequence_id} expected {base}")
        close(gc, actual["gc"], f"{sequence_id} GC%")
        close(at, actual["at"], f"{sequence_id} AT%")
        close(tm, actual["tm"], f"{sequence_id} Tm")
        checks += 5

        if item.get("check_orfs"):
            py_orfs = find_orfs(clean)
            py_norm = [{
                "strand": o.strand,
                "frame": f"{'+' if o.strand == '+' else '-'}{o.frame + 1}",
                "start": o.start, "end": o.end, "protein": o.protein,
                "nt_len": o.end - o.start + 1, "aa_len": len(o.protein)
            } for o in py_orfs]
            assert actual["orfs_genomic"] == py_norm, (
                f"{sequence_id}: genomic ORFs differ\nPython={py_norm}\nJS={actual['orfs_genomic']}"
            )
            strand_norm = [{
                "strand": o.strand,
                "frame": f"{'+' if o.strand == '+' else '-'}{o.frame + 1}",
                "start": o.end if o.strand == "-" else o.start,
                "end": o.start if o.strand == "-" else o.end,
                "genomic_start": o.start, "genomic_end": o.end,
                "protein": o.protein
            } for o in py_orfs]
            assert actual["orfs_strand"] == strand_norm, (
                f"{sequence_id}: strand-coordinate ORFs differ or sort order differs\n"
                f"Python-derived={strand_norm}\nJS={actual['orfs_strand']}"
            )
            checks += 2

    actual_codons = {x["codon"]: x["amino_acid"] for x in js["codons"]}
    for item in fixtures["codons"]:
        assert actual_codons[item["codon"]] == item["expected"], f"codon {item['codon']}"
        checks += 1

    actual_translations = {x["sequence"]: x["protein"] for x in js["translations"]}
    for item in fixtures["translations"]:
        _, protein, _ = translate(item["sequence"])
        assert protein == item["expected"], f"fixture expectation wrong for {item['sequence']}"
        assert actual_translations[item["sequence"]] == protein, f"translation mismatch: {item['sequence']}"
        checks += 1

    actual_proteins = {x["sequence"]: x for x in js["proteins"]}
    for item in fixtures["proteins"]:
        try:
            expected_mass = protein_molecular_weight(item["sequence"])
        except ValueError:
            expected_mass = None
        actual_mass = actual_proteins[item["sequence"]]["mw_da"]
        if expected_mass is None:
            assert actual_mass is None, f"{item['sequence']}: unknown mass must be null"
        else:
            close(expected_mass, actual_mass, f"{item['sequence']} protein MW")
        checks += 1

    print(f"Cross-language parity: PASS ({checks} assertions across {len(fixtures['sequences'])} sequence fixtures)")
    print("Coverage: 15 IUPAC bases, digit rejection, reverse complement, expected GC/AT/Tm,")
    print("          degenerate codons, first-stop translation, protein MW/X handling,")
    print("          nested ORFs, reverse-strand coordinates, and genomic sort order.")

if __name__ == "__main__":
    main()
