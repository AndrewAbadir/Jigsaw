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
if (manifest.includes("com.google.android.gms.ads.APPLICATION_ID")) {
  manifest = manifest.replace(/\s*<meta-data\b(?=[^>]*com\.google\.android\.gms\.ads\.APPLICATION_ID)[^>]*\/>/, "");
}
await writeFile(manifestPath, manifest);
const stringsPath = "android/app/src/main/res/values/strings.xml";
if (existsSync(stringsPath)) {
  let strings = await readFile(stringsPath, "utf8");
  strings = strings.replace(/\s*<string\s+name="admob_app_id">[\s\S]*?<\/string>/, "");
  await writeFile(stringsPath, strings);
}

// Apply a Play Console versionCode only when a release workflow supplies one.
// Local/debug preview builds retain Capacitor's safe starter code (1).
const packageJson = JSON.parse(await readFile("package.json", "utf8"));
const versionName = packageJson.version;
if (typeof versionName !== "string" || !/^[0-9A-Za-z][0-9A-Za-z._+-]*$/.test(versionName)) {
  throw new Error("package.json must contain a valid Android versionName.");
}
const versionCode = (process.env.SNAPVILLE_VERSION_CODE || "1").trim();
const numericVersionCode = Number(versionCode);
if (!/^[1-9][0-9]*$/.test(versionCode) || !Number.isSafeInteger(numericVersionCode) || numericVersionCode > 2100000000) {
  throw new Error("SNAPVILLE_VERSION_CODE must be a positive integer no greater than 2100000000.");
}
const buildGradlePath = "android/app/build.gradle";
if (!existsSync(buildGradlePath)) {
  throw new Error("Android app build.gradle is missing after Capacitor generation.");
}
let buildGradle = await readFile(buildGradlePath, "utf8");
const codePattern = /(\bversionCode\s+)\d+/;
const namePattern = /(\bversionName\s+)[\"'][^\"']*[\"']/;
if (!codePattern.test(buildGradle) || !namePattern.test(buildGradle)) {
  throw new Error("Could not locate Android versionCode/versionName in generated build.gradle.");
}
buildGradle = buildGradle
  .replace(codePattern, `$1${numericVersionCode}`)
  .replace(namePattern, `$1"${versionName}"`);
await writeFile(buildGradlePath, buildGradle);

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
console.log(`SnapVille Android configured for version ${versionName} (${numericVersionCode}), portrait orientation, and approved launcher icons.`);
