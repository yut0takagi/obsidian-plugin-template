// Turns a fresh copy of the template into your plugin, then removes itself.
//
//   npm run init -- --id word-counter --name "Word Counter" --description "Count the words in a note." [--desktop-only] [--repo owner/name]
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    id: { type: "string" },
    name: { type: "string" },
    description: { type: "string" },
    repo: { type: "string" },
    "desktop-only": { type: "boolean", default: false },
  },
});
const { id, name, description } = values;

const problems = [];
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id ?? "") || /obsidian/.test(id)) {
  problems.push('--id: lowercase letters, digits and hyphens, without "obsidian"');
}
if (!name || /obsidian|plugin/i.test(name)) problems.push('--name: required, without "Obsidian" or "Plugin"');
if (!description || description.length > 250 || !/[.!?]$/.test(description) || /obsidian/i.test(description)) {
  problems.push('--description: up to 250 characters, ending with a period, without "Obsidian"');
}
const repo = values.repo ?? `yut0takagi/obsidian-${id}`;
if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) problems.push("--repo: owner/name");
if (problems.length) {
  console.error(`Nothing was changed.\n${problems.map((p) => `  ${p}`).join("\n")}`);
  process.exit(1);
}

const editJson = (path, edit) => {
  const data = JSON.parse(readFileSync(path, "utf8"));
  edit(data);
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
};
const editText = (path, edit) => writeFileSync(path, edit(readFileSync(path, "utf8")));
const packageName = repo.split("/")[1].toLowerCase();

editJson("manifest.json", (m) => Object.assign(m, { id, name, description, isDesktopOnly: values["desktop-only"] }));
editJson("package.json", (p) => {
  Object.assign(p, { name: packageName, description });
  p.repository.url = `git+https://github.com/${repo}.git`;
  delete p.scripts.init;
});
editJson("package-lock.json", (l) => {
  l.name = packageName;
  l.packages[""].name = packageName;
});

const className = `${id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("")}Plugin`;
for (const path of ["main.ts", "src/settings.ts"]) editText(path, (s) => s.replaceAll("TemplatePlugin", () => className));

writeFileSync(
  "README.md",
  readFileSync("README.template.md", "utf8")
    .replaceAll("{{name}}", () => name)
    .replaceAll("{{description}}", () => description)
    .replaceAll("{{platforms}}", () => (values["desktop-only"] ? "Desktop only." : "Works on desktop and mobile.")),
);
for (const path of ["README.template.md", "tests/init.test.ts", "scripts/init.mjs"]) if (existsSync(path)) rmSync(path);

console.log(`Ready: ${name} (${id}). Next: npm run check`);
