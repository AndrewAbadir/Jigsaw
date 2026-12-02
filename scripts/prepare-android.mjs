import { readFile, writeFile, mkdir, copyFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
if (!existsSync(manifestPath)) {
  throw new Error("Android project is missing. Run npm run android:init first.");
}

let manifest = await readFile(manifestPath, "utf8");
if (!manifest.includes('android.permission.VIBRATE')) {
  manifest = manifest.replace(/<manifest\b[^>]*>/, match => match + '\n    <uses-permission android:name="android.permission.VIBRATE" />');
}
const activity = manifest.match(/<activity\b[\s\S]*?android:name="\.MainActivity"[\s\S]*?>/);
if (!activity) {
  throw new Error("Could not locate the Capacitor MainActivity in AndroidManifest.xml.");
}
if (!activity[0].includes("android:screenOrientation=")) {
  const updated = activity[0].replace(/>$/, ' android:screenOrientation="portrait">');
  manifest = manifest.replace(activity[0], updated);
}
await writeFile(manifestPath, manifest);

// Install the approved SnapVille icon after every fresh Capacitor Android generation.
const sourceIcon = "assets/icon/snapville-icon.png";
if (!existsSync(sourceIcon)) {
  throw new Error("Approved SnapVille launcher icon is missing: " + sourceIcon);
}
const resourceRoot = "android/app/src/main/res";
const densities = ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"];
for (const density of densities) {
  const dir = resourceRoot + "/mipmap-" + density;
  await mkdir(dir, { recursive: true });
  await copyFile(sourceIcon, dir + "/ic_launcher.png");
  await copyFile(sourceIcon, dir + "/ic_launcher_round.png");
}

// Remove generated adaptive-icon XML so Android uses the approved raster launcher icon.
for (const name of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
  await rm(resourceRoot + "/mipmap-anydpi-v26/" + name, { force: true });
}
console.log("SnapVille Android portrait orientation and approved launcher icons configured.");
