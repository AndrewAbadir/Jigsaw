import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { build } from "esbuild";

const required = ["index.html", "assets/list.json", "manifest.webmanifest"];
for (const path of required) {
  if (!existsSync(path)) throw new Error("Required SnapVille web asset is missing: " + path);
}

const TEST_APP_ID = "ca-app-pub-3940256099942544~3347511713";
const TEST_REWARDED_AD_UNIT_ID = "ca-app-pub-3940256099942544/5224354917";
const configuredAppId = (process.env.SNAPVILLE_ADMOB_APP_ID || "").trim();
const configuredRewardedId = (process.env.SNAPVILLE_REWARDED_AD_UNIT_ID || "").trim();
if (Boolean(configuredAppId) !== Boolean(configuredRewardedId)) {
  throw new Error("Set both SNAPVILLE_ADMOB_APP_ID and SNAPVILLE_REWARDED_AD_UNIT_ID, or leave both unset for Google test ads.");
}
const testMode = !configuredAppId;
const appId = configuredAppId || TEST_APP_ID;
const rewardedAdUnitId = configuredRewardedId || TEST_REWARDED_AD_UNIT_ID;
if (!/^ca-app-pub-\d{16}~\d{10}$/.test(appId)) throw new Error("SNAPVILLE_ADMOB_APP_ID has an invalid format.");
if (!/^ca-app-pub-\d{16}\/\d{10}$/.test(rewardedAdUnitId)) throw new Error("SNAPVILLE_REWARDED_AD_UNIT_ID has an invalid format.");

await rm("www", { recursive: true, force: true });
await mkdir("www", { recursive: true });
await cp("index.html", "www/index.html");
await cp("manifest.webmanifest", "www/manifest.webmanifest");
await cp("assets", "www/assets", { recursive: true });

const config = { appId, rewardedAdUnitId, testMode };
await writeFile("www/assets/snapville-admob-config.js", "window.SNAPVILLE_AD_CONFIG = Object.freeze(" + JSON.stringify(config) + ");\n");
await build({
  entryPoints: ["scripts/admob-bridge.js"],
  outfile: "www/assets/snapville-admob.js",
  bundle: true,
  minify: true,
  platform: "browser",
  format: "iife",
  target: ["es2020"]
});

const htmlPath = "www/index.html";
let html = await readFile(htmlPath, "utf8");
const gameScript = '<script src="assets/snapville.js"></script>';
if (html.split(gameScript).length !== 2) throw new Error("Could not find exactly one SnapVille game script to extend with the Android ad bridge.");
html = html.replace(gameScript, '<script src="assets/snapville-admob-config.js"></script>\n<script src="assets/snapville-admob.js"></script>\n' + gameScript);
await writeFile(htmlPath, html);
console.log("SnapVille Android web bundle prepared with " + (testMode ? "Google test rewarded ads" : "configured AdMob rewarded ads") + ".");
