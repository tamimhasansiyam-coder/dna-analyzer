# DNA Analyzer — Brand & UI/UX Redesign Roadmap

**Project:** DNA Analyzer  
**Repository:** https://github.com/tamimhasansiyam-coder/dna-analyzer  
**Date:** 2026-12-19  
**Status:** Active — foundation phase authorized by the user.

## Product direction

Modernize the existing Flet Android application with a polished, mobile-first scientific interface while preserving the tested scientific computation layer in `dna_core.py`.

### Brand foundation

- Working product name: **DNA Analyzer**.
- Visual direction: deep navy, teal, and cool white.
- Brand mark: restrained DNA double helix; use scalable SVG as the source asset.
- Keep branding assets separate from scientific logic and UI behavior.
- The initial SVG in this branch is a first implementation draft; replace it with the user's exact approved SVG source if that source is supplied in the active implementation context.

### UI/UX principles

1. Mobile-first layout with clear hierarchy and thumb-friendly controls.
2. Separate sequence entry, analysis actions, and results into focused surfaces.
3. Present key metrics (length, GC%, ambiguous bases, estimated Tm) as concise summary cards.
4. Keep detailed report text available for copy/export.
5. Use consistent spacing, typography, color tokens, corner radii, and accessible contrast.
6. Provide clear empty, loading, success, and validation-error states.
7. Preserve scientific caveats and educational-only status in the UI.

## Implementation phases

| Phase | Scope | Acceptance criteria |
|---|---|---|
| 1. Brand foundation | SVG logo, app icon/splash asset pipeline, design tokens | Assets render at multiple sizes; no change to analysis logic |
| 2. UI shell | App header, responsive navigation, dashboard and input/results surfaces | Flet build succeeds; controls remain usable on narrow Android screens |
| 3. Analysis UX | Structured metric cards, sequence transformations, translation/ORF presentation | Existing scientific tests remain green; output values match `dna_core.py` |
| 4. File workflows | FASTA import/export, report export/share | File operations handle cancellation, invalid files, and permission errors |
| 5. History & saved work | Local history, saved sequences, rename/delete/export | Persistence behavior and privacy are documented; no sequence uploaded by default |
| 6. Scientific utilities | Codon table, reverse complement, six-frame ORF detail, protein properties | Each feature has unit tests and explicit method/limitation notes |
| 7. Release hardening | Accessibility, error handling, automated tests, APK build | CI passes; APK artifact is verified; device-only behavior remains marked unverified until tested |

## Feature priority

**P0 — core experience**
- Modern sequence input and analysis dashboard
- Structured results and clear error states
- Copy and export report
- FASTA import

**P1 — workflow**
- Save sequence and analysis history locally
- FASTA export
- Sequence comparison

**P2 — expanded bioinformatics**
- Codon table / codon usage reference
- Detailed ORF viewer
- Protein properties panel

## Technical constraints and safeguards

- Keep `dna_core.py` as the scientific source of truth; UI code must call its public functions rather than reimplementing calculations.
- Preserve and extend `tests/test_dna_core.py`; add tests before changing scientific behavior.
- Do not silently upload DNA sequences. Any future cloud sync requires a separate explicit design decision.
- Do not describe approximate Tm, molecular weight, or ORF results as clinically validated.
- APK size remains unchanged for now; the user accepted the current package size.
- The user cannot perform local developer testing. Use GitHub Actions for repeatable tests/builds and report the limits of CI accurately.

## Current repository dependency

PR #2 (`fix/flet-clipboard-service`) is an open clipboard compatibility fix. Its implementation uses Flet 1.0's asynchronous `ft.Clipboard().set(...)` API. Keep the redesign work on a separate branch to avoid overwriting that pending change. Integrate the UI changes after the clipboard PR is resolved.

## Sources

- Existing application: [main.py](https://github.com/tamimhasansiyam-coder/dna-analyzer/blob/main/main.py)
- Scientific core: [dna_core.py](https://github.com/tamimhasansiyam-coder/dna-analyzer/blob/main/dna_core.py)
- Regression tests: [tests workflow](https://github.com/tamimhasansiyam-coder/dna-analyzer/blob/main/.github/workflows/tests.yml)
- Android packaging: [APK workflow](https://github.com/tamimhasansiyam-coder/dna-analyzer/blob/main/.github/workflows/build_apk.yml)
- Flet Clipboard 1.0 API: https://flet.dev/docs/services/clipboard/
- Flet migration guide: https://flet.dev/docs/updates/migrate-to-1-0/

## Open items

- Confirm whether the user wants the exact earlier SVG preserved verbatim; the exact source markup is not present in the current implementation context, so the included SVG is a draft.
- Confirm any additional feature requests before expanding beyond the listed priorities.
