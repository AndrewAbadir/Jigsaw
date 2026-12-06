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

## Curated photo library — development only
- 500 active images, 43 retired for quality/family suitability, 543 retained files.
- Every newly imported Commons photo includes author, source page, licence and crop/encoding notice. Legacy Drive photos are not represented as independently licensed: 116 active records still require individual rights verification before release.
- New imports are constrained to 1024×1024 WebP, maximum 200 KiB, minimum encoding quality 60; source IDs and perceptual fingerprints are checked before admission.
- Review contact sheets at normalized square-crop size; retire unsuitable photos rather than deleting IDs or files.
- Album previews are lazy-decoded, paginated in sets of 24, and filter labels are sorted in the configured language. The manifest revalidates on each startup; stable image URLs allow browser reuse.
- For future Drive imports, add verified per-file credits to `assets/drive-rights.json` keyed by Drive file ID with `author`, `license`, `licenseUrl`, and `sourceUrl`. A shared folder alone is not permission to redistribute. The import workflow writes only to the development branch.
