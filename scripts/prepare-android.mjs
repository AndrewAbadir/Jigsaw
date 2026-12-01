import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
if (!existsSync(manifestPath)) {
  throw new Error("Android project is missing. Run npm run android:init first.");
}

let manifest = await readFile(manifestPath, "utf8");
const activity = manifest.match(/<activity\\b[\\s\\S]*?android:name="\\.MainActivity"[\\s\\S]*?>/);
if (!activity) {
  throw new Error("Could not locate the Capacitor MainActivity in AndroidManifest.xml.");
}
if (!activity[0].includes("android:screenOrientation=")) {
  const updated = activity[0].replace(/>$/, ' android:screenOrientation="portrait">');
  manifest = manifest.replace(activity[0], updated);
}
await writeFile(manifestPath, manifest);
console.log("SnapVille Android activity configured for portrait orientation.");
