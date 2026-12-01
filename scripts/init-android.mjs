import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync("android")) {
  const command = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(command, ["cap", "add", "android"], { stdio: "inherit", shell: process.platform === "win32" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const prepare = spawnSync("node", ["scripts/prepare-android.mjs"], { stdio: "inherit" });
if (prepare.error) throw prepare.error;
if (prepare.status !== 0) process.exit(prepare.status ?? 1);
console.log("SnapVille Android project is ready.");
