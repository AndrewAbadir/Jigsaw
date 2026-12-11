import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync("www/index.html", "utf8");
const sourceHtml = fs.readFileSync("index.html", "utf8");
const game = fs.readFileSync("www/assets/snapville.js", "utf8");
assert.ok(fs.existsSync("www/manifest.webmanifest"), "Android web manifest must be copied");
assert.ok(fs.existsSync("www/assets/list.json"), "Photo manifest must be bundled locally");
assert.ok(fs.existsSync("www/assets/snapville.css"), "Game styles must be bundled");
assert.ok(html.includes('<script src="assets/snapville.js"></script>'), "Game script must remain in the Android bundle");
assert.equal(html, sourceHtml, "Android packaging must not inject third-party scripts into the game");
assert.ok(!game.includes("snapvilleAds"), "The game must not contain an advertising bridge");
assert.ok(!fs.existsSync("www/assets/snapville-admob.js"), "No AdMob bridge may be bundled");
assert.ok(!fs.existsSync("www/assets/snapville-admob-config.js"), "No AdMob config may be bundled");
console.log("PASS: Android web assets are copied unchanged, with no advertising SDK or bridge.");
