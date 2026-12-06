# SnapVille development branch
The overhaul is intentionally isolated from production Pages. Do not merge its draft PR to main until the owner authorizes a rollout.

## QA
- node tests/stability.test.mjs (state, save migration, scarcity, rewards)
- node tests/assets.test.mjs (asset manifest / hashes)
- node tests/picture-drop.e2e.mjs (requires Playwright and Chromium)
- npm run build:web

## Product changes
The UI and stylesheet are separate assets and packaged with Capacitor. Local storage retains progress, settings, album, daily goal claims and cosmetic purchases. Coins have no monetary value. No payments, advertisements, accounts or new third-party assets are included. Arabic and English settings are supported; puzzle coordinates remain LTR.

## Release follow-ups
Confirm image and music commercial rights, remove or replace the remote music dependency with an approved local asset, verify production-free Android device testing, expand translations and content responsibly. Full engine decomposition, accessibility audit, advanced puzzle modes and measured performance profiling remain planned. Existing photo assets and import source metadata are unchanged.
