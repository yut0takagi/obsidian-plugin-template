import { Plugin } from "obsidian";
import { renderGreeting } from "./src/greeting";
import { t } from "./src/lang";
import { DEFAULTS, type Settings, SettingsTab } from "./src/settings";

export default class TemplatePlugin extends Plugin {
  override settings!: Settings;

  override async onload() {
    this.settings = { ...DEFAULTS, ...((await this.loadData()) as Partial<Settings> | null) };

    this.addCommand({
      id: "insert-greeting",
      name: t.insertGreeting,
      editorCallback: (editor, ctx) => {
        editor.replaceSelection(renderGreeting(this.settings.greeting, ctx.file?.basename ?? ""));
      },
    });

    this.addSettingTab(new SettingsTab(this));
  }

  saveSettings() {
    return this.saveData(this.settings);
  }
}
