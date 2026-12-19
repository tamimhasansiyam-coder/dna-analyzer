# DNA Analyzer V3.2 Frontend Integration

## Current implementation

The frontend is a dependency-free static browser application under `web/`. It imports the parity-tested engine from the build output and uses no backend or network API for sequence analysis.

### Build and verify

```bash
npm run check:frontend
npm run build:web
node scripts/verify_web_build.mjs
```

The build copies `web/*` and the repository-root `dna_engine.js` into `dist/`. Deploy or serve `dist/` as the static site root. The same output structure is suitable for a later PWA manifest/service worker and Capacitor `webDir`.

### Implemented UI

- Responsive, SafeArea-aware mobile-first header and layout.
- Light/dark theme toggle and EN/বাংলা interface/summary.
- Local-only FASTA/sequence input and analysis using `analyzeDNA()`.
- Smart Summary powered by `generateSummary()`, including copy action.
- Animated KPI cards and expected-composition sliding-window GC profile.
- Linear ORF/restriction map and expandable ORF details.
- Protein 1-letter/3-letter view and explicit unavailable MW state for unknown residues.
- Virtual restriction digest with canonical cleavage offsets for the listed enzymes and fragment lane schematic.
- Reduced-motion support, cancellable animation frames/timers, ResizeObserver cleanup, and clipboard fallback.

## Explicit limitations / pending items

1. **Exact user logo is pending.** The inline DNA mark in the current header is a temporary generic mark, not the exact original squircle `logo.svg`. PR #3's `assets/brand/dna-analyzer.svg` is a documented draft and must not be treated as the approved original. Replace the temporary mark only after the exact SVG source is available in the implementation context.
2. The earlier user-supplied complete `theme.css`, `animations.css`, and `ui_animations.js` source text was not recoverable in this implementation context. The current files are fresh implementations matching the described design tokens and behavior, not byte-for-byte copies of those earlier snippets.
3. The virtual gel is a schematic, not an experimental electrophoresis prediction. Cleavage positions use canonical cut offsets for the eight listed enzymes; sequence-specific methylation, star activity, buffer conditions, and partial digestion are not modeled.
4. Tm remains an approximation inherited from the scientific engine. No clinical or diagnostic use is supported.
5. CI validates syntax, build output/import paths, scientific tests and parity. It does not replace visual browser QA or real Android runtime testing.

## Scope protection

This PR does not change `main`, `dna_core.py`, the existing Flet application, or the Flet APK workflow. PWA manifest/service worker and Capacitor packaging are intentionally deferred to their later approved steps.
