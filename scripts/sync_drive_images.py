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
import shutil
import sys
import tempfile
from pathlib import Path
from typing import Any

import gdown
from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "assets" / "list.json"
IMAGES_DIR = ROOT / "assets" / "images"
SUPPORTED = {".jpg", ".jpeg", ".png", ".webp"}
MIN_BYTES = 100 * 1024
MAX_BYTES = 200 * 1024
OUTPUT_SIZE = (1024, 1024)
MAX_PER_FAMILY = 3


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
        "targetFileSizeKB": {"min": 100, "max": 200},
        "maxImagesPerFamily": MAX_PER_FAMILY,
        "familyRule": "A level may contain only one image from each family.",
        "images": [],
    }


def encode_webp(image: Image.Image) -> tuple[bytes, int]:
    """Choose the highest WebP quality that meets the requested byte range."""
    image = ImageOps.exif_transpose(image).convert("RGB")
    width, height = image.size
    side = min(width, height)
    left = (width - side) // 2
    top = (height - side) // 2
    image = image.crop((left, top, left + side, top + side))
    image = image.resize(OUTPUT_SIZE, Image.Resampling.LANCZOS)

    # Search from highest to lowest quality to preserve as much detail as possible.
    for quality in range(100, 34, -1):
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=quality, method=6)
        data = buffer.getvalue()
        if MIN_BYTES <= len(data) <= MAX_BYTES:
            return data, quality

    # Lossless may be larger than a high-quality lossy WebP for some artwork.
    buffer = io.BytesIO()
    image.save(buffer, format="WEBP", lossless=True, method=6)
    data = buffer.getvalue()
    if MIN_BYTES <= len(data) <= MAX_BYTES:
        return data, 101

    raise ValueError(
        "Could not encode this image within 100–200 KB at 1024×1024 "
        "(try a less noisy/high-resolution source image)."
    )


def main() -> int:
    folder_url = os.environ.get("DRIVE_FOLDER_URL", "").strip()
    if not folder_url:
        raise SystemExit("DRIVE_FOLDER_URL is missing. Run the workflow with the shared folder URL.")

    manifest = load_manifest()
    images: list[dict[str, Any]] = manifest["images"]
    seen_drive_ids = {str(item.get("sourceId")) for item in images if item.get("sourceId")}
    family_counts: dict[str, int] = {}
    for item in images:
        family = slug(str(item["family"]))
        family_counts[family] = family_counts.get(family, 0) + 1

    IMAGES_DIR.mkdir(parents=True, exist_ok=True)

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
            return 0

        candidates = []
        for entry in listing:
            file_id = str(getattr(entry, "id", "") or "")
            relative = Path(str(getattr(entry, "path", "") or ""))
            if not file_id or not relative.parts:
                continue
            if relative.suffix.lower() not in SUPPORTED:
                continue
            # Expected path is family/original-filename.ext. Nested folders are
            # supported; the first path component is always the family name.
            family = slug(relative.parts[0])
            if file_id in seen_drive_ids:
                continue
            candidates.append((family, relative, file_id))

        candidates.sort(key=lambda row: (row[0], str(row[1]).lower(), row[2]))
        imported = 0
        skipped_family_limit = 0
        skipped_invalid = 0

        for family, relative, file_id in candidates:
            if family_counts.get(family, 0) >= MAX_PER_FAMILY:
                skipped_family_limit += 1
                print(f"SKIP family limit ({MAX_PER_FAMILY}): {relative}")
                continue

            source_path = temp_root / relative
            source_path.parent.mkdir(parents=True, exist_ok=True)
            result = gdown.download(
                id=file_id,
                output=str(source_path),
                quiet=False,
                use_cookies=False,
                fuzzy=True,
                retries=3,
            )
            if not result or not source_path.exists():
                print(f"SKIP download failed: {relative}")
                skipped_invalid += 1
                continue

            try:
                with Image.open(source_path) as opened:
                    opened.load()
                    webp_data, quality = encode_webp(opened)
                digest = hashlib.sha256(webp_data).hexdigest()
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
                    "sha256": digest,
                    "webpQuality": quality,
                })
                seen_drive_ids.add(file_id)
                family_counts[family] = family_counts.get(family, 0) + 1
                imported += 1
                print(f"IMPORTED {image_id}: family={family}, size={len(webp_data)} bytes, quality={quality}")
            except (UnidentifiedImageError, OSError, ValueError) as error:
                print(f"SKIP invalid/unsupported image {relative}: {error}")
                skipped_invalid += 1

    manifest["library"] = "SnapVille"
    manifest["version"] = 2
    manifest["count"] = len(images)
    manifest["minResolution"] = 1024
    manifest["targetFileSizeKB"] = {"min": 100, "max": 200}
    manifest["maxImagesPerFamily"] = MAX_PER_FAMILY
    manifest["familyRule"] = "A level may contain only one image from each family."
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
    print(
        f"Done: imported={imported}, total={len(images)}, "
        f"families={len(ready_families)}, skipped_invalid={skipped_invalid}, "
        f"skipped_family_limit={skipped_family_limit}."
    )
    if imported == 0 and skipped_invalid == 0 and skipped_family_limit == 0:
        print("No new Drive images found; manifest unchanged except metadata.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
