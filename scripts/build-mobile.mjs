import { cp, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";

const required = ["index.html", "assets/list.json", "manifest.webmanifest"];
for (const path of required) {
  if (!existsSync(path)) throw new Error("Required SnapVille web asset is missing: " + path);
}

await rm("www", { recursive: true, force: true });
await mkdir("www", { recursive: true });
await cp("index.html", "www/index.html");
await cp("manifest.webmanifest", "www/manifest.webmanifest");
await cp("assets", "www/assets", { recursive: true });

console.log("SnapVille Android web bundle prepared with the original game and local image library.");
