# SnapVille image library expansion: 500 → 1,500

## Goal

Grow the playable library from **500 active images to 1,500 active images** (+1,000), without renumbering existing IDs, deleting retired assets, weakening quality checks, or importing images whose rights are not documented.

## Verified baseline

Snapshot from main commit `489163748a8d92817388ade6c52d3db9be636979`:

- 543 manifest records and 543 WebP files.
- 500 active images and 43 retired images.
- 33 existing image families.
- 384 active images have a source page, author, and license label recorded. Ten of these public-domain records are missing a dedicated license URL and need a metadata follow-up.
- 116 active legacy Google Drive images do not have item-level license evidence. Their presence in the old library is **not** treated as proof of permission. They are preserved in this expansion work to avoid silently changing existing saves or levels; do not import more Drive files without full rights evidence.

The manifest and existing file IDs remain append-only. Retired files remain available for old saves and album compatibility.

## Asset acceptance standard

Every new image must:

1. Be a strong, recognisable puzzle subject with clear focal detail and good colour/shape variation.
2. Be square-cropped and exported as WebP at 1024×1024.
3. Stay at or below 200 KiB, with WebP quality of at least 60.
4. Carry a unique source ID and source URL, author, exact license and license URL, acquisition date, modification description, SHA-256, provider, and family.
5. Pass exact SHA-256 and perceptual near-duplicate checks against the whole active library.
6. Reject every image with a visible real human face. Candidate metadata must exclude people/portrait categories, and the full-resolution source must pass both neural human-face detection (OpenCV ResNet-10 SSD, confidence threshold 0.60) before import.
7. Avoid visible watermarks, logos/trademarks, and identifiable people or private property where the necessary releases cannot be confirmed.
8. Treat automated face detection as a conservative filter, not a guarantee: visually review every proposed batch before merging it.
9. Be assigned to a useful family. Keep enough depth in each family for the game's existing eight-image themed-level rule; do not inflate the count with near-duplicates or weak filler.

## Provider-specific rights gates

A free license does not automatically authorize automated bulk harvesting or every kind of redistribution. The 1,000-image expansion is a large, systematic collection, so use the following gates:

### Pixabay

- The Content License permits commercial and non-commercial use subject to its prohibited uses, including the ban on standalone redistribution.
- Pixabay's current Terms prohibit bulk, large-scale, or systematic copying unless explicit permission has been granted.
- The API documentation says systematic mass downloads are not allowed; requests must be cached for 24 hours, the default limit is 100 requests per 60 seconds, and permanent image hotlinking is not allowed. Images used in the app must be downloaded to our own hosting/repository.
- Do not scrape pages or automate mass downloads. Require written permission covering this project's bulk local game library before importing a batch.

Official references:
- https://pixabay.com/service/terms/
- https://pixabay.com/service/license-summary/
- https://pixabay.com/api/docs/

### Pexels

- The Pexels License permits free commercial use subject to the Terms and prohibited uses, including standalone redistribution.
- The current Terms explicitly prohibit bulk, large-scale, or systematic copying unless Pexels has granted explicit permission.
- API use requires a prominent link to Pexels and photographer credit when possible. The documented default quota is 200 requests per hour and 20,000 per month; never work around rate limits.
- Require written permission for this project's 1,000-image bulk local library before importing Pexels batches.

Official references:
- https://www.pexels.com/license
- https://www.pexels.com/terms-of-service/
- https://www.pexels.com/api/documentation/

### Unsplash

- The Unsplash License allows free commercial and non-commercial use subject to its restrictions, including the prohibition on compiling images to replicate a similar or competing service.
- The Unsplash API has additional technical requirements: use the hotlinked image URLs returned by the API, trigger the download endpoint for download-like actions, attribute Unsplash and the photographer with a link to the photographer profile, and keep API keys confidential.
- SnapVille bundles local assets so the game remains usable offline. That is not the API's required hotlinked delivery pattern. Do not use the API to download and bundle a large batch unless Unsplash has explicitly approved that use in writing. A normal API key alone is not that approval.

Official references:
- https://unsplash.com/license
- https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines

### Wikimedia Commons

Commons remains a viable additional source where each file's own license allows the intended use. Keep item-level attribution and license details; apply CC BY / CC BY-SA attribution and share-alike obligations where applicable. Do not assume every Commons file is public domain.

Operational safeguards:
- Use a descriptive User-Agent and sequential requests.
- Keep request volume below Wikimedia's published per-minute limit.
- Respect 429/503 Retry-After values; when the requested wait is long, persist the pending queue and defer to a later scheduled run instead of retrying early.
- Use the Action API's maxlag parameter and exponential backoff.

Official references:
- https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
- https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits
- https://www.mediawiki.org/wiki/API:Etiquette

## Expansion plan

1. Obtain and retain written bulk-use permission from Pixabay and Pexels, and written approval from Unsplash for local bundled assets if that source is to be used at scale.
2. Use Wikimedia Commons' official Action API for Featured Pictures in small, sequential batches; never scrape pages, run parallel bulk downloads, or bypass rate limits.
3. Review each candidate's source page, author, license, and depicted third-party rights before merge. Prefer landscapes, wildlife, plants, food, seascapes, and architecture without visible brands or people lacking releases.
4. Import only approved candidates in small, reviewable batches. Store the permission evidence with the source record.
5. Process to the established WebP size budget; visually inspect thumbnails and reject weak images, duplicates, watermarks, and near-duplicates.
6. Keep a balanced family distribution, prioritising underfilled existing families before creating new ones.
7. Run image, save-compatibility, cache, mobile, and browser regression checks after every batch.
8. Do not call the library 1,500 until the manifest reports 1,500 active, rights-complete, deduplicated images.

## Automated guard

Run `npm run audit:images` for an inventory report. CI runs `node scripts/audit_image_rights.mjs --strict-new`: existing legacy gaps are reported without changing the library, but every image added after the recorded baseline must pass the provider, permission, metadata, resolution, size, and hash requirements.
