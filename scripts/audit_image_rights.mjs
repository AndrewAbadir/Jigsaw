import assert from "node:assert/strict";
import fs from "node:fs";

const manifest = JSON.parse(fs.readFileSync("assets/list.json", "utf8"));
const policies = JSON.parse(fs.readFileSync("assets/source-policies.json", "utf8"));
const baseline = policies.legacyBaseline;
const requiredFields = policies.newImageRequiredFields;
const active = manifest.images.filter((image) =>
  image.status === "ready" && image.qualityStatus !== "retired"
);
const hasItemRights = (image) =>
  ["sourceUrl", "author", "license"].every((key) =>
    typeof image[key] === "string" && image[key].trim()
  );
const activeWithRights = active.filter(hasItemRights);
const activeWithoutRights = active.filter((image) => !hasItemRights(image));
const activeMissingLicenseUrl = active.filter((image) =>
  typeof image.licenseUrl !== "string" || !image.licenseUrl.trim()
);
const strictNew = process.argv.includes("--strict-new");
const errors = [];
const newImages = manifest.images.filter((image) => {
  const match = /^puzzle-(\d+)$/.exec(String(image.id || ""));
  return match && Number(match[1]) > baseline.lastExistingImageNumber;
});

assert.equal(manifest.count, manifest.images.length, "Manifest count must match its image records.");
assert.equal(
  manifest.activeCount,
  active.length,
  "Manifest activeCount must match ready, non-retired images."
);

for (const image of newImages) {
  const id = image.id || "(missing id)";
  for (const field of requiredFields) {
    if (typeof image[field] !== "string" || !image[field].trim()) {
      errors.push(id + ": missing required field " + field);
    }
  }

  const provider = policies.providers[image.sourceProvider];
  if (!provider) {
    errors.push(id + ": sourceProvider must be one of the documented providers.");
    continue;
  }

  if (image.sourceProvider === "wikimedia_commons") {
    const allowed = provider.allowedLicenseFamilies || [];
    const licenseName = String(image.license || "");
    const restrictive = /non.?commercial|no.?derivatives|\bNC\b|\bND\b/i.test(licenseName);
    if (!allowed.some((family) => licenseName.startsWith(family)) || restrictive) {
      errors.push(id + ": Wikimedia Commons license is not on the commercial/derivative-friendly allowlist.");
    }
    if (!/^commons-\d+$/.test(String(image.sourceId || ""))) {
      errors.push(id + ": Wikimedia Commons sourceId must contain its page ID.");
    }
    if (!String(image.sourceUrl || "").startsWith("https://commons.wikimedia.org/wiki/File:")) {
      errors.push(id + ": Wikimedia Commons sourceUrl must link to the original file-description page.");
    }
  }

  for (const field of ["sourceUrl", "licenseUrl"]) {
    try {
      const parsed = new URL(image[field]);
      if (parsed.protocol !== "https:") errors.push(id + ": " + field + " must use HTTPS.");
    } catch {
      errors.push(id + ": " + field + " must be a valid HTTPS URL.");
    }
  }

  if (!/^[a-f0-9]{64}$/i.test(image.sha256 || "")) {
    errors.push(id + ": sha256 must be a 64-character hexadecimal digest.");
  }
  if (!Number.isInteger(image.webpQuality) || image.webpQuality < policies.projectRules.minWebpQuality) {
    errors.push(id + ": WebP quality is below the approved minimum.");
  }
  if (image.width !== policies.projectRules.width || image.height !== policies.projectRules.height) {
    errors.push(id + ": image dimensions must be 1024×1024.");
  }
  if (!Number.isInteger(image.bytes) || image.bytes <= 0 || image.bytes > policies.projectRules.maxBytes) {
    errors.push(id + ": image must be at most 200 KiB.");
  }
  if (!Number.isFinite(Date.parse(image.acquiredAt || ""))) {
    errors.push(id + ": acquiredAt must be a valid date.");
  }
  if (image.deliveryMode !== "bundled-local") {
    errors.push(id + ": SnapVille library assets must use bundled-local delivery.");
  }
  if (image.faceScan !== policies.projectRules.faceScanVersion) {
    errors.push(id + ": image must pass the approved frontal/profile human-face scan.");
  }
  if (image.facesDetected !== 0) {
    errors.push(id + ": visible human faces are prohibited in the SnapVille library.");
  }

  if (
    ["pixabay", "pexels"].includes(image.sourceProvider) &&
    provider.bulkImportRequiresWrittenPermission !== false &&
    !(typeof image.permissionEvidence === "string" && image.permissionEvidence.trim())
  ) {
    errors.push(id + ": written permission evidence is required for bulk local-library use.");
  }
  if (
    image.sourceProvider === "unsplash" &&
    image.deliveryMode === "bundled-local" &&
    provider.localBundledLibraryRequiresWrittenPermission !== false &&
    !(typeof image.permissionEvidence === "string" && image.permissionEvidence.trim())
  ) {
    errors.push(id + ": written permission evidence is required before bundling Unsplash images locally.");
  }
  if (
    ["pixabay", "pexels", "unsplash"].includes(image.sourceProvider) &&
    image.permissionEvidence &&
    !Number.isFinite(Date.parse(image.permissionDate || ""))
  ) {
    errors.push(id + ": permissionDate must be recorded when permissionEvidence is supplied.");
  }
  if (image.sourceProvider === "unsplash" && image.acquisitionMethod === "api") {
    if (!image.unsplashDownloadTracked) {
      errors.push(id + ": Unsplash API acquisition must record download-endpoint tracking.");
    }
    if (!image.authorUrl) {
      errors.push(id + ": Unsplash API attribution must include the photographer profile URL.");
    }
  }
  if (image.sourceProvider === "pexels" && image.acquisitionMethod === "api") {
    if (!image.pexelsAttributionUiVerified) {
      errors.push(id + ": Pexels API use must confirm prominent Pexels and photographer links in the UI.");
    }
    if (!image.authorUrl) {
      errors.push(id + ": Pexels API attribution must include the photographer profile URL.");
    }
  }
  if (image.sourceProvider === "pixabay" && image.acquisitionMethod === "api" && image.pixabaySearchSourceLinkVerified !== true) {
    errors.push(id + ": Pixabay API use must confirm the source link in displayed search results.");
  }
}

const report = {
  targetActiveImages: policies.target.activeImages,
  currentActiveImages: active.length,
  remainingActiveImages: Math.max(0, policies.target.activeImages - active.length),
  totalManifestEntries: manifest.images.length,
  retiredImages: manifest.images.length - active.length,
  activeWithItemLevelSourceAuthorAndLicense: activeWithRights.length,
  activeMissingLicenseUrl: activeMissingLicenseUrl.length,
  activeWithoutItemLevelRights: activeWithoutRights.length,
  newImagesAfterBaseline: newImages.length,
  strictNewMode: strictNew,
  newImageErrors: errors
};
console.log(JSON.stringify(report, null, 2));

if (strictNew && errors.length) {
  console.error("FAIL: new images do not meet the rights and asset-quality gate.");
  process.exitCode = 1;
} else if (errors.length) {
  console.warn("WARN: new-image records need review; legacy inventory was not modified.");
} else {
  console.log("PASS: all new image records meet the source-rights and asset-quality gate.");
}
