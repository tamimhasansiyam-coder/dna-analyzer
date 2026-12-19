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

`npm run build:web` removes the previous `dist/` completely, recreates it, copies the complete `web/` static tree (HTML, CSS, JavaScript, manifest, service worker, approved logo and PWA icons), and copies the parity-tested repository-root `dna_engine.js` into the output root. The result is a clean, self-contained static site. Cloudflare Pages must publish `dist/`, not the repository root.

All browser asset references use relative `./` paths. The service worker resolves its app-shell URLs and registration scope from its own deployed location, so the same output works at the Pages project root and on Cloudflare preview deployment URLs without a base-path rewrite.

## Step 4 — PWA and offline support

- `web/manifest.json` declares DNA Analyzer, standalone display, relative `start_url`/scope, and the requested navy theme/background.
- `web/assets/pwa-192.svg` and `pwa-512.svg` are scalable variants of the approved `logo.svg`. `pwa-maskable-512.svg` has a full-bleed opaque background and scales the artwork into the central mask-safe area.
- `web/sw.js` precaches the local app shell with paths resolved against the service worker registration scope. It uses a versioned cache, removes older DNA Analyzer PWA caches on activation, and does not fetch external CDN assets.
- `web/app.js` registers the worker only in a secure context and resolves its script and scope relative to the app module. Browsers without Service Worker support continue to run the online app normally.
- The first successful HTTPS visit is required to install the worker and populate its cache. After that, the cached app shell can open offline. Browser storage can still be cleared or evicted.

## Cloudflare Pages — GitHub-connected deployment

A Cloudflare Pages project named `dna-analyzer` has been created and connected to the GitHub repository `tamimhasansiyam-coder/dna-analyzer`.

Verified Pages project settings:
- Production branch: `main` (unchanged; the PR branch is not promoted to production).
- Preview branch allowlist: `feature/dna-v3-engine-summary`.
- Root directory: repository root.
- Build command: `npm run build:web`.
- Build output directory: `dist`.
- Build caching: enabled.
- GitHub push integration: enabled; Cloudflare Pages handles the build and deployment directly.

Expected project URL: `https://dna-analyzer-8gz.pages.dev`.

The feature branch is configured for a Cloudflare Pages preview deployment. Its branch preview URL will be shown in the Cloudflare Pages project after the first successful preview deployment. Future pushes to the allowlisted feature branch trigger a new preview build automatically. Do not use GitHub Pages, Netlify, Vercel, or a separate GitHub Actions deployment workflow for hosting this app.

### Cloudflare Pages dashboard

Open **Workers & Pages → dna-analyzer → Deployments** to inspect the production and preview deployments. Build settings are under **Settings → Builds & deployments**. Keep the production branch set to `main`; the feature branch is preview-only while PR #4 remains Draft.

### Android Chrome offline check

1. Open the Cloudflare HTTPS preview URL in Chrome and wait for the page to finish loading.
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
- CI validates syntax, clean static build, manifest/icon declarations, service-worker shell and scientific regression/parity. It does not replace visual browser QA or real Android runtime verification.

## Scope protection

This PR does not change `main`, `dna_core.py`, the existing Flet application, or the Flet APK workflow. Capacitor Android packaging remains Step 5 and is not included.
