#!/usr/bin/env python3
"""Import new public Google Drive images into SnapVille.

Drive layout:
  shared-root/
    beach/
      any-name.jpg
    snow/
      any-name.png

The source Drive file ID is stored in assets/list.json so later manual runs
skip already imported files, even if the original filename is unchanged.
"""
from __future__ import annotations

import hashlib
import io
import json
import os
import re
import tempfile
import time
from pathlib import Path
from typing import Any

import gdown
from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "assets" / "list.json"
IMAGES_DIR = ROOT / "assets" / "images"
SUPPORTED = {".jpg", ".jpeg", ".png", ".webp"}
MAX_BYTES = 200 * 1024
OUTPUT_SIZE = (1024, 1024)


def slug(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9_-]+", "_", value)
    value = re.sub(r"_+", "_", value).strip("_")
    if not value:
        raise ValueError("A Drive family folder has an empty/invalid name.")
    return value


def load_manifest() -> dict[str, Any]:
    if MANIFEST_PATH.exists():
        data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        if not isinstance(data.get("images"), list):
            raise ValueError("assets/list.json must contain an images array.")
        return data
    return {
        "library": "SnapVille",
        "version": 2,
        "count": 0,
        "minResolution": 1024,
        "targetFileSizeKB": {"max": 200},
        "familyRule": "Themed normal levels require 12 images from one exact folder. Mixed normal and hard levels select one image from as many different base families as possible, then fill remaining slots from unused images; an image is reused only when the library has fewer images than the level needs.",
        "images": [],
    }


def encode_webp(image: Image.Image) -> tuple[bytes, int]:
    """Choose the highest WebP quality that meets the requested byte range."""
    image = ImageOps.exif_transpose(image).convert("RGB")
    width, height = image.size
    if min(width, height) < 1024:
        raise ValueError("Source resolution is below 1024 pixels on its shortest side.")
    side = min(width, height)
    left = (width - side) // 2
    top = (height - side) // 2
    image = image.crop((left, top, left + side, top + side))
    image = image.resize(OUTPUT_SIZE, Image.Resampling.LANCZOS)

    # Start at quality 90 and reduce in five-point steps until under 200 KB.
    for quality in range(90, 59, -5):
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=quality, method=4)
        data = buffer.getvalue()
        if len(data) <= MAX_BYTES:
            return data, quality

    raise ValueError(
        "Could not encode this image below 200 KB at 1024×1024, at minimum quality 60."
    )


def difference_hash(image: Image.Image) -> int:
    """64-bit perceptual fingerprint of a normalized square crop."""
    image = ImageOps.fit(ImageOps.exif_transpose(image).convert("L"), (9, 8), Image.Resampling.LANCZOS)
    pixels = list(image.getdata())
    return sum((pixels[y * 9 + x] > pixels[y * 9 + x + 1]) << (y * 8 + x)
               for y in range(8) for x in range(8))


def source_key(name: str) -> str:
    """Ignore resolution suffixes in filenames from stock-photo downloads."""
    return re.sub(r"_(?:1280|1920|640|960|2560)$", "", Path(name).stem.lower())


def main() -> int:
    folder_url = os.environ.get("DRIVE_FOLDER_URL", "").strip()
    if not folder_url:
        raise SystemExit("DRIVE_FOLDER_URL is missing. Run the workflow with the shared folder URL.")

    manifest = load_manifest()
    rights_path = ROOT / "assets" / "drive-rights.json"
    rights = json.loads(rights_path.read_text(encoding="utf-8")) if rights_path.exists() else {}
    if not isinstance(rights, dict):
        raise ValueError("drive-rights.json must map Drive file IDs to documented rights.")

    images: list[dict[str, Any]] = manifest["images"]
    seen_drive_ids = {str(item.get("sourceId")) for item in images if item.get("sourceId")}
    ignored: dict[str, int] = {
        "already_imported": 0,
        "unsupported_extension": 0,
        "missing_drive_metadata": 0,
        "download_failed": 0,
        "invalid_or_over_200kb": 0,
    }

    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    imported = 0
    fingerprints = []
    for item in images:
        path = ROOT / str(item.get("file", ""))
        if path.is_file():
            with Image.open(path) as existing:
                fingerprints.append(difference_hash(existing))
    source_keys = {source_key(str(item.get("sourceName", ""))) for item in images}

    with tempfile.TemporaryDirectory(prefix="snapville-drive-") as temp_name:
        temp_root = Path(temp_name)
        # Listing mode gives stable Drive IDs and relative paths without downloading
        # image bytes. We then download only IDs not already present in the manifest.
        listing = gdown.download_folder(
            url=folder_url,
            output=str(temp_root),
            quiet=False,
            skip_download=True,
            use_cookies=False,
        )
        if not listing:
            print("Google Drive folder is empty.")
            listing = []

        candidates = []
        for entry in listing:
            file_id = str(getattr(entry, "id", "") or "")
            relative = Path(str(getattr(entry, "path", "") or ""))
            if not file_id or not relative.parts:
                ignored["missing_drive_metadata"] += 1
                continue
            if relative.suffix.lower() not in SUPPORTED:
                ignored["unsupported_extension"] += 1
                print(f"SKIP unsupported file type: {relative}")
                continue
            # Expected path is family/original-filename.ext. Nested folders are
            # supported; the first path component is always the family name.
            family = slug(relative.parts[0])
            if file_id in seen_drive_ids:
                ignored["already_imported"] += 1
                continue
            candidates.append((family, relative, file_id))

        candidates.sort(key=lambda row: (row[0], str(row[1]).lower(), row[2]))
        # Interleave families (round-robin) so every run adds images across many families.
        by_family: dict[str, list] = {}
        for row in candidates:
            by_family.setdefault(row[0], []).append(row)
        queues = [by_family[k] for k in sorted(by_family)]
        candidates = []
        while any(queues):
            for q in queues:
                if q:
                    candidates.append(q.pop(0))
        max_new = int(os.environ.get("MAX_NEW_PER_RUN", "40"))
        added_this_run = 0
        consecutive_failures = 0
        for family, relative, file_id in candidates:
            if added_this_run >= max_new:
                print(f"STOP: reached {max_new} new images for this run. Run the workflow again for the rest.")
                break
            if consecutive_failures >= 5:
                print("STOP: Google Drive is refusing downloads (rate limit). Saving progress; run again in about an hour.")
                break

            credit = rights.get(file_id, {})
            if not isinstance(credit, dict) or not all(isinstance(credit.get(k), str) and credit[k].strip() for k in ("author", "license", "licenseUrl", "sourceUrl")) or not all(credit[k].startswith("https://") for k in ("licenseUrl", "sourceUrl")):
                print(f"SKIP undocumented usage rights: {relative}")
                continue
            if source_key(relative.name) in source_keys:
                print(f"SKIP duplicate source: {relative}")
                continue
            source_path = temp_root / relative
            source_path.parent.mkdir(parents=True, exist_ok=True)
            time.sleep(1.5)  # be gentle with Google Drive to avoid rate limits
            try:
                result = gdown.download(
                    id=file_id,
                    output=str(source_path),
                    quiet=False,
                    use_cookies=False,
                    retries=0,
                )
            except Exception as exc:  # rate limit or permission error: skip, retry next run
                print(f"SKIP download error ({type(exc).__name__}): {relative}")
                result = None
            if not result or not source_path.exists():
                print(f"SKIP download failed: {relative}")
                ignored["download_failed"] += 1
                consecutive_failures += 1
                continue
            consecutive_failures = 0

            try:
                with Image.open(source_path) as opened:
                    opened.load()
                    webp_data, quality = encode_webp(opened)
                with Image.open(io.BytesIO(webp_data)) as normalized:
                    fingerprint = difference_hash(normalized)
                if any((fingerprint ^ existing).bit_count() <= 5 for existing in fingerprints):
                    print(f"SKIP near-duplicate image: {relative}")
                    continue
                digest = hashlib.sha256(webp_data).hexdigest()
                if any(item.get("sha256") == digest for item in images):
                    print(f"SKIP duplicate content: {relative}")
                    continue
                next_number = max(
                    [int(re.search(r"puzzle-(\d+)\.webp$", str(x.get("file", ""))).group(1))
                     for x in images
                     if re.search(r"puzzle-(\d+)\.webp$", str(x.get("file", "")))]
                    or [0]
                ) + 1
                image_id = f"puzzle-{next_number:03d}"
                destination = IMAGES_DIR / f"{image_id}.webp"
                destination.write_bytes(webp_data)

                title = source_path.stem.strip() or image_id
                images.append({
                    "id": image_id,
                    "title": title,
                    "file": f"assets/images/{image_id}.webp",
                    "family": family,
                    "width": OUTPUT_SIZE[0],
                    "height": OUTPUT_SIZE[1],
                    "bytes": len(webp_data),
                    "status": "ready",
                    "sourceId": file_id,
                    "sourceName": relative.name,
                    **{key: credit[key] for key in ("author", "license", "licenseUrl", "sourceUrl")},
                    "modifications": "Square crop, resized and WebP encoded",
                    "sha256": digest,
                    "webpQuality": quality,
                })
                seen_drive_ids.add(file_id)
                fingerprints.append(fingerprint)
                source_keys.add(source_key(relative.name))
                imported += 1
                print(f"IMPORTED {image_id}: family={family}, size={len(webp_data)} bytes, quality={quality}")
                added_this_run += 1
            except (UnidentifiedImageError, OSError, ValueError) as error:
                print(f"SKIP invalid/oversize image {relative}: {error}")
                ignored["invalid_or_over_200kb"] += 1

    manifest["library"] = "SnapVille"
    manifest["version"] = 2
    manifest["count"] = len(images)
    manifest["activeCount"] = sum(item.get("status") == "ready" and item.get("qualityStatus") != "retired" for item in images)
    manifest["minResolution"] = 1024
    manifest["targetFileSizeKB"] = {"max": 200}
    manifest.pop("maxImagesPerFamily", None)
    manifest["familyRule"] = "Themed normal levels require 8 images from one exact folder. Mixed normal and hard levels select one image from as many different base families as possible, then fill remaining slots from unused images; an image is reused only when the library has fewer images than the level needs."
    manifest["images"] = images

    ready_families = {item["family"] for item in images if item.get("status") == "ready"}
    if len(ready_families) >= 18:
        # The game can now rely on the real image library. Remove the low-resolution
        # legacy atlas only after at least 18 different families are available.
        manifest["legacyAtlasRemoved"] = True
        for old_atlas in (ROOT / "assets").glob("atlas-part-*.b64"):
            old_atlas.unlink()
            print(f"REMOVED legacy atlas: {old_atlas.relative_to(ROOT)}")
        print(f"Real image library active: {len(images)} images / {len(ready_families)} families.")
    else:
        manifest["legacyAtlasRemoved"] = False
        print(f"Need 18 distinct ready families before removing legacy atlas; currently {len(ready_families)}.")

    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    ignored_total = sum(ignored.values())
    print("\\n========== SNAPVILLE DRIVE IMPORT SUMMARY ==========")
    print(f"Added: {imported}")
    print(f"Ignored: {ignored_total}")
    for reason, count in ignored.items():
        print(f"  - {reason}: {count}")
    print(f"Total images in library: {len(images)}")
    print(f"Distinct families: {len(ready_families)}")
    print("====================================================")
    if imported == 0:
        print("No new images were added during this run.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
