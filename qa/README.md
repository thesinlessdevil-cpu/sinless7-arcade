# Arcade launch QA, 18 December 2026

Base: main at ad124e137758188437493ddb51f82f6fb8b0b457. No changes to other games, word/chess datasets, sponsor slots, or persisted settings.

- Spot It: skyline clearance, sign occlusion, visible raised roof edge, separated hit areas, deterministic retries for crowded scenes. Pixel audit compared each mutation with the other four present; 183 daily boards (16 Dec 2026 to 16 Jun 2027), 915 targets, minimum eight changed pixels within each target at a per-channel threshold of 20; zero below the threshold. Original baseline: 76/915 below a less strict three-pixel threshold for isolated changes.
- Service worker: cache-v3 and a 1.2s network timeout when a cached fallback is available. Regression confirms offline and stalled-network fallback, refresh, scoped cache cleanup and missing assets.
- Remote font stylesheet is non-blocking, allowing fallback fonts to render while the font service is unavailable.

To reproduce, install the pinned test dependencies in the QA workflow, run `node qa/test-cache.mjs`, `node qa/spot-audit.cjs`, then install Playwright Chromium and run `node qa/browser-smoke.cjs`.

The pixel audit uses SVG rasterisation via sharp, not a physical Android touch test. Browser smoke suite exercises mobile and desktop navigation, completion of Spot It and offline restart/progress when the CI browser is available. Do not claim browser success until CI logs prove it. A physical S24 test, final Android signing, origin-root asset links, verified privacy and rights disclosures, and store approval remain separate. The existing Android preview build is PR #1, workflow run 49967849289; it is not a production build. No payment or production publication authorised.
