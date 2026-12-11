import importlib.util
import io
import unittest
from pathlib import Path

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

    def test_webp_encoding_meets_resolution_and_size_contract(self):
        source = Image.new("RGB", (1600, 1200), (80, 130, 180))
        data, quality = commons.encode_webp(source)
        self.assertLessEqual(len(data), 200 * 1024)
        self.assertGreaterEqual(quality, 60)
        with Image.open(io.BytesIO(data)) as encoded:
            self.assertEqual(encoded.size, (1024, 1024))
            self.assertEqual(encoded.format, "WEBP")

    def test_existing_ids_are_append_only(self):
        images = [{"id": "puzzle-543"}, {"id": "puzzle-100", "qualityStatus": "retired"}, {"id": "other"}]
        self.assertEqual(commons.next_image_number(images), 544)


if __name__ == "__main__":
    unittest.main()
