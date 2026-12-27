// What `npm run smoke` does in a real Obsidian. Steps run in order and share one window.
import assert from "node:assert/strict";
import { stringsFor } from "../../src/i18n.ts";

/**
 * @param run   runs a function body inside Obsidian; `app`, `plugin()`, `sleep` and `until` are available
 * @param shot  saves a screenshot when SMOKE_SCREENSHOTS is set
 */
export const steps = ({ run, shot, lang, PLUGIN_ID }) => {
  const strings = stringsFor(lang);
  return {
    "the setting is shown and saved": async () => {
      const result = await run(`
        app.setting.open(); app.setting.openTabById("${PLUGIN_ID}");
        const tab = app.setting.activeTab;
        const input = await until(() => tab.containerEl.querySelector("input[type=text]"));
        const names = [...tab.containerEl.querySelectorAll(".setting-item-name")].map((e) => e.textContent);
        input.value = "Hi, {{title}}"; input.dispatchEvent(new Event("input"));
        const saved = await until(async () => (await plugin().loadData())?.greeting);
        return { names, saved };`);
      assert.deepEqual(result, { names: [strings.greeting], saved: "Hi, {{title}}" });
      await run(`app.setting.close();`);
    },
    "the command inserts the greeting": async () => {
      const text = await run(`
        const file = await until(() => app.vault.getFileByPath("Note.md"));
        const leaf = app.workspace.getLeaf(false);
        await leaf.openFile(file, { active: true, state: { mode: "source" } });
        leaf.view.editor.focus();
        app.commands.executeCommandById("${PLUGIN_ID}:insert-greeting");
        return leaf.view.editor.getValue();`);
      assert.equal(text.trim(), "Hi, Note");
      await shot("command");
    },
  };
};
