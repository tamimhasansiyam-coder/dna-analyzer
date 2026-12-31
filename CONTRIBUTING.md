# Contributing

Thank you for considering a contribution to DNA Analyzer. Focused, reproducible changes are easier to review and safer for a scientific-education project.

## Before opening an issue

- Search existing issues and pull requests first.
- Use a minimal synthetic sequence when reporting a problem.
- Never post a person's identifiable genetic data, medical information, credentials, API keys, or other private data.
- Include the browser, operating system, or Python/Node version when relevant.
- Distinguish an observed bug from a proposed feature or scientific assumption.

## Before opening a pull request

1. Keep the change focused and explain the problem it solves.
2. Avoid unrelated formatting or generated-file changes.
3. Do not change scientific behavior without adding or updating regression tests.
4. Preserve the Python/JavaScript parity contract where shared behavior is involved.
5. Do not claim clinical validity or laboratory equivalence.
6. Include screenshots or a short reproduction path for user-interface changes when useful.
7. State clearly which checks you ran and which checks you could not run.

## Local checks

For browser and JavaScript changes:

```bash
npm run check:frontend
npm run test:js
npm run build:web
npm run verify:web
```

For Python scientific logic:

```bash
python -m unittest discover -s tests -p "test_dna_core.py" -v
```

For cross-language behavior:

```bash
python tests/test_cross_language_parity.py
```

For browser behavior, install the Playwright test dependency and Chromium, then run:

```bash
npm install --no-save playwright@1.57.0
npx playwright install chromium
npm run test:browser
```

## Scientific changes

- State the biological or computational assumption being implemented.
- Prefer authoritative references for genetic-code, nucleotide, and algorithmic behavior.
- Add positive, negative, boundary, and ambiguous-input test cases where applicable.
- Keep estimates and limitations explicit in user-facing output and documentation.
- Never treat passing software tests as proof of biological or clinical validity.

## Pull request review

A pull request should include:
- A concise summary and motivation.
- The affected modules and files.
- Tests run, with results.
- Any known limitations or follow-up work.
- Confirmation that no private sequence data or secrets were added.

Maintainers may request changes, narrow the scope, or close a contribution that cannot be safely verified.