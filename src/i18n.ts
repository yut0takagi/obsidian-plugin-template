const en = {
  insertGreeting: "Insert greeting",
  greeting: "Greeting",
  greetingDesc: "Text to insert. {{title}} becomes the name of the note.",
};

type Strings = typeof en;

const ja: Strings = {
  insertGreeting: "あいさつを挿入",
  greeting: "あいさつ",
  greetingDesc: "挿入する文字です。{{title}} はノートの名前に置き換わります。",
};

/** Follows Obsidian's display language: Japanese, or English for everything else. */
export const stringsFor = (language: string): Strings => (language.startsWith("ja") ? ja : en);
