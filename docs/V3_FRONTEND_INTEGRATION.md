# DNA Analyzer V3.2 Frontend + PWA Integration

## Build and verify

```bash
npm run check:frontend
npm run build:web
npm run verify:web
npm run test:js
python -m unittest discover -s tests -p "test_dna_core.py" -v
python tests/test_cross_language_parity.py
```

The build copies the complete `web/` tree and repository-root `dna_engine.js` into `dist/`. Deploy or serve `dist/` as the static site root.

## Step 4 — PWA and offline support

- `web/manifest.json` declares DNA Analyzer, standalone display, relative `start_url`/scope, and the requested navy theme/background.
- `web/assets/pwa-192.svg` and `pwa-512.svg` are scalable variants of the approved `logo.svg`. `pwa-maskable-512.svg` has a full-bleed opaque background and scales the artwork into the central mask-safe area.
- `web/sw.js` precaches the local app shell with paths resolved against the service worker registration scope. It uses a versioned cache, removes older DNA Analyzer PWA caches on activation, and does not fetch external CDN assets.
- `web/app.js` registers the worker only in a secure context and resolves its script and scope relative to the app module. Browsers without Service Worker support continue to run the online app normally.
- The first successful HTTPS visit is required to install the worker and populate its cache. After that, the cached app shell can open offline. Browser storage can still be cleared or evicted.

### GitHub Pages live preview

A dedicated workflow builds and deploys only `feature/dna-v3-engine-summary` to GitHub Pages. One-time repository setting:

1. Open repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open **Actions** and allow the workflow to complete after a push to `feature/dna-v3-engine-summary`.

Expected preview URL: `https://tamimhasansiyam-coder.github.io/dna-analyzer/`.

If GitHub Pages is unavailable, deploy the contents of `dist/` as the static publish directory on Netlify or Vercel. Publish `dist/`, not the repository root.

### Android Chrome offline check

1. Open the HTTPS preview URL in Chrome and wait for the page to finish loading.
2. Reload once while online so the service worker can activate and precache the app shell.
3. From Chrome's menu, choose **Install app** or **Add to Home screen** if offered.
4. Enable airplane mode and reopen the installed app or preview URL. The cached app shell should load; remote navigation is not part of this app.

## Existing frontend

- Responsive, SafeArea-aware mobile-first header and layout; exact user-supplied squircle logo remains at `web/assets/logo.svg` and is used as the SVG favicon.
- Light/dark theme toggle and EN/বাংলা interface/summary.
- Local-only FASTA/sequence input and analysis using `analyzeDNA()`; Smart Summary powered by `generateSummary()`.
- Animated KPI cards, expected-composition sliding-window GC profile, linear ORF/restriction map, expandable ORF details, protein 1-letter/3-letter view, and virtual restriction digest/gel schematic.

## Limitations

- The earlier user-supplied complete `theme.css`, `animations.css`, and `ui_animations.js` source text was not recoverable in the implementation context. Current files are fresh implementations matching the described requirements, not byte-for-byte copies.
- The virtual gel is a schematic, not an experimental electrophoresis prediction. It does not model methylation, star activity, buffer conditions, or partial digestion.
- Tm remains approximate. This is an educational tool, not a clinically validated diagnostic system.
- CI validates syntax, static build, manifest/icon declarations, service-worker shell and scientific regression/parity. It does not replace visual browser QA or real Android runtime verification.

## Scope protection

This PR does not change `main`, `dna_core.py`, the existing Flet application, or the Flet APK workflow. Capacitor Android packaging remains Step 5 and is not included.
