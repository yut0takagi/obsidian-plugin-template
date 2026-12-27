// Only for the template itself; `npm run init` deletes this file.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "init-test-"));
  cpSync(".", dir, { recursive: true, filter: (p) => !["node_modules", ".git", "main.js"].includes(basename(p)) });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const init = (...args: string[]) => execFileSync("node", ["scripts/init.mjs", ...args], { cwd: dir, stdio: "pipe" });
const read = (path: string) => readFileSync(join(dir, path), "utf8");

test("renames everything and leaves nothing of the template behind", () => {
  init("--id", "word-counter", "--name", "Word Counter", "--description", "Count the $& words.", "--desktop-only");
  expect(JSON.parse(read("manifest.json"))).toMatchObject({
    id: "word-counter",
    name: "Word Counter",
    description: "Count the $& words.",
    version: "0.1.0",
    isDesktopOnly: true,
  });
  expect(read("README.md")).toContain("Count the $& words. Desktop only.");
  expect(read("main.ts")).toContain("class WordCounterPlugin extends Plugin");
  expect(existsSync(join(dir, "scripts/init.mjs"))).toBe(false);

  const leftovers = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name))
    .filter((p) => /plugin-template|TemplatePlugin|init\.mjs|npm run init/.test(readFileSync(p, "utf8")));
  expect(leftovers).toEqual([]);
});

test("changes nothing when a value breaks the community plugin rules", () => {
  const before = read("manifest.json");
  expect(() => init("--id", "obsidian-counter", "--name", "Counter", "--description", "Count words.")).toThrow();
  expect(read("manifest.json")).toBe(before);
});
