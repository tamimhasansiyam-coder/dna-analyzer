import unittest

from dna_core import (
    analyze_sequence, clean_sequence, find_orfs, protein_molecular_weight,
    reverse_complement, translate, validate_sequence,
)

class SequenceCoreTests(unittest.TestCase):
    def test_fasta_cleanup(self):
        self.assertEqual(clean_sequence(">seq1\n atg cct \nGG"), "ATGCCTGG")

    def test_invalid_symbols_rejected(self):
        with self.assertRaises(ValueError):
            validate_sequence("ATGX")

    def test_iupac_symbols_accepted(self):
        self.assertEqual(validate_sequence("ATGGCNTAA"), "ATGGCNTAA")

    def test_reverse_complement(self):
        self.assertEqual(reverse_complement("ATGC"), "GCAT")
        self.assertEqual(reverse_complement("ARYN"), "NRYT")

    def test_stop_codon_terminates_translation(self):
        codons, protein, stop = translate("ATGGCTTAAGGT")
        self.assertEqual(codons, ["AUG", "GCU", "UAA"])
        self.assertEqual(protein, "MA")
        self.assertTrue(stop)

    def test_ambiguous_codon_can_resolve(self):
        self.assertEqual(translate("ATGGCNTAA")[1], "MA")

    def test_ambiguous_codon_unresolved_to_x(self):
        self.assertEqual(translate("ATGNNNTAA")[1], "MX")

    def test_six_frame_forward_orf(self):
        orfs = find_orfs("ATGGCTTAAGGT")
        self.assertTrue(any(o.strand == "+" and o.start == 1 and o.end == 9 and o.protein == "MA" for o in orfs))

    def test_six_frame_reverse_orf(self):
        # Reverse complement of ATGAAATAA; complete ORF lies on the minus strand.
        orfs = find_orfs("TTATTTCAT")
        self.assertTrue(any(o.strand == "-" and o.protein == "MK" for o in orfs))

    def test_no_stop_means_no_complete_orf(self):
        self.assertEqual(find_orfs("ATGAAACCC"), [])

    def test_protein_mass(self):
        self.assertAlmostEqual(protein_molecular_weight("A"), 89.09, places=2)
        self.assertAlmostEqual(protein_molecular_weight("AA"), 160.165, places=2)

    def test_unknown_residue_mass_is_not_silently_underestimated(self):
        with self.assertRaises(ValueError):
            protein_molecular_weight("MX")

    def test_report_marks_unknown_residue_mass_unavailable(self):
        report = analyze_sequence("ATGNNNTAA")
        self.assertIn("Molecular Weight", report)
        self.assertIn("Unavailable: unresolved amino-acid residue(s) (X)", report)

    def test_gc_expected_for_ambiguous_base(self):
        report = analyze_sequence("GCN")
        self.assertIn("Expected GC content: 83.33%", report)

    def test_report_discloses_tm_limits(self):
        report = analyze_sequence("ATGGCNTAA")
        self.assertIn("salt, oligo concentration", report)

if __name__ == "__main__":
    unittest.main()
