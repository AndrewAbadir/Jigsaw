#!/usr/bin/env python3
"""Import a rights-checked batch of featured photos from Wikimedia Commons."""
from __future__ import annotations

import argparse
import hashlib
from functools import lru_cache

import cv2
import numpy as np
import html
import io
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "assets" / "list.json"
STATE_PATH = ROOT / "assets" / "commons-import-state.json"
REPORT_PATH = ROOT / "assets" / "commons-import-report.json"
IMAGES_DIR = ROOT / "assets" / "images"
API_URL = "https://commons.wikimedia.org/w/api.php"
CATEGORY = "Category:Featured pictures on Wikimedia Commons"
USER_AGENT = "SnapVilleImageLibrary/1.0 (https://github.com/AndrewAbadir/Jigsaw; Wikimedia Commons API importer)"
OUTPUT_SIZE = (1024, 1024)
MAX_BYTES = 200 * 1024
MIN_SOURCE_SIDE = 1024
THUMB_WIDTH = 2400
MAX_DOWNLOAD_BYTES = 20 * 1024 * 1024
FACE_SCAN_VERSION = "opencv-resnet10-ssd-face-v1-confidence-0.60"
METADATA_BATCH_SIZE = 10
API_DELAY_SECONDS = 0.4


class RateLimitDeferred(RuntimeError):
    """A source asked us to wait too long; persist work and retry on a later run."""

    def __init__(self, retry_after_seconds: float, source: str) -> None:
        self.retry_after_seconds = max(5.0, retry_after_seconds)
        self.source = source
        super().__init__(f"{source} requested a retry after {self.retry_after_seconds:.0f} seconds.")


def retry_after_delay(headers: Any, fallback: float = 5.0) -> float:
    raw = headers.get("Retry-After") if headers else None
    if not raw:
        return max(5.0, fallback)
    try:
        return max(5.0, float(raw))
    except (TypeError, ValueError):
        try:
            when = parsedate_to_datetime(str(raw))
            if when.tzinfo is None:
                when = when.replace(tzinfo=timezone.utc)
            return max(5.0, (when - datetime.now(timezone.utc)).total_seconds())
        except (TypeError, ValueError, OverflowError):
            return max(5.0, fallback)

FAMILY_RULES: list[tuple[str, tuple[str, ...]]] = [
    ("lighthouses", ("lighthouse", "light house")),
    ("castles", ("castle", "fortress", "fortification")),
    ("bridges", ("bridge",)),
    ("old_streets", ("old street", "street", "alley", "cobblestone", "old town")),
    ("boats", ("boat", "ship", "vessel", "water transport", "harbour", "harbor", "sailing")),
    ("cars", ("car", "automobile", "motor vehicle", "land vehicle", "train", "railway", "locomotive")),
    ("dogs", ("dog", "canine", "puppy")),
    ("cats", ("cat", "feline", "kitten")),
    ("horses", ("horse", "equine", "foal", "pony")),
    ("farm_animals", ("farm animal", "livestock", "cattle", "cow", "sheep", "goat", "pig", "chicken")),
    ("seals", ("seal", "sea lion", "pinniped", "walrus")),
    ("birds", ("bird", "aves", "eagle", "owl", "parrot", "falcon", "stork", "heron")),
    ("butterflies", ("butterfly", "butterflies", "moth", "lepidoptera")),
    ("fish_ocean", ("fish", "marine", "coral reef", "underwater", "ocean", "sea life", "whale", "dolphin", "shark")),
    ("wild_animals", ("wildlife", "wild animal", "mammal", "mammalia", "reptile", "amphibian", "carnivore", "primate", "insect", "animal")),
    ("flowers", ("flower", "blossom", "rose", "tulip", "orchid", "lily", "lotus", "flora")),
    ("forest", ("forest", "woodland", "tree", "fungi", "mushroom", "fungus")),
    ("fields", ("field", "meadow", "agriculture", "grassland", "farmland", "crop")),
    ("mountains", ("mountain", "alpine", "volcano", "peak", "mount")),
    ("waterfalls", ("waterfall", "cascade")),
    ("lakes", ("lake", "lagoon")),
    ("beach", ("beach", "coast", "shore", "seascape", "coastal")),
    ("sunset", ("sunset", "sunrise", "twilight", "dusk", "dawn", "crepuscular")),
    ("snow", ("snow", "winter", "glacier", "iceberg", "frost")),
    ("desert", ("desert", "dune")),
    ("autumn", ("autumn", "fall foliage", "fall colors")),
    ("food", ("food", "cuisine", "fruit", "vegetable", "dish", "meal", "bread", "drink")),
    ("sports", ("sport", "football", "soccer", "basketball", "tennis", "athletics", "stadium")),
    ("buildings", ("architecture", "building", "cityscape", "church", "cathedral", "temple", "tower", "interior")),
    ("travel", ("landmark", "monument", "tourism", "travel", "village", "town", "settlement", "place")),
    ("people_lifestyle", ("people", "person", "human", "silhouette", "back view", "rear view", "hands", "feet", "body")),
]
EXCLUDED_TERMS = (
    "portrait", "portraits", "celebrity", "singer", "actor", "actress", "politician", "wedding",
    "logo", "logos", "trademark", "brand", "advertisement", "advertising",
    "poster", "flag", "coat of arms", "emblem", "painting", "paintings",
    "sculpture", "sculptures", "screenshot", "screenshots", "map", "maps",
    "diagram", "diagrams", "collage", "montage", "watermark",
)
LICENSE_PATTERNS = (
    re.compile(r"\bcc0(?:\s|$)", re.I),
    re.compile(r"\bcc\s*by(?:-sa)?\s*[1-4](?:\.[0-9]+)?\b", re.I),
    re.compile(r"^public domain(?:\s|$)", re.I),
)


class PlainText(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        if data and data.strip():
            self.parts.append(data.strip())

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in {"br", "p", "div", "li"}:
            self.parts.append(" ")

    def text(self) -> str:
        return re.sub(r"\s+", " ", " ".join(self.parts)).strip()


def plain_text(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    parser = PlainText()
    try:
        parser.feed(html.unescape(value))
        parser.close()
        return parser.text()
    except Exception:
        return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html.unescape(value))).strip()


def accepted_license(value: str) -> bool:
    name = plain_text(value)
    if not name:
        return False
    lowered = name.lower()
    if any(token in lowered for token in ("noncommercial", "non-commercial", "no derivatives", "no-derivatives", "cc by-nd", "cc by-nc")):
        return False
    return any(pattern.search(name) for pattern in LICENSE_PATTERNS)


def canonical_license_url(name: str, supplied: str) -> str:
    raw = html.unescape(supplied or "")
    match = re.search(r"https://[^\s<>\"']+", raw)
    if match:
        return match.group(0).rstrip(").,;")
    clean = plain_text(name)
    lower = clean.lower()
    if lower.startswith("cc0"):
        return "https://creativecommons.org/publicdomain/zero/1.0/"
    if lower.startswith("public domain"):
        return "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    match = re.search(r"cc\s*by(-sa)?\s*([1-4](?:\.[0-9]+)?)", lower)
    if match:
        family = "by-sa" if match.group(1) else "by"
        return f"https://creativecommons.org/licenses/{family}/{match.group(2)}/"
    return ""


def classify_family(categories: list[str], title: str) -> str | None:
    """Classify non-face human scenes too; the neural face gate remains authoritative."""
    text = " ".join([title, *categories]).replace("_", " ").lower()
    if any(term in text for term in EXCLUDED_TERMS):
        return None
    for family, keywords in FAMILY_RULES:
        if any(keyword in text for keyword in keywords):
            return family
    return None


def difference_hash(image: Image.Image) -> int:
    normalized = ImageOps.fit(ImageOps.exif_transpose(image).convert("L"), (9, 8), Image.Resampling.LANCZOS)
    pixels = list(normalized.getdata())
    return sum((pixels[y * 9 + x] > pixels[y * 9 + x + 1]) << (y * 8 + x) for y in range(8) for x in range(8))


def encode_webp(image: Image.Image) -> tuple[bytes, int]:
    image = ImageOps.exif_transpose(image).convert("RGB")
    width, height = image.size
    if min(width, height) < MIN_SOURCE_SIDE:
        raise ValueError("Source thumbnail is below 1024 pixels on its shortest side.")
    side = min(width, height)
    left, top = (width - side) // 2, (height - side) // 2
    image = image.crop((left, top, left + side, top + side)).resize(OUTPUT_SIZE, Image.Resampling.LANCZOS)
    for quality in range(90, 59, -5):
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=quality, method=4)
        data = buffer.getvalue()
        if len(data) <= MAX_BYTES:
            return data, quality
    raise ValueError("Could not encode under 200 KiB at WebP quality 60 or better.")


FACE_MODEL_DIR = Path("/tmp/snapville-face-models")
FACE_PROTO_URL = "https://raw.githubusercontent.com/opencv/opencv/3.4.0/samples/dnn/face_detector/deploy.prototxt"
FACE_MODEL_URL = "https://raw.githubusercontent.com/opencv/opencv_3rdparty/dnn_samples_face_detector_20170830/res10_300x300_ssd_iter_140000.caffemodel"
FACE_PROTO_SHA1 = "006baf926232df6f6332defb9c24f94bb9f3764e"
FACE_MODEL_SHA1 = "15aa726b4d46d9f023526d85537db81cbc8dd566"


def verified_model_file(filename: str, url: str, expected_sha1: str) -> Path:
    FACE_MODEL_DIR.mkdir(parents=True, exist_ok=True)
    path = FACE_MODEL_DIR / filename
    if path.exists() and hashlib.sha1(path.read_bytes()).hexdigest() == expected_sha1:
        return path
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=90) as response:
        payload = response.read(20 * 1024 * 1024)
    if hashlib.sha1(payload).hexdigest() != expected_sha1:
        raise RuntimeError(f"Face detector model checksum mismatch: {filename}")
    path.write_bytes(payload)
    return path


@lru_cache(maxsize=1)
def face_net() -> Any:
    """Load OpenCV's official ResNet-10 SSD human-face detector, verifying both files."""
    proto = verified_model_file("deploy.prototxt", FACE_PROTO_URL, FACE_PROTO_SHA1)
    weights = verified_model_file("res10_300x300_ssd_iter_140000.caffemodel", FACE_MODEL_URL, FACE_MODEL_SHA1)
    network = cv2.dnn.readNetFromCaffe(str(proto), str(weights))
    if network.empty():
        raise RuntimeError("OpenCV DNN human-face detector could not be loaded.")
    return network


def detect_human_faces(image: Image.Image) -> list[tuple[float, int, int, int, int]]:
    """Detect visible human faces with a pretrained neural model (not texture-sensitive Haar cascades)."""
    rgb = np.asarray(ImageOps.exif_transpose(image).convert("RGB"))
    height, width = rgb.shape[:2]
    max_side = 1600
    if max(height, width) > max_side:
        scale = max_side / max(height, width)
        rgb = cv2.resize(rgb, (int(width * scale), int(height * scale)), interpolation=cv2.INTER_AREA)
    height, width = rgb.shape[:2]
    blob = cv2.dnn.blobFromImage(
        rgb, scalefactor=1.0, size=(300, 300),
        mean=(104.0, 177.0, 123.0), swapRB=True, crop=False,
    )
    network = face_net()
    network.setInput(blob)
    detections = network.forward()
    found: list[tuple[float, int, int, int, int]] = []
    for index in range(detections.shape[2]):
        confidence = float(detections[0, 0, index, 2])
        if confidence < 0.60:
            continue
        box = detections[0, 0, index, 3:7]
        x1, y1, x2, y2 = (int(max(0, min(1, float(value))) * limit) for value, limit in zip(box, (width, height, width, height)))
        if x2 > x1 and y2 > y1:
            found.append((confidence, x1, y1, x2 - x1, y2 - y1))
    return found


def api_get(params: dict[str, Any], attempts: int = 6) -> dict[str, Any]:
    query = dict(params)
    query.setdefault("format", "json")
    query.setdefault("formatversion", "2")
    query.setdefault("maxlag", "5")
    url = API_URL + "?" + urllib.parse.urlencode(query, doseq=True)
    for attempt in range(attempts):
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                payload = json.loads(response.read().decode("utf-8"))
            if "error" in payload:
                error = payload["error"]
                if error.get("code") in {"maxlag", "ratelimited", "readonly"}:
                    delay = max(5.0, min(60.0, 2 ** attempt))
                    if attempt < attempts - 1:
                        time.sleep(delay)
                        continue
                    raise RateLimitDeferred(delay, f"Wikimedia API ({error.get('code')})")
                raise RuntimeError(f"Commons API error: {error.get('code')}: {error.get('info')}")
            time.sleep(API_DELAY_SECONDS)
            return payload
        except urllib.error.HTTPError as error:
            if error.code not in {429, 500, 502, 503, 504}:
                raise
            if error.code in {429, 503}:
                delay = retry_after_delay(error.headers, max(5.0, 2 ** attempt))
                if delay > 60 or attempt == attempts - 1:
                    raise RateLimitDeferred(delay, "Wikimedia Action API") from error
            else:
                delay = min(30.0, 2 ** attempt)
                if attempt == attempts - 1:
                    raise
            time.sleep(delay)
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            if attempt == attempts - 1:
                raise
            time.sleep(min(30, 2 ** attempt))
    raise RuntimeError("Commons API retries exhausted.")


def read_json(path: Path, fallback: dict[str, Any]) -> dict[str, Any]:
    if not path.exists():
        return fallback
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"{path.relative_to(ROOT)} must contain a JSON object.")
    return data


def image_metadata(page: dict[str, Any]) -> dict[str, Any] | None:
    page_id = page.get("pageid")
    title = str(page.get("title", ""))
    if not page_id or not title.startswith("File:"):
        return None
    imageinfo = page.get("imageinfo") or []
    if not imageinfo:
        return None
    info = imageinfo[0]
    mime = str(info.get("mime", ""))
    if mime not in {"image/jpeg", "image/png", "image/webp"}:
        return None
    width, height = int(info.get("width", 0) or 0), int(info.get("height", 0) or 0)
    thumb_width, thumb_height = int(info.get("thumbwidth", 0) or 0), int(info.get("thumbheight", 0) or 0)
    if min(width, height) < MIN_SOURCE_SIDE or min(thumb_width, thumb_height) < MIN_SOURCE_SIDE:
        return None
    download_url = info.get("thumburl") or info.get("url")
    if not isinstance(download_url, str) or not download_url.startswith("https://upload.wikimedia.org/"):
        return None

    ext = info.get("extmetadata") or {}
    license_name = plain_text((ext.get("LicenseShortName") or {}).get("value", ""))
    if not accepted_license(license_name):
        return None
    license_url = canonical_license_url(license_name, (ext.get("LicenseUrl") or {}).get("value", ""))
    if not license_url:
        return None
    author = plain_text((ext.get("Artist") or {}).get("value", ""))
    if len(author) < 2 or author.lower() in {"unknown", "anonymous", "not stated", "no information"}:
        return None

    categories = [
        str(item.get("title", "")).removeprefix("Category:")
        for item in (page.get("categories") or [])
        if item.get("title")
    ]
    family = classify_family(categories, title.removeprefix("File:"))
    if not family:
        return None
    description = plain_text((ext.get("ImageDescription") or {}).get("value", ""))
    object_name = plain_text((ext.get("ObjectName") or {}).get("value", ""))
    display_title = (object_name or description or title.removeprefix("File:"))[:140]
    source_url = "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"), safe=":/()'!,")
    return {
        "pageid": int(page_id),
        "sourceId": f"commons-{page_id}",
        "sourceName": title,
        "sourceUrl": source_url,
        "downloadUrl": download_url,
        "author": author,
        "license": license_name,
        "licenseUrl": license_url,
        "family": family,
        "title": re.sub(r"\s+", " ", display_title).strip(),
        "width": width,
        "height": height,
        "thumbWidth": thumb_width,
        "thumbHeight": thumb_height,
        "mime": mime,
    }


def fetch_metadata(titles: list[str]) -> list[dict[str, Any]]:
    result: list[dict[str, Any]] = []
    for start in range(0, len(titles), METADATA_BATCH_SIZE):
        batch = titles[start : start + METADATA_BATCH_SIZE]
        payload = api_get({
            "action": "query",
            "titles": "|".join(batch),
            "prop": "imageinfo|categories",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": THUMB_WIDTH,
            "cllimit": "50",
            "clshow": "!hidden",
        })
        for page in payload.get("query", {}).get("pages", []):
            item = image_metadata(page)
            if item:
                result.append(item)
    return result


def balanced_queue(items: list[dict[str, Any]], current_counts: dict[str, int] | None = None) -> list[dict[str, Any]]:
    by_family: dict[str, list[dict[str, Any]]] = defaultdict(list)
    counts: dict[str, int] = defaultdict(int, current_counts or {})
    for item in items:
        by_family[item["family"]].append(item)
    for family in by_family:
        by_family[family].sort(key=lambda item: (item["title"].lower(), item["sourceId"]))
    ordered: list[dict[str, Any]] = []
    while True:
        available = [family for family, candidates in by_family.items() if candidates]
        if not available:
            break
        family = min(available, key=lambda name: (counts[name], name))
        ordered.append(by_family[family].pop(0))
        counts[family] += 1
    return ordered


def scan_featured_category(state: dict[str, Any], existing_ids: set[str], pool_target: int, max_pages: int, current_counts: dict[str, int] | None = None) -> tuple[list[dict[str, Any]], dict[str, Any], int]:
    pending = list(state.get("pending", []))
    continuation = state.get("continue")
    exhausted = bool(state.get("exhausted", False))
    eligible: dict[str, dict[str, Any]] = {}
    pending_titles = [
        str(item.get("sourceName", "")) for item in pending
        if isinstance(item, dict) and item.get("sourceName") and str(item.get("sourceId", "")) not in existing_ids
    ]
    for item in fetch_metadata(pending_titles) if pending_titles else []:
        eligible[item["sourceId"]] = item

    pages_scanned = 0
    while len(eligible) < pool_target and not exhausted and pages_scanned < max_pages:
        params: dict[str, Any] = {
            "action": "query", "list": "categorymembers", "cmtitle": CATEGORY,
            "cmtype": "file", "cmlimit": "500", "cmsort": "timestamp", "cmdir": "desc",
        }
        if isinstance(continuation, dict):
            params.update(continuation)
        payload = api_get(params)
        members = payload.get("query", {}).get("categorymembers", [])
        titles = [
            str(member.get("title", "")) for member in members
            if member.get("ns") == 6 and member.get("title")
            and f"commons-{member.get('pageid')}" not in existing_ids
        ]
        for item in fetch_metadata(titles):
            if item["sourceId"] not in eligible:
                eligible[item["sourceId"]] = item
        continuation = payload.get("continue")
        if not continuation:
            exhausted = True
        pages_scanned += 1
        print(f"Commons scan page {pages_scanned}: {len(members)} file records, {len(eligible)} eligible candidates.")

    queue = balanced_queue(list(eligible.values()), current_counts)
    next_state = {
        "category": CATEGORY,
        "continue": continuation,
        "exhausted": exhausted,
        "pending": [{"sourceId": item["sourceId"], "sourceName": item["sourceName"]} for item in queue],
        "updatedAt": datetime.now(timezone.utc).isoformat(),
    }
    return queue, next_state, pages_scanned


RETRYABLE_HTTP_CODES = {429, 500, 502, 503, 504}
DOWNLOAD_DELAY_SECONDS = 3.0


def download_bytes(url: str, attempts: int = 3) -> bytes:
    """Download with polite pacing and bounded retries for Wikimedia throttling."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                data = response.read(MAX_DOWNLOAD_BYTES + 1)
            if len(data) > MAX_DOWNLOAD_BYTES:
                raise ValueError("Source thumbnail exceeds 20 MiB.")
            if not data:
                raise ValueError("Empty image response.")
            time.sleep(DOWNLOAD_DELAY_SECONDS)
            return data
        except urllib.error.HTTPError as error:
            if error.code not in RETRYABLE_HTTP_CODES:
                raise
            if error.code in {429, 503}:
                delay = retry_after_delay(error.headers, max(5.0, 2 ** attempt))
                if delay > 60 or attempt == attempts - 1:
                    raise RateLimitDeferred(delay, "Wikimedia media host") from error
            else:
                delay = min(30.0, 2 ** attempt)
                if attempt == attempts - 1:
                    raise
            time.sleep(delay)
        except (urllib.error.URLError, TimeoutError):
            if attempt == attempts - 1:
                raise
            time.sleep(min(60.0, max(3.0, 2 ** attempt)))
    raise RuntimeError("Wikimedia image download retries exhausted.")

def load_manifest() -> dict[str, Any]:
    data = read_json(MANIFEST_PATH, {"library": "SnapVille", "version": 2, "images": []})
    if not isinstance(data.get("images"), list):
        raise ValueError("assets/list.json must contain an images array.")
    return data


def existing_fingerprints(images: list[dict[str, Any]]) -> tuple[list[int], set[str]]:
    fingerprints: list[int] = []
    digests: set[str] = set()
    for item in images:
        if item.get("status") != "ready" or item.get("qualityStatus") == "retired":
            continue
        digest = item.get("sha256")
        if isinstance(digest, str):
            digests.add(digest)
        path = ROOT / str(item.get("file", ""))
        if path.is_file():
            try:
                with Image.open(path) as image:
                    fingerprints.append(difference_hash(image))
            except (OSError, UnidentifiedImageError):
                print(f"WARN: could not fingerprint existing image {path.name}")
    return fingerprints, digests


def next_image_number(images: list[dict[str, Any]]) -> int:
    numbers = []
    for item in images:
        match = re.fullmatch(r"puzzle-(\d+)", str(item.get("id", "")))
        if match:
            numbers.append(int(match.group(1)))
    return max(numbers or [0]) + 1


def save_json(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)


def import_batch(max_new: int, scan_pool: int, max_scan_pages: int, dry_run: bool = False) -> dict[str, Any]:
    manifest = load_manifest()
    images: list[dict[str, Any]] = manifest["images"]
    active_before = sum(item.get("status") == "ready" and item.get("qualityStatus") != "retired" for item in images)
    if active_before >= 1500:
        report = {
            "source": "Wikimedia Commons Featured pictures",
            "category": CATEGORY,
            "targetActiveImages": 1500,
            "activeBefore": active_before,
            "importedThisRun": 0,
            "activeAfter": active_before,
            "remainingToTarget": 0,
            "queuedForNextRun": 0,
            "pagesScanned": 0,
            "ignored": {},
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
        if not dry_run:
            save_json(REPORT_PATH, report)
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return report
    max_new = min(max_new, 1500 - active_before)
    existing_ids = {str(item.get("sourceId")) for item in images if item.get("sourceId")}
    state = read_json(STATE_PATH, {"category": CATEGORY, "pending": [], "continue": None, "exhausted": False})
    not_before = state.get("notBefore")
    existing_deferred_until = None
    if isinstance(not_before, str):
        try:
            existing_deferred_until = datetime.fromisoformat(not_before.replace("Z", "+00:00"))
            if existing_deferred_until.tzinfo is None:
                existing_deferred_until = existing_deferred_until.replace(tzinfo=timezone.utc)
            if existing_deferred_until > datetime.now(timezone.utc):
                report = {
                    "source": "Wikimedia Commons Featured pictures",
                    "category": CATEGORY,
                    "targetActiveImages": 1500,
                    "activeBefore": active_before,
                    "importedThisRun": 0,
                    "activeAfter": active_before,
                    "remainingToTarget": max(0, 1500 - active_before),
                    "queuedForNextRun": len(state.get("pending", [])),
                    "pagesScanned": 0,
                    "ignored": {},
                    "deferredUntil": existing_deferred_until.isoformat(),
                    "updatedAt": datetime.now(timezone.utc).isoformat(),
                }
                if not dry_run:
                    save_json(REPORT_PATH, report)
                print(json.dumps(report, ensure_ascii=False, indent=2))
                return report
        except ValueError:
            print(f"WARN: ignoring invalid notBefore value in import state: {not_before}")

    if state.get("exhausted") and not state.get("pending"):
        report = {
            "source": "Wikimedia Commons Featured pictures",
            "category": CATEGORY,
            "targetActiveImages": 1500,
            "activeBefore": active_before,
            "importedThisRun": 0,
            "activeAfter": active_before,
            "remainingToTarget": max(0, 1500 - active_before),
            "queuedForNextRun": 0,
            "pagesScanned": 0,
            "ignored": {},
            "sourceExhausted": True,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
        if not dry_run:
            save_json(REPORT_PATH, report)
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return report

    deferred_until: str | None = None
    current_family_counts: dict[str, int] = defaultdict(int)
    for item in images:
        if item.get("status") == "ready" and item.get("qualityStatus") != "retired":
            family = str(item.get("family", ""))
            if family:
                current_family_counts[family] += 1

    try:
        queue, next_state, pages_scanned = scan_featured_category(
            state, existing_ids, scan_pool, max_scan_pages, dict(current_family_counts)
        )
    except RateLimitDeferred as error:
        deferred_until = (datetime.now(timezone.utc) + timedelta(seconds=error.retry_after_seconds)).isoformat()
        state["notBefore"] = deferred_until
        report = {
            "source": "Wikimedia Commons Featured pictures",
            "category": CATEGORY,
            "targetActiveImages": 1500,
            "activeBefore": active_before,
            "importedThisRun": 0,
            "activeAfter": active_before,
            "remainingToTarget": max(0, 1500 - active_before),
            "queuedForNextRun": len(state.get("pending", [])),
            "pagesScanned": 0,
            "ignored": {"rate_limit_deferred": 1},
            "deferredUntil": deferred_until,
            "rateLimitSource": error.source,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
        if not dry_run:
            save_json(STATE_PATH, state)
            save_json(REPORT_PATH, report)
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return report
    fingerprints, digests = existing_fingerprints(images)
    imported = 0
    ignored: dict[str, int] = defaultdict(int)
    now = datetime.now(timezone.utc).date().isoformat()
    image_number = next_image_number(images)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    remaining: list[dict[str, Any]] = []

    for candidate_index, candidate in enumerate(queue):
        if imported >= max_new:
            remaining.append(candidate)
            continue
        if candidate["sourceId"] in existing_ids:
            ignored["already_imported"] += 1
            continue
        try:
            raw = download_bytes(candidate["downloadUrl"])
            with Image.open(io.BytesIO(raw)) as source:
                source.load()
                face_boxes = detect_human_faces(source)
                if face_boxes:
                    ignored["visible_human_faces"] += 1
                    print(f"SKIP visible human face(s) detected ({len(face_boxes)}): {candidate['sourceName']}")
                    continue
                fingerprint = difference_hash(source)
                if any((fingerprint ^ old).bit_count() <= 5 for old in fingerprints):
                    ignored["near_duplicate"] += 1
                    continue
                webp_data, quality = encode_webp(source)
            digest = hashlib.sha256(webp_data).hexdigest()
            if digest in digests:
                ignored["duplicate_content"] += 1
                continue
            image_id = f"puzzle-{image_number:03d}"
            destination = IMAGES_DIR / f"{image_id}.webp"
            if destination.exists():
                raise FileExistsError(f"Refusing to overwrite existing image: {destination.name}")
            if dry_run:
                print(f"DRY RUN: would import {image_id} {candidate['title']} [{candidate['family']}]")
                imported += 1
                image_number += 1
                continue
            destination.write_bytes(webp_data)
            images.append({
                "id": image_id,
                "title": candidate["title"],
                "file": f"assets/images/{image_id}.webp",
                "family": candidate["family"],
                "width": OUTPUT_SIZE[0],
                "height": OUTPUT_SIZE[1],
                "bytes": len(webp_data),
                "status": "ready",
                "sourceProvider": "wikimedia_commons",
                "sourceId": candidate["sourceId"],
                "sourceName": candidate["sourceName"],
                "sourceUrl": candidate["sourceUrl"],
                "author": candidate["author"],
                "license": candidate["license"],
                "licenseUrl": candidate["licenseUrl"],
                "acquiredAt": now,
                "modifications": "Center-cropped to square, resized to 1024×1024, and encoded as WebP.",
                "sha256": digest,
                "webpQuality": quality,
                "deliveryMode": "bundled-local",
                "faceScan": FACE_SCAN_VERSION + ":no-detections",
                "facesDetected": 0,
                "originalWidth": candidate["width"],
                "originalHeight": candidate["height"],
            })
            existing_ids.add(candidate["sourceId"])
            fingerprints.append(fingerprint)
            digests.add(digest)
            imported += 1
            image_number += 1
            print(f"IMPORTED {image_id}: {candidate['title']} [{candidate['family']}] {len(webp_data)} bytes")
        except RateLimitDeferred as error:
            remaining.append(candidate)
            remaining.extend(queue[candidate_index + 1:])
            ignored["rate_limit_stop_and_requeue"] += 1
            deferred_until = (datetime.now(timezone.utc) + timedelta(seconds=error.retry_after_seconds)).isoformat()
            print(f"STOP BATCH and preserve {len(queue) - candidate_index} candidates; retry after {deferred_until} ({error.source}).")
            break
        except urllib.error.HTTPError as error:
            if error.code == 429:
                remaining.append(candidate)
                remaining.extend(queue[candidate_index + 1:])
                ignored["rate_limit_stop_and_requeue"] += 1
                deferred_until = (datetime.now(timezone.utc) + timedelta(seconds=5)).isoformat()
                print(f"STOP BATCH after HTTP 429; requeued {len(queue) - candidate_index} candidates.")
                break
            if error.code in RETRYABLE_HTTP_CODES:
                remaining.append(candidate)
                ignored["transient_download_failures_queued"] += 1
                print(f"REQUEUE after HTTP {error.code}: {candidate.get('sourceName', candidate.get('sourceId'))}")
            else:
                ignored["download_or_processing_failed"] += 1
                print(f"SKIP {candidate.get('sourceName', candidate.get('sourceId'))}: {error}")
        except (urllib.error.URLError, TimeoutError) as error:
            remaining.append(candidate)
            ignored["transient_download_failures_queued"] += 1
            print(f"REQUEUE after temporary network error: {candidate.get('sourceName', candidate.get('sourceId'))}: {error}")
        except (OSError, ValueError, UnidentifiedImageError) as error:
            ignored["download_or_processing_failed"] += 1
            print(f"SKIP {candidate.get('sourceName', candidate.get('sourceId'))}: {error}")

    next_state["pending"] = [{"sourceId": item["sourceId"], "sourceName": item["sourceName"]} for item in remaining]
    if deferred_until is not None:
        next_state["notBefore"] = deferred_until
    active_after = sum(item.get("status") == "ready" and item.get("qualityStatus") != "retired" for item in images)
    report = {
        "source": "Wikimedia Commons Featured pictures",
        "category": CATEGORY,
        "targetActiveImages": 1500,
        "activeBefore": active_before,
        "importedThisRun": imported,
        "activeAfter": active_after if not dry_run else active_before + imported,
        "remainingToTarget": max(0, 1500 - (active_after if not dry_run else active_before + imported)),
        "queuedForNextRun": len(remaining),
        "pagesScanned": pages_scanned,
        **({"deferredUntil": deferred_until} if deferred_until is not None else {}),
        "ignored": dict(ignored),
        "updatedAt": datetime.now(timezone.utc).isoformat(),
    }
    if not dry_run:
        manifest["count"] = len(images)
        manifest["activeCount"] = active_after
        manifest["images"] = images
        save_json(MANIFEST_PATH, manifest)
        save_json(STATE_PATH, next_state)
        save_json(REPORT_PATH, report)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--max-new", type=int, default=40)
    parser.add_argument("--scan-pool", type=int, default=120)
    parser.add_argument("--max-scan-pages", type=int, default=3)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if not 1 <= args.max_new <= 100:
        parser.error("--max-new must be between 1 and 100.")
    if not args.max_new <= args.scan_pool <= 1000:
        parser.error("--scan-pool must be between --max-new and 1000.")
    if not 1 <= args.max_scan_pages <= 10:
        parser.error("--max-scan-pages must be between 1 and 10.")
    report = import_batch(args.max_new, args.scan_pool, args.max_scan_pages, args.dry_run)
    if report["importedThisRun"] == 0:
        print("No eligible Commons images were imported in this run.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
