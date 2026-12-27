// npm run smoke: starts a real Obsidian on a throwaway vault and profile, then runs tests/smoke/steps.mjs.
// Your own vaults and settings are not touched.
//   OBSIDIAN_BIN / OBSIDIAN_ASAR   which Obsidian to use (default: /Applications and its newest update)
//   SMOKE_SCREENSHOTS              folder to save screenshots in
//   SMOKE_LANG                     ja or en (default: en)
//   SMOKE_KEEP=1                   keep the throwaway vault
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { steps } from "../../tests/smoke/steps.mjs";
import { connect } from "./cdp.mjs";
import { createSandbox, PLUGIN_ID } from "./sandbox.mjs";

const STEP_MS = 15_000;
const shots = process.env.SMOKE_SCREENSHOTS;
const lang = process.env.SMOKE_LANG ?? "en";
const sandbox = await createSandbox({ pluginDir: fileURLToPath(new URL("../../", import.meta.url)) });
let obsidian;
let cdp;

const PRELUDE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (f, ms = 8000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(80)) { try { const v = await f(); if (v) return v; } catch {} } return null; };
  const plugin = () => app.plugins.plugins["${PLUGIN_ID}"];
`;
const run = (body, ms = STEP_MS) => cdp.evaluate(`(async () => { ${PRELUDE} ${body} })()`, ms);
const shot = async (name) => {
  if (!shots) return;
  await mkdir(shots, { recursive: true });
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  await writeFile(join(shots, `${name}.png`), Buffer.from(data, "base64"));
};

const enable = async () => {
  // The plugin reads the language when it loads, so set it first.
  await run(`await until(() => window.app?.workspace?.layoutReady, 40000); localStorage.setItem("language", "${lang}"); await app.plugins.setEnable(true); (await until(() => document.querySelector(".modal-container"), 1500))?.remove();`, 45_000);
  assert.equal(await run(`await app.plugins.enablePluginAndSave("${PLUGIN_ID}"); return !!plugin();`), true);
  console.log(`     Obsidian ${await run(`return require("electron").ipcRenderer.sendSync("version");`)}`);
};
const disable = async () => {
  assert.equal(await run(`await app.plugins.disablePlugin("${PLUGIN_ID}"); return !!plugin();`), false);
};

let failed = 0;
const attempt = async (name, step) => {
  try {
    await step();
    console.log(`ok   ${name}`);
    return true;
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}\n     ${String(e.message).slice(0, 1200)}`);
    await shot(`fail-${failed}`).catch(() => {});
    return false;
  }
};

try {
  obsidian = await sandbox.launch();
  cdp = await connect(obsidian.port, 40_000);
  if (await attempt("the plugin can be enabled", enable)) {
    for (const [name, step] of Object.entries(steps({ run, shot, lang, sandbox, cdp, PLUGIN_ID }))) await attempt(name, step);
    await attempt("the plugin can be disabled", disable);
  }
  if (cdp.pluginErrors.length) {
    failed++;
    console.log(`FAIL errors from the plugin:\n${cdp.pluginErrors.join("\n").slice(0, 2000)}`);
  }
} finally {
  cdp?.close();
  await obsidian?.stop();
  await sandbox.dispose();
}
process.exit(failed ? 1 : 0);
