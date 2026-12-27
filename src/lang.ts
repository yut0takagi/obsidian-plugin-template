import { getLanguage } from "obsidian";
import { stringsFor } from "./i18n";

/** The strings for the current language. Like Obsidian itself, a language change needs a restart. */
export const t = stringsFor(getLanguage());
