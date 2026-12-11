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
const TEST_APP_ID = "ca-app-pub-3940256099942544~3347511713";
const configuredAppId = (process.env.SNAPVILLE_ADMOB_APP_ID || "").trim();
const configuredRewardedId = (process.env.SNAPVILLE_REWARDED_AD_UNIT_ID || "").trim();
if (Boolean(configuredAppId) !== Boolean(configuredRewardedId)) {
  throw new Error("Set both SNAPVILLE_ADMOB_APP_ID and SNAPVILLE_REWARDED_AD_UNIT_ID, or leave both unset for Google test ads.");
}
const admobAppId = configuredAppId || TEST_APP_ID;
if (!/^ca-app-pub-\d{16}~\d{10}$/.test(admobAppId)) throw new Error("SNAPVILLE_ADMOB_APP_ID has an invalid format.");
const applicationTag = manifest.match(/<application\b[^>]*>/);
if (!applicationTag) throw new Error("Could not locate Android application element for AdMob.");
const appIdMeta = '<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="@string/admob_app_id" />';
if (manifest.includes("com.google.android.gms.ads.APPLICATION_ID")) {
  manifest = manifest.replace(/<meta-data\b(?=[^>]*com\.google\.android\.gms\.ads\.APPLICATION_ID)[^>]*\/>/, appIdMeta);
} else {
  manifest = manifest.replace(applicationTag[0], applicationTag[0] + '\n        ' + appIdMeta);
}
await writeFile(manifestPath, manifest);
const valuesDir = "android/app/src/main/res/values";
await mkdir(valuesDir, { recursive: true });
const stringsPath = valuesDir + "/strings.xml";
let strings = existsSync(stringsPath) ? await readFile(stringsPath, "utf8") : "<resources>\n</resources>\n";
const appIdString = '<string name="admob_app_id">' + admobAppId + '</string>';
if (/<string\s+name="admob_app_id">[\s\S]*?<\/string>/.test(strings)) {
  strings = strings.replace(/<string\s+name="admob_app_id">[\s\S]*?<\/string>/, appIdString);
} else {
  strings = strings.replace(/<\/resources>/, "    " + appIdString + "\n</resources>");
}
await writeFile(stringsPath, strings);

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
