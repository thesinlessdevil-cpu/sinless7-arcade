# Arcade completion candidate (26 December 2026)

Private engineering candidate; no release approval. The Android source from ebea0d40ebc6739273bc3554b6cf88d45131d314 is copied unchanged onto the offline web revision 36073a0fee8efb23698e5ff75e9c8f64e3cbbdb9. Neither original branch nor main is changed. All game files, credits and daily datasets remain as at the offline source revision.

## Evidence and limits

* Web historical CI 50216274872: success on 36073a0fee8efb23698e5ff75e9c8f64e3cbbdb9.
* Android historical CI 51396940349: build APK/unsigned AAB/lint, exact 13 asset byte checks, no INTERNET permission and API 36 emulator job success on ebea0d40 (older main web assets). These binaries are NOT the combined candidate.
* 26 Dec independently materialised APK/AAB (fac64392d6a4e2743cc43296f5df2364c5144d2b86915452aded9250207f5c29 / 04f62030e420a6f5d75cf55cb9caac289d126217450f224e2e55664f296c8901). ZIP CRC and 13 asset equality checks passed. The APK contains old index.html and sw.js; not an updated build.
* Reconstructed offline web source verified 16 exact Git blobs. `node qa/test-cache.mjs`: PASS, 1 composite run, 0 failures/skips. `node qa/spot-audit.cjs`: 183 daily boards / 915 targets, none weak, exit 0. Browser launch attempted but executable missing; tests NOT RUN. No fresh Android build or device test.

## Release gate
1. Build exact combined source with existing Android QA workflow in an authorised zero-additional-cost runner (Gradle/SDK not available locally). No upload/deployment to public sites. Store APK/AAB SHA and signer; verify 13 assets against this revision, no INTERNET, lint, API 36 tests; additional API 28 coverage. Re-run Chromium test without changing assertions.
2. Founder tests signed QA APK on S24: cold/warm open, flight mode without network, game menu, progress across force-stop/reopen, rotation, back, all 16 game menus and seven daily modes. Confirm no uninstall/data clearing. Native and PWA have separate progress; do not claim migration.
3. Reconcile final store listing, screenshots, store privacy and data-safety forms for distinct native and PWA behavior. Native has local data and no INTERNET; PWA may request Google Fonts and is hosted separately. Existing SCOWL and chess.js notices preserved; verify puzzle, branding, imagery and trademark rights before distribution.
4. Founder-only production signing and store account registration/fees (not approved); store submissions require separate approval. No merge, publication, paid service or claim of public readiness.

Credits: Jai, SiNLESS7; existing contributors as recorded in the source.
