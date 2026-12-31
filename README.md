# DNA Analyzer

A privacy-first, educational DNA sequence analysis workspace with a browser-based Progressive Web App (PWA), a JavaScript analysis engine, a Python reference implementation, and an Android APK build workflow.

> **Educational use only.** DNA Analyzer is not clinically validated and must not be used for diagnosis, treatment decisions, or other clinical or regulated research decisions.

## Project

DNA Analyzer is designed to make basic DNA/RNA sequence exploration and molecular-biology concepts accessible through a local-first interface. Sequence analysis runs in the user's browser; the web app does not upload pasted sequences to an application server.

The repository contains:
- A mobile-first browser PWA in `web/`.
- A JavaScript analysis engine in `dna_engine.js`.
- A Python reference implementation in `dna_core.py`.
- A Flet application entry point in `main.py`, with an Android APK GitHub Actions workflow.
- JavaScript, Python, browser smoke, and cross-language parity tests.

## Current capabilities

- DNA and RNA sequence input, including FASTA file upload.
- Strict input validation: DNA accepts A/T/G/C; RNA accepts A/U/G/C. Invalid characters and mixed alphabets are rejected rather than silently removed.
- Nucleotide composition and GC-content summaries.
- Complement and reverse-complement analysis.
- Transcription and standard genetic-code translation.
- Six-frame ORF scanning with strand/frame information and sequence coordinates.
- Protein summary and approximate molecular-weight estimates.
- A visual sequence/map view and a virtual restriction-digest/gel schematic.
- DNA Lab molecular-learning modules and interactive visualizations.
- English and বাংলা interface options, light/dark themes, and PWA app-shell caching.

Feature availability can vary between the browser PWA and the Flet application. The virtual gel is a schematic, not a laboratory prediction.

## Run the web app locally

Requirements: Node.js 22 or a compatible modern Node.js release, plus Python 3.12 for the full CI test set.

```bash
git clone https://github.com/tamimhasansiyam-coder/dna-analyzer.git
cd dna-analyzer
npm run build:web
```

The build creates a clean static site in `dist/`. To serve it locally:

```bash
cd dist
python -m http.server 8000
```

Then open `http://localhost:8000`.

For Cloudflare Pages, use:
- Build command: `npm run build:web`
- Build output directory: `dist`
- Production branch: `main`

The repository's deployment notes are in [docs/V3_FRONTEND_INTEGRATION.md](docs/V3_FRONTEND_INTEGRATION.md). Treat dashboard settings and deployment URLs as operational data that should be rechecked in Cloudflare before relying on them.

## Run the Flet application

The repository also retains the Python/Flet application and APK workflow.

```bash
python -m pip install flet
python main.py
```

The APK workflow is defined in [build_apk.yml](.github/workflows/build_apk.yml). A successful CI build does not replace testing the APK on a physical Android device.

## Tests and verification

Run the JavaScript unit tests:

```bash
npm run test:js
```

Check frontend syntax and build the static PWA:

```bash
npm run check:frontend
npm run build:web
npm run verify:web
```

Run Python scientific regression tests:

```bash
python -m unittest discover -s tests -p "test_dna_core.py" -v
```

Run cross-language parity fixtures:

```bash
python tests/test_cross_language_parity.py
```

Run browser smoke tests after installing the Playwright test dependency and Chromium:

```bash
npm install --no-save playwright@1.57.0
npx playwright install chromium
npm run test:browser
```

GitHub Actions runs the frontend, JavaScript, Python reference, and cross-language parity checks for the configured push and pull-request events. Review the Actions tab for the status of the exact commit being evaluated.

## Scientific assumptions and limitations

- Translation uses the standard genetic code.
- Six-frame ORF scanning reports complete ATG-to-in-frame-stop candidates; it is not gene prediction.
- Ambiguous nucleotide handling in the Python reference implementation is documented in the scientific tests and implementation.
- GC values for ambiguous bases are expected-composition estimates.
- Melting-temperature and protein-mass outputs are approximations.
- The virtual gel is an educational schematic and does not model all experimental conditions.
- The application does not provide sequence alignment, variant calling, gene annotation, or clinical interpretation.

See [docs/V3_FRONTEND_INTEGRATION.md](docs/V3_FRONTEND_INTEGRATION.md) for implementation details and known verification boundaries.

## Contributing

Bug reports, reproducible test cases, documentation improvements, and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Please do not submit private, identifiable, or otherwise sensitive genetic data in issues or test fixtures.

## Security

Please do not publish exploitable security details or sensitive data in public issues. See [SECURITY.md](SECURITY.md) for responsible reporting guidance.

## License

No license file is currently present in this repository. Until the project owner selects and adds a license, no permission to reuse, modify, or redistribute the code should be assumed.