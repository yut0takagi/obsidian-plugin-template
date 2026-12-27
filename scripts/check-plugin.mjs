// Community plugin rules that ESLint does not cover: the manifest, the versions, and mobile support.
// Run it after a production build; it reads main.js.
import { readFileSync } from "node:fs";

const problems = [];
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const manifest = json("manifest.json");
const versions = json("versions.json");

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(manifest.id)) problems.push("manifest id: use lowercase letters, digits and hyphens");
if (/obsidian/.test(manifest.id)) problems.push('manifest id must not contain "obsidian"');
if (/obsidian|plugin/i.test(manifest.name)) problems.push('manifest name must not contain "Obsidian" or "Plugin"');
if (/obsidian/i.test(manifest.description)) problems.push('manifest description must not contain "Obsidian"');
if (manifest.description.length > 250) problems.push("manifest description is longer than 250 characters");
if (!/[.!?]$/.test(manifest.description)) problems.push("manifest description must end with a period");

if (json("package.json").version !== manifest.version) problems.push("package.json and manifest.json have different versions");
if (versions[manifest.version] !== manifest.minAppVersion) {
  problems.push(`versions.json must map ${manifest.version} to ${manifest.minAppVersion}`);
}

// Mobile runs the plugin in a WebView: no Node.js, no Electron, only the modules Obsidian provides.
if (!manifest.isDesktopOnly) {
  const code = readFileSync("main.js", "utf8");
  const allowed = /^(obsidian|@codemirror\/[a-z-]+|@lezer\/[a-z-]+)$/;
  for (const [, name] of code.matchAll(/\brequire\(\s*["'`]([^"'`]+)["'`]\s*\)/g)) {
    if (!allowed.test(name)) problems.push(`require("${name}") is not available on mobile`);
  }
  for (const [pattern, what] of [
    [/\brequire\(\s*[^"'`\s)]/, "require() with a computed module name"],
    [/\bBuffer\b/, "Buffer"],
    [/\bprocess\.[a-zA-Z]/, "process"],
    [/\b__(dirname|filename)\b/, "__dirname / __filename"],
    [/\bwindow\.require\b/, "window.require"],
  ]) {
    if (pattern.test(code)) problems.push(`main.js uses ${what}, which is not available on mobile`);
  }
}

if (problems.length) {
  console.error(`check-plugin failed:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`check-plugin passed (${manifest.id} ${manifest.version}, ${manifest.isDesktopOnly ? "desktop only" : "desktop and mobile"})`);
