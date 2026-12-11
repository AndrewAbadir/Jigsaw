import importlib.util
import io
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "import_commons_images.py"
SPEC = importlib.util.spec_from_file_location("commons_importer", SCRIPT)
commons = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(commons)


class CommonsImporterTests(unittest.TestCase):
    def test_accepts_commercial_and_derivative_friendly_licenses(self):
        for name in ("CC0 1.0", "CC BY 4.0", "CC BY-SA 4.0", "CC BY-SA 3.0", "Public domain"):
            with self.subTest(name=name):
                self.assertTrue(commons.accepted_license(name))

    def test_rejects_noncommercial_no_derivatives_and_unknown_licenses(self):
        for name in ("CC BY-NC 4.0", "CC BY-NC-SA 4.0", "CC BY-ND 4.0", "GFDL", "All rights reserved", ""):
            with self.subTest(name=name):
                self.assertFalse(commons.accepted_license(name))

    def test_license_url_fallbacks_are_explicit(self):
        self.assertEqual(
            commons.canonical_license_url("CC BY-SA 4.0", ""),
            "https://creativecommons.org/licenses/by-sa/4.0/",
        )
        self.assertEqual(
            commons.canonical_license_url("Public domain", ""),
            "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain",
        )

    def test_classifies_existing_families_and_excludes_people_and_logos(self):
        self.assertEqual(commons.classify_family(["Featured pictures of birds"], "File:Bird.jpg"), "birds")
        self.assertEqual(commons.classify_family(["Featured pictures of flowers"], "File:Flower.jpg"), "flowers")
        self.assertEqual(commons.classify_family(["Featured pictures of bridges"], "File:Bridge.jpg"), "bridges")
        self.assertIsNone(commons.classify_family(["Portraits"], "File:Portrait.jpg"))
        self.assertIsNone(commons.classify_family(["Logos"], "File:Logo.jpg"))

    def test_classifies_face_free_human_scenes_without_treating_people_as_forbidden(self):
        self.assertEqual(
            commons.classify_family(["People photographed from behind"], "Person rear view"),
            "people_lifestyle",
        )
        self.assertIsNone(commons.classify_family(["Portraits"], "Portrait of a person"))

    def test_webp_encoding_meets_resolution_and_size_contract(self):
        source = Image.new("RGB", (1600, 1200), (80, 130, 180))
        data, quality = commons.encode_webp(source)
        self.assertLessEqual(len(data), 200 * 1024)
        self.assertGreaterEqual(quality, 60)
        with Image.open(io.BytesIO(data)) as encoded:
            self.assertEqual(encoded.size, (1024, 1024))
            self.assertEqual(encoded.format, "WEBP")

    def test_human_face_scan_rejects_high_confidence_human_face(self):
        class FakeNetwork:
            def setInput(self, blob):
                self.blob = blob
            def forward(self):
                import numpy as np
                return np.array([[[[0, 0, 0.91, 0.2, 0.2, 0.7, 0.8]]]], dtype=float).reshape(1, 1, 1, 7)

        with patch.object(commons, "face_net", return_value=FakeNetwork()), patch.object(commons.cv2.dnn, "blobFromImage", return_value=object()):
            self.assertTrue(commons.detect_human_faces(Image.new("RGB", (128, 128))))

    def test_human_face_scan_ignores_low_confidence_texture_matches(self):
        class FakeNetwork:
            def setInput(self, blob):
                self.blob = blob
            def forward(self):
                import numpy as np
                return np.array([[[[0, 0, 0.42, 0.2, 0.2, 0.7, 0.8]]]], dtype=float).reshape(1, 1, 1, 7)

        with patch.object(commons, "face_net", return_value=FakeNetwork()), patch.object(commons.cv2.dnn, "blobFromImage", return_value=object()):
            self.assertEqual(commons.detect_human_faces(Image.new("RGB", (128, 128))), [])

    def test_retry_after_supports_seconds_and_http_dates(self):
        self.assertEqual(commons.retry_after_delay({"Retry-After": "90"}), 90.0)
        self.assertGreaterEqual(commons.retry_after_delay({"Retry-After": "0"}), 5.0)

    def test_long_download_retry_after_defers_instead_of_ignoring_server_wait(self):
        def rate_limited(request, timeout):
            raise commons.urllib.error.HTTPError(request.full_url, 429, "Too Many Requests", {"Retry-After": "120"}, None)

        with patch.object(commons.urllib.request, "urlopen", side_effect=rate_limited):
            with self.assertRaises(commons.RateLimitDeferred) as raised:
                commons.download_bytes("https://upload.wikimedia.org/test.jpg")
        self.assertEqual(raised.exception.retry_after_seconds, 120.0)

    def test_json_api_rate_limit_defers_after_bounded_backoff(self):
        calls = {"count": 0}
        class Response:
            def __enter__(self):
                return self
            def __exit__(self, exc_type, exc, tb):
                return False
            def read(self):
                calls["count"] += 1
                return b'{"error":{"code":"ratelimited","info":"Too many requests"}}'

        with patch.object(commons.urllib.request, "urlopen", return_value=Response()), patch.object(commons.time, "sleep"):
            with self.assertRaises(commons.RateLimitDeferred) as raised:
                commons.api_get({"action": "query"})
        self.assertEqual(calls["count"], 6)
        self.assertGreaterEqual(raised.exception.retry_after_seconds, 5.0)

    def test_long_api_retry_after_defers_without_retrying_early(self):
        def rate_limited(request, timeout):
            raise commons.urllib.error.HTTPError(request.full_url, 429, "Too Many Requests", {"Retry-After": "120"}, None)

        with patch.object(commons.urllib.request, "urlopen", side_effect=rate_limited):
            with self.assertRaises(commons.RateLimitDeferred) as raised:
                commons.api_get({"action": "query"})
        self.assertEqual(raised.exception.retry_after_seconds, 120.0)

    def test_download_retries_rate_limited_response(self):
        calls = {"count": 0}
        class Response:
            def __enter__(self):
                return self
            def __exit__(self, exc_type, exc, tb):
                return False
            def read(self, limit):
                return b"image-bytes"

        def fake_urlopen(request, timeout):
            calls["count"] += 1
            if calls["count"] == 1:
                raise commons.urllib.error.HTTPError(request.full_url, 429, "Too Many Requests", {"Retry-After": "0"}, None)
            return Response()

        with patch.object(commons.urllib.request, "urlopen", side_effect=fake_urlopen), patch.object(commons.time, "sleep"):
            self.assertEqual(commons.download_bytes("https://upload.wikimedia.org/test.jpg"), b"image-bytes")
        self.assertEqual(calls["count"], 2)

    def test_balanced_queue_prioritizes_underfilled_image_families(self):
        candidates = [
            {"family": "birds", "title": "Bird A", "sourceId": "b1"},
            {"family": "birds", "title": "Bird B", "sourceId": "b2"},
            {"family": "desert", "title": "Desert A", "sourceId": "d1"},
            {"family": "desert", "title": "Desert B", "sourceId": "d2"},
            {"family": "old_streets", "title": "Street A", "sourceId": "s1"},
            {"family": "old_streets", "title": "Street B", "sourceId": "s2"},
        ]
        ordered = commons.balanced_queue(candidates, {"birds": 40, "desert": 2, "old_streets": 1})
        self.assertEqual(ordered[0]["family"], "old_streets")
        self.assertEqual(ordered[1]["family"], "desert")
        self.assertEqual(ordered[2]["family"], "old_streets")
        self.assertEqual({item["sourceId"] for item in ordered}, {"b1", "b2", "d1", "d2", "s1", "s2"})

    def test_existing_ids_are_append_only(self):
        images = [{"id": "puzzle-543"}, {"id": "puzzle-100", "qualityStatus": "retired"}, {"id": "other"}]
        self.assertEqual(commons.next_image_number(images), 544)


if __name__ == "__main__":
    unittest.main()
