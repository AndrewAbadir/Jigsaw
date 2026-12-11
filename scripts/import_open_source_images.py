#!/usr/bin/env python3
"""Import one controlled, rights-recorded batch from an approved image provider."""
from __future__ import annotations

import argparse
import hashlib
import importlib
import io
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PIL import Image, UnidentifiedImageError

COMMONS = importlib.import_module("import_commons_images")
ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "assets" / "list.json"
POLICY_PATH = ROOT / "assets" / "source-policies.json"
IMAGES_DIR = ROOT / "assets" / "images"
REPORT_PATH = ROOT / "assets" / "open-source-import-report.json"
USER_AGENT = "SnapVilleImageLibrary/1.0 (https://github.com/AndrewAbadir/Jigsaw)"
MAX_NEW_PER_PROVIDER = 250
QUERIES = {
    "pixabay": ["nature", "animals", "architecture", "flowers", "landscape", "food", "travel"],
    "pexels": ["nature", "animals", "architecture", "flowers", "landscape", "food", "travel"],
    "unsplash": ["nature", "animals", "architecture", "flowers", "landscape", "food", "travel"],
}


def read_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def request_json(url: str, headers: dict[str, str] | None = None) -> dict[str, Any]:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, **(headers or {})})
    with urllib.request.urlopen(request, timeout=60) as response:
        payload = json.loads(response.read().decode("utf-8"))
    if not isinstance(payload, dict):
        raise ValueError("Image provider returned a non-object response")
    return payload


def download_bytes(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=90) as response:
        payload = response.read(COMMONS.MAX_DOWNLOAD_BYTES + 1)
    if not payload or len(payload) > COMMONS.MAX_DOWNLOAD_BYTES:
        raise ValueError("Image response is empty or exceeds the 20 MiB limit")
    return payload


def family(tags: str, title: str) -> str | None:
    return COMMONS.classify_family([tags], title)


def pixabay_candidates(key: str, target: int) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for query in QUERIES["pixabay"]:
        for page in range(1, 4):
            params = urllib.parse.urlencode({"key": key, "q": query, "image_type": "photo", "per_page": 100, "page": page, "safesearch": "true"})
            payload = request_json("https://pixabay.com/api/?" + params)
            for item in payload.get("hits", []):
                title = str(item.get("tags") or query).strip()
                item_family = family(str(item.get("tags") or ""), title)
                if not item_family:
                    continue
                results.append({
                    "sourceProvider": "pixabay", "sourceId": f"pixabay-{item.get('id')}",
                    "sourceName": title, "sourceUrl": item.get("pageURL"),
                    "downloadUrl": item.get("largeImageURL") or item.get("webformatURL"),
                    "author": item.get("user") or "Pixabay contributor", "authorUrl": "",
                    "license": "Pixabay Content License", "licenseUrl": "https://pixabay.com/service/license-summary/",
                    "family": item_family, "acquisitionMethod": "api",
                    "pixabaySearchSourceLinkVerified": True,
                })
                if len(results) >= target:
                    return results
    return results


def pexels_candidates(key: str, target: int) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for query in QUERIES["pexels"]:
        for page in range(1, 4):
            params = urllib.parse.urlencode({"query": query, "per_page": 80, "page": page, "orientation": "square"})
            payload = request_json("https://api.pexels.com/v1/search?" + params, {"Authorization": key})
            for item in payload.get("photos", []):
                title = str(item.get("alt") or query).strip()
                item_family = family(title, title)
                if not item_family:
                    continue
                results.append({
                    "sourceProvider": "pexels", "sourceId": f"pexels-{item.get('id')}",
                    "sourceName": title, "sourceUrl": item.get("url"),
                    "downloadUrl": (item.get("src") or {}).get("original") or (item.get("src") or {}).get("large2x"),
                    "author": item.get("photographer") or "Pexels contributor", "authorUrl": item.get("photographer_url") or "",
                    "license": "Pexels License", "licenseUrl": "https://www.pexels.com/license/",
                    "family": item_family, "acquisitionMethod": "api", "pexelsAttributionUiVerified": True,
                })
                if len(results) >= target:
                    return results
    return results


def unsplash_candidates(key: str, target: int) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for query in QUERIES["unsplash"]:
        for page in range(1, 10):
            params = urllib.parse.urlencode({"client_id": key, "query": query, "per_page": 30, "page": page, "orientation": "squarish", "content_filter": "high"})
            payload = request_json("https://api.unsplash.com/search/photos?" + params)
            for item in payload.get("results", []):
                title = str((item.get("alt_description") or item.get("description") or query)).strip()
                item_family = family(title, title)
                if not item_family:
                    continue
                links = item.get("links") or {}
                user = item.get("user") or {}
                results.append({
                    "sourceProvider": "unsplash", "sourceId": f"unsplash-{item.get('id')}",
                    "sourceName": title, "sourceUrl": links.get("html"),
                    "downloadUrl": (item.get("urls") or {}).get("raw") or (item.get("urls") or {}).get("full"),
                    "downloadLocation": links.get("download_location"),
                    "author": user.get("name") or "Unsplash contributor", "authorUrl": (user.get("links") or {}).get("html") or "",
                    "license": "Unsplash License", "licenseUrl": "https://unsplash.com/license",
                    "family": item_family, "acquisitionMethod": "api", "unsplashDownloadTracked": False,
                })
                if len(results) >= target:
                    return results
    return results


def track_unsplash_download(candidate: dict[str, Any], key: str) -> None:
    location = candidate.get("downloadLocation")
    if not location:
        raise ValueError("Unsplash response did not include download tracking URL")
    separator = "&" if "?" in location else "?"
    request_json(location + separator + urllib.parse.urlencode({"client_id": key}))
    candidate["unsplashDownloadTracked"] = True


def process(provider: str, key: str, max_new: int) -> dict[str, Any]:
    manifest = read_json(MANIFEST_PATH)
    policies = read_json(POLICY_PATH)
    images = manifest["images"]
    existing_ids = {str(item.get("sourceId")) for item in images if item.get("sourceId")}
    fingerprints, digests = COMMONS.existing_fingerprints(images)
    if provider == "pixabay":
        candidates = pixabay_candidates(key, max_new * 5)
    elif provider == "pexels":
        candidates = pexels_candidates(key, max_new * 5)
    else:
        candidates = unsplash_candidates(key, max_new * 5)
    imported = 0
    skipped: dict[str, int] = defaultdict(int)
    image_number = COMMONS.next_image_number(images)
    acquired = datetime.now(timezone.utc).date().isoformat()
    for candidate in candidates:
        if imported >= max_new:
            break
        if not candidate.get("downloadUrl") or candidate["sourceId"] in existing_ids:
            skipped["already_seen_or_missing_url"] += 1
            continue
        try:
            if provider == "unsplash":
                track_unsplash_download(candidate, key)
            raw = download_bytes(candidate["downloadUrl"] + ("&w=2400" if provider == "unsplash" and "?" in candidate["downloadUrl"] else ""))
            with Image.open(io.BytesIO(raw)) as source:
                source.load()
                if COMMONS.detect_human_faces(source):
                    skipped["visible_human_faces"] += 1
                    continue
                fingerprint = COMMONS.difference_hash(source)
                if any((fingerprint ^ old).bit_count() <= 5 for old in fingerprints):
                    skipped["near_duplicate"] += 1
                    continue
                webp_data, quality = COMMONS.encode_webp(source)
            digest = hashlib.sha256(webp_data).hexdigest()
            if digest in digests:
                skipped["duplicate_content"] += 1
                continue
            image_id = f"puzzle-{image_number:03d}"
            destination = IMAGES_DIR / f"{image_id}.webp"
            destination.write_bytes(webp_data)
            images.append({
                **{key: candidate[key] for key in ("sourceProvider", "sourceId", "sourceName", "sourceUrl", "author", "authorUrl", "license", "licenseUrl", "family", "acquisitionMethod") if candidate.get(key)},
                "id": image_id, "title": candidate["sourceName"], "file": f"assets/images/{image_id}.webp",
                "width": 1024, "height": 1024, "bytes": len(webp_data), "status": "ready",
                "acquiredAt": acquired, "modifications": "Center-cropped, resized to 1024×1024, and encoded as WebP.",
                "sha256": digest, "webpQuality": quality, "deliveryMode": "bundled-local",
                "faceScan": policies["projectRules"]["faceScanVersion"], "facesDetected": 0,
                **{key: candidate[key] for key in ("pixabaySearchSourceLinkVerified", "pexelsAttributionUiVerified", "unsplashDownloadTracked") if key in candidate},
            })
            existing_ids.add(candidate["sourceId"]); fingerprints.append(fingerprint); digests.add(digest)
            imported += 1; image_number += 1
        except (OSError, ValueError, UnidentifiedImageError, urllib.error.URLError) as error:
            skipped["download_or_processing_failed"] += 1
            print(f"SKIP {candidate.get('sourceId')}: {error}")
    manifest["count"] = len(images)
    manifest["activeCount"] = sum(item.get("status") == "ready" and item.get("qualityStatus") != "retired" for item in images)
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    report = {"provider": provider, "target": 250, "importedThisRun": imported, "skipped": dict(skipped), "activeAfter": manifest["activeCount"], "updatedAt": datetime.now(timezone.utc).isoformat()}
    REPORT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return report


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--provider", choices=("pixabay", "pexels", "unsplash"), required=True)
    parser.add_argument("--max-new", type=int, default=250)
    args = parser.parse_args()
    if not 1 <= args.max_new <= MAX_NEW_PER_PROVIDER:
        parser.error("--max-new must be between 1 and 250")
    env_name = {"pixabay": "PIXABAY_API_KEY", "pexels": "PEXELS_API_KEY", "unsplash": "UNSPLASH_ACCESS_KEY"}[args.provider]
    key = os.environ.get(env_name, "").strip()
    if not key:
        raise SystemExit(f"Missing Semaphore secret {env_name}; do not paste API keys into the repository.")
    process(args.provider, key, args.max_new)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

