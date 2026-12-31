# Maintainer Guide

This document records a lightweight, evidence-based maintenance process for DNA Analyzer. It describes intended practices; it is not a claim that every process has already been completed.

## Repository responsibilities

The primary maintainer is responsible for:
- Triage of bug reports and feature requests.
- Reviewing changes for correctness, scope, and test coverage.
- Preserving scientific assumptions and documenting limitations.
- Keeping Python and JavaScript behavior aligned where parity fixtures apply.
- Checking CI results before merging.
- Reviewing deployment status separately from source-code CI.
- Publishing release notes only for changes that have actually shipped.

## Triage workflow

1. Confirm that the report is reproducible and not based on private sequence data.
2. Label and prioritize the issue based on impact:
   - `bug`: incorrect or broken behavior.
   - `scientific-correctness`: a biological or algorithmic correctness concern.
   - `security`: handle privately; do not discuss exploit details publicly.
   - `documentation`: missing or misleading project guidance.
   - `enhancement`: a proposed capability, not an existing defect.
3. Ask for a minimal synthetic reproduction when needed.
4. Record the affected version/commit and relevant environment.
5. Close issues only when resolved, intentionally declined, or no longer reproducible; explain the reason.

## Pull request review checklist

- [ ] Scope is focused and matches the stated purpose.
- [ ] No secrets, credentials, or private genetic/health data are included.
- [ ] Scientific assumptions are stated and supported.
- [ ] Regression tests cover changed behavior.
- [ ] Python/JavaScript parity fixtures are updated when shared behavior changes.
- [ ] Relevant CI checks pass on the exact head commit.
- [ ] UI changes have a reproducible verification path.
- [ ] Documentation and limitations are updated.
- [ ] No production deployment is implied by a preview or CI success.

## Verification commands

```bash
npm run check:frontend
npm run test:js
npm run build:web
npm run verify:web
python -m unittest discover -s tests -p "test_dna_core.py" -v
python tests/test_cross_language_parity.py
```

Browser smoke tests require Playwright and Chromium:

```bash
npm install --no-save playwright@1.57.0
npx playwright install chromium
npm run test:browser
```

## Release and deployment discipline

- Keep production deployment decisions separate from feature-branch work.
- Verify the exact commit, CI results, and Cloudflare Pages deployment before describing a version as released.
- Do not infer a production URL from a preview deployment.
- Provide release notes that identify user-visible changes, compatibility notes, and known limitations.
- Do not call the tool clinically validated or research validated based only on software test results.

## Current repository gaps to resolve

- The repository now includes an MIT License. The project owner should verify the copyright-holder name and year before merging; license choice and attribution are owner decisions.
- Public adoption, external contributor activity, and downstream usage should be reported only when independently evidenced.
- Security reporting availability should be checked in GitHub repository settings; this document does not assert that private vulnerability reporting is enabled.
- Release tags and release notes should be created only for actual, reviewed releases.