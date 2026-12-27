import { PluginSettingTab, Setting } from "obsidian";
import type TemplatePlugin from "../main";
import { t } from "./lang";

export interface Settings {
  greeting: string;
}

export const DEFAULTS: Settings = { greeting: "Hello, {{title}}!" };

export class SettingsTab extends PluginSettingTab {
  constructor(private plugin: TemplatePlugin) {
    super(plugin.app, plugin);
  }

  /** Obsidian 1.13 and later builds the tab and the settings search from these. */
  override getSettingDefinitions() {
    const { plugin } = this;
    return [
      {
        name: t.greeting,
        desc: t.greetingDesc,
        render: (setting: Setting) => {
          setting.addText((text) =>
            text.setValue(plugin.settings.greeting).onChange((value) => {
              plugin.settings.greeting = value;
              void plugin.saveSettings();
            }),
          );
        },
      },
    ];
  }

  /** Used by Obsidian 1.12 and earlier. */
  override display() {
    this.containerEl.empty();
    for (const { name, desc, render } of this.getSettingDefinitions()) {
      render(new Setting(this.containerEl).setName(name).setDesc(desc));
    }
  }
}
